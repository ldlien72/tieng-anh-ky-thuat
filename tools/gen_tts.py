#!/usr/bin/env python3
"""Generate Kokoro en-US MP3s + pitch reference for Tiếng Anh Kỹ Thuật."""
from __future__ import annotations
import json, os, sys, time, hashlib, subprocess, tempfile, math
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
TEXTS = Path(__file__).resolve().parent / "tts-texts.json"
AUDIO = ROOT / "audio"
MODEL = Path("/workspace/tts/models/kokoro-v1.0.fp16.onnx")
VOICES_BIN = Path("/workspace/tts/models/voices-v1.0.bin")
VOICES = {"f": "af_heart", "m": "am_michael"}
SR_OUT = 24000
BITRATE = "48k"

def canon(s: str) -> str:
    import re
    s = "" if s is None else str(s)
    s = re.sub(r"\s*/[^/\n]{1,40}/\s*", " ", s)
    s = s.replace("’", "'").replace("‘", "'").replace("`", "'")
    s = s.replace("“", '"').replace("”", '"').replace("…", "...")
    s = re.sub(r"\s+", " ", s).strip()
    return s

def hash_of(s: str) -> str:
    return hashlib.sha1(canon(s).encode("utf8")).hexdigest()[:16]

def path_for(voice: str, h: str) -> Path:
    return AUDIO / voice / h[:2] / f"{h}.mp3"

def pitch_frame(buf: np.ndarray, sr: int) -> float:
    n = int(buf.size)
    minL = int(sr / 400)
    maxL = min(int(sr / 70), n // 2)
    if maxL <= minL + 2:
        return 0.0
    a = buf[: n - maxL]
    e0 = float(np.dot(a, a))
    if e0 < 1e-6:
        return 0.0
    best, bestL = 0.0, 0
    # vectorized-ish over lags in chunks
    for L in range(minL, maxL + 1):
        b = buf[L : L + (n - maxL)]
        c = float(np.dot(a, b))
        e1 = float(np.dot(b, b))
        r = c / math.sqrt(e0 * e1 + 1e-9)
        if r > best:
            best, bestL = r, L
    return (sr / bestL) if best > 0.55 and bestL else 0.0

def analyze(x: np.ndarray, sr: int) -> dict:
    x = np.asarray(x, dtype=np.float32).reshape(-1)
    if x.size < sr * 0.08:
        return {"d": int(1000 * x.size / sr), "m": 0, "e": "flat", "c": [], "s": [], "r": 0}
    # peak normalize mildly already from kokoro
    hop = int(round(sr * 0.01))
    win = int(round(sr * 0.04))
    n_fr = max(1, (x.size - win) // hop + 1)
    f0 = np.zeros(n_fr, dtype=np.float32)
    rms = np.zeros(n_fr, dtype=np.float32)
    for i in range(n_fr):
        seg = x[i * hop : i * hop + win]
        rms[i] = float(np.sqrt(np.mean(seg * seg) + 1e-12))
        if rms[i] >= 0.012:
            f0[i] = pitch_frame(seg.astype(np.float64), sr)
    voiced = f0 > 0
    dur_ms = int(round(1000 * x.size / sr))
    # energy peaks ~ syllables
    if rms.size >= 5:
        sm = np.convolve(rms, np.ones(5) / 5, mode="same")
        thr = float(np.percentile(sm, 15) + 0.35 * (np.percentile(sm, 95) - np.percentile(sm, 15)))
        peaks = []
        for i in range(2, sm.size - 2):
            if sm[i] >= sm[i - 1] and sm[i] > sm[i + 1] and sm[i] > thr:
                if not peaks or i - peaks[-1] >= 8:
                    peaks.append(i)
                elif sm[i] > sm[peaks[-1]]:
                    peaks[-1] = i
        syl = [int(p * 10) for p in peaks]  # ms at 10ms hop
    else:
        syl = []
    if voiced.sum() < 6:
        return {"d": dur_ms, "m": 0, "e": "flat", "c": [], "s": syl, "r": 0}
    hz = f0[voiced]
    med = float(np.median(hz))
    st = np.zeros(n_fr, dtype=np.float32)
    st[voiced] = 12.0 * np.log2(f0[voiced] / 100.0)
    # smooth voiced only through interpolation
    idx = np.where(voiced)[0]
    sm = st.copy()
    for i in idx:
        lo, hi = max(0, i - 2), min(n_fr, i + 3)
        vv = [st[j] for j in range(lo, hi) if voiced[j]]
        if vv:
            sm[i] = sum(vv) / len(vv)
    rel = sm - (12.0 * math.log2(med / 100.0) if med > 0 else 0)
    contour = []
    for i in range(n_fr):
        if not voiced[i]:
            contour.append(127)
        else:
            contour.append(int(max(-120, min(120, round(rel[i] * 2)))))  # 0.5 st
    vrel = [rel[i] for i in idx]
    n = len(vrel)
    mid = vrel[int(n * 0.3) : int(n * 0.75)] or vrel
    tail = vrel[int(n * 0.8) :]
    dlt = (sum(tail) / len(tail)) - (sum(mid) / len(mid))
    end = "up" if dlt > 1.5 else "down" if dlt < -1.5 else "flat"
    rng = float(max(vrel) - min(vrel)) if vrel else 0
    return {"d": dur_ms, "m": int(round(med)), "e": end, "c": contour, "s": syl, "r": round(rng, 1)}

def encode_mp3(wav: Path, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(".part.mp3")
    r = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-ar", str(SR_OUT),
         "-b:a", BITRATE, "-c:a", "libmp3lame", "-q:a", "6", str(tmp)],
        capture_output=True, text=True,
    )
    if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size < 200:
        raise RuntimeError(r.stderr or "ffmpeg failed")
    tmp.replace(dest)

def main():
    os.environ.setdefault("OMP_NUM_THREADS", "4")
    texts = json.loads(TEXTS.read_text())["items"]
    AUDIO.mkdir(parents=True, exist_ok=True)
    manifest_path = AUDIO / "manifest.json"
    ref_path = AUDIO / "ref.json"
    manifest = {
        "v": 1,
        "engine": "kokoro-82m",
        "license": "Apache-2.0",
        "voices": {
            "f": {"id": "af_heart", "label": "Nữ (Mỹ)", "name": "Heart"},
            "m": {"id": "am_michael", "label": "Nam (Mỹ)", "name": "Michael"},
        },
        "sr": SR_OUT,
        "bitrate": BITRATE,
        "items": {},
    }
    ref = {"v": 1, "hop_ms": 10, "unv": 127, "items": {}}
    if manifest_path.exists():
        try:
            old = json.loads(manifest_path.read_text())
            if old.get("items"):
                manifest["items"] = old["items"]
        except Exception:
            pass
    if ref_path.exists():
        try:
            old = json.loads(ref_path.read_text())
            if old.get("items"):
                ref["items"] = old["items"]
        except Exception:
            pass

    sys.path.insert(0, "/workspace/tts/venv/lib/python3.13/site-packages")
    from kokoro_onnx import Kokoro
    import soundfile as sf

    print("Loading Kokoro…", flush=True)
    kokoro = Kokoro(str(MODEL), str(VOICES_BIN))
    t0 = time.time()
    done = 0
    skipped = 0
    failed = []
    total = len(texts) * len(VOICES)
    tmpdir = Path(tempfile.mkdtemp(prefix="takt-tts-"))
    try:
        for it in texts:
            t = it["t"]
            h = it.get("h") or hash_of(t)
            if hash_of(t) != h:
                # keep extractor hash if canon matches; else rehash consistently
                h = hash_of(t)
            rec = manifest["items"].setdefault(h, {"t": t})
            rrec = ref["items"].setdefault(h, {})
            for vk, voice in VOICES.items():
                dest = path_for(vk, h)
                rec[vk] = str(dest.relative_to(AUDIO))
                need = (not dest.exists() or dest.stat().st_size < 200) or (vk not in rrec)
                if dest.exists() and dest.stat().st_size >= 200 and vk in rrec:
                    skipped += 1
                    done += 1
                    continue
                try:
                    samples, sr = kokoro.create(t, voice=voice, speed=1.0, lang="en-us")
                    samples = np.asarray(samples, dtype=np.float32)
                    wav = tmpdir / f"{vk}_{h}.wav"
                    sf.write(wav, samples, sr)
                    if need and (not dest.exists() or dest.stat().st_size < 200):
                        encode_mp3(wav, dest)
                    if vk not in rrec:
                        # analyze at native sr (24k)
                        rrec[vk] = analyze(samples, int(sr))
                    wav.unlink(missing_ok=True)
                except Exception as e:
                    failed.append({"h": h, "v": vk, "t": t[:80], "err": str(e)[:200]})
                    print("FAIL", vk, t[:60], e, flush=True)
                done += 1
                if done % 50 == 0:
                    elapsed = time.time() - t0
                    rate = done / max(1, elapsed)
                    eta = (total - done) / max(0.01, rate)
                    print(f"[{done}/{total}] skip={skipped} fail={len(failed)} {rate:.2f}/s eta={eta/60:.1f}m", flush=True)
                    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
                    ref_path.write_text(json.dumps(ref, ensure_ascii=False, separators=(",", ":")))
        manifest["n"] = len(manifest["items"])
        manifest["generated"] = time.strftime("%Y-%m-%d")
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")))
        ref_path.write_text(json.dumps(ref, ensure_ascii=False, separators=(",", ":")))
        # size report
        sizes = []
        for p in AUDIO.rglob("*.mp3"):
            sizes.append(p.stat().st_size)
        print("DONE", "files", len(sizes), "mp3_mb", round(sum(sizes)/1e6, 2),
              "manifest_kb", round(manifest_path.stat().st_size/1024, 1),
              "ref_kb", round(ref_path.stat().st_size/1024, 1),
              "fail", len(failed), "sec", round(time.time()-t0, 1), flush=True)
        if failed:
            (AUDIO / "gen-failures.json").write_text(json.dumps(failed, ensure_ascii=False, indent=1))
    finally:
        for p in tmpdir.glob("*"):
            p.unlink(missing_ok=True)
        try:
            tmpdir.rmdir()
        except OSError:
            pass

if __name__ == "__main__":
    main()
