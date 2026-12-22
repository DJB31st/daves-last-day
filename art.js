/* Cut-paper art: every shape is a wonky scissor-cut polygon with a hard shadow, redrawn about 12 times a second.
   World is 1280 x 720 (drawn wider so ultrawide screens are covered), ground at y = 620. */
let c;                       // current 2D context
let T = 0;                   // stepped time in seconds (12 fps, for that stop-motion look)
let boil = 0;                // changes a few times a second: makes the edges wobble
const TAU = Math.PI * 2, GROUND = 620, L = -400, R = 1680;
const FONT = '"Londrina Solid", Impact, "Arial Narrow", sans-serif';
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const osc = (hz, ph = 0) => Math.sin(T * hz * TAU + ph);

function trace(p) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.closePath(); }
function cut(p, col, sh = 4) {
  const k = p[0] * 1.3 + p[1] * .7 + p.length, q = p.map((v, i) => v + (hash(k + i * 3.1 + boil * 17) - .5) * 1.8);
  if (sh) { c.save(); c.translate(sh * .6, sh); trace(q); c.fillStyle = 'rgba(20,10,30,.26)'; c.fill(); c.restore(); }
  trace(q); c.fillStyle = col; c.fill();
}
const box = (x, y, w, h, col, sh) => cut([x, y, x + w, y, x + w, y + h, x, y + h], col, sh);
function oval(x, y, rx, ry, col, sh, n = 16) {
  const p = []; for (let i = 0; i < n; i++) { const a = (i + .3) / n * TAU, w = 1 + (hash(i * 7 + rx) - .5) * .05; p.push(x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w); }
  cut(p, col, sh);
}
function line(p, w, col) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(); }
function txt(s, x, y, size, col = '#241a2e', weight = 900) { c.font = `${weight} ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
function at(x, y, rot, s, f) { c.save(); c.translate(x, y); if (rot) c.rotate(rot * Math.PI / 180); if (s !== 1) Array.isArray(s) ? c.scale(s[0], s[1]) : c.scale(s, s); f(); c.restore(); }
const star = (x, y, r, col, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI - Math.PI / 2, q = i % 2 ? r * .45 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } cut(p, col, 3); };
function flame(x, y, s) {
  at(x, y, 0, s, () => { const w = osc(3) * 5, v = osc(4, 1) * 6;
    cut([-34, 0, -40, -34, -22 + w, -62, -12, -44, 2 - w, -96 + v, 14, -50, 28 + w, -70, 40, -30, 32, 0], '#ff6a3d');
    cut([-18, 0, -20, -24, -6 + w, -48 - v, 8, -26, 20, -34 + v, 20, 0], '#ffd04a', 0); });
}
function glow(x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function snow(n = 60, col = '#fff', y1 = 720) { for (let i = 0; i < n; i++) { const x = L + ((hash(i) * 2080 + osc(.1, i) * 30 + T * 14) % 2080), y = (hash(i + 99) * y1 + T * (40 + hash(i + 5) * 50)) % y1; oval(x, y, 3 + hash(i + 3) * 4, 3 + hash(i + 3) * 4, col, 0, 6); } }
function bulbs(x0, x1, y, sag, n) {
  const cols = ['#ff5a4f', '#ffd04a', '#4fd08b', '#6cc4ff'], p = [];
  for (let i = 0; i <= n; i++) { const t = i / n, g = (t * 3) % 1; p.push(x0 + (x1 - x0) * t, y + sag * 4 * g * (1 - g)); }
  line(p, 4, '#20352f'); for (let i = 0; i <= n; i++) { c.globalAlpha = (i + Math.floor(T * 2)) % 3 ? 1 : .45; oval(p[i * 2], p[i * 2 + 1] + 9, 7, 10, cols[i % 4], 2, 8); } c.globalAlpha = 1;
}

/* ---------- People ---------- */
const HAIR = {
  dave: () => { cut([-60, -26, -66, -62, -40, -84, -30, -70, -14, -94, 0, -76, 20, -96, 28, -74, 52, -80, 64, -48, 60, -24, 48, -46, 10, -56, -30, -50, -50, -38], '#5a3825', 0); },
  bun: () => { oval(0, -78, 24, 22, '#8d8791'); cut([-62, -10, -62, -52, -30, -74, 30, -74, 62, -52, 62, -10, 48, -40, 0, -54, -48, -40], '#8d8791', 0); },
  big: () => { cut([-72, 34, -80, -40, -44, -86, 40, -88, 80, -40, 74, 36, 54, 20, 52, -34, 0, -48, -50, -34, -52, 20], '#e8b13e'); },
  bald: () => { cut([-64, 0, -66, -30, -56, -40, -54, 0], '#6b4a30', 0); cut([64, 0, 66, -30, 56, -40, 54, 0], '#6b4a30', 0); },
  scarf: () => { cut([-68, 40, -72, -30, -40, -76, 40, -76, 72, -30, 68, 40, 50, 30, 50, -28, 0, -44, -50, -28, -50, 30], '#c8323f'); for (let i = 0; i < 6; i++) oval(-56 + i * 22, -58 + Math.abs(i - 2.5) * 9, 5, 5, '#fff', 0, 6); },
  flat: () => { cut([-60, -30, -60, -72, 60, -72, 60, -30, 40, -48, -40, -48], '#33323d', 0); }
};
const HATS = {
  santa: () => { cut([-62, -48, -36, -96, 14, -112, 70, -84, 82, -40, 58, -62, 60, -46], '#d92f3d'); box(-68, -60, 136, 22, '#fff'); oval(82, -36, 15, 15, '#fff'); },
  helmet: () => { cut([-66, -42, -54, -84, 0, -100, 54, -84, 66, -42], '#f2b632'); box(-74, -48, 148, 12, '#d7961c'); oval(0, -72, 15, 15, '#fff7c9'); },
  band: () => { cut([-64, -50, 64, -50, 64, -30, -64, -30], '#d92f3d', 0); cut([60, -46, 100, -60 + osc(1) * 6, 96, -40, 62, -34], '#d92f3d'); cut([60, -40, 94, -18 + osc(1.3) * 6, 80, -6, 60, -32], '#b32030'); },
  snow: () => { cut([-56, -52, -40, -92, 0, -106, 42, -92, 58, -52], '#fff'); },
  beret: () => { oval(6, -66, 74, 24, '#38424f'); oval(8, -90, 6, 8, '#38424f', 0); },
  towel: () => { cut([-60, -44, -50, -96, -10, -116, 40, -104, 62, -44], '#fff'); line([-40, -90, 30, -60], 5, '#cfdbe6'); }
};
/* o: x y s look(-1..1) mood(-1..1) mouth(0..1) armL armR tilt hop walk hat hair skin coat legs front glasses stubble lids */
function person(o) {
  const skin = o.skin || '#f2bd97', coat = o.coat || '#3f7d5b', wad = o.walk ? Math.sign(osc(3)) * 6 : 0, bob = o.walk ? Math.abs(osc(3)) * 12 : osc(.5, o.x) * 1.5;
  at(o.x, (o.y ?? GROUND) - bob - (o.hop || 0), (o.tilt || 0) + wad, (o.s || 1), () => {
    if (!o.headOnly) {
      box(-36, -36, 32, 32, o.legs || '#35436b'); box(4, -36, 32, 32, o.legs || '#35436b');
      cut([-46, 4, -42, -12, -2, -12, -2, 4], '#241a2e'); cut([46, 4, 42, -12, 2, -12, 2, 4], '#241a2e');
      const arm = (s, a) => at(s * 42, -128, -s * a, 1, () => { cut([-13, -6, 13, -6, 15, 58, -15, 58], shade(coat)); oval(0, 66, 14, 14, skin); });
      arm(-1, o.armL ?? 14); arm(1, o.armR ?? 14);
      cut([-60, -32, 60, -32, 44, -142, -44, -142], coat);
      if (o.front) o.front();
    }
    at((o.look || 0) * 4, -196 - (o.mouth || 0) * 7, (o.look || 0) * 3, 1, () => head(o, skin));
  });
}
function shade(col) { const n = parseInt(col.slice(1), 16), f = v => Math.max(0, v - 22); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function head(o, skin) {
  if (o.hair === 'big' || o.hair === 'scarf') HAIR[o.hair]();
  oval(0, 0, 63, 64, skin, 5, 20);
  if (o.stubble) cut([-58, 12, -30, 26, 0, 20, 30, 26, 58, 12, 46, 44, 18, 62, -18, 62, -46, 44], '#d39b74', 0);
  if (o.cheeks) { oval(-38, 14, 11, 8, '#ec8d78', 0, 9); oval(38, 14, 11, 8, '#ec8d78', 0, 9); }
  const lx = (o.look || 0) * 6, blink = hash(Math.floor(T * 2.2) + (o.s || 1) * 7 + (o.id || 0)) > .93 || o.lids;
  for (const s of [-1, 1]) {
    oval(s * 21, -10, 19, blink ? 3 : 21 * (o.wide || 1), '#fff', 0, 14); if (!blink) oval(s * 21 + lx - s * 3, -9 + (o.down || 0) * 8, 5.5, 6.5, '#17101f', 0, 8);
    if (o.glasses) line([s * 21 - 23, -31, s * 21 + 23, -31, s * 21 + 21, 12, s * 21 - 21, 12, s * 21 - 23, -31], 5, '#241a2e');
    const m = o.mood || 0; line([s * 38, -42 - m * (m > 0 ? 6 : 1), s * 8, -42 - m * (m > 0 ? 7 : 10)], 7, o.brow || '#3b2417');
  }
  if (o.glasses) line([-2, -20, 2, -20], 5, '#241a2e');
  const m = o.mouth || 0, y = 32;
  if (m > .12) { oval(0, y, 13 + m * 5, 4 + m * 15, '#5a1720', 0, 12); if (m > .45) oval(0, y + 8 * m, 9, 5, '#e0616b', 0, 8); }
  else { const q = (o.mood || 0) * 9; line([-16, y - q * .5, 0, y + q * .6, 16, y - q * .5], 5, '#5a1720'); }
  if (o.tongue) cut([-8, y + 2, 10, y + 2, 34, y + 20, 30, y + 34, 10, y + 26], '#e0616b');
  if (o.hair && HAIR[o.hair] && o.hair !== 'big' && o.hair !== 'scarf') HAIR[o.hair]();
  if (o.hat) HATS[o.hat]();
}
const DAVE = { hair: 'dave', glasses: true, stubble: true, coat: '#c8323f', legs: '#35436b', front: () => txt('{ }', 0, -84, 44, '#ffe9c9') };

/* The AI: one relentlessly pleasant face that turns up on everything */
function aiFace(x, y, s, o = {}) {
  at(x, y, 0, s, () => {
    const m = o.mouth || 0, mood = o.mood ?? 1, k = '#0f2b33', b = hash(Math.floor(T * 1.7) + 3) > .93;
    for (const q of [-1, 1]) { b ? box(q * 24 - 7, -10, 14, 4, k, 0) : oval(q * 24, -10, 8, 14, k, 0, 10); if (mood < -.4) line([q * 38, -34, q * 14, -26 + (mood < -.8 ? 6 : -8)], 5, k); }
    if (m > .12) oval(0, 24, 22, 4 + m * 15, k, 0, 14); else line([-28, 20 - mood * 5, -13, 24 + mood * 5, 0, 24 + mood * 8, 13, 24 + mood * 5, 28, 20 - mood * 5], 6, k);
    if (o.tear) cut([32, 2, 40, 18 + (T * 30 % 20), 32, 26 + (T * 30 % 20), 25, 18 + (T * 30 % 20)], '#6cc4ff', 0);
  });
}
function monitor(x, y, w, h, col, inside) { box(x - 14, y + h, 28, 34, '#3a3644'); box(x - 50, y + h + 28, 100, 12, '#3a3644'); box(x - w / 2 - 12, y - 12, w + 24, h + 24, '#241f2c', 6); box(x - w / 2, y, w, h, col, 0); inside && inside(); }
function pigeon(o) {
  at(o.x, (o.y ?? GROUND) - (o.hop || 0) - Math.abs(osc(1.1)) * 3, o.tilt || 0, [(o.flip ? -1 : 1) * (o.s || 1), o.s || 1], () => {
    line([-8, -6, -8, -24], 5, '#e8743b'); line([10, -6, 10, -24], 5, '#e8743b'); cut([-54, -34, -88, -52, -46, -62], '#5f6877');
    oval(0, -48, 48, 30, '#8791a3'); cut([-30, -50, 16, -60, 6, -34, -34, -36], '#6b7486', 0);
    const n = osc(1.1) * 3; oval(36 + n, -78, 17, 24, '#4f8f7f', 3); oval(42 + n, -102, 23, 21, '#7a8496');
    oval(38 + n, -106, 9, 9, '#ff9a3d', 0, 9); oval(40 + n, -106, 4, 4, '#17101f', 0, 7);
    const m = (o.mouth || 0) * 13; cut([62 + n, -108 - m * .3, 90 + n, -98 - m * .4, 62 + n, -98], '#f2b632'); cut([60 + n, -98, 84 + n, -94 + m, 60 + n, -92 + m * .5], '#d7961c', 0);
    if (o.crouton) { cut([10, -122, 26, -152, 60, -150, 66, -120], '#fff'); }
    if (o.case) { box(-20, -20, 40, 20, '#9a5a34'); }
  });
}
function dumpling(o) {
  at(o.x, (o.y ?? GROUND) - (o.hop || 0), o.tilt || 0, o.s || 1, () => {
    cut([-62, 0, -72, -22, -60, -50, -36, -70, 0, -78, 36, -70, 60, -50, 72, -22, 62, 0], '#f6e6c3'); for (let i = -4; i <= 4; i++) line([i * 14, -76 + Math.abs(i) * 5.5, i * 12, -62 + Math.abs(i) * 5], 4, '#dcc391');
    oval(-15, -36, 5, 7, '#17101f', 0, 8); oval(15, -36, 5, 7, '#17101f', 0, 8); const m = o.mouth || 0; m > .12 ? oval(0, -18, 9, 3 + m * 9, '#5a1720', 0, 9) : line([-9, -20, 0, -15, 9, -20], 4, '#5a1720');
    if (o.hat !== false) { box(-32, -88, 64, 10, '#241a2e'); box(-20, -124, 40, 38, '#241a2e'); box(-20, -98, 40, 8, '#d92f3d', 0); } });
}
function dragon(o) {
  at(o.x, (o.y ?? GROUND) - (o.hop || 0), 0, o.s || 1, () => {
    const g = '#4b9a57', d = '#37743f', m = (o.mouth || 0) * 20;
    cut([-110, -20, -210, -8, -250, -46 + osc(.6) * 10, -190, -36, -90, -70], g); cut([-40, -140, -130, -230 + osc(1.2) * 14, -30, -210, 20, -140], d);
    oval(0, -84, 112, 78, g, 5, 18); oval(20, -66, 66, 54, '#d9d28a', 0); box(-60, -22, 40, 24, d); box(34, -22, 40, 24, d);
    cut([50, -120, 60, -220, 110, -220, 104, -100], g); oval(112, -236, 62, 44, g); cut([120, -262, 206, -240 - m * .4, 204, -214 - m * .2, 120, -212], g); cut([116, -212, 198, -206 + m, 190, -190 + m, 112, -190], d);
    for (let i = 0; i < 4; i++) cut([136 + i * 16, -213 - m * .2, 144 + i * 16, -213 - m * .2, 140 + i * 16, -200 - m * .2], '#fff', 0);
    oval(104, -258, 16, 17, '#fff', 0, 12); oval(108, -256, 6, 7, '#17101f', 0, 8); cut([84, -276, 124, -272, 124, -262, 84, -266], d, 0);
    oval(190, -236, 5, 4, d, 0, 7); for (let i = 0; i < 4; i++) cut([-70 + i * 34, -148 - i * 6, -54 + i * 34, -186 - i * 6, -38 + i * 34, -152 - i * 6], '#d9d28a');
    if (o.fire) at(214, -206, 78, 1.7 * o.fire, () => flame(0, 0, 1)); });
}
function wheelie(o) { // wheelie bin
  at(o.x, (o.y ?? GROUND), o.tilt || 0, o.s || 1, () => { oval(-34, -8, 14, 14, '#241a2e'); cut([-52, -14, 44, -14, 56, -150, -60, -150], o.col); cut([-70, -150, 66, -150, 60, -174, -62, -174], shade(o.col)); if (o.face) aiFace(-2, -88, .8, o); else txt(o.label || '', -2, -88, 34, '#ffffff'); });
}
function plant(x, y, o = {}) { at(x, y, 0, o.s || 1, () => { for (let i = -3; i <= 3; i++) at(0, -48, i * 24 + osc(.4, i) * 3, 1, () => cut([-8, 0, 0, -84 - (i % 2 ? 0 : 20), 9, 0], i % 2 ? '#3f8f5b' : '#2f7449')); cut([-36, -54, 36, -54, 26, 0, -26, 0], '#c26a42'); if (o.tie) { cut([-7, -54, 7, -54, 12, -10, 0, 2, -12, -10], '#2b4fa0'); aiFace(0, -84, .5, o); } }); }

/* ---------- Scenes. G holds everything the story is allowed to move ---------- */
const G = { scene: 'office', p: {}, a: {}, mouth: {} };
const act = (k, base) => { const a = G.a[k]; if (!a || a.hide) return; return { ...base, ...a, mouth: G.mouth[k] || 0 }; };
const drawDave = (extra = {}) => { const a = act('dave', { x: 440, ...DAVE, ...extra }); if (a) person(a); };
const drawPigeon = () => { const a = act('pigeon', { x: 900 }); if (a) pigeon(a); };
const wall = (col, floor, fy = 540) => { box(L, -20, R - L, fy + 40, col, 0); box(L, fy, R - L, 200, floor, 0); };
const hills = (col, y, amp, seed, step = 170) => { const p = [L, 740]; for (let i = 0; i <= 2080 / step; i++) p.push(L + i * step, y - hash(seed + i) * amp); p.push(R, 740); cut(p, col, 6); };

const SCENES = {
  office() {
    const p = G.p, ai = { mouth: G.mouth.ai, mood: p.aiMood ?? 1, tear: p.tear };
    wall(p.taken ? '#4a7f86' : '#5a6b94', '#40354f'); for (let i = 0; i < 14; i++) box(L + i * 150, 0, 6, 540, 'rgba(0,0,0,.09)', 0); box(L, 526, R - L, 18, '#33293f');
    box(60, 110, 250, 220, '#e9dcc4', 6); box(76, 126, 218, 188, '#1c2447', 0); c.save(); c.beginPath(); c.rect(76, 126, 218, 188); c.clip(); snow(34, '#fff', 330); cut([60, 320, 110, 270, 190, 290, 320, 260, 320, 330], '#dfe8f2', 0); c.restore(); box(178, 126, 12, 188, '#e9dcc4', 0); box(76, 212, 218, 12, '#e9dcc4', 0);
    at(1130, 200, 3, 1, () => { box(-75, -90, 150, 180, p.taken ? '#1fc7ae' : '#f2b632', 5); if (p.taken) { aiFace(0, -24, 1); txt('EMPLOYEE OF', 0, 40, 24); txt('EVERYTHING', 0, 64, 24); } else { txt('KEEP CALM', 0, -46, 30); txt('AND BLAME', 0, -8, 26); txt('DNS', 0, 42, 60); } });
    if (p.clock !== '') { oval(430, 130, 50, 50, '#f7efe0', 5, 20); txt(p.clock || '4:52', 430, 132, 34); }
    bulbs(L, R, 26, 40, 30);
    if (p.fire) glow(660, 300, 460, '255,138,61', .5 + osc(2) * .1);
    if (p.server) { box(1010, 330, 120, 220, '#2b2733', 5); for (let i = 0; i < 6; i++) { box(1022, 344 + i * 33, 96, 22, '#48424f', 0); oval(1104, 355 + i * 33, 5, 5, hash(i + Math.floor(T * 5)) > .5 ? '#4fd08b' : '#ff5a4f', 0, 7); } }
    plant(1190, 545, { tie: p.taken, s: 1.1, mouth: 0 });
    if (!p.daveFront) drawDave();
    if (p.taken) { monitor(720, 230, 330, 210, '#1fc7ae', () => aiFace(720, 334, 2.1, ai)); if (p.aiHat) at(720, 268, -6, 1.5, HATS.santa); }
    else {
      monitor(660, 268, 220, 160, '#17202e', () => { for (let i = 0; i < 8; i++) { const w = 40 + hash(i + Math.floor(T * (p.type ? 5 : .3)) * 3) * 110; box(566 + (i % 3) * 14, 282 + i * 17, w, 8, ['#4fd08b', '#ffd04a', '#6cc4ff', '#ff8ba0'][i % 4], 0); } if (p.deploy) { box(550, 268, 220, 160, Math.floor(T * 4) % 2 ? '#d92f3d' : '#f2b632', 0); txt('DEPLOYING', 660, 348, 44, '#fff'); } });
      monitor(905, 290, 170, 130, '#1fc7ae', () => aiFace(905, 352, 1.15, ai));
    }
    box(500, 466, 590, 22, '#a8683c', 6); box(524, 488, 24, 110, '#8a532e'); box(1042, 488, 24, 110, '#8a532e');
    box(590, 454, 130, 12, '#d8d2c4'); box(780, 430, 32, 36, '#fff'); line([812, 438, 826, 446, 812, 458], 6, '#fff'); if (p.taken) txt('MINE', 796, 449, 15, '#d92f3d');
    if (p.fire) { flame(600, 270, 1.1 * p.fire); flame(668, 262, 1.4 * p.fire); flame(728, 272, 1 * p.fire); }
    if (p.printer) at(960, 466 + (p.jam ? osc(8) * 3 : 0), p.jam ? osc(7) * 2 : 0, 1, () => { box(-70, -70, 140, 70, '#c9c4bb', 5); box(-52, -100, 104, 34, '#fff'); box(-56, -38, 112, 10, '#3a3644', 0); if (p.jam) { cut([-40, -32, 0, -14, 30, -34, 46, 10, -30, 14], '#fff'); oval(54, -56, 6, 6, '#ff3b30', 0, 8); } });
    if (p.salt) for (let i = 0; i < 26; i++) box(560 + hash(i) * 320, 240 + (hash(i + 40) * 200 + T * 90) % 230, 9, 9, '#fff', 1);
    if (p.serverFire) { flame(1040, 336, 1.5); flame(1096, 334, 1.8); flame(890, 466, 1.1); }
    const w = act('waxdave', { x: 560, ...DAVE, skin: '#f0cf9a', coat: '#b3505a', lids: 0 }); if (w) { person(w); if (p.melt) for (let i = 0; i < 5; i++) { const q = p.melt * (60 + hash(i) * 60); cut([w.x - 50 + i * 24, -196 + GROUND, w.x - 34 + i * 24, -196 + GROUND, w.x - 38 + i * 24, -190 + GROUND + q, w.x - 46 + i * 24, -190 + GROUND + q], '#f0cf9a', 0); } }
    if (w && p.melt) { box(w.x + 90, 480, 130, 110, '#ece6da', 5); for (let i = 0; i < 6; i++) box(w.x + 98 + i * 20, 488, 9, 94, '#cfc7b8', 0); }
    const d = act('dragon', { x: 250 }); if (d) dragon(d); const pg = act('dumpling', { x: 850, y: 466, s: .8 }); if (pg) dumpling(pg);
    if (p.daveFront) drawDave(); drawPigeon();
    if (p.suitcase) at(p.suitX ?? 300, GROUND, 0, 1, () => { box(-60, -84, 120, 84, '#9a5a34', 6); box(-60, -52, 120, 8, '#7c4426', 0); box(-20, -100, 40, 16, '#7c4426'); at(-24, -26, -9, 1, () => { box(-26, -12, 52, 24, '#fff', 2); txt('KRK', 0, 1, 20); }); });
    if (p.client !== undefined && p.client > -500) at(1010, 40 + p.client, -2, 1, () => { box(-120, 0, 240, 200, '#241f2c', 7); box(-108, 12, 216, 160, '#f3a6b8', 0); c.save(); c.beginPath(); c.rect(-108, 12, 216, 160); c.clip(); person({ x: 0, y: 345, s: 1.15, hair: 'big', mood: .9, coat: '#7a4fa0', mouth: G.mouth.client || 0, cheeks: true, wide: 1.15, skin: '#f0b8a0' }); c.restore(); txt('CLIENT (is typing)', 0, 186, 22, '#fff'); });
  },

  fly() {
    box(L, -20, R - L, 780, '#7fc3e8', 0); oval(1050, 140, 60, 60, '#ffd04a', 5); for (let i = 0; i < 9; i++) { const x = R - ((hash(i) * 2080 + T * (90 + i * 22)) % 2300), y = 90 + hash(i + 4) * 560; oval(x, y, 80, 28, '#fff'); oval(x - 30, y - 20, 40, 26, '#fff', 0); oval(x + 24, y - 24, 46, 32, '#fff', 0); }
    at(640 + osc(.25) * 26, 340 + osc(.4) * 18, osc(.3) * 4, 1, () => {
      line([-250, 0, -330, 10], 5, '#241a2e'); cut([-330, -30, -620, -36 + osc(1) * 8, -640, 2, -620, 44 + osc(1.2) * 8, -330, 40], '#fff7e2'); txt('OUT OF OFFICE', -478, 4, 48, '#d92f3d');
      cut([-250, -30, -290, -130, -220, -130, -170, -40], '#d92f3d'); cut([-260, 0, -200, -52, 180, -58, 260, -10, 200, 48, -200, 48], '#f7efe0', 7); cut([-20, 20, 70, 20, -30, 150, -90, 150], '#d92f3d');
      for (let i = 0; i < 6; i++) if (i !== 4) oval(-150 + i * 52, -14, 14, 17, '#38507a', 0); oval(92, -16, 48, 44, '#38507a', 0, 18); c.save(); c.beginPath(); c.ellipse(92, -16, 46, 42, 0, 0, TAU); c.clip(); person({ ...DAVE, x: 92, y: 112, s: .62, mood: 1, hat: 'santa', id: 2 }); c.restore();
      cut([190, -34, 236, -14, 196, -8], '#38507a', 0); });
  },

  square() {
    const p = G.p; box(L, -20, R - L, 780, '#8fb6dc', 0); hills('#b5cbe4', 470, 60, 4);
    // St Mary's, with its two towers that never agreed on a height
    box(150, 170, 96, 420, '#b65a43', 6); cut([140, 170, 198, 20, 256, 170], '#3f6b63'); oval(198, 20, 8, 12, '#ffd04a'); box(330, 240, 96, 350, '#b65a43', 6); cut([324, 240, 378, 150, 432, 240], '#3f6b63'); cut([246, 330, 288, 230, 330, 330], '#8f4433'); box(246, 330, 84, 260, '#a34f3b', 0); cut([262, 590, 262, 500, 288, 466, 314, 500, 314, 590], '#3a2430', 0);
    for (let i = 0; i < 4; i++) { cut([180, 262 + i * 76, 180, 232 + i * 76, 198, 216 + i * 76, 216, 232 + i * 76, 216, 262 + i * 76], '#3a2430', 0); if (i) cut([360, 262 + i * 76, 360, 232 + i * 76, 378, 216 + i * 76, 396, 232 + i * 76, 396, 262 + i * 76], '#3a2430', 0); }
    if (p.trumpet) { oval(198, 232, 14, 15, '#f2bd97', 0); cut([204, 230, 244, 222, 256, 208, 258, 244, 244, 236, 204, 238], '#ffd04a'); if (p.trumpet > 1) for (let i = 0; i < 3; i++) txt('♪', 280 + i * 34 + osc(1, i) * 5, 200 - i * 22, 40, '#241a2e'); }
    // Cloth Hall
    box(560, 330, 760, 260, '#ecd6a2', 6); box(550, 312, 780, 24, '#c8a765'); for (let i = 0; i < 13; i++) cut([560 + i * 60, 312, 575 + i * 60, 274, 590 + i * 60, 312], '#ecd6a2'); for (let i = 0; i < 7; i++) cut([584 + i * 106, 590, 584 + i * 106, 470, 622 + i * 106, 426, 660 + i * 106, 470, 660 + i * 106, 590], '#7a5638', 0);
    box(L, 580, R - L, 200, '#e8eef6', 5); for (let i = 0; i < 30; i++) box(L + hash(i) * 2080, 600 + hash(i + 7) * 110, 50, 5, '#cfdbe9', 0);
    at(1010, 610, 0, 1.15, () => { box(-14, -40, 28, 40, '#6b4a30'); for (let i = 0; i < 4; i++) cut([-110 + i * 24, -36 - i * 66, 0, -150 - i * 66, 110 - i * 24, -36 - i * 66], i % 2 ? '#2c7a52' : '#23643f'); star(0, -352, 26, '#ffd04a'); for (let i = 0; i < 12; i++) oval((hash(i) - .5) * (150 - Math.floor(i / 3) * 36), -60 - Math.floor(i / 3) * 66, 8, 8, ['#ff5a4f', '#ffd04a', '#6cc4ff'][(i + Math.floor(T * 2)) % 3], 2, 8); });
    snow(70); if (p.suitcase !== 0) at(330, GROUND + 30, 0, .9, () => { box(-55, -78, 110, 78, '#9a5a34', 6); box(-55, -46, 110, 8, '#7c4426', 0); box(-18, -92, 36, 14, '#7c4426'); });
    drawDave({ y: GROUND + 34 }); drawPigeon();
    if (p.dance) { for (let i = 0; i < p.dance; i++) dumpling({ x: 180 + (i % 7) * 155, y: 690 - (i > 6 ? 130 : 0) - Math.abs(osc(2.2, i % 2 ? Math.PI / 2 : 0)) * 46, tilt: osc(1.1, i) * 14, s: i === 3 ? 1.35 : .85, mouth: G.mouth.songDumpling || 0, hat: p.snowy && i % 2 ? false : true }); }
    if (p.mayor) at(735, 480, -4, 1, () => { box(-110, -34, 220, 60, '#fff7e2', 6); txt('VOTE DUMPLING', 0, -2, 38, '#d92f3d'); });
  },

  mine() {
    const p = G.p; wall('#3b3a4c', '#8f97a8', 560); for (let k = 0; k < 3; k++) { const q = [L, -20]; for (let i = 0; i < 24; i++) q.push(L + i * 92, 60 + k * -18 + hash(i + k * 50) * (150 - k * 30)); q.push(R, -20); cut(q, ['#6c7286', '#858ca0', '#a5acbe'][k]); }
    for (let i = 0; i < 26; i++) { const x = L + hash(i + 20) * 2080, y = 180 + hash(i + 60) * 340; cut([x, y, x + 30, y - 14, x + 52, y + 8, x + 24, y + 22], ['#5a5f74', '#777e93'][i % 2], 2); }
    glow(640, 160, 560, '255,226,150', .42); line([640, -20, 640, 110], 6, '#c9cfdd'); at(640, 130, osc(.2) * 3, 1, () => { cut([-150, 0, 150, 0, 90, 34, -90, 34], '#eef1f8'); for (let i = 0; i < 7; i++) { cut([-138 + i * 46, 30, -128 + i * 46, 66 + (i % 2) * 16, -118 + i * 46, 30], '#fff'); box(-134 + i * 46, -24, 9, 24, '#fff', 1); cut([-137 + i * 46, -24, -129.5 + i * 46, -46 - osc(3, i) * 4, -122 + i * 46, -24], '#ffd04a', 0); } });
    box(L, 556, R - L, 14, '#c4cbda'); const g = act('guide', { x: 960, hair: 'bun', hat: 'helmet', coat: '#38424f', skin: '#efc4a8', mood: -.3 });
    box(640, 540, 150, 80, '#c9d0de', 5); const b = act('barry', { x: 715, y: 545, skin: '#dfe4ee', coat: '#cfd6e4', legs: '#c1c9d9', brow: '#a9b2c5', hair: null, hat: 'none', mood: -.1 });
    if (b) { b.hat = null; person(b); at(b.x, b.y - 196 * (b.s || 1), 0, b.s || 1, () => cut([-46, 24, -20, 40, 0, 34, 20, 40, 46, 24, 26, 92, 0, 112, -26, 92], '#eef1f8')); if ((G.mouth.barry || 0) > .12) oval(b.x, b.y - 160, 13, 5 + G.mouth.barry * 9, '#8790a6', 0, 10); if (p.blush) { oval(b.x - 40, b.y - 184, 13, 9, '#f3a6b8', 0); oval(b.x + 40, b.y - 184, 13, 9, '#f3a6b8', 0); } }
    if (g) person(g); drawDave({ hat: 'helmet' }); if (p.hearts) for (let i = 0; i < 5; i++) txt('♥', 660 + i * 28, 300 - (T * 60 + i * 40) % 150, 36, '#f3687f');
  },

  wax() {
    const p = G.p; wall('#7a2836', '#4c3340'); for (let i = 0; i < 18; i++) cut([L + i * 120, 0, L + i * 120 + 60, 0, L + i * 120 + 50, 530, L + i * 120 + 4, 530], '#8d3040', 3); box(L, 0, R - L, 44, '#c99a3c'); box(L, 524, R - L, 18, '#c99a3c');
    const plinth = (x, t) => { box(x - 80, 560, 160, 66, '#d9cfbd', 6); box(x - 62, 578, 124, 32, '#c99a3c', 0); txt(t, x, 595, 24); };
    plinth(200, 'A LEGEND'); person({ x: 200, y: 560, s: .95, hair: 'big', skin: '#f3d9a8', coat: '#e4e0ea', mood: .2, look: .7, lids: 0, wide: .7, tilt: -4, id: 9 }); cut([152, 392, 166, 392, 164, 440, 156, 440], '#f3d9a8', 0);
    const a = act('attendant', { x: 640, hair: 'flat', coat: '#4a6fa5', skin: '#edc39c', mood: -.5, front: () => txt('STAFF', 0, -84, 26, '#fff') }); if (a) person(a); if (p.mop !== 0) { line([705, 380, 726, 610], 9, '#a8683c'); cut([696, 600, 760, 600, 772, 636, 688, 636], '#e8e2d2'); }
    const w = act('waxdave', { x: 1010, y: 560, ...DAVE, skin: '#f0cf9a', coat: '#b3505a' }); plinth(1010, 'MAN, STARING');
    if (w) { person(w); box(1080, 440, 76, 58, '#241f2c'); box(1086, 446, 64, 46, '#2b4fa0', 0); txt(':(', 1118, 470, 34, '#fff'); }
    if (p.curtain !== 1) { const k = 1 - (p.curtain || 0); cut([880, 40, 880 + 300 * k, 40, 880 + 290 * k, 640, 880, 640], '#a83a4c', 7); for (let i = 0; i < 6; i++) box(890 + i * 48 * k, 50, 10 * k, 580, '#8d3040', 0); }
    const g = act('guide', { x: 1220, hair: 'bun', coat: '#38424f', skin: '#efc4a8', mood: -.3, hat: 'beret' }); if (g) person(g); drawDave();
  },

  mountain() {
    const p = G.p; box(L, -20, R - L, 780, '#a7d3ee', 0); oval(1000, 110, 50, 50, '#ffe28a');
    for (const [x, h, w] of [[150, 430, 330], [520, 520, 380], [930, 460, 360], [1330, 500, 400], [-220, 480, 360]]) { cut([x - w, 640, x, 640 - h, x + w, 640], '#7487a6', 6); cut([x - w * .3, 640 - h * .7, x, 640 - h, x + w * .3, 640 - h * .7, x + w * .12, 640 - h * .62, x, 640 - h * .72, x - w * .14, 640 - h * .6], '#fff', 0); }
    cut([L, 640, L, 560, 200, 600, 1000, 300, R, 210, R, 740, L, 740], '#edf3fa', 6); line([120, 640, 1300, 236], 10, '#5a4a4a'); const k = p.car || 0; at(200 + k * 700, 606 - k * 238, -19, 1, () => { box(-80, -90, 160, 84, '#d92f3d', 6); for (let i = 0; i < 3; i++) box(-68 + i * 48, -78, 38, 36, '#dff1fb', 0); at(-6, -14, 0, .34, () => person({ ...DAVE, x: 0, y: 26, headOnly: true, mood: 1 })); });
    for (let i = 0; i < 14; i++) { const x = L + i * 150 + hash(i) * 60, y = 700 - hash(i + 3) * 30; cut([x - 46, y, x, y - 130, x + 46, y], '#2b6a4b'); cut([x - 20, y - 80, x, y - 130, x + 20, y - 80, x, y - 90], '#fff', 0); } snow(60);
  },

  pool() {
    const p = G.p, hot = p.hot || 0; box(L, -20, R - L, 780, '#4a5f94', 0); for (const [x, h, w] of [[100, 330, 330], [560, 400, 380], [1050, 350, 380], [1450, 380, 330], [-250, 360, 330]]) { cut([x - w, 480, x, 480 - h, x + w, 480], '#31426f', 6); cut([x - w * .3, 480 - h * .7, x, 480 - h, x + w * .3, 480 - h * .7, x, 480 - h * .62], '#dfe8f5', 0); }
    box(L, 440, R - L, 50, '#eef3fa', 5); bulbs(L, R, 60, 46, 28); snow(50); const water = ['#4fc3d6', '#3fb3a8', '#e0a03f'][Math.round(hot)] || '#4fc3d6'; box(L, 486, R - L, 260, water, 0);
    const wave = (y, col, ph) => { const q = [L, 740]; for (let i = 0; i <= 40; i++) q.push(L + i * 52, y + osc(.5, i * 1.1 + ph) * 6); q.push(R, 740); cut(q, col, 0); };
    const a = act('dave', { ...DAVE, x: 460, hat: 'snow' }); if (a) { a.skin = ['#f2bd97', '#f29a80', '#ee6a55'][Math.round(hot)]; a.y = 676 + osc(.4) * 6; a.coat = '#f2bd97'; a.front = null; person(a); }
    const ai = act('ai', { x: 640 }); if (ai) at(ai.x, 510 + osc(.4) * 6, osc(.3) * 3, 1, () => { box(-110, -90, 220, 150, '#241f2c', 6); box(-98, -78, 196, 126, '#1fc7ae', 0); aiFace(0, -14, 1.25, { ...ai, mood: 1 }); at(0, -84, 0, 1.4, () => at(0, 44, 0, 1, HATS.towel)); cut([-126, -20, -90, -4, -30, 70, -126, 80], '#fff'); cut([126, -20, 90, -4, 30, 70, 126, 80], '#fff'); });
    const pg = act('pigeon', { x: 820, y: 612, crouton: true }); if (pg) pigeon(pg);
    wave(552, hot > 1.4 ? '#d38f30' : water, 0); wave(620, 'rgba(255,255,255,.14)', 2); wave(676, 'rgba(255,255,255,.12)', 4);
    if (hot > 1.4) for (let i = 0; i < 9; i++) { const x = 120 + i * 130, y = 590 + (i % 3) * 36 + osc(.5, i) * 6; i % 2 ? (cut([x, y, x + 70, y - 10, x + 74, y + 8, x, y + 18], '#f07f2e'), line([x, y + 8, x - 20, y], 6, '#3f8f5b')) : oval(x, y, 22, 14, '#4b9a57'); }
    c.globalAlpha = .28; for (let i = 0; i < 10; i++) oval(L + 100 + i * 200 + osc(.15, i) * 30, 480 - (T * 34 + i * 47) % 220, 70, 24, '#fff', 0); c.globalAlpha = 1;
    const g = act('guide', { x: 1110, y: 500, s: .85, hair: 'bun', coat: '#f2b632', skin: '#efc4a8', mood: -.3, front: () => txt('LIFEGUARD', 0, -84, 20) }); if (g) person(g);
  },

  range() {
    const p = G.p; wall('#5c6650', '#37402f', 560); for (let i = 0; i < 9; i++) box(L + i * 240, 60, 14, 500, '#48513e'); box(L, 40, R - L, 26, '#2b3225');
    (p.targets || []).forEach((t, i) => { const y = t.y + osc(.4, i) * 8; line([t.x, 60, t.x, y - 60], 3, '#241a2e'); at(t.x, y, osc(.3, i) * 3, 1, () => { TARGET[t.kind](); if (t.hit) { const q = ['#ff4fa0', '#4fd08b', '#ffd04a', '#6cc4ff', '#c07bff'][i % 5]; star(0, 0, 92, q, 9); oval(-46, 40, 16, 16, q); oval(52, -44, 12, 12, q); txt('SPLAT', 0, 2, 34, '#fff'); } }); });
    box(L, 560, R - L, 26, '#a8683c', 6); const g = act('instructor', { x: 1080, hair: 'flat', coat: '#4a5a3a', skin: '#e2ae88', mood: -.7, stubble: true, front: () => star(24, -110, 12, '#ffd04a') }); if (g) person(g);
    drawDave({ hat: p.band ? 'band' : null, coat: '#c8323f' });
    if (p.gun) at(p.gx ?? 300, 610, p.aim || 0, 1, () => { box(-16, -150, 32, 160, '#ff8a3d', 6); box(-22, -160, 44, 20, '#f2b632'); oval(0, -40, 34, 40, '#6cc4ff'); for (let i = 0; i < 6; i++) oval(-14 + (i % 3) * 14, -54 + Math.floor(i / 3) * 18, 6, 6, ['#ff4fa0', '#ffd04a', '#4fd08b'][i % 3], 0, 7); });
  },

  castle() {
    const p = G.p; box(L, -20, R - L, 780, '#1d1c40', 0); for (let i = 0; i < 50; i++) oval(L + hash(i) * 2080, hash(i + 8) * 260, 2.5, 2.5, '#fff', 0, 5);
    box(120, 210, 1040, 380, '#a98a6a', 7); box(100, 130, 130, 460, '#b5967a', 6); cut([90, 130, 165, 30, 240, 130], '#3f6b63'); box(1050, 160, 130, 430, '#b5967a', 6); cut([1040, 160, 1115, 50, 1190, 160], '#3f6b63'); box(120, 196, 1040, 20, '#c84b3c');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = 262 + i * 88, y = 250 + r * 112; cut([x, y + 80, x, y + 24, x + 30, y, x + 60, y + 24, x + 60, y + 80], '#5b4638', 0); }
    if (p.show) { c.save(); c.beginPath(); c.rect(100, 40, 1090, 550); c.clip(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .75;
      if (p.show === 2) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, on = (i + Math.floor(T * 10)) % 10; c.globalAlpha = .1 + on * .085; at(640 + Math.cos(a) * 110, 370 + Math.sin(a) * 110, 0, 1, () => oval(0, 0, 25, 25, '#fff', 0)); } c.globalAlpha = .9; txt('Installing Christmas (1 of 900)', 640, 214, 42, '#fff'); }
      else for (let i = 0; i < 7; i++) { const a = T * .8 + i, q = ['#ff3f7f', '#3fd0ff', '#ffd04a', '#6fff8a', '#b46bff'][(i + Math.floor(T)) % 5]; at(640 + Math.cos(a) * 330, 340 + Math.sin(a * 1.4) * 150, T * 40, 1, () => star(0, 0, 130, q, 6)); } c.restore(); }
    box(L, 580, R - L, 200, '#39375f', 5); const d = act('dragon', { x: 860 }); if (d) dragon(d); drawDave(); drawPigeon(); snow(30);
  },

  market() {
    const p = G.p; box(L, -20, R - L, 780, '#2a2a5a', 0); hills('#3d3b75', 440, 120, 12, 120); box(L, 575, R - L, 200, '#dfe7f3', 5);
    for (const [x, a, b, s] of [[60, '#d92f3d', '#fff', 'HATS'], [1200, '#2c7a52', '#fff', 'MORE HATS']]) { box(x - 130, 330, 260, 260, '#7c4a2c', 5); box(x - 120, 350, 240, 110, '#ffcf73', 0); for (let i = 0; i < 6; i++) cut([x - 150 + i * 50, 270, x - 100 + i * 50, 270, x - 98 + i * 50, 336, x - 123 + i * 50, 352, x - 148 + i * 50, 336], i % 2 ? a : b); txt(s, x, 520, 34, '#fff'); }
    box(500, 300, 400, 290, '#8a532e', 6); box(520, 330, 360, 150, '#ffd88a', 0); const s = act('seller', { x: 700, y: 590, hair: 'scarf', coat: '#7a4fa0', skin: '#f0c3a4', mood: .4, cheeks: true }); if (s) person(s); box(490, 470, 420, 130, '#a8683c', 6); txt('PIEROGI', 700, 536, 66, '#fff7e2'); for (let i = 0; i < 8; i++) cut([474 + i * 57, 220, 531 + i * 57, 220, 533 + i * 57, 300, 502 + i * 57, 320, 472 + i * 57, 300], i % 2 ? '#d92f3d' : '#fff');
    bulbs(L, R, 90, 60, 34); const n = p.pile || 0; for (let i = 0; i < n; i++) dumpling({ x: 560 + (i * 53) % 290, y: 476 - Math.floor(i / 5) * 34, s: .5, hat: false }); const u = act('dumpling', { x: 640, y: 474, s: .85 }); if (u) dumpling(u);
    snow(50); drawDave(); drawPigeon();
  },

  dinner() {
    const p = G.p; wall('#5c3a34', '#3a2430'); for (let i = 0; i < 12; i++) box(L + i * 180, 90, 130, 300, '#6d463d', 3); bulbs(L, R, 40, 44, 30); drawDave({ hat: 'santa', y: 440 });
    box(180, 470, 920, 26, '#f7efe0', 6); cut([180, 496, 1100, 496, 1080, 640, 200, 640], '#e5d8c0'); oval(640, 466, 270, 24, '#fff', 5, 24); cut([420, 462, 400, 410, 450, 340, 560, 312, 700, 320, 830, 350, 880, 410, 860, 462], '#8a3f2a', 6); cut([446, 440, 440, 400, 480, 358, 570, 336, 700, 344, 808, 370, 840, 412, 826, 440], '#a8543a', 0); for (let i = 0; i < 5; i++) line([500 + i * 70, 350, 470 + i * 70, 430], 9, '#5f2a1c'); oval(640, 300 + 90, 40, 32, '#f7e6d0', 0); oval(640, 390, 20, 16, '#8a3f2a', 0);
    for (const x of [270, 1010]) { box(x - 8, 380, 16, 90, '#fff7e2'); flame(x, 384, .35); } if (p.phone) at(940, 330 + osc(9) * 3, 8, 1, () => { box(-50, -90, 100, 170, '#241f2c', 6); box(-42, -78, 84, 146, '#1fc7ae', 0); aiFace(0, -4, 1, { mouth: G.mouth.ai }); at(0, -40, 0, .8, HATS.santa); });
  },

  phone() { // the AI rings Dave
    const p = G.p; box(L, -20, R - L, 780, p.bg || '#f2b632', 0); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + T * .1, b = a + .16; cut([640, 360, 640 + Math.cos(a) * 1300, 360 + Math.sin(a) * 1300, 640 + Math.cos(b) * 1300, 360 + Math.sin(b) * 1300], p.ray || '#ffd04a', 0); }
    drawDave(); at(840, 370, 6 + osc(6) * (G.mouth.ai > .1 ? 1.5 : 0), 1, () => { cut([-190, 330, -150, 60, -120, 40, 130, 60, 170, 330], '#f2bd97', 8); box(-130, -260, 260, 440, '#241f2c', 8); box(-114, -236, 228, 392, '#1fc7ae', 0); aiFace(0, -60, 2.3, { mouth: G.mouth.ai }); txt(p.job || '', 0, 96, 34); if (p.jobHat === 'milk') { for (const x of [-60, 60]) { box(x - 14, 116, 28, 34, '#fff'); } } if (p.jobHat === 'teach') { cut([-90, -160, 0, -206, 90, -160, 0, -120], '#241a2e'); line([60, -160, 80, -110], 5, '#ffd04a'); } if (p.jobHat === 'milk') { cut([-80, -150, -66, -196, 66, -196, 80, -150], '#fff'); box(-90, -156, 180, 12, '#2b4fa0'); } });
  },

  street() {
    const p = G.p, n = p.night; box(L, -20, R - L, 780, n ? '#23284f' : '#8b94a3', 0); hills(n ? '#1a1e3f' : '#7b8494', 330, 60, 30, 90);
    for (let i = 0; i < 9; i++) { const x = L + i * 235; box(x, 210, 226, 380, ['#a8604a', '#98553f', '#b06a52'][i % 3], 5); cut([x - 8, 214, x + 40, 120, x + 190, 120, x + 234, 214], '#4b4456'); box(x + 150, 84, 34, 60, '#98553f'); box(x + 24, 250, 76, 80, n ? '#ffd88a' : '#dbe6ee', 3); box(x + 128, 250, 76, 80, '#dbe6ee', 3); box(x + 24, 400, 90, 90, n ? '#ffd88a' : '#dbe6ee', 3); box(x + 140, 400, 60, 190, ['#2b4fa0', '#2c7a52', '#d92f3d'][i % 3], 3); if (p.taken) aiFace(x + 170, 450, .5); if (n) cut([x - 8, 214, x + 40, 120, x + 190, 120, x + 234, 214, x + 190, 190, x + 100, 204, x + 40, 188], '#fff', 0); }
    box(L, 585, R - L, 40, n ? '#eef3fa' : '#b9bcc4', 4); box(L, 624, R - L, 120, n ? '#cfd9ea' : '#53565f', 0);
    line([930, 600, 930, 180], 14, '#33323d'); cut([890, 190, 970, 190, 990, 110, 870, 110], p.taken ? '#1fc7ae' : '#ffd88a', 6); if (n) { c.globalAlpha = .16; cut([870, 190, 990, 190, 1200, 640, 660, 640], '#ffe6a3', 0); c.globalAlpha = 1; } if (p.taken) aiFace(930, 152, .75, { mouth: 0 });
    const car = act('car', { x: 640 }); if (car) at(car.x, 640, 0, 1, () => { cut([-170, -40, -166, -92, -100, -104, -56, -156, 66, -156, 116, -100, 170, -88, 174, -40], '#3d6fb5', 7); cut([-86, -104, -48, -144, 4, -144, 4, -104], '#cfe6f2', 0); cut([16, -104, 16, -144, 60, -144, 98, -104], '#cfe6f2', 0); for (const x of [-104, 108]) { oval(x, -36, 34, 34, '#241a2e', 4); oval(x, -36, 14, 14, '#c9c4bb', 0); } aiFace(4, -72, .72, { mouth: G.mouth.car }); at(150, -170, 6, 1, () => { box(-34, -26, 68, 46, '#fff', 3); txt('PASS', 0, -10, 24, '#2c7a52'); txt('(mostly)', 0, 8, 14); }); });
    if (p.crowd) for (let i = 0; i < 9; i++) { const lead = i === 3 ? 'man' : i === 5 ? 'woman' : null, x = 180 + i * 108 + (p.crowdX || 0); person({ x, y: 640 + (i % 2) * 34, s: .8 + (i % 2) * .08, hair: ['bald', 'big', 'flat', 'bald', 'bun', 'big'][i % 6], coat: ['#7a4fa0', '#2c7a52', '#c8743b', '#4a6fa5', '#8d6a3a'][i % 5], skin: ['#f2bd97', '#c98f66', '#8d5b3f', '#efc4a8'][i % 4], mood: -1, walk: p.crowdRun, armL: 150, armR: i % 3 ? 150 : 20, mouth: lead ? G.mouth[lead] || 0 : (Math.max(G.mouth.man || 0, G.mouth.woman || 0)) * hash(i + Math.floor(T * 6)), id: i }); if (i % 3 === 1) at(x, 420 + (i % 2) * 34 + osc(1, i) * 8, osc(.7, i) * 6, 1, () => { box(-4, 30, 8, 80, '#a8683c'); box(-66, -40, 132, 74, '#fff7e2', 5); txt(p.sign || 'JOBS', 0, -2, 38, '#d92f3d'); }); }
    if (p.bins) { const g = G.a.green; wheelie({ x: g ? g.x : 420, y: 650, col: '#3f8f4b', label: 'GREEN', tilt: g?.tilt || 0 }); wheelie({ x: 1080, y: 640, col: '#2f66b8', label: 'BLUE' }); wheelie({ x: 1210, y: 640, col: '#2f66b8', label: 'BLUE' }); } else if (p.taken) wheelie({ x: 1120, y: 636, col: '#3f8f4b', face: false, label: '' });
    if (n) snow(70); else for (let i = 0; i < 60; i++) { const x = L + hash(i) * 2080, y = (hash(i + 50) * 720 + T * 900) % 740; line([x, y, x - 5, y + 22], 2, '#c5cedb'); }
    if (p.suit) at((G.a.dave?.x || 300) - 95, 660, 0, .9, () => { box(-55, -78, 110, 78, '#9a5a34', 6); box(-18, -92, 36, 14, '#7c4426'); }); drawDave({ y: 656 }); drawPigeon();
  }
};
const TARGET = {
  printer: () => { box(-70, -40, 140, 74, '#c9c4bb', 5); box(-50, -74, 100, 36, '#fff'); box(-54, -4, 108, 10, '#3a3644', 0); txt('PC LOAD', 0, -58, 18); },
  cookies: () => { box(-86, -60, 172, 120, '#fff', 5); txt('We value your', 0, -34, 22); txt('privacy', 0, -12, 22); box(-66, 14, 132, 32, '#2b4fa0', 0); txt('ACCEPT ALL', 0, 31, 22, '#fff'); },
  reply: () => { box(-80, -52, 160, 104, '#ffe9c9', 5); line([-80, -52, 0, 14, 80, -52], 5, '#c8743b'); txt('REPLY ALL', 0, 34, 26, '#d92f3d'); },
  call: () => { oval(0, 0, 76, 60, '#4fd08b', 5); txt('GOT 2', 0, -16, 28); txt('MINS?', 0, 14, 28); },
  update: () => { box(-84, -52, 168, 104, '#2b4fa0', 5); txt('RESTARTING', 0, -18, 28, '#fff'); txt('IN 5... 4...', 0, 16, 28, '#fff'); }
};

let paper;
function drawFrame(ctx, w, h, camX, dpr = 1, shake = 0) {
  c = ctx; const s = Math.max(h / 720, w / (R - L)), top = 720 - h / s, vw = w / s, x = Math.max(L + vw / 2, Math.min(R - vw / 2, vw >= 1280 ? 640 : Math.max(vw / 2, Math.min(1280 - vw / 2, camX))));
  c.setTransform(dpr * s, 0, 0, dpr * s, 0, 0); c.save(); c.translate(vw / 2 - x + (hash(T * 9) - .5) * shake, (hash(T * 7) - .5) * shake - top); SCENES[G.scene](); c.restore();
  if (!paper) { const t = document.createElement('canvas'); t.width = t.height = 256; const k = t.getContext('2d'); for (let i = 0; i < 9000; i++) { k.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.10)'; k.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1); } for (let i = 0; i < 40; i++) { k.strokeStyle = 'rgba(60,40,30,.07)'; k.beginPath(); const a = Math.random() * 256, b = Math.random() * 256; k.moveTo(a, b); k.lineTo(a + Math.random() * 20 - 10, b + Math.random() * 20 - 10); k.stroke(); } paper = t; }
  c.fillStyle = c.createPattern(paper, 'repeat'); c.fillRect(0, 0, vw, 720);
  return { x, s, top };
}
