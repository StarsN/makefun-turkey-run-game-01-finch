// Turkey Run: Great Thanksgiving Escape — every tuning number in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to
// fit the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** Fixed simulation step, in seconds: 60 updates a second, any display rate. */
export const STEP = 1 / 60;

/** The whole escape: reach this distance (metres) and the turkey is free. */
export const ESCAPE_DISTANCE = 3000;

export const TURKEY = {
  x: 260,
  width: 64,
  height: 58,
  runSpeed: 300,
  minSpeed: 210,
  maxSpeed: 420,
  jumpVelocity: 840,
  doubleJumpVelocity: 700,
  gravity: 2100,
  duckHeight: 34,
};

export const FARMER = {
  width: 70,
  height: 96,
  /** How far behind the turkey the farmer starts, in pixels. */
  startGap: 190,
  /** The farmer runs a little slower than the turkey at full speed. */
  baseSpeed: 262,
  /** Extra closing speed while the turkey is stunned after a hit. */
  huntBoost: 130,
  /** Pixels of gap the farmer gains per second when the turkey dawdles. */
  creepPerSecond: 6,
};

export const LIVES = 3;

/** Seconds the turkey is stunned and flashing after hitting something. */
export const STUN_TIME = 1.1;

/** Gap (px) the farmer closes on every hit, on top of the stun creep. */
export const HIT_GAP_PENALTY = 55;

/** Gap (px) a golden feather buys back. */
export const FEATHER_GAP_BONUS = 45;

export const OBSTACLES = {
  fence: { width: 26, height: 74, score: 15 },
  hayBale: { width: 64, height: 62, score: 15 },
  pumpkin: { width: 52, height: 46, score: 10 },
  crate: { width: 66, height: 66, score: 15 },
  oven: { width: 96, height: 96, score: 25 },
  pot: { width: 70, height: 52, score: 10 },
  knife: { width: 30, height: 120, score: 30 },
};

export const PICKUPS = {
  corn: { size: 26, points: 10 },
  feather: { size: 30, points: 50 },
};

/** Stages of the escape, by distance in metres. */
export const STAGES = [
  { name: 'Farmyard', from: 0, to: 1000, sky: ['#f7b733', '#e07840'], ground: '#7a5230' },
  { name: 'The Barn', from: 1000, to: 2000, sky: ['#8a5a2b', '#5d3a1e'], ground: '#4a3220' },
  { name: 'The Kitchen', from: 2000, to: 3000, sky: ['#3d2b4f', '#241a33'], ground: '#2e2138' },
];

export const SPAWN = {
  /** Seconds between obstacle spawns at the start; shrinks as stages pass. */
  startInterval: 1.5,
  minInterval: 0.85,
  /** Seconds between corn pickups. */
  cornInterval: 1.6,
  /** A golden feather shows up about this often, in seconds. */
  featherInterval: 9,
};

export const PALETTE = {
  text: '#fff7e6',
  muted: '#e8cfa8',
  panel: 'rgba(40, 22, 8, 0.72)',
  heart: '#ff5a5a',
  heartEmpty: 'rgba(255,255,255,0.25)',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: ['#b5651d', '#d2691e', '#e8a33c', '#a0522d'],
  turkeyHead: '#f2e3c9',
  wattle: '#e5534b',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4a7a',
  farmerSkin: '#e8b98a',
  farmerHat: '#c9a227',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  ovenBody: '#5b5b66',
  ovenGlow: '#ff9a3c',
  corn: '#f2c94c',
  feather: '#ffd94d',
};

/** Local storage key for the best score (this browser only). */
export const BEST_KEY = 'turkey-run.best';

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
