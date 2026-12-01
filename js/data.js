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
/* Bộ từ vựng kỹ thuật bổ sung (nhãn "bổ sung") — [từ, IPA, nghĩa, nhóm] */
window.EN_TECH=(function(){const G={dien:"Điện cơ bản",plc:"PLC & tự động hóa",co:"Cơ khí & máy",an:"An toàn",vp:"Công việc & email",qc:"Chất lượng & kiểm tra"};
const R=[
["resistance","/rɪˈzɪstəns/","điện trở (đại lượng)","dien"],["resistor","/rɪˈzɪstər/","điện trở (linh kiện)","dien"],["capacitor","/kəˈpæsɪtər/","tụ điện","dien"],
["power","/ˈpaʊər/","công suất; nguồn điện","dien"],["single phase","/ˈsɪŋɡl feɪz/","một pha","dien"],["three phase","/θriː feɪz/","ba pha","dien"],
["neutral","/ˈnuːtrəl/","dây trung tính","dien"],["switch","/swɪtʃ/","công tắc","dien"],["socket","/ˈsɑːkɪt/","ổ cắm","dien"],["plug","/plʌɡ/","phích cắm","dien"],
["copper","/ˈkɑːpər/","đồng (kim loại)","dien"],["wire stripper","/ˈwaɪər ˈstrɪpər/","kìm tuốt dây","dien"],["crimp","/krɪmp/","bấm cốt","dien"],
["ferrule","/ˈferuːl/","đầu cốt pin rỗng","dien"],["shielded cable","/ˈʃiːldɪd ˈkeɪbl/","cáp chống nhiễu","dien"],["voltage drop","/ˈvoʊltɪdʒ drɑːp/","sụt áp","dien"],
["power factor","/ˈpaʊər ˈfæktər/","hệ số công suất","dien"],["leakage current","/ˈliːkɪdʒ ˈkɜːrənt/","dòng rò","dien"],["residual current device","/rɪˈzɪdʒuəl ˈkɜːrənt dɪˈvaɪs/","thiết bị chống dòng rò (RCD)","dien"],
["surge protector","/sɜːrdʒ prəˈtektər/","thiết bị chống sét lan truyền","dien"],["generator","/ˈdʒenəreɪtər/","máy phát điện","dien"],["battery","/ˈbætəri/","pin, ắc quy","dien"],
["ladder logic","/ˈlædər ˈlɑːdʒɪk/","logic dạng thang","plc"],["rung","/rʌŋ/","một dòng (nấc) trong sơ đồ thang","plc"],["coil","/kɔɪl/","cuộn dây (rơ-le/ngõ ra)","plc"],
["contact","/ˈkɑːntækt/","tiếp điểm","plc"],["scan time","/skæn taɪm/","thời gian quét","plc"],["address","/ˈædres/","địa chỉ (bộ nhớ, I/O)","plc"],
["register","/ˈredʒɪstər/","thanh ghi","plc"],["data block","/ˈdeɪtə blɑːk/","khối dữ liệu","plc"],["function block","/ˈfʌŋkʃn blɑːk/","khối chức năng","plc"],
["download","/ˈdaʊnloʊd/","nạp chương trình xuống","plc"],["upload","/ˈʌploʊd/","tải chương trình lên","plc"],["online","/ˌɑːnˈlaɪn/","trực tuyến (kết nối PLC)","plc"],
["sequence","/ˈsiːkwəns/","trình tự","plc"],["step","/step/","bước","plc"],["setpoint","/ˈsetpɔɪnt/","giá trị đặt","plc"],["feedback","/ˈfiːdbæk/","tín hiệu phản hồi","plc"],
["encoder","/ɪnˈkoʊdər/","bộ mã hóa vòng quay","plc"],["actuator","/ˈæktʃueɪtər/","cơ cấu chấp hành","plc"],["solenoid valve","/ˈsoʊlənɔɪd vælv/","van điện từ","plc"],
["PID control","/ˌpiː aɪ ˈdiː kənˈtroʊl/","điều khiển PID","plc"],["SCADA","/ˈskɑːdə/","hệ thống giám sát SCADA","plc"],["remote I/O","/rɪˈmoʊt ˌaɪ ˈoʊ/","I/O từ xa","plc"],
["IP address","/ˌaɪ ˈpiː ˈædres/","địa chỉ IP","plc"],["baud rate","/bɔːd reɪt/","tốc độ baud","plc"],["sink","/sɪŋk/","kiểu NPN (sink)","plc"],["source","/sɔːrs/","kiểu PNP (source)","plc"],
["gearbox","/ˈɡɪrbɑːks/","hộp số","co"],["shaft","/ʃæft/","trục","co"],["coupling","/ˈkʌplɪŋ/","khớp nối","co"],["belt","/belt/","dây đai","co"],["chain","/tʃeɪn/","xích","co"],
["bolt","/boʊlt/","bu lông","co"],["nut","/nʌt/","đai ốc","co"],["screw","/skruː/","vít","co"],["washer","/ˈwɑːʃər/","vòng đệm","co"],["spanner","/ˈspænər/","cờ lê (Anh)","co"],
["wrench","/rentʃ/","cờ lê (Mỹ)","co"],["screwdriver","/ˈskruːdraɪvər/","tua vít","co"],["torque","/tɔːrk/","mô-men xoắn","co"],["speed","/spiːd/","tốc độ","co"],
["cylinder","/ˈsɪlɪndər/","xi lanh","co"],["compressed air","/kəmˈprest er/","khí nén","co"],["lubricate","/ˈluːbrɪkeɪt/","bôi trơn","co"],["leak","/liːk/","rò rỉ","co"],
["wear and tear","/wer ən ter/","hao mòn","co"],["spare part","/sper pɑːrt/","phụ tùng thay thế","co"],["filter","/ˈfɪltər/","bộ lọc","co"],["membrane","/ˈmembreɪn/","màng lọc","co"],
["hazard","/ˈhæzərd/","mối nguy","an"],["risk assessment","/rɪsk əˈsesmənt/","đánh giá rủi ro","an"],["warning sign","/ˈwɔːrnɪŋ saɪn/","biển cảnh báo","an"],
["fire extinguisher","/ˈfaɪər ɪkˈstɪŋɡwɪʃər/","bình chữa cháy","an"],["first aid","/fɜːrst eɪd/","sơ cứu","an"],["permit to work","/ˈpɜːrmɪt tə wɜːrk/","giấy phép làm việc","an"],
["arc flash","/ɑːrk flæʃ/","hồ quang điện","an"],["insulated gloves","/ˈɪnsəleɪtɪd ɡlʌvz/","găng tay cách điện","an"],["safety shoes","/ˈseɪfti ʃuːz/","giày bảo hộ","an"],
["evacuate","/ɪˈvækjueɪt/","sơ tán","an"],["injury","/ˈɪndʒəri/","chấn thương","an"],["accident","/ˈæksɪdənt/","tai nạn","an"],["guard","/ɡɑːrd/","tấm che chắn bảo vệ","an"],
["deadline","/ˈdedlaɪn/","hạn chót","vp"],["quotation","/kwoʊˈteɪʃn/","báo giá","vp"],["purchase order","/ˈpɜːrtʃəs ˈɔːrdər/","đơn đặt hàng (PO)","vp"],
["invoice","/ˈɪnvɔɪs/","hóa đơn","vp"],["lead time","/liːd taɪm/","thời gian giao hàng","vp"],["attachment","/əˈtætʃmənt/","tệp đính kèm","vp"],
["meeting","/ˈmiːtɪŋ/","cuộc họp","vp"],["agenda","/əˈdʒendə/","chương trình họp","vp"],["confirm","/kənˈfɜːrm/","xác nhận","vp"],["urgent","/ˈɜːrdʒənt/","khẩn cấp","vp"],
["available","/əˈveɪləbl/","có sẵn; rảnh","vp"],["shift","/ʃɪft/","ca làm việc","vp"],["overtime","/ˈoʊvərtaɪm/","làm thêm giờ","vp"],["handover","/ˈhændoʊvər/","bàn giao","vp"],
["training","/ˈtreɪnɪŋ/","đào tạo","vp"],["warranty","/ˈwɔːrənti/","bảo hành","vp"],["site","/saɪt/","công trường, hiện trường","vp"],["contract","/ˈkɑːntrækt/","hợp đồng","vp"],
["inspection","/ɪnˈspekʃn/","kiểm tra, giám định","qc"],["tolerance","/ˈtɑːlərəns/","dung sai","qc"],["defect","/ˈdiːfekt/","khuyết tật, lỗi sản phẩm","qc"],
["accuracy","/ˈækjərəsi/","độ chính xác","qc"],["sample","/ˈsæmpl/","mẫu thử","qc"],["checklist","/ˈtʃeklɪst/","danh sách kiểm tra","qc"],
["standard","/ˈstændərd/","tiêu chuẩn","qc"],["result","/rɪˈzʌlt/","kết quả","qc"],["pass","/pæs/","đạt","qc"],["fail","/feɪl/","không đạt","qc"],
["acceptance test","/əkˈseptəns test/","nghiệm thu (FAT/SAT)","qc"],["water purifier","/ˈwɔːtər ˈpjʊrɪfaɪər/","máy lọc nước","qc"],["reverse osmosis","/rɪˈvɜːrs ɑːzˈmoʊsɪs/","thẩm thấu ngược (RO)","qc"],
["flow rate","/floʊ reɪt/","lưu lượng","qc"],["pressure gauge","/ˈpreʃər ɡeɪdʒ/","đồng hồ áp suất","qc"],["temperature","/ˈtemprətʃər/","nhiệt độ","qc"]];
return {groups:G, words:R.map(r=>({w:r[0],ipa:r[1],vi:r[2],grp:r[3]}))};})();
/* Hội thoại đối đáp rẽ nhánh. style: polite (lịch sự/trang trọng), natural (tự nhiên), casual (thân mật), weak (chưa phù hợp) */
window.EN_SCEN=[
{id:"gap-chuyen-gia",title:"Đón chuyên gia nước ngoài",cat:"Chào hỏi",lesson:1,level:1,intro:"Bạn ra cổng nhà máy đón kỹ sư Anna từ nhà cung cấp Đức.",
nodes:{
s:{npc:{en:"Hello, are you Mr. Quoc?",vi:"Xin chào, anh là anh Quốc phải không?"},opts:[
{en:"Yes, I am. Nice to meet you, Anna.",vi:"Vâng, là tôi. Rất vui được gặp chị, Anna.",style:"natural",next:"a"},
{en:"Yes, that's me. Welcome to Karofi!",vi:"Vâng, tôi đây. Chào mừng chị đến Karofi!",style:"polite",next:"a"},
{en:"Yes, I'm.",vi:"Vâng, tôi là.",style:"weak",fb:"Không rút gọn ở cuối câu trả lời: nói 'Yes, I am.'",next:"a"}]},
a:{npc:{en:"Nice to meet you too. Sorry, I'm a little late. The traffic was terrible.",vi:"Tôi cũng rất vui. Xin lỗi tôi đến hơi trễ. Kẹt xe kinh khủng."},opts:[
{en:"No problem. How was your flight?",vi:"Không sao. Chuyến bay của chị thế nào?",style:"natural",next:"b"},
{en:"That's OK. Would you like a coffee first?",vi:"Không sao ạ. Chị có muốn uống cà phê trước không?",style:"polite",next:"c"}]},
b:{npc:{en:"It was long, but OK. I'm a bit tired.",vi:"Dài nhưng ổn. Tôi hơi mệt."},opts:[
{en:"Would you like to rest before the meeting?",vi:"Chị có muốn nghỉ trước cuộc họp không?",style:"polite",next:"c"},
{en:"Let's go to the meeting room. It's this way.",vi:"Mình đến phòng họp nhé. Lối này.",style:"natural",next:"end"}]},
c:{npc:{en:"Yes, please. A coffee would be great.",vi:"Vâng. Một ly cà phê thì tuyệt."},opts:[
{en:"Sure. Then I'll show you the production line.",vi:"Được. Sau đó tôi sẽ dẫn chị xem dây chuyền.",style:"natural",next:"end"},
{en:"OK. Follow me, please.",vi:"Vâng. Mời chị đi theo tôi.",style:"polite",next:"end"}]},
end:{npc:{en:"Perfect. Thank you, Quoc.",vi:"Tuyệt. Cảm ơn anh Quốc."},end:true}}},
{id:"bao-cao-su-co",title:"Báo cáo sự cố cho sếp",cat:"Nhà máy",lesson:5,level:2,intro:"Sếp người Hàn hỏi về sự cố dừng dây chuyền sáng nay.",
nodes:{
s:{npc:{en:"I heard line two stopped this morning. What happened?",vi:"Tôi nghe nói sáng nay dây chuyền 2 dừng. Chuyện gì vậy?"},opts:[
{en:"The main breaker tripped at nine because of a short circuit.",vi:"Aptomat tổng nhảy lúc chín giờ do ngắn mạch.",style:"natural",next:"a"},
{en:"There was a short circuit, so the main breaker tripped.",vi:"Có ngắn mạch nên aptomat tổng nhảy.",style:"natural",next:"a"},
{en:"Breaker trip. Short circuit.",vi:"Aptomat nhảy. Ngắn mạch.",style:"weak",fb:"Đủ ý nhưng cụt; hãy nói thành câu: 'The breaker tripped because of a short circuit.'",next:"a"}]},
a:{npc:{en:"I see. How long was the downtime?",vi:"Tôi hiểu. Dừng máy bao lâu?"},opts:[
{en:"About forty minutes. We restarted the line at nine forty.",vi:"Khoảng bốn mươi phút. Chúng tôi chạy lại lúc chín giờ bốn mươi.",style:"natural",next:"b"},
{en:"It was forty minutes.",vi:"Bốn mươi phút.",style:"natural",next:"b"}]},
b:{npc:{en:"Did you find the root cause?",vi:"Đã tìm ra nguyên nhân gốc chưa?"},opts:[
{en:"Yes. A cable was damaged by a forklift. We've replaced it.",vi:"Rồi. Một sợi cáp bị xe nâng làm hỏng. Chúng tôi đã thay.",style:"natural",next:"c"},
{en:"Not yet. We're still checking the cables.",vi:"Chưa. Chúng tôi vẫn đang kiểm tra cáp.",style:"natural",next:"c2"}]},
c:{npc:{en:"Good. Please write a short report and send it to me today.",vi:"Tốt. Viết báo cáo ngắn gửi tôi hôm nay nhé."},opts:[
{en:"Sure. I'll send it before five o'clock.",vi:"Vâng. Tôi sẽ gửi trước năm giờ.",style:"natural",next:"end"},
{en:"Certainly. Should I add photos too?",vi:"Chắc chắn rồi. Tôi có nên thêm ảnh không?",style:"polite",next:"end"}]},
c2:{npc:{en:"OK. Call me when you know more.",vi:"Được. Khi nào biết thêm thì gọi tôi."},opts:[
{en:"I will. I think we'll find it in an hour.",vi:"Vâng. Tôi nghĩ một tiếng nữa sẽ tìm ra.",style:"natural",next:"end"}]},
end:{npc:{en:"Thanks for the update.",vi:"Cảm ơn đã cập nhật."},end:true}}},
{id:"goi-ho-tro",title:"Gọi hỗ trợ kỹ thuật biến tần",cat:"Điện thoại",lesson:14,level:3,intro:"Biến tần báo lỗi, bạn gọi tổng đài hỗ trợ của hãng.",
nodes:{
s:{npc:{en:"Technical support, this is Mark speaking. How can I help you?",vi:"Hỗ trợ kỹ thuật, tôi là Mark. Tôi giúp gì được?"},opts:[
{en:"Hello, this is Quoc from Karofi. Our inverter shows error E07.",vi:"Xin chào, tôi là Quốc ở Karofi. Biến tần của chúng tôi báo lỗi E07.",style:"polite",next:"a"},
{en:"Hi. My inverter has a problem.",vi:"Chào. Biến tần của tôi có vấn đề.",style:"casual",fb:"Ổn, nhưng nên giới thiệu tên, công ty và mã lỗi ngay để tiết kiệm thời gian.",next:"a0"}]},
a0:{npc:{en:"OK. Can you tell me your name and the error code?",vi:"Vâng. Anh cho biết tên và mã lỗi được không?"},opts:[
{en:"My name is Quoc. The error code is E07.",vi:"Tôi tên Quốc. Mã lỗi là E07.",style:"natural",next:"a"}]},
a:{npc:{en:"E07 means overvoltage during deceleration. When does it happen?",vi:"E07 là quá áp khi giảm tốc. Lỗi xảy ra khi nào?"},opts:[
{en:"It happens when the motor stops.",vi:"Nó xảy ra khi động cơ dừng.",style:"natural",next:"b"},
{en:"Every time we press the stop button.",vi:"Mỗi lần chúng tôi nhấn nút dừng.",style:"natural",next:"b"}]},
b:{npc:{en:"What is the deceleration time?",vi:"Thời gian giảm tốc là bao nhiêu?"},opts:[
{en:"It's one second.",vi:"Một giây.",style:"natural",next:"c"},
{en:"Sorry, could you say that again, please?",vi:"Xin lỗi, anh nói lại được không?",style:"polite",next:"b2"}]},
b2:{npc:{en:"Sure. What is the deceleration time? Parameter P zero eight.",vi:"Được. Thời gian giảm tốc là bao nhiêu? Thông số P08."},opts:[
{en:"Let me check. It's one second.",vi:"Để tôi xem. Một giây.",style:"natural",next:"c"}]},
c:{npc:{en:"That's too short. Please set it to five seconds and try again.",vi:"Quá ngắn. Cài thành năm giây rồi thử lại."},opts:[
{en:"OK, I'll try that. Should we install a braking resistor too?",vi:"Được, tôi sẽ thử. Chúng tôi có nên lắp điện trở xả không?",style:"natural",next:"d"},
{en:"Thank you very much. I'll call you back if it doesn't work.",vi:"Cảm ơn nhiều. Nếu không được tôi sẽ gọi lại.",style:"polite",next:"end"}]},
d:{npc:{en:"Only if the load is heavy. Try the new time first.",vi:"Chỉ khi tải nặng. Thử thời gian mới trước đã."},opts:[
{en:"Got it. Thanks for your help.",vi:"Hiểu rồi. Cảm ơn anh đã giúp.",style:"natural",next:"end"}]},
end:{npc:{en:"You're welcome. Have a nice day.",vi:"Không có gì. Chúc một ngày tốt lành."},end:true}}},
{id:"an-toan",title:"Hướng dẫn an toàn cho khách",cat:"An toàn",lesson:11,level:2,intro:"Một khách hàng muốn vào khu sản xuất. Bạn phổ biến nội quy.",
nodes:{
s:{npc:{en:"Can I go into the production area now?",vi:"Tôi vào khu sản xuất bây giờ được không?"},opts:[
{en:"Yes, but you must wear safety glasses and a helmet first.",vi:"Được, nhưng anh phải đeo kính và mũ bảo hộ trước.",style:"natural",next:"a"},
{en:"Of course. Here is your PPE. Please put it on.",vi:"Tất nhiên. Đây là đồ bảo hộ. Mời anh mặc vào.",style:"polite",next:"a"}]},
a:{npc:{en:"Do I need to wear gloves too?",vi:"Tôi có cần đeo găng tay không?"},opts:[
{en:"No, you don't need to. But you mustn't touch the machines.",vi:"Không cần. Nhưng anh không được chạm vào máy.",style:"natural",next:"b"},
{en:"You mustn't wear gloves.",vi:"Anh không được đeo găng tay.",style:"weak",fb:"Nghĩa sai: 'mustn't' = cấm. Muốn nói 'không cần' dùng 'You don't need to'.",next:"b"}]},
b:{npc:{en:"Can I take photos?",vi:"Tôi chụp ảnh được không?"},opts:[
{en:"I'm sorry, you can't. It's company policy.",vi:"Xin lỗi, không được. Đó là quy định công ty.",style:"polite",next:"c"},
{en:"Only in the showroom, not on the line.",vi:"Chỉ trong phòng trưng bày, không chụp trên dây chuyền.",style:"natural",next:"c"}]},
c:{npc:{en:"I understand. What should I do if the alarm goes off?",vi:"Tôi hiểu. Nếu chuông báo động kêu thì tôi nên làm gì?"},opts:[
{en:"Follow me to the emergency exit and stay calm.",vi:"Đi theo tôi ra lối thoát hiểm và giữ bình tĩnh.",style:"natural",next:"end"},
{en:"You should go to the green exit sign and wait outside.",vi:"Anh nên đi về phía biển thoát hiểm màu xanh và chờ bên ngoài.",style:"natural",next:"end"}]},
end:{npc:{en:"Thanks. I feel safe now.",vi:"Cảm ơn. Giờ tôi thấy yên tâm."},end:true}}},
{id:"dat-hang",title:"Đặt linh kiện với nhà cung cấp",cat:"Mua hàng",lesson:10,level:2,intro:"Bạn gọi nhà cung cấp để đặt 10 cảm biến tiệm cận.",
nodes:{
s:{npc:{en:"Good morning, ABC Automation. How may I help you?",vi:"Chào buổi sáng, ABC Automation. Tôi giúp gì được?"},opts:[
{en:"Good morning. I'd like to order ten proximity sensors.",vi:"Chào buổi sáng. Tôi muốn đặt mười cảm biến tiệm cận.",style:"polite",next:"a"},
{en:"I want ten sensors.",vi:"Tôi muốn mười cảm biến.",style:"casual",fb:"Hơi cộc; trong công việc dùng 'I'd like to order…' lịch sự hơn.",next:"a"}]},
a:{npc:{en:"Sure. Which model do you need?",vi:"Vâng. Anh cần model nào?"},opts:[
{en:"The M12, PNP, normally open model.",vi:"Loại M12, PNP, thường mở.",style:"natural",next:"b"},
{en:"I'll send you the part number by email.",vi:"Tôi sẽ gửi mã hàng qua email.",style:"natural",next:"b"}]},
b:{npc:{en:"Thank you. The lead time is two weeks. Is that OK?",vi:"Cảm ơn. Thời gian giao hàng là hai tuần. Được không anh?"},opts:[
{en:"That's too long. Could you deliver them this week?",vi:"Lâu quá. Anh giao trong tuần này được không?",style:"polite",next:"c"},
{en:"Yes, that's fine. Please send me a quotation.",vi:"Được. Gửi tôi báo giá nhé.",style:"natural",next:"end"}]},
c:{npc:{en:"We have five in stock. We can send those tomorrow and the rest next week.",vi:"Chúng tôi còn năm cái. Mai gửi năm cái, số còn lại tuần sau."},opts:[
{en:"Great, let's do that. Please send me the quotation today.",vi:"Tuyệt, làm vậy nhé. Hôm nay gửi tôi báo giá.",style:"natural",next:"end"}]},
end:{npc:{en:"No problem. I'll email it within an hour.",vi:"Không vấn đề. Trong một giờ tôi sẽ gửi email."},end:true}}},
{id:"giai-thich-mach",title:"Giải thích mạch điều khiển",cat:"Nhà máy",lesson:15,level:3,intro:"Một kỹ sư mới hỏi bạn về mạch khởi động động cơ.",
nodes:{
s:{npc:{en:"Could you explain how this start circuit works?",vi:"Anh giải thích mạch khởi động này hoạt động thế nào được không?"},opts:[
{en:"Sure. When you press start, the contactor coil is energized.",vi:"Được. Khi nhấn start, cuộn hút khởi động từ có điện.",style:"natural",next:"a"},
{en:"Of course. Let me show you the drawing first.",vi:"Tất nhiên. Để tôi cho anh xem bản vẽ trước.",style:"polite",next:"a"}]},
a:{npc:{en:"And why does the motor keep running when I release the button?",vi:"Sao thả nút ra động cơ vẫn chạy?"},opts:[
{en:"Because the holding contact keeps the coil on.",vi:"Vì tiếp điểm tự duy trì giữ cuộn dây có điện.",style:"natural",next:"b"},
{en:"It's because of the self-holding contact in parallel with the start button.",vi:"Là do tiếp điểm tự duy trì mắc song song với nút start.",style:"natural",next:"b"}]},
b:{npc:{en:"What happens if the motor overheats?",vi:"Nếu động cơ quá nhiệt thì sao?"},opts:[
{en:"If it overheats, the thermal relay opens, so the motor stops.",vi:"Nếu quá nhiệt, rơ-le nhiệt mở ra nên động cơ dừng.",style:"natural",next:"end"},
{en:"The thermal relay trips and cuts the coil.",vi:"Rơ-le nhiệt tác động và cắt cuộn dây.",style:"natural",next:"end"}]},
end:{npc:{en:"That's clear. Thank you!",vi:"Rõ rồi. Cảm ơn anh!"},end:true}}},
{id:"hop-tien-do",title:"Họp tiến độ dự án",cat:"Họp",lesson:7,level:2,intro:"Quản lý dự án hỏi về tiến độ tủ điện cho dây chuyền RO.",
nodes:{
s:{npc:{en:"How is the new panel for the RO line going?",vi:"Tủ điện mới cho dây chuyền RO tiến triển thế nào?"},opts:[
{en:"It's going well. We've finished the wiring.",vi:"Tốt ạ. Chúng tôi đã đi dây xong.",style:"natural",next:"a"},
{en:"We're a little behind schedule, but we've finished the wiring.",vi:"Chúng tôi hơi chậm tiến độ, nhưng đã đi dây xong.",style:"natural",next:"a"}]},
a:{npc:{en:"Have you tested the PLC program yet?",vi:"Đã chạy thử chương trình PLC chưa?"},opts:[
{en:"Not yet. We're going to test it tomorrow.",vi:"Chưa. Ngày mai chúng tôi sẽ chạy thử.",style:"natural",next:"b"},
{en:"Yes, I've just tested it. Everything works.",vi:"Rồi, tôi vừa thử xong. Mọi thứ chạy tốt.",style:"natural",next:"b"}]},
b:{npc:{en:"When will it be ready for delivery?",vi:"Khi nào sẵn sàng giao?"},opts:[
{en:"I think it will be ready next Friday.",vi:"Tôi nghĩ thứ Sáu tuần sau sẽ xong.",style:"natural",next:"end"},
{en:"If the parts arrive on time, it'll be ready on the fifteenth.",vi:"Nếu linh kiện đến đúng hạn, ngày 15 sẽ xong.",style:"natural",next:"end"}]},
end:{npc:{en:"Great. Keep me updated.",vi:"Tốt. Cứ cập nhật cho tôi nhé."},end:true}}},
{id:"khach-san",title:"Đi công tác: nhận phòng khách sạn",cat:"Đi lại",lesson:12,level:1,intro:"Bạn đi công tác nước ngoài, đến quầy lễ tân khách sạn.",
nodes:{
s:{npc:{en:"Good evening. Do you have a reservation?",vi:"Chào buổi tối. Anh có đặt phòng trước không?"},opts:[
{en:"Yes, I do. My name is Le Dinh Quoc.",vi:"Có. Tôi tên Lê Đình Quốc.",style:"natural",next:"a"},
{en:"Good evening. I have a booking for three nights.",vi:"Chào buổi tối. Tôi đặt phòng ba đêm.",style:"polite",next:"a"}]},
a:{npc:{en:"Thank you. Could I see your passport, please?",vi:"Cảm ơn. Cho tôi xem hộ chiếu được không?"},opts:[
{en:"Sure. Here you are.",vi:"Vâng. Đây ạ.",style:"natural",next:"b"}]},
b:{npc:{en:"Your room is on the fifth floor. Would you like breakfast?",vi:"Phòng anh ở tầng năm. Anh có muốn ăn sáng không?"},opts:[
{en:"Yes, please. What time is breakfast?",vi:"Có. Bữa sáng lúc mấy giờ?",style:"natural",next:"c"},
{en:"No, thank you.",vi:"Không, cảm ơn.",style:"polite",next:"c2"}]},
c:{npc:{en:"From six thirty to ten.",vi:"Từ sáu rưỡi đến mười giờ."},opts:[
{en:"Great. Is there Wi-Fi in the room?",vi:"Tuyệt. Trong phòng có Wi-Fi không?",style:"natural",next:"end"}]},
c2:{npc:{en:"No problem. Anything else?",vi:"Không sao. Anh cần gì nữa không?"},opts:[
{en:"Could you call a taxi for me at seven tomorrow?",vi:"Bạn gọi giúp tôi taxi lúc bảy giờ sáng mai được không?",style:"polite",next:"end"}]},
end:{npc:{en:"Of course. Enjoy your stay!",vi:"Tất nhiên. Chúc anh nghỉ ngơi vui vẻ!"},end:true}}}
];
/* Phụ lục 1–7 theo sách (bảng tra cứu, diễn giải tiếng Việt) */
window.EN_APPX=[
 {n:1,t:'Active and passive',vi:'Chủ động và bị động',b:'Bị động = be (chia theo thì) + V3. Dùng khi việc được làm quan trọng hơn người làm.',tb:[['Thì','Chủ động','Bị động'],['Hiện tại đơn','They make cars here.','Cars are made here.'],['Hiện tại tiếp diễn','They are cleaning the room.','The room is being cleaned.'],['Quá khứ đơn','Someone stole my bike.','My bike was stolen.'],['Quá khứ tiếp diễn','They were repairing the road.','The road was being repaired.'],['Hiện tại hoàn thành','They have repaired the machine.','The machine has been repaired.'],['Quá khứ hoàn thành','They had finished the work.','The work had been finished.'],['will / can / must…','They will send the report.','The report will be sent.']]},
 {n:2,t:'List of irregular verbs',vi:'Bảng động từ bất quy tắc',b:'Cột 2 dùng cho quá khứ đơn (I went). Cột 3 (V3) dùng cho hiện tại hoàn thành (I have gone) và bị động (it was made).',verbs:'be was/were been|beat beat beaten|become became become|begin began begun|bend bent bent|bet bet bet|bite bit bitten|blow blew blown|break broke broken|bring brought brought|broadcast broadcast broadcast|build built built|burst burst burst|buy bought bought|catch caught caught|choose chose chosen|come came come|cost cost cost|creep crept crept|cut cut cut|deal dealt dealt|dig dug dug|do did done|draw drew drawn|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|feed fed fed|feel felt felt|fight fought fought|find found found|flee fled fled|fly flew flown|forbid forbade forbidden|forget forgot forgotten|forgive forgave forgiven|freeze froze frozen|get got got|give gave given|go went gone|grow grew grown|hang hung hung|have had had|hear heard heard|hide hid hidden|hit hit hit|hold held held|hurt hurt hurt|keep kept kept|kneel knelt knelt|know knew known|lay laid laid|lead led led|leave left left|lend lent lent|let let let|lie lay lain|light lit lit|lose lost lost|make made made|mean meant meant|meet met met|pay paid paid|put put put|quit quit quit|read read read|ride rode ridden|ring rang rung|rise rose risen|run ran run|say said said|see saw seen|seek sought sought|sell sold sold|send sent sent|set set set|sew sewed sewn|shake shook shaken|shine shone shone|shoot shot shot|show showed shown|shrink shrank shrunk|shut shut shut|sing sang sung|sink sank sunk|sit sat sat|sleep slept slept|slide slid slid|speak spoke spoken|spend spent spent|spit spat spat|split split split|spread spread spread|spring sprang sprung|stand stood stood|steal stole stolen|stick stuck stuck|sting stung stung|stink stank stunk|strike struck struck|swear swore sworn|sweep swept swept|swim swam swum|swing swung swung|take took taken|teach taught taught|tear tore torn|tell told told|think thought thought|throw threw thrown|understand understood understood|wake woke woken|wear wore worn|weep wept wept|win won won|write wrote written'},
 {n:3,t:'Irregular verbs in groups',vi:'Động từ bất quy tắc theo nhóm',b:'Học theo nhóm cùng kiểu biến đổi sẽ dễ nhớ hơn.',tb:[['Nhóm','Ví dụ'],['A A A (giống nhau cả 3)','cost cost cost · cut · hit · hurt · let · put · shut · set · spread'],['A B B (cột 2 = cột 3)','lend lent · send sent · spend spent · build built · lose lost · sleep slept · feel felt · keep kept · leave left · meet met'],['…ought / …aught','bring brought · buy bought · fight fought · think thought · catch caught · teach taught'],['i – a – u','begin began begun · drink drank drunk · ring rang rung · sing sang sung · swim swam swum'],['… – o – …en','break broke broken · choose chose chosen · speak spoke spoken · steal stole stolen · wake woke woken'],['… – ew – …own','blow blew blown · grow grew grown · know knew known · throw threw thrown · fly flew flown'],['… – ore – …orn','tear tore torn · wear wore worn · swear swore sworn']]},
 {n:4,t:'Short forms',vi:'Dạng rút gọn (I\'m, it\'s, didn\'t…)',b:'Dạng rút gọn dùng trong văn nói và viết thân mật. Không rút gọn khi trợ động từ đứng cuối câu: "Yes, I am." (không nói "Yes, I\'m.").',tb:[['Đầy đủ','Rút gọn'],['I am / you are / he is','I\'m / you\'re / he\'s'],['I have / he has','I\'ve / he\'s'],['I will / I would / I had','I\'ll / I\'d / I\'d'],['is not / are not','isn\'t / aren\'t'],['was not / were not','wasn\'t / weren\'t'],['do not / does not / did not','don\'t / doesn\'t / didn\'t'],['have not / has not','haven\'t / hasn\'t'],['will not / would not','won\'t / wouldn\'t'],['cannot / could not','can\'t / couldn\'t'],['must not / should not','mustn\'t / shouldn\'t'],['let us','let\'s']]},
 {n:5,t:'Spelling',vi:'Quy tắc chính tả khi thêm -s, -ing, -ed, -er, -est',b:'Một số đuôi làm thay đổi cách viết của từ gốc.',tb:[['Quy tắc','Ví dụ'],['-s / -es: sau s, sh, ch, x thêm -es','pass → passes · wash → washes · watch → watches · box → boxes · go → goes'],['phụ âm + y → -ies / -ied','study → studies, studied · carry → carries · city → cities'],['nguyên âm + y giữ y','play → plays, played · enjoy → enjoys'],['-e cuối bỏ trước -ing/-ed','make → making · use → using, used · late → later'],['ie → y + ing','lie → lying · die → dying'],['1 nguyên âm + 1 phụ âm (âm tiết nhấn) → gấp đôi','stop → stopping, stopped · plan → planned · big → bigger · prefer → preferred'],['không gấp đôi khi không nhấn cuối / 2 nguyên âm','visit → visited · open → opening · rain → raining · need → needed'],['-l (Anh-Anh gấp đôi)','travel → travelling (Anh) / traveling (Mỹ)']]},
 {n:6,t:'Phrasal verbs (look out / take off etc.)',vi:'Cụm động từ không có tân ngữ',b:'Động từ + in/out/on/off/up/down/away/back/over/round… tạo nghĩa mới.',tb:[['Cụm','Nghĩa','Ví dụ'],['look out','coi chừng','Look out! There\'s a car.'],['take off','(máy bay) cất cánh','The plane took off on time.'],['break down','(máy) hỏng','The machine broke down again.'],['get up','thức dậy','I get up at six.'],['go away / come back','đi khỏi / quay lại','Go away! · She came back late.'],['hold on','chờ một chút','Hold on, please.'],['sit down / stand up','ngồi xuống / đứng dậy','Please sit down.'],['wake up','tỉnh giấc','I woke up early.'],['get on / get off','lên / xuống xe','Get off at the next stop.'],['carry on','tiếp tục','Carry on working.']]},
 {n:7,t:'Phrasal verbs + object (fill in a form / put out a fire etc.)',vi:'Cụm động từ có tân ngữ',b:'Tân ngữ là danh từ đứng trước hoặc sau giới từ; đại từ (it/them) phải đứng giữa: turn it off (không nói turn off it).',tb:[['Cụm','Nghĩa','Ví dụ'],['fill in / fill out','điền (mẫu đơn)','Fill in this form, please.'],['put out','dập (lửa)','They put out the fire.'],['turn on / turn off','bật / tắt','Turn off the power. · Turn it off.'],['switch on / switch off','bật / tắt (công tắc)','Switch the light on.'],['pick up','nhặt lên; đón','Can you pick me up at 5?'],['put on / take off','mặc vào / cởi ra','Put on your helmet.'],['try on','mặc thử','Can I try it on?'],['throw away','vứt bỏ','Don\'t throw it away.'],['give back','trả lại','I gave the book back.'],['look up','tra (từ điển)','Look the word up.'],['write down','ghi lại','Write it down.'],['call back / ring back','gọi lại','I\'ll call you back.']]}
];
