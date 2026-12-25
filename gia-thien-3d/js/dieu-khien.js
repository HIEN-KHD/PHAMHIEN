// Điều khiển: lăn chuột phóng tại con trỏ, giữ giữa để kéo, giữ trái để xoay, bấm nhanh để xem thông tin.
// Cảm ứng: một ngón xoay, hai ngón phóng và kéo, chạm để xem. Phím WASD hoặc mũi tên để đi trong cảnh.
import * as THREE from 'three';
import { kep, itDong } from './nen-tang.js';

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), LEN = new THREE.Vector3(0, 1, 0);

export class DieuKhien {
  constructor(cam, dom) {
    this.cam = cam; this.dom = dom; this.tam = new THREE.Vector3(); this.tia = new THREE.Raycaster();
    this.khoaPhim = new Set(); this.con = new Map(); this.dung = false; // dung: đang đứng nhìn quanh
    this.gan = 1; this.xa = 3000; this.day = null; this.diem = () => null; this.khiBam = () => {}; this.khiDong = () => {}; this.tocDo = 60; this.dich = null; this.bat = true; this.gioiHan = null;
    this.vX = this.vY = 0;
    const o = { passive: false };
    dom.addEventListener('pointerdown', e => this.xuong(e)); dom.addEventListener('pointermove', e => this.di(e));
    for (const t of ['pointerup', 'pointercancel']) dom.addEventListener(t, e => this.len(e));
    dom.addEventListener('wheel', e => { e.preventDefault(); if (!this.bat) return; const k = Math.exp(kep(e.deltaY * (e.deltaMode ? 16 : 1), -240, 240) * .0011); this.phong(e.clientX, e.clientY, k); }, o);
    dom.addEventListener('contextmenu', e => e.preventDefault()); dom.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); dom.addEventListener('auxclick', e => e.preventDefault());
    addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input,textarea,button,a') && e.key !== 'Escape' && !e.key.startsWith('Arrow') && e.key.length > 1) return; const k = e.key.toLowerCase(); if ('wasdqe'.includes(k) || k.startsWith('arrow')) { this.khoaPhim.add(k); if (k.startsWith('arrow') && e.target === document.body) e.preventDefault(); } });
    addEventListener('keyup', e => this.khoaPhim.delete(e.key.toLowerCase())); addEventListener('blur', () => this.khoaPhim.clear());
  }
  ndc(x, y) { const r = this.dom.getBoundingClientRect(); return new THREE.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); }
  /** Điểm trong cảnh ngay dưới con trỏ; nếu trượt ra trời thì lấy theo khoảng cách tới tâm xoay. */
  duoi(x, y) { this.cam.updateMatrixWorld(); this.tia.setFromCamera(this.ndc(x, y), this.cam); const p = this.diem(this.tia); if (p) return p; const d = kep(this.cam.position.distanceTo(this.tam), this.gan * 8, this.xa * .5); return this.tia.ray.at(d, new THREE.Vector3()); }
  huy() { this.dich = null; }
  xuong(e) {
    if (!this.bat) return; try { this.dom.setPointerCapture(e.pointerId); } catch (_) {}
    this.con.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.huy(); this.vX = this.vY = 0;
    if (this.con.size === 1) { this.bd = { x: e.clientX, y: e.clientY, t: performance.now(), nut: e.button, di: 0 }; this.kieu = e.button === 1 || (e.button === 0 && e.shiftKey) ? 'keo' : e.button === 0 ? 'xoay' : 'keo'; if (this.kieu === 'xoay') this.datTam(); else this.nam(e.clientX, e.clientY); }
    else if (this.con.size === 2) { this.kieu = 'hai'; if (this.bd) this.bd.di = 99; const [a, b] = [...this.con.values()]; this.g2 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; this.nam(this.g2.x, this.g2.y); }
  }
  /** Tâm xoay là điểm giữa màn hình, nhờ vậy hình không bị giật khi bắt đầu xoay. */
  datTam() { if (this.dung || this.tamCo) return; this.tia.ray.set(this.cam.position.clone(), this.cam.getWorldDirection(new THREE.Vector3())); const p = this.diem(this.tia), d = p ? p.distanceTo(this.cam.position) : this.cam.position.distanceTo(this.tam); this.tam.copy(this.tia.ray.at(kep(d, this.gan * 4, this.xa * .6), _a)); }
  nam(x, y) { this.diemNam = this.duoi(x, y).clone(); const n = this.cam.getWorldDirection(_d); this.mat = new THREE.Plane().setFromNormalAndCoplanarPoint(n, this.diemNam); }
  keo(x, y) { this.cam.updateMatrixWorld(); this.tia.setFromCamera(this.ndc(x, y), this.cam); const p = this.tia.ray.intersectPlane(this.mat, _a); if (!p) return; _b.copy(this.diemNam).sub(p); const m = this.cam.position.distanceTo(this.diemNam) * 1.5; if (_b.length() > m) _b.setLength(m); this.cam.position.add(_b); this.tam.add(_b); this.dung = false; this.chan(); }
  di(e) {
    const c = this.con.get(e.pointerId); if (!c) return; const dx = e.clientX - c.x, dy = e.clientY - c.y; c.x = e.clientX; c.y = e.clientY; if (!this.bat) return;
    if (this.con.size === 1 && this.bd) { this.bd.di = Math.max(this.bd.di, Math.hypot(e.clientX - this.bd.x, e.clientY - this.bd.y)); if (this.bd.di < 5) return; if (this.kieu === 'keo') this.keo(e.clientX, e.clientY); else if (this.kieu === 'xoay') { this.xoay(dx, dy); this.vX = dx; this.vY = dy; } }
    else if (this.con.size === 2 && this.kieu === 'hai') { const [a, b] = [...this.con.values()], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, d = Math.hypot(a.x - b.x, a.y - b.y); this.keo(x, y); if (this.g2.d > 10 && d > 10) this.phong(x, y, this.g2.d / d); this.g2 = { x, y, d }; this.nam(x, y); }
    this.khiDong();
  }
  len(e) {
    if (!this.con.has(e.pointerId)) return; this.con.delete(e.pointerId);
    if (this.con.size === 1) { this.kieu = 'xoay'; this.datTam(); return; }
    const b = this.bd; if (b && b.di < 6 && performance.now() - b.t < 450 && b.nut === 0 && e.type === 'pointerup' && this.bat) { this.vX = this.vY = 0; this.khiBam(e.clientX, e.clientY); } this.bd = null; this.kieu = null;
  }
  xoay(dx, dy) {
    const k = 2.4 / Math.max(380, Math.min(innerWidth, innerHeight)), c = this.cam;
    if (this.dung) { const e = new THREE.Euler().setFromQuaternion(c.quaternion, 'YXZ'); e.y += dx * k * .7; e.x = kep(e.x + dy * k * .7, -1.35, 1.35); e.z = 0; c.quaternion.setFromEuler(e); this.tam.copy(c.position).addScaledVector(c.getWorldDirection(_d), 60); return; }
    _a.copy(c.position).sub(this.tam); const r = _a.length(); let th = Math.atan2(_a.x, _a.z) - dx * k, ph = Math.acos(kep(_a.y / r, -1, 1)) - dy * k; ph = kep(ph, .03, this.day ? 1.62 : 3.1);
    c.position.set(this.tam.x + r * Math.sin(ph) * Math.sin(th), this.tam.y + r * Math.cos(ph), this.tam.z + r * Math.sin(ph) * Math.cos(th)); this.chan(); c.lookAt(this.tam);
  }
  phong(x, y, k) {
    this.huy(); const p = this.duoi(x, y).clone(), c = this.cam.position, d = c.distanceTo(p); if (k < 1 && d * k < this.gan) k = Math.min(1, this.gan / d); if (k > 1 && d * k > this.xa) k = Math.max(1, this.xa / d);
    const tr = k < 1 ? Math.max(0, d - d * k) : 0; if (this.dung && tr + d * Math.abs(k - 1) > .5) this.dung = false; c.sub(p).multiplyScalar(k).add(p); this.tam.sub(p).multiplyScalar(k).add(p); this.chan(); this.khiDong();
  }
  /** Không cho máy quay chui xuống đất hay ra khỏi cảnh. */
  chan() { const c = this.cam.position; if (this.gioiHan) this.gioiHan(c); if (this.day) { const y = this.day(c.x, c.z) + 1.7; if (c.y < y) c.y = y; } }
  /** Bay êm tới một chỗ. */
  bay(p, tam, giay = 1.9, xong = null, dung = false) {
    if (itDong) giay = Math.min(giay, .01); const c = this.cam; this.vX = this.vY = 0; const q0 = c.quaternion.clone(), t = new THREE.Object3D(); t.position.copy(p); const L = new THREE.Matrix4().lookAt(p, tam, LEN), q1 = new THREE.Quaternion().setFromRotationMatrix(L);
    this.dich = { p0: c.position.clone(), p1: p.clone(), q0, q1, tam: tam.clone(), t: 0, giay, xong, dung, vong: Math.min(c.position.distanceTo(p) * .12, 160) }; this.dung = false;
  }
  datNgay(p, tam, dung = false) { this.dich = null; this.cam.position.copy(p); this.cam.lookAt(tam); this.tam.copy(tam); this.dung = dung; this.chan(); }
  capNhat(dt) {
    const c = this.cam;
    if (this.dich) {
      const d = this.dich; d.t = Math.min(1, d.t + dt / d.giay); const e = d.t < .5 ? 4 * d.t ** 3 : 1 - (-2 * d.t + 2) ** 3 / 2; c.position.lerpVectors(d.p0, d.p1, e); c.position.y += Math.sin(Math.PI * e) * d.vong; c.quaternion.slerpQuaternions(d.q0, d.q1, Math.min(1, e * 1.15)); this.chan();
      if (d.t >= 1) { this.dich = null; this.tam.copy(d.tam); this.dung = d.dung; c.position.copy(d.p1); this.chan(); c.lookAt(d.tam); if (d.xong) d.xong(); } return true;
    }
    let dong = false;
    if (!this.con.size && (Math.abs(this.vX) > .05 || Math.abs(this.vY) > .05) && !itDong) { this.xoay(this.vX * .8, this.vY * .8); const f = Math.exp(-dt * 6.5); this.vX *= f; this.vY *= f; dong = true; }
    if (this.khoaPhim.size && this.bat) {
      const k = this.khoaPhim, h = c.getWorldDirection(_d); if (this.day) h.y = 0; h.normalize(); const s = _b.crossVectors(h, LEN).normalize(), v = _a.set(0, 0, 0); if (k.has('w') || k.has('arrowup')) v.add(h); if (k.has('s') || k.has('arrowdown')) v.sub(h); if (k.has('d') || k.has('arrowright')) v.add(s); if (k.has('a') || k.has('arrowleft')) v.sub(s); if (k.has('e')) v.y += 1; if (k.has('q')) v.y -= 1;
      if (v.lengthSq()) { const caoHon = this.day ? kep(c.position.y - this.day(c.position.x, c.position.z), 4, 400) : 60; v.normalize().multiplyScalar(dt * (this.dung ? 14 : this.tocDo * (.4 + caoHon / 90))); const sat = this.dung && this.day; c.position.add(v); this.tam.add(v); if (sat) c.position.y = this.day(c.position.x, c.position.z) + 1.9; this.chan(); dong = true; }
    }
    return dong;
  }
}
