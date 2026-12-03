// Âm thanh hoàn toàn procedural bằng WebAudio (không cần file mp3).
export class Sound {
  constructor() { this.ctx = null; this.layers = []; this.hbT = 0; this.tension = 0; this.muted = false; }

  init() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = .85;
    const comp = c.createDynamicsCompressor(); this.master.connect(comp); comp.connect(c.destination);
    const len = c.sampleRate * 2; this.nb = c.createBuffer(1, len, c.sampleRate);
    const d = this.nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // reverb tự tạo
    const il = c.sampleRate * 2.4, ir = c.createBuffer(2, il, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < il; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / il, 2.6); }
    this.conv = c.createConvolver(); this.conv.buffer = ir;
    this.rev = c.createGain(); this.rev.gain.value = .35; this.rev.connect(this.conv); this.conv.connect(this.master);
  }

  _out(node, pan = 0, wet = .3, vol = 1) {
    const c = this.ctx, g = c.createGain(); g.gain.value = vol;
    let n = node; n.connect(g); n = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); n.connect(p); n = p; }
    n.connect(this.master);
    const w = c.createGain(); w.gain.value = wet; n.connect(w); w.connect(this.rev);
  }

  _noise(dur, { type = 'bandpass', f = 800, q = 1, vol = .2, a = .005, pan = 0, wet = .3, slide = 0 } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (slide) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl); fl.connect(g); this._out(g, pan, wet);
    s.start(t, Math.random()); s.stop(t + dur + .05);
  }

  _tone(freq, dur, { type = 'sine', vol = .15, a = .005, slide = 0, pan = 0, wet = .3 } = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); this._out(g, pan, wet); o.start(t); o.stop(t + dur + .05);
  }

  // ----- nền -----
  stopAmbient() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    for (const l of this.layers) { try { l.g.gain.cancelScheduledValues(t); l.g.gain.linearRampToValueAtTime(0, t + 1.5); l.stop.forEach(n => n.stop(t + 1.6)); } catch (e) { /* ignore */ } }
    this.layers = [];
  }
  _layer(nodes, g) { this.layers.push({ g, stop: nodes }); }

  ambient(kind) {
    if (!this.ctx) return; this.stopAmbient(); const c = this.ctx, t = c.currentTime;
    // drone thấp
    const g = c.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(.07, t + 3);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 43;
    const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 43 * 1.5 + .7;
    const lfo = c.createOscillator(); lfo.frequency.value = .08; const lg = c.createGain(); lg.gain.value = 60; lfo.connect(lg); lg.connect(lp.frequency);
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.master);
    [o1, o2, lfo].forEach(n => n.start()); this._layer([o1, o2, lfo], g); this.drone = { g, lp };
    // gió
    const addNoise = (type, f, vol, lfoRate, lfoAmt) => {
      const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
      const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = .7;
      const gg = c.createGain(); gg.gain.value = 0; gg.gain.linearRampToValueAtTime(vol, t + 3);
      s.connect(fl); fl.connect(gg); gg.connect(this.master); s.start();
      const nodes = [s];
      if (lfoRate) { const l = c.createOscillator(); l.frequency.value = lfoRate; const a = c.createGain(); a.gain.value = lfoAmt; l.connect(a); a.connect(fl.frequency); l.start(); nodes.push(l); }
      this._layer(nodes, gg);
    };
    if (kind === 'ch1') { addNoise('highpass', 2400, .05, 0, 0); addNoise('bandpass', 400, .03, .1, 150); }
    if (kind === 'ch2') { addNoise('bandpass', 260, .025, .06, 90); }          // im lặng gần tuyệt đối
    if (kind === 'ch3') {
      addNoise('bandpass', 500, .04, .07, 200);
      const o = c.createOscillator(); o.frequency.value = 4300; const am = c.createGain(); am.gain.value = 0;
      const sq = c.createOscillator(); sq.type = 'square'; sq.frequency.value = 11; const sg = c.createGain(); sg.gain.value = .004;
      sq.connect(sg); sg.connect(am.gain); o.connect(am); am.connect(this.master); o.start(); sq.start(); this._layer([o, sq], am);
    }
  }

  setTension(x) {
    this.tension = x; if (!this.ctx || !this.drone) return; const t = this.ctx.currentTime;
    this.drone.g.gain.setTargetAtTime(.05 + x * .16, t, .6); this.drone.lp.frequency.setTargetAtTime(200 + x * 500, t, .6);
  }

  // tim đập (gọi mỗi frame)
  update(dt) {
    if (!this.ctx || this.tension < .25) return;
    this.hbT -= dt; if (this.hbT > 0) return;
    this.hbT = 60 / (55 + this.tension * 95);
    const v = .1 + this.tension * .25;
    this._tone(55, .16, { vol: v, slide: .6, wet: .05 }); setTimeout(() => this._tone(48, .18, { vol: v * .7, slide: .6, wet: .05 }), 150);
  }

  // ----- hiệu ứng -----
  step(surface = 'wood', run = false) {
    const m = { wood: [320, .09], stone: [1300, .07], grass: [700, .05], tile: [900, .07] }[surface] || [400, .07];
    this._noise(.09, { f: m[0] * (.8 + Math.random() * .4), q: 1.2, vol: m[1] * (run ? 1.5 : 1), wet: .15 });
  }
  creak() { this._noise(1.1, { f: 380, q: 12, vol: .06, a: .2, slide: 1.8, pan: Math.random() * 2 - 1, wet: .5 }); }
  slam(pan = 0) { this._noise(.5, { type: 'lowpass', f: 400, vol: .6, slide: .25, pan, wet: .6 }); this._tone(60, .5, { vol: .4, slide: .4, pan, wet: .5 }); }
  thud() { this._tone(70, .3, { vol: .3, slide: .5, wet: .4 }); }
  blow() { this._noise(.7, { type: 'highpass', f: 1500, vol: .15, a: .05, wet: .2 }); }
  paper() { this._noise(.25, { f: 3500, q: .8, vol: .09, wet: .1 }); }
  click() { this._tone(900, .05, { type: 'square', vol: .04, wet: .05 }); }
  pickup() { this._tone(660, .35, { vol: .09, wet: .6 }); setTimeout(() => this._tone(990, .45, { vol: .07, wet: .6 }), 90); }
  chime() { [523, 784, 1047, 1319].forEach((f, i) => setTimeout(() => this._tone(f, 1.8, { vol: .07, wet: .8 }), i * 120)); }
  bell() { [220, 330, 553].forEach(f => this._tone(f, 3, { vol: .08, wet: .9 })); }
  light() { this._noise(.35, { f: 2500, q: .5, vol: .1, wet: .2 }); this._tone(180, .3, { vol: .05, type: 'triangle', wet: .3 }); }
  stinger() {
    this._noise(1.6, { f: 1800, q: .4, vol: .55, a: .01, slide: .3, wet: .6 });
    [220, 233, 311, 466].forEach(f => this._tone(f, 1.8, { type: 'sawtooth', vol: .09, slide: .85, wet: .6 }));
    this._tone(40, 1.2, { vol: .5, slide: .5 });
  }
  whisper(pan = 0, syl = 4) {
    if (!this.ctx) return; const c = this.ctx, t0 = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.nb; s.loop = true;
    const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 6; f1.frequency.value = 700 + Math.random() * 300;
    const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 8; f2.frequency.value = 1800 + Math.random() * 600;
    const g = c.createGain(); g.gain.value = 0;
    for (let i = 0; i < syl; i++) { const t = t0 + i * (.16 + Math.random() * .08); g.gain.linearRampToValueAtTime(.22, t + .04); g.gain.linearRampToValueAtTime(.02, t + .13); }
    g.gain.linearRampToValueAtTime(0, t0 + syl * .25 + .1);
    s.connect(f1); f1.connect(f2); f2.connect(g); this._out(g, pan, .7);
    s.start(t0, Math.random()); s.stop(t0 + syl * .25 + .3);
  }
  wail(pan = 0) { this._tone(420, 2.2, { type: 'sawtooth', vol: .05, a: .6, slide: 1.4, pan, wet: .9 }); this._tone(425, 2.2, { type: 'sawtooth', vol: .04, a: .6, slide: 1.35, pan, wet: .9 }); }
}
