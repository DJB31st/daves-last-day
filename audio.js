/* Sound: a small band, a foley cupboard, and the recorded voices.
   Voices and sung vocals come from voices.mp3; all music and effects are synthesised live. */
const Sound = (() => {
  let ac, master, music, duck, sfx, voiceBus, analyser, verb, noiseBuf, sprite, muted = false, buf;
  const N = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const hz = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * 2 ** ((N[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };

  function init() {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
    comp.connect(master).connect(ac.destination);
    const bus = (v, to) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
    duck = bus(1, comp); music = bus(.5, duck); sfx = bus(.6, comp); voiceBus = bus(1.5, comp);
    analyser = ac.createAnalyser(); analyser.fftSize = 512; buf = new Float32Array(512); voiceBus.connect(analyser);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    verb = ac.createConvolver(); const n = ac.sampleRate * 2.2, ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * .45; q[i] = lp * Math.exp(-5.5 * i / n); } }
    verb.buffer = ir; const vg = bus(.5, duck); verb.connect(vg);
    if (muted) master.gain.value = 0;
  }
  async function load() { // fetched before the first click, decoded after it
    try { const r = await fetch('voices.mp3?v=2'); if (!r.ok) throw r.status; return await r.arrayBuffer(); } catch { return null; }
  }
  async function decode(bytes) { try { if (bytes) sprite = await ac.decodeAudioData(bytes); } catch { sprite = null; } }

  /* ---- instruments: (freq, start, length, volume, destination) ---- */
  function env(t, a, d, v, to, hold = 0) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (hold) g.gain.setValueAtTime(v, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + d); g.connect(to); return g; }
  function osc(type, f, t, len, to, det = 0) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + len); return o; }
  function filt(type, f, q, to) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  function noise(t, len, to, rate = 1) { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(t, Math.random()); s.stop(t + len); return s; }
  const wet = (node, amt) => { const g = ac.createGain(); g.gain.value = amt; node.connect(g).connect(verb); };
  function fm(f, t, v, to, ratio, depth, dec, rev = .3) { const g = env(t, .003, dec, v, to), car = osc('sine', f, t, dec + .1, g), mg = ac.createGain(); mg.gain.setValueAtTime(f * depth, t); mg.gain.exponentialRampToValueAtTime(1, t + dec * .6); osc('sine', f * ratio, t, dec + .1, mg); mg.connect(car.frequency); wet(g, rev); }
  const I = {
    bell: (f, t, d, v, to) => fm(f, t, v * .5, to, 3.5, 2.2, 1.6, .5),
    epiano: (f, t, d, v, to) => fm(f, t, v * .55, to, 1, 1.1, Math.max(.6, d * 1.3), .22),
    pan: (f, t, d, v, to) => { fm(f, t, v * .5, to, 2, 1.3, .7, .3); fm(f * 2.01, t, v * .12, to, 1.5, 1, .35, .1); },
    pluck: (f, t, d, v, to) => { const b = filt('lowpass', f * 7, 1, env(t, .003, .28, v * .7, to)); b.frequency.setValueAtTime(f * 7, t); b.frequency.exponentialRampToValueAtTime(f * 1.5, t + .2); osc('triangle', f, t, .4, b); osc('sawtooth', f, t, .4, b, 5); },
    accordion: (f, t, d, v, to) => { const g = env(t, .03, .07, v * .13, to, Math.max(.02, d - .08)), b = filt('lowpass', 2600, .7, g); for (const q of [-9, 0, 9]) osc('sawtooth', f, t, d + .15, b, q); osc('square', f / 2, t, d + .15, b, 3); wet(g, .2); },
    tuba: (f, t, d, v, to) => { const g = env(t, .015, .14, v * .6, to, d * .45), b = filt('lowpass', 420, 2, g); osc('sawtooth', f, t, d + .3, b); osc('sine', f, t, d + .3, g); },
    bass: (f, t, d, v, to) => { const g = env(t, .006, .12, v * .5, to, d * .6), b = filt('lowpass', 900, 5, g); b.frequency.setValueAtTime(1100, t); b.frequency.exponentialRampToValueAtTime(180, t + .18); osc('sawtooth', f, t, d + .25, b); osc('square', f / 2, t, d + .25, b); },
    brass: (f, t, d, v, to) => { const g = env(t, .03, .12, v * .2, to, Math.max(.03, d - .1)), b = filt('lowpass', 900, 1.2, g); b.frequency.setValueAtTime(500, t); b.frequency.linearRampToValueAtTime(3200, t + .07); b.frequency.linearRampToValueAtTime(1900, t + d); for (const q of [-7, 5]) osc('sawtooth', f, t, d + .25, b, q); wet(g, .35); },
    strings: (f, t, d, v, to) => { const g = env(t, .12, .3, v * .09, to, Math.max(.05, d - .15)), b = filt('lowpass', 2100, .5, g); for (const q of [-12, -4, 5, 13]) osc('sawtooth', f, t, d + .6, b, q); wet(g, .5); },
    organ: (f, t, d, v, to) => { const g = env(t, .02, .12, v * .11, to, Math.max(.03, d - .05)); [1, 2, 3, 4, 8].forEach((h, i) => { const q = ac.createGain(); q.gain.value = [1, .8, .35, .5, .2][i]; q.connect(g); osc('sine', f * h, t, d + .25, q); }); wet(g, .7); },
    pad: (f, t, d, v, to) => { const g = env(t, d * .35, d * .5, v * .12, to, d * .15), b = filt('lowpass', 700, 1, g); for (const q of [-10, 8]) osc('sawtooth', f, t, d * 1.2, b, q); wet(g, .8); },
    kick: (f, t, d, v, to) => { const o = osc('sine', 150, t, .3, env(t, .002, .24, v, to)); o.frequency.exponentialRampToValueAtTime(42, t + .1); },
    snare: (f, t, d, v, to) => { const g = env(t, .001, .15, v * .55, to); noise(t, .2, filt('highpass', 1500, .7, g)); osc('triangle', 190, t, .1, env(t, .001, .08, v * .5, to)); wet(g, .15); },
    hat: (f, t, d, v, to) => noise(t, .06, filt('highpass', 7500, .7, env(t, .001, .04, v * .28, to))),
    sleigh: (f, t, d, v, to) => { const g = env(t, .004, .12, v * .2, to); noise(t, .2, filt('bandpass', 8200, 6, g)); noise(t, .2, filt('bandpass', 6100, 8, g)); },
    shaker: (f, t, d, v, to) => noise(t, .09, filt('bandpass', 5500, 1.5, env(t, .02, .05, v * .2, to))),
    timp: (f, t, d, v, to) => { const g = env(t, .003, .7, v * .8, to), o = osc('sine', f * 1.12, t, .9, g); o.frequency.exponentialRampToValueAtTime(f, t + .06); wet(g, .4); },
    clap: (f, t, d, v, to) => { for (const q of [0, .012, .026]) noise(t + q, .12, filt('bandpass', 1500, 1.2, env(t + q, .001, .09, v * .35, to))); }
  };

  /* ---- scores ---- */
  const mel = (i, s, v = 1, at = 0) => { let b = at; return s.trim().split(/\s+/).filter(x => x !== '|').flatMap(x => { const [n, d] = x.split(':'), len = +(d || .5), e = n === '.' ? [] : [[i, b, len, n, v]]; b += len; return e; }); };
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 10] }, NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const chord = (s, oct) => { const m = /^([A-G][b#]?)(m|7)?$/.exec(s), r = N[m[1]]; return CH[m[2] || ''].map(q => NAMES[(r + q) % 12] + (oct + (r + q > 11 ? 1 : 0))); };
  const comp = (chords, each, f) => chords.split(' ').flatMap((s, k) => f(k * each, chord(s, 3), chord(s, 2), k));
  const beat = (i, len, every, off = 0, v = 1) => { const o = []; for (let b = off; b < len; b += every) o.push([i, b, .1, 'C4', v]); return o; };
  const oompah = (ch, len) => [...comp(ch, 2, (b, c, l, k) => [['tuba', b, .8, k % 2 ? l[2].replace(/\d/, 2) : l[0], .8], ...c.map(n => ['pluck', b + 1, .3, n.replace(/\d/, d => +d + 1), .3])]), ...beat('kick', len, 2, 0, .6), ...beat('snare', len, 2, 1, .4), ...beat('hat', len, .5, .25, .5)];
  const DTUNE = 'C4 C4 D4 E4 G4 G4 G4:1 | C4 C4 D4 E4 A4 A4 G4:1 | F4 F4 F4 A4 G4 G4 E4:1 | D4 D4 E4 D4 C4:2 ';
  const up = (s, n = 1) => s.replace(/([A-G][b#]?)(\d)/g, (_, a, b) => a + (+b + n));
  const DCH = 'C C F C F C G C C C F C F C G C', JCH = 'Cm Cm Ab Cm Fm Cm G Cm Cm Cm Ab Cm Fm Cm G Cm';
  const T = {
    office: { bpm: 96, len: 32, p: () => [...mel('epiano', 'Eb5:1 Eb5:1 Eb5:2 | Eb5:1 Eb5:1 Eb5:2 | Eb5:1 G5:1 C5:1.5 D5 | Eb5:4 | F5:1 F5:1 F5:1.5 F5 | F5:1 Eb5:1 Eb5:1.5 Eb5 | Eb5:1 D5:1 D5:1 C5:1 | D5:2 G5:2', .5), ...comp('Cm Cm Cm Cm Fm Cm D7 G', 4, (b, c, l) => [['bass', b, 1.3, l[0], .5], ['bass', b + 1.5, .5, l[2], .4], ['bass', b + 2, 1.3, l[2], .45], ...[0, 1.5, 3].flatMap(q => c.map(n => ['epiano', b + q, .5, n.replace(/\d/, 4), .13]))]), ...beat('shaker', 32, .5, 0, .7), ...beat('kick', 32, 2, 0, .3)] },
    polka: { bpm: 132, len: 32, p: () => [...mel('accordion', up(DTUNE + DTUNE), .8), ...oompah(DCH, 32)] },
    song: { bpm: 132, len: 36, once: true, p: () => [...oompah(DCH, 32), ...comp(DCH, 2, (b, c) => b < 16 ? [] : c.map(n => ['accordion', b + 1, .4, n.replace(/\d/, 4), .5])), ...beat('clap', 32, 4, 3, .9), ...mel('bell', up('. '.repeat(0) + DTUNE, 2), .25, 16)] },
    job: { bpm: 112, len: 36, once: true, p: () => [...comp(JCH, 2, (b, c, l) => [...[0, .5, 1, 1.5].map(q => ['bass', b + q, .4, l[0].replace(/\d/, 2), .8]), ...c.map(n => ['strings', b, 1.9, n.replace(/\d/, d => +d + 1), .9])]), ...beat('kick', 32, 1, 0, .9), ...beat('snare', 32, 2, 1, .8), ...beat('hat', 32, .25, 0, .5), ...mel('bell', up(DTUNE.replace(/E4/g, 'Eb4').replace(/A4/g, 'Ab4'), 1), .3, 16)] },
    cave: { bpm: 60, len: 16, p: () => [...comp('Am F Dm Em', 4, (b, c) => c.map(n => ['pad', b, 4.4, n, .9])), ...mel('bell', '. A5 . . E6:1 . C6 . . B5:2 . F5 . A5 . . :1 D6:1 . . E5:2'.replace(' :1', ' .:1'), .22), ['bell', 13.3, 1, 'A6', .1], ['bell', 6.2, 1, 'E6', .12]] },
    waltz: { bpm: 126, len: 48, p: () => [...mel('bell', 'E5:2 A5:1 | G#5:2 B5:1 | A5:1 C6:1 B5:1 | E5:3 | D5:2 F5:1 | E5:2 A5:1 | B4:1 D5:1 G#5:1 | A5:3 | C6:2 E6:1 | D6:2 B5:1 | C6:1 A5:1 F5:1 | E5:3 | F5:1 E5:1 D5:1 | C5:2 A4:1 | B4:1 E5:1 G#5:1 | A5:3', .45), ...comp('Am E Am E Dm Am E Am C G F E Dm Am E Am', 3, (b, c, l) => [['tuba', b, .9, l[0], .55], ...[1, 2].flatMap(q => c.map(n => ['pluck', b + q, .3, n.replace(/\d/, 4), .2]))])] },
    carols: { bpm: 104, len: 32, p: () => { const a = 'G5:1.5 F5 E5:1 D5:1 | C5:1 D5:1 E5:1 C5:1 | D5 E5 F5 D5 E5:1.5 D5 | C5:1 B4:1 C5:2 '; return [...mel('pan', a + a, .7), ...comp('C G C C G C G C C G C C G C G C', 2, (b, c, l) => [['bass', b, .7, l[0], .5], ['bass', b + 1.5, .4, l[2], .4], ...[.5, 1.5].flatMap(q => c.map(n => ['pluck', b + q, .2, n.replace(/\d/, 4), .28]))]), ...beat('shaker', 32, .25, 0, .8), ...beat('kick', 32, 2, 0, .6), ...beat('clap', 32, 4, 2.5, .4)]; } },
    action: { bpm: 144, len: 32, p: () => [...comp('Em Em C D Em Em C B', 4, (b, c, l) => [...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(q => ['bass', b + q, .3, l[0], .75]), ...c.map(n => ['brass', b, .35, n.replace(/\d/, 4), .8]), ...c.map(n => ['brass', b + 1.5, .8, n.replace(/\d/, 4), .8])]), ...mel('brass', '.:4 .:2 B4:1 E5:1 | G5:3 F#5:1 | A5:2 F#5:2 | E5:4 .:2 E5:1 G5:1 | C6:3 B5:1 | D#5:4', .9), ...beat('kick', 32, 1, 0, .9), ...beat('snare', 32, 2, 1, .9), ...beat('hat', 32, .5, 0, .7)] },
    castle: { bpm: 100, len: 32, p: () => [...comp('Dm Bb F C Dm Gm A7 Dm'.replace('Gm', 'Gm'), 4, (b, c, l) => [...c.map(n => ['organ', b, 3.8, n.replace(/\d/, d => +d + 1), .8]), ['organ', b, 3.8, l[0], 1], ...[0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map((q, i) => ['bell', b + q, .5, c[[0, 1, 2, 1, 2, 0, 1, 2][i]].replace(/\d/, d => +d + 2 + (i > 3)), .22])])] },
    silent: { bpm: 84, len: 36, p: () => [...mel('strings', 'G5:1.5 A5 G5:1 E5:3 | G5:1.5 A5 G5:1 E5:3 | D6:2 D6:1 B5:3 | C6:2 C6:1 G5:3 | A5:2 A5:1 C6:1.5 B5 A5:1 | G5:1.5 A5 G5:1 E5:3', 1), ...comp('C C C C G G C C F F C C', 3, (b, c, l) => [['pluck', b, 1, l[0], .5], ...[1, 2].map((q, i) => ['bell', b + q, 1, c[i + 1].replace(/\d/, d => +d + 1), .2])])] },
    home: { bpm: 66, len: 16, p: () => [...comp('Cm Ab Fm G', 4, (b, c, l) => [...c.map(n => ['pad', b, 4.3, n, .8]), ['timp', b, 1, l[0], .3]]), ...mel('bell', 'C5 C5 D5 Eb5 G5 G5 G5:1 | C5 C5 D5 Eb5 Ab5 Ab5 G5:1 | F5 F5 F5 Ab5 G5 G5 Eb5:1 | D5 D5 Eb5 D5 .:2', .28)] },
    menace: { bpm: 80, len: 8, p: () => [...comp('Cm Ab', 4, (b, c, l) => [...c.map(n => ['strings', b, 4, n, .8]), ...[0, 1, 2, 3].map(q => ['bass', b + q, .5, l[0].replace(/\d/, 2), .5])])] },
    hero: { bpm: 116, len: 32, p: () => [...mel('brass', 'C4:.75 C4:.25 G4:3 | E4:.75 E4:.25 C5:3 | A4:1 C5:1 F5:1 E5:1 | D5:4 | C4:.75 C4:.25 G4:3 | E5:.75 D5:.25 C5:3 | F5:1 E5:1 D5:1 B4:1 | C5:4', 1.2), ...comp('C C F G C Am F C', 4, (b, c, l) => [...c.map(n => ['strings', b, 3.9, n.replace(/\d/, d => +d + 1), 1.3]), ['timp', b, 1, l[0], .9], ['timp', b + 3, 1, l[2], .5], ['timp', b + 3.5, 1, l[2], .6]]), ...beat('snare', 32, 1, 0, .4), ...beat('snare', 32, 4, 3.5, .4), ...beat('snare', 32, 4, 3.75, .5)] },
    jingle: { bpm: 176, len: 32, p: () => [...mel('accordion', 'E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5 | E5:4 | F5:1 F5:1 F5:1.5 F5 | F5:1 E5:1 E5:1.5 E5 | G5:1 G5:1 F5:1 D5:1 | C5:4', .9), ...oompah('C C C C C C C C F F C C G G C C', 32), ...beat('sleigh', 32, 1, 0, 1), ...beat('sleigh', 32, 1, .5, .5)] }
  };
  let cur = null;
  function play(name) {
    if (!ac) return; if (cur && cur.name === name && !T[name].once) return; stop(); const s = T[name], spb = 60 / s.bpm;
    const out = ac.createGain(); out.connect(music); out.gain.value = s.once ? .6 : 1; const notes = s.p().filter(n => n[1] < s.len).sort((a, b) => a[1] - b[1]);
    cur = { name, out, i: 0, loop: 0, t0: ac.currentTime + .08, notes, spb, s, tm: 0 }; cur.tm = setInterval(tick, 60); tick(); return cur.t0;
  }
  function tick() {
    const q = cur; if (!q || ac.state !== 'running') return;
    for (;;) { if (q.i >= q.notes.length) { if (q.s.once) return clearInterval(q.tm); q.i = 0; q.loop++; }
      const [ins, b, d, n, v] = q.notes[q.i], t = q.t0 + (b + q.loop * q.s.len) * q.spb; if (t > ac.currentTime + .3) return;
      if (t > ac.currentTime - .1) I[ins](hz(n), Math.max(t, ac.currentTime), d * q.spb, v * (.9 + Math.random() * .2), q.out); q.i++; }
  }
  function stop(fade = .25) { if (!cur) return; const q = cur; cur = null; clearInterval(q.tm); q.out.gain.setTargetAtTime(0, ac.currentTime, fade / 3); setTimeout(() => q.out.disconnect(), fade * 1000 + 1500); }

  /* ---- voices ---- */
  let talking = null;
  function voice(id, when = 0) {
    if (!ac || !sprite || !CLIPS[id]) return 0; hush(); const s = ac.createBufferSource(), [a, d] = CLIPS[id]; s.buffer = sprite; s.connect(voiceBus); s.start(when || ac.currentTime + .02, Math.max(0, a - .02), d + .08); talking = s;
    if (!id.startsWith('song')) { duck.gain.cancelScheduledValues(0); duck.gain.setTargetAtTime(.38, ac.currentTime, .05); duck.gain.setTargetAtTime(1, ac.currentTime + d, .25); } return d;
  }
  function hush() { if (talking) { try { talking.stop(); } catch {} talking = null; duck.gain.cancelScheduledValues(0); duck.gain.setTargetAtTime(1, ac.currentTime, .1); } }
  function loud() { if (!analyser || !talking) return -1; analyser.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; return Math.min(1, Math.sqrt(s / buf.length) * 4.2); }

  /* ---- foley ---- */
  let bed = null;
  const sweep = (type, a, b, len, v, w = 'lowpass') => { const t = ac.currentTime, o = osc(type, a, t, len + .05, env(t, .008, len, v, sfx)); o.frequency.exponentialRampToValueAtTime(b, t + len); return o; };
  const hiss = (len, f0, f1, v, q = 1, at = 0, atk = .01) => { const t = ac.currentTime + at, g = env(t, atk, len, v, sfx), b = filt('bandpass', f0, q, g); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); noise(t, len + atk + .1, b); wet(g, .2); };
  const F = {
    pop: () => sweep('sine', 300, 900, .09, .5), boing: () => { const o = sweep('triangle', 180, 420, .5, .5), l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = 17; g.gain.value = 60; l.connect(g).connect(o.frequency); l.start(); l.stop(ac.currentTime + .5); },
    ding: () => I.bell(1318, ac.currentTime, 1, .6, sfx), whoosh: () => hiss(.55, 300, 3200, .6, 1.2, 0, .15), thud: () => { I.kick(0, ac.currentTime, .3, 1, sfx); hiss(.12, 500, 120, .5); },
    crash: () => { hiss(.9, 3500, 500, .8, .5); F.thud(); [0, .07, .15, .26].forEach(q => fm(700 + Math.random() * 1800, ac.currentTime + q, .16, sfx, 2.7, 2, .3)); },
    alarm: () => { for (let i = 0; i < 4; i++) { const t = ac.currentTime + i * .4; osc('square', i % 2 ? 560 : 760, t, .36, filt('lowpass', 1800, 1, env(t, .01, .05, .16, sfx, .28))); } },
    fire: () => { for (let i = 0; i < 26; i++) hiss(.03 + Math.random() * .04, 1200 + Math.random() * 3000, 700, .25 * Math.random() + .08, 2, Math.random() * 1.8); hiss(1.8, 220, 260, .5, .6, 0, .3); },
    lick: () => { hiss(.45, 700, 3400, .5, 5, 0, .08); sweep('sine', 240, 620, .4, .25); setTimeout(F.pop, 420); }, splash: () => { hiss(.7, 1800, 500, .9, .7); for (let i = 0; i < 7; i++) setTimeout(() => sweep('sine', 300 + Math.random() * 500, 900 + Math.random() * 500, .08, .18), 120 + i * 70); },
    splat: () => { hiss(.18, 900, 250, 1, 1.4); sweep('sine', 420, 70, .16, .5); }, shot: () => { sweep('square', 900, 160, .1, .14); hiss(.08, 2400, 900, .4); },
    ring: () => { ['E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => I.pan(hz(n), ac.currentTime + i * .11, .2, .6, sfx)); }, roar: () => { const o = sweep('sawtooth', 130, 50, 1.1, .4); hiss(1.1, 400, 130, .9, .8, 0, .1); },
    jet: () => { hiss(2.6, 250, 1500, .6, .6, 0, .8); }, drip: () => { const t = ac.currentTime, o = osc('sine', 900, t, .1, env(t, .002, .09, .25, sfx)); o.frequency.exponentialRampToValueAtTime(1900, t + .07); }, trombone: () => ['D4', 'Db4', 'C4'].forEach((n, i) => I.brass(hz(n), ac.currentTime + i * .34, .3, 1, sfx)) || I.brass(hz('B3'), ac.currentTime + 1.02, 1.1, 1.1, sfx),
    printer: () => { for (let i = 0; i < 9; i++) hiss(.09, 600 + (i % 3) * 300, 900, .4, 3, i * .13); }, smash: () => { F.thud(); setTimeout(F.printer, 260); setTimeout(F.ding, 1500); }, click: () => { hiss(.02, 2600, 2000, .5, 1); }, tada: () => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => I.brass(hz(n), ac.currentTime + (i ? .16 : 0), i ? .8 : .12, .7, sfx)),
    scratch: () => { hiss(.16, 700, 3600, .9, 3); hiss(.2, 3000, 400, .9, 3, .15); }, coo: () => { [0, .16, .32].forEach((q, i) => { const t = ac.currentTime + q, o = osc('sine', 330 + i * 30, t, .2, env(t, .03, .13, .25, sfx)); o.frequency.linearRampToValueAtTime(290, t + .16); }); }, melt: () => sweep('sine', 500, 60, 1.6, .3), wheels: () => { for (let i = 0; i < 16; i++) hiss(.06, 180 + (i % 2) * 90, 120, .8, 1.5, i * .14); },
    trumpet: () => { const t = ac.currentTime; let b = 0; for (const [n, d] of [['F4', .4], ['C5', .4], ['F5', .8], ['C5', .4], ['F5', .4], ['A5', .8], ['F5', .4], ['A5', .4], ['C6', .55]]) { I.brass(hz(n), t + b * .62, d * .6, 1.6, sfx); b += d; } }
  };
  const fx = n => { if (ac && ac.state === 'running') F[n](); };
  function ambience(kind) { if (!ac) return; if (bed) { const b = bed; bed = null; b.g.gain.setTargetAtTime(0, ac.currentTime, .3); setTimeout(() => b.s.stop(), 1500); } const k = { rain: ['highpass', 2200, .07], wind: ['bandpass', 420, .22], crowd: ['bandpass', 650, .12], plane: ['lowpass', 260, .5], water: ['lowpass', 900, .1], cave: ['lowpass', 180, .35] }[kind]; if (!k) return; const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(k[2], ac.currentTime, .5); g.connect(sfx); const s = noise(ac.currentTime, 9999, filt(k[0], k[1], .7, g), .7); bed = { g, s }; }
  function mute(m) { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, .02); }
  return { init, load, decode, play, stop, voice, hush, loud, fx, ambience, mute, pause: p => ac && (p ? ac.suspend() : ac.resume()), get hasVoices() { return !!sprite; }, get ctx() { return ac; }, tap: () => { const a = ac.createAnalyser(); a.fftSize = 2048; master.connect(a); return a; }, tracks: Object.keys(T), foley: Object.keys(F) };
})();
