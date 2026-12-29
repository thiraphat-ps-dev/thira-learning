/* The letter cast, shared with pim-pid: colours, where each face goes, and the hats.
   rubber.js is a plain copy of the one in pim-pid; copy it again after changes there. */
const INK = '#17130f', PAPER = '#fffdf4', RED = '#e5261f', YOLK = '#f4c60b', ORANGE = '#f07c12';
let SHOT = null;
/* where the face goes, as a fraction of the ink box: eye, beak edge, crown; face: -1 looks left */
const RIG = {
  'ก': { eye: [0.29, 0.15], beak: [0.02, 0.27], top: [0.54, 0.05], tail: [0.93, 0.32], face: -1 },
  h: { eye: [0.2, 0.13], beak: [0.02, 0.17], top: [0.21, 0.01], tail: [0.94, 0.5], face: -1 },
  'ห': { eye: [0.21, 0.17], beak: [0.02, 0.22], top: [0.21, 0.01], face: -1 },
  g: { eye: [0.33, 0.2], beak: [0.02, 0.25], top: [0.45, 0.02], face: -1 },
  'ย': { eye: [0.22, 0.16], beak: [0.03, 0.24], top: [0.24, 0.02], face: -1 },
  'ซ': { eye: [0.24, 0.24], beak: [0.03, 0.32], top: [0.3, 0.02], face: -1 },
  n: { eye: [0.25, 0.2], beak: [0.02, 0.28], top: [0.4, 0.03], face: -1 },
  'ป': { eye: [0.79, 0.12], beak: [0.98, 0.17], top: [0.79, 0.01], face: 1 },
  d: { eye: [0.79, 0.12], beak: [0.98, 0.17], top: [0.79, 0.01], face: 1 },
  'บ': { eye: [0.79, 0.16], beak: [0.98, 0.25], top: [0.79, 0.01], face: 1 },
  B: { eye: [0.62, 0.2], beak: [0.9, 0.27], top: [0.48, 0.01], face: 1 },
  'ต': { eye: [0.27, 0.2], beak: [0.04, 0.3], top: [0.5, 0.06], tail: [0.95, 0.35], face: -1 },
  r: { eye: [0.24, 0.17], beak: [0.02, 0.27], top: [0.3, 0.02], tail: [0.9, 0.3], face: -1 },
  'พ': { eye: [0.84, 0.17], beak: [0.98, 0.24], top: [0.85, 0.01], face: 1 },
  s: { eye: [0.62, 0.17], beak: [0.93, 0.2], top: [0.55, 0.01], face: 1 },
  'น': { eye: [0.78, 0.17], beak: [0.98, 0.24], top: [0.78, 0.01], face: 1 },
  t: { eye: [0.5, 0.14], beak: [0.72, 0.18], top: [0.42, 0.01], face: 1 },
  'จ': { eye: [0.42, 0.22], beak: [0.06, 0.3], top: [0.5, 0], face: -1 },
  c: { eye: [0.42, 0.22], beak: [0.06, 0.32], top: [0.5, 0], face: -1 },
};
const hats = {
  bowler: () => `<path fill="${INK}" d="M-48 4Q0 13 48 2L44-9H33Q28-34 34-54 0-62-33-53-27-30-32-8L-45-6Z"/><path fill="${RED}" d="M-30-21Q0-15 31-22L32-10Q0-3-32-9Z"/>`,
  chef: () => `<path fill="${PAPER}" d="M-36 8V-22C-66-34-54-74-26-66-20-92 22-92 28-66 56-74 66-34 38-22V8Z"/><path d="M-36-8H38" stroke="${RED}" stroke-width="7"/>`,
  cap: () => `<path fill="${RED}" d="M-62 16C-70-60 70-66 62 16Z"/><g fill="${PAPER}"><circle cx="-26" cy="-12" r="7"/><circle cx="4" cy="-28" r="7"/><circle cx="30" cy="-8" r="7"/></g><path d="M-68 16H68" stroke="${PAPER}" stroke-width="13" stroke-linecap="round"/>`,
  bun: () => `<circle cy="-14" r="24" fill="${PAPER}"/><path d="M-36-34L36 2" stroke="${RED}" stroke-width="7" stroke-linecap="round"/>`,
  none: () => '',
};
