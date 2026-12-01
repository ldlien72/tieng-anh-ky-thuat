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
