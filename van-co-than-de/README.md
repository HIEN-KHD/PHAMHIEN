# Vạn Cổ Thần Đế 3D

Bản đồ vũ trụ 3D của truyện: 25 thế giới bấm vào được, 19 cảnh bước qua cổng, sơ đồ 2D cùng bố cục, thang 15 cảnh giới tu luyện. Mở `index.html` là chạy (cần mạng để tải three.js).

- Nguồn: metruyenchu.com.vn. Mỗi thông tin ghi chương; phần truyện không nói ghi "Minh họa".
- Sửa trong `nguon/`, rồi chạy `python3 tools/gop.py` để gộp thành `index.html`. Không sửa thẳng `index.html`.

| File | Nội dung |
| --- | --- |
| `nguon/10-du-lieu.js` | Vị trí, thông tin và số chương của 25 thế giới |
| `nguon/12-canh-gioi.js` | 15 cảnh giới, bậc nhỏ và số chương |
| `nguon/45-thang.js` | Thang cảnh giới 3D |
| `nguon/40-vu-tru.js` | Cảnh vũ trụ, bay tới, cổng |
| `nguon/50-canh.js`, `55-canh-chi-tiet.js` | Bộ dựng cảnh và 19 cảnh |
| `nguon/60-so-do.js` | Sơ đồ 2D |
| `nguon/70-chinh.js`, `khung.html` | Điều khiển, bảng thông tin, giao diện |
| `tools/` | Tải chương, tìm đoạn, gộp file |

Số trong `[câu, số]` là số dòng trong `du-lieu/van-co-than-de/danh-sach-chuong.tsv`, không phải số chương in trên trang. Nội dung chương tải về để tra cứu không đưa lên kho.
