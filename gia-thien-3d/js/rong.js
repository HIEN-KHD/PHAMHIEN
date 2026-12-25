// Chín xác rồng đen kéo quan tài đồng (chương 1, 9, 10): thân dài trăm mét, vảy đen, sừng trong ánh tím, xích sắt buộc ở đuôi.
import * as THREE from 'three';
import { M, muot, ngauNhien, U } from './nen-tang.js';
import { mt, hop, ong } from './kien-truc.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Thêm thuộc tính aU (vị trí dọc thân 0..1) để cả đầu, chân, vây cùng uốn theo thân. */
const ghiU = (g, u) => { const n = g.attributes.position.count, a = new Float32Array(n).fill(u); g.setAttribute('aU', new THREE.BufferAttribute(a, 1)); return g; };

class Gop { // gộp hình có thêm aU
  constructor() { this.l = {}; }
  them(k, g, m, mat, u) {
    if (mat) g.applyMatrix4(mat); if (g.index) g = g.toNonIndexed();
    const L = this.l[k] || (this.l[k] = { p: [], n: [], t: [], c: [], u: [] }), c = new THREE.Color(m), P = g.attributes.position.array, N = g.attributes.normal.array, T = g.attributes.uv ? g.attributes.uv.array : null;
    for (let i = 0; i < P.length; i++) { L.p.push(P[i]); L.n.push(N[i]); }
    const n = P.length / 3; for (let i = 0; i < n; i++) { L.t.push(T ? T[i * 2] : 0, T ? T[i * 2 + 1] : 0); L.c.push(c.r, c.g, c.b); L.u.push(typeof u === 'function' ? u(i, g) : u); }
  }
  hinh(k) { const L = this.l[k], g = new THREE.BufferGeometry(); for (const [t, a, s] of [['position', 'p', 3], ['normal', 'n', 3], ['uv', 't', 2], ['color', 'c', 3], ['aU', 'u', 1]]) g.setAttribute(t, new THREE.Float32BufferAttribute(L[a], s)); g.computeBoundingSphere(); return g; }
}

/** Đầu rồng dựng quanh gốc, mõm hướng +z, trên là +y, cỡ 1 = bán kính cổ. */
function dauRong(G, mat, s, u, m) {
  const T = (x, y, z, rx = 0, ry = 0, rz = 0, sc = 1) => mat.clone().multiply(mt(x * s, y * s, z * s, ry, Array.isArray(sc) ? sc.map(q => q * s) : sc * s, rx, rz));
  const khoi = (lat, mauK, loai = 'vay') => { // ghép các lát cắt [z, y, rộng, cao trên, cao dưới]
    const n = 14, P = [], I = [], Uv = []; lat.forEach(([z, y, w, a, b], j) => { for (let i = 0; i <= n; i++) { const g = i / n * 2 * Math.PI, c = Math.cos(g), d = Math.sin(g); P.push(Math.sign(c) * Math.pow(Math.abs(c), .8) * w, y + (d > 0 ? Math.pow(d, .9) * a : d * b), z); Uv.push(i / n * 2, j * .35); } });
    for (let j = 0; j < lat.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; I.push(a, b, d, a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I); g.computeVertexNormals(); G.them(loai, g, mauK, T(0, 0, 0), u);
  };
  khoi([[-1.2, 0, .95, .95, .95], [-.2, .15, 1.25, 1.05, 1.0], [.7, .3, 1.35, .95, .6], [1.5, .22, 1.02, .72, .32], [2.4, .12, .78, .48, .2], [3.2, .16, .72, .5, .2], [3.75, .1, .5, .34, .16], [3.9, .05, .05, .05, .05]], m);
  khoi([[.3, -.55, 1.0, .3, .5], [1.2, -.75, .82, .16, .42], [2.2, -.98, .6, .12, .34], [3.0, -1.12, .46, .14, .3], [3.35, -1.1, .05, .05, .05]], m);
  khoi([[1.0, -.5, .6, .1, .1], [2.0, -.72, .42, .09, .09], [2.9, -.84, .2, .06, .06], [3.1, -.84, .02, .02, .02]], '#7d2a30', 'tron');
  for (const x of [-1, 1]) {
    G.them('ngoc', new THREE.SphereGeometry(.27, 10, 8), '#ffb347', T(x * .98, .72, 1.35), u);
    G.them('vay', new THREE.ConeGeometry(.34, 1.5, 7), m, T(x * .95, 1.12, 1.0, -1.15, x * .35), u);
    G.them('sung', ong([V(x * .55, 1.0, .1), V(x * .95, 1.9, -.9), V(x * 1.35, 2.3, -2.3), V(x * 1.25, 3.2, -3.5)], .3, .05, 14, 7), '#b79bff', T(0, 0, 0), u);
    G.them('sung', ong([V(x * 1.05, 2.02, -1.3), V(x * 1.6, 2.7, -1.5), V(x * 1.9, 3.4, -1.9)], .18, .04, 8, 6), '#b79bff', T(0, 0, 0), u);
    G.them('tron', ong([V(x * .55, .25, 3.5), V(x * 1.5, .5, 4.3), V(x * 2.2, -.2, 3.4), V(x * 2.9, .2, 1.6), V(x * 3.2, -.4, .2)], .1, .02, 18, 5), '#3a3436', T(0, 0, 0), u);
    G.them('tron', new THREE.SphereGeometry(.2, 8, 6), '#1b1618', T(x * .3, .55, 3.55), u);
    for (let i = 0; i < 6; i++) { const z = 1.5 + i * .33; G.them('nga', new THREE.ConeGeometry(.075, i === 5 ? .62 : .36, 6), '#efe4cc', T(x * M(.86, .5, i / 5), -.16, z, Math.PI), u); G.them('nga', new THREE.ConeGeometry(.065, .3, 6), '#efe4cc', T(x * M(.7, .38, i / 5), M(-.6, -.92, i / 5), z), u); }
    for (let i = 0; i < 9; i++) { const g = -.5 + i * .34, l = 1.6 + (i % 3) * .5; G.them('vay', new THREE.ConeGeometry(.2, l, 5), '#4a434c', T(x * (1.15 + .1 * i % .2) * Math.cos(g * .7), Math.sin(g) * 1.0 + .1, -.7 - (i % 2) * .4, -1.75, 0, -x * .55), u); }
  }
  for (let i = 0; i < 6; i++) G.them('vay', new THREE.ConeGeometry(.16, .8 + i * .16, 5), '#4a434c', T(0, 1.15, .9 - i * .45, -.9), u);
}

/**
 * Dựng một con rồng theo đường cong đi từ đuôi tới đầu.
 * song: biên độ uốn trong shader (0 = nằm yên như xác rồng trên Thái Sơn).
 */
export function rong(diem, { r = 3.2, m = '#1d1a22', chan = true, tren = null, hat = 1, daiDau = 1 } = {}) {
  const G = new Gop(), c = new THREE.CatmullRomCurve3(diem), L = c.getLength(), DOAN = Math.min(150, Math.max(70, Math.round(L / r * 3.2))), CANH = 14, R = ngauNhien(hat);
  const bk = u => r * (u < .5 ? M(.1, 1.0, Math.pow(u / .5, .8)) : M(1.0, .74, muot(.6, .95, u)));
  const P = [], N = [], Uv = [], C = [], A = [], I = [], khung = []; let phap = null; const len = V(0, 1, 0), m1 = new THREE.Color(m), m2 = new THREE.Color('#5d5148'), cc = new THREE.Color();
  for (let i = 0; i <= DOAN; i++) {
    const u = i / DOAN, p = c.getPointAt(u), t = c.getTangentAt(u); let up = tren ? tren(p, u) : len; let n = up.clone().addScaledVector(t, -up.dot(t)); if (n.lengthSq() < .05) n = phap.clone(); n.normalize(); if (phap) n.lerp(phap, .5).addScaledVector(t, -n.dot(t)).normalize(); phap = n; const b = new THREE.Vector3().crossVectors(t, n); khung.push([p, t, n, b, bk(u)]);
    for (let j = 0; j <= CANH; j++) { const g = j / CANH * 2 * Math.PI, x = Math.sin(g), y = Math.cos(g), d = V(0, 0, 0).addScaledVector(b, x).addScaledVector(n, y * .98), q = p.clone().addScaledVector(d, bk(u)); P.push(q.x, q.y, q.z); N.push(d.x, d.y, d.z); Uv.push(j / CANH * 3, u * L / (r * 6.28) * 3 * .8); cc.copy(m1).lerp(m2, muot(-.45, -.85, y)); C.push(cc.r, cc.g, cc.b); A.push(u); }
  }
  for (let i = 0; i < DOAN; i++) for (let j = 0; j < CANH; j++) { const a = i * (CANH + 1) + j, b = a + 1, e = a + CANH + 1, f = e + 1; I.push(a, e, f, a, f, b); }
  const than = new THREE.BufferGeometry(); for (const [t, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', Uv, 2], ['color', C, 3], ['aU', A, 1]]) than.setAttribute(t, new THREE.Float32BufferAttribute(a, s)); than.setIndex(I); than.computeBoundingSphere();
  const tai = u => khung[Math.round(u * DOAN)], co = (u, x, y) => { const [p, t, n, b, q] = tai(u); return new THREE.Matrix4().makeBasis(b, n, t).setPosition(p.clone().addScaledVector(b, x * q).addScaledVector(n, y * q)); };
  const soVay = Math.round(L / r * .85); for (let i = 2; i < soVay; i++) { const u = i / soVay * .985, h = bk(u) * (.75 + .25 * Math.sin(i * 1.7)) * (u > .8 ? 1.3 : 1); const g = new THREE.ConeGeometry(h * .42, h * 1.25, 4); g.scale(.28, 1, 1); G.them('vay', g, '#37303d', co(u, 0, .94).multiply(mt(0, h * .42, -h * .28, 0, 1, -.55)), u); }
  if (chan) for (const [u, s] of [[.4, 1], [.42, -1], [.72, 1], [.74, -1]]) { // bốn chân, mỗi chân năm vuốt
    const q = tai(u)[4], B = co(u, s * .55, -.35), a = V(0, 0, 0), b = V(s * q * 1.5, -q * .5, -q * 1.1), d = V(s * q * 1.9, -q * 1.5, q * .5);
    G.them('vay', ong([a, V(s * q * .9, q * .15, -q * .6), b], q * .55, q * .34, 7, 8, q * 3), m, B, u); G.them('vay', ong([b, V(s * q * 1.85, -q * .95, -q * .45), d], q * .34, q * .2, 7, 7, q * 3), m, B, u);
    for (let i = 0; i < 5; i++) { const g = (i - 2) * .52 + (i === 4 ? 1.9 : 0), e = V(d.x + Math.sin(g) * q * .75, d.y - q * .05, d.z + Math.cos(g) * q * .75), f = V(d.x + Math.sin(g) * q * 1.12, d.y - q * .42, d.z + Math.cos(g) * q * 1.12); G.them('vay', ong([d, d.clone().lerp(e, .5).add(V(0, q * .16, 0)), e], q * .15, q * .1, 5, 5, q * 3), m, B, u); G.them('nga', ong([e, e.clone().lerp(f, .5).add(V(0, q * .06, 0)), f], q * .1, .01, 5, 5), '#d9ccb2', B, u); }
    for (let i = 0; i < 3; i++) G.them('vay', new THREE.ConeGeometry(q * .13, q * 1.1, 4), '#4a434c', B.clone().multiply(mt(b.x, b.y, b.z - q * .3 * i, 0, 1, -1.9 + i * .3, s * .3)), u);
  }
  for (let i = 0; i < 26; i++) { const u = .82 + R() * .15, g = (R() - .5) * 2.4; G.them('vay', new THREE.ConeGeometry(r * .11, r * (1.3 + R()), 4), '#4a434c', co(u, Math.sin(g) * .9, Math.cos(g) * .9).multiply(mt(0, 0, 0, 0, 1, -1.9, -Math.sin(g) * .8)), u); } // bờm
  for (let i = 0; i < 9; i++) { const g = i / 9 * 2 * Math.PI; G.them('vay', new THREE.ConeGeometry(r * .13, r * 2.2, 4), '#4a434c', co(.012, 0, 0).multiply(mt(Math.sin(g) * r * .3, Math.cos(g) * r * .3, -r * .8, 0, 1, -Math.PI / 2 + Math.cos(g) * .35, -Math.sin(g) * .35)), .012); } // chùm đuôi
  dauRong(G, co(.992, 0, 0), bk(1) * 1.12 * daiDau, .992, m);
  const hinh = { than }; for (const k in G.l) hinh[k] = G.hinh(k);
  return { hinh, duoi: c.getPointAt(.02), dau: c.getPointAt(1), khung };
}

/** Uốn thân theo thời gian trong shader; dùng cho rồng bay ngoài tinh không. */
export function themSong(vl, bien, khoa) {
  const cu = vl.onBeforeCompile, k0 = vl.customProgramCacheKey;
  vl.onBeforeCompile = sh => {
    if (cu) cu(sh); sh.uniforms.uThoiGian = U.uThoiGian; sh.uniforms.uBien = { value: bien };
    sh.vertexShader = 'attribute float aU; uniform float uThoiGian, uBien;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float a = uBien * (1. - aU * .55) * smoothstep(0., .25, aU + .12); float w = aU * 9. - uThoiGian * .9; transformed.x += sin(w) * a; transformed.y += cos(w * .8 + 1.3) * a * .7; }`);
  };
  vl.customProgramCacheKey = () => (k0 ? k0.call(vl) : '') + 'song' + khoa; return vl;
}

/** Quan tài đồng dài 20 m, rộng 8 m, cao 8,5 m. */
export function quanTai(k, m0) {
  const g = (x, y, z, ry = 0, s = 1) => m0.clone().multiply(mt(x, y, z, ry, s)), D = 'dong';
  k.them(D, hop(7.6, 1, 19.4, 5), '#b9a27c', g(0, 0, 0)); k.them(D, hop(7.2, 5.2, 19, 4), '#c9b48c', g(0, 1, 0)); k.them(D, hop(8, .7, 19.9, 5), '#d8bd84', g(0, 6, 0));
  const nap = new THREE.CylinderGeometry(4.1, 4.1, 20.2, 24, 1, false, -Math.PI / 2, Math.PI); nap.rotateX(-Math.PI / 2); nap.scale(1, .46, 1); const u = nap.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 3, u.getY(i) * 5);
  k.them(D, nap, '#c9b48c', g(0, 6.7, 0));
  for (const z of [-9.2, -4.6, 0, 4.6, 9.2]) k.them(D, hop(7.7, 5.2, .7, 4), '#e2c88e', g(0, 1, z));
  for (const s of [-1, 1]) for (const z of [-6.9, -2.3, 2.3, 6.9]) { const t = new THREE.TorusGeometry(.75, .16, 8, 18); t.rotateY(Math.PI / 2); k.them('sat', t, '#6a5238', g(s * 3.85, 3.4, z)); k.them(D, new THREE.SphereGeometry(.42, 10, 8), '#e2c88e', g(s * 3.7, 4.2, z)); }
}

/** Dây xích sắt đen, mắt xích xoay so le. */
export function xich(diem, r, vl) {
  const c = new THREE.CatmullRomCurve3(diem), L = c.getLength(), n = Math.min(420, Math.ceil(L / (r * 3.1))), g = new THREE.TorusGeometry(r, r * .3, 6, 12); g.scale(1, 1.55, 1);
  const m = new THREE.InstancedMesh(g, vl, n), t = V(0, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), y = V(0, 1, 0), mm = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const u = (i + .5) / n; t.copy(c.getTangentAt(u)); q.setFromUnitVectors(y, t); q2.setFromAxisAngle(y, i % 2 ? Math.PI / 2 : 0); q.multiply(q2); mm.compose(c.getPointAt(u), q, V(1, 1, 1)); m.setMatrixAt(i, mm); }
  m.castShadow = true; m.frustumCulled = false; return m;
}

export function vatLieuRong(b, gan) { // bổ sung sừng tím trong suốt và ngà
  const S = THREE.MeshStandardMaterial, f = b.vay.fog, w = v => (f && gan ? gan(v, null, 'sung') : v);
  return { than: b.vay, vay: b.vay, tron: b.tron, ngoc: b.sang, nga: b.tron, sung: w(new THREE.MeshPhysicalMaterial({ vertexColors: true, fog: f, roughness: .12, metalness: .1, transparent: true, opacity: .82, emissive: '#7a4dff', emissiveIntensity: .55, clearcoat: 1 })) };
}
