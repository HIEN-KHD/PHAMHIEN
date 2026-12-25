"""In các đoạn văn (theo dòng) khớp biểu thức trong những chương chỉ định.
Cách dùng: python tools/doan.py "biểu thức" 2898 3209 …   (thêm +N để in kèm N dòng sau)"""
import os, re, sys
bt = sys.argv[1]; them = 0; ds = []
for a in sys.argv[2:]:
    if a[0] == "+": them = int(a[1:])
    else: ds.append(a.zfill(4))
for c in ds:
    if not os.path.exists(f"du-lieu/van-co-than-de/chuong/{c}.txt"):
        continue
    d = open(f"du-lieu/van-co-than-de/chuong/{c}.txt", encoding="utf-8").read().split("\n")
    print(f"## {c} {d[0]}")
    in_ = set()
    for i, l in enumerate(d[1:], 1):
        if re.search(bt, l): in_.update(range(i, i + 1 + them))
    print("\n".join(d[i] for i in sorted(in_) if i < len(d)))
