/* ===== Xưởng dựng công trình: mái cong, điện, tháp, tường thành ===== */
const DV = () => new M4();
class Xuong {
  constructor() { this.l = {}; this.st = [DV()]; }
  get m() { return this.st[this.st.length - 1]; }
  o(x, y, z, ry = 0, s = 1, f) { const m = DV().compose(v3(x, y, z), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry), typeof s === 'number' ? v3(s, s, s) : v3(...s)); this.st.push(this.m.clone().multiply(m)); f(this); this.st.pop(); return this; }
  add(k, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed(); for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n);
    g.applyMatrix4(DV().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)).applyMatrix4(this.m); (this.l[k] ||= []).push(g); return this;
  }
  /* hộp có uv theo mét, t = cỡ ô vân */
  hop(k, w, h, d, x = 0, y = 0, z = 0, t = 6, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) u.setXY(f * 4 + i, u.getX(f * 4 + i) * S[f][0] / t, u.getY(f * 4 + i) * S[f][1] / t); return this.add(k, g, x, y + h / 2, z, 0, ry);
  }
  tru(k, r1, r2, h, x = 0, y = 0, z = 0, n = 10, t = 1) { const g = new THREE.CylinderGeometry(r1, r2, h, n, 1); if (t !== 1) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * t, u.getY(i) * t * h / (TAU * r2)); } return this.add(k, g, x, y + h / 2, z); }
  cau(k, r, x, y, z, n = 12) { return this.add(k, new THREE.SphereGeometry(r, n, n * .7 | 0), x, y, z); }
  /* mái bốn mặt cong, đao vút. W,D nửa bề rộng; R nửa bờ nóc */
  mai(W, D, H, y, o = {}) {
    const R = o.R ?? Math.max(W - D * .82, 0), up = o.up ?? H * .26, ns = o.ns || 12, nt = o.nt || 7, k = o.k || 'ngoi', P = [], N = [], Uv = [];
    const pt = (sd, s, t) => { // sd 0..3, s -1..1, t 0 nóc..1 diềm
      const fr = sd % 2 === 0, a = fr ? lerp(R, W, t) * s : lerp(0, D, t) * s, b = fr ? lerp(0, D, t) : lerp(R, W, t), c = Math.pow(Math.abs(s), 5) * t * t * t, yy = H * Math.pow(1 - t, 1.55) + up * c, e = 1 + .05 * c;
      return fr ? [a * e * (sd ? -1 : 1), yy, b * e * (sd ? -1 : 1), a, t] : [b * e * (sd === 1 ? 1 : -1), yy, -a * e * (sd === 1 ? 1 : -1), a, t];
    };
    const sl = Math.hypot(D, H);
    for (let sd = 0; sd < 4; sd++) for (let i = 0; i < ns; i++) for (let j = 0; j < nt; j++) {
      const f = q => Math.sign(q) * Math.pow(Math.abs(q), .75), s0 = f(i / ns * 2 - 1), s1 = f((i + 1) / ns * 2 - 1), a = pt(sd, s0, j / nt), b = pt(sd, s1, j / nt), c = pt(sd, s1, (j + 1) / nt), d = pt(sd, s0, (j + 1) / nt);
      for (const q of [a, d, c, a, c, b]) { P.push(q[0], q[1], q[2]); Uv.push(q[3] / 4, q[4] * sl / 4); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.computeVertexNormals(); this.add(k, g, 0, y, 0);
    if (o.nhe) return this;
    const z = o.go || Math.max(W, D) * .022 + .12; // bờ nóc, bờ guột
    if (R > 0) { this.hop('vang', R * 2 + z * 2, z * 2.2, z * 1.6, 0, y + H - z * .4, 0); for (const s of [-1, 1]) { this.add('vang', new THREE.ConeGeometry(z * 1.5, z * 6, 5), s * (R + z), y + H + z * 3, 0, 0, 0, s * .35); } }
    else { this.tru('vang', z * .5, z * 1.6, z * 6, 0, y + H - z, 0, 8); this.cau('vang', z * 1.5, 0, y + H + z * 6, 0, 8); }
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let j = 0; j < 6; j++) {
      const t0 = j / 6, t1 = (j + 1) / 6, q = t => { const p = pt(0, 1, t); return v3(p[0] * sx, p[1] + z * .3, p[2] * sz); }, a = q(t0), b = q(t1), L = a.distanceTo(b), g2 = new THREE.BoxGeometry(z, z * 1.3, L * 1.04), m = DV().lookAt(a, b, v3(0, 1, 0)); g2.applyMatrix4(m); this.add('vang', g2, (a.x + b.x) / 2, y + (a.y + b.y) / 2, (a.z + b.z) / 2);
    }
    return this;
  }
  /* điện: bệ đá nhiều cấp, cột, vách cửa hoa, đấu củng, 1–3 tầng mái */
  dien(w, d, h, o = {}) {
    const tang = o.tang || 2, be = o.be ?? h * .35, cap = o.cap || 3; let y = 0;
    for (let i = 0; i < cap; i++) { const e = (cap - i) * h * .16 + h * .2; this.hop(o.kBe || 'da', w + e * 2, be / cap, d + e * 2, 0, y, 0, 8); y += be / cap; this.hop(o.kBe || 'da', w + e * 2 + .5, .28, d + e * 2 + .5, 0, y - .28, 0, 8); }
    if (be > .8) { const n = Math.max(4, be / .4 | 0); for (let i = 0; i < n; i++) this.hop(o.kBe || 'da', w * .26, be * (1 - i / n), .75, 0, 0, d / 2 + h * .2 + (cap) * h * .16 + i * .7, 8); }
    let W = w, D = d, Hh = h;
    for (let t = 0; t < tang; t++) {
      const hv = t ? Hh * .5 : Hh; this.hop(o.kVach || 'vach', W * .86, hv, D * .8, 0, y, 0, hv * 1.05);
      const n = Math.max(4, Math.round(W / (h * .55))), r = h * .05; if (!t || W > h) for (let i = 0; i <= n; i++) for (const s of [-1, 1]) this.tru(o.kCot || 'cot', r, r * 1.08, hv, -W / 2 + W * i / n, y, s * D / 2, 8);
      if (!t) for (let i = 1; i < 3; i++) for (const s of [-1, 1]) this.tru(o.kCot || 'cot', r, r * 1.08, hv, s * W / 2, y, -D / 2 + D * i / 3, 8);
      y += hv; this.hop(o.kDau || 'dau', W * 1.03, h * .14, D * 1.05, 0, y - h * .02, 0, h * .3); y += h * .12;
      const cuoi = t === tang - 1, oh = h * .36, mh = cuoi ? D * .42 + h * .22 : h * .42;
      this.mai(W / 2 + oh, D / 2 + oh, mh, y, cuoi ? { k: o.kMai } : { k: o.kMai, R: W / 2 - D * .16, go: h * .035 }); y += cuoi ? mh : h * .27; W *= .8; D *= .74;
    }
    return this;
  }
  /* tháp nhiều tầng, n cạnh */
  thap(r, tang, ht, o = {}) {
    const n = o.n || 8, thu = o.thu ?? .5; let y = 0; this.tru(o.kBe || 'da', r * 1.5, r * 1.65, ht * .5, 0, 0, 0, n, .1); y = ht * .5;
    for (let i = 0; i < tang; i++) {
      const q = r * lerp(1, thu, i / tang), hh = ht * lerp(1, .72, i / tang), g = new THREE.CylinderGeometry(q * .84, q * .88, hh * .74, n, 1), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setX(j, u.getX(j) * n / 2);
      this.add(o.kVach || 'vach', g, 0, y + hh * .37, 0); this.tru(o.kDau || 'dau', q * .98, q * .92, hh * .1, 0, y + hh * .68, 0, n);
      const M = [], seg = 4; for (let j = 0; j <= seg; j++) { const t = j / seg; M.push(new V2(lerp(q * .72, q * 1.3, t), hh * .34 * Math.pow(1 - t, 1.7))); }
      const lg = new THREE.LatheGeometry(M, n * 4), p = lg.attributes.position, uu = lg.attributes.uv;
      for (let j = 0; j < p.count; j++) { const X = p.getX(j), Z = p.getZ(j), a = Math.atan2(Z, X), s = TAU / n, b = ((a + Math.PI * 4) % s) / s * 2 - 1, k = Math.cos(Math.PI / n) / Math.cos(b * Math.PI / n), t = uu.getY(j), e = Math.pow(Math.abs(b), 4) * t * t; p.setX(j, X * k); p.setZ(j, Z * k); p.setY(j, p.getY(j) + e * hh * .16); uu.setX(j, uu.getX(j) * n * q / 6); uu.setY(j, t * q * .16); }
      lg.computeVertexNormals(); this.add(o.kMai || 'ngoi', lg, 0, y + hh * .74, 0); y += hh;
    }
    this.tru('vang', .02, r * thu * .5, ht * 1.7, 0, y - ht * .1, 0, 8); for (let i = 0; i < 4; i++) this.tru('vang', r * thu * (.42 - i * .08), r * thu * (.42 - i * .08), ht * .07, 0, y + ht * (.25 + i * .2), 0, 12); this.caoThap = y; return this;
  }
  /* tường thành có răng cưa */
  tuong(L, h, d, o = {}) {
    this.hop(o.k || 'da', L, h, d, 0, 0, 0, o.t || 10); this.hop(o.k || 'da', L, h * .06, d * 1.16, 0, h * .92, 0, 10);
    if (!o.tron) { const n = Math.min(60, L / (h * .16) | 0); for (let i = 0; i < n; i += 1) if (i % 2 === 0) for (const s of [-1, 1]) this.hop(o.k || 'da', L / n, h * .1, d * .12, -L / 2 + (i + .5) * L / n, h * .98, s * d * .52, 10); } return this;
  }
  /* cổng thành có vòm và lầu */
  cong(w, h, d, o = {}) {
    const b = w * .32, k = o.k || 'da'; for (const s of [-1, 1]) this.hop(k, (w - b) / 2, h, d, s * (w + b) / 4, 0, 0, 10); this.hop(k, b, h * .32, d, 0, h * .68, 0, 10); this.hop('toi', b, h * .7, d * .12, 0, 0, 0);
    const a = new THREE.TorusGeometry(b / 2, h * .035, 6, 16, Math.PI); this.add('vang', a, 0, h * .46, d / 2 + .1); this.hop(k, w * 1.03, h * .06, d * 1.14, 0, h * .97, 0, 10);
    if (!o.tron) this.o(0, h, 0, 0, 1, x => x.dien(w * .7, d * .62, h * .3, { tang: 2, be: h * .05, cap: 1 })); return this;
  }
  /* bài phường */
  baiPhuong(w, h, o = {}) {
    const x = [-w / 2, -w * .19, w * .19, w / 2]; x.forEach((a, i) => { const H = i % 3 ? h : h * .74; this.tru(o.kCot || 'cot', h * .035, h * .04, H, a, 0, 0, 10); this.hop('da', h * .13, h * .12, h * .2, a, 0, 0); });
    for (const [a, W, y] of [[0, w * .38, h * .82], [-w * .345, w * .31, h * .58], [w * .345, w * .31, h * .58]]) { this.hop('dau', W, h * .1, h * .06, a, y, 0, h * .2); this.o(a, y + h * .1, 0, 0, 1, q => q.mai(W * .62, h * .13, h * .11, 0, { ns: 8, nt: 4 })); } return this;
  }
  nha(w, d, h) { this.hop('vach', w, h, d, 0, 0, 0, h * 1.2); this.mai(w * .64, d * .68, d * .42, h, { ns: 6, nt: 4, nhe: 1 }); this.hop('vang', w * .5, h * .07, h * .07, 0, h + d * .41, 0); return this; }
  /* tượng người áo dài */
  tuongNguoi(h, k = 'ngoc') {
    const p = [[0, .0], [.2, .0], [.19, .05], [.15, .2], [.115, .38], [.085, .52], [.075, .58], [.1, .68], [.115, .75], [.1, .8], [.04, .825], [.032, .85], [.05, .875], [.058, .91], [.05, .95], [.02, .975], [0, .98]].map(a => new V2(a[0] * h, a[1] * h));
    const g = new THREE.LatheGeometry(p, 48), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i) / h, Z = q.getZ(i), a = Math.atan2(Z, X), f = Y < .56 ? 1 + .09 * Math.sin(a * 11 + Y * 9) * (1 - Y / .6) : 1; q.setX(i, X * f); q.setZ(i, Z * f * (Y > .6 && Y < .84 ? .62 : .85) + (Y < .3 ? -(.3 - Y) * h * .12 : 0)); } g.computeVertexNormals(); this.add(k, g);
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([v3(s * .1, .77, 0), v3(s * .16, .64, .03), v3(s * .11, .56, .1), v3(s * .02, .6, .13)].map(a => a.multiplyScalar(h))); this.add(k, new THREE.TubeGeometry(c, 14, h * .024, 8)); const sv = new THREE.ConeGeometry(h * .055, h * .26, 10, 1, true); this.add(k, sv, s * .13 * h, .5 * h, .08 * h, -.12); }
    this.cau(k, h * .03, 0, h * .99, -h * .01); for (let i = -3; i <= 3; i++) this.add('vang', new THREE.ConeGeometry(h * .008, h * (.075 - Math.abs(i) * .012), 5), i * .015 * h, h * .985, h * .035, .1, 0, -i * .16); this.hop('vang', h * .2, h * .02, h * .15, 0, h * .555, 0); return this;
  }
  /* gộp thành mesh theo vật liệu; ma trận mt → bản sao hàng loạt */
  ra(vl, o = {}) {
    const G = new THREE.Group(); for (const k in this.l) { const g = mergeGeometries(this.l[k]), m = vl[k] || vl.da; let q; if (o.mt) { q = new THREE.InstancedMesh(g, m, o.mt.length); o.mt.forEach((a, i) => q.setMatrixAt(i, a)); if (o.mau && (k === 'ngoi' || k === 'vach')) o.mau.forEach((c, i) => q.setColorAt(i, c)); q.computeBoundingSphere(); } else q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = o.bong !== false && k !== 'sang'; G.add(q); } this.l = {}; return G;
  }
}
/* bộ vật liệu công trình cho một cảnh */
function boVL(o = {}, f = std) {
  const S = THREE.DoubleSide; return {
    ngoi: f({ map: T.ngoi, bumpMap: T.ngoi, bumpScale: 3, color: o.ngoi || '#d99a3a', roughness: .42, metalness: .18, side: S }),
    ngoi2: f({ map: T.ngoi, bumpMap: T.ngoi, bumpScale: 3, color: o.ngoi2 || '#3f6f62', roughness: .45, metalness: .12, side: S }),
    da: f({ map: T.da, bumpMap: T.da, bumpScale: 2, color: o.da || '#d8cbb6', roughness: .86 }), cot: f({ color: o.cot || '#8e2a18', roughness: .5 }),
    vach: f({ map: T.vach, color: o.vach || '#fff', roughness: .75, emissiveMap: T.vachSang, emissive: col(o.den || '#ff9a3c'), emissiveIntensity: o.denI ?? .55 }), dau: f({ map: T.dauCung, color: o.dau || '#fff', roughness: .7 }),
    vang: f({ color: o.vang || '#e2ab48', roughness: .3, metalness: .85 }), toi: f({ color: '#120b08', roughness: 1 }), ngoc: f({ color: o.ngoc || '#efe6d4', roughness: .34, metalness: .05, emissive: col(o.ngocSang || '#000') }),
    sang: new THREE.MeshBasicMaterial({ color: col(o.sang || '#ffcf80').multiplyScalar(o.sangI || 2.4), toneMapped: true }), den: f({ map: T.da, bumpMap: T.da, bumpScale: 2, color: o.den2 || '#3a3431', roughness: .72, metalness: .15 }), go: f({ map: T.voCay, color: o.go || '#8a6a4c' }),
  };
}
/* ===== Cây ===== */
function cayGeo(loai, r) {
  const than = [], la = [];
  const nh = (a, b, r1, r2, n = 6) => { const L = a.distanceTo(b), g = new THREE.CylinderGeometry(r2, r1, L, n, 1); g.applyMatrix4(DV().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize())).setPosition(a.clone().add(b).multiplyScalar(.5))); than.push(g.toNonIndexed()); };
  const tam = (p, s, tam0, ng = .5) => { const g = new THREE.PlaneGeometry(s, s), n = g.attributes.normal; g.applyMatrix4(DV().makeRotationFromEuler(new THREE.Euler((r() - .5) * 2 * ng, r() * TAU, (r() - .5) * ng))); g.translate(p.x, p.y, p.z); const q = g.attributes.position, w = v3(); for (let i = 0; i < 4; i++) { w.set(q.getX(i), q.getY(i), q.getZ(i)).sub(tam0).normalize(); w.y += .35; w.normalize(); n.setXYZ(i, w.x, w.y, w.z); } la.push(g.toNonIndexed()); };
  if (loai === 'thong') { nh(v3(), v3(0, 11, 0), .32, .05); for (let i = 0; i < 12; i++) { const y = 2 + i * .8, w = (1 - i / 12.6) * 3.7 + .3; for (let k = 0; k < 5; k++) { const g = new THREE.PlaneGeometry(w * .95, w); g.rotateX(-1.05 - r() * .3); g.translate(0, y - w * .1, w * .46); g.rotateY(k * TAU / 5 + i * .7 + r() * .4); const q = g.attributes.position, n = g.attributes.normal; for (let j = 0; j < 4; j++) { const e = v3(q.getX(j), 1.6, q.getZ(j)).normalize(); n.setXYZ(j, e.x, e.y, e.z); } la.push(g.toNonIndexed()); } } }
  else if (loai === 'truc') { for (let b = 0; b < 5; b++) { const x = (r() - .5) * 2.4, z = (r() - .5) * 2.4, H = 9 + r() * 5, dx = (r() - .5) * 2, dz = (r() - .5) * 2; let p = v3(x, 0, z); for (let i = 1; i <= 4; i++) { const t = i / 4, q = v3(x + dx * t * t, H * t, z + dz * t * t); nh(p, q, .11, .1, 5); p = q; } for (let i = 0; i < 7; i++) { const t = .42 + r() * .6; tam(v3(x + dx * t * t + (r() - .5) * 1.6, H * t, z + dz * t * t + (r() - .5) * 1.6), 2.3 + r(), v3(x, H * .6, z), .9); } } }
  else { // tán rộng
    const H = 4.4, d = v3((r() - .5) * 1.2, H, (r() - .5) * 1.2); nh(v3(0, -.4, 0), d.clone().multiplyScalar(.55), .5, .36, 7); nh(d.clone().multiplyScalar(.55), d, .36, .27, 7); const N = 6; for (let i = 0; i < N; i++) { const a = i / N * TAU + r(), e = d.clone().add(v3(Math.cos(a) * 2.7, 1 + r() * 2.2, Math.sin(a) * 2.7)); nh(d, e, .19, .07, 5); for (let k = 0; k < 8; k++) tam(e.clone().add(v3((r() - .5) * 3, (r() - .35) * 2.1, (r() - .5) * 3)), 1.9 + r() * 1.2, v3(0, H + .6, 0), 1.1); } for (let k = 0; k < 9; k++) tam(v3((r() - .5) * 3.4, H + 1.9 + r() * 2.2, (r() - .5) * 3.4), 2.4, v3(0, H + .6, 0), .8);
  }
  return [mergeGeometries(than), mergeGeometries(la)];
}
const GIO = `{float gk=max(position.y,0.);vec3 gp=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
#ifdef USE_INSTANCING
gp=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
#endif
transformed.x+=sin(uTime*1.3+gp.x*.13+gp.z*.09+position.y*.4)*gk*.012;transformed.z+=cos(uTime*1.05+gp.z*.12+position.x*.6)*gk*.01;}`;
/* đảo nổi / khối đá: lưới khép kín */
function daoGeo(R, sau, seed, o = {}) {
  const nr = o.nr || 26, na = o.na || 72, P = [], I = [], f = o.H || (() => 0), bien = a => 1 + .2 * nz(Math.cos(a) * 1.5 + seed, Math.sin(a) * 1.5 + 4) + .09 * nz(Math.cos(a) * 5 + seed, Math.sin(a) * 5);
  const day = o.day || (q => Math.pow(Math.max(0, 1 - q * q), .8));
  for (let k = 0; k < 2; k++) for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) { const q = i / nr, a = j / na * TAU, rr = R * bien(a) * q, x = Math.cos(a) * rr, z = Math.sin(a) * rr; let y; if (!k) y = f(x, z, q) * (1 - ss(.86, 1, q)) - ss(.9, 1, q) * sau * .03; else y = -sau * .03 - sau * day(q) * (.62 + .7 * ridge(x / R * 2.6 + seed, z / R * 2.6, 4)); const w = k && i < nr ? 1 + .12 * nz(y / sau * 6, a * 2) : 1; P.push(x * w, y, z * w); }
  const id = (k, i, j) => k * (nr + 1) * na + i * na + j % na; for (let k = 0; k < 2; k++) for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = id(k, i, j), b = id(k, i + 1, j), c = id(k, i + 1, j + 1), d = id(k, i, j + 1); k ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function daGeo(seed, det = 3, k = .5) { let g = new THREE.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, a = v3(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); const n = nz(a.x * 1.3 + seed, a.y * 1.3 + a.z) * k + ridge(a.x * 2 + seed, a.z * 2 + a.y * 2, 3) * k * .5; a.multiplyScalar(.8 + n); p.setXYZ(i, a.x, a.y, a.z); } g.computeVertexNormals(); return g; }
/* Thế Giới Thụ: thân đá, cành toả, trả về điểm đầu cành */
function theGioiThu(H, seed, o = {}) {
  const r = rng(seed), g = [], dau = []; const ong = (c, r1, r2, n, s) => { const t = new THREE.TubeGeometry(c, n, 1, s), p = t.attributes.position, uv = t.attributes.uv, m = v3(); for (let i = 0; i < p.count; i++) { const k = uv.getX(i); c.getPointAt(clamp(k, 0, 1), m); const w = lerp(r1, r2, Math.pow(k, .7)) * (1 + .22 * nz(k * 9 + seed, uv.getY(i) * 8)); p.setXYZ(i, m.x + (p.getX(i) - m.x) * w, m.y + (p.getY(i) - m.y) * w, m.z + (p.getZ(i) - m.z) * w); } t.computeVertexNormals(); g.push(t.toNonIndexed()); };
  ong(new THREE.CatmullRomCurve3([v3(0, -H * .06, 0), v3(H * .02, H * .2, 0), v3(-H * .02, H * .42, H * .02), v3(0, H * .62, 0)]), H * .085, H * .045, 20, 14);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r(); ong(new THREE.CatmullRomCurve3([v3(0, H * .07, 0), v3(Math.cos(a) * H * .09, H * .02, Math.sin(a) * H * .09), v3(Math.cos(a) * H * .26, -H * .06, Math.sin(a) * H * .26)]), H * .035, H * .004, 10, 7); }
  const nN = o.n || 13; for (let i = 0; i < nN; i++) { const a = i * 2.399 + r() * .5, y0 = H * lerp(.36, .6, i / nN), L = H * lerp(.5, .3, i / nN) * (.85 + r() * .3), up = H * lerp(.1, .34, i / nN), e = v3(Math.cos(a) * L, y0 + up, Math.sin(a) * L); const c = new THREE.CatmullRomCurve3([v3(0, y0, 0), v3(Math.cos(a) * L * .4, y0 + up * .35, Math.sin(a) * L * .4), v3(Math.cos(a + .2) * L * .75, y0 + up * .8, Math.sin(a + .2) * L * .75), e]); ong(c, H * .03, H * .005, 12, 7); dau.push(e); for (let k = 0; k < 4; k++) { const s = c.getPointAt(.4 + k * .16), b = a + (k % 2 ? 1 : -1) * (.6 + r() * .5), l2 = L * .38 * (1.1 - k * .15), f = s.clone().add(v3(Math.cos(b) * l2, H * .06 + r() * H * .05, Math.sin(b) * l2)); ong(new THREE.CatmullRomCurve3([s, s.clone().lerp(f, .5).add(v3(0, H * .012, 0)), f]), H * .009, H * .002, 6, 5); dau.push(f); } }
  dau.push(v3(0, H * .78, 0)); return { geo: mergeGeometries(g), dau };
}
