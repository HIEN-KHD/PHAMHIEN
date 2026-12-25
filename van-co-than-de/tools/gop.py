"""Gộp nguon/*.js vào khung.html thành index.html (một file). Chạy: python3 tools/gop.py"""
import json, re, pathlib
G = pathlib.Path(__file__).resolve().parent.parent
ma = "\n".join(p.read_text("utf8") for p in sorted((G / "nguon").glob("*.js")))
ds = [l.rstrip("\n").split("\t") for l in open(G / "du-lieu/van-co-than-de/danh-sach-chuong.tsv", encoding="utf8")]
so = sorted({int(n) for n in re.findall(r"['’\"`], (\d{1,4})\]", ma)})
ch = {n: [ds[n - 1][0], "https://metruyenchu.com.vn" + ds[n - 1][1] if ds[n - 1][1].startswith("/") else ds[n - 1][1]] for n in so}
html = (G / "nguon/khung.html").read_text("utf8").replace("/*MA*/", "const CH=" + json.dumps(ch, ensure_ascii=False) + ";\n" + ma)
(G / "index.html").write_text(html, "utf8"); print(len(so), "chương được dẫn;", len(html) // 1024, "KB")
