window.EN_META={title:"Tiếng Anh Kỹ Thuật — luyện nói kiểu ELSA",book:"Essential Grammar in Use, 3rd ed. — Raymond Murphy (Cambridge)",start:"2026-12-01",end:"2027-01-29",days:60,
driveFolder:"https://drive.google.com/drive/folders/1htKzuKiIggG2hlmfxYPYuisk4TW-jGlX",
bookLink:"https://drive.google.com/file/d/1yK92sIpRcrXPZx6AnbuuxSdukPtjS181/view"};
/* Kế hoạch 60 ngày: 115 unit theo đúng thứ tự sách. Ngày 7,14,…,56 kiểm tra tuần; 58–59 tổng ôn; 60 thi cuối. */
(function(){
  const N=60, TESTS=[7,14,21,28,35,42,49,56], REV=[58,59], FINAL=60, U=115;
  const study=[]; for(let d=1;d<=N;d++) if(!TESTS.includes(d)&&!REV.includes(d)&&d!==FINAL) study.push(d);
  const L=n=>(window.EN_UNITS||[]).find(u=>u.n===n)||{t:'Unit '+n};
  const WD=["Chủ Nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"];
  const byDay={}; study.forEach((d,i)=>{ const a=Math.round(U*i/study.length)+1, b=Math.round(U*(i+1)/study.length); const ls=[]; for(let k=a;k<=b;k++) ls.push(k); byDay[d]=ls; });
  const testUnits={}; TESTS.forEach((t,i)=>{ const ls=[]; for(let d=t-6;d<t;d++) if(byDay[d]) ls.push(...byDay[d]); testUnits['tuan-'+(i+1)]=ls; });
  const all=[]; for(let k=1;k<=U;k++) all.push(k);
  const rng=ls=>ls.length>1?'Unit '+ls[0]+'–'+ls[ls.length-1]:'Unit '+ls[0];
  window.EN_TEST_UNITS=testUnits; window.EN_TEST_UNITS.cuoi=all;
  window.EN_TEST_DAYS={}; TESTS.forEach((t,i)=>window.EN_TEST_DAYS[t]='tuan-'+(i+1)); window.EN_TEST_DAYS[FINAL]='cuoi';
  window.EN_PLAN=[]; for(let n=1;n<=N;n++){ const d=new Date(2026,11,n); const dd=String(d.getDate()).padStart(2,'0'),mm=String(d.getMonth()+1).padStart(2,'0');
    let lessons,kind,title,detail;
    if(byDay[n]){ lessons=byDay[n]; kind=n===1?'foundation':'study'; title=rng(lessons)+': '+lessons.map(k=>L(k).t).join(' · ');
      detail=(n===1?'Làm quen cách học (IPA, micro chấm điểm). ':'')+'Học theo sách: đọc giải thích từng unit (trang trái), làm bài tập kiểu sách (trang phải), học từ của unit, nghe và nói câu mẫu. Sách trang '+(lessons[0]*2)+'–'+(lessons[lessons.length-1]*2+1)+'.'; }
    else if(TESTS.includes(n)){ const id=window.EN_TEST_DAYS[n]; lessons=testUnits[id]; kind='test'; title='Ôn tập + kiểm tra tuần '+id.slice(5)+' ('+rng(lessons)+')'; detail='Ôn lại các unit trong tuần rồi làm đề kiểm tra chấm tự động. Sau đó ôn từ yếu.'; }
    else if(n===58){ lessons=all.slice(0,57); kind='review'; title='Tổng ôn 1: Unit 1–57'; detail='Các thì, bị động, động từ khuyết thiếu, câu hỏi, -ing/to, đại từ. Xem Phụ lục 1–4 (bị động, động từ bất quy tắc, dạng rút gọn).'; }
    else if(n===59){ lessons=all.slice(57); kind='review'; title='Tổng ôn 2: Unit 58–115'; detail='Mạo từ, từ hạn định, tính từ/trạng từ, trật tự từ, liên từ, giới từ, cụm động từ. Xem Phụ lục 5–7 (chính tả, cụm động từ).'; }
    else { lessons=all; kind='test'; title='Thi cuối khóa (Unit 1–115)'; detail='Đề tổng hợp toàn bộ 115 unit, chấm tự động. Xem kết quả và chọn unit cần ôn tiếp.'; }
    window.EN_PLAN.push({n,iso:d.getFullYear()+'-'+mm+'-'+dd,date_vi:dd+'/'+mm+'/'+d.getFullYear(),wday:WD[d.getDay()],lessons,kind,title,detail}); }
})();
/* Câu dùng hằng ngày ở công ty / trên lớp */
window.EN_CLASSROOM=[
{en:"Good morning, everyone.",vi:"Chào buổi sáng mọi người."},
{en:"Sorry, could you say that again?",vi:"Xin lỗi, bạn nói lại được không?"},
{en:"Could you speak more slowly, please?",vi:"Bạn nói chậm hơn được không?"},
{en:"How do you spell that?",vi:"Từ đó đánh vần thế nào?"},
{en:"What does this word mean?",vi:"Từ này nghĩa là gì?"},
{en:"How do you say this in English?",vi:"Cái này tiếng Anh nói thế nào?"},
{en:"I don't understand.",vi:"Tôi không hiểu."},
{en:"Let me check and call you back.",vi:"Để tôi kiểm tra rồi gọi lại cho bạn."},
{en:"Can you send me the drawing by email?",vi:"Bạn gửi bản vẽ qua email cho tôi được không?"},
{en:"The meeting starts at two o'clock.",vi:"Cuộc họp bắt đầu lúc hai giờ."},
{en:"Thank you for your help.",vi:"Cảm ơn bạn đã giúp."},
{en:"See you tomorrow.",vi:"Hẹn gặp lại ngày mai."}];
/* Cặp tối thiểu (minimal pairs) — lỗi phát âm của người Việt */
window.EN_PAIRS=[
{a:{w:"ship",ipa:"/ʃɪp/",vi:"con tàu; giao hàng"},b:{w:"sheep",ipa:"/ʃiːp/",vi:"con cừu"},focus:"/ɪ/ ngắn vs /iː/ dài"},
{a:{w:"live",ipa:"/lɪv/",vi:"sống"},b:{w:"leave",ipa:"/liːv/",vi:"rời đi"},focus:"/ɪ/ vs /iː/"},
{a:{w:"three",ipa:"/θriː/",vi:"số ba"},b:{w:"tree",ipa:"/triː/",vi:"cái cây"},focus:"/θ/ vs /t/"},
{a:{w:"think",ipa:"/θɪŋk/",vi:"nghĩ"},b:{w:"sink",ipa:"/sɪŋk/",vi:"bồn rửa"},focus:"/θ/ vs /s/"},
{a:{w:"they",ipa:"/ðeɪ/",vi:"họ"},b:{w:"day",ipa:"/deɪ/",vi:"ngày"},focus:"/ð/ vs /d/"},
{a:{w:"man",ipa:"/mæn/",vi:"người đàn ông"},b:{w:"men",ipa:"/men/",vi:"những người đàn ông"},focus:"/æ/ vs /e/"},
{a:{w:"light",ipa:"/laɪt/",vi:"đèn, ánh sáng"},b:{w:"right",ipa:"/raɪt/",vi:"đúng; bên phải"},focus:"/l/ vs /r/"},
{a:{w:"wire",ipa:"/ˈwaɪər/",vi:"dây điện"},b:{w:"fire",ipa:"/ˈfaɪər/",vi:"lửa"},focus:"/w/ vs /f/"},
{a:{w:"made",ipa:"/meɪd/",vi:"đã làm"},b:{w:"may",ipa:"/meɪ/",vi:"có thể"},focus:"giữ âm cuối /d/"},
{a:{w:"fixed",ipa:"/fɪkst/",vi:"đã sửa"},b:{w:"fix",ipa:"/fɪks/",vi:"sửa"},focus:"đuôi -ed /t/"},
{a:{w:"runs",ipa:"/rʌnz/",vi:"chạy (ngôi 3)"},b:{w:"run",ipa:"/rʌn/",vi:"chạy"},focus:"đuôi -s /z/"},
{a:{w:"fifteen",ipa:"/ˌfɪfˈtiːn/",vi:"15"},b:{w:"fifty",ipa:"/ˈfɪfti/",vi:"50"},focus:"trọng âm số đếm"},
{a:{w:"close",ipa:"/kloʊz/",vi:"đóng (động từ)"},b:{w:"clothes",ipa:"/kloʊðz/",vi:"quần áo"},focus:"/z/ vs /ðz/"},
{a:{w:"van",ipa:"/væn/",vi:"xe tải nhỏ"},b:{w:"fan",ipa:"/fæn/",vi:"quạt"},focus:"/v/ hữu thanh vs /f/ vô thanh"}];
/* Trọng âm từ (thay cho bộ thanh điệu tiếng Trung) */
window.EN_STRESS=[
{hint:"Nhấn âm 1 — Oo",items:[{w:"motor",ipa:"/ˈmoʊtər/",vi:"động cơ"},{w:"cable",ipa:"/ˈkeɪbl/",vi:"cáp"},{w:"meter",ipa:"/ˈmiːtər/",vi:"đồng hồ đo"},{w:"problem",ipa:"/ˈprɑːbləm/",vi:"vấn đề"}]},
{hint:"Nhấn âm 2 — oO",items:[{w:"replace",ipa:"/rɪˈpleɪs/",vi:"thay thế"},{w:"install",ipa:"/ɪnˈstɔːl/",vi:"lắp đặt"},{w:"design",ipa:"/dɪˈzaɪn/",vi:"thiết kế"},{w:"machine",ipa:"/məˈʃiːn/",vi:"máy"}]},
{hint:"Ba âm tiết — Ooo",items:[{w:"customer",ipa:"/ˈkʌstəmər/",vi:"khách hàng"},{w:"factory",ipa:"/ˈfæktəri/",vi:"nhà máy"},{w:"operator",ipa:"/ˈɑːpəreɪtər/",vi:"người vận hành"},{w:"terminal",ipa:"/ˈtɜːrmɪnl/",vi:"cầu đấu"}]},
{hint:"Ba âm tiết — oOo",items:[{w:"electric",ipa:"/ɪˈlektrɪk/",vi:"điện"},{w:"inverter",ipa:"/ɪnˈvɜːrtər/",vi:"biến tần"},{w:"component",ipa:"/kəmˈpoʊnənt/",vi:"linh kiện"},{w:"conveyor",ipa:"/kənˈveɪər/",vi:"băng tải"}]},
{hint:"Đuôi -tion: nhấn ngay trước -tion",items:[{w:"insulation",ipa:"/ˌɪnsəˈleɪʃn/",vi:"cách điện"},{w:"vibration",ipa:"/vaɪˈbreɪʃn/",vi:"độ rung"},{w:"communication",ipa:"/kəˌmjuːnɪˈkeɪʃn/",vi:"truyền thông"},{w:"specification",ipa:"/ˌspesɪfɪˈkeɪʃn/",vi:"thông số"}]}];
/* Đánh giá đầu vào: 16 câu lấy từ các unit trải đều cuốn sách */
window.EN_PLACEMENT_UNITS=[1,5,10,12,15,20,21,26,31,44,52,65,76,88,99,103];
