// Điều phối: mở vũ trụ, mở cảnh, bảng thông tin, nhãn, nút bấm, vòng vẽ.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { M, kep, nhe, itDong } from './nen-tang.js';
import { DieuKhien } from './dieu-khien.js';
import { VuTru } from './vu-tru.js';
import { Canh } from './canh.js';
import { BO_TRI } from './bo-tri.js';
import { soDoVuTru, soDoBacDau, soDoCanh, gianNhan } from './so-do.js';

const $ = s => document.querySelector(s), tao = (t, k, chu) => { const e = document.createElement(t); if (k) e.className = k; if (chu != null) e.textContent = chu; return e; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const bao = (p, chu) => { $('#cho-vach').style.transform = `scaleX(${kep(p, .02)})`; if (chu) $('#cho-chu').textContent = chu; };
const loi = (chu, chiTiet) => { $('#cho').classList.remove('an'); $('#cho-cau').textContent = chu; $('#cho-chu').textContent = chiTiet || ''; };

/* ---------- Khởi tạo máy vẽ ---------- */
const cv = $('#ve'); let ren;
try { ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { loi('Máy này chưa mở được đồ họa 3D.', 'Hãy bật tăng tốc phần cứng trong trình duyệt hoặc thử trình duyệt khác.'); throw e; }
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.info.autoReset = true;
const cam = new THREE.PerspectiveCamera(46, 1, .5, 9000), dk = new DieuKhien(cam, cv); let tran = Math.min(devicePixelRatio || 1, nhe ? 1.6 : 1.75), ti = tran, pha = null;
function dungPha() { if (nhe) return; const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); pha = new EffectComposer(ren, t); pha.lop = new RenderPass(new THREE.Scene(), cam); pha.toa = new UnrealBloomPass(new THREE.Vector2(256, 256), .3, .7, .92); pha.addPass(pha.lop); pha.addPass(pha.toa); pha.addPass(new OutputPass()); }
dungPha();

/* ---------- Trạng thái ---------- */
let dl, vt, canh, noi = 'vu-tru', chon = null, dangChuyen = false, t0 = 0, dongHo = 0; const G = {}, C = {}, W = {};
const dangCanh = () => noi !== 'vu-tru';
/** Nhìn thử một khung khi kiểm tra: dừng vòng vẽ rồi gọi ve(). */
const thu = (window.GT = { dung: false, ve: () => veKhung(0), cam, dk, get canh() { return canh; }, get vt() { return vt; }, get noi() { return noi; }, moCanh: id => moCanh(id, true), veVuTru: () => veVuTru(), chonGioi: id => chonGioi(id), chonVuc: id => chonVuc(id), chonNoi: id => chonNoi(id), chonRong: () => chonRong(), goc: () => _goc, moSoDo: k => moSoDo(k), toan: () => toanCanh(), dongHo: t => { dongHo = t; } });

function kichCo() {
  const w = innerWidth, h = innerHeight; ren.setPixelRatio(ti); ren.setSize(w, h, false); if (pha) { pha.setPixelRatio(ti); pha.setSize(w, h); } cam.aspect = w / h; cam.fov = w < h ? 58 : 46; datLech(true); if ($('#so-do').open) gianNhan($('#so-do-than'));
}
/** Dời tâm hình khỏi chỗ bảng thông tin đang che. */
let lx = 0, ly = 0, dx = 0, dy = 0;
function datLech(ngay) { const b = $('#bang').getBoundingClientRect(), hep = innerWidth <= 760, an = $('#bang').hidden || $('#bang').classList.contains('gon'); lx = !an && !hep ? (innerWidth - b.left) / 2 : 0; ly = !an && hep ? (innerHeight - b.top) / 2 - 20 : 0; if (ngay || itDong) { dx = lx; dy = ly; } apLech(); }
function apLech() { const w = innerWidth, h = innerHeight; if (Math.abs(dx) + Math.abs(dy) > .5) cam.setViewOffset(w, h, dx, dy, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }

/* ---------- Bảng thông tin ---------- */
const lienKet = n => (n < 120 ? (dl.duongChuong[n] ? 'https://metruyenchu.com.vn' + dl.duongChuong[n] : null) : `https://truyenfull.live/gia-thien/chuong-${n}/`);
function chuong(c, truoc = 'Nguồn:') { const p = tao('p', 'chuong'); if (truoc) p.append(tao('span', '', truoc)); for (const n of c) { const u = lienKet(n), a = tao(u ? 'a' : 'span', '', 'chương ' + n); if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } p.append(a); } return p; }
function bang(o) { // {t, phu, tx, c, buoc:[chữ, hàm], do, ds:[tiêu đề, [[tên, phụ, hàm, đang chọn]]], mh}
  const r = $('#ruot'), d = tao('div', 'dau-bang'); r.replaceChildren(d); d.append(tao('h2', '', o.t)); if (o.phu) d.append(tao('p', 'phu', o.phu)); if (o.buoc) { const b = tao('button', 'buoc', o.buoc[0]); b.type = 'button'; b.addEventListener('click', o.buoc[1]); r.append(b); }
  if (o.tx) r.append(tao('p', 'ta', o.tx)); if (o.c?.length) r.append(chuong(o.c));
  if (o.do?.length) { const l = tao('dl', 'do'); for (const [a, b, c] of o.do) { const h = tao('div'), e = tao('dd', '', b); if (c?.length) e.append(chuong(c, '')); h.append(tao('dt', '', a), e); l.append(h); } r.append(l); }
  if (o.ds && o.ds[1].length) { r.append(tao('h3', 'muc', o.ds[0])); const u = tao('ul', 'ds'); for (const [a, b, f, ht] of o.ds[1]) { const l = tao('li'), n = tao('button', '', a); n.type = 'button'; if (b) n.append(tao('small', '', b)); if (ht) n.setAttribute('aria-current', 'true'); n.addEventListener('click', f); l.append(n); u.append(l); } r.append(u); }
  if (o.mh) { const p = tao('p', 'minh-hoa'); p.append(tao('b', '', 'Minh họa: '), document.createTextNode(o.mh)); r.append(p); } r.scrollTop = 0; $('#bang').hidden = false; datLech();
}
function gap(g) { $('#bang').classList.toggle('gon', g); $('#gap').setAttribute('aria-expanded', String(!g)); $('#gap .chu').textContent = g ? 'Mở' : 'Thu gọn'; datLech(); }
$('#gap').addEventListener('click', () => gap(!$('#bang').classList.contains('gon')));
function duongDan(L) {
  const n = $('#duong-dan'); n.replaceChildren();
  L.forEach(([t, f], i) => {
    const o = tao('span', 'buoc-duong'); if (i) o.append(tao('i', '', '›'));
    if (f) { const b = tao('button', '', t); b.type = 'button'; b.addEventListener('click', f); o.append(b); } else { const s = tao('span', 'day', t); s.setAttribute('aria-current', 'page'); o.append(s); }
    n.append(o);
  });
  document.documentElement.style.setProperty('--dau-day', $('#dau').getBoundingClientRect().bottom + 'px');
}
function nut(L) { const n = $('#nut'); n.replaceChildren(); for (const [t, f] of L) { const b = tao('button', '', t); b.type = 'button'; b.addEventListener('click', f); n.append(b); } }
let hetMeo = 0; function meo(chu) { const p = $('#meo'); p.textContent = chu; p.classList.remove('an'); hetMeo = performance.now() + 14000; }

/* ---------- Nhãn nổi ---------- */
let nhan = [];
function datNhan(L) { // {id, t, p, lop, diem():Vector3, bam, uu, hien():bool}
  $('#nhan').replaceChildren(); nhan = L.map(o => { const b = tao('button', 'nhan ' + (o.lop || '')); b.type = 'button'; b.append(tao('b', '', o.t)); if (o.p) b.append(tao('small', '', o.p)); b.addEventListener('click', o.bam); b.classList.add('an'); $('#nhan').append(b); return { ...o, b, w: 0, h: 0, che: false, mo: true }; }); for (const n of nhan) { const r = n.b.getBoundingClientRect(); n.w = n.b.offsetWidth || r.width; n.h = n.b.offsetHeight || r.height; }
}
const _p = V(); let luot = 0;
function xepNhan(het = false) {
  if (!nhan.length) return; const w = innerWidth, h = innerHeight, D = [], bg = $('#bang'), k = !bg.hidden ? bg.getBoundingClientRect() : null, k2 = $('#nut').getBoundingClientRect(), k3 = $('#dau').getBoundingClientRect(); if (k) D.push({ l: k.left, r: k.right, t: k.top, b: k.bottom }); const k4 = $('#meo').classList.contains('an') ? null : $('#meo').getBoundingClientRect(); if (k4) D.push({ l: k4.left, r: k4.right, t: k4.top, b: k4.bottom }); D.push({ l: k2.left, r: k2.right, t: k2.top, b: k2.bottom }, { l: k3.left, r: k3.right, t: k3.top, b: k3.bottom });
  luot = (luot + 1) % Math.max(1, nhan.length); nhan.forEach((n, i) => { n.v = n.diem(); n.d = cam.position.distanceTo(n.v); if (het || i === luot) n.che = biChe(n.v, n); }); const L = [...nhan].sort((a, b) => (chon && b.id === chon) - (chon && a.id === chon) || (b.uu || 0) - (a.uu || 0) || a.d - b.d);
  for (const n of L) {
    _p.copy(n.v).project(cam); let ok = _p.z < 1 && _p.z > -1 && !n.che && (!n.hien || n.hien(n)) && !dangChuyen; const x = (_p.x + 1) / 2 * w, y = (1 - _p.y) / 2 * h; ok = ok && x > -20 && x < w + 20 && y > 30 && y < h + 10; 
    if (ok) { ok = false; const l = kep(x - n.w / 2, 4, w - n.w - 4); for (const e of [0, -n.h * .55, -n.h * 1.1, -n.h * 1.7]) { const q = { l, r: l + n.w, t: y - n.h + e, b: y + e }; if (q.t > 4 && !D.some(o => q.l < o.r + 4 && q.r > o.l - 4 && q.t < o.b + 2 && q.b > o.t - 2)) { D.push(q); ok = true; n.b.style.transform = `translate(${l.toFixed(1)}px, ${(y - n.h + e).toFixed(1)}px)`; break; } } }
    n.b.classList.toggle('an', !ok); n.b.tabIndex = ok ? 0 : -1; if (n.id === chon) n.b.setAttribute('aria-current', 'true'); else n.b.removeAttribute('aria-current');
  }
}
const tiaChe = new THREE.Raycaster();
function biChe(p, n) {
  if (dangCanh()) { if (!canh?.s) return true; const o = cam.position, H = canh.dh.cao, d = o.distanceTo(p); for (let i = 1; i < 40; i++) { const t = i / 40; if (M(o.y, p.y, t) < H(M(o.x, p.x, t), M(o.z, p.z, t)) - 2 && d * (1 - t) > 30) return true; } return false; }
  tiaChe.set(cam.position, _p.copy(p).sub(cam.position).normalize()); const d = cam.position.distanceTo(p); for (const [id, e] of vt.gioi) { const s = tiaChe.ray.distanceSqToPoint(e.n.position), r = e.r * (n.trenCau === id ? .985 : 1.0); if (s < r * r) { const q = e.n.position.clone().sub(cam.position).dot(tiaChe.ray.direction); if (q > 0 && q - Math.sqrt(r * r - s) < d - .5) return true; } } return false;
}

/* ---------- Vũ trụ ---------- */
/** Tìm góc nhìn và khoảng cách để mọi thế giới nằm gọn, to nhất có thể, trong phần màn hình còn trống. */
let _goc = null;
function gocVuTru() {
  const w = innerWidth, h = innerHeight, hep = w <= 760, bg = $('#bang'), an = bg.hidden || bg.classList.contains('gon'), pb = bg.getBoundingClientRect(), phai = !hep && !an ? pb.left - 24 : w - 14, duoi = hep && !bg.hidden ? pb.top - 6 : h - 84, tren = hep ? 100 : 74, trai = 14, khoa = [w, h, phai | 0, duoi | 0].join(); if (_goc && _goc.khoa === khoa) return { p: _goc.p.clone(), tam: _goc.tam.clone() };
  const c = cam.clone(), L = dl.gioi.map(g => [vt.gioi.get(g.id).n.position, g.r * (g.loai ? 1.15 : 1.06), g.loai]), px = h / 2 / Math.tan(c.fov * Math.PI / 360), cx = (trai + phai) / 2, cy = (tren + duoi) / 2; let tot = null; const X = V(), Y = V();
  for (const el of [.16, .24, .32, .42, .54, .68, .84]) for (const az of [-.9, -.7, -.5, -.3, -.15, 0, .15, .3, .5]) {
    const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), tam = V(0, 20, -190); let xa = 620, ds = null;
    for (let l = 0; l < 16; l++) {
      c.position.copy(tam).addScaledVector(d, xa); c.lookAt(tam); c.setViewOffset(w, h, lx, ly, w, h); c.updateMatrixWorld(); c.updateProjectionMatrix(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; ds = L.map(([p, r]) => { const q = p.clone().project(c), z = p.distanceTo(c.position), k = r * px / z, x = (q.x + 1) / 2 * w, y = (1 - q.y) / 2 * h; x0 = Math.min(x0, x - k); x1 = Math.max(x1, x + k); y0 = Math.min(y0, y - k - 26); y1 = Math.max(y1, y + k); return [x, y, k]; });
      X.setFromMatrixColumn(c.matrixWorld, 0); Y.setFromMatrixColumn(c.matrixWorld, 1); const t = xa / px; tam.addScaledVector(X, ((x0 + x1) / 2 - cx) * t).addScaledVector(Y, -((y0 + y1) / 2 - cy) * t); xa *= M(1, Math.max((x1 - x0) / (phai - trai), (y1 - y0) / (duoi - tren)), .8);
    }
    let de = 0; for (let i = 0; i < ds.length; i++) for (let j = 0; j < i; j++) { const k = Math.hypot(ds[i][0] - ds[j][0], ds[i][1] - ds[j][1]) - ds[i][2] - ds[j][2]; if (k < 34) de += (34 - k) / 34; } const diem = ds.reduce((a, q) => a + Math.sqrt(q[2]), 0) - de * 7; if (!tot || diem > tot.diem) tot = { diem, khoa, p: tam.clone().addScaledVector(d, xa * 1.02), tam: tam.clone(), el, az };
  }
  _goc = tot; return { p: tot.p.clone(), tam: tot.tam.clone() };
}
function nhanVuTru() {
  const L = dl.gioi.map(g => ({ id: g.id, t: g.t, p: g.canh.length > 1 ? g.canh.length + ' cảnh' : null, lop: g.r > 40 ? 'lon' : '', uu: g.r > 40 ? 3 : 2, diem: () => vt.diemGioi(g.id), bam: () => chonGioi(g.id), hien: n => !(g.id === 'bac-dau' && n.d < 260) }));
  for (const v of dl.vuc) L.push({ id: v.id, t: v.t, lop: 'nho', uu: 1, trenCau: 'bac-dau', diem: () => vt.diemVuc(v.id), bam: () => chonVuc(v.id), hien: n => n.d < 330 }); datNhan(L);
}
function nutVuTru() { nut([['Toàn cảnh', toanCanh], ['Sơ đồ 2D', () => moSoDo()], ['Nguồn', () => $('#nguon').showModal()]]); }
const dsGioi = () => dl.gioi.map(g => [g.t, g.p, () => chonGioi(g.id)]);
function gioiThieu() { chon = null; vt.anCong(); dk.tamCo = false; duongDan([['Vũ trụ', null]]); bang({ t: 'Tinh không', phu: 'Chín thế giới, mười sáu cảnh bước vào', tx: 'Bấm một thế giới để bay tới. Chín xác rồng đang kéo quan tài đồng trên cổ lộ từ Huỳnh Hoặc sang Bắc Đẩu.', c: [1, 26], ds: ['Các thế giới', dsGioi()], mh: 'Truyện nói thứ tự đường đi và nơi nào lớn hơn nơi nào. Khoảng cách, cỡ rồng và độ cong cổ lộ là minh họa.' }); }
function chonGioi(id) {
  const g = G[id]; if (!g) return; if (dangCanh()) return veVuTru(id); chon = id; const { p, tam } = vt.chonNhin(id, innerWidth < innerHeight ? 1.55 : 1); dk.tamCo = true; dk.gan = g.r * 1.1; dk.bay(p, tam, 2.2); const mot = g.canh.length === 1; mot ? cong(id, p) : vt.anCong();
  duongDan([['Vũ trụ', toanCanh], [g.t, null]]); const o = { t: g.t, phu: g.p, tx: g.tx, c: g.c, do: g.do, mh: g.mh }; if (mot) o.buoc = [`Bước qua cổng vào ${C[g.canh[0]].t}`, () => moCanh(g.canh[0])];
  if (id === 'bac-dau') o.ds = ['Năm đại vực và Bắc Cực', dl.vuc.map(v => [v.t, v.canh.length ? v.canh.map(c => C[c].t).join(', ') : 'Chưa có cảnh bước vào', () => chonVuc(v.id)])]; bang(o);
}
function chonVuc(id) {
  const v = W[id]; if (dangCanh()) return veVuTru('bac-dau', id); chon = id; const { p, tam } = vt.chonVuc(id); dk.tamCo = false; dk.gan = 6; dk.bay(p, tam, 1.8); vt.anCong(); duongDan([['Vũ trụ', toanCanh], ['Bắc Đẩu', () => chonGioi('bac-dau')], [v.t, null]]);
  const o = { t: v.t, phu: 'Bắc Đẩu', tx: v.tx, c: v.c, ds: ['Các cảnh trong vực này', v.canh.map(c => [C[c].t, C[c].p, () => moCanh(c)])] }; if (v.canh.length === 1) { o.buoc = [`Bước qua cổng vào ${C[v.canh[0]].t}`, () => moCanh(v.canh[0])]; delete o.ds; } bang(o);
}
function cong(id, mat) { const e = vt.gioi.get(id), d = mat.clone().sub(e.n.position).normalize(), n = V(d.z, 0, -d.x).normalize(), r = Math.min(11, e.r * .20), p = e.n.position.clone().addScaledVector(d, e.r * 1.35).addScaledVector(n, -e.r * .58).add(V(0, -e.r * .30, 0)); vt.datCong(p, mat, r); }
function chonRong() { const nhin = vt.chonRong(); dk.tamCo = false; dk.gan = 3; dk.bay(nhin.p, nhin.tam, 2.2); duongDan([['Vũ trụ', toanCanh], ['Chín rồng kéo quan tài', null]]); const q = C['thai-son'].noi.find(n => n.id === 'quan'); chon = null; vt.anCong(); bang({ t: 'Chín rồng kéo quan tài', phu: 'Trên tinh không cổ lộ', tx: q.tx, c: q.c, buoc: ['Bước qua cổng vào Thái Sơn', () => moCanh('thai-son')], mh: 'Đoàn rồng vẽ to hơn thật rất nhiều lần để nhìn thấy được giữa các cổ tinh.' }); }
const cho = ms => new Promise(r => setTimeout(r, itDong ? 1 : ms));

/* ---------- Mở cảnh ---------- */
const CAU = { 'thai-son': 'Hoàng hôn đỏ như máu phủ xuống Thái Sơn.', 'huynh-hoac': 'Đất nâu đỏ trải tới chân trời.' };
async function moCanh(id, ngay = false) {
  const c = C[id]; if (!c || dangChuyen) return; dangChuyen = true; dk.bat = false; dk.huy();
  try {
    if (!dangCanh() && !ngay && vt.cong.visible) { const q = vt.cong, f = V().subVectors(cam.position, q.position).normalize(); await new Promise(r => { dk.bay(q.position.clone().addScaledVector(f, q.scale.x * .5), q.position.clone().addScaledVector(f, -20), 1.15, r); setTimeout(r, 1800); }); }
    $('#loe').classList.add('sang'); await cho(420); $('#cho-cau').textContent = CAU[id] || c.tx.split('. ')[0].replace(/\.$/, '') + '.'; $('.cho-ten').textContent = c.t; bao(.03, 'Mở cổng'); $('#cho').classList.remove('an'); await cho(120); $('#loe').classList.remove('sang');
    if (!canh) canh = new Canh(ren); await canh.mo(c, BO_TRI[id], bao); noi = id; chon = null; dk.tamCo = false; dk.day = (x, z) => { const h = canh.dh.cao(x, z); return Math.max(BO_TRI[id].catDay && h < BO_TRI[id].catDay ? -300 : h, c.nuoc ?? -9999); }; dk.diem = t => canh.cham(t); dk.gan = 4; dk.xa = 4200; dk.tocDo = 90; dk.gioiHan = p => { const L = 2600; p.x = kep(p.x, -L, L); p.z = kep(p.z, -L, L); p.y = Math.min(p.y, 3200); };
    cam.near = .5; cam.far = 14000; if (pha) { pha.toa.strength = .26; pha.toa.threshold = 1.0; } ren.toneMappingExposure = BO_TRI[id].phoi ?? .92; dungNhanCanh(c); bangCanh(); nut([['Về vũ trụ', () => veVuTru()], ['Đứng ở cổng', () => dungCong()], ['Toàn cảnh', toanCanh], ['Sơ đồ 2D', () => moSoDo()], ['Nguồn', () => $('#nguon').showModal()]]);
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); datLech(true); const s = choDung(); dk.datNgay(s.sau, s.tam); canh.capNhat(dongHo, cam, dk.tam); bao(.97, 'Vẽ khung đầu'); veKhung(0); await cho(60); bao(1, 'Xong'); $('#cho').classList.add('an'); dangChuyen = false; dk.bat = true; if (ngay) dk.datNgay(s.p, s.tam, true); else dk.bay(s.p, s.tam, 3.2, null, true);
    meo(nhe ? 'Một ngón xoay, hai ngón phóng và kéo, chạm để xem thông tin.' : 'Giữ trái: xoay. Giữ giữa: kéo. Lăn: phóng tại con trỏ. Bấm nhanh: xem thông tin. WASD: đi bộ.');
  } catch (e) { console.error(e); dangChuyen = false; dk.bat = true; $('#loe').classList.remove('sang'); if (canh) canh.dong(); noi = 'vu-tru'; await veVuTru(); bang({ t: 'Chưa mở được cảnh này', tx: 'Dữ liệu cảnh chưa tải xong. Hãy kiểm tra mạng rồi thử lại.', buoc: ['Thử lại', () => moCanh(id)] }); }
}
function choDung() { const c = canh.c, H = canh.dh.cao, [x, z, a, b] = c.cong, f = V(a - x, 0, b - z).normalize(), y = canh.gy, h = H(a, b), p = V(x + f.x * 8, 0, z + f.z * 8); p.y = H(p.x, p.z) + 1.9; const tam = V(a, Math.max(y + (h - y) * .42 + 5, p.y + Math.hypot(a - p.x, b - p.z) * (BO_TRI[c.id].ngang ?? .085)), b); return { p, tam, sau: V(x - f.x * 34, Math.max(y, H(x - f.x * 34, z - f.z * 34)) + 8.5, z - f.z * 34) }; }
function dungCong() { chon = null; const s = choDung(); dk.bay(s.p, s.tam, 2.2, null, true); bangCanh(); }
/** Đường dẫn: Vũ trụ › thế giới › vực › cảnh › nơi. */
function duongCanh(n = null) { const c = canh.c, v = c.v ? W[c.v] : null; duongDan([['Vũ trụ', () => veVuTru()], [G[c.g].t, () => veVuTru(c.g)], ...(v ? [[v.t, () => veVuTru(c.g, c.v)]] : []), [c.t, n ? () => { chon = null; bangCanh(); } : null], ...(n ? [[n.t, null]] : [])]); }
function bangCanh() { const c = canh.c; duongCanh(); bang({ t: c.t, phu: c.p, tx: c.tx, c: c.c, ds: ['Nơi trong cảnh', c.noi.map(n => [n.t, null, () => chonNoi(n.id), n.id === chon])], mh: c.mh }); }
const caoNoi = n => n.cao ?? Math.max(canh.dh.cao(n.x, n.z), canh.c.nuoc ?? -9999);
function dungNhanCanh(c) { const H = canh.dh.cao; datNhan([...c.noi.map(n => { const nh = BO_TRI[c.id].nhin[n.id], cao = nh ? Math.min(nh[1] * .42, 90) : 30, y = n.cao ?? Math.max(H(n.x, n.z), n.nuoc ? c.nuoc ?? -999 : -999), p = V(n.x, y + cao, n.z); return { id: n.id, t: n.t, uu: n.to ? 1 : 0, lop: n.to ? '' : 'nho', diem: () => p, bam: () => chonNoi(n.id), hien: q => q.d > 26 }; }), { id: 'cong', t: 'Cổng về vũ trụ', lop: 'nho', uu: 2, diem: () => V(c.cong[0], canh.gy + 22, c.cong[1]), bam: () => veVuTru(), hien: q => q.d < 900 && q.d > 22 }]); }
function viTriNoi(n) { const c = canh.c, H = canh.dh.cao, o = BO_TRI[c.id].nhin[n.id] || [150, 110, 210], k = innerWidth < innerHeight ? 1.3 : 1, y = caoNoi(n), tam = V(n.x, y + Math.min(o[1] * .16, 34), n.z), p = V(n.x + o[0] * k, y + o[1] * k, n.z + o[2] * k); p.y = Math.max(p.y, dk.day(p.x, p.z) + 6);
  for (let l = 0; l < 40; l++) { let che = false; for (let i = 0; i < 26 && !che; i++) { const t = i / 26 * .8; che = M(p.y, tam.y, t) < H(M(p.x, tam.x, t), M(p.z, tam.z, t)) + 5; } if (!che) break; p.y += 12; } // nâng máy quay tới khi không núi nào chắn
  return { p, tam }; }
function chonNoi(id) { const n = canh.c.noi.find(q => q.id === id); if (!n) return; chon = id; const { p, tam } = viTriNoi(n); dk.bay(p, tam, 2.1); const L = canh.c.noi; bang({ t: n.t, phu: canh.c.t, tx: n.tx, c: n.c, ds: ['Nơi khác trong cảnh', L.filter(q => q !== n).map(q => [q.t, null, () => chonNoi(q.id)])] }); duongCanh(n); }
async function veVuTru(gid = null, vid = null) {
  if (dangChuyen) return; const g0 = gid || (dangCanh() ? canh.c.g : null); dangChuyen = true; $('#loe').classList.add('sang'); await cho(480); if (canh) canh.dong(); noi = 'vu-tru'; dk.day = null; dk.gioiHan = p => { if (p.length() > 1500) p.setLength(1500); for (const [, e] of vt.gioi) { const d = p.distanceTo(e.n.position), r = e.r * 1.08; if (d < r && d > .01) p.sub(e.n.position).multiplyScalar(r / d).add(e.n.position); } }; dk.diem = t => vt.bam(t)?.p || null; dk.gan = 6; dk.xa = 1400; dk.tocDo = 110; dk.dung = false; dk.bat = true;
  cam.near = .5; cam.far = 9000; if (pha) { pha.toa.strength = .34; pha.toa.threshold = .95; } ren.toneMappingExposure = 1; nutVuTru(); nhanVuTru(); history.replaceState(null, '', location.pathname + location.search); dangChuyen = false; vt.capNhat(dongHo);
  if (g0) { const q = vt.chonNhin(g0, 1.5); dk.datNgay(q.p, q.tam); vid ? chonVuc(vid) : chonGioi(g0); } else { gioiThieu(); const q = gocVuTru(); dk.datNgay(q.p, q.tam); } datLech(true); veKhung(0); $('#cho').classList.add('an'); await cho(60); $('#loe').classList.remove('sang');
}
function toanCanh() { if (dangCanh()) { const q = BO_TRI[noi].toan, k = innerWidth < innerHeight ? 1.25 : 1; chon = null; dk.bay(V(q[0] * k, q[1] * k, q[2] * k), V(q[3], q[4], q[5]), 2.6); bangCanh(); } else { const q = gocVuTru(); gioiThieu(); dk.bay(q.p, q.tam, 2.2); } }

/* ---------- Bấm nhanh ---------- */
dk.khiBam = (x, y) => {
  dk.tia.setFromCamera(dk.ndc(x, y), cam);
  if (!dangCanh()) { const h = vt.bam(dk.tia); if (!h) return; if (h.loai === 'rong') return chonRong(); if (h.id === 'bac-dau' && (chon === 'bac-dau' || W[chon])) { const v = vt.vucGan(h.p); if (v && v !== chon) return chonVuc(v); } return chonGioi(h.id); }
  if (dk.tia.intersectObject(canh.man, false).length) { const d = canh.man.position.distanceTo(cam.position), p = canh.cham(dk.tia); if (!p || p.distanceTo(cam.position) > d - 4) return veVuTru(); }
  const p = canh.cham(dk.tia); let t = null, m = 1; for (const n of canh.c.noi) { const y0 = caoNoi(n), q = V(n.x, y0 + 14, n.z).project(cam), px = Math.hypot((q.x + 1) / 2 * innerWidth - x, (1 - q.y) / 2 * innerHeight - y), a = q.z < 1 ? px / 80 : 9, b = p ? Math.hypot(p.x - n.x, p.z - n.z) / (n.to ? 260 : 120) : 9, k = Math.min(a, b); if (k < m) { m = k; t = n; } } if (t && t.id !== chon) chonNoi(t.id); else if (!t) { chon = null; bangCanh(); }
};
dk.khiDong = () => { if (hetMeo > performance.now() + 3500) hetMeo = performance.now() + 3500; };

/* ---------- Sơ đồ và nguồn ---------- */
const veLai = t => { veKhung(0); return t; };
async function moSoDo(muc) {
  const h = $('#so-do'), than = $('#so-do-than'), ghi = $('#so-do-ghi'), m = $('#so-do-muc'); if (!h.open) h.showModal(); const di = (k, id) => { h.close(); k === 'gioi' ? chonGioi(id) : k === 'vuc' ? chonVuc(id) : k === 'canh' ? moCanh(id) : k === 'noi' ? chonNoi(id) : dungCong(); }; muc = muc || (dangCanh() ? 'canh' : chon === 'bac-dau' || W[chon] ? 'bac-dau' : 'vu-tru');
  m.replaceChildren(); for (const [k, t] of [['vu-tru', 'Tinh không'], ['bac-dau', 'Bắc Đẩu'], ...(dangCanh() ? [['canh', canh.c.t]] : [])]) { const b = tao('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(k === muc)); b.addEventListener('click', () => moSoDo(k)); m.append(b); } ghi.textContent = 'Đang vẽ sơ đồ.'; await cho(20);
  try { ghi.textContent = muc === 'canh' ? veLai(soDoCanh(than, canh, di, cam)) : muc === 'bac-dau' ? await soDoBacDau(than, dl, di) : await soDoVuTru(than, dl, di); } catch (e) { console.error(e); ghi.textContent = 'Chưa vẽ được sơ đồ. Hãy đóng rồi mở lại.'; }
}
function lamNguon() {
  const r = $('#nguon-than'), p = t => r.append(tao('p', '', t)), h = t => r.append(tao('h3', 'muc', t)), ul = L => { const u = tao('ul'); for (const t of L) u.append(tao('li', '', t)); r.append(u); };
  h('Đã đọc'); { const u = tao('ul'); for (const n of dl.nguon) { const l = tao('li', '', n.ten + ': ' + n.pham_vi + '.'); u.append(l); } r.append(u); } p('Số chương cạnh mỗi thông tin bấm được, mở thẳng chương đó. Từ chương 120 trở đi chỉ đọc chọn lọc, nên một số chi tiết ở các chương khác có thể còn thiếu.');
  h('Theo đúng truyện'); ul(['Thứ tự đường đi giữa các thế giới, năm đại vực của Bắc Đẩu và hướng của chúng.', 'Rồng dài trăm mét, vảy đen, sừng ánh tím; quan tài dài 20 mét, rộng hơn 8 mét, cao 8 đến 9 mét.', 'Dáng vẻ chính của từng nơi: chín thánh sơn quanh vực sâu, 108 núi đen, thành như đúc bằng đồng, thác bạc, Phù Tang vàng.']);
  h('Minh họa và ước lượng'); ul(['Khoảng cách giữa các cổ tinh, cỡ tinh cầu ngoài các so sánh lớn nhỏ mà truyện nêu, đường bờ biển và màu bề mặt.', 'Mỗi cảnh rộng khoảng 4 km, nên núi, thành và quãng đường đều thu nhỏ so với lời kể.', 'Bố cục phố xá, số nhà, cây, đá, kiểu mái, hướng nắng và màu trời ở những chỗ truyện không tả.', 'Bề mặt Địa Cầu dùng ảnh vệ tinh Blue Marble của NASA; các tinh cầu khác vẽ bằng thuật toán.']); const L = dl.canh.filter(c => c.mh); if (L.length) { h('Ghi chú từng cảnh'); ul(L.map(c => `${c.t}: ${c.mh}`)); }
}
for (const b of document.querySelectorAll('[data-dong]')) b.addEventListener('click', () => b.closest('dialog').close()); for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- Vòng vẽ ---------- */
let tb = 16, dem = 0, sua = 0;
function veKhung(dt) {
  if (!vt) return; if (!itDong) dongHo += dt; dk.capNhat(dt || .001); if (Math.abs(lx - dx) + Math.abs(ly - dy) > .5) { const k = 1 - Math.exp(-(dt || 1) * 6); dx = M(dx, lx, k); dy = M(dy, ly, k); if (Math.abs(lx - dx) + Math.abs(ly - dy) <= .5) { dx = lx; dy = ly; } apLech(); }
  cam.updateMatrixWorld(); const s = dangCanh() ? canh.s : vt.s; if (!s) return; if (dangCanh()) canh.capNhat(dongHo, cam, dk.tam); else vt.capNhat(dongHo, cam, dk.tam); if (pha) { pha.lop.scene = s; pha.render(); } else ren.render(s, cam); xepNhan(!dt);
}
function lap(t) {
  requestAnimationFrame(lap); if (thu.dung) { t0 = t; return; } const dt = Math.min(.1, (t - t0) / 1000); const that = t - t0; t0 = t; if (dangChuyen && !$('#cho').classList.contains('an')) return; if ($('#so-do').open || $('#nguon').open) return; veKhung(dt || .001); if (hetMeo && t > hetMeo) { $('#meo').classList.add('an'); hetMeo = 0; }
  if (that < 400) { tb = tb * .95 + that * .05; if (++dem > 50 && t > sua) { if (tb > 34 && ti > .7) { ti = Math.max(.7, ti * .84); kichCo(); dem = 0; sua = t + 1500; } else if (tb < 14 && ti < tran) { ti = Math.min(tran, ti * 1.1); kichCo(); dem = 0; sua = t + 6000; } } }
}
addEventListener('resize', kichCo); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); loi('Trình duyệt vừa tắt đồ họa 3D để tiết kiệm bộ nhớ.', 'Tải lại trang để mở tiếp.'); });
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (C[id] && id !== noi) moCanh(id); else if (!id && dangCanh()) veVuTru(); });

(async () => {
  try {
    bao(.05, 'Đọc dữ liệu truyện'); dl = await fetch('dl/gia-thien.json').then(r => { if (!r.ok) throw new Error('dữ liệu'); return r.json(); }); for (const g of dl.gioi) G[g.id] = g; for (const c of dl.canh) C[c.id] = c; for (const v of dl.vuc) W[v.id] = v; lamNguon(); vt = new VuTru(ren); await vt.mo(dl, bao); bao(.96, 'Vẽ khung đầu'); if (innerWidth <= 760) gap(true); kichCo();
    const id = location.hash.slice(1); if (C[id]) { noi = 'vu-tru'; requestAnimationFrame(lap); await moCanh(id, true); } else { itDong || $('#loe').classList.remove('sang'); await veVuTru(); requestAnimationFrame(lap); meo(nhe ? 'Một ngón xoay, hai ngón phóng và kéo, chạm một thế giới để bay tới.' : 'Giữ trái: xoay. Giữ giữa: kéo. Lăn: phóng tại con trỏ. Bấm nhanh một thế giới: bay tới.'); } thu.san = true;
  } catch (e) { console.error(e); loi('Chưa tải được dữ liệu của trang.', 'Kiểm tra mạng rồi tải lại trang.'); }
})();
