// Deterministic screenshot scenes: ?shot=start|play|end&seed=N renders one
// fixed moment of the game so the submitted screenshots are repeatable.
// The scenes are built from the same world the game plays in — nothing here
// draws anything the real game cannot show.

import { FIELD, OBSTACLES } from './config.js';
import { createWorld, stepWorld } from './world.js';

/**
 * Build a world staged for a screenshot. Returns { world, phase } where
 * phase is 'title', 'playing' or 'caught'.
 */
export function stageShot(shot, seed) {
  const world = createWorld(seed);
  if (shot === 'start') {
    return { world, phase: 'title' };
  }
  if (shot === 'end') {
    // A caught run that got somewhere first, for the end screen.
    world.distance = 840;
    world.score = 860;
    world.cornEaten = 9;
    world.dodged = 14;
    world.lives = 0;
    world.turkey.x = 260;
    return { world, phase: 'caught' };
  }
  // 'play': simulate a lively mid-run — obstacles ahead, corn in the air,
  // the farmer closing in — then freeze it for the camera.
  const events = [];
  const input = { ducking: false, speedNudge: 0 };
  world.distance = 1250;
  world.farmer.gap = 120;
  world.obstacles.push(
    { kind: 'fence', x: 760, y: FIELD.groundY - OBSTACLES.fence.height, width: 26, height: 74, scored: false, swing: 0 },
    { kind: 'knife', x: 1010, y: FIELD.groundY - OBSTACLES.knife.height - 62, width: 30, height: 120, scored: false, swing: 0.6 },
    { kind: 'hayBale', x: 1180, y: FIELD.groundY - OBSTACLES.hayBale.height, width: 78, height: 62, scored: false, swing: 0 },
  );
  world.pickups.push(
    { kind: 'corn', x: 620, y: FIELD.groundY - 150, size: 26, bob: 0.4 },
    { kind: 'corn', x: 700, y: FIELD.groundY - 190, size: 26, bob: 1.2 },
    { kind: 'feather', x: 900, y: FIELD.groundY - 220, size: 30, bob: 0 },
  );
  world.score = 1240;
  world.cornEaten = 7;
  world.dodged = 11;
  world.message = 'He is right behind you — RUN!';
  world.messageTimer = 1.6;
  // A few steps so particles and the knife swing settle into a natural pose.
  for (let i = 0; i < 10; i += 1) stepWorld(world, input, 1 / 60, events);
  world.turkey.y = FIELD.groundY - 58;
  world.turkey.vy = 0;
  world.turkey.jumps = 0;
  return { world, phase: 'playing' };
}
