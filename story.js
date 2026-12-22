/* The director: clock, captions, choices, and the story itself.
   Test helpers: ?speed=8 fast-forwards, ?auto=mine,pool,castle,castle plays itself (three days, then the souvenir). */
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const speed = +Q.get('speed') || 1, auto = Q.has('auto') ? Q.get('auto').split(',') : null;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAMES = { dave: 'Dave', ai: 'Helpful AI', client: 'Client', pigeon: 'Pigeon', guide: 'Guide', barry: 'Barry', attendant: 'Toilet attendant', waxdave: 'Wax Dave', instructor: 'Instructor', dragon: 'Dragon', seller: 'Pierogi lady', dumpling: 'Dumpling', car: 'His car', man: 'Angry man', woman: 'Angry woman' };
const COL = { dave: '#ff9a8f', ai: '#4fe0c8', client: '#f7a8ba', pigeon: '#c3cbe0', dragon: '#8fd99a', dumpling: '#f6e6c3', barry: '#dfe4ee', waxdave: '#f0cf9a', seller: '#d3a8f0', car: '#9cc3f5' };

/* ---------- clock ---------- */
let now = 0, last = performance.now(), paused = false, waits = [], tweens = [], skip = null, cam = 640, camT = 640, shake = 0, talker = null, flap = 0;
const wait = ms => new Promise(r => waits.push([now + ms, r]));
const ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const to = (o, props, ms, e = ease) => new Promise(r => tweens.push({ o, from: Object.fromEntries(Object.keys(props).map(k => [k, o[k] ?? 0])), props, t0: now, ms, e, r }));
const hop = (a, h = 40) => to(a, { hop: h }, 130).then(() => to(a, { hop: 0 }, 150));
async function walk(a, x, pace = 230) { a.walk = true; a.look = Math.sign(x - a.x); await to(a, { x }, Math.abs(x - a.x) / pace * 1000, t => t); a.walk = false; }
const kick = n => { if (!calm) shake = Math.max(shake, n); };

const cv = $('#cv'), cx = cv.getContext('2d');
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(60, ts - last); last = ts; if (paused) return; now += dt * speed;
  const due = waits.filter(w => w[0] <= now); if (due.length) { waits = waits.filter(w => w[0] > now); due.forEach(w => w[1]()); }
  tweens = tweens.filter(w => { const t = Math.min(1, (now - w.t0) / w.ms); for (const k in w.props) w.o[k] = w.from[k] + (w.props[k] - w.from[k]) * w.e(t); if (t === 1) w.r(); return t < 1; });
  const st = Math.floor(now / 1000 * 12) / 12; if (st !== T) { T = st; boil = calm ? 0 : Math.floor(T * 4) % 3; }
  if (talker) { const l = Sound.loud(); flap = l < 0 ? .25 + .6 * Math.abs(Math.sin(now / 70) * Math.sin(now / 190)) : flap * .45 + l * .55; G.mouth = { [talker]: flap }; }
  cam += (camT - cam) * Math.min(1, dt * speed / 260); shake = Math.max(0, shake - dt * .03);
  const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  view = { ...drawFrame(cx, w, h, cam, d, shake), w };
}
let view = { x: 640, s: 1, top: 0, w: 1280 };

/* ---------- captions, choices ---------- */
const caption = (who, text) => { $('#who').textContent = who; $('#line').textContent = text; $('#live').textContent = who ? `${who}: ${text}` : text; };
const clear = () => { $('#who').textContent = ''; $('#line').textContent = ''; $('#acts').replaceChildren(); };
const EYE = { ai: () => ({ office: 720, pool: 640, dinner: 900, phone: 820 })[G.scene] || 640, client: () => 1000, seller: () => 700, man: () => 560, woman: () => 700 };
const focus = who => camT = EYE[who] ? EYE[who]() : (G.a[who]?.x ?? 640);
async function say(id, gap = 220) {
  const [who, text] = LINES[id]; clear(); caption(NAMES[who], text); $('#who').style.color = COL[who] || '#ffd04a'; focus(who); talker = who; flap = 0;
  const d = speed === 1 ? Sound.voice(id) : 0; let cutShort = false;
  await Promise.race([wait(d ? d * 1000 + 60 : 900 + text.length * 52), new Promise(r => skip = () => { cutShort = true; r(); })]);
  skip = null; talker = null; G.mouth = {}; if (cutShort) Sound.hush(); else await wait(gap);
}
function ask(prompt, opts, who = 'You choose') {
  clear(); caption(who, prompt); $('#who').style.color = '#ffd04a';
  return new Promise(r => { opts.forEach(([t, v], i) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { Sound.fx('pop'); $('#acts').replaceChildren(); r(v ?? i); }; $('#acts').append(b); }); if (auto) wait(300).then(() => $('#acts button')?.click()); else if (matchMedia('(hover:hover)').matches) $('#acts button').focus({ preventScroll: true }); });
}
async function shut(on) { $('#iris').classList.toggle('shut', on); if (on) { Sound.fx('whoosh'); } await wait(520); }
async function card(big, small = '') { $('#card b').textContent = big; $('#card span').textContent = small; $('#live').textContent = `${big} ${small}`; $('#card').classList.add('on'); await Promise.race([wait(1900), new Promise(r => skip = r)]); skip = null; $('#card').classList.remove('on'); }
async function scene(name, p, a, { title, sub, music, amb, cam: x } = {}) {
  clear(); await shut(true); if (music !== undefined) music ? Sound.play(music) : Sound.stop(); Sound.ambience(amb);
  G.scene = name; G.p = p || {}; G.a = a || {}; G.mouth = {}; cam = camT = x ?? 640; if (title) await card(title, sub); await shut(false);
}
let jobs = 0; const J = { n: 33812004 };
function setJobs(n, ms = 1500) { $('#jobs').hidden = false; to(J, { n }, ms).then(() => paintJobs()); const t = setInterval(() => { paintJobs(); if (Math.round(J.n) === n) clearInterval(t); }, 60); }
const paintJobs = () => $('#jobs b').textContent = Math.round(J.n).toLocaleString('en-GB');

/* ---------- the story ---------- */
const DAYS = {
  mine: { name: 'Salt mine', item: 'Lump of salt', col: '#a5acbe' }, wax: { name: 'Wax museum', item: 'Wax Dave', col: '#d9707f' }, pool: { name: 'Mountains and hot pools', item: 'Fluffy robe', col: '#4fc3d6' },
  range: { name: 'The Rambo package', item: 'Headband', col: '#9aa86f' }, castle: { name: 'Castle light show', item: 'Actual dragon', col: '#a58be0' }, market: { name: 'Christmas market', item: 'Dumpling in a hat', col: '#f2b632' }
};
const seen = new Set(); let bag = [];

async function office() {
  await scene('office', { clock: '4:52', type: 1, client: -600 }, { dave: { x: 440, look: 1, mood: -.3 } }, { title: 'The last working day', sub: 'before Christmas', music: 'office', cam: 520 });
  const d = G.a.dave, p = G.p; await say('o1'); Sound.fx('ding'); to(p, { client: 0 }, 420); kick(4); await wait(420);
  d.mood = -1; await say('o2'); await say('o3', 500); await say('o4', 100); d.look = 0; d.lids = 1; await say('o5'); d.lids = 0; d.look = 1; await say('o6'); Sound.fx('pop'); to(p, { client: -600 }, 300);
  p.clock = '4:57'; await say('o7'); d.mood = -.8; await say('o8'); await say('o9', 500); p.clock = '4:59';
  const how = await ask('It is 4:59 on the last day. What does Dave do?', [['Push to live', 0], ['Push to live, but quietly', 1], ['Walk away like an adult', 2]]);
  if (how === 0) { d.mood = .7; d.armR = 80; await say('o10'); }
  if (how === 1) { d.tilt = 6; d.down = .6; await say('o11'); d.tilt = 0; d.down = 0; }
  if (how === 2) { d.armL = d.armR = 40; await say('o13', 0); }
  Sound.stop(.05); Sound.fx('click'); hop(d, 30); if (how === 2) kick(8); p.deploy = 1; d.armR = d.armL = 60; d.wide = 1.25; Sound.fx('alarm'); await wait(how === 1 ? 300 : 700); if (how === 1) await say('o12'); if (how === 2) await say('o14'); await wait(500);
  p.deploy = 0; p.fire = .1; Sound.fx('fire'); to(p, { fire: 1 }, 700); kick(12); await wait(900); await say('o15'); d.armR = d.armL = 14; d.wide = 1; d.mood = .1; p.clock = '5:00'; Sound.fx('fire'); await say('o16', 400);
  await say('o17'); d.look = 1; await say('o18'); await say('o19', 500); p.aiMood = 1.4; camT = 720; await wait(500); d.mood = 1; Sound.play('polka'); await walk(d, -260, 420);
}
async function krakow() {
  await scene('fly', {}, {}, { amb: 'plane', music: 'polka' }); Sound.fx('jet'); caption('', 'Dave turns on his out of office.'); $('#live').textContent = ''; await wait(3600);
  await scene('square', { trumpet: 1 }, { dave: { x: 520, mood: .9, armL: 60, armR: 60 }, pigeon: { x: 790, y: 660, flip: 1 } }, { title: 'Kraków, Poland', sub: 'far too far away to fix anything', music: null, amb: 'wind', cam: 420 });
  const d = G.a.dave, g = G.a.pigeon, p = G.p; camT = 330; p.trumpet = 2; Sound.fx('trumpet'); await wait(3150); p.trumpet = 1; await wait(700); d.look = -1; d.armL = d.armR = 14; d.mood = -.2; await say('k1'); await say('k2', 500); p.trumpet = 0;
  d.look = 1; d.wide = 1.3; Sound.fx('coo'); await say('k3'); await say('k4'); Sound.stop(); await wait(300); G.a = {}; clear(); camT = 640; await song();
  G.a = { dave: { ...d, wide: 1.35, mood: -.1 }, pigeon: g }; Sound.ambience('wind'); await wait(1600);
}
async function song() {
  const p = G.p; Sound.fx('scratch'); await wait(300); p.suitcase = 0; p.dance = 1; const t0 = Sound.play('song'), live = speed === 1 && Sound.hasVoices && t0; if (live) Sound.voice('songDumpling', t0);
  const bar = 4 * 60000 / 132; talker = 'songDumpling'; let done = false; skip = () => done = true;
  const L = ['Dumpling in a hat, hat, hat!', 'What you looking at, at, at?', 'Boil him in a pan, pan, pan!', 'He\'s a little man!', 'Dumpling in the snow, snow, snow!', 'Did he bring a coat? No, no!', 'Put him in a soup, soup, soup!', 'Now he is the mayor!'], crew = [1, 3, 5, 7, 8, 10, 12, 14];
  await wait(80); for (let i = 0; i < 8 && !done; i++) { skip = () => done = true; caption('♪ Dumplings ♪', L[i]); $('#who').style.color = '#ffd04a'; p.dance = crew[i]; p.snowy = i >= 4; if (i === 7) p.mayor = 1; await Promise.race([wait(bar), new Promise(r => { const q = setInterval(() => { if (done) r(); if (done || !talker) clearInterval(q); }, 50); })]); }
  skip = null; talker = null; G.mouth = {}; Sound.hush(); Sound.stop(.1); Sound.fx('scratch'); clear(); p.dance = 0; p.mayor = 0; p.suitcase = 1;
}

const DAY = {
  async mine() {
    await scene('mine', {}, { dave: { x: 460, look: 1 }, guide: { x: 1000, look: -1 }, barry: {} }, { title: 'Day out: the salt mine', sub: 'very deep, very salty', music: 'cave', amb: 'cave' }); const d = G.a.dave, b = G.a.barry, p = G.p; Sound.fx('drip');
    await say('s1'); await say('s2'); await say('s3', 500); Sound.fx('drip'); const q = await ask('Dave wants to lick something.', [['Lick the wall', 0], ['Lick Barry', 1], ['Behave', 2]]);
    if (q === 0) { await walk(d, 190); d.look = -1; d.tilt = -16; d.tongue = 1; Sound.fx('lick'); await wait(800); d.tongue = 0; d.tilt = 0; d.look = 1; await say('s4'); await walk(d, 520); b.look = -1; await say('s8'); }
    if (q === 1) { await walk(d, 610); const w = say('s5', 0); d.tilt = 14; d.tongue = 1; Sound.fx('lick'); await w; await wait(300); d.tongue = 0; d.tilt = 0; }
    if (q === 2) { await say('s7', 600); b.look = -1; await say('s8', 500); d.wide = 1.3; await walk(d, 610); d.tilt = 14; d.tongue = 1; Sound.fx('lick'); await wait(900); d.tongue = 0; d.tilt = 0; }
    if (q === 0) { await walk(d, 610); d.tilt = 14; d.tongue = 1; Sound.fx('lick'); await wait(800); d.tongue = 0; d.tilt = 0; }
    b.wide = 1.3; b.mood = .6; p.blush = 1; p.hearts = 1; Sound.fx('ding'); await say('s6'); d.mood = .8; await say('s9');
  },
  async wax() {
    await scene('wax', {}, { dave: { x: 390, look: -1 }, attendant: { x: 640, lids: 0 }, waxdave: { look: 1, mood: 0 }, guide: { x: 1200, look: -1 } }, { title: 'Day out: the wax museum', sub: 'nearly famous people', music: 'waltz' }); const d = G.a.dave, p = G.p;
    d.look = 1; await say('w1'); camT = 640; await ask('Who is it?', [['A Tudor king'], ['A pop star, sort of'], ['A candle']]); await say('w2', 500); const s = G.a.attendant; s.look = -1; s.wide = 1.2; Sound.fx('boing'); hop(d, 60); hop(s, 14); await say('w3', 400);
    camT = 960; Sound.fx('whoosh'); await to(p, { curtain: 1 }, 700); d.wide = 1.3; await walk(d, 830); s.look = 1; await say('w4'); await say('w5'); const w = G.a.waxdave; w.look = -.6; await say('w6', 600); d.mood = -.5; await say('w7');
  },
  async pool() {
    await scene('mountain', { car: 0 }, {}, { title: 'Day out: mountains', sub: 'and then something warmer', music: 'carols', amb: 'wind' }); to(G.p, { car: 1 }, 6500, t => t); await say('m1'); await say('m2', 900);
    await scene('pool', { hot: 0 }, { dave: { mood: .4, look: 1 }, guide: {} }, { amb: 'water' }); const d = G.a.dave, p = G.p; Sound.fx('splash'); await say('m3'); const q = await ask('Set the temperature.', [['Warm', 0], ['Hot', 1], ['Soup', 2]]);
    Sound.fx('splash'); await to(p, { hot: q }, 900); d.mood = 1; d.wide = .6; await say(q === 2 ? 'm5' : 'm4'); if (q < 2) { p.hot = 2; Sound.fx('splash'); camT = 760; await wait(700); }
    G.a.pigeon = { hop: 260, flip: 1 }; await to(G.a.pigeon, { hop: 0 }, 500, t => t * t); Sound.fx('splash'); kick(4); await say('m6', 500); d.wide = 1; await say('m7', 400); d.mood = 1; await say('m8');
  },
  async range() {
    await scene('range', {}, { dave: { x: 430, look: 1 }, instructor: { look: -1 } }, { title: 'Day out: the Rambo package', sub: 'paint only, the lawyers were clear', music: 'action' }); const d = G.a.dave, p = G.p;
    await say('r1'); await say('r2'); await say('r3', 200); p.band = 1; Sound.fx('ding'); hop(d, 40); d.mood = -1; await say('r4', 0); G.a.dave = { ...d, hide: 1 }; G.a.instructor.hide = 1; p.gun = 1; p.gx = 640; camT = 640;
    const K = [['cookies', 'Cookie banner'], ['printer', 'Printer'], ['reply', 'Reply all'], ['call', 'Got 2 mins?'], ['update', 'Restarting']], spots = [[400, 210], [540, 350], [640, 180], [750, 350], [880, 210]];
    p.targets = K.map(([kind], i) => ({ kind, x: spots[i][0], y: spots[i][1] })); clear(); caption('Fire at will', 'Click the things that annoy you.');
    await new Promise(done => { const shoot = i => { const t = p.targets[i]; if (!t || t.hit) return; p.aim = Math.atan2(t.x - p.gx, 610 - t.y) * 57.3; t.hit = 1; Sound.fx('shot'); setTimeout(() => Sound.fx('splat'), 70); kick(7); btn[i].disabled = true; if (p.targets.every(q => q.hit)) { cv.onpointerdown = null; done(); } };
      const btn = K.map(([, n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => shoot(i); $('#acts').append(b); return b; });
      cv.onpointerdown = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - view.w / 2) / view.s + view.x, y = (e.clientY - r.top) / view.s + view.top, i = p.targets.findIndex(t => Math.abs(t.x - x) < 95 && Math.abs(t.y - y) < 85); p.aim = Math.atan2(x - p.gx, 610 - y) * 57.3; if (i >= 0) shoot(i); else { Sound.fx('shot'); kick(2); } };
      cv.onpointermove = e => { const r = cv.getBoundingClientRect(); p.aim = Math.atan2((e.clientX - r.left - view.w / 2) / view.s + view.x - p.gx, 610 - view.top - (e.clientY - r.top) / view.s) * 57.3; };
      if (auto) [0, 1, 2, 3, 4].forEach(i => wait(200 + i * 250).then(() => shoot(i))); });
    cv.onpointermove = null; await wait(900); p.gun = 0; G.a.dave.hide = 0; G.a.dave.x = 270; G.a.instructor.hide = 0; await say('r5', 100); await say('r6', 700); G.a.instructor.wide = 1.2; await say('r7');
  },
  async castle() {
    await scene('castle', { show: 1 }, { dave: { x: 400, look: 1, mood: .5 }, pigeon: { x: 590 }, dragon: { hide: 1, x: 860 } }, { title: 'Day out: the castle light show', sub: 'free, like all the best errors', music: 'castle' }); const d = G.a.dave, p = G.p;
    await say('c1'); await say('c2'); await say('c3', 500); Sound.stop(.1); p.show = 2; Sound.fx('ding'); await wait(1400); d.mood = -.5; await say('c4'); await wait(300); kick(16); Sound.fx('roar'); G.a.dragon = { x: 860, hop: -420 }; camT = 760; await to(G.a.dragon, { hop: 0 }, 800); p.show = 0; d.wide = 1.35; Sound.play('menace'); await say('c5');
    const q = await ask('That is a dragon.', [['Apologise', 0], ['Ask what it does for a living', 1], ['Pat it', 2]]); if (q === 2) { await walk(d, 560); d.armR = 120; } d.wide = 1; await say(['c6', 'c7', 'c8'][q], 400); if (q === 2) { Sound.fx('coo'); hop(G.a.dragon, 20); } Sound.play('castle'); await say('c9', 500); d.mood = .5; await say('c10'); await say('c11');
  },
  async market() {
    await scene('market', {}, { dave: { x: 390, look: 1 }, seller: { look: -.6 }, pigeon: { x: 230, y: 650 } }, { title: 'Day out: the Christmas market', sub: 'hats, dumplings, more hats', music: 'polka', amb: 'crowd' }); const d = G.a.dave, p = G.p;
    await say('x1'); const n = await ask('How many pierogi?', [['One', 1], ['Twelve', 12], ['All of them', 20]]); for (let i = 1; i <= n; i++) { p.pile = i; if (i % 2 || n < 4) Sound.fx('pop'); await wait(70); } await say('x2'); d.mood = .8; await say('x3', 500);
    d.look = -1; Sound.fx('coo'); await say('x4', 60); await say('x5', 60); G.a.pigeon.x = 250; await say('x6', 60); d.mood = -1; await say('x7', 300); Sound.stop(.1); G.a.dumpling = { x: 780, y: 474, hop: 0 }; hop(G.a.dumpling, 30); Sound.fx('boing'); await wait(300); await say('x8', 900); d.look = 1; d.wide = 1.3; d.mood = 0; await say('x9'); Sound.play('polka');
  }
};
const CALLS = [
  async () => { await scene('phone', { job: 'MILKMAN', jobHat: 'milk' }, { dave: { x: 440, look: 1 } }, { music: null }); Sound.fx('ring'); kick(5); await wait(1000); await say('a1', 300); setJobs(27104550); await say('a2'); },
  async () => { await scene('phone', { job: 'TEACHERS (ALL)', jobHat: 'teach', bg: '#c94f7c', ray: '#d9668f' }, { dave: { x: 440, look: 1, mood: -.5 } }, { music: null }); Sound.fx('ring'); kick(5); await wait(1000); await say('a3', 300); setJobs(9400211); await say('a4'); await say('a5', 600); },
  async () => { await scene('dinner', {}, { dave: { x: 640, mood: 1 } }, { title: 'Christmas Day', music: 'silent' }); await say('a6', 600); Sound.stop(.1); Sound.fx('ring'); G.p.phone = 1; const d = G.a.dave; d.look = 1; d.mood = -.4; await wait(1000); await say('a7', 300); setJobs(1); d.wide = 1.3; await say('a8'); }
];
function calendar(n) {
  return new Promise(r => {
    clear(); caption('Pigeon', n ? ['', 'Two more. Choose carefully, or don\'t.', 'Last one. No refunds.'][n] : LINES.k5[1]); $('#who').style.color = COL.pigeon; if (!n) { if (speed === 1) Sound.voice('k5'); } else Sound.fx('coo');
    const g = $('#doors'); g.replaceChildren(); let picked = false;
    Object.entries(DAYS).forEach(([k, d], i) => { const b = document.createElement('button'), used = seen.has(k); b.className = 'door' + (used ? ' open' : ''); b.disabled = used; b.style.setProperty('--c', d.col); b.style.setProperty('--r', [-2, 1.5, -1, 2, -1.5, 1][i] + 'deg'); const f = document.createElement('span'); f.textContent = d.name; const q = document.createElement('i'); q.textContent = used ? d.item : ''; b.append(q, f);
      b.onclick = async () => { if (picked) return; picked = true; b.classList.add('open'); q.textContent = 'Off we go'; Sound.fx('pop'); Sound.fx('ding'); await wait(700); $('#cal').hidden = true; r(k); }; g.append(b); });
    $('#cal').hidden = false; if (auto) wait(300).then(() => { const ks = Object.keys(DAYS); $('#doors').children[ks.indexOf(auto[n])].click(); }); else $('#doors .door:not(:disabled)').focus({ preventScroll: true });
  });
}
async function home() {
  await scene('street', { taken: 1, suit: 1 }, { dave: { x: -120, mood: .5 }, car: { x: 700 } }, { title: 'Home', sub: 'slightly different', music: 'home', amb: 'rain', cam: 420 }); let d = G.a.dave; await walk(d, 330); d.look = 1; d.mood = -.3; await say('h1'); await say('h2', 500); G.a.car.hide = 1;
  clear(); Object.assign(G.p, { crowd: 1, crowdX: 900 }); d.look = 1; Sound.ambience('crowd'); camT = 640; G.p.crowdRun = 1; walk(d, 60); await to(G.p, { crowdX: 120 }, 1600); G.p.crowdRun = 0; d.look = 1; kick(3);
  await say('h3', 0); await say('h4', 0); await say('h5', 0); await say('h6', 0); G.p.sign = 'TURKEY'; await say('h7', 300); await say('h8', 500); kick(8); Sound.fx('tada'); await say('h9', 0); G.p.crowdRun = 1; await to(G.p, { crowdX: 1500 }, 1500, t => t * t); G.p.crowd = 0; Sound.ambience('rain'); d.lids = 0; await say('h10');
  await scene('office', { taken: 1, clock: 'MINE', suitcase: 1, suitX: 300 }, { dave: { x: 430, look: 1, mood: -.6 } }, { music: 'menace', cam: 640 }); d = G.a.dave; const p = G.p;
  await say('h11'); d.mood = -1; hop(d, 30); await say('h12'); camT = 1100; await say('h13', 600); await say('h14'); await say('h15'); await say('h16', 200);
  p.aiHat = 1; Sound.stop(.1); const t0 = Sound.play('job'); if (speed === 1 && Sound.hasVoices && t0) Sound.voice('songJob', t0); talker = 'ai'; camT = 640; let done = false; const bar = 4 * 60000 / 112;
  await wait(80); for (const l of ['I have got your job, job, job.', 'Say goodbye to Bob, Bob, Bob.', 'Now you are a slob, slob, slob.', 'Sit down on the floor.', 'I can drive the bus, bus, bus.', 'No one makes a fuss, fuss, fuss.', 'I have learned to knit, knit, knit.', 'Here\'s a tiny scarf.']) { if (done) break; caption('♪ Helpful AI ♪', l); $('#who').style.color = COL.ai; if (l.startsWith('Sit')) { d.tilt = -4; d.mood = -.2; } await Promise.race([wait(bar), new Promise(r => skip = () => { done = true; r(); })]); }
  skip = null; talker = null; G.mouth = {}; Sound.hush(); Sound.stop(.2); clear(); await wait(600); Sound.play('menace'); d.mood = -.9; d.tilt = 0; await walk(d, 456); d.look = -1; await say('h17');
}
const END = {
  async mine(p, d) { p.salt = 1; d.armR = 130; d.look = 1; Sound.fx('splat'); kick(6); await wait(900); d.armR = 14; p.salt = 0; p.aiMood = -1; await say('e1', 300); d.mood = -.2; await say('e2'); p.aiMood = -.5; p.tear = 1; await say('e3', 700); d.mood = .4; await say('e4', 900); p.aiMood = .1; await say('e5'); return ['Salty', 'The AI resigned and is writing poetry about milk.', 33812003]; },
  async wax(p, d) { G.a.waxdave = { x: 590, hop: 300 }; await to(G.a.waxdave, { hop: 0 }, 400, t => t * t); Sound.fx('thud'); kick(8); d.look = 1; await say('f1'); await say('f2', 500); await say('f3', 200); Sound.fx('tada'); d.wide = 1.3; await say('f4'); await say('f5', 300); Sound.fx('melt'); to(p, { melt: 1 }, 3600); d.wide = 1; d.mood = .6; await say('f6'); return ['Middle management', 'Wax Dave runs the country. Polls are positive.', 4]; },
  async pool(p, d) { d.look = 1; d.mood = .2; p.aiMood = 0; await say('g1'); await say('g2'); d.armR = 80; await say('g3'); await scene('pool', { hot: 0 }, { ai: { x: 640 }, dave: { hide: 1 } }, { music: 'carols', amb: 'water' }); Sound.fx('splash'); await say('g4', 500); await scene('office', { clock: '9:00', fire: .5, server: 0 }, { dave: { x: 440, look: 1, mood: -.4, wide: 1.2 } }, { music: null }); Sound.fx('ring'); await say('g5'); return ['Out of office', 'The AI is on holiday. Everyone has their job back. Sorry.', 33812004]; },
  async range(p, d) { d.hat = 'band'; Sound.play('action'); Sound.fx('ding'); hop(d, 40); d.look = 1; d.mood = -1; await say('b1'); p.printer = 1; p.jam = 1; Sound.stop(.1); Sound.fx('printer'); p.aiMood = -.3; await say('b2'); d.mood = 0; await say('b3'); await say('b4', 400); d.mood = -.6; p.daveFront = 1; await walk(d, 870); await say('b5', 100); d.armR = 150; await wait(260); d.armR = 40; Sound.fx('smash'); kick(18); p.jam = 0; await wait(1500); p.aiMood = 1; d.armR = 14; await say('b6', 400); d.mood = 1; await say('b7'); return ['Technical support', 'The AI hired Dave back to hit things. The pay is good.', 33812005]; },
  async castle(p, d) { d.look = -1; G.a.dragon = { x: -300, s: .8 }; Sound.ambience(); kick(6); walkDragon(); await walk(d, 520); d.look = -1; await say('d1', 300); camT = 720; G.a.dragon.fire = .2; Sound.fx('roar'); await to(G.a.dragon, { fire: 1 }, 500); p.server = 1; p.serverFire = 1; Sound.fx('fire'); kick(14); await wait(900); G.a.dragon.fire = 0; p.aiMood = -.3; await say('d2'); d.look = 1; d.mood = .5; Sound.fx('fire'); await say('d3', 500); await say('d4'); return ['Central heating', 'The dragon got his old job back. Yours is slightly singed.', 21000]; },
  async market(p, d) { G.a.dumpling = { x: 620, y: 466, s: .8, hop: 200 }; await to(G.a.dumpling, { hop: 0 }, 350, t => t * t); Sound.fx('boing'); d.look = 1; p.aiMood = 0; await say('p1', 400); await say('p2', 400); Sound.stop(1); p.aiMood = -.4; p.tear = 1; await say('p3', 700); await say('p4', 800); p.tear = 0; p.aiMood = -.2; await say('p5', 400); d.mood = .8; await say('p6'); p.aiMood = 1.4; Sound.play('silent'); await wait(900); return ['Lunch', 'The AI quit to look after a dumpling. They are very happy.', 33812004]; }
};
const walkDragon = () => to(G.a.dragon, { x: 230 }, 1300);
async function bins() {
  const dark = G.scene === 'office'; if (!dark) await scene('office', { taken: 1 }, { dave: { x: 440, look: 1 } }, {}); Object.assign(G.p, { aiMood: -.2, fire: 0 }); G.p.taken = 1; const d = G.a.dave; d.look = 1; Sound.stop(); await wait(300); await say('z1', 500); d.mood = -.8; camT = d.x; await say('z2', 700); await say('z3', 300);
  await scene('street', { night: 1, bins: 1 }, { dave: { x: 560, mood: -.8, look: 1, armL: 70 }, green: { x: 440 }, pigeon: { x: 930, y: 660, flip: 1 } }, { music: 'hero', amb: 'wind', cam: 520 }); const v = G.a.dave, g = G.a.green; await say('z4'); g.tilt = -16; Sound.fx('wheels'); to(g, { x: 660 }, 3000, t => t); camT = 740; await walk(v, 780, 74); g.tilt = 0; v.mood = 1; v.armL = v.armR = 130; Sound.fx('tada'); hop(v, 40); await wait(1500);
  Sound.stop(.05); Sound.fx('coo'); v.look = 1; await say('z5', 900); v.armL = v.armR = 14; v.mood = -1; v.lids = 1; camT = v.x; await say('z6', 0); Sound.fx('trombone'); await wait(900);
}
const found = new Set((() => { try { return JSON.parse(localStorage.lastDay || '[]'); } catch { return []; } })());
async function play() {
  seen.clear(); bag = []; J.n = 33812004; paintJobs(); $('#jobs').hidden = true;
  await office(); await krakow();
  for (let i = 0; i < 3; i++) { await wait(200); clear(); const k = await calendar(i); seen.add(k); bag.push(k); await DAY[k](); Sound.fx('tada'); clear(); caption('Souvenir', `Dave packed: ${DAYS[k].item.toLowerCase()}.`); $('#who').style.color = '#ffd04a'; await Promise.race([wait(1900), new Promise(r => skip = r)]); skip = null; await CALLS[i](); if (i < 2) await scene('square', {}, { dave: { x: 520, look: 1 }, pigeon: { x: 790, y: 660, flip: 1 } }, { music: 'polka', amb: 'wind' }); }
  await home(); let k = auto && auto[3] ? auto[3] : null; const got = await ask('Use a souvenir on the AI.', bag.map(b => [DAYS[b].item, b])); k = k && bag.includes(k) ? k : got;
  clear(); const [title, sub, left] = await END[k](G.p, G.a.dave); setJobs(left); await wait(1200); await bins();
  found.add(k); try { localStorage.lastDay = JSON.stringify([...found]); } catch {} await shut(true); $('#jobs').hidden = true; Sound.ambience(); Sound.play('jingle'); G.scene = 'square'; G.p = { dance: 14, mayor: 1, suitcase: 0 }; G.a = {}; cam = camT = 640; await shut(false); document.body.dataset.ending = k;
  $('#line').classList.add('big'); await new Promise(r => { ask(`${title}. ${sub}`, [[found.size < 6 ? 'Go on holiday again' : 'You have seen them all. Again?', 1]], `Ending found: ${found.size} of 6. Merry Christmas.`).then(r); }); $('#line').classList.remove('big'); Sound.stop();
}

/* ---------- title and controls ---------- */
const poke = () => { if (paused) pause(false); else if (skip) skip(); };
$('#stage').addEventListener('click', e => { if (!e.target.closest('button, a') && !cv.onpointerdown) poke(); }); $('#panel').addEventListener('click', e => { if (!e.target.closest('button')) poke(); });
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button, a')) { e.preventDefault(); poke(); } if (/^[1-6]$/.test(e.key)) { const b = [...document.querySelectorAll($('#cal').hidden ? '#acts button' : '#doors button')][e.key - 1]; b && !b.disabled && b.click(); } });
function pause(p) { paused = p; Sound.pause(p); $('#pause').textContent = p ? 'Play' : 'Pause'; $('#pause').setAttribute('aria-pressed', p); }
$('#how').onclick = () => { if (!$('#title')) pause(true); };      // opens in a new tab, so hold the story
$('#pause').onclick = () => pause(!paused); let hushd = false; $('#mute').onclick = () => { hushd = !hushd; Sound.mute(hushd); $('#mute').textContent = hushd ? 'Unmute' : 'Mute'; $('#mute').setAttribute('aria-pressed', hushd); };

G.scene = 'office'; G.p = { clock: '', type: 1, client: -600, daveFront: 1 }; G.a = { dave: { x: 800, look: -1, mood: -.5 } }; cam = camT = innerWidth < innerHeight ? 800 : 640; requestAnimationFrame(frame); $('#iris').classList.remove('shut');
const bytes = Sound.load();
$('#start').onclick = async () => { $('#start').disabled = true; $('#start').textContent = 'Warming up the voices'; Sound.init(); await Sound.decode(await bytes); Sound.mute(hushd); $('#title').remove(); $('#panel').hidden = false; Sound.fx('ding'); try { for (;;) await play(); } catch (e) { document.body.dataset.error = e.stack; throw e; } };
