TIẾNG ANH KỸ THUẬT — 60 NGÀY (01/12/2026 → 29/01/2027)
Giáo trình: Essential Grammar in Use (Raymond Murphy, bản 3) — đủ 115 unit theo đúng thứ tự sách + Phụ lục 1–7.
Mỗi ngày 2–3 unit; ngày 7,14,…,56 ôn + kiểm tra tuần; ngày 58–59 tổng ôn; ngày 60 thi cuối. Từ kỹ thuật điện/PLC là phần bổ sung.

CÁCH MỞ
1) Cách tốt nhất: đưa thư mục này lên GitHub Pages (hoặc web HTTPS bất kỳ) rồi mở bằng Chrome.
   Trên điện thoại: menu ⋮ → "Thêm vào màn hình chính" để dùng như app, học được cả khi offline.
2) Trên máy tính: trong thư mục này chạy  python -m http.server 8000  rồi mở http://localhost:8000
3) Mở thẳng index.html cũng chạy được, nhưng micro/nhận dạng giọng có thể bị trình duyệt chặn.

LƯU Ý
- Chấm phát âm dùng nhận dạng giọng của Chrome/Edge (cần HTTPS hoặc localhost, cần mạng).
  Safari/iPhone có thể không hỗ trợ nhận dạng — khi đó dùng nút "Tự chấm" và nghe lại giọng mình.
- Giọng đọc mẫu là giọng tiếng Anh Mỹ (en-US) có sẵn trong máy; đổi giọng/tốc độ ở tab Tiến độ.
- Tiến độ lưu trong trình duyệt (localStorage). Dùng "Xuất dữ liệu" ở tab Tiến độ để sao lưu.
- Thư mục src/ chỉ là bản nguồn của js/lessons.js và js/data.js, không cần cho việc chạy app.

- Sửa nội dung: sửa src/u/*.js rồi chạy  node src/build.js  (tạo js/lessons.js) và
  cat src/extra1.js src/extra2.js src/scen.js src/appx.js > js/data.js