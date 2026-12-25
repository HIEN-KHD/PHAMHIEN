"""Tải nhiều chương cùng lúc (6 luồng) để tra cứu trên máy.
Số là VỊ TRÍ dòng trong danh-sach-chuong.tsv (số chương của trang nguồn bị trùng và nhảy ở nửa sau).
Cách dùng:  python tools/tai_nhanh.py van-co-than-de 1 25 50-60 100-900:20   (a-b:bước)
"""
import os, re, sys
from concurrent.futures import ThreadPoolExecutor
from chung import GOC, doc_danh_sach, html_sang_chu, tai, thu_muc_truyen

slug = sys.argv[1]
hang, _ = doc_danh_sach(slug)
chi_muc = {str(i + 1): h for i, h in enumerate(hang)}
tm = os.path.join(thu_muc_truyen(slug), "chuong")
os.makedirs(tm, exist_ok=True)
so = []
for a in sys.argv[2:]:
    m = re.match(r"(\d+)-(\d+)(?::(\d+))?$", a)
    so += [str(x) for x in range(int(m[1]), int(m[2]) + 1, int(m[3] or 1))] if m else [a]


def mot(n):
    f = os.path.join(tm, n.zfill(4) + ".txt")
    if os.path.exists(f):
        return "cũ"
    if n not in chi_muc or not chi_muc[n][1].startswith("/"):
        return "thiếu"
    try:
        trang = tai(GOC + chi_muc[n][1])
    except Exception:  # noqa: BLE001
        return "lỗi"
    m = re.search(r'<div class="truyen">(.*?)(?:<div class="chapter_control"|$)', trang, re.S)
    if not m:
        return "lỗi"
    open(f, "w", encoding="utf-8").write(chi_muc[n][0] + "\n" + html_sang_chu(m[1]))
    return "mới"


with ThreadPoolExecutor(6) as ex:
    kq = list(ex.map(mot, so))
print({k: kq.count(k) for k in set(kq)})
