/* Rubber letters. A glyph is traced once from a canvas into points; every frame the
   points are bent, stretched and squashed, and the face, legs, wings and hat ride along.
   actor() returns a still drawing; wake(root) finds the actors in root and brings the
   ones on stage to life. Poses live in MOODS, one per role in a story. */
const { actor, wake, nudge } = (() => {
const TAU = Math.PI * 2, sin = Math.sin, mix = (a, b, k) => a + (b - a) * k, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const glyphs = {};
function trace(ch) {
  if (glyphs[ch]) return glyphs[ch];
  const S = 200, W = 420, c = document.createElement('canvas'); c.width = c.height = W;
  const x = c.getContext('2d', { willReadFrequently: true }); x.font = `700 ${S}px Mitr, Thonburi, sans-serif`; x.fillText(ch, 90, 270);
  const d = x.getImageData(0, 0, W, W).data, on = (i, j) => d[(j * W + i) * 4 + 3] > 127, next = new Map(), id = (a, b) => b * 1000 + a;
  const edge = (a, b, e, f) => { const k = id(a, b), l = next.get(k); l ? l.push([e, f]) : next.set(k, [[e, f]]); };
  let x0 = W, y0 = W, x1 = 0, y1 = 0;
  for (let j = 1; j < W - 1; j++) for (let i = 1; i < W - 1; i++) if (on(i, j)) {
    x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1);
    if (!on(i, j - 1)) edge(i, j, i + 1, j); if (!on(i + 1, j)) edge(i + 1, j, i + 1, j + 1); if (!on(i, j + 1)) edge(i + 1, j + 1, i, j + 1); if (!on(i - 1, j)) edge(i, j + 1, i, j);
  }
  const H = y1 - y0, loops = [];
  for (const k of [...next.keys()]) while (next.get(k)?.length) {
    let p = [k % 1000, Math.floor(k / 1000)], l = []; for (;;) { const n = next.get(id(...p)); if (!n?.length) break; l.push(p); p = n.pop(); }
    if (l.length < 40) continue;
    let r = l.filter((_, i) => i % 5 === 0); for (let s = 0; s < 2; s++) r = r.map((v, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length]; return [(a[0] + 2 * v[0] + b[0]) / 4, (a[1] + 2 * v[1] + b[1]) / 4]; });
    loops.push(r.map(([a, b]) => [(a - x0) / H, (b - y0) / H]));
  }
  return (glyphs[ch] = { loops, w: (x1 - x0) / H });
}
const N = (v) => +v.toFixed(1);
function smooth(p) { const n = p.length, m = (a, b) => `${N((a[0] + b[0]) / 2)} ${N((a[1] + b[1]) / 2)}`; let s = `M${m(p[n - 1], p[0])}`; for (let i = 0; i < n; i++) s += `Q${N(p[i][0])} ${N(p[i][1])} ${m(p[i], p[(i + 1) % n])}`; return s + 'Z'; }

const SHADE = { [INK]: '#3a322a', [PAPER]: '#e2d9c2', [RED]: '#b51812', [YOLK]: '#d3a500' };
const REST = { st: 1, lean: 0, droop: 0, bulge: 0, tilt: 0, air: 0, dx: 0, wag: 0, lid: 0, lx: 0.45, ly: 0.15, pup: 1, eye: 1, beak: 0.12, wing: 0, ax: 60, ay: 10, bl: 0, comb: 0, hat: 0, sweat: 0, flush: 0, wave: 0, reach: 1 };
let gid = 0;
/* one actor in pose P, feet on (0, 0) */
function body(c, o, P) {
  const { h, fill = INK, hat = 'none', legs = ORANGE, beak = ORANGE, leg = 0.3, eyeR = 25, brow = '', specs = false, tail = false, hold = '', extra = '' } = o;
  const r = RIG[c], g = trace(c), f = r.face, u = h / 185, ll = h * leg, air = Math.max(0, P.air) * u, st = P.st + Math.min(0, P.air) * 0.006, wd = 1 / Math.sqrt(lim(st, 0.4, 2)), turn = (P.tilt * f * Math.PI) / 180, cs = Math.cos(turn), sn = sin(turn), base = -ll - air;
  const at = (a, b) => {
    const up = 1 - b, side = f < 0 ? 1 - a / g.w : a / g.w; let X = (a - g.w / 2) * wd * (1 + P.bulge * 4 * up * b), Y = -up * st;
    X += f * (P.lean * up * up + P.wag * up * b * 4); Y += P.droop * up * up * side; X += f * P.droop * 0.35 * up * up; if (P.wave) { X += sin(b * 5 + P.wave) * 0.05 * b; Y += sin(a * 9 + P.wave) * 0.05 * b * b; }
    return [(g.w / 2) * h + (X * cs - Y * sn) * h + P.dx * u, base + (X * sn + Y * cs) * h];
  };
  const on = ([a, b]) => at(a * g.w, b), dir = ([a, b]) => { const p = at(a * g.w - 0.05, b), q = at(a * g.w + 0.05, b); return lim((Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, -50, 50); };
  const put = (p, k, s, flip = 1) => `transform="translate(${N(k[0])} ${N(k[1])}) rotate(${N(dir(p))}) scale(${(flip * u).toFixed(3)} ${u.toFixed(3)})"`;
  let s = '';
  if (leg) for (const [px, k] of [[0.24, 0], [0.76, 0.5]]) {
    const [hx, hy] = on([px, 0.95]), rest = (px * g.w - g.w / 2) * h + (g.w / 2) * h; let fx = rest + P.dx * u * 0.2, fy = -air;
    if (P.ph != null) { const q = (P.ph + k) * TAU; fx = rest - f * Math.cos(q) * (P.stride ?? 34) * u; fy -= Math.max(0, sin(q)) * (P.lift ?? 30) * u; } else if (P.tap && k) fy -= Math.max(0, sin(P.tap)) * 12 * u;
    const len = Math.max(8 * u, ll * 0.5), bend = lim(1.25 - Math.hypot(fx - hx, fy - hy) / Math.max(1, ll), 0.1, 0.9) * len;
    s += `<path d="M${N(hx)} ${N(hy)}Q${N((hx + fx) / 2 - f * bend)} ${N((hy + fy) / 2)} ${N(fx)} ${N(fy)}q${N(f * 10 * u)} ${N(-3 * u)} ${N(f * 24 * u)} 1" fill="none" stroke="${legs}" stroke-width="${N(12 * u)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const kc = P.comb;
  if (tail && r.tail) s += `<g ${put(r.tail, on(r.tail))}><path fill="${tail}" d="M-14 34C44 24 ${N(62 + kc * 0.4)} ${N(-22 + kc)} ${N(44 + kc)} ${N(-44 + kc)} 24-20 6-14-14-12Z"/></g>`;
  const crown = hat === 'none' ? '' : `<g ${put(r.top, on(r.top))}>${hat === 'comb' ? `<path fill="${RED}" d="M-44 14C${N(-68 + kc)}-30 ${N(-32 + kc)}-44-20-16 ${N(-18 + kc)} ${N(-58 - Math.abs(kc) * 0.3)} ${N(20 + kc)}-56 18-16 ${N(36 + kc)}-42 ${N(64 + kc)}-22 42 14Z"/>` : `<g transform="translate(${N(kc * 0.25)} ${N(-P.hat)}) rotate(${N(lim(kc * 0.5, -24, 24))})">${hats[hat]()}</g>`}</g>`;
  if (hat === 'comb') s += crown;
  const d = g.loops.map((l) => smooth(l.map((p) => at(p[0], p[1])))).join(''); let paint = fill;
  if (P.flush > 0.01) { const n = 'fl' + ++gid % 999; s += `<linearGradient id="${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="${N(P.flush * 100)}%" stop-color="${RED}"/><stop offset="${N(P.flush * 100 + 6)}%" stop-color="${fill}"/></linearGradient>`; paint = `url(#${n})`; }
  s += `<path d="${d}" fill="${paint}" fill-rule="evenodd"/>`;
  const shade = SHADE[fill] || fill, wp = [f < 0 ? 0.74 : 0.26, 0.52], wk = on(wp);
  if (hold) {
    const [sx, sy] = on([f < 0 ? 0.2 : 0.8, 0.6]), tx = sx + f * P.ax * u, ty = sy + P.ay * u;
    s += `<path d="M${N(sx)} ${N(sy)}Q${N((sx + tx) / 2)} ${N(Math.max(sy, ty) + 22 * u)} ${N(tx)} ${N(ty)}" fill="none" stroke="${shade}" stroke-width="${N(18 * u)}" stroke-linecap="round"/>`;
    if (hold === 'bill') s += `<g transform="translate(${N(tx)} ${N(ty - 6 * u)}) rotate(${N(f * 12 + P.ay * 0.2)}) scale(${u})"><rect x="-19" y="-32" width="40" height="54" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M-10-18H12M-10-6H12M-10 6H2" stroke="${RED}" stroke-width="5"/></g>`;
    if (hold === 'finger') s += `<path d="M${N(tx)} ${N(ty)}l${N(f * 17 * u)} ${N(-7 * u)}" stroke="${shade}" stroke-width="${N(9 * u)}" stroke-linecap="round"/>`;
  } else if (o.wing !== false) s += `<g ${put(wp, wk, u, P.fw ? f : -f)}><path transform="rotate(${N(-P.wing)}) scale(${N(P.reach)} 1)" d="M-20-6Q16-30 58-18 42-6 50 4 34 8 34 18 6 26-20-6Z" fill="${shade}"/></g>`;
  const bp = on(r.beak), op = lim(P.beak, 0, 1.3) * 24, ep = on(r.eye), R = eyeR * P.eye, pr = R * 0.42 * P.pup, white = fill === PAPER, lidFill = white ? '#d9d2be' : fill === INK ? '#6a5f52' : shade;
  s += `<g ${put(r.beak, bp, u, -f)}><path d="M4 5L-44 ${N(15 + op * 0.9)} 6 ${N(25 + op * 0.5)}Z" fill="${beak}" style="filter:brightness(.78)"/><path d="M7-19Q-32-14-62 ${N(7 - op * 0.35)}-28 15 7 16Z" fill="${beak}"/></g>`;
  const cut = lim(P.lid) * 2 * R - R, half = Math.sqrt(Math.max(0, R * R - cut * cut));
  s += `<g ${put(r.eye, ep)}><circle r="${N(R)}" fill="${PAPER}" ${white ? `stroke="${INK}" stroke-width="6"` : ''}/>${P.lid > 0.94 ? `<circle r="${N(R + 1.5)}" fill="${lidFill}"/><path d="M${N(-R * 0.7)} 2Q0 ${N(R * 0.6)} ${N(R * 0.7)} 2" fill="none" stroke="${white ? INK : fill === INK ? PAPER : INK}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="${N(f * lim(P.lx, -1, 1) * R * 0.5)}" cy="${N(lim(P.ly, -1, 1) * R * 0.5)}" r="${N(pr)}" fill="${INK}"/>${P.lid > 0.04 ? `<path d="M${N(-half)} ${N(cut)}A${N(R)} ${N(R)} 0 ${cut > 0 ? 1 : 0} 1 ${N(half)} ${N(cut)}Q0 ${N(cut + 5)} ${N(-half)} ${N(cut)}Z" fill="${lidFill}"/>` : ''}`}
    ${specs ? `<circle r="${N(R + 5)}" fill="none" stroke="${RED}" stroke-width="7"/><path d="M${-f * 30} 0H${-f * 62}" stroke="${RED}" stroke-width="7"/>` : ''}${brow || (P.bl > 7 && !(hat === 'comb' && Math.abs(r.top[0] - r.eye[0]) < 0.1)) ? `<path d="${brow === 'mad' ? `M${-f * 30} ${N(-42 - P.bl)}L${f * 30} ${N(-24 - P.bl * 0.3)}` : `M${-f * 17} ${N(-R - 1 - P.bl * 0.2)}Q${f * 2} ${N(-R - 10 - P.bl * 0.5)} ${f * 21} ${N(-R - 3 - P.bl * 0.6)}`}" fill="none" stroke="${fill === INK ? PAPER : INK}" stroke-width="${brow ? 10 : 7}" stroke-linecap="round"/>` : ''}</g>`;
  if (hat !== 'comb') s += crown;
  if (P.sweat > 0.05) for (const k of [0, 0.5]) { const q = (P.t * 1.4 + k) % 1; s += `<path d="M0-10C8 1 8 9 0 9S-8 1 0-10Z" fill="#8bd6f6" opacity="${N((1 - q) * lim(P.sweat * 2))}" transform="translate(${N(ep[0] - f * (44 + q * 46) * u)} ${N(ep[1] - (34 + sin(q * 3.1) * 26 - q * 20) * u)}) rotate(${-f * 40}) scale(${u})"/>`; }
  if (P.dust) for (let k = 0; k < 3; k++) { const q = (P.t * 1.9 + k / 3) % 1; s += `<circle cx="${N((g.w / 2) * h - f * (g.w * h * 0.5 + q * 70 * u))}" cy="${N(-q * 20 * u - 3)}" r="${N((4 + q * 11) * u)}" fill="${PAPER}" opacity="${N(0.55 - q * 0.55)}"/>`; }
  return s + (extra ? extra(ep, u) : '');
}

/* ---------- moods: [where the springs pull to, what wobbles on top] ---------- */
const run = (s, pace, more = {}) => { const ph = (s.t * pace + s.seed) % 1, a = ph * TAU; return [{ lean: 0.13 + s.d * 0.08, beak: 0.3, ...more }, { ph, st: Math.cos(a * 2) * -0.05, air: Math.abs(sin(a)) * 15, wag: sin(a) * 0.022, comb: 12 + sin(a * 2 - 0.9) * 12, hat: Math.max(0, sin(a * 2)) * 9, wing: sin(a * 2) * 22, dust: 1 }]; };
const breathe = (s, k = 1, w = 1.9) => ({ st: sin(s.t * w + s.seed * 9) * 0.014 * k, comb: sin(s.t * w + s.seed * 9 - 1) * 3 * k });
const shake = (s, k) => sin(s.t * 47 + s.seed * 5) * k;
const MOODS = {
  idle: (s) => [{ sweat: s.d > 0.6 ? s.d : 0 }, breathe(s)],
  sleepy: (s) => [{ lid: s.bad ? 0 : 0.25 + s.d * 0.75, droop: 0.05 + s.d * 0.3, st: 1 - s.d * 0.1, bulge: s.d * 0.05, lx: 0.3, ly: 0.5, wing: -20 }, { ...breathe(s, 2, 1.3), droop: Math.max(0, sin(s.t * 1.3)) * 0.05 }],
  asleep: (s) => [{ lid: 1, droop: 0.16, st: 0.95, wing: -25 }, { st: sin(s.t * 1.7 + s.seed * 9) * 0.045, bulge: sin(s.t * 1.7 + s.seed * 9) * 0.03, droop: sin(s.t * 1.7 + s.seed * 9) * 0.03, beak: 0.15 + sin(s.t * 1.7 + s.seed * 9) * 0.14 }],
  itchy: (s) => [{ ly: -0.9, lx: -0.2 }, { tilt: sin(s.t * 3) * 1.6, comb: sin(s.t * 9) * 5, st: sin(s.t * 6) * 0.008 }],
  flee: (s) => s.bad ? [{ tilt: 26, st: 0.86, beak: 1.1, pup: 0.5, wing: 95, droop: 0.1 }, { ph: s.t * 1.4 % 1, dx: shake(s, 4), comb: 20 }] : run(s, 2.1 + s.d, { lx: -0.7, ly: 0.05, eye: 1 + s.d * 0.25, pup: 1 - s.d * 0.35, bl: 6 + s.d * 12, sweat: s.d > 0.3 ? s.d : 0, beak: 0.25 + s.d * 0.6 }),
  chase: (s) => { const r = run(s, 2 + s.d * 0.7, { lean: 0.12 + s.d * 0.16, ax: 50 + s.d * 62, ay: -6 - s.d * 22, beak: 0.3 }); r[1].beak = Math.max(0, sin(s.t * 11)) * 0.5; r[1].ay = sin(s.t * 9) * 10; return r; },
  racer: (s) => run(s, 2.6, { lean: 0.17, lx: 0.9, sweat: s.star && s.r > s.p + 0.05 ? 0.8 : 0 }),
  snore: (s) => s.woke ? [{ st: 1.16, lid: 0, eye: 1.25, pup: 0.6, bl: 22, beak: 0.9 }, { dx: shake(s, 2) }] : [{ lid: 1, droop: 0.12 }, { st: sin(s.t * 1.8) * 0.05, bulge: 0.05 + sin(s.t * 1.8) * 0.06, beak: 0.25 + sin(s.t * 1.8) * 0.25, wag: sin(s.t * 1.8) * 0.01 }],
  tiptoe: (s) => s.bad || s.woke ? [{ st: 1.14, pup: 0.45, eye: 1.2, lean: -0.08, wing: 60, beak: 0.7 }, { dx: shake(s, 3) }] : [{ st: 0.9 + 0.06 * Math.abs(sin(s.walk * TAU)), lean: 0.08, lx: 0.95, ly: 0.2, wing: 35, sweat: s.d > 0.5 ? s.d : 0, bl: 8 }, { ph: s.walk % 1, stride: 30, lift: 52, air: Math.abs(sin(s.walk * TAU)) * 14, comb: sin(s.t * 2) * 3, tilt: sin(s.walk * TAU) * 4 }],
  cook: (s) => [{ wing: 25, sweat: s.d > 0.35 ? s.d : 0, bl: s.d * 16, eye: 1 + s.d * 0.15, lean: s.d * -0.08 }, { fw: 1, air: Math.abs(sin(s.t * 5)) * 6, tilt: sin(s.t * 5) * 2.5, wing: sin(s.t * 10) * 16, hat: Math.abs(sin(s.t * 5 - 0.5)) * 8, comb: sin(s.t * 5 - 0.9) * 14 }],
  beg: (s) => [{ lean: 0.08 + s.d * 0.12, tilt: 4 + s.d * 5, st: 0.95, wing: 35 + s.d * 25, bl: 6, eye: 1.12, beak: 0.2 }, { fw: 1, wag: sin(s.t * 3) * 0.02, wing: sin(s.t * 6) * 14, beak: Math.max(0, sin(s.t * 9)) * 0.35, st: sin(s.t * 3) * 0.02 }],
  refuse: (s) => [{ lean: -0.04 - s.d * 0.16, lx: s.d > 0.5 ? 0.8 : -0.4, bl: 5 + s.d * 10, wing: s.d * 45, sweat: s.d > 0.55 ? s.d : 0 }, breathe(s)],
  bath: (s) => [{ lid: s.d > 0.4 ? 0 : 0.45, bl: 6, eye: 1 + s.d * 0.2 }, { tilt: sin(s.t * 2.4) * (3 + s.d * 3), wag: sin(s.t * 2.4) * 0.02, beak: Math.max(0, sin(s.t * 6)) * 0.5, st: sin(s.t * 4.8) * 0.02 }],
  rage: (s) => [{ st: 1 + s.d * 0.16, bulge: s.d * 0.13, flush: s.d * 0.95, lean: s.d * 0.12, lid: lim(0.35 - s.d * 0.5), eye: 1 + s.d * 0.12, beak: 0.1 + s.d * 0.7, wing: s.d * 50 }, { dx: shake(s, s.d * s.d * 5), ...breathe(s, 1 + s.d * 2), beak: Math.max(0, sin(s.t * 10)) * s.d * 0.4 }],
  bold: (s) => [{ st: 1.05 - s.d * 0.17, lean: 0.05 - s.d * 0.14, bl: 4 + s.d * 12, sweat: s.d > 0.4 ? s.d : 0, pup: 1 - s.d * 0.3 }, { ...breathe(s), dx: shake(s, s.d > 0.6 ? 2 : 0) }],
  hot: (s) => [{ droop: s.d * 0.26, st: 1.02 - s.d * 0.18, bulge: s.d * 0.12, flush: s.d * 0.7, sweat: s.d > 0.25 ? s.d : 0, beak: 0.15 + s.d * 0.7, lid: s.d * 0.4 }, { st: sin(s.t * (3 + s.d * 9) + s.seed * 9) * (0.02 + s.d * 0.03), wag: sin(s.t * 4 + s.seed * 9) * s.d * 0.04 }],
  typing: (s) => [{ lean: 0.1, lx: 0.9, ly: 0.35, wing: -8, sweat: s.d > 0.35 ? s.d : 0, bl: s.d * 14, eye: 1 + s.d * 0.2 }, { fw: 1, wing: sin(s.t * 24) * 13, air: Math.abs(sin(s.t * 12)) * 2 * (1 + s.d), comb: sin(s.t * 12) * 5 }],
  clerk: (s) => [{ lid: lim(0.35 + s.d * 0.62), droop: 0.05 + s.d * 0.12, lx: 0.1 }, breathe(s, 2, 1.2)],
  wait: (s) => [{ lx: sin(s.t * 0.8) > 0.3 ? -0.8 : 0.7, ly: 0, bl: 3 + s.d * 10, lid: s.d * 0.3, tilt: sin(s.t * 0.5) * 3 }, { ...breathe(s), tap: s.t * 9 }],
  grumpy: (s) => [{ lid: 0.2, beak: 0.2 }, { ...breathe(s, 2), tap: s.t * 12, beak: Math.max(0, sin(s.t * 7) * sin(s.t * 0.9)) * 0.6 }],
  sell: (s) => [{ wing: s.d > 0.6 ? -20 : 42, droop: s.d * 0.14, bl: 8, st: 1.02 - s.d * 0.1, beak: 0.3 }, { air: Math.abs(sin(s.t * 4)) * 10 * (1 - s.d), wing: sin(s.t * 8) * 22 * (1 - s.d), beak: Math.max(0, sin(s.t * 11)) * 0.45, tilt: sin(s.t * 4) * 4 * (1 - s.d), comb: sin(s.t * 8 - 0.8) * 8 }],
  ghost: (s) => [{ eye: 1.05, lx: 0.9, tilt: 4 + s.d * 6, st: 1 + s.d * 0.08 }, { wave: s.t * 3 + 0.01, lean: sin(s.t * 1.5) * 0.05 }],
  scared: (s) => [{ st: 1.03 - s.d * 0.13, lean: -0.05 - s.d * 0.12, eye: 1.1 + s.d * 0.2, pup: 0.8 - s.d * 0.4, bl: 10 + s.d * 10, wing: 20 + s.d * 40, lx: 0.8, beak: 0.15 + s.d * 0.5, sweat: s.d }, { dx: shake(s, 0.6 + s.d * 3.4), comb: shake(s, 4) }],
  coach: (s) => [{ lean: 0.08, ax: 46, ay: -24, beak: 0.3 }, { beak: Math.max(0, sin(s.t * 9)) * 0.7, ay: sin(s.t * 9) * 12, air: Math.abs(sin(s.t * 4.5)) * 7, st: sin(s.t * 9) * 0.02, hat: Math.abs(sin(s.t * 4.5)) * 6 }],
  lift: (s) => [{ st: 0.72 + s.p * 0.36 - s.d * 0.06, bulge: 0.12 - s.p * 0.08, wing: 78, reach: 2.1, tilt: s.d * 6, eye: 1.05, pup: 0.75, bl: 9, sweat: 0.35 + s.d * 0.6, beak: 0.35 }, { dx: shake(s, 0.8 + s.d * 2.5), st: sin(s.t * 6) * 0.012 }],
  windy: (s) => [{ lean: -0.2 - s.d * 0.12, wing: 30 + s.d * 60, lid: 0.18, bl: 4, beak: 0.3 + s.d * 0.6 }, { comb: 22 + sin(s.t * 17) * 9, wag: sin(s.t * 13) * 0.02, wing: sin(s.t * 15) * 12, dx: shake(s, s.d * 3) }],
  flirt: (s) => [{ lean: 0.12, tilt: 3, lid: 0.3, wing: 30 }, { bl: 8 + sin(s.t * 6) * 8, beak: Math.max(0, sin(s.t * 8) * sin(s.t * 1.1)) * 0.5, wag: sin(s.t * 2) * 0.02, st: sin(s.t * 2) * 0.02 }],
  bored: (s) => [{ lid: 0.3 + s.d * 0.3, lean: -0.05 - s.d * 0.1, lx: sin(s.t * 0.7) > 0 ? -0.7 : 0.6, droop: s.d * 0.08 }, { ...breathe(s, 1.5), tap: s.t * 7 }],
  moon: (s) => { const q = (s.t * 0.42) % 1, a = Math.abs(sin(q * TAU)); return [{ bl: 6 + s.d * 10, wing: 30, lx: s.d > 0.4 ? 0.9 : 0.45, ly: s.d > 0.4 ? -0.7 : 0, sweat: s.d > 0.6 ? s.d : 0 }, { air: a * 26, st: a * 0.07 - 0.04, tilt: sin(q * TAU * 2) * 4, wing: a * 40, comb: sin(q * TAU * 2) * 10 }]; },
  driver: (s) => [{ lean: 0.1, ax: 56, ay: -26, beak: 0.3 }, { ay: sin(s.t * 8) * 18, beak: Math.max(0, sin(s.t * 10)) * 0.5, tilt: sin(s.t * 3) * 5 }],
  scold: (s) => s.cheer ? [{ st: 1.13, eye: 1.25, pup: 0.6, bl: 18, beak: 1, ax: 30, ay: 20 }, {}] : [{ lean: 0.08 + s.d * 0.1, ax: 58, ay: -30, st: 1 + s.d * 0.06 }, { beak: Math.max(0, sin(s.t * 13)) * 0.8, ay: sin(s.t * 6.5) * 16, tilt: sin(s.t * 6.5) * 3, st: sin(s.t * 13) * 0.02 }],
  cheeky: (s) => [{ lean: 0.08 - s.d * 0.14, bl: 6 + s.d * 8, wing: 20, lid: 0.12, sweat: s.d > 0.6 ? s.d : 0 }, { ...breathe(s), tilt: sin(s.t * 2.6) * 3 }],
  pecker: (s) => { const q = (s.t % 2.8) / 2.8, hit = Math.max(0, 1 - Math.abs(q - 0.63) / 0.055, 1 - Math.abs(q - 0.77) / 0.055), near = q > 0.5 && q < 0.86; return [{ lx: near ? 0.8 : s.mx ?? 0.5, ly: near ? 0.8 : s.my ?? 0.1, wing: near ? 28 : 0, st: near ? 1.05 : 1 }, { ...breathe(s), tilt: hit * 13, droop: hit * 0.13, beak: hit * 0.35, comb: hit * 18 }]; },
  hop: (s) => [{ bl: 6, beak: 0.3 }, { air: Math.abs(sin(s.t * 6.3 + s.seed * 9)) * 22, st: Math.cos(s.t * 12.6 + s.seed * 18) * -0.09, wing: sin(s.t * 12.6) * 30 }],
};
/* typing feedback on the star, whatever the scene */
function react(s, T, O) {
  if (!s.star || T.tilt > 20) return;
  if (s.bad) Object.assign(T, { beak: 1, pup: 0.5, lid: 0, eye: 1.18, wing: 85, reach: 1.6, bl: Math.max(16, T.bl || 0) });
  if (s.cheer) Object.assign(T, { wing: 80, reach: 1.6, beak: 0.7, lid: 0 });
  if (s.hot && O.ph == null && !O.air) { O.air = Math.abs(sin(s.t * 6.5)) * 11 * s.hot; O.tilt = (O.tilt || 0) + sin(s.t * 6.5) * 4 * s.hot; O.comb = (O.comb || 0) + sin(s.t * 13 - 0.8) * 8 * s.hot; O.wing = (O.wing || 0) + Math.abs(sin(s.t * 6.5)) * 34 * s.hot; }
}

/* ---------- drawing and the loop ---------- */
const cast = new Map(); let castId = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)');
function pose(o, s, live, dt) {
  const [T, O] = (MOODS[o.mood] || MOODS.idle)(s); react(s, T, O);
  if (live && s.star && o.mood !== 'asleep' && (s.t + s.seed * 3.7) % 3.7 < 0.13 && !s.bad) T.blink = 1;
  const P = { ...REST, ...T }; let vl = 0;
  if (live) for (const k in REST) {
    const q = (live[k] ??= { x: P[k], v: 0 }), soft = k === 'lid' || k === 'flush' ? [260, 30] : k === 'air' ? [210, 13] : [230, 15];
    for (let n = 0; n < 2; n++) { q.v += ((P[k] - q.x) * soft[0] - q.v * soft[1]) * (dt / 2); q.x += q.v * (dt / 2); } P[k] = q.x;
  }
  if (live) vl = -(live.lean.v * 14 + live.tilt.v * 0.09) + live.air.v * 0.02;
  for (const k in O) P[k] = k in REST ? P[k] + O[k] : O[k];
  if (T.blink) P.lid = 1; P.comb = lim(P.comb + vl, -34, 34); P.hat = Math.max(0, P.hat); P.st = lim(P.st, 0.5, 1.5); P.eye = lim(P.eye, 0.5, 1.5); P.pup = lim(P.pup, 0.25, 1.4); P.beak = Math.max(0, P.beak); P.flush = lim(P.flush); P.t = s.t; return P;
}
const still = (o, st = {}) => ({ t: 0.33 + o.seed, d: 0.15, p: 0.35, r: 0.5, walk: 0.18, seed: o.seed, star: o.star, ...st });
/* a letter with legs; feet stand on (x, y) */
function actor(c, o) {
  const id = ++castId, a = { ...o, c, seed: ((id * 0.37) % 1), star: /star/.test(o.cls || '') }; cast.set(id, a);
  return `<g transform="translate(${o.x} ${o.y})"><g class="bird ${o.cls || ''}" data-a="${id}">${body(c, a, pose(a, still(a, SHOT || {})))}</g></g>`;
}
const stateOf = (el) => { const v = (k, z) => { const x = parseFloat(el?.style.getPropertyValue(k)); return Number.isFinite(x) ? x : z; }, has = (c) => !!el?.classList.contains(c); return { d: v('--d', 0), p: v('--p', 0.35), r: v('--r', 0.5), bad: has('bad'), cheer: has('cheer'), peck: has('peck'), woke: has('woke') }; };
let troupe = [], looping = 0, past = 0;
/* draw every actor under root for its stage; the ones on the big stage, in the hero and on cards start to move */
function wake(root = document) {
  troupe = troupe.filter((b) => b.el.isConnected); const seen = new Set(troupe.map((b) => b.el));
  root.querySelectorAll('.bird[data-a]').forEach((el) => {
    if (seen.has(el)) return; const a = cast.get(+el.dataset.a), stage = el.closest('.stage'); if (!a) return;
    const b = { el, a, stage, k: {}, t: a.seed * 3, walk: 0 }; if (stage) el.innerHTML = body(a.c, a, pose(a, still(a, { ...stateOf(stage), walk: 0.18 })));
    b.thumb = !!el.closest('.ep,.special,.news'); troupe.push(b);
  });
  const used = new Set([...document.querySelectorAll('.bird[data-a]')].map((e) => +e.dataset.a)); for (const id of cast.keys()) if (!used.has(id)) cast.delete(id);
  if (!looping) { looping = 1; requestAnimationFrame(play); }
}
let mouse = null; addEventListener('pointermove', (e) => { mouse = [e.clientX, e.clientY]; }, { passive: true });
function play(now) {
  requestAnimationFrame(play); if (calm.matches && now - past < 300) return; const dt = Math.min(0.034, (now - past) / 1000); past = now; const states = new Map();
  for (const b of troupe) {
    if (!b.el.isConnected || (b.thumb && !b.stage?.classList.contains('on'))) continue;
    let st = states.get(b.stage); if (!st) states.set(b.stage, (st = b.stage ? stateOf(b.stage) : { d: 0, p: 0, r: 0 }));
    b.sp = b.sp == null ? st.p : mix(b.sp, st.p, 1 - Math.exp(-dt * 7)); const s = { ...st, seed: b.a.seed, star: b.a.star, hot: b.stage?.id === 'stage' ? hotness() : 0, walk: b.sp * 11 + 0.18 };
    if (calm.matches) { b.el.innerHTML = body(b.a.c, b.a, pose(b.a, still(b.a, s))); continue; }
    b.t += dt; s.t = b.a.mood === 'pecker' ? now / 1000 : b.t;
    if (b.a.mood === 'pecker' && mouse) { const r = b.el.getBoundingClientRect(); s.mx = lim((r.left + r.width * 0.3 - mouse[0]) / 400, -1, 1); s.my = lim((mouse[1] - r.top - r.height * 0.2) / 300, -1, 1); }
    if (b.k.st && b.a.star) { if (s.bad && !b.was?.bad) { b.k.st.v += 2.2; b.k.tilt.v -= 160; } if (s.cheer && !b.was?.cheer) { b.k.air.v += 620; b.k.st.v += 1.6; } }
    b.was = st; b.el.innerHTML = body(b.a.c, b.a, pose(b.a, s, b.k, dt || 0.016));
  }
}
const hotness = () => (typeof G !== 'undefined' && G?.streak >= 12 && !G.over ? lim((G.streak - 6) / 40, 0.15, 1) : 0);
/* each right key is a small nod, each finished word a small jump */
function nudge(big) { for (const b of troupe) if (b.a.star && b.k.st && b.stage?.id === 'stage') { if (big) { b.k.air.v += 260; b.k.st.v += 0.8; } else { b.k.st.v -= 0.75; b.k.tilt.v += 34; } } }
/* poke anyone on stage */
addEventListener('pointerdown', (e) => { const el = e.target.closest?.('.bird'), b = el && !el.closest('button') && troupe.find((x) => x.el === el); if (!b?.k.st) return; b.k.st.v -= 6; b.k.wag.v += 0.6; b.k.air.v += 180; b.k.beak.v += 14; b.k.eye.v += 4; if (typeof snd !== 'undefined') snd.cluck(); });
/* episode cards come alive under the pointer or the keyboard focus */
const perk = (e, on) => { const c = e.target.closest?.('.ep,.special,.news'); if (c && !(e.relatedTarget && c.contains(e.relatedTarget))) c.querySelector('.stage')?.classList.toggle('on', on); };
addEventListener('pointerover', (e) => perk(e, true)); addEventListener('pointerout', (e) => perk(e, false)); addEventListener('focusin', (e) => perk(e, true)); addEventListener('focusout', (e) => perk(e, false));
return { actor, wake, nudge };
})();
