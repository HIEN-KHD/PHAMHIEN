"""Tìm biểu thức trong các chương đã tải, in câu chứa nó kèm vị trí và tên chương.
Cách dùng:  python tools/tim.py van-co-than-de "biểu thức" [số kết quả] [bán kính ký tự]"""
import glob, os, re, sys
from chung import thu_muc_truyen
slug, bt = sys.argv[1:3]
n = int(sys.argv[3]) if len(sys.argv) > 3 else 15
r = int(sys.argv[4]) if len(sys.argv) > 4 else 220
kq = []
for f in sorted(glob.glob(os.path.join(thu_muc_truyen(slug), "chuong", "*.txt"))):
    s = open(f, encoding="utf-8").read()
    cuoi = -999
    for m in re.finditer(bt, s):
        if m.start() - cuoi < r * 2:
            continue
        cuoi = m.start()
        kq.append((os.path.basename(f)[:-4], s.split("\n")[0][:60], s[max(0, m.start() - r):m.end() + r].replace("\n", " ")))
print(len(kq), "đoạn")
buoc = max(1, len(kq) // n)
for a in kq[::buoc][:n]:
    print("—[%s] %s: …%s…" % a)
