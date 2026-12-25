# Già Thiên 3D

Trang web 3D về thế giới truyện Già Thiên (Thần Đông): vũ trụ 9 thế giới, 16 cảnh bước vào qua cổng, 68 địa điểm, sơ đồ 2D cùng bố cục. Mỗi thông tin kèm số chương; chỗ truyện không tả ghi "minh họa".

- Chạy thử: `python -m http.server` trong thư mục này rồi mở `index.html` (Three.js 0.170 tải từ jsDelivr).
- `dl/gia-thien.json`: toàn bộ chữ, số chương, vị trí. Sửa nội dung chỉ cần sửa ở đây.
- `dl/canh/`: độ cao và lớp phủ của từng cảnh. `dl/anh/`: vân bề mặt, tinh cầu, cây.
- `js/vu-tru.js` vũ trụ, `js/canh.js` và `js/bo-tri.js` các cảnh, `js/so-do.js` sơ đồ 2D, `js/dieu-khien.js` chuột và cảm ứng, `js/khoi-dong.js` điều phối.
- `cong-cu/`: script nướng địa hình, vẽ ảnh và chụp kiểm tra (đường dẫn trong script theo máy đã dựng).

Nguồn: chương 1 đến 119 đọc đủ; từ chương 120 chỉ đọc chọn lọc các chương có tả cảnh. Bề mặt Địa Cầu dùng ảnh Blue Marble của NASA.
