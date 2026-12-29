/* ===== Tiện ích chung ===== */
const V3 = THREE.Vector3, V2 = THREE.Vector2, COL = THREE.Color, M4 = THREE.Matrix4;
const v3 = (x, y, z) => new V3(x, y, z), col = c => new COL(c);
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const $ = s => document.querySelector(s);
const CHAM = matchMedia('(pointer:coarse)').matches;            // màn hình chạm
const NHE = CHAM || (innerWidth > 9 && innerWidth < 760);                           // chế độ nhẹ cho điện thoại
const IT_CHUYEN_DONG = matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* Nhiễu 2D (có thể lặp chu kỳ để làm vân liền mạch) */
const PERM = (() => { const r = rng(1709), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } return p.concat(p); })();
const GX = [], GY = []; for (let i = 0; i < 256; i++) { GX.push(Math.cos(i / 256 * TAU)); GY.push(Math.sin(i / 256 * TAU)); }
function nz(x, y, per = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, m = (n) => ((n % per) + per) % per & 255;
  const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi), y1 = m(yi + 1);
  const g = (ix, iy, dx, dy) => { const k = PERM[PERM[ix] + iy]; return GX[k] * dx + GY[k] * dy; };
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = g(x0, y0, fx, fy), b = g(x1, y0, fx - 1, fy), c = g(x0, y1, fx, fy - 1), d = g(x1, y1, fx - 1, fy - 1);
  return 1.5 * (a + u * (b - a) + v * (c - a + u * (a - b - c + d)));
}
function fbm(x, y, o = 5, per) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * nz(x, y, per); x *= 2; y *= 2; if (per) per *= 2; else { x += 17.3; y += 9.1; } a *= .5; } return s; }
function ridge(x, y, o = 5) { let s = 0, a = .5, w = 1; for (let i = 0; i < o; i++) { let n = 1 - Math.abs(nz(x, y)); n *= n; s += a * n * w; w = clamp(n * 1.6, 0, 1); x = x * 2.03 + 31.7; y = y * 2.03 + 11.3; a *= .5; } return s; }

/* ===== Vân dựng bằng máy, không dùng ảnh ngoài ===== */
function canvasTex(w, h, ve, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = 8;
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; t.userData = { chung: true }; return t;
}
function taoVanNhieu(n = 256) {          // R thấp tần, G cao tần, BA đạo hàm (pháp tuyến chi tiết)
  const a = new Float32Array(n * n), g = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n; a[y * n + x] = fbm(u * 4, v * 4, 6, 4); g[y * n + x] = fbm(u * 16 + .5, v * 16 + .5, 4, 16); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, X = (x + 1) % n, Y = (y + 1) % n, H = k => a[k] * .8 + g[k] * .55;
    d[i * 4] = clamp(a[i] * .5 + .5, 0, 1) * 255; d[i * 4 + 1] = clamp(g[i] * .5 + .5, 0, 1) * 255;
    d[i * 4 + 2] = clamp((H(y * n + X) - H(i)) * 3.2 + .5, 0, 1) * 255; d[i * 4 + 3] = clamp((H(Y * n + x) - H(i)) * 3.2 + .5, 0, 1) * 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.userData = { chung: true }; return t;
}
const T = {};
function taoVan() {
  const r = rng(5);
  T.nhieu = taoVanNhieu();
  T.ngoi = canvasTex(128, 128, (c, w, h) => {           // ngói ống
    for (let x = 0; x < w; x++) { const k = (x % 32) / 32, b = Math.sin(k * Math.PI); const s = 70 + 175 * Math.pow(b, .8); c.fillStyle = `rgb(${s},${s},${s})`; c.fillRect(x, 0, 1, h); }
    for (let y = 0; y < 4; y++) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, y * 32, w, 4); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, y * 32 + 4, w, 3); }
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() < .5 ? 0 : 255},${r() < .5 ? 0 : 230},200,${r() * .1})`; c.fillRect(r() * w, r() * h, 6, 6); }
  });
  T.da = canvasTex(256, 256, (c, w, h) => {             // khối đá xây
    c.fillStyle = '#cfcac2'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const o = (y % 2) * 32, s = 175 + r() * 60; c.fillStyle = `rgb(${s},${s * .985},${s * .96})`; c.fillRect(x * 64 + o + 1.5, y * 32 + 1.5, 61, 29); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x * 64 + o + 1.5, y * 32 + 1.5, 61, 2); }
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(60,50,40,${r() * .07})`; const s = 1 + r() * 4; c.fillRect(r() * w, r() * h, s, s); }
  });
  const cua = (c, w, h, nen, go, sang) => {             // vách gỗ có cửa hoa
    c.fillStyle = nen; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) { const x = 10 + i * 64; c.fillStyle = sang; c.fillRect(x, 26, 44, 62); c.strokeStyle = go; c.lineWidth = 2.4; c.beginPath(); for (let k = 0; k <= 5; k++) { c.moveTo(x + k * 8.8, 26); c.lineTo(x + k * 8.8, 88); } for (let k = 0; k <= 7; k++) { c.moveTo(x, 26 + k * 8.9); c.lineTo(x + 44, 26 + k * 8.9); } c.stroke(); c.lineWidth = 4; c.strokeRect(x, 26, 44, 62); c.strokeRect(x, 96, 44, 22); }
    c.fillStyle = go; c.fillRect(0, 0, w, 8); c.fillRect(0, 120, w, 8);
  };
  T.vach = canvasTex(128, 128, (c, w, h) => cua(c, w, h, '#8a3a22', '#4d1d10', '#e9bd76'));
  T.vachSang = canvasTex(128, 128, (c, w, h) => cua(c, w, h, '#000', '#000', '#ffb45a'));
  T.dauCung = canvasTex(128, 64, (c, w, h) => {         // dải đấu củng
    c.fillStyle = '#1f4a4a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { const x = i * 32; c.fillStyle = '#c9963c'; c.fillRect(x + 12, 40, 8, 24); c.fillRect(x + 6, 28, 20, 8); c.fillRect(x + 2, 12, 28, 8); c.fillStyle = '#a23a24'; c.fillRect(x + 8, 36, 16, 4); c.fillRect(x + 4, 20, 24, 5); }
    c.fillStyle = '#e0b45a'; c.fillRect(0, 0, w, 5);
  });
  T.voCay = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#8b7763'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${r() < .6 ? '30,20,14' : '210,190,160'},${r() * .35})`; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r() * 6 - 3, y + 10 + r() * 26); c.stroke(); } });
  T.la = canvasTex(256, 256, (c, w, h) => {             // chùm lá
    for (let i = 0; i < 430; i++) { const a = r() * TAU, d = Math.pow(r(), .75) * 116 * (.72 + .28 * Math.sin(a * 5 + 1)), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * .92, s = 150 + (1 - y / h) * 105 * (.6 + r() * .5); c.save(); c.translate(x, y); c.rotate(r() * TAU); c.fillStyle = `rgb(${s},${s},${s})`; c.beginPath(); c.ellipse(0, 0, 8 + r() * 5, 3.2 + r() * 2, 0, 0, TAU); c.fill(); c.restore(); }
  }, { clamp: 1 });
  T.kim = canvasTex(512, 512, (c, w, h) => {            // cành thông / lá trúc: cành chính, nhánh xiên, kim nhỏ
    c.lineCap = 'round'; const kim = (x, y, a, L, n) => { for (let k = 0; k < n; k++) { const f = k / n, X = x + Math.cos(a) * L * f, Y = y + Math.sin(a) * L * f; for (const s of [-1, 1]) { const b = 120 + r() * 135, l = 15 * (1 - f * .5) + r() * 6, q = a + s * (.75 + r() * .35); c.strokeStyle = `rgb(${b},${b},${b})`; c.lineWidth = 2.6; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(q) * l, Y + Math.sin(q) * l); c.stroke(); } } };
    for (let i = 0; i < 15; i++) { const f = i / 15, y = 40 + f * 440, L = 215 * Math.sin((f * .82 + .14) * Math.PI) * (.85 + r() * .3); for (const s of [-1, 1]) kim(256, y, s > 0 ? .32 + r() * .2 : Math.PI - .32 - r() * .2, L, L / 5 | 0); }
    kim(256, 20, Math.PI / 2, 460, 80);
  }, { clamp: 1 });
  T.co = canvasTex(128, 128, (c, w, h) => { for (let i = 0; i < 46; i++) { const x = 14 + r() * 100, t = x + (r() - .5) * 46, H = 40 + r() * 76, g = c.createLinearGradient(0, h, 0, h - H); g.addColorStop(0, '#9a9a9a'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 2.6, h); c.quadraticCurveTo(x, h - H * .6, t, h - H); c.quadraticCurveTo(x + 2, h - H * .5, x + 2.6, h); c.fill(); } }, { clamp: 1 });
  T.khoi = canvasTex(256, 256, (c, w, h) => {           // cụm mây mềm
    const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 2 - 1, v = y / h * 2 - 1, q = Math.hypot(u, v), n = fbm(u * 2.2 + 3, v * 2.2 + 8, 5) + .5, a = clamp((1 - q) * 1.5 - (1 - n) * .75, 0, 1), i = (y * w + x) * 4; const l = 205 + 50 * clamp(n - v * .4, 0, 1); d.data[i] = d.data[i + 1] = d.data[i + 2] = l; d.data[i + 3] = 255 * a * a * (3 - 2 * a) * ss(1, .75, q); } c.putImageData(d, 0, 0);
  }, { clamp: 1 });
  T.dom = canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.18, 'rgba(255,255,255,.85)'); g.addColorStop(.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, { clamp: 1 });
}

/* Nhiễu 3D trong shader, dùng khi nung vân hành tinh và bầu tinh vân */
const GL_NHIEU3 = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s;}
float rd(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*(1.-abs(vn(p)*2.-1.));p=p*2.03+vec3(1.7,9.2,4.1);a*=.5;}return s;}
`;
