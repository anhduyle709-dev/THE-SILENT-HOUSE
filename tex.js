// Texture procedural (không cần file ảnh). Mỗi texture có map màu + bump.
import * as THREE from 'three';

function hash2(x, y, seed) {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const sm = t => t * t * (3 - 2 * t);
function pn(u, v, cx, cy, seed) {
  const x = u * cx, y = v * cy, xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const wx = i => ((i % cx) + cx) % cx, wy = i => ((i % cy) + cy) % cy;
  const a = hash2(wx(xi), wy(yi), seed), b = hash2(wx(xi + 1), wy(yi), seed);
  const c = hash2(wx(xi), wy(yi + 1), seed), d = hash2(wx(xi + 1), wy(yi + 1), seed);
  const U = sm(xf), V = sm(yf);
  return a + (b - a) * U + (c - a) * V + (a - b - c + d) * U * V;
}
function fbm(u, v, cx, cy, seed, oct = 4) {
  let s = 0, a = .5, n = 0, X = cx, Y = cy;
  for (let i = 0; i < oct; i++) { s += a * pn(u, v, X, Y, seed + i * 31); n += a; a *= .5; X *= 2; Y *= 2; }
  return s / n;
}
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

function paint(size, fn, post) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const bc = document.createElement('canvas'); bc.width = bc.height = size;
  const ctx = cv.getContext('2d'), bctx = bc.getContext('2d');
  const img = ctx.createImageData(size, size), bimg = bctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = fn(x / size, y / size);
    const i = (y * size + x) * 4;
    img.data[i] = clamp(o[0], 0, 255); img.data[i + 1] = clamp(o[1], 0, 255); img.data[i + 2] = clamp(o[2], 0, 255); img.data[i + 3] = 255;
    const h = clamp((o[3] ?? .5) * 255, 0, 255);
    bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = h; bimg.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); bctx.putImageData(bimg, 0, 0);
  if (post) post(ctx, bctx, size);
  const map = new THREE.CanvasTexture(cv), bump = new THREE.CanvasTexture(bc);
  for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bump };
}
const col = (r, g, b, k) => [r * k, g * k, b * k];

export function buildTextures(size = 256) {
  const T = {};
  // Gỗ tối (cột, dầm, bàn)
  T.wood = paint(size, (u, v) => {
    const g = fbm(u, v, 2, 24, 3), r = Math.sin((g * 3 + u * 2) * Math.PI * 2) * .5 + .5;
    const k = mix(.55, 1.1, g) * mix(.85, 1.1, r);
    return [...col(92, 62, 42, k), g];
  });
  // Ván sàn
  T.planks = paint(size, (u, v) => {
    const b = Math.floor(u * 6), t = hash2(b, 3, 7), f = (u * 6) % 1;
    const g = fbm(u, v, 3, 20, 11 + b), seam = f < .04 || f > .96 ? .35 : 1;
    const k = mix(.7, 1.05, t) * mix(.8, 1.1, g) * seam;
    return [...col(84, 66, 48, k), seam < 1 ? .1 : g];
  });
  // Vữa tường ố
  T.plaster = paint(size, (u, v) => {
    const g = fbm(u, v, 4, 4, 21, 5), s = fbm(u, v, 2, 6, 5, 3);
    const k = mix(.6, 1.05, g) * mix(.8, 1, s);
    return [...col(142, 134, 112, k), g];
  });
  // Đá phiến (sân, đường)
  T.stone = paint(size, (u, v) => {
    const n = 3, cu = Math.floor(u * n), cv = Math.floor(v * n);
    const fu = (u * n) % 1, fv = (v * n) % 1, edge = Math.min(fu, 1 - fu, fv, 1 - fv);
    const g = fbm(u, v, 5, 5, 40, 4), tint = hash2(cu, cv, 9);
    const k = mix(.55, .95, g) * mix(.8, 1.1, tint) * (edge < .035 ? .4 : 1);
    return [...col(96, 100, 98, k), edge < .035 ? .1 : g];
  });
  // Gạch vuông nung
  T.tile = paint(size, (u, v) => {
    const n = 4, fu = (u * n) % 1, fv = (v * n) % 1, edge = Math.min(fu, 1 - fu, fv, 1 - fv);
    const t = hash2(Math.floor(u * n), Math.floor(v * n), 13), g = fbm(u, v, 6, 6, 8, 3);
    const k = mix(.7, 1.05, t) * mix(.8, 1.05, g) * (edge < .03 ? .45 : 1);
    return [...col(122, 70, 50, k), edge < .03 ? .1 : g];
  });
  // Ngói
  T.roof = paint(size, (u, v) => {
    const cu = (u * 12) % 1, rv = (v * 10) % 1;
    const curve = Math.sin(cu * Math.PI), over = rv > .78 ? .55 : 1;
    const g = fbm(u, v, 6, 6, 77, 3), moss = g > .62 ? 1.25 : 1;
    const k = mix(.4, 1, curve) * over * mix(.8, 1.05, g);
    return [mix(58, 70, moss - 1) * k + 6, 64 * k * moss + 4, 60 * k + 4, curve * over];
  });
  // Sơn son đỏ
  T.lacquer = paint(size, (u, v) => {
    const g = fbm(u, v, 3, 12, 31), k = mix(.7, 1.05, g);
    return [...col(110, 22, 18, k), g * .6];
  });
  // Giấy dó
  T.paper = paint(size, (u, v) => {
    const g = fbm(u, v, 6, 6, 55, 4), f = pn(u, v, 40, 3, 4) * .15;
    const k = mix(.82, 1.05, g) + f;
    return [...col(214, 196, 150, k), g];
  });
  // Vỏ cây
  T.bark = paint(size, (u, v) => {
    const g = fbm(u, v, 8, 3, 62, 4), r = pn(u, v, 12, 2, 6);
    const k = mix(.4, 1, g) * mix(.7, 1.1, r);
    return [...col(70, 56, 44, k), g];
  });
  // Cỏ
  T.grass = paint(size, (u, v) => {
    const g = fbm(u, v, 8, 8, 19, 5), f = pn(u, v, 48, 48, 2);
    const k = mix(.45, 1.05, g) * mix(.8, 1.15, f);
    return [34 * k, 52 * k, 30 * k, g * .8 + f * .2];
  });
  // Đất
  T.dirt = paint(size, (u, v) => {
    const g = fbm(u, v, 6, 6, 91, 5), p = pn(u, v, 30, 30, 8) > .8 ? 1.25 : 1;
    const k = mix(.5, 1.05, g) * p;
    return [...col(84, 68, 52, k), g];
  });
  // Vải trắng
  T.fabric = paint(size, (u, v) => {
    const w = (Math.sin(u * 160) * Math.sin(v * 160)) * .05, g = fbm(u, v, 5, 5, 3, 3);
    const k = mix(.82, 1, g) + w;
    return [...col(222, 218, 208, k), g];
  });
  // Gợn nước (chỉ bump)
  T.ripple = paint(size, (u, v) => {
    const a = Math.sin((u * 6 + v * 3) * Math.PI * 2), b = Math.sin((v * 7 - u * 2) * Math.PI * 2), c = fbm(u, v, 6, 6, 4, 3);
    const h = .5 + a * .12 + b * .1 + (c - .5) * .5;
    return [10, 28, 34, h];
  });
  return T;
}

// Texture phát sáng tròn (sprite, mặt trăng, sương)
export function glowTexture(inner = 'rgba(255,214,150,1)', mid = 'rgba(255,150,60,.35)') {
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const c = cv.getContext('2d'), g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner); g.addColorStop(.25, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function moonTexture() {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const c = cv.getContext('2d'), g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(235,240,255,1)'); g.addColorStop(.18, 'rgba(225,232,250,1)'); g.addColorStop(.22, 'rgba(160,180,230,.4)');
  g.addColorStop(.6, 'rgba(90,110,170,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, s, s);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// Texture chữ treo (câu đối, bài vị, biển)
export function textTexture(lines, { w = 128, h = 512, bg = '#7a1a14', fg = '#e8c77a', font = 'serif', size = 46 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${size}px ${font}`;
  const n = lines.length; lines.forEach((l, i) => c.fillText(l, w / 2, (i + .5) * h / n));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
