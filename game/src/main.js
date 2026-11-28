// Turkey Run: Great Thanksgiving Escape — boot, the fixed-step loop and the
// title / playing / paused / end state machine.

import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { createWorld, jumpTurkey, loadBest, saveBest, stepWorld } from './world.js';
import { renderEnd, renderTitle, renderWorld } from './render.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

let phase = 'title';
let world = createWorld(seed);
let best = loadBest();
let paused = false;
let muted = false;
let accumulator = 0;
let lastTime = 0;
let frameCount = 0;

const input = createInput(canvas);

function announce(text) {
  status.textContent = text;
}

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.floor(FIELD.width * scale);
  canvas.height = Math.floor(FIELD.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}

function fitContext() {
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function playSound(name) {
  if (sfx[name]) sfx[name]();
}

function drainEvents(events) {
  for (const event of events) {
    if (event.sound) playSound(event.sound);
    if (event.message) announce(event.message);
  }
}

function startRun() {
  world = createWorld((seed + frameCount) | 0);
  phase = 'playing';
  paused = false;
  announce('Run! Outrun the farmer and reach 3000 metres.');
  sfx.gobble();
}

function endRun(escaped) {
  phase = escaped ? 'escaped' : 'caught';
  best = saveBest(world.score);
  announce(escaped ? 'Escaped! The turkey is free.' : 'Caught! The farmer got his dinner.');
  if (escaped) sfx.escape();
  else sfx.caught();
}

input.on('jump', () => {
  unlockAudio();
  if (phase === 'title') {
    startRun();
    return;
  }
  if (phase === 'escaped' || phase === 'caught') {
    startRun();
    return;
  }
  if (paused) return;
  const result = jumpTurkey(world);
  if (result === 'jump') playSound('jump');
  if (result === 'double') playSound('doubleJump');
});

input.on('restart', () => {
  if (phase === 'escaped' || phase === 'caught') startRun();
});

input.on('confirm', () => {
  unlockAudio();
  if (phase === 'title' || phase === 'escaped' || phase === 'caught') startRun();
});

input.on('pause', () => {
  if (phase === 'playing') {
    paused = !paused;
    announce(paused ? 'Paused.' : 'Running.');
  }
});

input.on('mute', () => {
  muted = !muted;
  setMuted(muted);
  announce(muted ? 'Sound off.' : 'Sound on.');
});

function update(dt) {
  if (phase !== 'playing' || paused) return;
  const events = [];
  const result = stepWorld(world, input, dt, events);
  drainEvents(events);
  if (result === 'escaped') endRun(true);
  if (result === 'caught') endRun(false);
}

function render() {
  fitContext();
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  if (phase === 'title') renderTitle(ctx, world, best);
  else if (phase === 'escaped') renderEnd(ctx, world, best, true);
  else if (phase === 'caught') renderEnd(ctx, world, best, false);
  else {
    renderWorld(ctx, world, best);
    if (paused) {
      ctx.fillStyle = 'rgba(20, 10, 4, 0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fff7e6';
      ctx.font = 'bold 48px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED — press P to run on', FIELD.width / 2, FIELD.height / 2);
    }
  }
}

function frame(time) {
  requestAnimationFrame(frame);
  frameCount += 1;
  if (!lastTime) lastTime = time;
  let dt = (time - lastTime) / 1000;
  lastTime = time;
  if (dt > 0.25) dt = 0.25;
  accumulator += dt;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  input.endFrame();
  render();
}

// A screenshot scene renders one frozen frame and never starts the loop.
if (shot) {
  const staged = stageShot(shot, seed);
  world = staged.world;
  phase = staged.phase;
  resize();
  render();
} else {
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
