/* ===== Khởi động, điều khiển, giao diện ===== */
const cv = $('#gl'), sd2 = $('#sd');
const rd = new THREE.WebGLRenderer({ canvas: cv, antialias: NHE, powerPreference: 'high-performance' });
rd.toneMapping = THREE.ACESFilmicToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.info.autoReset = true;
let PR = Math.min(devicePixelRatio || 1, NHE ? 1.5 : 1.75), cheDo = 'vt', vt, canh = null, sd = null, batDau = performance.now();
const rtc = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: NHE ? 0 : 4 }), comp = new EffectComposer(rd, rtc), rp = new RenderPass(new THREE.Scene(), new THREE.Camera()), bloom = new UnrealBloomPass(new V2(256, 256), .5, .7, .82);
comp.addPass(rp); comp.addPass(bloom); comp.addPass(new OutputPass());
function doCo() { const w = innerWidth, h = innerHeight; rd.setPixelRatio(PR); rd.setSize(w, h, false); comp.setPixelRatio(PR); comp.setSize(w, h); bloom.setSize(w * PR / 2, h * PR / 2); for (const c of [vt?.cam, canh?.cam]) if (c) { c.aspect = w / h; c.fov = c.userData.fov || c.fov; c.updateProjectionMatrix(); } sd && sd.co(); }
addEventListener('resize', doCo);
function ve(dt, t) {
  U.uTime.value = t; const o = cheDo === 'canh' ? canh : vt; if (!o) return; o.capNhat(dt, t); rd.toneMappingExposure = o.phoi || 1.12; rp.scene = o.s; rp.camera = o.cam; bloom.strength = o.no ?? .5; bloom.threshold = o.nguong ?? .85; comp.render(dt); nhan(o.cam);
}
let tr = 0, cham = 0, demCham = 0;
function vong(now) { requestAnimationFrame(vong); if (window.VC?.dung) return; const dt = Math.min(.06, (now - tr) / 1000 || .016); const that = now - tr; tr = now; if (document.hidden) return; if (cheDo === '2d') { sd.ve(); return; } ve(dt, (now - batDau) / 1000);
  if (that > 38 && that < 400) { if (++cham > 45 && PR > .75 && demCham < 4) { PR *= .82; demCham++; cham = 0; doCo(); } } else cham = Math.max(0, cham - .5); }

/* — nhãn, tránh chồng nhau — */
let NH = [];
function taoNhan(ds) { $('#nhan').innerHTML = ''; NH = ds.map(d => { const e = document.createElement('button'); e.className = 'nh'; e.innerHTML = `<i style="--m:${d.mau}"></i>`; e.append(d.ten); e.onclick = () => d.bam(); $('#nhan').append(e); return { ...d, e, w: 0 }; }); NH.forEach(n => { n.w = n.e.offsetWidth; n.h = n.e.offsetHeight; }); }
function nhan(cam) {
  const W = innerWidth, H = innerHeight, D = [], p = v3(), tin = $('#tin').hidden ? null : $('#tin').getBoundingClientRect(), dsr = $('#ds').hidden ? null : $('#ds').getBoundingClientRect();
  for (const n of NH) { p.copy(n.p); const L = p.distanceTo(cam.position); p.project(cam); n.L = L; n.ok = p.z < 1 && Math.abs(p.x) < 1.02 && Math.abs(p.y) < 1.02 && L < (n.xaMax || 1e9); n.X = (p.x * .5 + .5) * W; n.Y = (-p.y * .5 + .5) * H; }
  const cho = [...NH].filter(n => n.ok).sort((a, b) => (b.chon ? 1 : 0) - (a.chon ? 1 : 0) || (a.uu || 5) - (b.uu || 5) || a.L - b.L), tren = innerWidth < 760 ? 112 : 70;
  for (const n of NH) n.hien = false;
  for (const n of cho) { let x = clamp(n.X - n.w / 2, 6, W - n.w - 6), y = n.Y - n.h - 4; if (y < tren) { if (cheDo === 'canh' && n.Y > -40) y = tren; else continue; } const r = [x - 4, y - 7, x + n.w + 4, y + n.h + 7]; if (r[3] > H - 66 && cheDo !== 'canh') continue; const va = q => q && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]; if (D.some(va) || (tin && va([tin.left, tin.top, tin.right, tin.bottom])) || (dsr && va([dsr.left, dsr.top, dsr.right, dsr.bottom]))) continue; D.push(r); n.hien = true; n.e.style.transform = `translate(${x | 0}px,${y | 0}px)`; }
  for (const n of NH) { n.e.style.opacity = n.hien ? 1 : 0; n.e.tabIndex = n.hien ? 0 : -1; n.e.classList.toggle('chon', !!n.chon); }
}
const chuong = p => { const c = CH[p]; return c ? `<a href="${c[1]}" target="_blank" rel="noopener">${c[0].replace(/^\d+: (?=Chương)/, '')}</a>` : ''; };
function hienTin(o, vao) {
  $('#tTen').textContent = o.ten; $('#tLoai').textContent = o.loai || ''; $('#tNd').innerHTML = (o.tt || []).map(([t, p]) => `<div class="y">${t}<br>${chuong(p)}</div>`).join('') + (o.mh?.length ? `<div class="mh"><b>Minh họa:</b> ${o.mh.join(' ')}</div>` : ''); $('#tNd').scrollTop = 0;
  $('#tCh').hidden = !vao; $('#bVao').onclick = vao || null; $('#tin').hidden = false; document.body.classList.add('mo');
}
function dongTin() { $('#tin').hidden = true; document.body.classList.remove('mo'); NH.forEach(n => n.chon = false); if (cheDo === 'vt' || cheDo === '2d') { vt.chon = null; vt.cong.visible = false; if (sd) sd.chon = null; sd?.can(); } }
function chon(id) {
  const w = TG_ID[id]; if (!w) return; $('#ds').hidden = true; $('#bDs').setAttribute('aria-expanded', 'false'); hienTin(w, w.canh ? () => vaoCanh(w.canh) : null);
  if (cheDo === '2d') { sd.toi(id); vt.bayToi(id); } else { vt.bayToi(id); NH.forEach(n => n.chon = n.id === id); } dauTrang(id);
}
const dauTrang = h => { try { history.replaceState(null, '', '#' + h); } catch { } };

/* — bước qua cổng — */
const nghi = ms => new Promise(r => setTimeout(r, ms));
function tien(k, t) { $('#vach i').style.transform = `scaleX(${k})`; if (t) $('#choT').textContent = t; }
let dangVao = false;
async function vaoCanh(id) {
  if (dangVao) return; dangVao = true; const w = TG.find(a => a.canh === id), c = $('#cho'); if (cheDo === '2d') doi2D(false); c.querySelector('.ten').textContent = w.ten; tien(.05, 'Đang bước qua cổng…'); c.classList.remove('an'); await nghi(IT_CHUYEN_DONG ? 30 : 720);
  try { if (canh) { canh.huy(); canh = null; } const m = new Canh(rd, id, w); await m.dung(async k => { tien(.1 + k * .85); await nghi(16); }); canh = m; cheDo = 'canh'; doCo(); giaoDien(); taoNhan(m.diem.map((d, i) => ({ ten: d.ten, p: d.p, mau: '#f3c06a', uu: i, bam: () => moDiem(d) }))); $('#tin').hidden = true; document.body.classList.remove('mo'); dauTrang('canh-' + id); ve(.016, (performance.now() - batDau) / 1000); }
  catch (e) { console.error(e); cheDo = 'vt'; giaoDien(); taoNhanVT(); tien(1, 'Cảnh này chưa mở được trên máy bạn.'); await nghi(1500); }
  c.classList.add('an'); dangVao = false;
}
function moDiem(d) { hienTin(d); NH.forEach(n => n.chon = n.ten === d.ten); }
async function raVuTru() { if (dangVao) return; const c = $('#cho'); dangVao = true; c.querySelector('.ten').textContent = 'Vạn Cổ Thần Đế'; tien(1, 'Trở ra vũ trụ…'); c.classList.remove('an'); await nghi(IT_CHUYEN_DONG ? 20 : 600); const id = canh?.w.id; canh?.huy(); canh = null; cheDo = 'vt'; U.uFogP.value.set(1e-7, 0, 0); doCo(); giaoDien(); taoNhanVT(); dangVao = false; if (id) chon(id); c.classList.add('an'); }
function taoNhanVT() { taoNhan(TG.map(w => ({ id: w.id, ten: w.ten, mau: NHOM[w.nhom][1], uu: w.canh ? (['thiendinh', 'conlon', 'vodinh', 'vanmenh'].includes(w.id) ? 1 : 3) : 6, p: v3(w.x, w.y + ({ tula: 33, vanmenh: 24, phongdo: 19, diemla: 19, tinho: 20, bachtoc: 14, thangioi: 12, vodinh: 7, tamgiac: 6 }[w.id] || w.r * 1.12 + 1), w.z), bam: () => chon(w.id) }))); }

function giaoDien() {
  const k = cheDo === 'canh'; $('#bRa').hidden = $('#bCao').hidden = !k; $('#doi').hidden = $('#bDs').hidden = $('#bToan').hidden = k; $('#can').hidden = !(k && CHAM); $('#nhan').hidden = cheDo === '2d'; sd2.hidden = cheDo !== '2d'; $('#ds').hidden = true;
  $('#b3').setAttribute('aria-pressed', cheDo !== '2d'); $('#b2').setAttribute('aria-pressed', cheDo === '2d'); $('#tua h1').textContent = k ? canh.w.ten : 'Vạn Cổ Thần Đế'; $('#tua p').textContent = k ? canh.phu : cheDo === '2d' ? 'Sơ đồ nhìn từ trên xuống, bắc ở phía trên' : 'Bản đồ vũ trụ dựng theo lời truyện'; $('#bCao').textContent = 'Bay lên cao';
  $('#meo').innerHTML = k ? (CHAM ? 'Vuốt để nhìn quanh. Chụm hai ngón để tiến lùi. Cần tròn để đi.' : '<b>Giữ trái</b> nhìn quanh · <b>Lăn</b> tới chỗ con trỏ · <b>Giữ giữa</b> dịch ngang, lên xuống · <b>W A S D</b> đi · <b>Bấm nhanh</b> xem thông tin') : CHAM ? (cheDo === '2d' ? 'Kéo để dịch. Chụm để phóng. Chạm vào một nơi để xem.' : 'Vuốt để xoay. Chụm để phóng. Chạm vào một nơi để bay tới.') : (cheDo === '2d' ? '<b>Lăn</b> phóng tại con trỏ · <b>Kéo</b> để dịch · <b>Bấm nhanh</b> xem thông tin' : '<b>Lăn</b> phóng tại con trỏ · <b>Giữ giữa</b> kéo · <b>Giữ trái</b> xoay · <b>Bấm nhanh</b> xem thông tin');
}
function doi2D(b) { cheDo = b ? '2d' : 'vt'; if (b) { sd ||= new SoDo(sd2); sd.chon = vt.chon; sd.co(); if (vt.chon) sd.toi(vt.chon); } giaoDien(); if (!b) taoNhanVT(), NH.forEach(n => n.chon = n.id === vt.chon); }

/* — chuột và chạm — */
// Nhãn không chặn chuột: kéo hay chụm bắt đầu trên nhãn vẫn điều khiển cảnh, bấm nhanh thì dò nhãn trước.
const nhanO = (x, y) => cheDo === '2d' ? null : NH.find(n => n.hien && (r => x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 5 && y <= r.bottom + 5)(n.e.getBoundingClientRect()));
const PT = new Map(); let xa0 = 0, gm = null, di = 0, luc = 0, nutChuot = 0;
const dich = () => cheDo === 'canh' ? canh : cheDo === '2d' ? sd : vt, ndc = (x, y) => [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2];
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
$('#b3').onclick = () => cheDo === '2d' && doi2D(false); $('#b2').onclick = () => cheDo !== '2d' && doi2D(true);
$('#bToan').onclick = () => { dongTin(); vt.toanCanh(); if (cheDo === '2d') sd.vua(); dauTrang('toan-canh'); };
$('#bDs').onclick = () => { const h = $('#ds').hidden; $('#ds').hidden = !h; $('#bDs').setAttribute('aria-expanded', h); };
$('#ds').innerHTML = Object.entries(NHOM).map(([k, [t, m]]) => `<h2 style="--m:${m}">${t}</h2>` + TG.filter(w => w.nhom === k).map(w => `<button data-id="${w.id}"><span>${w.ten}</span>${w.canh ? '<small>có cổng</small>' : ''}</button>`).join('')).join(''); $('#ds').onclick = e => { const b = e.target.closest('button'); b && chon(b.dataset.id); };
$('#nguon').innerHTML = `<button class="dong" aria-label="Đóng">×</button><h2>Nguồn và phần ước lượng</h2><p>Bản dịch Vạn Cổ Thần Đế trên <a href="https://metruyenchu.com.vn/van-co-than-de" target="_blank" rel="noopener">metruyenchu.com.vn</a>. Mục lục có 4.652 dòng chương. Trang này tra cứu trên khoảng 850 chương rải đều và chọn theo từ khóa, chưa đọc trọn bộ. Mỗi câu thông tin có tên chương, bấm vào để mở đúng chương đó.</p>
<h3>Lấy từ truyện</h3><ul><li>Thứ tự bắc xuống nam ở vùng biên: Vô Định Thần Hải, Bách Tộc Vương Thành, Hắc Ám Đại Tam Giác, Tinh Hoàn Thiên, Hải Thạch Tinh Ổ.</li><li>Bốn thế giới đứng đầu bốn phương của Thiên Đình và Thiên Hà bao quanh.</li><li>Ba cây Thế Giới Thụ, Vận Mệnh Thần Vực ở giữa.</li><li>Vật chính trong từng cảnh, theo câu trích ở nhãn.</li></ul>
<h3>Ước lượng, minh họa</h3><ul><li>Địa Ngục đặt phía tây, Thiên Đình phía đông: suy ra từ câu tả hai phía của Hắc Ám Đại Tam Giác.</li><li>Khoảng cách và kích thước chỉ giữ thứ tự lớn nhỏ, không theo tỷ lệ thật. Truyện dùng đơn vị tỷ dặm và năm ánh sáng nên không vẽ đúng tỷ lệ trong một khung hình được.</li><li>Vị trí Thần giới, Ly Hận Thiên, Hắc Ám Chi Uyên, Quảng Hàn giới, Chân Lý Thiên Vực.</li><li>Thế giới vẽ hình cầu, đường bờ biển, màu đất, kiểu kiến trúc, cây cỏ, thời tiết.</li></ul><p style="margin-top:14px;color:var(--phu)">Số chương ở nửa sau mục lục nguồn bị trùng hoặc nhảy số, nên trang ghi cả tên chương.</p>`;
$('#bNg').onclick = () => { $('#nguon').hidden = !$('#nguon').hidden; }; $('#nguon .dong').onclick = () => $('#nguon').hidden = true;

(async () => {
  tien(.08, 'Đang tạo vân đá, ngói, lá…'); await nghi(20); taoVan(); tien(.15, 'Đang dựng vũ trụ…'); await nghi(20); U.uFogP.value.set(1e-7, 0, 0); U.uNh.value = T.nhieu;
  vt = new VuTru(rd); await vt.dung(async k => { tien(k); await nghi(16); }); const g = VuTru.goc(); Object.assign(vt.dk, g, { t: g.t.clone(), d: g.d * 1.7, y: g.y + .5 }); Object.assign(vt.dkMuon, g); vt.phoi = 1.18; vt.no = .55; vt.nguong = .8; doCo(); taoNhanVT(); giaoDien(); window.DA_CHAY = true; tien(1);
  { const o = { ve, chon, vaoCanh, raVuTru, doi2D, get vt() { return vt; }, get canh() { return canh; }, get sd() { return sd; }, get che() { return cheDo; } }; window.VC = Object.defineProperties(window.VC || {}, Object.getOwnPropertyDescriptors(o)); }
  const h = location.hash.slice(1); if (h.startsWith('canh-') && TG.some(w => w.canh === h.slice(5))) await vaoCanh(h.slice(5)); else { if (!window.VC.dung) vt.toanCanh(); $('#cho').classList.add('an'); if (h === '2d') doi2D(true); else if (TG_ID[h]) chon(h); }
  requestAnimationFrame(vong);
})();
