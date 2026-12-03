// Dựng thế giới 3D: bộ công cụ (Kit) + 3 chương. Toàn bộ hình khối dựng bằng code + texture procedural.
import * as THREE from 'three';
import { glowTexture, moonTexture, textTexture } from './tex.js';

const rand = (a, b) => a + Math.random() * (b - a);

export class Kit {
  constructor(T) {
    this.T = T; this.group = new THREE.Group();
    this.colliders = []; this.interactables = []; this.flick = []; this.updaters = []; this.safe = []; this.doors = [];
    this.refs = {}; this.mc = {}; this.lightScale = 1;
    this.glowTex = glowTexture(); this.flameTex = glowTexture('rgba(255,244,210,1)', 'rgba(255,160,60,.55)');
    this.blueTex = glowTexture('rgba(190,220,255,1)', 'rgba(90,140,255,.35)');
  }

  // ---------- vật liệu ----------
  mat(key, o = {}) {
    const id = key + JSON.stringify(o); if (this.mc[id]) return this.mc[id];
    const { color = 0xffffff, rough = .9, metal = 0, ts = 2, bump = .3, em, ei = 1, noMap = false, side } = o;
    const p = { color, roughness: rough, metalness: metal }; if (side) p.side = side;
    if (this.T[key] && !noMap) { p.map = this.T[key].map; p.bumpMap = this.T[key].bump; p.bumpScale = bump; }
    if (em !== undefined) { p.emissive = em; p.emissiveIntensity = ei; }
    const m = new THREE.MeshStandardMaterial(p); m.userData.ts = ts; this.mc[id] = m; return m;
  }
  flat(color, o = {}) { return this.mat('_none', { color, noMap: true, rough: .85, ...o }); }

  // ---------- hình khối ----------
  box(w, h, d, m, x, y, z, o = {}) {
    const g = new THREE.BoxGeometry(w, h, d), ts = m.userData.ts || 2, uv = g.attributes.uv;
    const dm = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dm[f][0] / ts, uv.getY(k) * dm[f][1] / ts); }
    const me = new THREE.Mesh(g, m); me.position.set(x, y, z);
    if (o.ry) me.rotation.y = o.ry; if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz;
    me.castShadow = o.cast ?? true; me.receiveShadow = o.recv ?? true;
    (o.parent || this.group).add(me);
    if (o.solid && !o.parent) {
      const sw = Math.abs(Math.sin(o.ry || 0)) > .7, hw = (sw ? d : w) / 2, hd = (sw ? w : d) / 2;
      const c = { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd, on: true, h: y + h / 2 }; this.colliders.push(c); me.userData.col = c;
    }
    return me;
  }
  cyl(rt, rb, h, m, x, y, z, o = {}) {
    const g = new THREE.CylinderGeometry(rt, rb, h, o.seg || 16, 1, !!o.open), ts = m.userData.ts || 2, uv = g.attributes.uv, cir = Math.PI * 2 * Math.max(rt, rb);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * cir / ts, uv.getY(i) * h / ts);
    const me = new THREE.Mesh(g, m); me.position.set(x, y, z);
    if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz;
    me.castShadow = o.cast ?? true; me.receiveShadow = o.recv ?? true; (o.parent || this.group).add(me);
    if (o.solid) { const r = Math.max(rt, rb) * (o.cr || 1); const c = { x0: x - r, x1: x + r, z0: z - r, z1: z + r, on: true, h: y + h / 2 }; this.colliders.push(c); me.userData.col = c; }
    return me;
  }
  sphere(r, m, x, y, z, o = {}) {
    const me = new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 14, o.seg || 14), m); me.position.set(x, y, z);
    me.castShadow = o.cast ?? true; (o.parent || this.group).add(me); return me;
  }

  // Tường chạy dọc trục 'x' (z cố định) hoặc 'z' (x cố định), có khoảng trống cửa.
  wall(axis, a0, a1, c, gaps = [], o = {}) {
    const H = o.h ?? 3.9, t = o.t ?? .25, dh = o.dh ?? 2.5, m = o.mat || this.mat('plaster', { color: 0xb8ae94, ts: 3 });
    const segs = []; let cur = a0; [...gaps].sort((p, q) => p[0] - q[0]).forEach(([g0, g1]) => { if (g0 > cur) segs.push([cur, g0]); cur = g1; }); if (cur < a1) segs.push([cur, a1]);
    const put = (s, e, y0, y1, solid) => {
      const len = e - s, mid = (s + e) / 2, hh = y1 - y0;
      if (axis === 'x') this.box(len, hh, t, m, mid, y0 + hh / 2, c, { solid }); else this.box(t, hh, len, m, c, y0 + hh / 2, mid, { solid });
    };
    segs.forEach(([s, e]) => put(s, e, 0, H, true));
    gaps.forEach(([g0, g1]) => put(g0, g1, dh, H, false));
  }

  floor(x0, x1, z0, z1, m, y = 0) { return this.box(x1 - x0, .3, z1 - z0, m, (x0 + x1) / 2, y - .15, (z0 + z1) / 2, { cast: false }); }
  ceiling(x0, x1, z0, z1, y = 3.95) {
    const dw = this.mat('wood', { color: 0x6a4a36 });
    this.box(x1 - x0, .15, z1 - z0, this.mat('wood', { color: 0x3a281c }), (x0 + x1) / 2, y, (z0 + z1) / 2, { cast: false });
    for (let z = z0 + .75; z < z1; z += 1.5) this.box(x1 - x0, .2, .16, dw, (x0 + x1) / 2, y - .17, z, { cast: false });
  }

  // Mái ngói hai dốc, đỉnh chạy dọc trục x
  roof(x0, x1, z0, z1, y, rise, o = {}) {
    const ov = o.ov ?? .9, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, half = (z1 - z0) / 2 + ov;
    const L = Math.hypot(half, rise), th = Math.atan2(rise, half), rm = this.mat('roof', { color: 0xaab2a4, ts: 2.2, bump: .6 });
    const len = x1 - x0 + ov * 2;
    for (const s of [1, -1]) this.box(len, .16, L + .1, rm, cx, y + rise / 2, cz + s * half / 2, { rx: s * th, cast: true });
    this.box(len + .3, .22, .35, this.mat('wood', { color: 0x2a1d15 }), cx, y + rise + .08, cz, { cast: false });
    // đầu đao cong
    for (const sx of [-1, 1]) this.box(.5, .55, .22, this.mat('roof', { color: 0x889084, ts: 1 }), cx + sx * (len / 2 + .05), y + rise + .3, cz, { rz: -sx * .55, cast: false });
    // hồi mái
    const sh = new THREE.Shape(); sh.moveTo(-half + ov, 0); sh.lineTo(half - ov, 0); sh.lineTo(0, rise - .05); sh.closePath();
    for (const x of [x0, x1]) { const gm = new THREE.Mesh(new THREE.ShapeGeometry(sh), this.flat(0x2a2018, { side: THREE.DoubleSide })); gm.rotation.y = Math.PI / 2; gm.position.set(x, y, cz); this.group.add(gm); }
  }

  pillar(x, z, h = 3.9, o = {}) {
    this.cyl(.26, .3, .3, this.mat('stone', { color: 0x9a9a92 }), x, .15, z, { solid: true });
    this.cyl(.21, .23, h - .3, this.mat('lacquer', { color: 0xffffff, ts: 1.5, rough: .5 }), x, .3 + (h - .3) / 2, z, { solid: true, cr: .9 });
  }

  // ---------- ánh sáng ----------
  light(color, intensity, dist, x, y, z, amp = .12) {
    const l = new THREE.PointLight(color, intensity, dist, 2); l.position.set(x, y, z); this.group.add(l);
    const e = { l, base: intensity, amp, ph: Math.random() * 20 }; this.flick.push(e); return e;
  }
  glow(x, y, z, size, color = 0xffc070, tex) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex || this.glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true }));
    sp.position.set(x, y, z); sp.scale.set(size, size, 1); this.group.add(sp); return sp;
  }
  // đèn lồng giấy treo
  lantern(x, y, z, o = {}) {
    const m = this.flat(0xffa860, { em: 0xff9a3c, ei: o.dim ? .6 : 2.2, rough: .7 });
    this.cyl(.2, .2, .4, m, x, y, z, { cast: false, seg: 12 });
    this.cyl(.22, .22, .04, this.flat(0x2a1b12), x, y + .22, z, { cast: false }); this.cyl(.22, .22, .04, this.flat(0x2a1b12), x, y - .22, z, { cast: false });
    const g = this.glow(x, y, z, o.dim ? .8 : 1.8, 0xff9a40);
    const e = o.light ? this.light(0xffa050, o.light, o.dist || 9, x, y - .1, z, .1) : null; return { g, e };
  }
  // nến (khu vực an toàn khi thắp)
  candle(x, y, z, o = {}) {
    const c = { lit: !!o.lit, x, z, r: o.r ?? 3.2 };
    this.cyl(.035, .04, .18, this.flat(0xe8dcc0, { rough: .6 }), x, y + .09, z, { cast: false, seg: 8 });
    c.flame = this.glow(x, y + .24, z, .5, 0xffc880, this.flameTex);
    c.e = this.light(0xffa860, o.lit ? (o.power || 16) : 0, o.dist || 9, x, y + .35, z, .18);
    c.power = o.power || 16; c.flame.visible = c.lit;
    c.set = v => { c.lit = v; c.e.base = v ? c.power : 0; c.flame.visible = v; };
    this.safe.push(c); return c;
  }

  interact(id, name, x, y, z, o = {}) {
    const it = { id, name, pos: new THREE.Vector3(x, y, z), r: o.r ?? .9, reach: o.reach ?? 2.7, enabled: o.enabled ?? true, glint: null };
    if (o.glint) { it.glint = this.glow(x, y + .1, z, .55, 0xfff0c0, this.flameTex); it.glint.visible = it.enabled; }
    this.interactables.push(it); return it;
  }
  setEnabled(it, v) { it.enabled = v; if (it.glint) it.glint.visible = v; }

  // ---------- cửa ----------
  door(x, z, axis, width, o = {}) {
    const pivot = new THREE.Group(), H = o.h ?? 2.5, wd = this.mat('wood', { color: 0x5a3d2c, ts: 1.5 });
    if (axis === 'x') pivot.position.set(x - width / 2, 0, z); else pivot.position.set(x, 0, z - width / 2);
    if (axis === 'x') { this.box(width - .04, H, .1, wd, width / 2, H / 2, 0, { parent: pivot }); this.box(width - .3, .06, .14, this.flat(0x6d5230, { metal: .6, rough: .4 }), width / 2, 1.2, 0, { parent: pivot }); }
    else { this.box(.1, H, width - .04, wd, 0, H / 2, width / 2, { parent: pivot }); this.box(.14, .06, width - .3, this.flat(0x6d5230, { metal: .6, rough: .4 }), 0, 1.2, width / 2, { parent: pivot }); }
    this.group.add(pivot);
    const col = axis === 'x' ? { x0: x - width / 2, x1: x + width / 2, z0: z - .12, z1: z + .12, on: true, h: H } : { x0: x - .12, x1: x + .12, z0: z - width / 2, z1: z + width / 2, on: true, h: H };
    this.colliders.push(col);
    const d = { pivot, col, open: false, ang: 0, target: 0, dir: o.dir ?? -1.55, speed: o.speed ?? 3, x, z };
    d.set = (v, fast) => { d.open = v; d.target = v ? d.dir : 0; if (fast) { d.ang = d.target; pivot.rotation.y = d.ang; } d.col.on = !v; };
    this.doors.push(d); return d;
  }

  textPlane(w, h, lines, o, x, y, z, ry = 0) {
    const tex = textTexture(lines, o), me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }));
    me.position.set(x, y, z); me.rotation.y = ry; me.receiveShadow = true; this.group.add(me); return me;
  }

  points(n, box, size, color, o = {}) {
    const pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos[i * 3] = rand(box[0], box[1]); pos[i * 3 + 1] = rand(box[2], box[3]); pos[i * 3 + 2] = rand(box[4], box[5]); vel.push([rand(-.2, .2), rand(-.05, .15), rand(-.2, .2)]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ map: o.tex || this.glowTex, size, color, transparent: true, opacity: o.opacity ?? .8, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    p.frustumCulled = false; this.group.add(p);
    this.updaters.push((dt, t) => {
      const a = g.attributes.position.array;
      for (let i = 0; i < n; i++) {
        const v = vel[i]; a[i * 3] += v[0] * dt * (o.speed || 1); a[i * 3 + 1] += (v[1] + Math.sin(t + i) * .05) * dt * (o.speed || 1); a[i * 3 + 2] += v[2] * dt * (o.speed || 1);
        if (a[i * 3] < box[0] || a[i * 3] > box[1]) v[0] *= -1; if (a[i * 3 + 1] < box[2] || a[i * 3 + 1] > box[3]) v[1] *= -1; if (a[i * 3 + 2] < box[4] || a[i * 3 + 2] > box[5]) v[2] *= -1;
        if (Math.random() < .002) { v[0] = rand(-.25, .25); v[2] = rand(-.25, .25); }
      }
      g.attributes.position.needsUpdate = true;
      if (o.blink) p.material.opacity = (o.opacity ?? .8) * (.6 + .4 * Math.sin(t * 3));
    });
    return p;
  }

  sky() {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vP; float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){ float y=clamp(vP.y,0.,1.); vec3 c=mix(vec3(.06,.085,.12),vec3(.008,.015,.04),pow(y,.45));
        vec2 g=floor(vP.xz/(vP.y+1.3)*90.); float s=step(.992,h(g)); c+=s*vec3(.8,.85,1.)*smoothstep(.05,.4,y)*.8; gl_FragColor=vec4(c,1.);}`
    });
    const me = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), m); me.renderOrder = -10; me.frustumCulled = false; this.group.add(me); this.refs.sky = me; return me;
  }
}

// ======================= Bóng oan =======================
export function makeGhost(T, scale = 1) {
  const g = new THREE.Group();
  const robeM = new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 1, emissive: 0x45433c, map: T.fabric.map, transparent: true, opacity: .94, side: THREE.DoubleSide });
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(.2, .52, 1.8, 18, 4, true), robeM); robe.position.y = 1.0; g.add(robe);
  const p = robe.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = 1 + (Math.random() - .5) * .22; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); if (p.getY(i) < -.8) p.setY(i, p.getY(i) - Math.random() * .12); }
  const skin = new THREE.MeshStandardMaterial({ color: 0xbdb7aa, roughness: .9, emissive: 0x1a1916 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 14), skin); head.position.set(0, 1.95, .04); head.scale.set(.9, 1.1, .95); head.rotation.x = .35; g.add(head);
  const hairM = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 1 });
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2, r = .15 + Math.random() * .03, len = rand(.9, 1.35);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.028, len, .016), hairM); h.position.set(Math.cos(a) * r, 1.98 - len / 2 + .05, Math.sin(a) * r + .03);
    h.rotation.z = Math.cos(a) * .08; h.rotation.x = Math.sin(a) * .1; g.add(h);
  }
  const armM = skin;
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.035, .025, 1.15, 8), armM); a.position.set(s * .27, 1.3, .12); a.rotation.x = .18; a.rotation.z = s * .08; g.add(a); }
  g.scale.setScalar(scale); g.userData.robe = robe; g.userData.mats = [robeM, skin]; g.userData.head = head;
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}

// Ông Đỗ (người quản kho)
export function makeClerk(T) {
  const g = new THREE.Group(), kit = { };
  const robe = new THREE.MeshStandardMaterial({ color: 0x2b3836, roughness: .95, map: T.fabric.map });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.26, .4, 1.3, 12), robe); body.position.y = .72; body.rotation.x = .06; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 12), new THREE.MeshStandardMaterial({ color: 0xb08a68, roughness: .8 })); head.position.set(0, 1.55, .05); g.add(head);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(.21, .2, .2, 12), new THREE.MeshStandardMaterial({ color: 0x10100e, roughness: 1 })); wrap.position.set(0, 1.76, .03); g.add(wrap);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .8, 8), robe); a.position.set(s * .33, 1.0, .12); a.rotation.x = -.5; g.add(a); }
  const beard = new THREE.Mesh(new THREE.ConeGeometry(.08, .3, 8), new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 1 })); beard.position.set(0, 1.33, .15); beard.rotation.x = Math.PI; g.add(beard);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return g;
}

// ======================= CHƯƠNG I: KHO VĂN THƯ =======================
export function buildCh1(T) {
  const k = new Kit(T), W = 6;
  k.fog = { color: 0x0b0d0e, density: .055 }; k.hemi = { sky: 0x5c6a76, ground: 0x241a10, intensity: .5 };
  k.spawn = { x: 0, z: 4.8, yaw: 0 }; k.bounds = [-5.4, 5.4, -5.4, 5.4]; k.surface = 'wood';
  const plaster = k.mat('plaster', { color: 0xa89f86, ts: 3 }), dwood = k.mat('wood', { color: 0x4a3426 }), wood = k.mat('wood', { color: 0x7a5538 });
  k.floor(-W, W, -W, W, k.mat('planks', { color: 0xc0b098, ts: 3 }));
  k.ceiling(-W, W, -W, W, 4.05);
  k.wall('x', -W, W, -W, [], { mat: plaster }); k.wall('x', -W, W, W, [[-.8, .8]], { mat: plaster, dh: 2.55 });
  k.wall('z', -W, W, -W, [], { mat: plaster }); k.wall('z', -W, W, W, [], { mat: plaster });
  // cột gỗ dọc tường
  for (let x = -5.5; x <= 5.5; x += 2.75) { k.box(.2, 4.1, .24, dwood, x, 2.05, -W + .15); k.box(.2, 4.1, .24, dwood, x, 2.05, W - .15); }
  for (let z = -5.5; z <= 5.5; z += 2.75) { k.box(.24, 4.1, .2, dwood, -W + .15, 2.05, z); k.box(.24, 4.1, .2, dwood, W - .15, 2.05, z); }
  // cửa sổ giấy dó có ánh trăng
  const paperM = k.flat(0xaec4e8, { em: 0x86a4d8, ei: .9, rough: 1 });
  for (const x of [-4.2, 4.2]) {
    k.box(1.7, 1.2, .05, paperM, x, 2.3, -W + .2, { cast: false });
    for (let i = -2; i <= 2; i++) k.box(.04, 1.25, .07, dwood, x + i * .4, 2.3, -W + .22, { cast: false });
    for (let j = -1; j <= 1; j++) k.box(1.75, .04, .07, dwood, x, 2.3 + j * .4, -W + .22, { cast: false });
    k.light(0x7090d0, 7, 9, x, 2.4, -W + 1.2, .05);
  }
  // kệ sách + cuộn giấy
  for (const x of [-4.3, 4.3]) {
    k.box(1.6, 2.8, .5, dwood, x, 1.4, -5.4, { solid: true });
    for (let i = 0; i < 4; i++) {
      const y = .45 + i * .65; k.box(1.65, .07, .6, wood, x, y, -5.35, { cast: false });
      for (let s = 0; s < 8; s++) { const sc = k.cyl(.07, .07, .36, k.flat([0xcdbb8f, 0xb89b6a, 0xd9ccaa][s % 3], { rough: .9 }), x - .65 + s * .18, y + .13, -5.3, { rz: Math.PI / 2 * 0, cast: false, seg: 8 }); sc.rotation.x = Math.PI / 2; sc.position.z = -5.3; sc.scale.set(1, .9, 1); }
    }
  }
  // bàn chính
  const desk = k.box(2.8, .14, 1.3, wood, 0, 1.05, -1.5, { solid: true });
  for (const sx of [-1.2, 1.2]) for (const sz of [-1.9, -1.1]) k.box(.14, 1, .14, dwood, sx, .5, sz, { cast: true });
  k.box(.8, .03, .55, k.mat('paper', { ts: 1 }), -.4, 1.14, -1.35); k.box(.7, .03, .45, k.mat('paper', { ts: 1 }), .55, 1.14, -1.25);
  // đèn dầu trên bàn
  k.cyl(.12, .15, .18, k.flat(0x7a5a30, { metal: .7, rough: .4 }), .95, 1.21, -1.75, { seg: 12 });
  k.cyl(.07, .07, .3, k.flat(0x181816), .95, 1.45, -1.75);
  k.glow(.95, 1.68, -1.75, 1.1, 0xffb868, k.flameTex); const deskL = k.light(0xffb868, 24, 12, .95, 1.8, -1.75, .14); k.refs.deskL = deskL;
  // nghiên mực
  const ink = k.box(.3, .1, .22, k.flat(0x141412, { rough: .3 }), -.9, 1.17, -1.75);
  // giá cuộn hồ sơ
  k.box(2, .1, .6, dwood, 0, .35, -3.7, { solid: true });
  for (const x of [-.8, .8]) k.cyl(.05, .06, .3, wood, x, .55, -3.7);
  const scroll = k.box(1.4, .04, .42, k.mat('paper', { ts: 1 }), 0, .62, -3.7); scroll.rotation.x = -.08;
  // bàn nhỏ đặt sổ trực
  k.box(1.2, .08, .7, wood, 4.5, .85, 1.5, { solid: true }); for (const sx of [-.5, .5]) for (const sz of [-.25, .25]) k.box(.08, .85, .08, dwood, 4.5 + sx, .42, 1.5 + sz);
  k.box(.5, .06, .36, k.flat(0x2c241c), 4.5, .92, 1.5); k.box(.47, .02, .33, k.mat('paper', { ts: 1 }), 4.5, .96, 1.5);
  // hộp sơn mài (chứa mảnh I)
  const boxM = k.box(.55, .32, .38, k.mat('lacquer', { ts: 1, rough: .4 }), 4.4, 1.3, -5.1);
  k.box(.57, .04, .4, k.flat(0xb8923a, { metal: .8, rough: .3 }), 4.4, 1.46, -5.1);
  // đèn tường
  k.box(.3, .44, .26, dwood, 2.8, 2.7, -W + .3); k.light(0xffa34e, 9, 6, 2.8, 2.55, -5.1, .2); k.glow(2.8, 2.6, -5.5, 1.1, 0xff9a40, k.flameTex);
  // cửa chính
  const door = k.door(0, W, 'x', 1.6); k.refs.door = door;
  // ghế đẩu
  k.cyl(.22, .24, .45, wood, -1.8, .22, -.4); k.cyl(.22, .24, .45, wood, 1.9, .22, -.3);
  // NPC
  const npc = makeClerk(T); npc.position.set(1.8, 0, -2.7); npc.rotation.y = -.5; k.group.add(npc); k.refs.npc = npc;
  // bóng ma (hiện thoáng qua)
  const ap = makeGhost(T); ap.position.set(-3.2, 0, -4.2); ap.visible = false; k.group.add(ap); k.refs.ap = ap;
  // tương tác
  k.refs.clerk = k.interact('clerk', 'Nói chuyện với ông Đỗ', 1.8, 1.3, -2.7, { r: .8, reach: 3.2 });
  k.interact('doc', 'Tập hồ sơ trên giá', 0, .65, -3.7, { r: .8 });
  k.interact('ink', 'Nghiên mực', -.9, 1.2, -1.75, { r: .6 });
  k.interact('log', 'Sổ trực', 4.5, 1.0, 1.5, { r: .6 });
  k.refs.box = k.interact('box', 'Hộp sơn mài', 4.4, 1.3, -5.1, { r: .6, enabled: false, glint: true });
  k.refs.exit = k.interact('exit', 'Cánh cửa kho', 0, 1.3, 5.7, { r: 1.2, reach: 3 });
  k.refs.boxMesh = boxM;
  k.points(90, [-5, 5, .3, 3.8, -5, 5], .06, 0xffe8c0, { opacity: .5, speed: .5 });
  k.updaters.push((dt, t) => { if (k.refs.clerk) k.refs.clerk.pos.set(npc.position.x, 1.3, npc.position.z); });
  return k;
}

// ======================= CHƯƠNG II: NGÔI NHÀ IM LẶNG =======================
export function buildCh2(T) {
  const k = new Kit(T);
  k.fog = { color: 0x0a0e12, density: .034 }; k.hemi = { sky: 0x39465a, ground: 0x15110c, intensity: .55 };
  k.spawn = { x: 0, z: 24, yaw: 0 }; k.bounds = [-16.5, 16.5, -9.5, 25.3]; k.surface = 'stone';
  const plaster = k.mat('plaster', { color: 0x9a9078, ts: 3 }), dwood = k.mat('wood', { color: 0x44301f }), wood = k.mat('wood', { color: 0x75523a });
  const stone = k.mat('stone', { color: 0xa0a29c, ts: 3 }), tile = k.mat('tile', { color: 0xb8a090, ts: 2.5 });
  k.sky();
  // nền đất cỏ rộng
  const gr = k.box(160, .2, 160, k.mat('grass', { color: 0x9aa890, ts: 5 }), 0, -.12, 0, { cast: false });
  // sân đá
  k.floor(-17, 17, 8, 26.2, stone, .02);
  // nhà
  k.floor(-7, 7, -2, 8, tile, .03); k.floor(-15, -7, -2, 8, k.mat('planks', { color: 0xb0a088, ts: 3 }), .03);
  k.floor(7, 15, -2, 8, k.mat('planks', { color: 0xb0a088, ts: 3 }), .03); k.floor(-7, 7, -10, -2, k.mat('dirt', { color: 0x9a8a78, ts: 3 }), .03);
  k.ceiling(-15, 15, -2, 8, 3.95); k.ceiling(-7, 7, -10, -2, 3.95);
  const wopt = { mat: plaster, h: 3.9 };
  k.wall('x', -15, 15, 8, [[-1, 1]], wopt); k.wall('z', -2, 8, -15, [], wopt); k.wall('z', -2, 8, 15, [], wopt);
  k.wall('x', -15, -7, -2, [], wopt); k.wall('x', 7, 15, -2, [], wopt); k.wall('x', -7, 7, -2, [[4, 5.2]], wopt);
  k.wall('z', -2, 8, -7, [[2, 4]], wopt); k.wall('z', -2, 8, 7, [[2, 4]], wopt);
  k.wall('z', -10, -2, -7, [], wopt); k.wall('z', -10, -2, 7, [], wopt); k.wall('x', -7, 7, -10, [[-1, 1]], wopt);
  // mái
  k.roof(-15, 15, -2.2, 8.2, 3.95, 2.7); k.roof(-7, 7, -10.2, -1.8, 3.95, 1.8, { ov: .7 });
  // cột hiên + cột sảnh
  for (const x of [-4.5, 4.5]) for (const z of [.5, 3.2, 6.2]) k.pillar(x, z);
  // tường chắn bình phong
  k.box(5, 2.2, .4, plaster, 0, 1.1, 14, { solid: true }); k.box(5.4, .25, .7, k.mat('roof', { color: 0x9aa09a, ts: 1 }), 0, 2.3, 14, { cast: true });
  // cổng + hàng rào
  for (const x of [-2.4, 2.4]) { k.box(.6, 3.2, .6, stone, x, 1.6, 26, { solid: true }); }
  k.box(5.4, .3, .8, k.mat('wood', { color: 0x35261a }), 0, 3.3, 26); k.roof(-2.8, 2.8, 25.4, 26.6, 3.45, .9, { ov: .5 });
  k.wall('x', -17, -2.7, 26, [], { mat: plaster, h: 1.4, t: .3 }); k.wall('x', 2.7, 17, 26, [], { mat: plaster, h: 1.4, t: .3 });
  k.wall('z', 8, 26, -17, [], { mat: plaster, h: 1.4, t: .3 }); k.wall('z', 8, 26, 17, [], { mat: plaster, h: 1.4, t: .3 });
  // vải tang trắng treo ở cổng và hiên (đung đưa)
  const cloth = [];
  for (let i = 0; i < 7; i++) { const x = -2 + i * .65, len = rand(1.4, 2.2); const c = k.box(.5, len, .02, k.mat('fabric', { color: 0xdad5c8, ts: 1 }), x, 3.2 - len / 2, 25.6, { cast: false }); cloth.push(c); c.userData.ph = Math.random() * 6; }
  for (let i = 0; i < 6; i++) { const x = -5 + i * 2, len = rand(1.2, 2); const c = k.box(.5, len, .02, k.mat('fabric', { color: 0xdad5c8, ts: 1 }), x, 3.7 - len / 2, 7.4, { cast: false }); cloth.push(c); c.userData.ph = Math.random() * 6; }
  for (let i = 0; i < 5; i++) { const c = k.box(.6, 2.6, .02, k.mat('fabric', { color: 0xdad5c8, ts: 1 }), -4 + i * 2, 2.6, 1.2 + (i % 2) * 3.6, { cast: false }); cloth.push(c); c.userData.ph = Math.random() * 6; }
  k.updaters.push((dt, t) => cloth.forEach(c => { c.rotation.z = Math.sin(t * .9 + c.userData.ph) * .08; c.rotation.x = Math.sin(t * .6 + c.userData.ph) * .05; }));
  // giếng
  k.cyl(.95, 1.0, .7, stone, -9, .35, 14, { solid: true, seg: 20 }); k.cyl(.7, .7, .05, k.flat(0x020304), -9, .7, 14, { cast: false });
  // cây khô
  for (const [x, z, s] of [[-12, 20, 1], [12.5, 18, 1.1], [-13, 11, .9], [13, 11.5, 1]]) {
    k.cyl(.16 * s, .3 * s, 3.4 * s, k.mat('bark', { color: 0x8a7a6a, ts: 2 }), x, 1.7 * s, z, { solid: true, cr: .6 });
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + z; const br = k.cyl(.04, .09, 1.7 * s, k.mat('bark', { color: 0x8a7a6a, ts: 2 }), x + Math.cos(a) * .6 * s, (2.8 + i * .12) * s, z + Math.sin(a) * .6 * s, { cast: false, seg: 6 }); br.rotation.z = Math.cos(a) * .9; br.rotation.x = Math.sin(a) * .9; }
  }
  // ===== SẢNH CHÍNH =====
  const altar = k.mat('lacquer', { color: 0xffffff, ts: 1.5, rough: .5 });
  k.box(5, 2.8, .2, k.mat('wood', { color: 0x2a1c14 }), 0, 1.7, -1.8);                          // phông bàn thờ
  k.box(3.6, .95, 1.0, altar, 0, .5, -1.3, { solid: true }); k.box(3.8, .08, 1.1, k.flat(0xb8923a, { metal: .7, rough: .35 }), 0, 1.0, -1.3);
  const tabM = k.flat(0x14100c, { rough: .6 });
  for (const x of [-.9, 0, .9]) { k.box(.28, .85, .07, tabM, x, 1.5, -1.65); k.box(.1, .45, .01, k.flat(0xd8b050, { em: 0x6a5020, ei: .5 }), x, 1.5, -1.61, { cast: false }); }
  k.cyl(.2, .26, .24, k.flat(0x7a5a30, { metal: .8, rough: .35 }), 0, 1.16, -1.1, { seg: 14 });
  k.refs.candleA = k.candle(-1.2, 1.04, -1.1, { power: 18 }); k.refs.candleB = k.candle(1.2, 1.04, -1.1, { power: 18 });
  for (const x of [-1.6, 1.6]) k.sphere(.1, k.flat(0xd88a3a, { rough: .6 }), x, 1.1, -.9, { seg: 10 });
  for (const x of [-2.5, 2.5]) k.textPlane(.4, 2.2, ['忠', '孝', '傳', '家'], { w: 128, h: 512, bg: '#6a1511', fg: '#e6c577', size: 70 }, x, 1.9, -1.68);
  k.lantern(-1.5, 3.2, 3.5, { dim: true }); k.lantern(1.5, 3.2, 3.5, { dim: true });
  k.box(1.6, .08, .8, wood, 0, .8, 5, { solid: true }); for (const sx of [-.7, .7]) for (const sz of [-.3, .3]) k.box(.08, .8, .08, dwood, sx, .4, 5 + sz);
  k.box(.5, .45, .5, wood, -1.6, .22, 5, { solid: true }); k.box(.5, .45, .5, wood, 1.6, .22, 5, { solid: true });
  // cửa chính có niêm phong
  const hallDoor = k.door(0, 8, 'x', 2, { h: 2.6 }); k.refs.hallDoor = hallDoor;
  const seal = k.box(1.7, .22, .02, k.mat('paper', { ts: 1, color: 0xf0e8d0 }), 0, 1.4, 8.15, { cast: false }); seal.rotation.z = .5; k.refs.seal = seal;
  const seal2 = k.box(1.7, .22, .02, k.mat('paper', { ts: 1, color: 0xf0e8d0 }), 0, 1.4, 8.16, { cast: false }); seal2.rotation.z = -.5; k.refs.seal2 = seal2;
  // ===== THƯ PHÒNG (tây) =====
  k.box(.5, 2.8, 5.6, dwood, -14.6, 1.4, 3, { solid: true });
  for (let i = 0; i < 4; i++) { k.box(.55, .06, 5.7, wood, -14.55, .5 + i * .65, 3, { cast: false }); for (let s = 0; s < 9; s++) { const sc = k.cyl(.07, .07, .4, k.flat([0xcdbb8f, 0xb89b6a, 0xd9ccaa][s % 3]), -14.45, .72 + i * .65, .5 + s * .6, { cast: false, seg: 8 }); sc.rotation.x = Math.PI / 2; } }
  k.box(2.4, .1, 1.1, wood, -11, 1, 1.2, { solid: true }); for (const sx of [-1, 1]) for (const sz of [-.4, .4]) k.box(.1, 1, .1, dwood, -11 + sx, .5, 1.2 + sz);
  k.box(.6, .03, .4, k.mat('paper', { ts: 1 }), -11.5, 1.07, 1.2);
  k.refs.candleS = k.candle(-10.4, 1.05, 1.3, { power: 14 });
  const chest = k.box(1.3, .8, .75, dwood, -12.5, .4, 6.9, { solid: true }); k.box(1.32, .08, .77, k.flat(0x8a6a30, { metal: .7, rough: .4 }), -12.5, .82, 6.9); k.box(.18, .22, .05, k.flat(0xb8923a, { metal: .9, rough: .3 }), -12.5, .65, 6.5);
  k.box(4, .02, 2.6, k.flat(0x9a8a60, { rough: 1 }), -11, .06, 4.2, { cast: false });
  k.cyl(.3, .24, .6, k.flat(0x3a2a1c, { rough: .5 }), -8.4, .3, 6.8, { solid: true });
  k.textPlane(1.0, 1.6, ['山', '水'], { w: 128, h: 205, bg: '#cdbb8f', fg: '#2a1c14', size: 60 }, -14.82, 1.9, 5.5, Math.PI / 2);
  // ===== PHÒNG NGỦ (đông) =====
  k.box(3.2, .45, 2.2, wood, 12.4, .22, .6, { solid: true }); k.box(3.0, .18, 2.0, k.mat('fabric', { color: 0xb8aa90, ts: 1 }), 12.4, .54, .6);
  k.box(.6, .15, .8, k.mat('fabric', { color: 0xcfc4aa, ts: 1 }), 13.5, .7, .6);
  const netM = new THREE.MeshStandardMaterial({ color: 0xe6e2d6, transparent: true, opacity: .2, side: THREE.DoubleSide, roughness: 1, depthWrite: false });
  for (const [w, h, d, x, y, z] of [[3.3, 2, .02, 12.4, 1.5, -.5], [3.3, 2, .02, 12.4, 1.5, 1.7], [.02, 2, 2.3, 10.8, 1.5, .6], [.02, 2, 2.3, 14, 1.5, .6]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), netM); m.position.set(x, y, z); k.group.add(m); }
  k.box(.12, 2.6, .12, dwood, 10.7, 1.3, -.5); k.box(.12, 2.6, .12, dwood, 14.1, 1.3, -.5); k.box(.12, 2.6, .12, dwood, 10.7, 1.3, 1.7); k.box(.12, 2.6, .12, dwood, 14.1, 1.3, 1.7);
  k.box(.9, 2.2, 1.6, dwood, 14.4, 1.1, 3.6, { solid: true });
  k.box(1.4, .08, .8, wood, 9, .8, 6.9, { solid: true }); for (const sx of [-.6, .6]) k.box(.08, .8, .08, dwood, 9 + sx, .4, 6.9);
  k.box(.4, .04, .3, k.mat('paper', { ts: 1 }), 9, .86, 6.9);
  // gương đồng
  k.box(.08, 1.8, .6, dwood, 14.7, .9, 6.2, { solid: true }); const mirror = k.cyl(.35, .35, .04, k.flat(0xb89a5a, { metal: 1, rough: .15 }), 14.62, 1.5, 6.2, { cast: false }); mirror.rotation.z = Math.PI / 2;
  // ===== BẾP =====
  k.box(2.2, .9, 1.2, k.mat('stone', { color: 0x6a625a, ts: 1.5 }), -5.2, .45, -8.6, { solid: true });
  k.refs.stove = k.candle(-5.2, .92, -8.6, { lit: true, power: 11, r: 4 });
  k.cyl(.45, .38, .5, k.flat(0x1c1a18, { metal: .6, rough: .5 }), -5.2, 1.15, -8.6, { solid: true });
  for (const [x, z] of [[-6.4, -4], [-6.4, -5.2], [6.4, -4], [6.4, -6], [5.2, -9.2]]) k.cyl(.45, .35, .9, k.flat(0x4a3a2a, { rough: .6 }), x, .45, z, { solid: true });
  k.box(2.2, .09, 1.1, wood, 2, .85, -5, { solid: true }); for (const sx of [-.9, .9]) for (const sz of [-.4, .4]) k.box(.09, .85, .09, dwood, 2 + sx, .42, -5 + sz);
  const bdoor = k.door(0, -10, 'x', 2, { h: 2.6, dir: 1.55 }); bdoor.col.on = true; k.refs.backDoor = bdoor;
  // lịch
  for (const [x, y, z, ry] of [[-11.5, 1.12, 1.4, 0], [13.6, .79, .6, 0], [-6.9, 1.7, -8.2, Math.PI / 2]]) { const c = k.box(.18, .22, .02, k.mat('paper', { ts: 1 }), x, y, z, { cast: false }); c.rotation.y = ry; }
  // bóng ma tĩnh gác sân (trang trí) - chỉ hình ảnh
  // tương tác
  k.refs.seal_i = k.interact('seal', 'Tờ niêm phong', 0, 1.4, 8.4, { r: 1.2, reach: 3.6 });
  k.interact('well', 'Miệng giếng', -9, .8, 14, { r: 1.1, reach: 3 });
  k.interact('tablets', 'Bài vị gia tiên', 0, 1.5, -1.5, { r: 1 });
  k.interact('couplet', 'Câu đối', -2.5, 1.9, -1.5, { r: .6 });
  k.refs.cA = k.interact('candleA', 'Thắp nến thờ', -1.2, 1.2, -1.1, { r: .5, glint: true }); k.refs.cB = k.interact('candleB', 'Thắp nến thờ', 1.2, 1.2, -1.1, { r: .5, glint: true });
  k.refs.incense = k.interact('incense', 'Thắp hương', 0, 1.25, -1.1, { r: .5, enabled: false });
  k.refs.drawer = k.interact('drawer', 'Ngăn kéo bàn thờ', 0, .65, -.8, { r: .8, enabled: false });
  k.interact('candleS', 'Thắp nến', -10.4, 1.15, 1.3, { r: .5 });
  k.interact('cal7', 'Tờ lịch', -11.5, 1.12, 1.4, { r: .5 }); k.interact('cal3', 'Tờ lịch dưới gối', 13.5, .8, .6, { r: .6 }); k.interact('cal1', 'Tờ lịch trên vách bếp', -6.8, 1.7, -8.2, { r: .6 });
  k.interact('chest', 'Rương gỗ khóa số', -12.5, .7, 6.8, { r: .9 });
  k.interact('diary', 'Cuốn sổ nhỏ', 9, .9, 6.9, { r: .6, glint: true });
  k.refs.mirror = k.interact('mirror', 'Gương đồng', 14.6, 1.5, 6.2, { r: .8 });
  k.interact('oil1', 'Bình dầu', -8.4, .7, 6.8, { r: .6, glint: true }); k.interact('oil2', 'Bình dầu', 5.2, 1.0, -9.2, { r: .6, glint: true });
  k.interact('oil3', 'Bình dầu cạnh giếng', -10.3, .3, 15.3, { r: .7, glint: true });
  k.cyl(.3, .24, .6, k.flat(0x3a2a1c, { rough: .5 }), -10.3, .3, 15.3, { cast: false });
  k.refs.backI = k.interact('backdoor', 'Cửa hậu', 0, 1.3, -9.7, { r: 1.2, reach: 3 });
  // đèn ánh trăng yếu qua cửa sổ (1 đèn lạnh ở sân)
  k.light(0x6080c0, 10, 22, 0, 6, 17, .03);
  // bụi + đom đóm xanh
  k.points(120, [-14, 14, .3, 3.5, -9, 7], .07, 0xdfe8ff, { opacity: .35, speed: .4 });
  // vị trí sinh bóng ma
  k.ghostSpawns = [[-11, 5], [12, 4], [0, -7], [0, 17], [-12, 18], [12, 20]];
  k.checkpoint = { x: 0, z: 24, yaw: 0 };
  return k;
}

// ======================= CHƯƠNG III: LỆ CHI VIÊN =======================
export function buildCh3(T) {
  const k = new Kit(T);
  k.fog = { color: 0x0a1018, density: .027 }; k.hemi = { sky: 0x2f3e5c, ground: 0x0e100a, intensity: .6 };
  k.spawn = { x: 0, z: 40, yaw: 0 }; k.bounds = [-40, 40, -46, 43]; k.surface = 'grass';
  k.sky();
  const stone = k.mat('stone', { color: 0xa0a29c, ts: 3 }), wood = k.mat('wood', { color: 0x75523a }), dwood = k.mat('wood', { color: 0x44301f });
  const dirt = k.mat('dirt', { color: 0xb0a08c, ts: 3 });
  k.box(220, .2, 220, k.mat('grass', { color: 0x9aae96, ts: 4 }), 0, -.1, 0, { cast: false });
  // đường đất
  k.box(3, .06, 46, dirt, 0, .02, 17, { cast: false }); k.box(12.5, .06, 3, dirt, 6.25, .02, -4.5, { cast: false });
  k.box(3, .06, 34, dirt, 12.5, .02, -19.5, { cast: false }); k.box(12.5, .06, 3, dirt, 6.25, .02, -37, { cast: false });
  k.cyl(5.5, 5.5, .08, stone, 0, .03, -38.5, { cast: false, seg: 28 });
  // hồ nước
  const water = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshStandardMaterial({ color: 0x0a1a22, roughness: .12, metalness: .35, bumpMap: T.ripple.bump, bumpScale: .8, emissive: 0x050c12 }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, -.08, -15); water.receiveShadow = true; k.group.add(water);
  T.ripple.bump.repeat.set(3, 3);
  k.updaters.push((dt, t) => { T.ripple.bump.offset.set(t * .01, t * .014); });
  // viền hồ + chặn nước (collider)
  const curb = k.mat('stone', { color: 0x80827c, ts: 2 });
  k.box(18.6, .35, .5, curb, 0, .1, -6, { cast: false }); k.box(18.6, .35, .5, curb, 0, .1, -24, { cast: false }); k.box(.5, .35, 18, curb, -9, .1, -15, { cast: false }); k.box(.5, .35, 18, curb, 9, .1, -15, { cast: false });
  for (const [x0, x1, z0, z1] of [[-9.3, -1.2, -11, -5.7], [1.2, 9.3, -11, -5.7], [-9.3, -4, -24.3, -11], [4, 9.3, -24.3, -11], [-4, 4, -24.3, -18]]) k.colliders.push({ x0, x1, z0, z1, on: true, h: 1 });
  // cầu + thuỷ đình
  k.box(2.3, .16, 5.3, wood, 0, .2, -8.5, { cast: true });
  for (const s of [-1, 1]) { k.box(.1, .12, 5.3, dwood, s * 1.1, .95, -8.5, { cast: false }); k.colliders.push({ x0: s * 1.1 - .12, x1: s * 1.1 + .12, z0: -11, z1: -6, on: true, h: 1 }); for (let z = -6.2; z > -11; z -= 1.3) k.box(.1, .85, .1, dwood, s * 1.1, .55, z, { cast: false }); }
  k.box(8, .45, 7, stone, 0, .12, -14.5, { cast: true });
  for (const x of [-3, 3]) for (const z of [-12.2, -16.8]) k.pillar(x, z, 3.4);
  k.roof(-3.6, 3.6, -17.6, -11.4, 3.5, 1.9, { ov: .9 });
  k.box(2.2, .1, 1.1, wood, 0, .85, -14.5, { solid: true }); for (const sx of [-.9, .9]) for (const sz of [-.4, .4]) k.box(.1, .85, .1, dwood, sx, .43, -14.5 + sz);
  k.box(.5, .04, .36, k.mat('paper', { ts: 1 }), 0, .93, -14.5);
  k.refs.pc = [k.candle(-.8, .96, -14.7, { lit: true, power: 14, r: 4 }), k.candle(.8, .96, -14.3, { lit: true, power: 14, r: 4 }), k.candle(0, .96, -15.5, { lit: true, power: 0, r: 4 })];
  k.lantern(0, 3.0, -14.5, { light: 10, dist: 12 });
  // sen
  const leafM = new THREE.MeshStandardMaterial({ color: 0x1c3a26, roughness: .8, side: THREE.DoubleSide });
  for (let i = 0; i < 50; i++) { let x, z; do { x = rand(-8.4, 8.4); z = rand(-23.6, -6.6); } while ((Math.abs(x) < 1.8 && z > -11.5) || (Math.abs(x) < 4.4 && z < -10.6 && z > -18.4)); const l = new THREE.Mesh(new THREE.CircleGeometry(rand(.3, .6), 12), leafM); l.rotation.x = -Math.PI / 2; l.position.set(x, -.05, z); k.group.add(l); }
  const petal = k.flat(0xe8a0b8, { em: 0xb85878, ei: .6 });
  for (let i = 0; i < 12; i++) { let x, z; do { x = rand(-8, 8); z = rand(-23.4, -7); } while ((Math.abs(x) < 1.8 && z > -11.5) || (Math.abs(x) < 4.4 && z < -10.6 && z > -18.4)); const p = new THREE.Mesh(new THREE.ConeGeometry(.14, .2, 8), petal); p.position.set(x, 0, z); k.group.add(p); }
  // hoa đăng trôi
  const boats = [];
  for (let i = 0; i < 16; i++) {
    let x, z; do { x = rand(-8.2, 8.2); z = rand(-23.4, -6.8); } while ((Math.abs(x) < 1.8 && z > -11.5) || (Math.abs(x) < 4.4 && z < -10.6 && z > -18.4));
    const b = new THREE.Group(); b.position.set(x, -.02, z);
    const bm = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .08, 10), k.flat(0xe8d8b0, { em: 0xffa050, ei: 1.5 })); b.add(bm);
    const gl = k.glow(0, .18, 0, 1.4, 0xff9a50); k.group.remove(gl); b.add(gl); k.group.add(b); b.userData.ph = Math.random() * 6; boats.push(b);
  }
  k.refs.boats = boats;
  k.updaters.push((dt, t) => boats.forEach(b => { b.position.y = -.03 + Math.sin(t * 1.3 + b.userData.ph) * .015; b.rotation.y += dt * .05; }));
  // đèn đường đá dọc lối vào
  for (let i = 0; i < 6; i++) { const z = 36 - i * 7, x = i % 2 ? 2.4 : -2.4; k.box(.35, 1.0, .35, stone, x, .5, z, { solid: true }); k.box(.5, .4, .5, k.flat(0xffa860, { em: 0xff9a3c, ei: 2 }), x, 1.2, z, { cast: false }); k.glow(x, 1.2, z, 2.2, 0xff9a40); }
  // cây vải (instanced)
  const rng = () => Math.random();
  const trees = [];
  for (let x = -34; x <= 34; x += 7.2) for (let z = -42; z <= 40; z += 7.2) {
    const tx = x + rand(-1.4, 1.4), tz = z + rand(-1.4, 1.4);
    if (Math.abs(tx) < 4.5 && tz > -9) continue; if (tx > -12.5 && tx < 12.5 && tz < -1 && tz > -27.5) continue;
    if (Math.abs(tx - 12.5) < 3.4 && tz < -1 && tz > -38.5) continue; if (tz < -33 && tz > -41 && tx > -12 && tx < 14) continue;
    trees.push([tx, tz, rand(.85, 1.3)]);
  }
  const trunkG = new THREE.CylinderGeometry(.2, .32, 2.8, 8), canG = new THREE.IcosahedronGeometry(1, 1);
  const trunkI = new THREE.InstancedMesh(trunkG, k.mat('bark', { color: 0x9a8a78, ts: 2 }), trees.length);
  const canI = new THREE.InstancedMesh(canG, new THREE.MeshStandardMaterial({ color: 0x1f3b24, roughness: .95 }), trees.length * 5);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(); let ci = 0;
  trees.forEach(([x, z, s], i) => {
    ps.set(x, 1.4 * s, z); sc.set(s, s, s); m4.compose(ps, q, sc); trunkI.setMatrixAt(i, m4);
    for (let j = 0; j < 5; j++) { const a = j * 1.25 + i, r = j ? 1.3 * s : 0; ps.set(x + Math.cos(a) * r, (3.5 + (j ? rand(-.3, .5) : .6)) * s, z + Math.sin(a) * r); const cs = (j ? rand(1.3, 1.8) : 2.0) * s; sc.set(cs, cs * .8, cs); m4.compose(ps, q, sc); canI.setMatrixAt(ci++, m4); }
    k.colliders.push({ x0: x - .4, x1: x + .4, z0: z - .4, z1: z + .4, on: true, h: 3 });
  });
  trunkI.castShadow = canI.castShadow = true; trunkI.receiveShadow = true; k.group.add(trunkI, canI);
  // cổ thụ + bia + lò than
  k.cyl(.7, 1.1, 6, k.mat('bark', { color: 0x9a8a78, ts: 2 }), 0, 3, -42, { solid: true, seg: 14 });
  const bigG = new THREE.MeshStandardMaterial({ color: 0x1d3822, roughness: .95 });
  for (let j = 0; j < 7; j++) { const a = j * .9, mm = new THREE.Mesh(canG, bigG); const s = rand(3, 4.2); mm.scale.set(s, s * .7, s); mm.position.set(Math.cos(a) * 3, 6.4 + rand(-.4, .8), -42 + Math.sin(a) * 3); mm.castShadow = true; k.group.add(mm); }
  k.box(1.3, 2.3, .35, k.mat('stone', { color: 0x6a6c68, ts: 1.5 }), 3.8, 1.15, -38, { solid: true });
  k.textPlane(.9, 1.6, ['荔', '枝', '園'], { w: 128, h: 230, bg: '#4a4c48', fg: '#d8d4c4', size: 60 }, 3.8, 1.3, -37.8);
  k.box(1.0, .6, 1.0, k.flat(0x201c18, { metal: .5, rough: .6 }), 1.7, .3, -37, { solid: true });
  k.box(.8, .02, .8, k.flat(0xff6a20, { em: 0xff5010, ei: 3 }), 1.7, .62, -37, { cast: false });
  k.refs.brazier = k.candle(1.7, .6, -37, { lit: true, power: 26, r: 5, dist: 14 }); k.refs.brazier.flame.scale.set(2, 2, 1);
  const clerk = makeClerk(T); clerk.position.set(-1.0, 0, -37); clerk.rotation.y = .9; clerk.visible = false; k.group.add(clerk); k.refs.clerk = clerk;
  // tương tác
  k.interact('oil_a', 'Bình dầu', 3.6, .7, 31, { r: .7, glint: true }); k.interact('oil_b', 'Bình dầu', -3.4, .7, 12, { r: .7, glint: true }); k.interact('oil_c', 'Bình dầu', 14.3, .7, -22, { r: .7, glint: true });
  for (const [x, z] of [[3.6, 31], [-3.4, 12], [14.3, -22]]) k.cyl(.3, .24, .6, k.flat(0x3a2a1c, { rough: .5 }), x, .3, z, { cast: false });
  k.interact('lantern', 'Ngọn hoa đăng', .8, .35, -7.5, { r: .8 });
  k.cyl(.14, .11, .08, k.flat(0xe8d8b0, { em: 0xffa050, ei: 1.6 }), .8, .32, -7.5, { cast: false });
  k.refs.frag = k.interact('frag5', 'Mảnh giấy cuối cùng', 0, .98, -14.5, { r: .8, glint: true });
  k.refs.final = k.interact('final', 'Ông Đỗ', -1.0, 1.3, -37, { r: 1.1, reach: 3.4, enabled: false });
  k.refs.stele = k.interact('stele', 'Bia đá Lệ Chi Viên', 3.8, 1.3, -37.6, { r: .9, reach: 3 });
  // mây sương thấp
  const mistM = new THREE.MeshBasicMaterial({ map: k.glowTex, color: 0x6a7a96, transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide });
  const mists = [];
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rand(10, 18), rand(10, 18)), mistM); m.rotation.x = -Math.PI / 2; m.position.set(rand(-30, 30), rand(.3, 1.1), rand(-42, 40)); m.userData.v = rand(-.25, .25); m.userData.ph = Math.random() * 6; k.group.add(m); mists.push(m); }
  k.updaters.push((dt, t) => mists.forEach(m => { m.position.x += m.userData.v * dt; if (m.position.x > 36) m.position.x = -36; if (m.position.x < -36) m.position.x = 36; }));
  // đom đóm
  k.points(110, [-20, 20, .4, 3, -40, 40], .22, 0xc8ff9a, { opacity: .9, blink: true, speed: 1.4 });
  // trăng
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTexture(), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  moon.scale.set(80, 80, 1); k.group.add(moon); k.refs.moonSprite = moon; k.moonDir = new THREE.Vector3(-.35, .55, -.75).normalize();
  const sun = new THREE.DirectionalLight(0x8aa4d8, .7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc2 = sun.shadow.camera; sc2.left = -34; sc2.right = 34; sc2.top = 34; sc2.bottom = -34; sc2.near = 1; sc2.far = 160; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  k.group.add(sun, sun.target); k.refs.moon = sun;
  k.updaters.push((dt, t, ctx) => {
    const cp = ctx.camera.position; sun.position.copy(cp).addScaledVector(k.moonDir, 80); sun.target.position.copy(cp); sun.target.updateMatrixWorld();
    moon.position.copy(cp).addScaledVector(k.moonDir, 250);
  });
  // vị trí sinh bóng ma + bóng gác
  k.ghostSpawns = [[-22, 14], [22, 2], [-20, -30], [22, -34], [-26, 30]];
  k.watchers = [[-5, 30], [5.5, 24], [-6, 16], [6.5, 9], [-5, 3], [10, -9], [15.5, -16], [9.5, -27], [15.5, -31], [-12, -9], [12, 14]];
  k.checkpoint = { x: 0, z: 40, yaw: 0 };
  return k;
}
