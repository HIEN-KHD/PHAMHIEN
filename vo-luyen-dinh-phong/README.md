# Võ Luyện Đỉnh Phong

Dự án riêng của truyện **Võ Luyện Đỉnh Phong** — ứng dụng xem thế giới truyện (bản đồ 2D tổng quát → vùng đất → cảnh giới → hồ sơ → 3D).
Trang web: https://hien-khd.github.io/PHAMHIEN/vo-luyen-dinh-phong/  ·  Nguồn: https://metruyenchu.com.vn/vo-luyen-dinh-phong

**Đã có bản đồ** (13 thế giới, ~150 địa danh, 19 bậc cảnh giới, 38 nhân vật, 43 mốc hành trình) dựng từ ~330 chương mẫu rải đều chương 1–6009 (cứ 20 chương lấy 1, thêm các chương đột phá).

## Làm tiếp bằng skill `ung-dung-the-gioi-truyen`
Mở một phiên Claude Code trong thư mục này và nói: *"dùng skill ung-dung-the-gioi-truyen làm bản đồ truyện Võ Luyện Đỉnh Phong"*. Các lệnh chính (chạy trong thư mục `vo-luyen-dinh-phong/`):

```bash
python tools/tai_danh_sach_chuong.py vo-luyen-dinh-phong          # danh sách chương -> du-lieu/vo-luyen-dinh-phong/danh-sach-chuong.tsv
python tools/tai_chuong.py vo-luyen-dinh-phong $(seq 1 20 8000)   # chương mẫu rải đều (chạy nền)
python tools/tim_dia_danh.py vo-luyen-dinh-phong 40               # gợi ý địa danh theo từng thế giới
python tools/trich_doan.py vo-luyen-dinh-phong "đại lục|giới" 20  # trích đoạn
python tools/tao_lien_ket_chuong.py vo-luyen-dinh-phong           # số chương -> link
python tools/tinh_quy_mo.py vo-luyen-dinh-phong                   # quy mô địa danh
python tools/build.py                                # dist/vo-luyen-dinh-phong.html (một file)
```

Dữ liệu truyện nằm trong `js/truyen/vo-luyen-dinh-phong*.js`; phần vẽ (`js/*.js`, `css/`) là bộ máy dùng chung, chép sẵn vào dự án.
