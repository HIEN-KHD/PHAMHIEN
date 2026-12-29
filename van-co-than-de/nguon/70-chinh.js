/* ===== Khởi động, điều khiển, giao diện ===== */
const cv = $('#gl'), sd2 = $('#sd');
/* Máy không mở được WebGL thì trang vẫn chạy bằng bản đồ 2D */
let rd = null; try { rd = new THREE.WebGLRenderer({ canvas: cv, antialias: NHE, powerPreference: 'high-performance' }); } catch (e) { console.warn('Không mở được WebGL', e); }
if (rd) rd.toneMapping = THREE.ACESFilmicToneMapping, rd.shadowMap.enabled = true, rd.shadowMap.type = THREE.PCFSoftShadowMap;
let PR = Math.min(devicePixelRatio || 1, NHE ? 1.5 : 1.75), cheDo = 'vt', vt, th = null, canh = null, sd = null, batDau = performance.now();
let comp, rp, bloom, thang3 = false;
if (rd) { comp = new EffectComposer(rd, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: NHE ? 0 : 4 })); rp = new RenderPass(new THREE.Scene(), new THREE.Camera()); bloom = new UnrealBloomPass(new V2(256, 256), .5, .7, .82); comp.addPass(rp); comp.addPass(bloom); comp.addPass(new OutputPass()); }
/* khung hình vừa vẽ có đen kịt không (đọc ngay sau khi vẽ) */
function denKit() { const g = rd.getContext(), W = g.drawingBufferWidth, H = g.drawingBufferHeight, b = new Uint8Array(W * 4); for (let i = 1; i < 16; i++) { g.readPixels(0, H * i / 16 | 0, W, 1, g.RGBA, g.UNSIGNED_BYTE, b); for (let k = 0; k < b.length; k += 4) if (b[k] + b[k + 1] + b[k + 2] > 12) return false; } return true; }
function doCo() { const w = Math.max(innerWidth, 1), h = Math.max(innerHeight, 1); if (!rd) { sd && sd.co(); return; } rd.setPixelRatio(PR); rd.setSize(w, h, false); comp.setPixelRatio(PR); comp.setSize(w, h); bloom.setSize(w * PR / 2, h * PR / 2); for (const c of [vt?.cam, canh?.cam, th?.cam]) if (c) { c.aspect = w / h; c.fov = c.userData.fov || c.fov; c.updateProjectionMatrix(); } sd && sd.co(); }
let daCham = false; for (const k of ['pointerdown', 'wheel', 'keydown']) addEventListener(k, () => daCham = true, { capture: true, passive: true });
/* khung đổi cỡ khi người xem chưa chạm vào: căn lại toàn cảnh */
addEventListener('resize', () => { doCo(); if (!daCham && vt && !window.VC?.dung) { if (cheDo === 'vt') vt.toanCanh(); else if (cheDo === '2d') sd.vua(1); } });
function ve(dt, t) {
  U.uTime.value = t; const o = cheDo === 'canh' ? canh : cheDo === 'cg' ? th : vt; if (!o || !rd) return; o.capNhat(dt, t); rd.toneMappingExposure = o.phoi || 1.12; rp.scene = o.s; rp.camera = o.cam; bloom.strength = o.no ?? .5; bloom.threshold = o.nguong ?? .85; thang3 ? rd.render(o.s, o.cam) : comp.render(dt); nhan(o.cam);
}
let tr = 0, cham = 0, demCham = 0;
function vong(now) { requestAnimationFrame(vong); if (window.VC?.dung) return; const dt = Math.min(.06, (now - tr) / 1000 || .016); const that = now - tr; tr = now; if (document.hidden) return; if (cheDo === '2d') { sd.ve(); return; } ve(dt, (now - batDau) / 1000);
  if (that > 38 && that < 400) { if (++cham > 45 && PR > .75 && demCham < 4) { PR *= .82; demCham++; cham = 0; doCo(); } } else cham = Math.max(0, cham - .5); }

/* — nhãn, tránh chồng nhau — */
let NH = [];
function taoNhan(ds) { $('#nhan').innerHTML = ''; NH = ds.map(d => { const e = document.createElement('button'); e.className = 'nh'; e.innerHTML = `<i style="--m:${d.mau}"></i>`; e.append(d.ten); e.onclick = () => d.bam(); $('#nhan').append(e); return { ...d, e, w: 0 }; }); NH.forEach(n => { n.w = n.e.offsetWidth; n.h = n.e.offsetHeight; }); }
function nhan(cam) {
  const W = innerWidth, H = innerHeight, D = [], p = v3(), tin = $('#tin').hidden ? null : $('#tin').getBoundingClientRect(), dsr = $('#ds').hidden ? null : $('#ds').getBoundingClientRect();
  for (const n of NH) { p.copy(n.p); const L = p.distanceTo(cam.position); p.project(cam); n.L = L; n.ok = !(cheDo === 'cg' && th.bac >= 0 && Math.abs(CG_ID[n.id] - th.bac) > 1) && p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02 && L < (n.xaMax || 1e9); n.X = (p.x * .5 + .5) * W; n.Y = (-p.y * .5 + .5) * H; }
  const cho = [...NH].filter(n => n.ok).sort((a, b) => (b.chon ? 1 : 0) - (a.chon ? 1 : 0) || (a.uu || 5) - (b.uu || 5) || a.L - b.L), tren = innerWidth < 760 ? 112 : 70;
  for (const n of NH) n.hien = false;
  const cham = (r, q) => q && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1], hop = q => q && [q.left, q.top, q.right, q.bottom];
  /* thang cảnh giới nhìn toàn cảnh: nhãn nằm dưới mặt đảo của nó; chật thì dời sang cạnh */
  const thang = cheDo === 'cg' && th.bac < 0, dao = [];
  if (thang) for (const n of cho) { const d = th.d[CG_ID[n.id]]; p.copy(d.p).project(cam); n.bx = (p.x * .5 + .5) * W; n.by = (-p.y * .5 + .5) * H; n.br = d.r / (d.p.distanceTo(cam.position) * Math.tan(cam.fov * Math.PI / 360)) * H / 2; dao.push([n.id, [n.bx - n.br * .85, Math.min(n.Y, n.by - n.br * .3), n.bx + n.br * .85, n.by + n.br * .75]]); }
  const xep = (n, dx, dy, ne) => {
    const g = n.X - n.w / 2 + dx, x = clamp(g, 6, W - n.w - 6); let y = n.Y - n.h - 4 + dy; if (ne && Math.abs(x - g) > 2) return false;
    if (y < tren) { if (cheDo === 'canh' && n.Y > -40) y = tren; else return false; }
    const r = [x - 4, y - 7, x + n.w + 4, y + n.h + 7]; if (r[3] > H - 66 && cheDo !== 'canh') return false;
    if (D.some(q => cham(r, q)) || cham(r, hop(tin)) || cham(r, hop(dsr)) || (ne && dao.some(([id, q]) => id !== n.id && cham(r, q)))) return false;
    D.push(r); n.hien = true; n.e.style.transform = `translate(${x | 0}px,${y | 0}px)`; return true;
  };
  for (const n of cho) {
    if (!thang) { xep(n, 0, 0); continue; }
    const k = n.bx > W / 2 ? 1 : -1, ox = n.bx - n.X, oy = n.by - n.Y + n.h + 6, ra = n.br + n.w / 2 + 8;
    [[ox, oy + n.br * .3], [ox + k * n.br * .8, oy + n.br * .3], [ox, oy + n.br * .9], [k * ra + ox, oy], [k * ra + ox, oy - n.h], [0, 0], [-k * ra + ox, oy]].some(([dx, dy], i) => xep(n, dx, dy, i > 2));
  }
  for (const n of NH) { n.e.style.opacity = n.hien ? 1 : 0; n.e.tabIndex = n.hien ? 0 : -1; n.e.classList.toggle('chon', !!n.chon); }
}
const chuong = p => { const c = CH[p]; return c ? `<a href="${c[1]}" target="_blank" rel="noopener">${c[0].replace(/^\d+: (?=Chương)/, '')}</a>` : ''; };
function hienTin(o, vao) {
  $('#tBuoc').hidden = true;
  $('#tTen').textContent = o.ten; $('#tLoai').textContent = o.loai || ''; $('#tNd').innerHTML = (o.tt || []).map(([t, p]) => `<div class="y">${t}<br>${chuong(p)}</div>`).join('') + (o.mh?.length ? `<div class="mh"><b>Minh họa:</b> ${o.mh.join(' ')}</div>` : ''); $('#tNd').scrollTop = 0;
  $('#tCh').hidden = !vao; $('#bVao').hidden = !vao; $('#bVao').onclick = vao || null; $('#tin').hidden = false; document.body.classList.add('mo');
}
function dongTin() { $('#tin').hidden = true; document.body.classList.remove('mo'); NH.forEach(n => n.chon = false); if (th) th.bac = -1; if (cheDo === 'vt' || cheDo === '2d') { vt.chon = null; vt.cong.visible = false; if (sd) sd.chon = null; sd?.can(); } }
/* — cảnh giới — */
function chonBac(id) {
  const i = CG_ID[id], c = CG[i]; if (!c) return; $('#ds').hidden = true; $('#bDs').setAttribute('aria-expanded', 'false');
  hienTin({ ten: c.ten, loai: [`Bậc ${i + 1} trên ${CG.length}`, CG_NHOM[c.nhom][0], c.phu].filter(Boolean).join(' · '), tt: c.tt, mh: c.mh });
  const nd = $('#tNd'); if (c.tl) nd.insertAdjacentHTML('beforeend', `<div class="y"><b>Tinh thần lực</b></div>` + c.tl.map(([t, p]) => `<div class="y">${t}<br>${chuong(p)}</div>`).join(''));
  if (c.nho.length) nd.insertAdjacentHTML('afterbegin', `<ol class="nho" style="--m:${CG_NHOM[c.nhom][1]}">` + c.nho.map(([t, p], k) => `<li><a href="${CH[p][1]}" target="_blank" rel="noopener" title="${CH[p][0]}"><i style="height:${26 + 74 * (k + 1) / c.nho.length}%"></i><span>${t}</span></a></li>`).join('') + '</ol>');
  $('#tCh').hidden = $('#tBuoc').hidden = false; $('#bThap').disabled = !i; $('#bCaoHon').disabled = i === CG.length - 1; $('#bThap').onclick = () => chonBac(CG[i - 1].id); $('#bCaoHon').onclick = () => chonBac(CG[i + 1].id);
  th.toi(i); NH.forEach(n => n.chon = n.id === id);
}
async function moCanhGioi() {
  if (dangVao || cheDo === 'cg') return;
  if (!rd) { dongTin(); th ||= { bac: -1, toi() { }, bam() { }, quay() { }, keo() { }, phong() { }, toanCanh() { } }; cheDo = 'cg'; giaoDien(); $('#ds').hidden = false; return; }
  dangVao = true;
  if (!th) { const c = $('#cho'); c.querySelector('.ten').textContent = 'Cảnh giới tu luyện'; tien(.05, 'Đang dựng thang cảnh giới…'); c.classList.remove('an'); await nghi(IT_CHUYEN_DONG ? 30 : 720); const m = new Thang(rd); await m.dung(async k => { tien(k); await nghi(16); }, vt.s); th = m; const g = Thang.goc(); Object.assign(th.dk, g, { t: g.t.clone(), d: g.d * 1.5, y: g.y - 1.2 }); Object.assign(th.dkMuon, g); c.classList.add('an'); }
  dongTin(); cheDo = 'cg'; doCo(); giaoDien(); taoNhan(CG.map((c, i) => ({ id: c.id, ten: `${i + 1}. ${innerWidth < 760 ? c.ten.replace(/ cảnh$/, '') : c.ten}`, mau: CG_NHOM[c.nhom][1], uu: i % 14 ? 1 : .5, p: th.d[i].moc, bam: () => chonBac(c.id) }))); th.toanCanh(); dauTrang('ban-do'); dangVao = false;
}
function chon(id) {
  if (cheDo === 'cg') return chonBac(id);
  const w = TG_ID[id]; if (!w) return; $('#ds').hidden = true; $('#bDs').setAttribute('aria-expanded', 'false'); hienTin(w, w.canh && rd ? () => vaoCanh(w.canh) : null);
  if (cheDo === '2d') { sd.toi(id); vt.bayToi(id); } else { vt.bayToi(id); NH.forEach(n => n.chon = n.id === id); } dauTrang(id);
}
const dauTrang = h => { try { history.replaceState(null, '', '#' + h); } catch { } };

/* — bước qua cổng — */
const nghi = ms => new Promise(r => setTimeout(r, ms));
function tien(k, t) { $('#vach i').style.transform = `scaleX(${k})`; if (t) $('#choT').textContent = t; }
let dangVao = false;
async function vaoCanh(id) {
  if (dangVao) return; dangVao = true; const w = TG.find(a => a.canh === id), c = $('#cho'); if (cheDo === '2d') doi2D(false); c.querySelector('.ten').textContent = w.ten; tien(.05, 'Đang bước qua cổng…'); c.classList.remove('an'); await nghi(IT_CHUYEN_DONG ? 30 : 720);
  try { if (canh) { canh.huy(); canh = null; } const m = new Canh(rd, id, w); await m.dung(async k => { tien(.1 + k * .85); await nghi(16); }); canh = m; cheDo = 'canh'; doCo(); giaoDien(); taoNhan(m.diem.map((d, i) => ({ ten: d.ten, p: d.p, mau: '#f3c06a', uu: i, bam: () => moDiem(d) }))); $('#tin').hidden = true; document.body.classList.remove('mo'); dauTrang('ban-do'); ve(.016, (performance.now() - batDau) / 1000); }
  catch (e) { console.error(e); cheDo = 'vt'; giaoDien(); taoNhanVT(); tien(1, 'Cảnh này chưa mở được trên máy bạn.'); await nghi(1500); }
  c.classList.add('an'); dangVao = false;
}
function moDiem(d) { hienTin(d); NH.forEach(n => n.chon = n.ten === d.ten); }
async function raVuTru() { if (dangVao) return; const c = $('#cho'); dangVao = true; c.querySelector('.ten').textContent = 'Vạn Cổ Thần Đế'; tien(1, 'Trở ra vũ trụ…'); c.classList.remove('an'); await nghi(IT_CHUYEN_DONG ? 20 : 600); const id = canh?.w.id; canh?.huy(); canh = null; cheDo = 'vt'; U.uFogP.value.set(1e-7, 0, 0); doCo(); giaoDien(); taoNhanVT(); dangVao = false; if (id) chon(id); c.classList.add('an'); }
function taoNhanVT() { taoNhan(TG.map(w => ({ id: w.id, ten: w.ten, mau: NHOM[w.nhom][1], uu: w.canh ? (['thiendinh', 'conlon', 'vodinh', 'vanmenh'].includes(w.id) ? 1 : 3) : 6, p: v3(w.x, w.y + ({ tula: 33, vanmenh: 24, phongdo: 19, diemla: 19, tinho: 20, bachtoc: 14, thangioi: 12, vodinh: 7, tamgiac: 6 }[w.id] || w.r * 1.12 + 1), w.z), bam: () => chon(w.id) }))); }

function giaoDien() {
  const k = cheDo === 'canh'; $('#bRa').hidden = $('#bCao').hidden = !k; $('#doi').hidden = $('#bDs').hidden = $('#bToan').hidden = k; $('#can').hidden = !(k && CHAM); $('#nhan').hidden = cheDo === '2d'; sd2.hidden = cheDo !== '2d'; $('#ds').hidden = true;
  $('#b3').setAttribute('aria-pressed', cheDo === 'vt'); $('#b4').setAttribute('aria-pressed', cheDo === 'cg'); $('#b3').hidden = !rd; lapDS(); $('#b2').setAttribute('aria-pressed', cheDo === '2d'); $('#tua h1').textContent = k ? canh.w.ten : cheDo === 'cg' ? 'Cảnh giới tu luyện' : 'Vạn Cổ Thần Đế'; $('#tua p').textContent = k ? canh.phu : cheDo === '2d' ? 'Sơ đồ nhìn từ trên xuống, bắc ở phía trên' : cheDo === 'cg' ? '15 bậc, từ thấp lên cao. Mỗi trụ đèn là một bậc nhỏ' : 'Bản đồ vũ trụ dựng theo lời truyện'; $('#bCao').textContent = 'Bay lên cao';
  $('#meo').innerHTML = (rd ? '' : 'Trình duyệt này đang tắt đồ họa 3D (WebGL) nên trang hiện bản đồ 2D.<br>') + (k ? (CHAM ? 'Vuốt để nhìn quanh. Chụm hai ngón để tiến lùi. Cần tròn để đi.' : '<b>Giữ trái</b> nhìn quanh · <b>Lăn</b> tới chỗ con trỏ · <b>Giữ giữa</b> dịch ngang, lên xuống · <b>W A S D</b> đi · <b>Bấm nhanh</b> xem thông tin') : CHAM ? (cheDo === '2d' ? 'Kéo để dịch. Chụm để phóng. Chạm vào một nơi để xem.' : 'Vuốt để xoay. Chụm để phóng. Chạm vào một ' + (cheDo === 'cg' ? 'bậc' : 'nơi') + ' để bay tới.') : (cheDo === '2d' ? '<b>Lăn</b> phóng tại con trỏ · <b>Kéo</b> để dịch · <b>Bấm nhanh</b> xem thông tin' : '<b>Lăn</b> phóng tại con trỏ · <b>Giữ giữa</b> kéo · <b>Giữ trái</b> xoay · <b>Bấm nhanh</b> xem thông tin'));
}
function doi2D(b) { if (!rd) b = true; cheDo = b ? '2d' : 'vt'; if (b) { sd ||= new SoDo(sd2); sd.chon = vt.chon; sd.co(); if (vt.chon) sd.toi(vt.chon); } giaoDien(); if (!b) taoNhanVT(), NH.forEach(n => n.chon = n.id === vt.chon); }

/* — chuột và chạm — */
// Nhãn không chặn chuột: kéo hay chụm bắt đầu trên nhãn vẫn điều khiển cảnh, bấm nhanh thì dò nhãn trước.
const nhanO = (x, y) => cheDo === '2d' ? null : NH.find(n => n.hien && (r => x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 5 && y <= r.bottom + 5)(n.e.getBoundingClientRect()));
const PT = new Map(); let xa0 = 0, gm = null, di = 0, luc = 0, nutChuot = 0;
const dich = () => cheDo === 'canh' ? canh : cheDo === '2d' ? sd : cheDo === 'cg' ? th : vt, ndc = (x, y) => [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2];
for (const el of [cv, sd2]) {
  el.addEventListener('pointerdown', e => { if (!dich() || dangVao) return; e.preventDefault(); el.focus?.({ preventScroll: true }); try { el.setPointerCapture(e.pointerId); } catch { } PT.set(e.pointerId, [e.clientX, e.clientY]); if (PT.size === 1) { di = 0; luc = performance.now(); nutChuot = e.button; } else { di = 99; const [a, b] = [...PT.values()]; xa0 = Math.hypot(a[0] - b[0], a[1] - b[1]); gm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } });
  el.addEventListener('pointermove', e => { const q = PT.get(e.pointerId); if (!q) { if (e.pointerType === 'mouse' && dich()) el.style.cursor = (nhanO(e.clientX, e.clientY) || dich().bam(...ndc(e.clientX, e.clientY))) ? 'pointer' : 'grab'; return; } const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; const o = dich(); if (!o) return;
    if (PT.size === 1) { di += Math.abs(dx) + Math.abs(dy); if (di < 5) return; nutChuot === 0 ? o.quay(dx, dy) : o.keo(dx, dy); el.style.cursor = 'grabbing'; }
    else if (PT.size === 2) { const [a, b] = [...PT.values()], L = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (xa0 > 0 && L > 0) o.phong(clamp(xa0 / L, .8, 1.25), ...ndc(...m)); if (cheDo !== 'canh') o.keo(m[0] - gm[0], m[1] - gm[1]); xa0 = L; gm = m; } });
  const tha = e => { if (!PT.delete(e.pointerId)) return; el.style.cursor = 'grab'; if (PT.size === 0 && e.type === 'pointerup' && nutChuot === 0 && di < 7 && performance.now() - luc < 450) { const nn = nhanO(e.clientX, e.clientY); if (nn) return nn.bam(); const o = dich(), r = o && o.bam(...ndc(e.clientX, e.clientY)); if (r === 'cong') vaoCanh(TG_ID[vt.chon].canh); else if (r === 'ra') raVuTru(); else if (r && r.ten) moDiem(r); else if (r) chon(r); } };
  el.addEventListener('pointerup', tha); el.addEventListener('pointercancel', tha); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); el.addEventListener('auxclick', e => e.preventDefault());
  el.addEventListener('wheel', e => { e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); dich()?.phong(Math.exp(clamp(d, -240, 240) * .0011), ...ndc(e.clientX, e.clientY)); }, { passive: false });
}
$('#nhan').addEventListener('wheel', e => { e.preventDefault(); dich()?.phong(Math.exp(clamp(e.deltaY, -240, 240) * .0011), ...ndc(e.clientX, e.clientY)); }, { passive: false });
const PHIM = new Set(); addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#nguon').hidden) $('#nguon').hidden = true; else if (!$('#ds').hidden) $('#ds').hidden = true; else if (!$('#tin').hidden) dongTin(); else if (cheDo === 'canh') raVuTru(); return; } PHIM.add(e.code); if (cheDo === 'canh' && e.code.startsWith('Arrow')) e.preventDefault(); }); addEventListener('keyup', e => PHIM.delete(e.code)); addEventListener('blur', () => PHIM.clear());
const CAN = { x: 0, y: 0 }; { const c = $('#can'), n = c.firstElementChild, q = e => { const r = c.getBoundingClientRect(); let x = (e.clientX - r.left - 62) / 46, y = (e.clientY - r.top - 62) / 46; const L = Math.hypot(x, y); if (L > 1) { x /= L; y /= L; } CAN.x = x; CAN.y = y; n.style.transform = `translate(${x * 36}px,${y * 36}px)`; }; let on = false; c.addEventListener('pointerdown', e => { on = true; c.setPointerCapture(e.pointerId); q(e); }); c.addEventListener('pointermove', e => on && q(e)); const x = () => { on = false; CAN.x = CAN.y = 0; n.style.transform = ''; }; c.addEventListener('pointerup', x); c.addEventListener('pointercancel', x); }

$('#tinX').onclick = dongTin; $('#bRa').onclick = raVuTru; $('#bCao').onclick = () => { const b = canh.doiCao(); $('#bCao').textContent = b ? 'Xuống đất' : 'Bay lên cao'; $('#bCao').setAttribute('aria-pressed', b); };
$('#b3').onclick = () => { if (cheDo === 'vt') return; if (cheDo === 'cg') dongTin(); doi2D(false); }; $('#b4').onclick = moCanhGioi; $('#b2').onclick = () => { if (cheDo === '2d') return; if (cheDo === 'cg') dongTin(); doi2D(true); };
$('#bToan').onclick = () => { dongTin(); if (cheDo === 'cg') { th.toanCanh(); return; } vt.toanCanh(); if (cheDo === '2d') sd.vua(); dauTrang('ban-do'); };
$('#bDs').onclick = () => { const h = $('#ds').hidden; $('#ds').hidden = !h; $('#bDs').setAttribute('aria-expanded', h); };
function lapDS() { const cg = cheDo === 'cg'; $('#ds').innerHTML = cg ? Object.entries(CG_NHOM).reverse().map(([k, [t, m]]) => `<h2 style="--m:${m}">${t}</h2>` + CG.map((c, i) => [c, i]).filter(([c]) => c.nhom === k).reverse().map(([c, i]) => `<button data-id="${c.id}"><span>${i + 1}. ${c.ten}</span>${c.nho.length ? `<small>${c.nho.length} bậc nhỏ</small>` : ''}</button>`).join('')).join('') : Object.entries(NHOM).map(([k, [t, m]]) => `<h2 style="--m:${m}">${t}</h2>` + TG.filter(w => w.nhom === k).map(w => `<button data-id="${w.id}"><span>${w.ten}</span>${w.canh ? '<small>có cổng</small>' : ''}</button>`).join('')).join(''); }
$('#ds').onclick = e => { const b = e.target.closest('button'); b && chon(b.dataset.id); };
$('#nguon').innerHTML = `<button class="dong" aria-label="Đóng">×</button><h2>Nguồn và phần ước lượng</h2><p>Bản dịch Vạn Cổ Thần Đế trên <a href="https://metruyenchu.com.vn/van-co-than-de" target="_blank" rel="noopener">metruyenchu.com.vn</a>. Mục lục có 4.652 dòng chương. Trang này tra cứu trên khoảng 920 chương rải đều và chọn theo từ khóa, chưa đọc trọn bộ. Mỗi câu thông tin có tên chương, bấm vào để mở đúng chương đó.</p>
<h3>Lấy từ truyện</h3><ul><li>Thứ tự bắc xuống nam ở vùng biên: Vô Định Thần Hải, Bách Tộc Vương Thành, Hắc Ám Đại Tam Giác, Tinh Hoàn Thiên, Hải Thạch Tinh Ổ.</li><li>Bốn thế giới đứng đầu bốn phương của Thiên Đình và Thiên Hà bao quanh.</li><li>Ba cây Thế Giới Thụ, Vận Mệnh Thần Vực ở giữa.</li><li>Thứ tự 15 cảnh giới và tên các bậc nhỏ, ghép từ nhiều chương.</li><li>Vật chính trong từng cảnh, theo câu trích ở nhãn.</li></ul>
<h3>Ước lượng, minh họa</h3><ul><li>Địa Ngục đặt phía tây, Thiên Đình phía đông: suy ra từ câu tả hai phía của Hắc Ám Đại Tam Giác.</li><li>Khoảng cách và kích thước chỉ giữ thứ tự lớn nhỏ, không theo tỷ lệ thật. Truyện dùng đơn vị tỷ dặm và năm ánh sáng nên không vẽ đúng tỷ lệ trong một khung hình được.</li><li>Vị trí Thần giới, Ly Hận Thiên, Hắc Ám Chi Uyên, Quảng Hàn giới, Chân Lý Thiên Vực.</li><li>Đảo, công trình và cỡ đảo trong thang cảnh giới.</li><li>Thế giới vẽ hình cầu, đường bờ biển, màu đất, kiểu kiến trúc, cây cỏ, thời tiết.</li></ul><p style="margin-top:14px;color:var(--phu)">Số chương ở nửa sau mục lục nguồn bị trùng hoặc nhảy số, nên trang ghi cả tên chương.</p>`;
$('#bNg').onclick = () => { $('#nguon').hidden = !$('#nguon').hidden; }; $('#nguon .dong').onclick = () => $('#nguon').hidden = true;

(async () => {
  while (!(innerWidth > 9 && innerHeight > 9)) await nghi(120); // khung còn ẩn, chưa có kích thước
  tien(.08, 'Đang tạo vân đá, ngói, lá…'); await nghi(20); taoVan(); tien(.15, 'Đang dựng vũ trụ…'); await nghi(20); U.uFogP.value.set(1e-7, 0, 0); U.uNh.value = T.nhieu;
  if (!rd) vt = { chon: null, cong: {}, bayToi(id) { this.chon = id; }, toanCanh() { } };
  else { vt = new VuTru(rd); await vt.dung(async k => { tien(k); await nghi(16); }); const g = VuTru.goc(); Object.assign(vt.dk, g, { t: g.t.clone(), d: g.d * 1.7, y: g.y + .5 }); Object.assign(vt.dkMuon, g); vt.phoi = 1.18; vt.no = .55; vt.nguong = .8; }
  doCo(); if (rd) taoNhanVT(); giaoDien(); if (!rd) doi2D(true); window.DA_CHAY = true; tien(1);
  { const o = { ve, chon, vaoCanh, raVuTru, doi2D, moCanhGioi, chonBac, get th() { return th; }, get vt() { return vt; }, get canh() { return canh; }, get sd() { return sd; }, get che() { return cheDo; } }; window.VC = Object.defineProperties(window.VC || {}, Object.getOwnPropertyDescriptors(o)); }
  const h = location.hash.slice(1); if (rd && h.startsWith('canh-') && TG.some(w => w.canh === h.slice(5))) await vaoCanh(h.slice(5)); else { if (!window.VC.dung) vt.toanCanh(); $('#cho').classList.add('an'); if (h === '2d') doi2D(true); else if (h === 'canh-gioi') await moCanhGioi(); else if (TG_ID[h]) chon(h); }
  /* máy vẽ hiệu ứng sáng ra khung đen thì vẽ thẳng; vẫn đen thì sang 2D */
  if (rd && cheDo === 'vt' && !document.hidden && innerWidth > 9) { ve(.016, 1); if (denKit()) { thang3 = true; ve(.016, 1); if (denKit()) doi2D(true); } }
  if (rd) cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cheDo === 'canh') { canh = null; $('#cho').classList.add('an'); } dongTin(); doi2D(true); });
  requestAnimationFrame(vong);
})();
