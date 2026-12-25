// Dựng một cảnh bước vào: địa hình thật từ bản đồ cao độ, trời, mây, nước, thác, rừng, cỏ, kiến trúc.
import * as THREE from 'three';
import { CO, U, M, kep, muot, mau, nhe, gan, vlRieng, anh, van, ngauNhien, Khoi, boVatLieu, GLSL_SUONG } from './nen-tang.js';
import { Dung, mt, mauNha } from './kien-truc.js';

const PI = Math.PI;

/* ================= Đọc bản đồ cao độ ================= */
async function docAnh(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('Không tải được ' + url); const b = await r.blob(); let im;
  try { im = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (_) { im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); }
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height);
}
const nhuong = () => new Promise(r => setTimeout(r, 0));

export async function taiDiaHinh(id) {
  const [j, h, m] = await Promise.all([fetch(`dl/canh/${id}.json`).then(r => r.json()), docAnh(`dl/canh/${id}.png`), docAnh(`dl/canh/${id}-m.jpg`)]);
  const n = j.n, H = new Float32Array(n * n), K = (j.max - j.min) / 65535; for (let i = 0; i < n * n; i++) H[i] = j.min + (h.data[i * 4] * 256 + h.data[i * 4 + 1]) * K;
  const o = CO / n, f = t => { t = ((t % (2 * n)) + 2 * n) % (2 * n); return t >= n ? 2 * n - 1 - t : t; };
  const cao = (x, z) => { const u = (x + CO / 2) / o - .5, v = (z + CO / 2) / o - .5, a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b, i = f(a), i2 = f(a + 1), k = f(b), k2 = f(b + 1); return M(M(H[k * n + i], H[k * n + i2], s), M(H[k2 * n + i], H[k2 * n + i2], s), t); };
  const mat = (x, z) => { const a = Math.min(n - 1, Math.max(0, Math.floor((x + CO / 2) / o))), b = Math.min(n - 1, Math.max(0, Math.floor((z + CO / 2) / o))), k = (b * n + a) * 4; return [m.data[k] / 255, m.data[k + 1] / 255, m.data[k + 2] / 255]; };
  return { n, o, H, cao, mat, mask: m, min: j.min, max: j.max };
}

/** Bóng núi và độ thoáng (che khuất trời) nướng một lần cho hướng nắng của cảnh. */
function nuongBong(dh, nang, day) {
  const { n, H, o } = dh, B = new Uint8Array(n * n * 4), ht = Math.hypot(nang.x, nang.z) || 1e-3, dx = nang.x / ht, dz = nang.z / ht, doc = nang.y / ht;
  const L = [], S = 4; // bản mờ để ước độ thoáng
  for (const s of [3, 9, 24]) { const a = new Float32Array(n * n), t = new Float32Array(n * n); for (let y = 0; y < n; y++) { let q = 0; for (let x = -s; x <= s; x++) q += H[y * n + Math.min(n - 1, Math.max(0, x))]; for (let x = 0; x < n; x++) { t[y * n + x] = q / (2 * s + 1); q += H[y * n + Math.min(n - 1, x + s + 1)] - H[y * n + Math.max(0, x - s)]; } } for (let x = 0; x < n; x++) { let q = 0; for (let y = -s; y <= s; y++) q += t[Math.min(n - 1, Math.max(0, y)) * n + x]; for (let y = 0; y < n; y++) { a[y * n + x] = q / (2 * s + 1); q += t[Math.min(n - 1, y + s + 1) * n + x] - t[Math.max(0, y - s) * n + x]; } } L.push([a, s * o]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, h = Math.max(H[i], day); let sang = 1; for (let d = 1.5, k = 0; k < 46; k++) { const X = x + dx * d, Y = y + dz * d; if (X < 0 || Y < 0 || X >= n - 1 || Y >= n - 1) break; const a = X | 0, b = Y | 0, s = X - a, t = Y - b, q = b * n + a, g = (H[q] * (1 - s) + H[q + 1] * s) * (1 - t) + (H[q + n] * (1 - s) + H[q + n + 1] * s) * t, v = (h + 2 + d * o * doc - g) / (d * o * .05 + 2); if (v < sang) { sang = v; if (v <= 0) break; } d *= 1.085; d += .55; }
    let ao = 1; for (const [a, r] of L) ao -= kep((a[i] - h) / r * .55, -.12, .34); B[i * 4] = muot(0, 1, sang) * 255; B[i * 4 + 1] = kep(ao) * 255; B[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(B, n, n); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; t.data = B; return t;
}
/** Ảnh cao độ + pháp tuyến (số thực 16 bit) cho shader. */
function anhCao(dh) {
  const { n, H, o } = dh, A = new Uint16Array(n * n * 4), hf = THREE.DataUtils.toHalfFloat;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, a = H[y * n + Math.min(n - 1, x + 1)] - H[y * n + Math.max(0, x - 1)], b = H[Math.min(n - 1, y + 1) * n + x] - H[Math.max(0, y - 1) * n + x], nx = -a / (2 * o), nz = -b / (2 * o), l = Math.hypot(nx, 1, nz); A[i * 4] = hf(nx / l); A[i * 4 + 1] = hf(nz / l); A[i * 4 + 2] = hf(kep(H[i], -2000, 4000)); A[i * 4 + 3] = hf(1); }
  const t = new THREE.DataTexture(A, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; return t;
}

/* ================= Trời ================= */
const GLSL_TROI = `
uniform vec3 uDinh, uGiua, uChan; uniform vec4 uMay; uniform vec3 uMaySang, uMayToi; uniform sampler2D tMay; uniform float uThoiGian; uniform float uSao; uniform sampler2D tNen;
vec3 nenTroi(vec3 d){
  float y = d.y; vec3 c = mix(uGiua, uDinh, smoothstep(.12, .85, y)); c = mix(uChan, c, smoothstep(-.02, .28, y)); c = mix(c, mauSuong(d), smoothstep(.11, -.02, y) * (uSao > 0. && uMay.x <= 0. ? .35 : 1.));
  float s = max(dot(d, uMatTroi), 0.); c += uSuongNang * (pow(s, 8.) * .22 + pow(s, 64.) * .4);
  if (uSao > 0.) { vec2 uv = vec2(atan(d.x, d.z) / 6.2831853 + .5, asin(clamp(d.y, -1., 1.)) / 3.14159265 + .5); vec3 n = texture2D(tNen, uv).rgb; c = mix(c, c * .35 + n * 1.9, uSao * (uMay.x > 0. ? smoothstep(-.35, .45, y) : 1.)); }
  return c; }`;
function lamTroi(c, tMay, tNen) {
  const g = new THREE.SphereGeometry(1, 48, 32), u = { uDinh: { value: mau(c.dinh) }, uGiua: { value: mau(c.giua) }, uChan: { value: mau(c.chan) }, uMay: { value: new THREE.Vector4(c.may ?? .5, c.mayMem ?? .3, c.gio ?? .004, c.mayCo ?? 1) }, uMaySang: { value: mau(c.maySang || '#ffd9a8') }, uMayToi: { value: mau(c.mayToi || '#8a5a48') }, tMay: { value: tMay }, tNen: { value: tNen }, uSao: { value: c.sao || 0 }, uDia: { value: c.dia ?? 1 } };
  const m = new THREE.Mesh(g, vlRieng({ uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: true,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uNang; uniform float uDia; ${GLSL_SUONG} ${GLSL_TROI}
    void main(){ vec3 d = normalize(vD); vec3 c = nenTroi(d); float s = max(dot(d, uMatTroi), 0.);
      float dia = smoothstep(.99955, .99985, s) * uDia; c += uNang * dia * 2.6 + uNang * pow(s, 900.) * .5 * uDia;
      if (d.y > .015 && uMay.x > 0.) for (int i = 0; i < 2; i++) { float f = float(i); vec2 uv = d.xz / (d.y + .10 + f * .05) * (.11 + f * .07) * uMay.w; uv += uThoiGian * uMay.z * vec2(1., .35) * (1. + f * .6) + f * .37;
        vec3 q = texture2D(tMay, uv).rgb; vec3 q2 = texture2D(tMay, uv * 3.1 + .2).rgb; float m = q.r * .82 + q2.g * .26 - .08; float a = smoothstep(1. - uMay.x, 1. - uMay.x + uMay.y, m) * smoothstep(.015, .16, d.y) * (1. - f * .35);
        vec2 huong = normalize(uMatTroi.xz + 1e-3) * .018; float t2 = texture2D(tMay, uv + huong).r; float sang = clamp(.55 + (q.r - t2) * 3.2 + pow(s, 6.) * .7, 0., 1.6); vec3 mc = mix(uMayToi, uMaySang, sang) + uNang * pow(s, 14.) * .35 * (1. - m); c = mix(c, mc, a * .92); }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = -10; m.name = 'troi'; m.userData.u = u; return m;
}

/* ================= Đất ================= */
function vlDat(d, T, tCao, tMask, tVe, nuoc) {
  const c3 = s => ({ value: mau(s) });
  const u = { tCao: { value: tCao }, tMask: { value: tMask }, tVe: { value: tVe }, tCt: { value: T.ct }, tPh: { value: T.ph }, tLat: { value: van().lat.map }, uDa1: c3(d.da1), uDa2: c3(d.da2), uDat: c3(d.dat), uSoi: c3(d.soi || d.dat), uCo1: c3(d.co1), uCo2: c3(d.co2), uRung: c3(d.rung || d.co1), uLatM: c3(d.lat || '#cbb898'), uDuong: c3(d.duong || d.soi || d.dat), uTuyetM: c3(d.tuyetMau || '#f4ead8'), uP: { value: new THREE.Vector4(d.co ?? 1, d.tuyet ?? 9999, nuoc ?? -9999, d.lop ?? .05) }, uVung: { value: new THREE.Vector4(...(d.vung ? d.vung.slice(0, 3) : [0, 0, 0]), 0) }, uVungM: { value: mau(d.vung ? d.vung[3] : '#000') }, uP2: { value: new THREE.Vector4(d.catDay ?? -9999, d.docDa ?? .3, d.uot ?? .5, d.vanDa ?? 1) } };
  const v = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 1, metalness: 0 });
  gan(v, sh => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = `uniform sampler2D tCao, tMask, tVe, tCt, tPh, tLat; uniform vec3 uDa1, uDa2, uDat, uSoi, uCo1, uCo2, uRung, uLatM, uDuong, uTuyetM; uniform vec4 uP, uP2, uVung; uniform vec3 uVungM; vec3 nDat; float nham;\n` + sh.fragmentShader
      .replace('#include <map_fragment>', `
      vec2 oz = mod(floor(uvB), 2.); vec2 dau = 1. - 2. * oz; vec4 tc = texture2D(tCao, uvB); float cao = wP.y;
      vec3 nW = vec3(tc.x * dau.x, 0., tc.y * dau.y); nW.y = sqrt(max(.02, 1. - dot(nW.xz, nW.xz))); nW = normalize(nW);
      if (cao < uP2.x) discard;
      vec3 mk = texture2D(tMask, uvB).rgb; vec4 ve = texture2D(tVe, wP.xz / uCo + .5) * step(abs(wP.x), uCo * .5) * step(abs(wP.z), uCo * .5);
      float xa = length(vFogW); float gan1 = smoothstep(420., 40., xa);
      vec3 nx = texture2D(tCt, wP.xz / 510.).rgb; vec3 n2 = texture2D(tCt, wP.zx / 97. + .3).rgb;
      vec3 b = pow(abs(nW), vec3(5.)); b /= b.x + b.y + b.z;
      vec2 uX = wP.zy / 46., uY = wP.xz / 46., uZ = wP.xy / 46.;
      vec3 cx = texture2D(tCt, uX).rgb, cy = texture2D(tCt, uY).rgb, cz = texture2D(tCt, uZ).rgb;
      float da = cx.r * b.x + cy.r * b.y + cz.r * b.z; vec3 ph = vec3(0.);
      vec2 px = texture2D(tPh, uX).xy * 2. - 1., py = texture2D(tPh, uY).xy * 2. - 1., pz = texture2D(tPh, uZ).xy * 2. - 1.;
      ph = vec3(0., px.y, px.x) * b.x + vec3(py.x, 0., py.y) * b.y + vec3(pz.x, pz.y, 0.) * b.z;
      float coS = cy.g, datS = cy.b;
      #ifndef NHE
      if (gan1 > 0.) { vec3 ex = texture2D(tCt, uX * 6.7).rgb, ey = texture2D(tCt, uY * 6.7).rgb, ez = texture2D(tCt, uZ * 6.7).rgb; float d2 = ex.r * b.x + ey.r * b.y + ez.r * b.z; da = mix(da, da * (.45 + d2 * 1.1), gan1); coS = mix(coS, coS * (.4 + ey.g * 1.2), gan1); datS = mix(datS, datS * (.45 + ey.b * 1.1), gan1);
        vec2 qx = texture2D(tPh, uX * 6.7).xy * 2. - 1., qy = texture2D(tPh, uY * 6.7).xy * 2. - 1., qz = texture2D(tPh, uZ * 6.7).xy * 2. - 1.; ph += (vec3(0., qx.y, qx.x) * b.x + vec3(qy.x, 0., qy.y) * b.y + vec3(qz.x, qz.y, 0.) * b.z) * gan1 * .8; }
      #endif
      float doc = 1. - nW.y; float lop = sin(cao * uP.w + nx.r * 7. + n2.r * 2.2) * .5 + .5;
      vec3 mDa = mix(uDa1, uDa2, clamp(lop * .62 + nx.g * .5 - .06, 0., 1.)) * (.42 + da * 1.05);
      vec3 mDat = mix(uDat, uSoi, clamp(nx.b * 1.3 - .25, 0., 1.)) * (.55 + datS * .85);
      vec3 mCo = mix(uCo1, uCo2, clamp(nx.r * .9 + n2.g * .5 - .2, 0., 1.)) * (.5 + coS * .95);
      float wDa = smoothstep(uP2.y * .55, uP2.y * 1.15, doc + (n2.r - .5) * .16 + (da - .5) * .1);
      float wCo = uP.x * smoothstep(.36, .13, doc + (n2.g - .5) * .14) * smoothstep(.25, .6, nx.g * .55 + .45 * (1. - mk.g) + .22);
      vec3 c = mix(mDat, mCo, clamp(wCo, 0., 1.)); c = mix(c, uRung * (.45 + coS * .8), clamp(mk.b * 1.15 - .05, 0., 1.) * .85 * step(.01, uP.x)); c = mix(c, mDat * 1.02, mk.g * (1. - wDa) * .45 * (1. - mk.b)); c = mix(c, mDa, wDa);
      if (uVung.z > 0.) { float vg = smoothstep(uVung.z, uVung.z * .62, distance(wP.xz, uVung.xy) + (nx.r - .5) * 420.); c = mix(c, uVungM * (.42 + da * .6 + datS * .5) * mix(.8, 1.2, lop), vg * .9); }
      c *= 1. - mk.r * .30 * uP2.z;
      float tu = smoothstep(uP.y - 60., uP.y + 90., cao + (n2.r - .5) * 170.) * smoothstep(.62, .3, doc); c = mix(c, uTuyetM * (.8 + datS * .28), tu);
      float bo = smoothstep(9., 0., cao - uP.z); c = mix(c, uSoi * .55 * (.7 + datS * .6), bo * .75);
      nham = mix(.97, .8, wDa); nham = mix(nham, .35, smoothstep(3., .2, cao - uP.z) * .8);
      #ifdef CO_VE
      if (ve.r + ve.g > .02) { vec3 lt = texture2D(tLat, wP.xz / 13.).rgb; vec3 lt2 = texture2D(tLat, wP.xz / 61. + .2).rgb; float bien = smoothstep(.25, .62, ve.r + (n2.b - .5) * .35); c = mix(c, uDuong * (.55 + datS * .75), bien); float bl = smoothstep(.3, .55, ve.g + (n2.b - .5) * .2); c = mix(c, uLatM * (.35 + lt.g * 1.0) * (.75 + lt2.g * .45), bl); nham = mix(nham, .82, bl); ph *= 1. - bl * .75; }
      #endif
      float k = uP2.w * mix(.38, .95, wDa) * (1. - tu * .6) * smoothstep(5200., 300., xa); nDat = normalize(nW + ph * k);
      diffuseColor.rgb = c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = nham;')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(nDat, 0.)).xyz); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;')
      .replace('#include <normal_fragment_maps>', '');
  }, 'dat' + (nhe ? 'nhe' : '') + 'v3');
  v.defines.CO_VE = 1; if (nhe) v.defines.NHE = 1; v.userData.u = u; return v;
}
function luoiDat(dh, buoc, co = CO, dx = 0, dz = 0, phong = 1) { // lưới ô vuông; phong>1: mảnh rìa thưa hơn
  const n = Math.round(dh.n / buoc) * phong, g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * (n + 1) * 3), I = new Uint32Array(n * n * 6); let k = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = dx + (i / n - .5) * co, z = dz + (j / n - .5) * co; P[k++] = x; P[k++] = dh.cao(x, z); P[k++] = z; }
  k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if ((i + j) % 2) { I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = d; } else { I[k++] = a; I[k++] = c; I[k++] = d; I[k++] = a; I[k++] = d; I[k++] = b; } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}

/* ================= Nước ================= */
function lamNuoc(y, c, T, troi, tCao, sau = {}) {
  const L = CO * 3, g = new THREE.PlaneGeometry(L, L, 1, 1); g.rotateX(-PI / 2); g.translate(0, y, 0);
  const u = { ...troi.userData.u, tNuoc: { value: T.nuoc }, tCao: { value: tCao }, uNong: { value: mau(c.nong) }, uSau: { value: mau(c.sau) }, uNuoc: { value: new THREE.Vector4(y, c.duc ?? 14, c.song ?? 1, c.bot ?? 1) }, uThung: { value: new THREE.Vector4(...(c.thung || [0, 0, 0]), c.soi ?? 1) } };
  const m = new THREE.Mesh(g, vlRieng({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec3 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }',
    fragmentShader: `varying vec3 vW; uniform sampler2D tNuoc, tCao; uniform vec3 uNong, uSau, uNang; uniform vec4 uNuoc, uThung; uniform float uCo; ${GLSL_SUONG} ${GLSL_TROI}
    void main(){ if (distance(vW.xz, uThung.xy) < uThung.z) discard; vec3 w = vW - cameraPosition; float l = length(w); vec3 v = w / l; float t = uThoiGian; float day = texture2D(tCao, vW.xz / uCo + .5).z; float sau = uNuoc.x - day; if (sau < -.6) discard;
      vec2 a = texture2D(tNuoc, vW.xz / 31. + t * vec2(.012, .008)).xy + texture2D(tNuoc, vW.zx / 73. - t * vec2(.006, .009)).xy + texture2D(tNuoc, vW.xz / 331. + t * .002).xy; vec2 nn = (a / 3. * 2. - 1.) * uNuoc.z * .55 * mix(1., .35, smoothstep(200., 2600., l)); vec3 n = normalize(vec3(nn.x, 1., nn.y));
      float f = .035 + .965 * pow(1. - max(dot(-v, n), 0.), 5.); vec3 r = reflect(v, n); r.y = abs(r.y) + .02; vec3 tr = nenTroi(normalize(r)); vec3 cl = texture2D(tMay, r.xz / (r.y + .1) * .11 * uMay.w + t * uMay.z * vec2(1., .35)).rgb; tr = mix(tr, mix(uMayToi, uMaySang, .6), smoothstep(1. - uMay.x, 1. - uMay.x + uMay.y, cl.r) * .5 * step(.001, uMay.x));
      float d = 1. - exp(-max(sau, 0.) / uNuoc.y); vec3 than = mix(uNong, uSau, d) * (dot(uNang, vec3(.3)) * .22 + .35); vec3 c = mix(than, tr * uThung.w, clamp(f, 0., .92));
      vec3 h = normalize(uMatTroi - v); c += uNang * (pow(max(dot(n, h), 0.), 420.) * 2.2 * uNuoc.z + pow(max(dot(n, h), 0.), 60.) * .07); c = min(c, vec3(1.9, 1.7, 1.5));
      float bt = texture2D(tNuoc, vW.xz / 17. + t * .02).z; float b = smoothstep(3.2, .2, sau + sin(t * .8 + (vW.x + vW.z) * .06) * .7) * smoothstep(.35, .75, bt + .1) * uNuoc.w; c = mix(c, vec3(1., .95, .86) * (dot(uNang, vec3(.25)) + .1), b * .6);
      float al = mix(.35, .97, smoothstep(0., 7., sau)); al = max(al, f); gl_FragColor = vec4(phuSuong(c, w), max(al, b * .7) * smoothstep(-.6, .3, sau));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.renderOrder = 2; m.name = 'nuoc'; return m;
}

/* ================= Thác ================= */
function lamThac(dh, D, rong, T) { // D: các điểm [x,z] từ đỉnh xuống chân; độ cao bám địa hình
  const c = new THREE.CatmullRomCurve3(D.map(([x, z, y]) => new THREE.Vector3(x, y ?? 0, z))), n = 110, P = [], Uv = [], I = []; let dai = 0;
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), s = new THREE.Vector3(-t.z, 0, t.x).normalize(), W = rong * 1.7 * (1 + i / n * .5); for (let j = 0; j <= 10; j++) { const q = (j / 10 - .5), x = p.x + s.x * q * W, z = p.z + s.z * q * W, h = (() => { let m = dh.cao(x, z); for (const [e, f] of [[11, 0], [-11, 0], [0, 11], [0, -11], [7, 7], [-7, 7], [7, -7], [-7, -7]]) m = Math.max(m, dh.cao(x + e, z + f)); return m; })() + 2.4 + (1 - 4 * q * q) * 2.2; P.push(x, D[0].length > 2 ? p.y : h, z); Uv.push(j / 10, 0); } }
  // giữ nước luôn chảy xuống
  for (let i = 1; i <= n; i++) for (let j = 0; j <= 10; j++) { const a = (i * 11 + j) * 3 + 1, b = ((i - 1) * 11 + j) * 3 + 1; if (P[a] > P[b]) P[a] = P[b]; }
  // chiều dài đo theo mặt nước thật để vân nước không bị kéo giãn trên vách dựng
  dai = 0; for (let i = 1; i <= n; i++) { const a = (i * 11 + 5) * 3, b = a - 33; dai += Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]); for (let j = 0; j <= 10; j++) Uv[(i * 11 + j) * 2 + 1] = dai; }
  for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) { const a = i * 11 + j, b = a + 1, e = a + 11, f = e + 1; I.push(a, e, b, b, e, f); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Uv, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, vlRieng({ uniforms: { tMay: { value: T.may } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU = uv; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; varying vec3 vW; uniform sampler2D tMay; uniform float uThoiGian; uniform vec3 uNang, uNen; ${GLSL_SUONG}
    void main(){ float m = vU.y, t = uThoiGian, x = vU.x + (texture2D(tMay, vec2(.31, m / 420. - t * .03)).r - .5) * .16;
      // ba lớp dải nước: rộng chảy chậm, vừa, sợi nhỏ rơi nhanh; chỗ thưa lộ vách đá
      float a = texture2D(tMay, vec2(x * 1.1, m / 460. - t * .1)).r, b = texture2D(tMay, vec2(x * 3.1 + .3, m / 210. - t * .2)).g, e = texture2D(tMay, vec2(x * 7. + .7, m / 105. - t * .36)).b;
      float loi = exp(-pow((x - .5) / .19, 2.)), d = loi * 1.34 + (a - .5) * 1.5 + (b - .5) * 1.2 + (e - .5) * .9 - .42; float day = smoothstep(0., .5, d) * smoothstep(0., .08, vU.x) * smoothstep(1., .92, vU.x);
      float sang = smoothstep(.34, .68, a * .24 + b * .36 + e * .4); sang = mix(sang, 1., (1. - smoothstep(.05, .5, d)) * .5); vec3 c = mix(vec3(.42, .48, .48), vec3(1., .98, .94), sang) * (uNang * .19 + uNen * .95); gl_FragColor = vec4(phuSuong(c, vW - cameraPosition), day * mix(.55, .97, sang) * smoothstep(4., 46., m));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.renderOrder = 3; m.name = 'thac'; return m;
}

/* ================= Khói mây dạng tấm mềm ================= */
export function lamKhoi(ds, T, { mau: m = '#ffe2c0', toi = '#a8705a', do: dam = .5, troi = 6 } = {}) { // ds: [x,y,z,cỡ,dẹt]
  const n = ds.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const A = new Float32Array(n * 4), B = new Float32Array(n * 2), R = ngauNhien(n + 3); ds.forEach((d, i) => { A.set(d.slice(0, 4), i * 4); B[i * 2] = d[4] ?? .5; B[i * 2 + 1] = R(); }); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 2));
  const me = new THREE.Mesh(g, vlRieng({ uniforms: { tMay: { value: T.may }, uM1: { value: mau(m) }, uM2: { value: mau(toi) }, uD: { value: new THREE.Vector2(dam, troi) } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 iA; attribute vec2 iB; varying vec2 vU; varying vec3 vW; varying float vR, vG; uniform float uThoiGian; uniform vec2 uD; void main(){ vec3 p = iA.xyz; p.x += sin(uThoiGian * .05 + iB.y * 6.28) * uD.y * 4.; p.y += sin(uThoiGian * .11 + iB.y * 9.) * uD.y * .4; vec4 v = viewMatrix * vec4(p, 1.); vG = smoothstep(iA.w * .25, iA.w * 1.1, -v.z); v.xy += position.xy * vec2(iA.w, iA.w * iB.x); vU = position.xy; vR = iB.y; vW = (inverse(viewMatrix) * v).xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vW; varying float vR, vG; uniform sampler2D tMay; uniform vec3 uM1, uM2, uNang, uNen; uniform vec2 uD; uniform float uThoiGian; ${GLSL_SUONG}
    void main(){ float r = length(vU); vec2 uv = vU * .17 + vec2(vR * 3.7, vR * 1.9) + uThoiGian * .0016; vec3 q = texture2D(tMay, uv).rgb; float a = smoothstep(1., .1, r) * smoothstep(.22, .85, q.r * .8 + q.g * .35 + (.5 - r) * .45); if (a < .004) discard;
      float s = clamp(.5 + vU.y * .55 + (q.b - .5) * .8, 0., 1.); vec3 v = normalize(vW - cameraPosition); float g = pow(max(dot(v, uMatTroi), 0.), 5.); vec3 c = mix(uM2 * (uNen * .9 + uNang * .05), uM1 * (uNang * .27 + uNen * .5), s) + uNang * g * .14; gl_FragColor = vec4(phuSuong(c, vW - cameraPosition), a * uD.x * vG);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); me.frustumCulled = false; me.renderOrder = 5; me.name = 'khoi'; return me;
}

/* ================= Cây ================= */
function lamCay(ds, T, { rung = 1, sang = 1 } = {}) { // ds: [x,y,z,cao,loại 0..3,sắc 0..1,bóng]
  const n = ds.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const A = new Float32Array(n * 4), B = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = ds[i]; A[i * 4] = d[0]; A[i * 4 + 1] = d[1]; A[i * 4 + 2] = d[2]; A[i * 4 + 3] = d[3]; B[i * 3] = d[4]; B[i * 3 + 1] = d[5]; B[i * 3 + 2] = d[6]; } g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 3));
  const m = new THREE.Mesh(g, vlRieng({ uniforms: { tCay: { value: T.cay }, uS: { value: new THREE.Vector4(rung, sang, 0, 0) }, uSac1: { value: mau(T.sac1 || '#ffffff') }, uSac2: { value: mau(T.sac2 || '#ffffff') } }, side: THREE.DoubleSide, alphaToCoverage: !nhe,
    vertexShader: `attribute vec4 iA; attribute vec3 iB; varying vec2 vU; varying vec3 vW, vN; varying vec2 vS; uniform float uThoiGian; uniform vec4 uS;
    void main(){ vec3 g = iA.xyz; vec3 v = cameraPosition - g; float d = length(v.xz); vec2 f = v.xz / max(d, .1); vec3 ph = vec3(f.y, 0., -f.x); float ng = clamp(v.y / max(length(v), 1.), 0., 1.); vec3 tr = normalize(vec3(-f.x * ng * .8, 1. - ng * .45, -f.y * ng * .8));
      float lat = fract(iB.y * 7.13) > .5 ? 1. : -1.; vec3 p = g + ph * position.x * iA.w * lat + tr * position.y * iA.w * 1.; p.xz += sin(uThoiGian * 1.1 + g.x * .05 + g.z * .03) * position.y * position.y * iA.w * .012 * uS.x; vW = p; vN = normalize(ph * position.x * lat * 1.5 + vec3(f.x, 0., f.y) * .55 + vec3(0., (position.y - .35) * 1.7, 0.)); vU = vec2((uv.x + mod(iB.x, 2.)) * .5, (uv.y + (iB.x < 1.5 ? 1. : 0.)) * .5); vS = iB.yz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vW, vN; varying vec2 vS; uniform sampler2D tCay; uniform vec3 uNang, uNen, uNenDuoi, uSac1, uSac2; uniform vec4 uS; ${GLSL_SUONG}
    void main(){ vec4 t = texture2D(tCay, vU); float w = fwidth(t.a) + 1e-4; float a = clamp((t.a - .38) / w + .5, 0., 1.);
      #ifdef ALPHA_TO_COVERAGE
        if (a < .02) discard;
      #else
        if (t.a < .4) discard;
      #endif
      vec3 n = normalize(vN); float l = clamp(dot(n, uMatTroi) * .7 + .3, 0., 1.); vec3 v = normalize(vW - cameraPosition); float xuyen = pow(max(dot(v, uMatTroi), 0.), 3.) * .5; vec3 c = pow(t.rgb, vec3(2.2)) * mix(uSac1, uSac2, vS.x) * uS.y; c *= uNang * .318 * (l + xuyen) * vS.y + mix(uNenDuoi, uNen, n.y * .5 + .5); gl_FragColor = vec4(phuSuong(c, vW - cameraPosition), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.name = 'cay'; return m;
}
/** Cỏ và sỏi quấn quanh người xem, luôn mọc trên đất. */
function lamCo(tCao, tMask, tVe, c1, c2, y0, manh) {
  const n = nhe ? 14000 : 64000, R = ngauNhien(4), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .12, 1, 0, -.12, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; const A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([R(), R(), R(), R()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4));
  const m = new THREE.Mesh(g, vlRieng({ uniforms: { tCao: { value: tCao }, tMask: { value: tMask }, tVe: { value: tVe }, uC1: { value: mau(c1) }, uC2: { value: mau(c2) }, uQ: { value: new THREE.Vector4(nhe ? 34 : 58, manh, y0 ?? -9999, 0) } }, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 iA; uniform sampler2D tCao, tMask, tVe; uniform vec4 uQ; uniform float uCo, uThoiGian; varying vec3 vW; varying vec2 vS; varying float vB; uniform sampler2D uBong;
    void main(){ float L = uQ.x * 2.; vec2 p = iA.xy * L; p = p + floor((cameraPosition.xz - p) / L + .5) * L; vec2 uv = p / uCo + .5; vec4 t = texture2D(tCao, uv); vec4 v = texture2D(tVe, uv); vec3 mk = texture2D(tMask, uv).rgb; float d = distance(p, cameraPosition.xz); float ny = sqrt(max(0., 1. - dot(t.xy, t.xy)));
      float s = smoothstep(uQ.x, uQ.x * .55, d) * smoothstep(.8, .92, ny) * (1. - smoothstep(.1, .35, v.r + v.g)) * step(uQ.z + 1.5, t.z) * step(abs(p.x), uCo * .5) * step(abs(p.y), uCo * .5) * smoothstep(60., 25., cameraPosition.y - t.z); float cum = sin(p.x * .31) * sin(p.y * .27) * .5 + .5; s *= step(iA.z, uQ.y * (.35 + cum)); float h = (.22 + iA.w * iA.w * .62) * s; float g = iA.z * 37.; vec2 e = vec2(cos(g), sin(g)); vec3 q = vec3(p.x, t.z, p.y); q.xz += e * position.x * .052 * step(.01, s); q.y += position.y * h - .05; float gio = sin(uThoiGian * 1.7 + p.x * .22 + p.y * .13) * .16 + .08; q.xz += (e.yx * (iA.w - .5) * .7 + vec2(gio)) * position.y * position.y * h; vW = q; vS = vec2(position.y, iA.z / max(uQ.y, .1)); vB = texture2D(uBong, uv).r; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `varying vec3 vW; varying vec2 vS; varying float vB; uniform vec3 uC1, uC2, uNang, uNen; ${GLSL_SUONG} void main(){ vec3 v = normalize(vW - cameraPosition); vec3 c = mix(uC1, uC2, vS.y) * (.35 + vS.x * .9); c *= uNang * .3 * vB * (.65 + pow(max(dot(v, uMatTroi), 0.), 3.)) + uNen; gl_FragColor = vec4(phuSuong(c, vW - cameraPosition), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.name = 'co'; return m;
}
/** Đàn chim, tiên hạc. */
export function lamChim(cx, cy, cz, n, r, m = '#fff6e6', co = 3) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .7, 0, 0, -.6, 1.5, 0, -.25, 0, 0, .7, -1.5, 0, -.25, 0, 0, -.6], 3)); g.instanceCount = n; const R = ngauNhien(n), A = new Float32Array(n * 4); for (let i = 0; i < n; i++) A.set([R(), R(), R(), R()], i * 4); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4));
  const me = new THREE.Mesh(g, vlRieng({ uniforms: { uT: { value: new THREE.Vector4(cx, cy, cz, r) }, uC: { value: mau(m) }, uK: { value: co } }, side: THREE.DoubleSide, vertexShader: `attribute vec4 iA; uniform vec4 uT; uniform float uThoiGian, uK; varying vec3 vW; void main(){ float a = iA.x * 6.28 + uThoiGian * (.05 + iA.y * .04), R = uT.w * (.55 + iA.z * .6); vec3 c = uT.xyz + vec3(cos(a) * R, iA.w * 60. + sin(uThoiGian * .3 + iA.y * 9.) * 8., sin(a) * R); vec3 h = vec3(-sin(a), 0., cos(a)), s = vec3(cos(a), 0., sin(a)); float v = sin(uThoiGian * (4. + iA.y * 2.) + iA.x * 20.) * .55; vec3 p = c + (h * position.z + s * position.x + vec3(0., abs(position.x) * v, 0.)) * uK * (.7 + iA.w * .5); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 vW; uniform vec3 uC, uNang, uNen; ${GLSL_SUONG} void main(){ gl_FragColor = vec4(phuSuong(uC * (uNang * .22 + uNen), vW - cameraPosition), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); me.frustumCulled = false; me.name = 'chim'; return me;
}

/* ================= Cảnh hoàn chỉnh ================= */
const maiVe = (g, k) => (x, z) => [(x / CO + .5) * k, (z / CO + .5) * k];
export class Canh {
  constructor(ren) { this.ren = ren; this.s = null; }
  async mo(c, bo, bao = () => {}) { // c: dữ liệu cảnh, bo: bố trí cảnh
    this.dong(); bao(.05, 'Tải địa hình'); const [dh, ct, ph, tn, may, cay, nen] = await Promise.all([taiDiaHinh(c.id), anh('chi-tiet.jpg'), anh('phap.jpg'), anh('nuoc.jpg'), anh('may.jpg'), anh('cay.png', { lap: false }), bo.troi.sao ? anh('nen.jpg', { mauSac: true, di: 2 }) : null]);
    this.dh = dh; this.c = c; this.bo = bo; const s = this.s = new THREE.Scene(); this.dongDo = []; this.doi = []; const T = this.T = { ct, ph, nuoc: tn, may, cay, sac1: bo.cay?.sac1, sac2: bo.cay?.sac2 };
    bao(.4, 'Tính bóng núi'); await nhuong();
    // nắng
    const az = bo.nang.huong * PI / 180, el = bo.nang.cao * PI / 180, nang = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), cn = mau(bo.nang.mau), I = bo.nang.manh ?? 4;
    U.uMatTroi.value.copy(nang); U.uNang.value.copy(cn).multiplyScalar(I); U.uSuongXa.value.set(bo.suong.xa); U.uSuongNang.value.set(bo.suong.nang); U.uSuong.value.set(bo.suong.dac ?? .0004, bo.suong.goc ?? (c.nuoc ?? 0), bo.suong.giam ?? .006, bo.suong.deu ?? .00006);
    const nenC = mau(bo.nen || bo.troi.giua), nenD = mau(bo.nenDuoi || bo.dat.dat), Ia = bo.sangNen ?? 1; U.uNen.value.copy(nenC).multiplyScalar(.42 * Ia); U.uNenDuoi.value.copy(nenD).multiplyScalar(.3 * Ia);
    s.fog = new THREE.Fog('#000', 1, 2); const day = c.nuoc ?? dh.min; U.uBong.value = nuongBong(dh, nang, day); const tCao = anhCao(dh); U.uCao.value = tCao; this.bong = U.uBong.value.image.data;
    const d = this.den = new THREE.DirectionalLight(cn, I); d.castShadow = true; const Q = nhe ? 1024 : 2048; d.shadow.mapSize.set(Q, Q); d.shadow.bias = -.0006; d.shadow.normalBias = .9; this.tamBong = bo.tamBong ?? 330; const cs = d.shadow.camera; cs.left = cs.bottom = -this.tamBong; cs.right = cs.top = this.tamBong; cs.near = 10; cs.far = 2600; s.add(d, d.target); this.nang = nang; s.add(new THREE.HemisphereLight(nenC, nenD, 1.5 * Ia));
    const troi = this.troi = lamTroi(bo.troi, may, nen || may); s.add(troi);
    { const e = new THREE.Scene(), t2 = lamTroi({ ...bo.troi, dia: .0 }, may, nen || may), v = t2.material; v.vertexShader = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }'; v.depthTest = false; t2.scale.setScalar(20); e.add(t2); const p = new THREE.PMREMGenerator(this.ren); this.mt = p.fromScene(e, .02, .1, 60); p.dispose(); v.dispose(); s.environment = this.mt.texture; s.environmentIntensity = bo.phan ?? .55; }
    bao(.55, 'Dựng đất đá'); await nhuong();
    // tranh vẽ đường (đỏ) và sân lát (lục)
    const K = nhe ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = cv.height = K; const g = cv.getContext('2d'), P = maiVe(g, K); g.fillStyle = '#000'; g.fillRect(0, 0, K, K); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; const m1 = K / CO;
    for (const q of bo.duong || []) { g.strokeStyle = q.lat ? '#0f0' : '#f00'; g.lineWidth = Math.max(1.5, q.rong * m1); g.beginPath(); const D = q.d.map(p => P(...p)); g.moveTo(...D[0]); for (let i = 1; i < D.length - 1; i++) { const e = D[i], f = D[i + 1]; g.quadraticCurveTo(e[0], e[1], (e[0] + f[0]) / 2, (e[1] + f[1]) / 2); } g.lineTo(...D[D.length - 1]); g.stroke(); }
    for (const [x, z, r, nh = 1] of bo.san || []) { const [a, b] = P(x, z), e = g.createRadialGradient(a, b, r * m1 * .86, a, b, r * m1); e.addColorStop(0, `rgba(0,255,0,${nh})`); e.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = e; g.beginPath(); g.arc(a, b, r * m1, 0, 2 * PI); g.fill(); }
    this.ve = cv; const tVe = new THREE.CanvasTexture(cv); tVe.flipY = false; tVe.anisotropy = 4;
    const tMask = new THREE.DataTexture(new Uint8Array(dh.mask.data.buffer), dh.n, dh.n); tMask.minFilter = tMask.magFilter = THREE.LinearFilter; tMask.wrapS = tMask.wrapT = THREE.MirroredRepeatWrapping; tMask.needsUpdate = true;
    const vd = vlDat({ ...bo.dat, catDay: bo.catDay }, T, tCao, tMask, tVe, c.nuoc); const dat = this.dat = new THREE.Mesh(luoiDat(dh, nhe ? 2 : 1), vd); dat.receiveShadow = true; dat.name = 'dat'; s.add(dat);
    if (!bo.catDay) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) { const r = new THREE.Mesh(luoiDat(dh, nhe ? 16 : 6, CO, i * CO, j * CO), vd); r.name = 'ria'; s.add(r); }
    if (c.nuoc != null) s.add(lamNuoc(c.nuoc, bo.nuoc || { nong: '#8a9a78', sau: '#2c4a48' }, T, troi, tCao));
    bao(.7, 'Dựng cổng và kiến trúc'); await nhuong();
    // kiến trúc
    const k = new Khoi(), D = new Dung(k, 11), vl = this.vl = boVatLieu({ denCua: bo.denCua ?? 1.1 }), H = dh.cao, cong = c.cong, gy = H(cong[0], cong[1]), goc = Math.atan2(cong[2] - cong[0], cong[3] - cong[1]);
    this.goc = goc; this.gy = gy; D.congDa(cong[0], gy, cong[1], goc, bo.congMau || {});
    const ctx = { s, k, D, H, T, vl, c, dh, bong: this.bong, them: o => { s.add(o); return o; }, dong: f => this.dongDo.push(f), nha: (ds, kieu, o) => this.themNha(ds, kieu, o), thac: (d, r) => { const m = lamThac(dh, d, r, T); s.add(m); return m; }, khoi: (ds, o) => { const m = lamKhoi(ds, T, o); s.add(m); return m; }, la: (ds, o) => s.add(lamLa(ds, T, o)), canh: this, daRai: (o) => this.rai(o) };
    if (bo.dung) await bo.dung(ctx);
    const nh = k.luoi(vl); nh.name = 'kien-truc'; s.add(nh); this.themManSang(cong, gy, goc, bo.congMau?.w || 22);
    bao(.85, 'Trồng cây'); await nhuong(); this.trongCay(tMask, bo, T);
    if (bo.co) s.add(lamCo(tCao, tMask, tVe, bo.co[0], bo.co[1], c.nuoc, bo.co[2] ?? .6));
    if (bo.chim) for (const q of bo.chim) s.add(lamChim(...q));
    bao(.93, 'Sắp xong'); await nhuong(); return this;
  }
  /** Màn sáng trong lòng cổng: lối bước qua lại giữa vũ trụ và cảnh. */
  themManSang([x, z], y, g, w) {
    const h = 20 * .62, m = new THREE.Mesh(new THREE.PlaneGeometry(w * .5, h, 1, 1), vlRieng({ uniforms: { tMay: { value: this.T.may } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 vU; uniform sampler2D tMay; uniform float uThoiGian; void main(){ vec2 q = vU - .5; float r = length(q * vec2(1., 1.1)); float a = atan(q.y, q.x); float n = texture2D(tMay, vec2(a / 6.28 * 2. + r * .8 - uThoiGian * .02, r * .7 - uThoiGian * .04)).r; float e = smoothstep(0., .1, vU.x) * smoothstep(1., .9, vU.x) * smoothstep(1., .9, vU.y); gl_FragColor = vec4(mix(vec3(1., .62, .25), vec3(1., .9, .68), n) * (.14 + n * n * .55), e * .8);
        #include <colorspace_fragment>
      }` })); m.position.set(x, y + h / 2, z); m.rotation.y = g; m.renderOrder = 6; m.name = 'man-sang'; this.man = m; this.s.add(m);
  }
  /** Chữ khắc phát sáng nhẹ trên đá. */
  khacChu(chu, x, y, z, g, w, m = '#ffdc9a') {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 300; const q = cv.getContext('2d'); q.font = '700 190px Alegreya, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = m; q.fillText(chu, 512, 160, 1000);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .293), gan(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), null, 'chu')); o.position.set(x, y, z); o.rotation.y = g; o.renderOrder = 4; this.s.add(o); return o;
  }
  themNha(ds, kieu, o = {}) { // ds: [x,y,z,góc,tỉ lệ]
    if (!ds.length) return; const k = mauNha(kieu, o, Khoi), mm = new THREE.Matrix4(), cc = new THREE.Color();
    for (const l of Object.keys(k.loai)) { const m = new THREE.InstancedMesh(k.hinh(l), this.vl[l], ds.length); ds.forEach((d, i) => { mm.copy(mt(d[0], d[1], d[2], d[3], d[4] ?? 1)); m.setMatrixAt(i, mm); const q = .78 + ((i * 7919) % 97) / 97 * .4; m.setColorAt(i, cc.setRGB(q, q * .99, q * .97)); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = 'nha'; this.s.add(m); }
  }
  rai({ n = 200, trong = [0, 0, 1500], r = [1, 4], mau: m = '#8d7a64', loc = null, chim = .3, hat = 3, bet = .7 }) { // rải đá tảng
    const g = new THREE.IcosahedronGeometry(1, nhe ? 1 : 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), q = 1 + .24 * Math.sin(a * 3.3 + 1) * Math.cos(b * 2.9) + .16 * Math.sin(c * 5.7 + a * 4); p.setXYZ(i, a * q, b * q * bet, c * q); } g.computeVertexNormals();
    const R = ngauNhien(hat), me = new THREE.InstancedMesh(g, gan(new THREE.MeshStandardMaterial({ ...van().da, color: m, roughness: .95 }), null, 'da-rai'), n), cc = new THREE.Color(); let i = 0, v = 0;
    while (i < n && v++ < n * 12) { const a = R() * 2 * PI, q = Math.sqrt(R()) * trong[2], x = trong[0] + Math.cos(a) * q, z = trong[1] + Math.sin(a) * q; if (Math.abs(x) > 2000 || Math.abs(z) > 2000 || (loc && !loc(x, z))) continue; const s = M(r[0], r[1], R() ** 2.4); me.setMatrixAt(i, mt(x, this.dh.cao(x, z) - s * chim, z, R() * 6, [s * (.7 + R() * .6), s * (.7 + R() * .6), s], R() * .5, R() * .5)); const l = .7 + R() * .5; me.setColorAt(i++, cc.setRGB(l, l, l)); } me.count = i; me.castShadow = me.receiveShadow = true; me.frustumCulled = false; me.name = 'da-rai'; this.s.add(me); return me;
  }
  trongCay(tMask, bo, T) {
    const b = bo.cay; if (!b) return; const { dh, bong } = this, n = dh.n, R = ngauNhien(17), ds = [], toi = nhe ? (b.nhe || b.so * .28) : b.so, g = this.ve.getContext('2d', { willReadFrequently: true }), K = this.ve.width, V = g.getImageData(0, 0, K, K).data; let v = 0; const nuoc = this.c.nuoc ?? -9999, tong = b.ty.reduce((a, q) => a + q[1], 0);
    while (ds.length < toi && v++ < toi * 14) {
      let x, z; const gn = b.gan && R() < (b.tyGan ?? .18); if (gn) { const a = R() * 2 * PI, q = Math.sqrt(R()) * b.gan[2]; x = b.gan[0] + Math.cos(a) * q; z = b.gan[1] + Math.sin(a) * q; } else { x = (R() - .5) * CO * .995; z = (R() - .5) * CO * .995; } if (Math.abs(x) > 2040 || Math.abs(z) > 2040) continue;
      const a = Math.floor((x / CO + .5) * n), e = Math.floor((z / CO + .5) * n), i = (e * n + a) * 4, h = dh.H[e * n + a], mk = dh.mask.data[i + 2] / 255; if (R() > mk * (b.day ?? 1) + (b.thua ?? 0)) continue; if (h < nuoc + 2 || h > (b.tren ?? 9999)) continue; const y = dh.cao(x, z), dc = Math.abs(dh.cao(x + 5, z) - y) + Math.abs(dh.cao(x, z + 5) - y); if (dc > (b.doc ?? 8)) continue;
      const q = (Math.floor((z / CO + .5) * K) * K + Math.floor((x / CO + .5) * K)) * 4; if (V[q] + V[q + 1] > 40) continue; if (b.tranh && b.tranh.some(([p, o, r]) => (x - p) ** 2 + (z - o) ** 2 < r * r)) continue; const cg = this.c.cong; if ((x - cg[0]) ** 2 + (z - cg[1]) ** 2 < 42 * 42) continue; { const ux = cg[2] - cg[0], uz = cg[3] - cg[1], ul = Math.hypot(ux, uz), dx = x - cg[0], dz = z - cg[1], doi = (dx * ux + dz * uz) / ul, ngang = Math.abs(dx * uz - dz * ux) / ul; if (doi > 0 && doi < Math.min(ul, b.thoang ?? 520) * (.82 + R() * .25) && ngang < 13 + doi * (b.mo ?? .20) * (.7 + .45 * Math.sin(doi * .031 + (dx * uz > dz * ux ? 1.7 : 0)) * Math.sin(doi * .013 + 1) + R() * .45)) continue; }
      let t = R() * tong, l = 0; for (const [k, w] of b.ty) { t -= w; if (t <= 0) { l = k; break; } } const s = M(b.cao[0], b.cao[1], R() ** 1.4) * (l === 3 ? .45 : 1); ds.push([x, y - s * .03, z, s, l, R(), bong[i] / 255 * .9 + .1]);
    }
    if (ds.length) this.s.add(lamCay(ds, T, { sang: b.sang ?? 1.9 })); this.soCay = ds.length;
  }
  /** Mỗi khung hình: đồng hồ, bóng đổ đi theo người xem. */
  capNhat(t, cam, tam) {
    if (!this.s) return; U.uThoiGian.value = t; { const cao = cam.position.y - this.dh.cao(kep(cam.position.x, -2000, 2000), kep(cam.position.z, -2000, 2000)), k = M(1, this.bo.suong.tren ?? .42, muot(40, 620, cao)); U.uSuong.value.x = (this.bo.suong.dac ?? .0004) * k; U.uSuong.value.w = (this.bo.suong.deu ?? .00006) * k; } for (const f of this.dongDo) f(t); const d = this.den, p = this._p || (this._p = new THREE.Vector3(1e9, 0, 0)), kc = cam.position.distanceTo(tam), f = cam.getWorldDirection(new THREE.Vector3()); const q = cam.position.clone().addScaledVector(f, Math.min(kc, this.tamBong * .75)); q.y = this.dh.cao(q.x, q.z);
    if (q.distanceTo(p) > this.tamBong * .12) { const o = this.tamBong * 2 / d.shadow.mapSize.x * 8; q.set(Math.round(q.x / o) * o, q.y, Math.round(q.z / o) * o); p.copy(q); d.target.position.copy(q); d.position.copy(q).addScaledVector(this.nang, 1300); d.target.updateMatrixWorld(); d.updateMatrixWorld(); }
  }
  /** Chụp cả cảnh nhìn thẳng từ trên xuống để làm sơ đồ 2D. Trả về canvas K×K, hoặc null nếu không chụp được. */
  anhTren(K) {
    const r = this.ren, s = this.s, an = []; if (!s) return null; const cv = document.createElement('canvas'); cv.width = cv.height = K; const g = cv.getContext('2d'), N = 2, b = CO / N, cao = this.dh.max + 900, cu = U.uSuong.value.clone(), nen = U.uNen.value.clone(), co = r.getSize(new THREE.Vector2()), dpr = r.getPixelRatio(), S = Math.floor(Math.min(co.x, co.y)), pl = r.toneMappingExposure;
    s.traverse(o => { if (['troi', 'khoi', 'co', 'chim', 'man-sang', 'ria', 'cot-sang'].includes(o.name) && o.visible) { o.visible = false; an.push(o); } }); U.uSuong.value.set(0, 0, .004, 0); r.toneMappingExposure = pl * 1.12;
    try { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { // ghép từ bốn mảnh cho nét
      const x = -CO / 2 + (i + .5) * b, z = -CO / 2 + (j + .5) * b, c = new THREE.OrthographicCamera(x - b / 2, x + b / 2, b / 2 - z, -b / 2 - z, 1, cao - this.dh.min + 900); c.up.set(0, 0, -1); c.position.set(0, cao, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld(); r.setRenderTarget(null); r.setViewport(0, 0, S, S); r.setClearColor('#160a08', 1); r.clear(); r.render(s, c); const e = r.domElement, P = S * dpr; g.drawImage(e, 0, e.height - P, P, P, i * K / N, j * K / N, K / N, K / N); }
    } catch (e) { console.warn(e); return null; } finally { for (const o of an) o.visible = true; U.uSuong.value.copy(cu); U.uNen.value.copy(nen); r.toneMappingExposure = pl; r.setViewport(0, 0, co.x, co.y); } return cv;
  }
  /** Tia nhìn cắt đất hoặc mặt nước: bước dọc theo tia rồi chia đôi. */
  cham(tia) {
    const o = tia.ray.origin, d = tia.ray.direction, H = this.dh.cao, mn = this.c.nuoc ?? -9999, f = t => { const x = o.x + d.x * t, z = o.z + d.z * t; return o.y + d.y * t - Math.max(H(x, z), mn); }; let a = 0, b = .5; if (f(0) < 0) return null;
    for (let i = 0; i < 260; i++) { const x = o.x + d.x * b, z = o.z + d.z * b; if (Math.abs(x) > 5200 || Math.abs(z) > 5200 || b > 9000) return null; const h = f(b); if (this.bo.catDay && H(x, z) < this.bo.catDay && h < 0) return null; if (h < 0) { for (let k = 0; k < 14; k++) { const m = (a + b) / 2; f(m) < 0 ? b = m : a = m; } return new THREE.Vector3(o.x + d.x * a, o.y + d.y * a, o.z + d.z * a); } a = b; b += Math.max(.6, Math.min(h * .45, 60) + b * .004); if (d.y >= 0 && o.y + d.y * b > this.dh.max + 10) return null; } return null;
  }
  dong() {
    if (!this.s) return; this.s.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow?.map) o.shadow.map.dispose(); }); U.uBong.value?.dispose(); U.uCao.value?.dispose(); U.uBong.value = U.uCao.value = null; this.mt?.dispose(); const u = this.dat?.material.userData.u; u?.tMask.value.dispose(); u?.tVe.value.dispose(); this.s = null; this.dongDo = []; this._p = null;
  }
}
/** Tán lá cây khổng lồ: nhiều chùm quay về phía người xem. */
function lamLa(ds, T, { sac1 = '#ffffff', sac2 = '#ffffff', phat = 0, hat = 2, so = 6, co = [6, 14] } = {}) {
  const R = ngauNhien(hat), A = []; for (const [p, r] of ds) for (let i = 0; i < so; i++) { const s = M(co[0], co[1], R()); A.push([p.x + (R() - .5) * r * .9, p.y + (R() - .3) * r * .55 - s * .5, p.z + (R() - .5) * r * .9, s, 1, R(), 1]); }
  const m = lamCay(A, { ...T, sac1, sac2 }, { sang: 1.8 }); const v = m.material; v.vertexShader = v.vertexShader.replace('(uv.y + (iB.x < 1.5 ? 1. : 0.)) * .5', '(.32 + uv.y * .68 + 1.) * .5'); if (phat) { v.uniforms.uPhat = { value: phat }; v.fragmentShader = v.fragmentShader.replace('uniform vec4 uS;', 'uniform vec4 uS; uniform float uPhat;').replace('gl_FragColor = vec4(phuSuong(c,', 'c += pow(t.rgb, vec3(2.)) * uSac2 * uPhat; gl_FragColor = vec4(phuSuong(c,'); } m.name = 'la'; return m;
}
