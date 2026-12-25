// Bộ dựng kiến trúc: điện mái cong, tháp, tường thành, cổng, nhà, tế đàn, đấu trường, cây lớn.
// Mọi khối được cộng vào một Khoi (gộp theo vật liệu). Gốc của mỗi khối ở chân, đơn vị mét.
import * as THREE from 'three';
import { M, kep, ngauNhien } from './nen-tang.js';

const PI = Math.PI;
export const mt = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));
const nhan = (a, b) => (a ? a.clone().multiply(b) : b);

/** Hộp có vân tính theo mét (o = số mét cho một ô vân). */
export function hop(w, h, d, o = 8) {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
  const u = g.attributes.uv, c = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) u.setXY(f * 4 + k, u.getX(f * 4 + k) * c[f][0] / o, u.getY(f * 4 + k) * c[f][1] / o);
  return g;
}
export function tru(r1, r2, h, n = 12, o = 6, ho = false) {
  const g = new THREE.CylinderGeometry(r2, r1, h, n, 1, ho); g.translate(0, h / 2, 0);
  const u = g.attributes.uv, p = g.attributes.position, nn = g.attributes.normal; for (let k = 0; k < u.count; k++) Math.abs(nn.getY(k)) > .999 ? u.setXY(k, p.getX(k) / o, p.getZ(k) / o) : u.setXY(k, u.getX(k) * Math.max(1, Math.round(2 * PI * r1 / o)), u.getY(k) * h / o); // mặt nắp trải vân phẳng theo mét
  return g;
}
/** Hộp thót dần lên trên, dùng cho tường thành và bệ. */
export function hopThot(w, h, d, k = .85, o = 8) {
  const g = hop(w, h, d, o), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > h * .5) { p.setX(i, p.getX(i) * (1 - (1 - k) * Math.min(1, d / w))); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
}

/**
 * Mái cong kiểu cung điện. w,d: bề rộng phủ của mái; h: cao; noc: chiều dài nóc / w; cat: cắt ngang ở đâu (mái tầng dưới);
 * vong: góc mái hất lên bao nhiêu mét.
 */
export function mai(w, d, h, { noc = .5, cat = 1, vong = h * .28, min = [14, 7] } = {}) {
  const P = [], Tn = [], I = [], [A, B] = min, L = Math.max(w, d);
  const diem = (mat, s, v) => { // mat 0..3: trước, phải, sau, trái; s từ -1 tới 1; v từ mép lên nóc
    const nx = M(w / 2, w * noc / 2, v), nz = M(d / 2, 0, v), cao = h * Math.pow(v, 1.55) + vong * Math.pow(Math.abs(s), 5) * Math.pow(1 - v, 2.2);
    const ra = 1 + .045 * Math.pow(Math.abs(s), 6) * (1 - v);
    return mat === 0 ? [s * nx * ra, cao, nz * ra] : mat === 1 ? [nx * ra, cao, -s * nz * ra] : mat === 2 ? [-s * nx * ra, cao, -nz * ra] : [-nx * ra, cao, s * nz * ra];
  };
  for (let m = 0; m < 4; m++) {
    const g = P.length / 3, dai = m % 2 ? d : w, doc = Math.hypot(m % 2 ? w / 2 * (1 - noc) : d / 2, h);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const s = i / A * 2 - 1, v = j / B * cat, p = diem(m, s, v); P.push(...p); Tn.push(s * M(dai / 2, m % 2 ? 0 : dai * noc / 2, v) / 3.2, v * doc / 3); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = g + j * (A + 1) + i, b = a + 1, c = a + A + 1, e = c + 1; I.push(a, b, e, a, e, c); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Tn, 2)); g.setIndex(I); g.computeVertexNormals();
  g.diem = diem; g.L = L; return g;
}
/** Mái nhiều cạnh cho tháp và đình. */
export function maiTron(r, h, n = 8, { trong = .0, vong = h * .25 } = {}) {
  const P = [], Tn = [], I = [], A = 6, B = 6;
  for (let m = 0; m < n; m++) {
    const g = P.length / 3, a0 = m / n * 2 * PI + PI / n, a1 = a0 + 2 * PI / n, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const s = i / A, v = j / B, R = r * M(1, trong, v), q = Math.pow(Math.abs(s * 2 - 1), 4) * Math.pow(1 - v, 2); P.push(M(x0, x1, s) * R * (1 + q * .06), h * Math.pow(v, 1.5) + vong * q, M(z0, z1, s) * R * (1 + q * .06)); Tn.push((s - .5) * R * .8 / 3, v * r / 3); }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = g + j * (A + 1) + i, b = a + 1, c = a + A + 1, e = c + 1; I.push(a, e, b, a, c, e); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Tn, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function ong(diem, r0, r1 = r0, doan = 24, canh = 7, o = 4) {
  const c = new THREE.CatmullRomCurve3(diem.map(p => p.isVector3 ? p : new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, doan, 1, canh), p = g.attributes.position, u = g.attributes.uv, D = c.getLength(), t = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= doan; i++) { c.getPointAt(i / doan, t); const r = typeof r1 === 'function' ? r1(i / doan) : M(r0, r1, i / doan); for (let j = 0; j <= canh; j++) { const k = i * (canh + 1) + j; q.fromBufferAttribute(p, k).sub(t).multiplyScalar(r).add(t); p.setXYZ(k, q.x, q.y, q.z); u.setXY(k, u.getX(k) * D / o, u.getY(k) * 2); } }
  g.computeVertexNormals(); g.duong = c; return g;
}

/** Bộ dựng gắn với một Khoi. */
export class Dung {
  constructor(k, hat = 7) { this.k = k; this.r = ngauNhien(hat); }

  bacThang(m0, w, h, dai, mau = '#cdbfa6') {
    const n = Math.max(3, Math.min(26, Math.round(h / .45)));
    for (let i = 0; i < n; i++) this.k.them('da', hop(w, h * (n - i) / n, dai / n + .02, 6), mau, nhan(m0, mt(0, 0, dai * (i + .5) / n)));
    for (const s of [-1, 1]) this.k.them('da', hop(w * .06, .5, Math.hypot(dai, h), 6), mau, nhan(m0, mt(s * w * .53, h * .5, dai * .5, 0, 1, Math.atan2(h, dai))));
  }
  lanCan(m0, w, d, mau, chua = 0) { // lan can bốn phía, chừa lối trước rộng "chua"
    const h = 1.5, k = this.k, doan = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 5)), g = Math.atan2(-(z1 - z0), x1 - x0); k.them('da', hop(l, .35, .4, 6), mau, nhan(m0, mt((x0 + x1) / 2, h * .75, (z0 + z1) / 2, g))); k.them('da', hop(l, .7, .22, 6), mau, nhan(m0, mt((x0 + x1) / 2, 0, (z0 + z1) / 2, g))); for (let i = 0; i <= n; i++) k.them('da', hop(.5, h * 1.25, .5, 6), mau, nhan(m0, mt(M(x0, x1, i / n), 0, M(z0, z1, i / n)))); };
    const a = w / 2 - .5, b = d / 2 - .5; doan(-a, -b, a, -b); doan(a, -b, a, b); doan(-a, -b, -a, b);
    if (chua) { doan(-a, b, -chua / 2, b); doan(chua / 2, b, a, b); } else doan(-a, b, a, b);
  }
  noc(m0, g, w, d, h, noc, mau, sat, vang) { // bờ nóc, bờ góc, đuôi cá hai đầu
    const k = this.k, L = noc * w / 2, t = Math.max(.35, h * .07);
    k.them('tron', hop(L * 2 + t * 2, t * 2.2, t * 1.4, 6), mau, nhan(m0, mt(0, h - t * .4, 0)));
    for (const s of [-1, 1]) { k.them(vang ? 'vang' : 'tron', ong([[s * L, h, 0], [s * (L + t * 2.2), h + t * 3.2, 0], [s * (L + t * .6), h + t * 5.4, 0], [s * (L - t * 1.6), h + t * 5, 0]], t * .9, t * .25, 8, 6), vang || mau, nhan(m0, mt())); }
    for (const [mat, s] of [[0, -1], [0, 1], [2, -1], [2, 1]]) { const q = []; for (let i = 0; i <= 6; i++) { const p = g.diem(mat, s, i / 6 * (sat || 1)); q.push([p[0], p[1] + t * .3, p[2]]); } k.them('tron', ong(q, t * .6, t * .7, 8, 5), mau, m0); }
  }
  /** Điện nhiều tầng mái. */
  dien(x, y, z, ry, { w = 40, d = 26, tang = 2, nen = 4, cao = 9, mauNgoi = '#c9853a', mauCot = '#8e2f22', mauVach = '#a2583a', mauDa = '#d8cdb8', vang = null, kieu = 'ngoi', thang = true, vach = 'go' } = {}) {
    const k = this.k, G = mt(x, y, z, ry); let yy = nen;
    if (nen > 0) { k.them('da', hopThot(w * 1.3, nen, d * 1.42, .96), mauDa, G.clone().multiply(mt(0, 0, 0))); if (w > 16) this.lanCan(G.clone().multiply(mt(0, nen, 0)), w * 1.27, d * 1.38, mauDa, w * .26); if (thang) this.bacThang(G.clone().multiply(mt(0, 0, d * .7)), w * .24, nen, nen * 2.1, mauDa); }
    for (let i = 0; i < tang; i++) {
      const s = 1 - i * .2, W = w * s, D = d * (1 - i * .24), H = cao * (i ? .62 : 1), tr = i === tang - 1, g = G.clone().multiply(mt(0, yy, 0));
      const nx = Math.max(3, Math.round(W / 5.2)), nz = Math.max(2, Math.round(D / 5.2)), r = Math.min(.62, W * .02);
      const b = hop(W * .86, H, D * .82, 1), u = b.attributes.uv, gian = [nz - 1, nz - 1, 1, 1, nx - 1, nx - 1];
      for (let f = 0; f < 6; f++) for (let q = 0; q < 4; q++) { const v = f * 4 + q, a = b.attributes.uv; a.setXY(v, (q % 2) * gian[f] / 4 * 1, q < 2 ? 1 : 0); }
      k.them(vach, b, mauVach, g);
      for (let a = 0; a < nx; a++) for (const c of [-1, 1]) k.them('tron', tru(r, r * .92, H, 8), mauCot, g.clone().multiply(mt(M(-W / 2 + r, W / 2 - r, a / (nx - 1)), 0, c * (D / 2 - r))));
      for (let a = 1; a < nz - 1; a++) for (const c of [-1, 1]) k.them('tron', tru(r, r * .92, H, 8), mauCot, g.clone().multiply(mt(c * (W / 2 - r), 0, M(-D / 2 + r, D / 2 - r, a / (nz - 1)))));
      k.them('tron', hop(W * 1.01, H * .1, D * 1.01), '#3f6a5c', g.clone().multiply(mt(0, H * .9, 0))); k.them('tron', hop(W * 1.06, H * .07, D * 1.06), vang || '#b98a3c', g.clone().multiply(mt(0, H, 0)));
      const px = Math.min(W * .16, H * .75) + 1, wM = W + px * 2, dM = D + px * 2, hM = tr ? Math.max(D * .46, H * .7) : D * .30, nocM = .62;
      const cat = tr ? 1 : .42, gm = mai(wM, dM, hM * (tr ? 1 : 1.9), { noc: nocM, cat, vong: hM * .3 });
      const gM = g.clone().multiply(mt(0, H * 1.03, 0)); k.them(kieu, gm, mauNgoi, gM);
      k.them('tron', hop(wM * .93, H * .05, dM * .93), '#5b2b1e', g.clone().multiply(mt(0, H * 1.05, 0)));
      this.noc(gM, gm, tr ? wM : 0, dM, hM, tr ? nocM : 0, vang || '#d8b071', cat, vang);
      yy += H + hM * (tr ? 1 : .52);
    }
    return yy;
  }
  /** Tháp tám cạnh. */
  thap(x, y, z, { r = 9, tang = 7, cao = 8, mauNgoi = '#8a6a48', mauVach = '#d6c2a0', mauCot = '#8e2f22', vang = null, kieu = 'ngoi', nen = 3 } = {}) {
    const k = this.k; let yy = y; if (nen) { k.them('da', tru(r * 1.6, r * 1.5, nen, 8), '#d3c6ae', mt(x, yy, z, PI / 8)); yy += nen; }
    for (let i = 0; i < tang; i++) { const s = 1 - i / tang * .48, R = r * s, H = cao * (1 - i * .035); k.them('go', tru(R, R, H, 8, 9), mauVach, mt(x, yy, z, PI / 8)); for (let a = 0; a < 8; a++) { const g = a / 8 * 2 * PI; k.them('tron', tru(.35, .35, H, 6), mauCot, mt(x + Math.cos(g) * R * 1.02, yy, z + Math.sin(g) * R * 1.02)); } k.them(kieu, maiTron(R * 1.5, H * .5, 8, { trong: i === tang - 1 ? .02 : .55, vong: H * .16 }), mauNgoi, mt(x, yy + H * .92, z, 0)); yy += H * 1.16; }
    k.them('vang', tru(r * .16, r * .02, cao * 1.8, 8), vang || '#e0b050', mt(x, yy, z)); for (let i = 0; i < 4; i++) k.them('vang', new THREE.TorusGeometry(r * (.24 - i * .04), r * .04, 6, 14), vang || '#e0b050', mt(x, yy + cao * (.25 + i * .28), z, 0, 1, PI / 2));
    return yy + cao * 1.8;
  }
  /** Đình nhỏ sáu cột. */
  dinh(x, y, z, r = 5, mauNgoi = '#6d8a72', n = 6) {
    const k = this.k; k.them('da', tru(r * 1.25, r * 1.2, 1, n), '#d6cab4', mt(x, y, z)); for (let a = 0; a < n; a++) { const g = a / n * 2 * PI + PI / n; k.them('tron', tru(.25, .25, r * .95, 6), '#8e2f22', mt(x + Math.cos(g) * r * .85, y + 1, z + Math.sin(g) * r * .85)); }
    k.them('ngoi', maiTron(r * 1.5, r * .8, n, { vong: r * .22 }), mauNgoi, mt(x, y + 1 + r * .9, z)); k.them('vang', new THREE.SphereGeometry(r * .13, 8, 6), '#e2b14e', mt(x, y + 1 + r * 1.75, z));
  }
  /** Khối tường có vòm cổng xuyên qua. */
  vom(m0, w, h, d, cw, ch, mau, loai = 'da') {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w * .47, h); s.lineTo(w * .47, h); s.lineTo(w / 2, 0); s.lineTo(cw / 2, 0); s.lineTo(cw / 2, ch - cw / 2); s.absarc(0, ch - cw / 2, cw / 2, 0, PI, false); s.lineTo(-cw / 2, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -d / 2); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 8, u.getY(i) / 8);
    this.k.them(loai, g, mau, m0);
  }
  /** Răng tường dọc theo một đoạn. */
  rang(m0, l, d, mau, h = 2, loai = 'da') { const n = Math.max(2, Math.round(l / (h * 1.9))); for (let i = 0; i < n; i++) for (const s of [-1, 1]) this.k.them(loai, hop(l / n * .58, h, d * .1, 6), mau, nhan(m0, mt((i + .5) / n * l - l / 2, 0, s * d * .44))); }
  /** Tường thành khép kín theo đa giác; H(x,z) là cao độ đất; cong: chỉ số cạnh có cổng. */
  tuongThanh(D, H, { cao = 24, day = 12, mau = '#a88a5c', loai = 'da', cong = [0], cw = 12, ch = 18, thap = true, mauNgoi = '#7c6a4a', kieu = 'ngoi', vang = null } = {}) {
    const n = D.length, k = this.k;
    for (let i = 0; i < n; i++) {
      const a = D[i], b = D[(i + 1) % n], co = cong.includes(i), L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), so = Math.max(1, Math.round(L / 60)) | (co ? 1 : 0), l = L / so;
      for (let j = 0; j < so; j++) {
        const x = M(a[0], b[0], (j + .5) / so), z = M(a[1], b[1], (j + .5) / so), y = Math.min(H(x, z), H(M(a[0], b[0], j / so), M(a[1], b[1], j / so)), H(M(a[0], b[0], (j + 1) / so), M(a[1], b[1], (j + 1) / so))) - 1.5, gm = mt(x, y, z, g);
        if (co && j === (so >> 1)) { this.vom(gm, l + 1, cao * 1.18, day * 1.7, cw, ch, mau, loai); this.rang(gm.clone().multiply(mt(0, cao * 1.18, 0)), l, day * 1.7, mau, cao * .08, loai); this.dien(x, y + cao * 1.18, z, g, { w: l * .56, d: day * 1.5, tang: 2, nen: cao * .05, cao: cao * .3, mauNgoi, kieu, vang, thang: false }); k.them('sang', hop(cw * .1, .1, .1), '#ffb45e', gm); }
        else { k.them(loai, hopThot(l + 1.5, cao, day, .8), mau, gm); this.rang(gm.clone().multiply(mt(0, cao, 0)), l, day * .8, mau, cao * .08, loai); }
      }
      if (thap) { const y = H(a[0], a[1]) - 1.5, h = cao * 1.32, r = day * 1.15; k.them(loai, tru(r * 1.14, r, h, 8), mau, mt(a[0], y, a[1], PI / 8)); k.them(loai, tru(r * 1.16, r * 1.16, cao * .1, 8), mau, mt(a[0], y + h, a[1], PI / 8)); k.them('go', tru(r * .72, r * .72, cao * .26, 8, 9), '#b98f62', mt(a[0], y + h * 1.06, a[1], PI / 8)); k.them(kieu, maiTron(r * 1.35, cao * .3, 8, { vong: cao * .06 }), mauNgoi, mt(a[0], y + h * 1.24, a[1])); }
    }
  }
  /** Cổng đá (bài phường) có màn sáng bên trong; trả về lưới màn sáng để làm lối về vũ trụ. */
  congDa(x, y, z, ry, { w = 22, h = 20, mau = '#cbb892', mauNgoi = '#a9713a' } = {}) {
    const k = this.k, G = mt(x, y, z, ry), c = [-w / 2, -w * .27, w * .27, w / 2];
    k.them('lat', hop(w * 1.5, 1.2, 14, 8), '#d8c9a8', G.clone().multiply(mt(0, -1, 0)));
    c.forEach((q, i) => { const H = i % 3 ? h * .82 : h * .62, g = G.clone().multiply(mt(q, 0, 0)); k.them('da', hopThot(3.4, 2.6, 5, .86, 5), mau, g); k.them('da', hop(1.7, H, 1.9, 5), mau, g); k.them('tron', new THREE.SphereGeometry(.9, 8, 6), '#b08f58', g.clone().multiply(mt(0, 3.1, 2))); });
    const xa = (x0, x1, y0) => { k.them('da', hop(x1 - x0 + 2, 1.5, 1.5, 5), mau, G.clone().multiply(mt((x0 + x1) / 2, y0, 0))); k.them('da', hop(x1 - x0, 2, .8, 5), '#7d5a34', G.clone().multiply(mt((x0 + x1) / 2, y0 + 1.5, 0))); k.them('da', hop(x1 - x0 + 2, 1, 1.7, 5), mau, G.clone().multiply(mt((x0 + x1) / 2, y0 + 3.4, 0))); const gm = mai(x1 - x0 + 7, 6.4, 3, { noc: .72, vong: 1.1 }), g = G.clone().multiply(mt((x0 + x1) / 2, y0 + 4.4, 0)); k.them('ngoi', gm, mauNgoi, g); this.noc(g, gm, x1 - x0 + 7, 6.4, 3, .72, '#e0c48a', 1); };
    xa(c[0], c[1], h * .46); xa(c[2], c[3], h * .46); xa(c[1], c[2], h * .66);
  }
  /** Tế đàn nhiều bậc bằng đá năm màu. */
  teDan(x, y, z, r, bac = 5, cao = 3, mauNen = '#9c8468') {
    const k = this.k, ngu = ['#8f3d2e', '#b98b3a', '#4d7a5c', '#d9cdb4', '#3f4350']; let yy = y;
    for (let i = 0; i < bac; i++) { const R = r * (1 - i / bac * .55); k.them('lat', tru(R * 1.03, R, cao, 8, 6), i % 2 ? mauNen : ngu[i % 5], mt(x, yy, z, PI / 8)); yy += cao; }
    for (let a = 0; a < 5; a++) { const g = a / 5 * 2 * PI; k.them('da', hopThot(r * .07, r * .42, r * .07, .6, 5), ngu[a], mt(x + Math.cos(g) * r * .82, y + cao, z + Math.sin(g) * r * .82, -g)); }
    return yy;
  }
  /** Bia, cột khắc. */
  bia(x, y, z, ry = 0, h = 6, mau = '#a8987c') { this.k.them('da', hop(h * .5, h * .14, h * .34, 4), mau, mt(x, y, z, ry)); this.k.them('da', hopThot(h * .36, h, h * .12, .9, 4), mau, mt(x, y + h * .14, z, ry)); }
  denDa(x, y, z, h = 3.4) { const k = this.k; k.them('da', tru(h * .16, h * .1, h * .6, 6, 3), '#b7a688', mt(x, y, z)); k.them('sang', hop(h * .2, h * .18, h * .2), '#ffb55c', mt(x, y + h * .6, z)); k.them('da', maiTron(h * .28, h * .2, 4, {}), '#b7a688', mt(x, y + h * .78, z)); }
  /** Lều thảo nguyên. */
  leu(x, y, z, r = 5) { const k = this.k; k.them('tron', tru(r, r, r * .5, 16), '#e8dcc4', mt(x, y, z)); const g = new THREE.SphereGeometry(r * 1.06, 16, 6, 0, 2 * PI, 0, PI / 2); g.scale(1, .55, 1); k.them('tron', g, '#d9c8a6', mt(x, y + r * .48, z)); k.them('tron', tru(r * 1.02, r * 1.02, r * .08, 16), '#a4462f', mt(x, y + r * .42, z)); k.them('tron', hop(r * .5, r * .5, .3), '#8a3a26', mt(x, y, z + r * .95)); }
  /** Đấu trường nhiều vòng cuốn. */
  dauTruong(x, y, z, rx, rz, tang = 4, cao = 15, mau = '#d9b98a') {
    const k = this.k, n = 56, E = (r, a) => [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r];
    for (let t = 0; t < tang; t++) { const R = 1 - t * .015, hh = y + t * cao; for (let i = 0; i < n; i++) { if (t === tang - 1 && i % n > 34 && i % n < 45) continue; const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, p = E(R, (a + b) / 2), p0 = E(R, a), p1 = E(R, b), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), g = Math.atan2(-(p1[1] - p0[1]), p1[0] - p0[0]); this.vom(mt(p[0], hh, p[1], g), l * 1.05, cao, 7, l * .58, cao * .74, mau); k.them('da', hop(l * 1.06, cao * .09, 9, 6), '#ecd6ac', mt(p[0], hh + cao * .92, p[1], g)); } }
    const bac = 14; for (let j = 0; j < bac; j++) { const r0 = .92 - j * .036, r1 = r0 - .038, h = y + cao * (tang - 1) * (1 - j / bac) * .92, P = [], Uv = [], I = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, A = E(r0, a), B = E(r1, a), h2 = y + cao * (tang - 1) * (1 - (j + 1) / bac) * .92; P.push(A[0], h, A[1], B[0], h, B[1], B[0], h2, B[1]); Uv.push(i, 0, i, 1, i, 1.4); if (i < n) { const q = i * 3; I.push(q, q + 1, q + 4, q, q + 4, q + 3, q + 1, q + 2, q + 5, q + 1, q + 5, q + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); k.them('tron', g, j % 4 ? '#cfae80' : '#a87f56'); }
    const s = new THREE.CircleGeometry(1, 48); s.rotateX(-PI / 2); k.them('tron', s, '#d8b47c', mt(x, y + .8, z, 0, [rx * .43, 1, rz * .43]));
  }
  /** Khối tinh thể / tháp thủy tinh. */
  thuyTinh(x, y, z, r, h, n = 6, mau = '#ffe2b0') {
    const k = this.k; k.them('kinh', tru(r, r * .82, h * .8, n, 9), mau, mt(x, y, z, this.r() * 3)); k.them('kinh', tru(r * .82, r * .06, h * .2, n, 9), mau, mt(x, y + h * .8, z)); k.them('tron', tru(r * .5, r * .42, h * .74, n), '#b98452', mt(x, y, z)); for (let i = 1; i < 7; i++) k.them('sang', tru(r * .53, r * .53, h * .012, n), '#ffc070', mt(x, y + h * .74 * i / 7, z));
  }
  /** Đá tảng méo. */
  da(x, y, z, r, mau = '#8d7a64', bet = .7) {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, s = this.r() * 50; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = 1 + .22 * Math.sin(a * 3.1 + s) * Math.cos(b * 2.7 + s * 1.3) + .13 * Math.sin(c * 6.3 + s * .7 + a * 4); p.setXYZ(i, a * q, b * q * bet, c * q); } g.computeVertexNormals(); this.k.them('da', g, mau, mt(x, y, z, this.r() * 6, r));
  }
}

/** Nhà dân: ba kiểu, dựng một lần rồi nhân bản. */
export function mauNha(kieu, { mauNgoi = '#7a6a58', mauVach = '#d2b58c', kieuMai = 'ngoi', kieuVach = 'go' } = {}, KhoiLop) {
  const k = new KhoiLop(), w = [12, 16, 20][kieu], d = [9, 10, 12][kieu], h = [5, 5.5, 10][kieu];
  k.them('da', hop(w + 1.6, .8, d + 1.6), '#b5a284', mt(0, -.4, 0));
  const b = hop(w, h, d, 1), u = b.attributes.uv; for (let f = 0; f < 6; f++) for (let q = 0; q < 4; q++) u.setXY(f * 4 + q, (q % 2) * (f < 2 ? .5 : .75), q < 2 ? (kieu === 2 ? 2 : 1) : 0);
  k.them(kieuVach, b, mauVach, mt(0, .4, 0)); if (kieu === 2) { k.them(kieuMai, mai(w + 4, d + 4, 4, { noc: .6, cat: .4, vong: .8, min: [4, 2] }), mauNgoi, mt(0, h * .5, 0)); }
  k.them(kieuMai, mai(w + 3.4, d + 3.4, d * .42, { noc: .74, vong: .9, min: [6, 3] }), mauNgoi, mt(0, h + .4, 0)); k.them('tron', hop((w + 3) * .74, .5, .6), '#c9ad7c', mt(0, h + .3 + d * .42, 0));
  return k;
}

/** Cây khổng lồ: thân và cành là ống thót; trả về vị trí các chùm lá. */
export function cayLon(k, { x = 0, y = 0, z = 0, cao = 120, r = 9, mau = '#5b4230', hat = 5, tang = 4, xoe = .62, xoan = .25, loai = 'tron', re = 7, trangThai = null }) {
  const R = ngauNhien(hat), la = [], goc = new THREE.Vector3(x, y, z);
  const nhanh = (p, h, dai, rad, t) => {
    const D = [p.clone()], n = 5; let q = p.clone(), v = h.clone();
    for (let i = 0; i < n; i++) { v.x += (R() - .5) * xoan * 1.5; v.z += (R() - .5) * xoan * 1.5; v.y += (R() - .4) * xoan * .7 + (t === 0 ? .1 : 0); v.normalize(); q = q.clone().addScaledVector(v, dai / n); D.push(q); }
    const rc = rad * (t === tang ? .15 : .58); k.them(loai, ong(D, rad, rc, t < 2 ? 14 : 7, t < 2 ? 10 : 5, r * 1.4), mau);
    if (t >= tang - 1) la.push([D[3], dai], [D[5], dai]); if (t === tang) return;
    const so = t === 0 ? 5 : 3; for (let i = 0; i < so; i++) { const g = (i + R() * .7) / so * 2 * PI + t, w = new THREE.Vector3(Math.cos(g), 0, Math.sin(g)), f = v.clone().multiplyScalar(1 - xoe).addScaledVector(w, xoe * (.8 + R() * .5)); f.y += .18; f.normalize(); nhanh(i === 0 && t === 0 ? D[5] : D[5 - (i % 3 === 2 ? 1 : 0)], i === 0 && t === 0 ? v.clone() : f, dai * (t === 0 ? .62 : .7) * (.8 + R() * .35), rc * (t === 0 ? .72 : .82), t + 1); }
  };
  nhanh(goc.clone().add(new THREE.Vector3(0, -r * .4, 0)), new THREE.Vector3(0, 1, 0), cao * .42, r, 0);
  for (let i = 0; i < re; i++) { const g = i / re * 2 * PI + R(), L = r * (2.6 + R() * 2.2), c = Math.cos(g), s = Math.sin(g); k.them(loai, ong([goc.clone().add(new THREE.Vector3(c * r * .3, r * 1.5, s * r * .3)), goc.clone().add(new THREE.Vector3(c * r * 1.1, r * .45, s * r * 1.1)), goc.clone().add(new THREE.Vector3(c * L * .7, r * .1, s * L * .7 + r * (R() - .5))), goc.clone().add(new THREE.Vector3(c * L, -r * .3, s * L))], r * .5, r * .08, 10, 6, r), mau); }
  return la;
}
