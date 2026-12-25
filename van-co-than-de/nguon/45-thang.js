/* ===== Thang cảnh giới: 15 đảo nổi xếp xoắn ốc, bậc càng cao đảo càng lớn ===== */
class Thang extends VuTru {
  static goc() { const k = innerWidth / innerHeight; return k < .8 ? { t: v3(0, 192, 0), y: .35, p: .1, d: 800 } : { t: v3(0, 144, 0), y: .35, p: .13, d: 570 }; }
  toanCanh() { this.bac = -1; this.bay = { t: 0, a: { ...this.dk, t: this.dk.t.clone() }, b: Thang.goc() }; }
  async dung(bao, nen) {
    const S = this.s; this.cong = { visible: false }; S.background = nen.background; S.environment = nen.environment; S.environmentIntensity = 1.1; this.bac = -1; this.phoi = 1.15; this.no = .5; this.nguong = .85;
    const nang = new THREE.DirectionalLight('#ffe0b8', 3.3); nang.position.set(.5, .75, .8); S.add(nang, new THREE.HemisphereLight('#ffe2c0', '#7a5048', 1.5)); const ven = new THREE.DirectionalLight('#a58be8', 1); ven.position.set(-.6, .1, -.8); S.add(ven);
    const vl = boVL({ denI: 1.3, da: '#cdb998' }, thuong), vlX = { ...boVL({ denI: 1.3, da: '#d8c8a8', ngoi: '#3f7f70' }, thuong) }, vlT = { ...boVL({ denI: 1.1, da: '#c8b490', ngoi: '#d89830', vach: '#e0cba8' }, thuong) };
    /* vị trí đảo */
    /* màn dọc thì kéo cao, màn ngang thì trải rộng cho đảo khỏi che nhau */
    const doc = innerWidth / innerHeight < .8, kR = doc ? .93 : 1.45, kY = doc ? 1.45 : 1; let y = 0; this.d = CG.map((c, i) => { const r = 11 + i * 1.45, R = (80 + i * 3.9) * kR, a = i * Math.PI / 2; if (i) y += (9 + i * 1.5) * kY; return { i, r, a, p: v3(Math.sin(a) * R, y, Math.cos(a) * R) }; });
    const mau = [['#6f7d38', '#94863f', '#8a725a'], ['#7a8840', '#a89a4a', '#8f7a62'], ['#8a7a3c', '#a8863f', '#85684e'], ['#9a8a44', '#c0a04e', '#8a705a'], ['#4f8a78', '#7aa88a', '#75807a'], ['#7f9a5a', '#a8b06a', '#8c8478'], ['#8aa070', '#b8b880', '#90897e'], ['#a07a4a', '#c89a58', '#83685a'], ['#c09a50', '#e0b868', '#9a7a5a'], ['#c8a868', '#e8cc88', '#a88a6a'], ['#8a7ab0', '#b8a0d0', '#7a6a90'], ['#5f8a5a', '#9ab060', '#6f6250'], ['#d0a860', '#f0d090', '#a88460'], ['#b0705a', '#e0a070', '#7a5048'], ['#b8944c', '#d8b468', '#94703f']];
    const den = [], than = [], la = [], laM = [], R0 = rng(31);
    for (const d of this.d) {
      const { i, r, p } = d, m = mau[i], H = (x, z, q) => 1.1 * fbm(x * .16 + i * 7, z * .16, 4) * ss(.45, .8, Math.hypot(x, z) / r) + .4;
      const dao = new THREE.Mesh(daoGeo(r, r * 1.25, 40 + i * 3, { H, nr: 26, na: 80 }), matDat({ co: m[0], co2: m[1], da: m[2], da2: '#40322c', yCat: -999, via: 1.2, ts: 3 })); dao.position.copy(p); S.add(dao);
      const X = new Xuong(), s = r / 24; X.o(p.x, p.y + .3, p.z, d.a, 1, q => this.congTrinh(i, r, s, q)); S.add(X.ra(i < 5 ? vl : i < 9 ? vlX : vlT));
      const n = CG[i].nho.length; for (let k = 0; k < n; k++) { const a = d.a + (n > 1 ? lerp(-1.15, 1.15, k / (n - 1)) : 0), x = p.x + Math.sin(a) * r * .74, z = p.z + Math.cos(a) * r * .74; den.push([x, p.y + .8, z, .7 + i * .035]); }
      if (i < 9 || i === 11) for (let k = 0; k < 9 + i; k++) { const a = d.a + 1.5 + R0() * 3.3, q = r * (.5 + R0() * .28), t = DV().compose(v3(p.x + Math.sin(a) * q, p.y + .5, p.z + Math.cos(a) * q), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), R0() * 6), v3().setScalar(.42 + R0() * .3)); than.push(t); laM.push(col(['#8a9a44', '#c89a40', '#a8a850', '#d9843f'][R0() * 4 | 0])); }
      d.moc = d.p.clone(); d.moc.y += [9, 10, 15, 14, 17, 16, 21, 24, 32, 24, 30, 46, 40, 34, 44][i]; if (i % 3 === 2) await bao(.1 + .6 * i / 15);
    }
    const dan = (g, m, ds, mm) => { const q = new THREE.InstancedMesh(g, m, ds.length); ds.forEach((a, i) => q.setMatrixAt(i, a)); mm && mm.forEach((c, i) => q.setColorAt(i, c)); q.frustumCulled = false; S.add(q); return q; };
    const [gt, gl] = cayGeo('rong', rng(5)); dan(gt, thuong({ map: T.voCay, color: '#a08468' }), than); dan(gl, thuong({ map: T.la, alphaTest: .42, side: THREE.DoubleSide }), than, laM);
    /* mỗi trụ đèn là một bậc nhỏ */
    const mt = (x, y, z, sx, sy = sx, ry = 0) => DV().compose(v3(x, y, z), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry), v3(sx, sy, sx));
    dan(new THREE.CylinderGeometry(.3, .5, 2.6, 8), vl.da, den.map(a => mt(a[0], a[1] + .9, a[2], a[3]))); dan(new THREE.SphereGeometry(.72, 14, 10), vlT.sang, den.map(a => mt(a[0], a[1] + 2.9 * a[3], a[2], a[3])));
    /* bậc đá nối các đảo */
    const bac = [], hat = []; for (let i = 0; i < 14; i++) { const A = this.d[i], B = this.d[i + 1], h = B.p.clone().sub(A.p).setY(0).normalize(), a = A.p.clone().addScaledVector(h, A.r * .86), b = B.p.clone().addScaledVector(h, -B.r * .92), g = a.clone().add(b).multiplyScalar(.5); const ra = g.clone().setY(0).normalize(); g.addScaledVector(ra, 9); g.y -= 3; const c = new THREE.QuadraticBezierCurve3(a, g, b), n = Math.round(c.getLength() / 1.9); for (let k = 0; k <= n; k++) { const q = c.getPoint(k / n), t = c.getTangent(k / n); bac.push(mt(q.x, q.y, q.z, 1, 1, Math.atan2(t.x, t.z))); if (k % 4 === 0) hat.push([q.x, q.y + 2, q.z, 5 + i * .3, i < 5 ? '#ffcf70' : i < 9 ? '#ffe0a8' : '#ffb050', .16]); } }
    dan(new THREE.BoxGeometry(4.6, .5, 1.5), vlT.da, bac); S.add(mayBui(hat, { xoay: 0, thuTu: 6 }));
    /* trục sáng và mây */
    { const t = []; for (let k = 0; k < 44; k++) t.push([(R0() - .5) * 8, -30 + k * 8.4 * kY, (R0() - .5) * 8, 34 + R0() * 26, ['#ffb860', '#ffd890', '#e89048'][k % 3], .1]); S.add(mayBui(t, { xoay: .03, thuTu: 4 })); }
    const may = []; for (let i = 0; i < 46; i++) { const a = R0() * TAU, q = 20 + R0() * 150; may.push([Math.sin(a) * q, -34 + R0() * 22, Math.cos(a) * q, 70 + R0() * 60, ['#a8745a', '#7a5a78', '#c89468'][i % 3], .16]); } for (const d of this.d) if (d.i > 4) for (let k = 0; k < 5; k++) { const a = R0() * TAU; may.push([d.p.x + Math.sin(a) * d.r * 1.05, d.p.y - 4 - R0() * 6, d.p.z + Math.cos(a) * d.r * 1.05, d.r * 1.3, ['#d8b090', '#a890c0'][k % 2], .13]); } S.add(mayBui(may, { xoay: .006, thuTu: 5 }));
    this.dinh(vlT); await bao(.95);
  }
  /* công trình từng bậc: nhà tranh lên dần tới thần điện */
  congTrinh(i, r, s, q) {
    if (i === 0) { q.nha(6, 4.4, 2.8); q.o(-6, 0, 2, .5, .7, z => z.nha(6, 4.4, 2.8)); }
    else if (i === 1) { q.nha(7, 5, 3.4); for (const k of [-1, 1]) q.o(k * 7, 0, 1.5, -k * .4, .8, z => z.nha(6, 4.4, 3)); q.o(0, 0, 8, 0, 1, z => z.baiPhuong(6, 4)); }
    else if (i === 2) { q.o(0, 0, -2, 0, 1, z => z.thap(3, 5, 2.4)); for (const k of [-1, 1]) q.o(k * 7, 0, 1, -k * .3, .8, z => z.nha(7, 5, 3.4)); }
    else if (i === 3) { q.o(0, 0, -2, 0, 1, z => z.dien(11, 7, 4, { tang: 2 })); }
    else if (i === 4) { q.tru('da', 8.5, 9, 1, 0, 0, 0, 40); q.o(0, 1, 0, 0, 1, z => z.thap(2.6, 5, 2.2)); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; q.tru('vang', .3, .36, 3.4, Math.sin(a) * 8, 1, Math.cos(a) * 8, 8); q.cau('sang', .5, Math.sin(a) * 8, 4.8, Math.cos(a) * 8, 10); } }
    else if (i === 5) { q.o(0, 0, -2, 0, 1, z => z.dien(13, 8, 4.4, { tang: 2 })); for (const k of [-1, 1]) q.o(k * 11, 0, -2, 0, 1, z => z.thap(1.9, 5, 2)); }
    else if (i === 6) { q.o(0, 0, -4, 0, 1, z => z.dien(15, 9, 5, { tang: 3 })); for (const k of [-1, 1]) q.o(k * 10, 0, 5, 0, 1, z => z.tuongNguoi(8, 'ngoc')); }
    else if (i === 7) { q.o(0, 0, -5, 0, 1, z => z.dien(17, 10, 5.6, { tang: 3, be: 5 })); q.o(0, 0, 7, 0, 1, z => z.cong(9, 5, 3)); for (const k of [-1, 1]) q.o(k * 10, 0, 7, 0, 1, z => z.tuong(11, 4, 1.6)); }
    else if (i === 8) { q.o(0, 0, -3, 0, 1, z => z.thap(5, 9, 3.6)); for (const k of [-1, 1]) q.o(k * 13, 0, 0, 0, 1, z => z.dien(8, 6, 3.4, { tang: 2 })); }
    else if (i === 9) { q.o(0, 0, -4, 0, 1, z => z.dien(21, 12, 6, { tang: 3, be: 5 })); for (const k of [-1, 1]) q.o(k * 16, 0, 2, 0, 1, z => z.thap(2.1, 7, 2.3)); }
    else if (i === 10) { q.tru('da', 13, 14, 2, 0, 0, 0, 48); q.tru('vach', 12.4, 12.4, .15, 0, 2, 0, 48); for (let k = 0; k < 3; k++) { const x = (k - 1) * 9; q.o(x, 2.2, k === 1 ? -5 : 1, 0, 1, z => z.dien(7, 5.5, 3.2 + (k === 1 ? 1 : 0), { tang: 2 })); } }
    else if (i === 11) { for (const k of [-1, 1]) q.o(k * 13, 0, 9, -k * .3, 1, z => z.dien(9, 6, 3.6, { tang: 2 })); }
    else if (i === 12) { q.o(0, 0, -10, 0, 1, z => z.tuongNguoi(32, 'ngoc')); q.o(0, 0, 5, 0, 1, z => z.dien(20, 10, 5, { tang: 1, be: 3 })); for (const k of [-1, 1]) q.o(k * 17, 0, 0, 0, 1, z => z.thap(2.4, 8, 2.5)); }
    else if (i === 13) { for (let k = 0; k < 4; k++) q.tru('da', 15 - k * 2.6, 16 - k * 2.6, 1.5, 0, k * 1.5, 0, 48); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; q.tru('vang', .5, .7, 9, Math.sin(a) * 13, 1, Math.cos(a) * 13, 10); q.cau('sang', .9, Math.sin(a) * 13, 10.8, Math.cos(a) * 13, 12); } }
    else { q.o(0, 0, 0, 0, 1, z => z.dien(26, 15, 7, { tang: 3, be: 7, cap: 4 })); for (const k of [-1, 1]) { q.o(k * 20, 0, -4, 0, 1, z => z.thap(2.8, 9, 2.6)); q.o(k * 13, 0, 15, 0, 1, z => z.tuongNguoi(10, 'vang')); } }
  }
  /* vật nổi trên các bậc cao */
  dinh(vl) {
    const S = this.s, vong = (i, y, R, t, m = vl.vang, goc = TAU) => { const a = new THREE.Mesh(new THREE.TorusGeometry(R, t, 12, 90, goc), m); a.position.copy(this.d[i].p); a.position.y += y; S.add(a); return a; };
    const cau = (i, x, y, z, r, c, k = 1.2) => { const p = this.d[i], a = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(k) })); const q = v3(x, 0, z).applyAxisAngle(v3(0, 1, 0), p.a); a.position.set(p.p.x + q.x, p.p.y + y, p.p.z + q.z); S.add(a); return a; };
    { const a = vong(9, 14, 17, .3); a.rotation.y = this.d[9].a; this.nhip.push(t => a.rotation.z = t * .1); }
    [['#ffb050', -9], ['#fff0d8', 0], ['#9a7ae8', 9]].forEach(([c, x], k) => { const b = cau(10, x, k === 1 ? 24 : 18, k === 1 ? -5 : 1, 2.5, c, 1.1), y0 = b.position.y; this.nhip.push(t => b.position.y = y0 + Math.sin(t * .8 + k * 2) * .8); });
    { const d = this.d[11], t = theGioiThu(40, 21, { n: 13 }), m = new THREE.Mesh(t.geo, thuong({ color: '#8a6a4e', bumpMap: T.voCay })); m.position.copy(d.p); S.add(m); const R = rng(8), L = [], M = []; t.dau.forEach(p => { for (let k = 0; k < 16; k++) { L.push(DV().compose(p.clone().add(v3((R() - .5) * 10, (R() - .5) * 7, (R() - .5) * 10)).add(d.p), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, 0)), v3().setScalar(3.4 + R() * 2.4))); M.push(col(['#e8b850', '#a8c060', '#ffd880'][R() * 3 | 0])); } }); const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), thuong({ map: T.la, alphaTest: .42, side: THREE.DoubleSide }), L.length); L.forEach((a, k) => { q.setMatrixAt(k, a); q.setColorAt(k, M[k]); }); q.frustumCulled = false; S.add(q); }
    { const d = this.d[12], a = vong(12, 28, 9, .4); const q = v3(0, 0, -11.5).applyAxisAngle(v3(0, 1, 0), d.a); a.position.add(q); a.rotation.y = d.a; }
    { const a = vong(13, 21, 11, .8, vl.vang, Math.PI * 1.5); a.rotation.y = this.d[13].a; cau(13, 0, 21, 0, 5, '#ff9040', 1.1); this.nhip.push(t => a.rotation.z = t * .15); }
    { const c = cau(14, 0, 40, 0, 7, '#ffb850', 1.05); [[12, .3, .3], [15, 1.2, -.2], [18, 2.1, .15]].forEach(([R, x, v]) => { const a = vong(14, 40, R, .32); a.rotation.x = x; this.nhip.push(t => a.rotation.y = t * v); }); const l = new THREE.PointLight('#ffb860', 700, 130, 1.7); l.position.copy(c.position); S.add(l); S.add(mayBui([[c.position.x, c.position.y, c.position.z, 46, '#ffa040', .3]], { xoay: 0, gan: 0, thuTu: 7 })); }
  }
  toi(i) { const d = this.d[i], hep = innerWidth < 760; this.bac = i; const kc = (d.r * 3.1 + 14) * (hep ? 1.35 : 1), y0 = this.dkMuon.y, y = y0 + ((d.a + .22 - y0 + Math.PI) % TAU + TAU) % TAU - Math.PI; const n = v3(Math.cos(y), 0, -Math.sin(y)), t = d.p.clone(); t.y += (d.moc.y - d.p.y) * .42 - (hep ? kc * .2 : 0); if (!hep) t.addScaledVector(n, kc * .14); this.bay = { t: 0, a: { ...this.dk, t: this.dk.t.clone() }, b: { t, y, p: .2, d: kc } }; }
  bam(nx, ny) { const r = new THREE.Raycaster(), g = v3(); r.setFromCamera({ x: nx, y: ny }, this.cam); let c = -1, b = 1e9; for (const d of this.d) { g.copy(d.p); g.y = (d.p.y + d.moc.y) / 2 - 2; const L = r.ray.distanceToPoint(g), D = L / d.r; if (g.clone().sub(this.cam.position).dot(r.ray.direction) > 0 && L < d.r * .95 && D < b) { b = D; c = d.i; } } return c < 0 ? null : CG[c].id; }
}
