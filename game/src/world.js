// The simulation: the turkey, the chasing farmer, obstacles, pickups and
// the three stages of the escape. Pure state + step functions; drawing lives
// in render.js.

import {
  BEST_KEY,
  ESCAPE_DISTANCE,
  FARMER,
  FEATHER_GAP_BONUS,
  FIELD,
  HIT_GAP_PENALTY,
  LIVES,
  OBSTACLES,
  PICKUPS,
  SPAWN,
  STAGES,
  STUN_TIME,
  TURKEY,
} from './config.js';
import { createRandom, pick, range } from './rng.js';

export function stageFor(distance) {
  return STAGES.find((stage) => distance >= stage.from && distance < stage.to) ?? STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  return STAGES.findIndex((stage) => distance >= stage.from && distance < stage.to);
}

/** Obstacle kinds each stage throws at the turkey (repeats weight the odds). */
const STAGE_OBSTACLES = [
  ['fence', 'hayBale', 'pumpkin'],
  ['fence', 'crate', 'pumpkin', 'knife'],
  ['oven', 'pot', 'crate', 'oven', 'pot', 'knife'],
];

export function createWorld(seed = 1) {
  const random = createRandom(seed);
  return {
    random,
    distance: 0,
    score: 0,
    lives: LIVES,
    time: 0,
    turkey: {
      x: TURKEY.x,
      y: FIELD.groundY - TURKEY.height,
      vy: 0,
      jumps: 0,
      ducking: false,
      stun: 0,
      speed: TURKEY.runSpeed,
    },
    farmer: { gap: FARMER.startGap, x: TURKEY.x - FARMER.startGap, speed: FARMER.baseSpeed },
    obstacles: [],
    pickups: [],
    particles: [],
    spawnTimer: 1.6,
    cornTimer: 0.8,
    featherTimer: SPAWN.featherInterval,
    knifeSwing: 0,
    dodged: 0,
    caught: 0,
    cornEaten: 0,
    message: '',
    messageTimer: 0,
  };
}

function spawnObstacle(world) {
  const stageIndex = Math.max(0, stageIndexFor(world.distance));
  const kind = pick(world.random, STAGE_OBSTACLES[stageIndex]);
  const spec = OBSTACLES[kind];
  const obstacle = {
    kind,
    x: FIELD.width + 40,
    y: FIELD.groundY - spec.height,
    width: spec.width,
    height: spec.height,
    scored: false,
    swing: world.random() * Math.PI * 2,
  };
  // Swinging knives hang from above instead of standing on the ground:
  // low enough to catch a standing turkey, high enough to duck under.
  if (kind === 'knife') obstacle.y = FIELD.groundY - spec.height - 62;
  world.obstacles.push(obstacle);
}

function spawnPickup(world, kind) {
  const spec = PICKUPS[kind];
  const y =
    kind === 'feather'
      ? FIELD.groundY - 170 - world.random() * 90
      : FIELD.groundY - 70 - world.random() * 130;
  world.pickups.push({ kind, x: FIELD.width + 40, y, size: spec.size, bob: world.random() * Math.PI * 2 });
}

function burst(world, x, y, color, count = 12) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      x,
      y,
      vx: range(world.random, -160, 160),
      vy: range(world.random, -260, 40),
      life: range(world.random, 0.4, 0.9),
      size: range(world.random, 3, 7),
      color,
    });
  }
}

function turkeyBox(world) {
  const turkey = world.turkey;
  const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
  // The box follows the turkey's real height: jumping lifts it clear of
  // obstacles, ducking shrinks it from the top so knives pass overhead.
  // It is a little narrower than the drawing, so near misses feel fair.
  return { x: turkey.x, y: turkey.y + (TURKEY.height - height), width: 52, height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function jumpTurkey(world) {
  const turkey = world.turkey;
  if (turkey.stun > 0) return false;
  if (turkey.jumps === 0 && turkey.y >= FIELD.groundY - TURKEY.height) {
    turkey.vy = -TURKEY.jumpVelocity;
    turkey.jumps = 1;
    return 'jump';
  }
  if (turkey.jumps === 1) {
    turkey.vy = -TURKEY.doubleJumpVelocity;
    turkey.jumps = 2;
    return 'double';
  }
  return false;
}

/**
 * Advance the world one fixed step. `events` collects sounds and banners
 * for main.js to play: { sound: 'jump'|'corn'|..., message: '...' }.
 * Returns 'playing', 'caught' or 'escaped'.
 */
export function stepWorld(world, input, dt, events) {
  const turkey = world.turkey;
  world.time += dt;
  world.knifeSwing += dt;

  // --- turkey speed: base pace, nudged by left/right, slowed while ducking.
  const target = TURKEY.runSpeed + input.speedNudge * 60 - (input.ducking ? 70 : 0);
  turkey.speed += (Math.max(TURKEY.minSpeed, Math.min(TURKEY.maxSpeed, target)) - turkey.speed) * dt * 4;
  turkey.ducking = input.ducking && turkey.y >= FIELD.groundY - TURKEY.height;

  // --- vertical motion.
  turkey.vy += TURKEY.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= FIELD.groundY - TURKEY.height) {
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0;
    turkey.jumps = 0;
  }

  // --- distance and score tick over with every metre run.
  const metres = (turkey.speed * dt) / 10;
  world.distance += metres;
  world.score += metres * 0.5;

  // --- the farmer: he runs at his own pace, closes in while the turkey
  // is stunned, and creeps up whenever the turkey dawdles.
  const farmer = world.farmer;
  const boost = turkey.stun > 0 ? FARMER.huntBoost : 0;
  // The farmer never outruns a turkey at full pace: he only gains while the
  // turkey is stunned, ducking or dawdling.
  const farmerSpeed = FARMER.baseSpeed + boost + world.distance / 120;
  farmer.gap -= (farmerSpeed - turkey.speed) * dt;
  farmer.gap -= FARMER.creepPerSecond * dt * 0.2;
  if (turkey.stun > 0) turkey.stun -= dt;
  farmer.gap = Math.max(0, Math.min(420, farmer.gap));
  farmer.x = turkey.x - farmer.gap;

  // Warn the player when the farmer gets close.
  if (farmer.gap < 70 && world.messageTimer <= 0) {
    world.message = 'He is right behind you — RUN!';
    world.messageTimer = 1.6;
    events.push({ sound: 'spotted' });
  }
  if (world.messageTimer > 0) world.messageTimer -= dt;

  // --- spawning: faster and denser as the stages pass.
  const stageProgress = Math.min(1, world.distance / ESCAPE_DISTANCE);
  const interval = Math.max(SPAWN.minInterval, SPAWN.startInterval - stageProgress * 0.55);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnObstacle(world);
    world.spawnTimer = interval * range(world.random, 0.8, 1.3);
  }
  world.cornTimer -= dt;
  if (world.cornTimer <= 0) {
    spawnPickup(world, 'corn');
    world.cornTimer = SPAWN.cornInterval * range(world.random, 0.7, 1.4);
  }
  world.featherTimer -= dt;
  if (world.featherTimer <= 0) {
    spawnPickup(world, 'feather');
    world.featherTimer = SPAWN.featherInterval * range(world.random, 0.8, 1.3);
  }

  // --- move everything left at the turkey's speed.
  const scroll = turkey.speed * dt;
  for (const obstacle of world.obstacles) {
    obstacle.x -= scroll;
    if (obstacle.kind === 'knife') obstacle.swing += dt * 3;
  }
  for (const pickup of world.pickups) {
    pickup.x -= scroll;
    pickup.bob += dt * 4;
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.width > -80);
  world.pickups = world.pickups.filter((p) => p.x > -60);

  // --- particles.
  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 500 * dt;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  // --- collisions.
  const box = turkeyBox(world);
  if (turkey.stun <= 0) {
    for (const obstacle of world.obstacles) {
      if (obstacle.scored) continue;
      // Forgiving hitbox: inset a few pixels so near misses feel fair.
      const obstacleBox = { x: obstacle.x + 8, y: obstacle.y + 6, width: obstacle.width - 16, height: obstacle.height - 6 };
      if (overlaps(box, obstacleBox)) {
        obstacle.scored = true;
        world.lives -= 1;
        world.caught += 1;
        turkey.stun = STUN_TIME;
        farmer.gap = Math.max(0, farmer.gap - HIT_GAP_PENALTY);
        // Mercy rule: shove the obstacles ahead a little further out so a
        // hit is never followed at once by another one.
        for (const other of world.obstacles) {
          if (other !== obstacle && other.x > turkey.x) other.x += 150;
        }
        burst(world, turkey.x + 20, turkey.y + 20, '#ffb347', 16);
        events.push({ sound: 'hit', message: world.lives > 0 ? 'Ouch! Keep running!' : '' });
        if (world.lives > 0) {
          world.message = 'Ouch! Keep running!';
          world.messageTimer = 1.2;
        }
        break;
      }
      if (!obstacle.scored && obstacle.x + obstacle.width < turkey.x - 8) {
        obstacle.scored = true;
        world.dodged += 1;
        world.score += OBSTACLES[obstacle.kind].score;
      }
    }
  }
  for (const pickup of world.pickups) {
    const pickupBox = { x: pickup.x - pickup.size / 2, y: pickup.y - pickup.size / 2, width: pickup.size, height: pickup.size };
    if (!pickup.taken && overlaps(box, pickupBox)) {
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        world.cornEaten += 1;
        world.score += PICKUPS.corn.points;
        events.push({ sound: 'corn' });
        burst(world, pickup.x, pickup.y, '#f2c94c', 8);
      } else {
        world.score += PICKUPS.feather.points;
        farmer.gap = Math.min(420, farmer.gap + FEATHER_GAP_BONUS);
        events.push({ sound: 'feather', message: 'Golden feather! The farmer falls back!' });
        world.message = 'Golden feather! The farmer falls back!';
        world.messageTimer = 1.4;
        burst(world, pickup.x, pickup.y, '#ffd94d', 14);
      }
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken);

  // --- win / lose.
  if (world.distance >= ESCAPE_DISTANCE) return 'escaped';
  if (world.lives <= 0 || farmer.gap <= 0) return 'caught';
  return 'playing';
}

/** Best score helpers (localStorage, this browser only). */
export function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(score) {
  try {
    const best = loadBest();
    if (score > best) localStorage.setItem(BEST_KEY, String(Math.floor(score)));
    return Math.max(best, Math.floor(score));
  } catch {
    return Math.floor(score);
  }
}
