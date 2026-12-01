import json,sys,re
import eng_to_ipa as E
ws=json.load(open(sys.argv[1])); out={}
OV={'for':'fɔr','to':'tu','just':'dʒʌst','of':'ʌv','at':'æt','from':'frʌm','a':'ə','an':'æn','the':'ðə','and':'ænd','can':'kæn','was':'wʌz','were':'wɜr','have':'hæv','has':'hæz','been':'bɪn','some':'sʌm','does':'dʌz','must':'mʌst','but':'bʌt','us':'ʌs','them':'ðɛm','than':'ðæn','as':'æz','that':'ðæt','decide':'dɪˈsaɪd','tomorrow':'təˈmɑroʊ','probably':'ˈprɑbəbli','would':'wʊd','could':'kʊd','should':'ʃʊd','into':'ˈɪntu','onto':'ˈɑntu','you':'ju','your':'jʊr','or':'ɔr','by':'baɪ','with':'wɪð','up':'ʌp','out':'aʊt','off':'ɔf','on':'ɑn','in':'ɪn','do':'du','one':'wʌn','what':'wʌt','get':'ɡɛt','interested':'ˈɪntrəstɪd','because':'bɪˈkɔz','again':'əˈɡɛn','any':'ˈɛni','many':'ˈmɛni','said':'sɛd','says':'sɛz','often':'ˈɔfən','listen':'ˈlɪsən','water':'ˈwɔtər','either':'ˈiðər','neither':'ˈniðər','used':'just'}
def fix(s):
    s=s.replace('ʤ','dʒ').replace('ʧ','tʃ')
    parts=s.split(' ')
    res=[]
    for p in parts:
        if 'ˈ' not in p:
            p=p.replace('ər','ɜr') if p.count('ə')==1 and 'ər' in p else p.replace('ə','ʌ') if p.count('ə')==1 else p
        else:
            n=p.count('ˈ')
            if n>1:
                k=p.rfind('ˈ'); p=p[:k].replace('ˈ','ˌ')+p[k:]
            V='aeiouæɑɔəɛɪʊʌ'
            p=re.sub(r'ˈ([^'+V+r']*)ər',r'ˈ\1ɜr',p); p=re.sub(r'ˈ([^'+V+r']*)ə',r'ˈ\1ʌ',p)
        res.append(p)
    return ' '.join(res)
for w in ws:
    parts=[]
    for t in w.split(' '):
        lt=t.lower().strip(",.!?")
        parts.append(OV[lt] if lt in OV else None)
    conv=fix(E.convert(w)).split(' ')
    if len(conv)==len(parts): conv=[parts[i] or conv[i] for i in range(len(conv))]
    r=' '.join(conv)
    r=re.sub(r'^ˌ(.{1,3})ˈ',r'\1ˈ',r); r=re.sub(r' ˌ(.{1,3})ˈ',r' \1ˈ',r)
    r=re.sub(r'ˌ([^aeiouæɑɔəɛɪʊʌ ]*)ər',r'ˌ\1ɜr',r)
    out[w]=r
print(json.dumps(out,ensure_ascii=False))
