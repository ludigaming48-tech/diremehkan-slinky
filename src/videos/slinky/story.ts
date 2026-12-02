// Timeline of the Slinky short (serial "Yang Diremehkan, Ternyata…" #5): shots timed to audio/words.json
// (150 words, 60.73 s), camera grammar from the Kentang v3 template: continuous slow push-ins;
// symmetric ease-in-out glides ~23 f; big reframes are cuts; impacts are 7-frame kicks that flip
// sign every frame; no hand-held float.
// Year cards on screen: 1943 (shot 2) and 1945 (shot 8) — see research/05-slinky/STUDY.md.
// Places (v3 world coords, ground y = D0 = 6): the ship's deck is the chain bridge deck (z -30..30,
// towers at z +/-27); the shipyard office / James home / Gimbels counter is the town square around
// [0, D0, 44..56] (freestanding rack at [-2.0, D0, 52.8] = the shelf the spring falls from);
// the twist wide is the potato field east of town centred [180, D0, 70].
export const FPS = 30;
export const TOTAL = 1822; // ceil(60.725 * 30)
export const D0 = 6.0; // ground height (m)
export const HALF = 27;
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75];
export const FIELD: V3 = [180, D0, 70]; // potato field centre
export const GATE: V3 = [150, D0, 48]; // field gate + PHILADELPHIA sign
export const SQUARE: V3 = [0, D0, 44]; // town square
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (kept from the bridge template; potato uses no deck physics) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4);
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1;
export const SNAP = 55.94; // "sembilan puluh menit" — the 400 sell out; also the impact kick time
export const DROP0 = 19.6, DROP1 = 20.2; // the spring is knocked off the rack, then lands
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau);
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26);
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- shots (frames from words.json; see STUDY-KENTANG.md §4) ----------------
export type Light = "day" | "golden" | "night";
export type Crowd = "field" | "square" | "garden" | "nightfield" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 156, light: "golden", crowd: "field", tau: (t) => t }, // HOOK: golden deck, James + the spring
  { id: 2, a: 156, b: 495, light: "day", crowd: "square", tau: (t) => t, towns: true }, // 1943: naval engineer designs springs for the ship
  { id: 3, a: 495, b: 624, light: "day", crowd: "square", tau: (t) => t }, // JATUH: spring knocked off the rack
  { id: 4, a: 624, b: 928, light: "day", crowd: "square", tau: (t) => t }, // MELANGKAH: rack -> books -> table -> floor, stands upright
  { id: 5, a: 928, b: 1085, light: "golden", crowd: "square", tau: (t) => t }, // PULANG: James tells Betty, "maybe a toy"
  { id: 6, a: 1085, b: 1277, light: "day", crowd: "square", tau: (t) => t }, // SETAHUN: steel wires, spring walks down the stairs
  { id: 7, a: 1277, b: 1399, light: "day", crowd: "square", tau: (t) => t }, // NAMA: Betty names it from the dictionary — Slinky
  { id: 8, a: 1399, b: 1575, light: "day", crowd: "square", tau: (t) => t, towns: true }, // 1945: Gimbels demo, $1 a piece
  { id: 9, a: 1575, b: 1678, light: "golden", crowd: "square", tau: (t) => t, towns: true }, // HABIS: 400 gone in 90 minutes, empty shelf
  { id: 10, a: 1678, b: TOTAL, light: "golden", crowd: "field", tau: (t) => t }, // TWIST: 300 million sold
];
/** crossfades (frames) at place/time changes; a white 4-frame flash at the start of shot 2 (the 1780 card) */
export const XFADE: Record<number, number> = { 2: 8, 5: 8, 6: 8, 8: 8, 10: 8 };
export const FLASH_AT = 156;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** potato world is static: no deck bounce, no collapse, no snap */
export const bridgeState = (id: number, t: number): BridgeState => ({ bounce: 0, drop: 0, snap: 0, collapsed: false });

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const Fz = (id: number, f: number) => front(SHOTS[id - 1].tau(T(f)));
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to walls/houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// near-left anchorage where the bolt lives (kept for world.ts; inert in the potato world)
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
// shot 1 (hook, golden deck): wide down the plank deck, towers behind -> MS of James + the spring
const S1a = (f: number) => dolly([0, D0 + 2.6, -16], [0, D0 + 1.5, -2], pushK(f, 0, 0.0025), { fov: 44 });
const S1b = (f: number) => dolly([0.8, D0 + 1.8, -8], [0.3, D0 + 1.5, -2], pushK(f, 40, 0.002), { fov: 40 });
// shot 2 (1943, deck day): high crane down the deck -> deck level, James lifts the spring on "merancang" (f ~360)
const S2a = (f: number) => zoom([0, D0 + 9, -24], [0, D0 + 2, -2], 50, pushK(f, 156, 0.002));
const S2b = (f: number) => zoom([0, D0 + 5.5, -12], [0.3, D0 + 1.5, -3], 40, pushK(f, 262, 0.002));
const S2c = (f: number) => dolly([1.2, D0 + 2.2, -7], [0.5, D0 + 1.6, -2], pushK(f, 380, 0.002, 0.006, 30), { fov: 42 });
// shot 3 (the fall, square): CU of the spring on the cupboard shelf -> cut as it tips off on "tersenggol" (f ~570)
const S3a = (f: number) => dolly([-2.0, D0 + 2.2, 47.5], [-2.0, D0 + 1.6, 52.8], pushK(f, 495, 0.0025), { fov: 40 });
const S3b = (f: number) => dolly([-1.4, D0 + 2.2, 48.5], [-1.9, D0 + 1.3, 52.4], pushK(f, 570, 0.0025), { fov: 40 });
// shot 4 (the walk down, square): the camera tracks the spring shelf -> books -> table -> floor
const S4a = (f: number) => dolly([-2.0, D0 + 2.4, 45.5], [-2.3, D0 + 1.4, 52.6], pushK(f, 624, 0.002), { fov: 42 });
const S4b = (f: number) => dolly([-2.0, D0 + 1.8, 45.5], [-2.3, D0 + 0.9, 51.9], pushK(f, 760, 0.002), { fov: 40 });
const S4c = (f: number) => dolly([-2.0, D0 + 1.5, 45.5], [-2.3, D0 + 0.5, 51.2], pushK(f, 850, 0.0025), { fov: 38 });
// shot 5 (home, golden square): James + Betty MS, spring on the shelf between them
const S5a = (f: number) => dolly([-0.5, D0 + 2.4, 44.0], [-1.55, D0 + 1.6, 51.8], pushK(f, 928, 0.002, 0.006, 35), { fov: 44 });
// shot 6 (a year of wires, square): stairs wide -> cut to the spring walking down the stairs on "berjalan" (f ~1230)
const S6a = (f: number) => dolly([5.5, D0 + 3.0, 47.0], [3.2, D0 + 1.2, 52.0], pushK(f, 1085, 0.002), { fov: 44 });
const S6b = (f: number) => dolly([3.6, D0 + 3.2, 45.0], [2.9, D0 + 0.6, 52.0], pushK(f, 1230, 0.0025), { fov: 48 });
// shot 7 (the name, square): Betty CU with the dictionary, spring glinting beside her
const S7a = (f: number) => dolly([-0.8, D0 + 1.9, 46.5], [-1.5, D0 + 1.6, 50.5], pushK(f, 1277, 0.002, 0.006, 35), { fov: 36 });
// shot 8 (Gimbels 1945, square): wide of the square + GIMBELS sign + stalls -> James demos the spring at the counter
const S8a = (f: number) => dolly([2, D0 + 5.0, 44], [2, D0 + 1.5, 52], pushK(f, 1399, 0.002), { fov: 46 });
const S8b = (f: number) => dolly([-1.5, D0 + 2.6, 46.0], [-2.8, D0 + 1.5, 52.2], pushK(f, 1470, 0.002), { fov: 44 });
// shot 9 (sold out, golden square): crowd rush wide -> cut to the empty shelf on "habis" (f ~1620)
const S9a = (f: number) => dolly([0, D0 + 4.0, 44.5], [0, D0 + 1.5, 51], pushK(f, 1575, 0.002), { fov: 46 });
const S9b = (f: number) => dolly([-2.6, D0 + 1.9, 48.5], [-1.9, D0 + 1.6, 52.4], pushK(f, 1620, 0.0025), { fov: 38 });
// shot 10 (twist, golden field): high wide over field + town, James holds the spring high
const S10a = (f: number) => dolly([164, D0 + 12, 44], [182, D0 + 1, 72], pushK(f, 1678, 0.0016), { fov: 44 });

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, s: S1a },
    { f: 40, dur: 30, s: S1b },
  ],
  2: [
    { f: 156, s: S2a },
    { f: 262, dur: 18, s: S2b },
    { f: 380, dur: 20, s: S2c },
  ],
  3: [
    { f: 495, s: S3a },
    { f: 570, cut: true, s: S3b }, // cut on "tersenggol"
  ],
  4: [
    { f: 624, s: S4a },
    { f: 760, dur: 24, s: S4b },
    { f: 850, dur: 24, s: S4c },
  ],
  5: [{ f: 928, s: S5a }],
  6: [
    { f: 1085, s: S6a },
    { f: 1230, cut: true, s: S6b }, // cut on "berjalan"
  ],
  7: [{ f: 1277, s: S7a }],
  8: [
    { f: 1399, s: S8a },
    { f: 1470, dur: 24, s: S8b },
  ],
  9: [
    { f: 1575, s: S9a },
    { f: 1620, cut: true, s: S9b }, // cut on "habis"
  ],
  10: [{ f: 1678, s: S10a }],
};

// impact kicks: the image offset flips sign every frame, decays to 0 in 7 f; they start on the first frame
// at/after the event. Two kicks: the spring is knocked off the rack (19.6 s) and the 400 sell out (55.94 s).
const KICKS: [number, number][] = [[19.6, 1.2], [SNAP, 1.0]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyesAt = (x: number, z: number) => (f: number): V3 => [x, D0 + 1.6, z];
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: eyesAt(0.5, -2) }, // hook MS: James sharp, deck soft
  { f: 40, dur: 30, cInf: 14, focus: eyesAt(0.5, -2) },
  { f: 156, cInf: 0 }, // deck crane (establishing)
  { f: 380, dur: 20, cInf: 10, focus: eyesAt(0.5, -2) }, // James lifts the spring
  { f: 495, cInf: 12, focus: () => [-2.0, D0 + 1.6, 52.8] }, // spring on the shelf
  { f: 570, cInf: 12, focus: () => [-1.9, D0 + 1.3, 52.4] }, // spring tips off
  { f: 624, cInf: 10, focus: () => [-2.3, D0 + 1.4, 52.6] }, // descent: shelf
  { f: 760, dur: 24, cInf: 10, focus: () => [-2.3, D0 + 0.9, 51.9] }, // descent: books/table
  { f: 850, dur: 24, cInf: 12, focus: () => [-2.3, D0 + 0.5, 51.2] }, // descent: floor, stands upright
  { f: 928, cInf: 12, focus: () => [-1.55, D0 + 1.6, 51.8] }, // James + Betty
  { f: 1085, cInf: 0 }, // stairs wide
  { f: 1230, cInf: 12, focus: () => [2.9, D0 + 0.6, 52.0] }, // spring on the stairs
  { f: 1277, cInf: 14, focus: eyesAt(-1.5, 50.5) }, // Betty CU
  { f: 1399, cInf: 0 }, // Gimbels wide
  { f: 1470, dur: 24, cInf: 10, focus: eyesAt(-2.8, 52.2) }, // demo at the counter
  { f: 1575, cInf: 0 }, // rush wide
  { f: 1620, cInf: 12, focus: () => [-1.9, D0 + 1.6, 52.4] }, // empty shelf
  { f: 1678, cInf: 0 }, // twist wide
]
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
/** what the lens focuses on (DOF): the DOF table's focus point, else the camera look point */
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};

/** near framing objects: none in v1 (field/square framings are kept clear of the lens) */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
