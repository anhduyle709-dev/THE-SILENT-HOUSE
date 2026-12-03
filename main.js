// ============================================================
//  THE SILENT HOUSE — Hồ sơ Lệ Chi Viên · Bản 0.2
//  Vòng lặp game, điều khiển, bóng oan, thang tỉnh táo, kịch bản 3 chương.
// ============================================================
import * as THREE from 'three';
import { buildTextures } from './tex.js';
import { Sound } from './audio.js';
import { createFX } from './fx.js';
import { buildCh1, buildCh2, buildCh3, makeGhost } from './world.js';
import * as S from './story.js';

const $ = s => document.querySelector(s);
const isMobile = matchMedia('(pointer:coarse)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const SAVE_KEY = 'tsh_save_v2';

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.1 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('#game').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, .05, 400);
camera.rotation.order = 'YXZ'; scene.add(camera);
const hemi = new THREE.HemisphereLight(0x5c6a76, 0x241a10, .5); scene.add(hemi);
// đèn dầu cầm tay
const lamp = new THREE.PointLight(0xffb060, 28, 14, 2); lamp.position.set(.25, -.15, -.5); camera.add(lamp);
const handLamp = new THREE.Group(); camera.add(handLamp); handLamp.position.set(.34, -.34, -.62);
{
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .14, 10), new THREE.MeshStandardMaterial({ color: 0xffa860, emissive: 0xff9a3c, emissiveIntensity: 2.4 }));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 10), new THREE.MeshStandardMaterial({ color: 0x2a1b12 }));
  cap.position.y = .08; const cap2 = cap.clone(); cap2.position.y = -.08;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.05, .005, 6, 12), new THREE.MeshStandardMaterial({ color: 0x2a1b12 })); ring.position.y = .16;
  handLamp.add(body, cap, cap2, ring); handLamp.visible = false;
}
let fx = { ok: false, u: { time: {}, aberr: {}, grain: {}, vig: {}, warp: {}, flash: {}, dark: {}, desat: {}, tint: {} }, render: () => renderer.render(scene, camera), resize() { } };

// ---------- trạng thái ----------
const sound = new Sound();
let T = null;
const P = { x: 0, z: 0, yaw: 0, pitch: 0, bob: 0, stepD: 0, moving: false, roll: 0 };
const G = {
  started: false, loading: false, dead: false, chapter: 0, kit: null, token: 0,
  evidence: [], codex: [], frags: [], flags: {}, sanity: 100, oil: 100, hasLamp: false, lampOn: true,
  hunters: [], watchers: [], flash: 0, dark: 0, tension: 0, scareT: 25, checkpoint: null, nearest: null,
  dlgOpen: false, lockDigits: [0, 0, 0], clerkWalk: null, stress: 0, fadeBlack: false, subT: 0, tabletShake: 0, sanityOn: false, ended: false
};
window.__game = { G, P, scene, camera, S };
const keys = {};

// ---------- tiện ích UI ----------
const vis = s => { const e = $(s); return e && !e.classList.contains('hidden'); };
const show = s => $(s).classList.remove('hidden'), hide = s => $(s).classList.add('hidden');
function blocked() { return !G.started || G.loading || G.dead || G.ended || vis('#dialogue') || vis('#reader') || vis('#notebook') || vis('#lock') || vis('#choice') || vis('#card') || vis('#startScreen'); }
const later = (ms, fn) => { const tok = G.token; setTimeout(() => { if (tok === G.token) fn(); }, ms); };
let noticeTO = 0;
function notice(t, ms = 2600) { const e = $('#notice'); e.textContent = t; show('#notice'); clearTimeout(noticeTO); noticeTO = setTimeout(() => hide('#notice'), ms); }
let subTO = 0;
function sub(t, ms = 2800) { const e = $('#sub'); e.textContent = t; show('#sub'); clearTimeout(subTO); subTO = setTimeout(() => hide('#sub'), ms); }
function objective(t) { $('#objective').textContent = 'Nhiệm vụ: ' + t; const e = $('#objective'); e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); }
function lockPointer() { if (isMobile) return; try { const r = renderer.domElement.requestPointerLock?.(); r?.catch?.(() => { }); } catch (e) { /* ignore */ } }
function unlockPointer() { try { document.exitPointerLock?.(); } catch (e) { /* ignore */ } }

// ---------- hội thoại ----------
const dlg = { lines: [], i: 0, cb: null, typing: false, pos: 0, full: '' };
function say(lines, cb) { dlg.lines = lines; dlg.i = 0; dlg.cb = cb || null; show('#dialogue'); showLine(); unlockPointer(); }
function showLine() { const [sp, tx] = dlg.lines[dlg.i]; $('#speaker').textContent = sp; $('#speaker').className = sp === 'Lâm' ? 'speaker me' : 'speaker'; dlg.full = tx; dlg.pos = 0; dlg.typing = true; $('#line').textContent = ''; }
function typeTick(dt) { if (!dlg.typing) return; dlg.pos += dt * 55; const n = Math.floor(dlg.pos); $('#line').textContent = dlg.full.slice(0, n); if (n >= dlg.full.length) { dlg.typing = false; $('#line').textContent = dlg.full; } }
function nextLine() {
  if (!vis('#dialogue')) return;
  if (dlg.typing) { dlg.pos = 1e9; typeTick(0); return; }
  sound.click(); dlg.i++;
  if (dlg.i >= dlg.lines.length) { hide('#dialogue'); const cb = dlg.cb; dlg.cb = null; lockPointer(); cb && cb(); } else showLine();
}
$('#nextLine').onclick = nextLine;

// ---------- sổ điều tra ----------
function addClue(c) { if (c && !G.evidence.some(e => e.id === c.id)) { G.evidence.push(c); notice('Ghi vào sổ: ' + c.name); save(); return true; } return false; }
function addCodex(id) { if (id && !G.codex.includes(id)) { G.codex.push(id); setTimeout(() => notice('Mở tư liệu lịch sử: ' + S.CODEX[id].title, 3400), 900); save(); } }
let nbTab = 'clue';
function renderNotebook() {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === nbTab));
  const el = $('#nbContent'); let h = '';
  if (nbTab === 'clue') h = G.evidence.length ? G.evidence.map(e => `<div class="evidence"><b>${e.name}</b>${e.desc}</div>`).join('') : '<div class="empty">Chưa có manh mối nào.</div>';
  if (nbTab === 'codex') h = G.codex.length ? G.codex.map(id => `<div class="evidence hist"><b>${S.CODEX[id].title}</b>${S.CODEX[id].body}</div>`).join('') : '<div class="empty">Tư liệu lịch sử sẽ mở dần khi bạn đọc hồ sơ.</div>';
  if (nbTab === 'page') {
    h = `<div class="empty">Tờ 18 bị cắt: ${G.frags.length}/5 mảnh</div>` + S.FRAGMENTS.map(f => G.frags.includes(f.id) ? `<div class="evidence frag"><b>Mảnh ${f.id}</b>${f.text}</div>` : `<div class="evidence lost"><b>Mảnh ${f.id}</b>…chưa tìm thấy…</div>`).join('');
  }
  el.innerHTML = h;
}
function toggleBook() { if (blocked() && !vis('#notebook')) return; if (vis('#notebook')) { hide('#notebook'); lockPointer(); } else { renderNotebook(); show('#notebook'); unlockPointer(); } }
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { nbTab = b.dataset.tab; renderNotebook(); sound.click(); });
$('#closeNotebook').onclick = () => { hide('#notebook'); lockPointer(); };

// ---------- đọc tư liệu ----------
let readerCb = null;
function reader(title, body, cb) { $('#readerTitle').textContent = title; $('#readerBody').innerHTML = body; readerCb = cb || null; show('#reader'); unlockPointer(); sound.paper(); }
function readDoc(id, cb) {
  const d = S.DOCS[id]; if (!d) return cb && cb();
  reader(d.title, d.body, cb); addClue(d.clue); addCodex(d.codex);
}
function closeReader() { if (!vis('#reader')) return; hide('#reader'); lockPointer(); const cb = readerCb; readerCb = null; cb && cb(); }
$('#closeReader').onclick = closeReader;

// ---------- mảnh trang ----------
function updateFragHud() { document.querySelectorAll('#fragRow span').forEach((s, i) => s.classList.toggle('on', G.frags.includes(i + 1))); }
function giveFragment(n, cb) {
  if (G.frags.includes(n)) return cb && cb();
  G.frags.push(n); updateFragHud(); sound.pickup(); save();
  const f = S.FRAGMENTS[n - 1];
  reader(`Mảnh trang ${n}/5`, `<p class="frag-text">"${f.text}"</p><p class="note">Một mảnh của tờ 18 bị cắt. ${G.frags.length}/5.</p>`, cb);
}

// ---------- lưu ----------
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ chapter: G.chapter, evidence: G.evidence, codex: G.codex, frags: G.frags })); } catch (e) { /* ignore */ } }
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

// ---------- va chạm & tầm nhìn ----------
const RAD = .32;
function collide(nx, nz) {
  const cs = G.kit.colliders;
  for (const c of cs) { if (!c.on) continue; if (nx > c.x0 - RAD && nx < c.x1 + RAD && nz > c.z0 - RAD && nz < c.z1 + RAD) return true; }
  return false;
}
function losBlocked(ax, ay, az, bx, by, bz) {
  for (const c of G.kit.colliders) {
    if (!c.on) continue; let t0 = 0, t1 = 1, ok = true; const dx = bx - ax, dz = bz - az;
    for (const [a, d, lo, hi] of [[ax, dx, c.x0, c.x1], [az, dz, c.z0, c.z1]]) {
      if (Math.abs(d) < 1e-9) { if (a < lo || a > hi) { ok = false; break; } }
      else { let ta = (lo - a) / d, tb = (hi - a) / d; if (ta > tb) { const q = ta; ta = tb; tb = q; } t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) { ok = false; break; } }
    }
    if (!ok) continue;
    const y = ay + (by - ay) * t0; if (y < c.h - .02) return true;
  }
  return false;
}
const fwd = () => [-Math.sin(P.yaw), -Math.cos(P.yaw)];
function inView(x, z, y = 1.2, cone = .78) {
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || .001, [fx_, fz] = fwd();
  if ((dx * fx_ + dz * fz) / d < cone) return false;
  return !losBlocked(P.x, 1.65, P.z, x, y, z);
}
function nearSafe() { for (const c of G.kit.safe) if (c.lit && Math.hypot(c.x - P.x, c.z - P.z) < c.r) return c; return null; }

// ---------- bóng oan ----------
class Ghost {
  constructor(kind, x, z) {
    this.kind = kind; this.m = makeGhost(T, kind === 'hunter' ? 1.05 : 1); this.m.position.set(x, 0, z); this.x = x; this.z = z;
    this.active = kind === 'watcher'; this.stare = 0; this.speed = 1.15; this.ph = Math.random() * 9; this.seen = false; this.m.visible = this.active;
    G.kit.group.add(this.m);
  }
  place(x, z) { this.x = x; this.z = z; this.m.position.set(x, 0, z); }
  respawnFar() {
    const sp = G.kit.ghostSpawns.map(([x, z]) => ({ x, z, d: Math.hypot(x - P.x, z - P.z) })).filter(s => s.d > 13 && !inView(s.x, s.z)).sort(() => Math.random() - .5);
    const s = sp[0] || { x: P.x + 20, z: P.z + 8 }; this.place(s.x, s.z); this.stare = 0;
  }
  activate(x, z) { this.active = true; this.m.visible = true; if (x === undefined) this.respawnFar(); else this.place(x, z); }
  update(dt, t) {
    if (!this.active) return;
    const dx = P.x - this.x, dz = P.z - this.z, d = Math.hypot(dx, dz) || .001;
    const seen = d < 45 && inView(this.x, this.z); this.seen = seen;
    if (this.kind === 'hunter') {
      if (seen) {
        this.stare += dt; G.stress = Math.max(G.stress, clamp(1 - d / 16, .15, 1));
        if (this.stare > 7 && d > 2.5) { sound.wail(P.x < this.x ? -.6 : .6); this.respawnFar(); this.stare = 0; sub('…nhìn… ta…', 1500); }
      } else {
        this.stare = Math.max(0, this.stare - dt * .6);
        const sp = this.speed * (1 + G.frags.length * .08);
        this.x += dx / d * sp * dt; this.z += dz / d * sp * dt;
        if (Math.random() < dt * .6) sound.creak();
      }
      // nến thờ đang cháy xua bóng oan
      for (const c of G.kit.safe) if (c.lit) { const cx = this.x - c.x, cz = this.z - c.z, cd = Math.hypot(cx, cz); if (cd < c.r) { this.x = c.x + cx / (cd || 1) * c.r; this.z = c.z + cz / (cd || 1) * c.r; } }
      if (d < .95 && !G.dead && !nearSafe()) caught();
      G.tension = Math.max(G.tension, clamp(1 - d / 18, 0, 1) * (seen ? 1 : .85));
    } else {                                    // bóng gác: chỉ nhích khi không bị nhìn
      if (!seen && d < 32 && d > (G.flags.chase ? 3.2 : 7.5)) { const sp = G.flags.chase ? .85 : .3; this.x += dx / d * sp * dt; this.z += dz / d * sp * dt; }
      if (seen) G.stress = Math.max(G.stress, clamp(1 - d / 22, 0, .6));
    }
    this.m.position.set(this.x, Math.sin(t * 1.4 + this.ph) * .05, this.z);
    if (!seen || this.kind === 'watcher') this.m.rotation.y = Math.atan2(dx, dz);
    this.m.rotation.z = Math.sin(t * .9 + this.ph) * .04;
    this.m.userData.head.rotation.z = seen ? Math.sin(t * 40) * .02 : Math.sin(t * .7 + this.ph) * .12;
  }
}

let flashGhost = null;
function peek(dist = 9, ms = 650) {
  if (!flashGhost) { flashGhost = makeGhost(T); flashGhost.visible = false; scene.add(flashGhost); }
  const a = P.yaw + rand(-.5, .5), x = P.x - Math.sin(a) * dist, z = P.z - Math.cos(a) * dist;
  if (collide(x, z) || losBlocked(P.x, 1.65, P.z, x, 1.2, z)) return;
  flashGhost.position.set(x, 0, z); flashGhost.rotation.y = Math.atan2(P.x - x, P.z - z); flashGhost.visible = true;
  const tok = G.token; setTimeout(() => { if (tok === G.token || true) flashGhost.visible = false; }, ms);
}
function peekBehind(ms = 1000) {
  if (!flashGhost) { flashGhost = makeGhost(T); flashGhost.visible = false; scene.add(flashGhost); }
  const [fx_, fz] = fwd(), x = P.x - fx_ * 2.2, z = P.z - fz * 2.2;
  flashGhost.position.set(x, 0, z); flashGhost.rotation.y = Math.atan2(P.x - x, P.z - z); flashGhost.visible = true;
  setTimeout(() => { flashGhost.visible = false; }, ms);
}

// ---------- bị bắt / hồi sinh ----------
function caught() {
  if (G.dead) return; G.dead = true; sound.stinger(); G.flash = 1; unlockPointer(); G.sanity = Math.max(G.sanity, 20);
  $('#failTip').textContent = S.TIPS[Math.floor(Math.random() * S.TIPS.length)];
  setTimeout(() => show('#fail'), 500);
  later(4200, () => {
    const c = G.checkpoint || G.kit.checkpoint || G.kit.spawn; P.x = c.x; P.z = c.z; P.yaw = c.yaw ?? 0; P.pitch = 0;
    G.sanity = Math.max(G.sanity, 55); G.oil = Math.max(G.oil, 30); G.hunters.forEach(h => { if (h.active) h.respawnFar(); });
    hide('#fail'); G.dead = false; G.dark = 1; lockPointer();
  });
}

// ---------- nạp chương ----------
const BUILD = { 1: buildCh1, 2: buildCh2, 3: buildCh3 };
function fade(to, ms = 900) { const e = $('#fade'); e.style.transition = `opacity ${ms}ms`; e.style.opacity = to ? 1 : 0; return new Promise(r => setTimeout(r, ms)); }
async function loadChapter(n, { restore = false } = {}) {
  G.loading = true; G.token++; unlockPointer(); hide('#dialogue'); hide('#reader'); hide('#notice'); hide('#sub');
  await fade(true, G.chapter ? 900 : 10);
  if (G.kit) { scene.remove(G.kit.group); G.kit.group.traverse(o => { o.geometry?.dispose?.(); }); }
  G.hunters = []; G.watchers = []; G.clerkWalk = null; G.flags = {}; G.chapter = n; G.tension = 0; G.stress = 0;
  const kit = G.kit = BUILD[n](T); scene.add(kit.group);
  scene.fog = new THREE.FogExp2(kit.fog.color, kit.fog.density); scene.background = new THREE.Color(kit.fog.color);
  if (n === 3) scene.background = null;
  hemi.color.set(kit.hemi.sky); hemi.groundColor.set(kit.hemi.ground); hemi.intensity = kit.hemi.intensity;
  lamp.castShadow = !isMobile && n < 3; if (lamp.castShadow) { lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -.003; lamp.shadow.camera.near = .1; lamp.shadow.camera.far = 14; }
  P.x = kit.spawn.x; P.z = kit.spawn.z; P.yaw = kit.spawn.yaw; P.pitch = 0; G.checkpoint = { ...kit.spawn };
  G.sanityOn = n > 1; G.sanity = Math.max(G.sanity, n > 1 ? 85 : 100); if (n === 1) { G.oil = 100; G.hasLamp = false; } else { G.hasLamp = true; G.oil = Math.max(G.oil, 70); }
  G.lampOn = true; handLamp.visible = G.hasLamp; $('#oilWrap').classList.toggle('hidden', n === 1); $('#sanWrap').classList.toggle('hidden', n === 1);
  if (restore) { G.frags = n === 2 ? [1] : n === 3 ? [1, 2, 3, 4] : []; }
  updateFragHud();
  $('#chapterLabel').textContent = `HỒ SƠ LỆ CHI VIÊN • ${S.CHAPTERS[n].num}`;
  sound.init(); sound.ambient('ch' + n);
  // thực thể
  if (n === 2) { G.hunters.push(new Ghost('hunter', 0, 20)); G.hunters[0].active = false; G.hunters[0].m.visible = false; [[-6, 18], [7, 17], [-13.5, 14]].forEach(([x, z]) => G.watchers.push(new Ghost('watcher', x, z))); }
  if (n === 3) { for (let i = 0; i < 2; i++) { const h = new Ghost('hunter', 0, 0); h.active = false; h.m.visible = false; h.speed = 1.5; G.hunters.push(h); } kit.watchers.forEach(([x, z]) => G.watchers.push(new Ghost('watcher', x, z))); }
  // thẻ chương
  $('#cardNum').textContent = S.CHAPTERS[n].num; $('#cardTitle').textContent = S.CHAPTERS[n].title; $('#cardText').textContent = S.CHAPTERS[n].text;
  show('#card'); G.loading = false; G.scareT = 22; save();
  await fade(false, 900);
  setTimeout(() => { hide('#card'); startChapterScript(n); }, restore || n === 1 ? 3200 : 3800);
}

// ---------- kịch bản từng chương ----------
function startChapterScript(n) {
  if (n === 1) { say(S.D.intro1, () => { objective('Nói chuyện với ông quản kho Đỗ'); }); }
  if (n === 2) { say(S.D.ch2in, () => objective('Xé tờ niêm phong ở cửa nhà chính')); }
  if (n === 3) { say(S.D.ch3in, () => objective('Đi theo ánh đèn dọc lối vào, tới hồ sen')); }
}

function use(id) {
  const k = G.kit; if (!k) return;
  // ---- chung ----
  if (id.startsWith('oil')) { const it = k.interactables.find(i => i.id === id); k.setEnabled(it, false); G.oil = clamp(G.oil + 40, 0, 100); sound.pickup(); notice('Đổ thêm dầu vào đèn'); return; }
  if (G.chapter === 1) return ch1Use(id);
  if (G.chapter === 2) return ch2Use(id);
  if (G.chapter === 3) return ch3Use(id);
}

function ch1Use(id) {
  const k = G.kit, F = G.flags;
  const examine = (docId) => {
    if (!F.talked) { notice('Hãy nói chuyện với ông Đỗ trước.'); return; }
    if (F['seen_' + docId]) { notice('Ngươi đã xem kỹ thứ này rồi.'); return; }
    F['seen_' + docId] = true; F.n = (F.n || 0) + 1;
    readDoc(docId, () => {
      if (F.n < 3) objective(`Điều tra hồ sơ, nghiên mực, sổ trực (${F.n}/3)`);
      else { objective('Hộp sơn mài trên giá phía đông có điều bất thường'); k.setEnabled(k.refs.box, true); sound.chime(); notice('Có thứ gì đó phát sáng trên giá sách phía đông', 3600); }
    });
  };
  if (id === 'clerk') {
    if (F.talked) return;
    say(S.D.clerk, () => {
      F.talked = true; G.hasLamp = true; handLamp.visible = true; sound.pickup(); notice('Nhận chiếc đèn dầu. Nhấn F để bật/tắt đèn.', 3600);
      addClue({ id: 'c_clerk', name: 'Lời dặn của ông Đỗ', desc: 'Đọc kỹ, đối chiếu, đừng kết luận từ một dòng chữ. "Ngươi chưa có gì để mất."' });
      objective('Điều tra hồ sơ, nghiên mực, sổ trực (0/3)');
      G.clerkWalk = [[.4, 4.4], [0, 6.9]];
    });
    return;
  }
  if (id === 'doc' || id === 'ink' || id === 'log') return examine(id);
  if (id === 'box') {
    if (F.scare) return; F.scare = true; k.setEnabled(k.refs.box, false);
    const ap = k.refs.ap;
    sound.blow(); k.lightScale = 0; G.lampForced = false; G.lampBlackout = true; G.dark = .35;
    later(500, () => { sound.slam(-.6); sound.creak(); });
    later(1500, () => { sound.whisper(.5, 5); sub('…trả… lại…', 2200); ap.visible = true; ap.position.set(-3.2, 0, -4.2); ap.rotation.y = Math.atan2(P.x + 3.2, P.z + 4.2); });
    later(3000, () => { sound.whisper(-.6, 6); sub('…ai… cắt…', 2200); ap.position.set(-1.8, 0, -2.2); ap.rotation.y = Math.atan2(P.x + 1.8, P.z + 2.2); sound.setTension(.8); G.tension = .9; });
    later(4300, () => { sound.stinger(); G.flash = 1; ap.visible = false; k.lightScale = 1; G.lampBlackout = false; G.dark = 0; sound.setTension(.2); G.tension = 0; });
    later(5300, () => giveFragment(1, () => { F.frag1 = true; say(S.D.box, () => { objective('Rời khỏi kho văn thư. Mọi dấu vết dẫn về nhà ngang bên vườn Đại Lai.'); notice('Cánh cửa kho đã có thể mở', 3000); }); }));
    return;
  }
  if (id === 'exit') {
    if (!F.frag1) { notice(F.talked ? 'Còn việc chưa xong trong kho.' : 'Hãy nói chuyện với ông Đỗ trước.'); return; }
    sound.creak(); k.refs.door.set(true); later(900, () => loadChapter(2));
  }
}

function ch2Use(id) {
  const k = G.kit, F = G.flags, R = k.refs, byId = i => k.interactables.find(x => x.id === i);
  if (id === 'seal') {
    say(S.D.ch2seal, () => { R.seal.visible = R.seal2.visible = false; R.hallDoor.set(true); sound.creak(); k.setEnabled(byId('seal'), false); objective('Vào nhà chính và thắp nến thờ (0/2)'); });
    return;
  }
  if (id === 'well') { if (!F.well) { F.well = true; sound.whisper(0, 5); sub('…trang… giấy… ở đâu…', 3000); G.sanity -= 6; notice('Có tiếng thì thầm vọng lên từ đáy giếng'); } else notice('Giếng sâu hun hút. Nước đen như mực.'); return; }
  if (id === 'tablets' || id === 'couplet' || id === 'cal7' || id === 'cal3' || id === 'cal1' || id === 'diary') {
    readDoc(id); return;
  }
  if (id === 'candleA' || id === 'candleB' || id === 'candleS') {
    const c = id === 'candleA' ? R.candleA : id === 'candleB' ? R.candleB : R.candleS;
    c.set(true); sound.light(); k.setEnabled(byId(id), false); notice('Ánh nến giữ bóng tối ở xa. Đứng gần nến để lấy lại bình tĩnh.', 3200);
    if (R.candleA.lit && R.candleB.lit && !F.bothLit) { F.bothLit = true; k.setEnabled(R.incense, true); objective('Thắp hương trên bàn thờ'); G.checkpoint = { x: 0, z: 2.5, yaw: 0 }; }
    return;
  }
  if (id === 'incense') {
    F.incense = true; k.setEnabled(R.incense, false); sound.light(); G.tension = .5; objective('…');
    later(700, () => { sound.bell(); G.tabletShake = 3; });
    later(1900, () => { R.hallDoor.set(false, true); sound.slam(); k.lightScale = .2; G.dark = .2; });
    later(2700, () => { k.lightScale = 1; G.dark = 0; sound.stinger(); G.flash = .9; const h = G.hunters[0]; h.activate(-3, 5.8); });
    later(3300, () => say(S.D.ch2incense, () => { k.setEnabled(R.drawer, true); objective('Sống sót. Tìm 3 mảnh trang: ngăn bàn thờ, rương thư phòng, phòng ngủ'); sub('Quay lại nhìn nó. Đừng để nó đến gần!', 4000); F.hunt = true; }));
    return;
  }
  if (id === 'drawer') { k.setEnabled(R.drawer, false); sound.creak(); giveFragment(3, afterFrag); return; }
  if (id === 'chest') {
    if (F.chest) { notice('Rương đã mở.'); return; }
    G.lockDigits = [0, 0, 0]; renderLock(); $('#lockMsg').textContent = 'Mặt rương khắc: "Số khoanh đỏ — thư phòng, phòng ngủ, nhà bếp."'; show('#lock'); unlockPointer(); return;
  }
  if (id === 'mirror') {
    if (F.mirror) { notice('Mặt gương đồng mờ đục. Không thấy gì cả.'); return; } F.mirror = true;
    say(S.D.ch2mirror, () => {
      sound.whisper(0, 3); sound.stinger(); G.flash = .6; peekBehind(1300); G.sanity -= 12;
      later(1400, () => { sound.slam(); giveFragment(4, afterFrag); });
    });
    return;
  }
  if (id === 'backdoor') {
    if (G.frags.length < 4) { notice('Cửa hậu bị khóa từ phía ngoài. Còn mảnh trang chưa tìm thấy.'); sound.thud(); return; }
    sound.creak(); R.backDoor.set(true); later(1000, () => loadChapter(3));
  }
}
function afterFrag() {
  const k = G.kit, F = G.flags;
  if (G.frags.length >= 4 && !F.done) {
    F.done = true; sound.chime();
    say(S.D.ch2done, () => { G.kit.refs.backDoor.set(true); objective('Cửa hậu đã mở. Đi về phía Lệ Chi Viên'); G.hunters[0].speed = 1.6; });
  } else objective(`Tìm các mảnh trang còn lại (${G.frags.length - 1}/3)`);
}

function ch3Use(id) {
  const k = G.kit, F = G.flags, R = k.refs;
  if (id === 'lantern') { readDoc('lantern'); return; }
  if (id === 'stele') { readDoc('stele'); return; }
  if (id === 'frag5') {
    k.setEnabled(R.frag, false);
    giveFragment(5, () => {
      const whole = S.FRAGMENTS.map(f => `<p class="frag-text">"${f.text}"</p>`).join('');
      reader('TỜ 18 — Nhật ký ngự giá, đêm ở vườn vải', whole + '<p class="note">Trang giấy bị cắt, đã nguyên vẹn. [Văn bản hư cấu]</p>', () => {
        sound.stinger(); G.flash = 1; R.pc.forEach(c => c.set(false)); sound.blow(); k.lightScale = .3; later(1200, () => { k.lightScale = 1; });
        say(S.D.ch3frag, () => {
          F.chase = true; k.setEnabled(R.final, true); R.clerk.visible = true; G.checkpoint = { x: 0, z: -9.5, yaw: 0 };
          G.hunters.forEach((h, i) => { h.activate(); }); objective('Mang trang giấy tới gốc vải cổ thụ ở phía bắc. Đừng quay lưng với chúng!'); sound.setTension(.5);
        });
      });
    });
    return;
  }
  if (id === 'final') {
    say(S.D.doFinal, () => { show('#choice'); unlockPointer(); });
  }
}
function ending(kind) {
  hide('#choice'); G.ended = true; G.hunters.forEach(h => { h.active = false; h.m.visible = false; });
  const E = S.ENDINGS[kind];
  if (kind === 'truth') { sound.chime(); sound.bell(); G.tint = 0; } else { sound.stinger(); sound.stopAmbient(); }
  fade(true, 2400).then(() => {
    $('#endTitle').textContent = E.title; $('#endBody').textContent = E.body;
    $('#endHistory').innerHTML = '<h3>SỰ THẬT LỊCH SỬ</h3><ul>' + S.HISTORY_FACTS.map(f => `<li>${f}</li>`).join('') + `</ul><p class="fic">${S.FICTION_NOTE}</p>`;
    $('#ending').className = 'panel-full ' + kind; show('#ending'); $('#fade').style.opacity = 0;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
  });
}
$('#choiceA').onclick = () => ending('truth'); $('#choiceB').onclick = () => ending('silence');
$('#replay').onclick = () => location.reload();

// ---------- khóa số ----------
function renderLock() { document.querySelectorAll('#lockDigits .dg b').forEach((b, i) => b.textContent = G.lockDigits[i]); }
document.querySelectorAll('#lockDigits .dg').forEach((el, i) => {
  el.querySelector('.up').onclick = () => { G.lockDigits[i] = (G.lockDigits[i] + 1) % 10; renderLock(); sound.click(); };
  el.querySelector('.dn').onclick = () => { G.lockDigits[i] = (G.lockDigits[i] + 9) % 10; renderLock(); sound.click(); };
});
$('#lockOk').onclick = () => {
  if (G.lockDigits.join('') === '731') {
    hide('#lock'); G.flags.chest = true; sound.pickup(); sound.creak();
    giveFragment(2, () => readDoc('order', () => say(S.D.ch2order, afterFrag)));
  } else { $('#lockMsg').textContent = 'Khóa không mở. Hãy tìm ba con số khoanh đỏ trên các tờ lịch.'; sound.thud(); }
};
$('#lockCancel').onclick = () => { hide('#lock'); lockPointer(); };

// ---------- tương tác ----------
function pickInteract() {
  const k = G.kit; let best = null, bd = 0; const [fx_, fz] = fwd(), cp = Math.cos(P.pitch);
  for (const it of k.interactables) {
    if (!it.enabled) continue;
    const dx = it.pos.x - P.x, dz = it.pos.z - P.z, dy = it.pos.y - 1.65, d = Math.hypot(dx, dz, dy);
    if (d > it.reach) continue;
    const dot = (dx * fx_ * cp + dz * fz * cp + dy * Math.sin(P.pitch)) / d, need = d / Math.hypot(d, it.r);
    if (dot < need) continue;
    if (losBlocked(P.x, 1.65, P.z, it.pos.x, it.pos.y, it.pos.z)) continue;
    const score = dot - d * .02; if (!best || score > bd) { best = it; bd = score; }
  }
  return best;
}
function interact() { if (blocked() || !G.nearest) return; sound.click(); use(G.nearest.id); }

// ---------- input ----------
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyE') { if (vis('#dialogue')) nextLine(); else if (vis('#reader')) closeReader(); else interact(); }
  if ((e.code === 'Enter' || e.code === 'Space') && vis('#dialogue')) { e.preventDefault(); nextLine(); }
  if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') && vis('#reader')) { e.preventDefault(); closeReader(); }
  if (e.code === 'KeyJ' || e.code === 'KeyI') toggleBook();
  if (e.code === 'Escape' && vis('#notebook')) { hide('#notebook'); lockPointer(); }
  if (e.code === 'KeyF') toggleLamp();
});
addEventListener('keyup', e => { keys[e.code] = false; });
function toggleLamp() { if (blocked() || !G.hasLamp) return; if (G.oil <= 0) { notice('Đèn đã cạn dầu.'); return; } G.lampOn = !G.lampOn; sound.click(); }
renderer.domElement.addEventListener('click', () => { if (G.started && !blocked() && !isMobile && document.pointerLockElement !== renderer.domElement) lockPointer(); });
$('#pause').addEventListener('click', () => { hide('#pause'); lockPointer(); });
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (!locked && G.started && !blocked() && !isMobile) show('#pause'); if (locked) hide('#pause');
});
document.addEventListener('mousemove', e => { if (document.pointerLockElement === renderer.domElement) { P.yaw -= e.movementX * .0022; P.pitch = clamp(P.pitch - e.movementY * .002, -1.2, 1.2); } });
// cảm ứng
let mv = [0, 0], runT = false, lookId = null, lx = 0, ly = 0;
const stick = $('#stick'), knob = $('#stickKnob'); let stickId = null;
function moveStick(e) { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), len = Math.min(36, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); mv = [Math.cos(a) * len / 36, Math.sin(a) * len / 36]; knob.style.transform = `translate(${mv[0] * 36}px,${mv[1] * 36}px)`; }
stick.addEventListener('pointerdown', e => { stickId = e.pointerId; stick.setPointerCapture(stickId); moveStick(e); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) moveStick(e); });
const endStick = e => { if (e.pointerId === stickId) { stickId = null; mv = [0, 0]; knob.style.transform = 'translate(0,0)'; } };
stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
renderer.domElement.addEventListener('touchstart', e => { if (lookId === null) { const t = e.changedTouches[0]; lookId = t.identifier; lx = t.clientX; ly = t.clientY; } }, { passive: true });
renderer.domElement.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === lookId) { P.yaw -= (t.clientX - lx) * .005; P.pitch = clamp(P.pitch - (t.clientY - ly) * .004, -1.2, 1.2); lx = t.clientX; ly = t.clientY; } }, { passive: true });
renderer.domElement.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === lookId) lookId = null; }, { passive: true });
$('#mobileRun').onpointerdown = () => runT = true; $('#mobileRun').onpointerup = () => runT = false;
$('#mobileUse').onclick = () => { if (vis('#dialogue')) nextLine(); else if (vis('#reader')) closeReader(); else interact(); };
$('#mobileLamp').onclick = toggleLamp; $('#mobileBook').onclick = toggleBook;

// ---------- vòng lặp ----------
function update(dt, t) {
  const k = G.kit; typeTick(dt);
  // cập nhật chung
  k.updaters.forEach(f => f(dt, t, { camera }));
  for (const e of k.flick) e.l.intensity = e.base * k.lightScale * (1 + e.amp * (Math.sin(t * 9 + e.ph) * .5 + Math.sin(t * 23 + e.ph * 2) * .3));
  for (const c of k.safe) if (c.lit) c.flame.scale.setScalar(.5 * (1 + Math.sin(t * 11 + c.x) * .12) * (c.flame.userData.s || 1) * (c === k.refs.brazier ? 2 : 1));
  for (const it of k.interactables) if (it.glint && it.glint.visible) it.glint.material.opacity = .45 + .4 * Math.sin(t * 3 + it.pos.x);
  for (const d of k.doors) { d.ang += (d.target - d.ang) * Math.min(1, dt * d.speed); d.pivot.rotation.y = d.ang; }
  if (G.tabletShake > 0) { G.tabletShake -= dt; k.group.children.forEach(m => { if (m.isMesh && m.position.z === -1.65) m.rotation.z = Math.sin(t * 60) * .06 * Math.min(1, G.tabletShake); }); }
  if (k.refs.sky) k.refs.sky.position.copy(camera.position);
  // ông Đỗ rời đi
  if (G.clerkWalk && G.clerkWalk.length) {
    const npc = k.refs.npc, [tx, tz] = G.clerkWalk[0], dx = tx - npc.position.x, dz = tz - npc.position.z, d = Math.hypot(dx, dz);
    if (npc.position.z > 4.6 && !k.refs.door.open) { k.refs.door.set(true); sound.creak(); }
    if (d < .15) { G.clerkWalk.shift(); if (!G.clerkWalk.length) { npc.visible = false; k.setEnabled(k.refs.clerk, false); k.refs.door.set(false); sound.slam(); } }
    else { npc.position.x += dx / d * 1.1 * dt; npc.position.z += dz / d * 1.1 * dt; npc.rotation.y = Math.atan2(dx, dz); }
  }
  // thực thể
  G.tension = 0; G.stress = 0;
  if (!G.dead) { G.hunters.forEach(h => h.update(dt, t)); }
  G.watchers.forEach(w => w.update(dt, t));

  const canMove = !blocked();
  // di chuyển
  let ix = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + mv[0], iz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + mv[1];
  if (keys.ArrowUp) iz -= 1; if (keys.ArrowDown) iz += 1; if (keys.ArrowLeft) P.yaw += 1.8 * dt; if (keys.ArrowRight) P.yaw -= 1.8 * dt;
  const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
  P.moving = canMove && il > .1;
  if (P.moving) {
    const run = keys.ShiftLeft || keys.ShiftRight || runT, sp = run ? 3.6 : 2.1;
    const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw), fx_ = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    const dx = (rx * ix - fx_ * iz) * sp * dt, dz = (rz * ix - fz * iz) * sp * dt, b = k.bounds;
    let nx = clamp(P.x + dx, b[0], b[1]), nz = clamp(P.z + dz, b[2], b[3]);
    if (!collide(nx, P.z)) P.x = nx; if (!collide(P.x, nz)) P.z = nz;
    P.bob += dt * (run ? 11 : 7.5); P.stepD += sp * dt; if (P.stepD > (run ? 1.7 : 1.25)) { P.stepD = 0; sound.step(k.surface === 'wood' ? (P.z < 8 && G.chapter === 2 ? 'tile' : 'wood') : k.surface, run); }
  } else P.bob *= .9;
  // tương tác
  G.nearest = canMove ? pickInteract() : null;
  const pr = $('#prompt'); if (G.nearest) { pr.textContent = '[E] ' + G.nearest.name; pr.classList.remove('hidden'); } else pr.classList.add('hidden');

  // đèn, dầu, tỉnh táo
  const lampActive = G.hasLamp && G.lampOn && G.oil > 0 && !G.lampBlackout;
  if (G.hasLamp && G.lampOn && G.chapter > 1 && canMove) G.oil = Math.max(0, G.oil - dt * .2);
  if (G.oil <= 0 && G.lampOn) { G.lampOn = false; notice('Đèn tắt vì hết dầu. Hãy tìm bình dầu!'); }
  const low = G.oil < 15 ? .6 + .4 * Math.sin(t * 25) * Math.sin(t * 7) : 1;
  lamp.intensity = lampActive ? 28 * low * (1 + Math.sin(t * 8) * .05 + Math.sin(t * 21) * .04) : 0;
  handLamp.children[0].material.emissiveIntensity = lampActive ? 2.4 : .15;
  handLamp.position.y = -.34 + Math.sin(P.bob) * .012; handLamp.position.x = .34 + Math.sin(P.bob * .5) * .01;
  const safe = nearSafe();
  if (G.sanityOn && !G.dead && canMove) {
    if (safe) G.sanity += 7 * dt; else if (!lampActive) G.sanity -= 2.2 * dt; else G.sanity += (G.stress > 0 ? -G.stress * 4 : .35) * dt;
    G.sanity = clamp(G.sanity, 0, 100);
    if (G.sanity <= 0 && G.chapter > 1) caught();
  }
  // đạo diễn nỗi sợ
  if (!blocked() && G.chapter > 1) {
    G.scareT -= dt * (1 + (1 - G.sanity / 100) * 1.5);
    if (G.scareT <= 0) { G.scareT = rand(18, 40); scareRandom(); }
  }
  // hiệu ứng hình ảnh
  const insane = 1 - G.sanity / 100; G.tension = clamp(Math.max(G.tension, insane * .6), 0, 1);
  G.flash = Math.max(0, G.flash - dt * 1.6); G.dark = Math.max(0, G.dark - dt * .8);
  const u = fx.u;
  u.time.value = t; u.warp.value = Math.pow(insane, 2) * 1.3 + G.stress * .5; u.aberr.value = .0012 + insane * .004 + G.stress * .004;
  u.grain.value = .06 + insane * .08; u.desat.value = insane * .5; u.tint.value = G.stress * .5; u.flash.value = G.flash; u.dark.value = G.dark;
  u.vig.value = .72 + insane * .2;
  sound.setTension(G.tension); sound.update(dt);
  // HUD
  $('#sanBar').style.width = G.sanity + '%'; $('#oilBar').style.width = G.oil + '%';
  $('#oilWrap').classList.toggle('off', !G.lampOn);
  // camera
  camera.position.set(P.x, 1.65 + Math.sin(P.bob * 2) * .028, P.z);
  camera.rotation.set(P.pitch, P.yaw, Math.sin(P.bob) * .004 + Math.sin(t * 40) * G.stress * .004);
}
function scareRandom() {
  const r = Math.random(), pan = rand(-1, 1);
  if (r < .3) { sound.whisper(pan, 4); if (Math.random() < .6) sub(S.WHISPERS[Math.floor(Math.random() * S.WHISPERS.length)], 2200); G.sanity -= 2; }
  else if (r < .5) sound.creak();
  else if (r < .65) { sound.thud(); G.kit.lightScale = .4; setTimeout(() => G.kit.lightScale = 1, 350); }
  else if (r < .8 && G.sanity < 85) { peek(rand(8, 13), 600); sound.wail(pan); }
  else if (r < .9) { sound.wail(pan); G.sanity -= 2; }
  else { sound.bell(); }
}

// ---------- khởi động ----------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (G.kit) { try { update(dt, now / 1000); } catch (e) { console.error(e); } }
  fx.render();
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); fx.resize(innerWidth, innerHeight);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && G.started) unlockPointer(); });

async function boot() {
  $('#loadMsg').textContent = 'Đang dựng thế giới…';
  await new Promise(r => setTimeout(r, 30));
  T = buildTextures(isMobile ? 128 : 256);
  fx = await createFX(renderer, scene, camera, { msaa: !isMobile, bloom: .55 });
  const sv = loadSave();
  if (sv && sv.chapter > 1) { show('#continueButton'); $('#continueButton').textContent = `TIẾP TỤC • ${S.CHAPTERS[sv.chapter].num}`; }
  $('#loadMsg').textContent = ''; $('#startButton').disabled = false; $('#continueButton').disabled = false;
  requestAnimationFrame(frame);
}
function begin(n, restore, sv) {
  sound.init(); hide('#startScreen'); G.started = true;
  if (sv) { G.evidence = sv.evidence || []; G.codex = sv.codex || []; }
  loadChapter(n, { restore }).then(() => { if (!isMobile) setTimeout(lockPointer, 3600); });
}
$('#startButton').onclick = () => begin(1, false);
$('#continueButton').onclick = () => { const sv = loadSave(); if (sv) begin(sv.chapter, true, sv); };
$('#startButton').disabled = true; $('#continueButton').disabled = true;
boot();
