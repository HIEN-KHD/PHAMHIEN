// Nền tảng dùng chung: tải ảnh, uniform chung, sương mù theo độ cao, vật liệu, kết cấu vẽ bằng mã.
import * as THREE from 'three';

export const CO = 4096;               // cạnh mỗi cảnh, tính bằng mét
export const nhe = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 620;
export const itDong = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const M = (a, b, t) => a + (b - a) * t;
export const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const muot = (a, b, x) => { const t = kep((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mau = s => new THREE.Color(s);

/** Bộ sinh số ngẫu nhiên có hạt giống, để mỗi lần mở cảnh đều giống nhau. */
export function ngauNhien(hat = 1) {
  let a = hat >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- Uniform dùng chung cho mọi vật liệu trong cảnh ---------- */
export const U = {
  uMatTroi: { value: new THREE.Vector3(0, 1, 0) },
  uNang: { value: new THREE.Color(1, 1, 1) },
  uNen: { value: new THREE.Color(.3, .3, .3) },
  uNenDuoi: { value: new THREE.Color(.2, .2, .2) },
  uSuongXa: { value: new THREE.Color(.6, .5, .4) },
  uSuongNang: { value: new THREE.Color(1, .7, .4) },
  uSuong: { value: new THREE.Vector4(.0002, 0, .004, .00004) },   // đặc, độ cao gốc, giảm theo cao, đặc đều
  uBong: { value: null },
  uCao: { value: null },
  uThoiGian: { value: 0 },
  uCo: { value: CO },
};

export const GLSL_SUONG = `
uniform vec3 uMatTroi, uSuongXa, uSuongNang; uniform vec4 uSuong;
vec3 mauSuong(vec3 d){ float s = max(dot(d, uMatTroi), 0.); return mix(uSuongXa, uSuongNang, clamp(pow(s, 5.) * .75 + pow(s, 40.) * .25, 0., 1.)); }
vec3 phuSuong(vec3 c, vec3 w){
  float l = length(w); float by = uSuong.z * w.y;
  float k = abs(by) > 1e-4 ? (1. - exp(-by)) / by : 1.;
  float od = uSuong.x * exp(-uSuong.z * max(cameraPosition.y - uSuong.y, -200.)) * k * l + uSuong.w * l;
  return mix(c, mauSuong(w / max(l, 1e-3)), 1. - exp(-od));
}`;

const DEN = THREE.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  `getDirectionalLightInfo( directionalLight, directLight );
  #ifdef CO_BONG
    directLight.color *= bongNui.r;
  #endif`);

/** Gắn sương mù theo độ cao và bóng núi nướng sẵn vào một vật liệu có sẵn của three.js. */
export function gan(vl, them = null, khoa = '') {
  vl.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <fog_pars_vertex>', 'varying vec3 vFogW;')
      .replace('#include <fog_vertex>', 'vFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <fog_pars_fragment>', `varying vec3 vFogW; uniform sampler2D uBong; uniform float uCo; ${GLSL_SUONG}`)
      .replace('#include <map_fragment>', `vec3 wP = vFogW + cameraPosition; vec2 uvB = wP.xz / uCo + .5;
        #ifdef CO_BONG
          vec4 bongNui = texture2D(uBong, uvB);
        #endif
        #include <map_fragment>`)
      .replace('#include <lights_fragment_begin>', DEN)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        #ifdef CO_BONG
          reflectedLight.indirectDiffuse *= mix(.45, 1., bongNui.g); reflectedLight.indirectSpecular *= mix(.35, 1., bongNui.g) * mix(.6, 1., bongNui.r);
        #endif`)
      .replace('#include <fog_fragment>', '')
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb = phuSuong(gl_FragColor.rgb, vFogW);\n#include <tonemapping_fragment>');
    if (them) them(sh);
  };
  vl.customProgramCacheKey = () => 'gan' + khoa;
  vl.defines = { ...(vl.defines || {}), CO_BONG: 1 };
  return vl;
}

/** Vật liệu tự viết, có sẵn uniform chung. */
export function vlRieng(o) {
  return new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms || {}) } });
}

/* ---------- Tải ảnh ---------- */
const taiAnh = new THREE.TextureLoader();
const khoAnh = new Map();
export function anh(ten, { mauSac = false, lap = true, di = 8 } = {}) {
  if (khoAnh.has(ten)) return khoAnh.get(ten);
  const p = taiAnh.loadAsync('dl/anh/' + ten).then(t => {
    if (lap) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = mauSac ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = nhe ? 4 : di; t.needsUpdate = true; return t;
  });
  khoAnh.set(ten, p);
  p.catch(() => khoAnh.delete(ten));
  return p;
}

/* ---------- Kết cấu vẽ bằng mã: chiều cao cho ra màu và pháp tuyến ---------- */
export function vanTuCao(n, cao, sang, manh = 2) {
  const h = new Float32Array(n * n), c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
  c1.width = c1.height = c2.width = c2.height = n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = cao(x / n, y / n);
  const g1 = c1.getContext('2d'), g2 = c2.getContext('2d'), a = g1.createImageData(n, n), b = g2.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, k = i * 4;
    const dx = h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x];
    const nx = -dx * manh * n / 64, ny = dy * manh * n / 64, l = Math.hypot(nx, ny, 1);
    b.data[k] = (nx / l * .5 + .5) * 255; b.data[k + 1] = (ny / l * .5 + .5) * 255; b.data[k + 2] = (1 / l * .5 + .5) * 255; b.data[k + 3] = 255;
    const m = sang(x / n, y / n, h[i]); a.data[k] = m[0] * 255; a.data[k + 1] = m[1] * 255; a.data[k + 2] = m[2] * 255; a.data[k + 3] = 255;
  }
  g1.putImageData(a, 0, 0); g2.putImageData(b, 0, 0);
  const T = (c, s) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(c1, true), normalMap: T(c2, false) };
}
const bam = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function nhieu(x, y, lap) {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = t => t * t * (3 - 2 * t), w = q => ((q % lap) + lap) % lap;
  return M(M(bam(w(X), w(Y)), bam(w(X + 1), w(Y)), f(u)), M(bam(w(X), w(Y + 1)), bam(w(X + 1), w(Y + 1)), f(u)), f(v));
}
export const fbm = (x, y, lap, b = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < b; i++) { s += a * nhieu(x * lap, y * lap, lap); t += a; a *= .5; lap *= 2; } return s / t; };

let _van = null;
/** Các kết cấu kiến trúc: ngói ống, đá xếp, đá lát, cửa gỗ, vảy rồng, đồng cổ, thủy tinh. */
export function van() {
  if (_van) return _van;
  const v = {};
  // ngói: 8 hàng ống, 6 lớp gối nhau
  v.ngoi = vanTuCao(256, (x, y) => { const c = (x * 8) % 1, r = (y * 6) % 1; const ong = c < .5 ? Math.sqrt(Math.max(0, 1 - (c * 4 - 1) ** 2)) : .18 * (1 - Math.sqrt(Math.max(0, 1 - ((c - .5) * 4 - 1) ** 2))); return ong * .8 + (1 - r) * .22; },
    (x, y, h) => { const o = bam(Math.floor(x * 8), Math.floor(y * 6)); const s = .34 + h * .5 + (o - .5) * .18 - (((y * 6) % 1) > .93 ? .2 : 0); return [s, s, s].map(q => kep(q)); }, .5);
  // đá xếp tường
  const o = (x, y, a, b) => { const r = Math.floor(y * b), X = x * a + (r % 2) * .5; return [(X % 1), (y * b) % 1, bam(Math.floor(X) % a, r)]; };
  v.da = vanTuCao(256, (x, y) => { const [u, w, k] = o(x, y, 4, 8); const m = Math.min(u, 1 - u) * 2, n = Math.min(w, 1 - w); const g = Math.min(kep(m / .07), kep(n / .09)); return g * (.72 + k * .2) + fbm(x, y, 8) * .22; },
    (x, y, h) => { const [, , k] = o(x, y, 4, 8); const s = .3 + h * .42 + (k - .5) * .2 + (fbm(x + .3, y, 4) - .5) * .22; return [kep(s * 1.02), kep(s), kep(s * .96)]; }, .7);
  // đá lát sân
  v.lat = vanTuCao(256, (x, y) => { const [u, w, k] = o(x, y, 4, 4); const g = Math.min(kep(Math.min(u, 1 - u) / .035), kep(Math.min(w, 1 - w) / .035)); return g * (.8 + k * .1) + fbm(x, y, 8) * .16; },
    (x, y, h) => { const [, , k] = o(x, y, 4, 4); const s = .34 + h * .4 + (k - .5) * .16 + (fbm(x, y + .4, 4) - .5) * .2; return [kep(s * 1.03), kep(s), kep(s * .95)]; }, .5);
  // vách gỗ có ô cửa hoa: 1 ô vải = 1 gian
  const cua = (x, y) => { const c = (x * 4) % 1, kh = Math.min(c, 1 - c) < .07 || y < .03 || y > .97 || Math.abs(y - .36) < .025 || Math.abs(y - .9) < .015; if (kh) return 1; if (y < .36) return .55 + (Math.min(c, 1 - c) > .2 && y > .08 && y < .3 ? .25 : 0); const a = (c * 6) % 1, b = (y * 18) % 1; return (a < .2 || b < .2) ? .7 : .05; };
  v.go = vanTuCao(256, cua, (x, y, h) => { const s = h < .1 ? .85 : .32 + h * .3 + (fbm(x * 4 % 1, y, 8) - .5) * .12; return h < .1 ? [1, .86, .62] : [s, s * .92, s * .86]; }, .5);
  { // đèn sau giấy cửa sổ
    const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = cua(x / n, y / n) < .1 ? 1 : 0, k = (y * n + x) * 4; im.data[k] = 255 * s; im.data[k + 1] = 178 * s; im.data[k + 2] = 92 * s; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); v.den = new THREE.CanvasTexture(c); v.den.wrapS = v.den.wrapT = THREE.RepeatWrapping; v.den.colorSpace = THREE.SRGBColorSpace;
  }
  // vảy
  const vay = (x, y) => { let m = 0; for (let k = 0; k < 2; k++) { const X = x * 8 + k * .5, Y = y * 8 + k * .5; const u = X % 1 - .5, w = Y % 1; const d = Math.hypot(u * 1.15, w - .15); if (d < .62 && w > .05) m = Math.max(m, (1 - d / .62) * .5 + w * .5 * (d < .6 ? 1 : 0)); } return m; };
  v.vay = vanTuCao(256, vay, (x, y, h) => { const s = .25 + h * .75; return [kep(s), kep(s), kep(s * 1.04)]; }, .8);
  // đồng cổ có gỉ xanh và hoa văn hồi
  const hoi = (x, y) => { const u = (x * 6) % 1, w = (y * 6) % 1, d = Math.max(Math.abs(u - .5), Math.abs(w - .5)); return (d > .4 && d < .46) || (d > .24 && d < .31 && !(u > .5 && Math.abs(w - .5) < .1)) || d < .08 ? .7 : .25; };
  v.dong = vanTuCao(512, (x, y) => hoi(x, y) + fbm(x, y, 8, 5) * .35, (x, y, h) => { const g = muot(.48, .70, fbm(x + .2, y + .7, 5, 5)) * (h < .62 ? .85 : .3), s = .62 + h * .55; return [M(.42 * s, .23, g), M(.32 * s, .36, g), M(.19 * s, .30, g)].map(q => kep(q * 1.15)); }, .5);
  return (_van = v);
}

/** Ghép nhiều khối vào chung một hình, chia theo loại vật liệu, để vẽ ít lượt. */
const _v = new THREE.Vector3(), _n = new THREE.Matrix3(), _c = new THREE.Color();
export class Khoi {
  constructor() { this.loai = {}; }
  them(loai, geo, m = '#ffffff', mt = null) {
    const L = this.loai[loai] || (this.loai[loai] = { p: [], n: [], u: [], c: [], i: [] });
    const P = geo.attributes.position, N = geo.attributes.normal, T = geo.attributes.uv, C = geo.attributes.color, goc = L.p.length / 3;
    if (mt) _n.getNormalMatrix(mt);
    _c.set(m);
    for (let k = 0; k < P.count; k++) {
      _v.fromBufferAttribute(P, k); if (mt) _v.applyMatrix4(mt); L.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, k); if (mt) _v.applyMatrix3(_n).normalize(); L.n.push(_v.x, _v.y, _v.z);
      T ? L.u.push(T.getX(k), T.getY(k)) : L.u.push(0, 0);
      C ? L.c.push(_c.r * C.getX(k), _c.g * C.getY(k), _c.b * C.getZ(k)) : L.c.push(_c.r, _c.g, _c.b);
    }
    const dao = mt && mt.determinant() < 0;
    if (geo.index) { const I = geo.index.array; for (let k = 0; k < I.length; k += 3) dao ? L.i.push(goc + I[k], goc + I[k + 2], goc + I[k + 1]) : L.i.push(goc + I[k], goc + I[k + 1], goc + I[k + 2]); }
    else for (let k = 0; k < P.count; k += 3) dao ? L.i.push(goc + k, goc + k + 2, goc + k + 1) : L.i.push(goc + k, goc + k + 1, goc + k + 2);
    return this;
  }
  hinh(loai) {
    const L = this.loai[loai]; if (!L) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(L.i), 1)); g.computeBoundingSphere(); return g;
  }
  luoi(vatLieu, bong = true) {
    const nhom = new THREE.Group();
    for (const k of Object.keys(this.loai)) { const m = new THREE.Mesh(this.hinh(k), vatLieu[k]); m.castShadow = bong && k !== 'kinh'; m.receiveShadow = true; m.name = k; nhom.add(m); }
    this.loai = {}; return nhom;
  }
}

/** Vật liệu cho từng loại khối. suong=false dùng ngoài vũ trụ. */
export function boVatLieu({ suong = true, toi = .35, denCua = .9 } = {}) {
  const v = van(), S = THREE.MeshStandardMaterial, b = { vertexColors: true, fog: suong };
  const k = {
    da: new S({ ...b, ...v.da, roughness: .92 }),
    lat: new S({ ...b, ...v.lat, roughness: .9 }),
    ngoi: new S({ ...b, ...v.ngoi, roughness: .55, metalness: .05, side: THREE.DoubleSide }),
    go: new S({ ...b, ...v.go, roughness: .7, emissive: '#ffffff', emissiveMap: v.den, emissiveIntensity: denCua }),
    tron: new S({ ...b, roughness: .68, side: THREE.DoubleSide }),
    vang: new S({ ...b, normalMap: v.dong.normalMap, normalScale: new THREE.Vector2(.5, .5), roughness: .32, metalness: .92, side: THREE.DoubleSide }),
    ngoiVang: new S({ ...b, normalMap: v.ngoi.normalMap, roughness: .3, metalness: .9, side: THREE.DoubleSide }),
    dong: new S({ ...b, ...v.dong, roughness: .5, metalness: .75 }),
    vay: new S({ ...b, ...v.vay, roughness: .34, metalness: .62 }),
    sat: new S({ ...b, roughness: .45, metalness: .85 }),
    ngoc: new THREE.MeshPhysicalMaterial({ ...b, roughness: .22, metalness: 0, clearcoat: .7, clearcoatRoughness: .2, emissive: '#ffffff', emissiveIntensity: toi * .12 }),
    kinh: new S({ ...b, roughness: .06, metalness: .55, transparent: true, opacity: .72, side: THREE.DoubleSide }),
    sang: new THREE.MeshBasicMaterial({ ...b, side: THREE.DoubleSide, toneMapped: true }),
  };
  if (suong) for (const t in k) gan(k[t], null, t);
  return k;
}
