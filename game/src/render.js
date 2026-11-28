// Every pixel is drawn here with canvas paths: the turkey, the farmer, the
// farm and the kitchen, the HUD and the title / end screens. No images.

import { ESCAPE_DISTANCE, FARMER, FIELD, PALETTE, STAGES, TURKEY } from './config.js';
import { stageFor } from './world.js';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, stage, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  // Sun or moon.
  ctx.fillStyle = stage.name === 'The Kitchen' ? '#f5e6b8' : '#ffd94d';
  ellipse(ctx, 1080, 96, 44, 44);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.75)';
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 340 + time * 12) % (FIELD.width + 240)) - 120;
    const y = 60 + i * 42;
    ellipse(ctx, x, y, 52, 18);
    ellipse(ctx, x + 34, y + 6, 40, 15);
  }
}

function drawGround(ctx, stage, distance) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 6);
  // Scrolling tufts and stones sell the speed.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  for (let i = 0; i < 14; i += 1) {
    const x = FIELD.width - ((distance * 30 + i * 97) % (FIELD.width + 80));
    ctx.fillRect(x, FIELD.groundY + 24 + (i % 3) * 22, 26, 4);
  }
}

function drawFarmhouse(ctx, distance) {
  // A distant barn silhouette, parallaxed slower than the ground.
  const x = FIELD.width - ((distance * 8) % (FIELD.width + 500)) + 60;
  ctx.fillStyle = 'rgba(60, 30, 16, 0.55)';
  ctx.fillRect(x, FIELD.groundY - 150, 190, 150);
  ctx.beginPath();
  ctx.moveTo(x - 14, FIELD.groundY - 150);
  ctx.lineTo(x + 95, FIELD.groundY - 215);
  ctx.lineTo(x + 204, FIELD.groundY - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 130, 0.5)';
  ctx.fillRect(x + 78, FIELD.groundY - 96, 34, 52);
}

function drawTurkey(ctx, world, time) {
  const turkey = world.turkey;
  const bob = turkey.y >= FIELD.groundY - TURKEY.height ? Math.sin(time * 14) * 2 : 0;
  const x = turkey.x;
  const y = turkey.y + bob;
  const flashing = turkey.stun > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (flashing) ctx.globalAlpha = 0.45;
  if (turkey.ducking) ctx.translate(0, TURKEY.height - 34);

  // Fanned tail, four autumn feathers.
  const tailColors = PALETTE.turkeyTail;
  for (let i = 0; i < 4; i += 1) {
    const angle = -0.9 + i * 0.55;
    ctx.save();
    ctx.translate(x + 6, y + 26);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ellipse(ctx, -16, 0, 20, 8);
    ctx.restore();
  }
  // Body and wing.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, x + 26, y + 30, 30, 24);
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, x + 22, y + 32, 18, 13);
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, x + 52, y + 12, 13, 12);
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 10);
  ctx.lineTo(x + 74, y + 14);
  ctx.lineTo(x + 62, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, x + 56, y + 24, 4, 7);
  // Eye, always looking over its shoulder at the farmer.
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, x + 50, y + 8, 2.5, 2.5);
  // Running legs.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  const stride = Math.sin(time * 16) * 8;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 50);
  ctx.lineTo(x + 12 + stride, y + 58);
  ctx.moveTo(x + 34, y + 50);
  ctx.lineTo(x + 40 - stride, y + 58);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, world, time) {
  const farmer = world.farmer;
  const x = farmer.x;
  const y = FIELD.groundY - FARMER.height;
  const stride = Math.sin(time * 16 + 1) * 9;
  // Legs in overalls.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 62);
  ctx.lineTo(x + 18 + stride, y + 94);
  ctx.moveTo(x + 44, y + 62);
  ctx.lineTo(x + 52 - stride, y + 94);
  ctx.stroke();
  // Shirt and overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, x + 12, y + 30, 48, 36, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x + 18, y + 52, 36, 16);
  // Head, hat and moustache.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, x + 36, y + 16, 15, 14);
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.fillRect(x + 16, y + 2, 40, 7);
  ctx.fillRect(x + 24, y - 12, 24, 16);
  ctx.fillStyle = '#5b4636';
  ctx.fillRect(x + 30, y + 24, 13, 4);
  // Angry eye and a pitchfork held high.
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, x + 44, y + 12, 2.5, 2.5);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 58, y + 30);
  ctx.lineTo(x + 72, y - 18);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 2.5;
  for (const dx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.moveTo(x + 72 + dx, y - 18);
    ctx.lineTo(x + 72 + dx, y - 30);
    ctx.stroke();
  }
}

function drawObstacle(ctx, obstacle, time) {
  const { x, y, width, height, kind } = obstacle;
  if (kind === 'fence') {
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(x, y + 8, width, height - 8);
    ctx.fillRect(x - 8, y, width + 16, 10);
    ctx.fillRect(x - 8, y + 30, width + 16, 10);
  } else if (kind === 'hayBale') {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2, width / 2 - 8, height / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#e07840';
    ellipse(ctx, x + width / 2, y + height / 2, width / 2, height / 2);
    ctx.fillStyle = '#3f7a2e';
    ctx.fillRect(x + width / 2 - 3, y - 8, 6, 12);
    ctx.fillStyle = '#1c1c1c';
    ellipse(ctx, x + width / 2 - 10, y + height / 2 - 6, 3, 4);
    ellipse(ctx, x + width / 2 + 10, y + height / 2 - 6, 3, 4);
  } else if (kind === 'crate') {
    ctx.fillStyle = '#9a6b35';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + width, y + height);
    ctx.moveTo(x + width, y);
    ctx.lineTo(x, y + height);
    ctx.stroke();
  } else if (kind === 'oven') {
    ctx.fillStyle = PALETTE.ovenBody;
    roundRect(ctx, x, y, width, height, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenGlow;
    roundRect(ctx, x + 12, y + 18, width - 24, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(x + 12, y + 66, width - 24, 8);
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 15px ' + '"Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + width / 2, y + 46);
  } else if (kind === 'pot') {
    ctx.fillStyle = '#3d3d4a';
    roundRect(ctx, x, y + 10, width, height - 10, 10);
    ctx.fill();
    ctx.fillStyle = '#6ee7a0';
    ellipse(ctx, x + width / 2, y + 12, width / 2 - 6, 8);
  } else if (kind === 'knife') {
    // A carving knife swinging from a hook above.
    const swing = Math.sin(obstacle.swing) * 0.5;
    ctx.save();
    ctx.translate(x + width / 2, y - 6);
    ctx.rotate(swing);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.lineTo(4, 84);
    ctx.lineTo(0, 96);
    ctx.lineTo(-4, 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    roundRect(ctx, -8, -26, 16, 30, 5);
    ctx.fill();
    ctx.restore();
  }
}

function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(pickup.bob) * 4;
  const x = pickup.x;
  const y = pickup.y + bob;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = PALETTE.corn;
    ellipse(ctx, x, y, 11, 15);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    for (const dy of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(x - 9, y + dy);
      ctx.lineTo(x + 9, y + dy);
      ctx.stroke();
    }
    ctx.fillStyle = '#3f7a2e';
    ctx.fillRect(x - 2, y + 14, 4, 8);
  } else {
    ctx.fillStyle = PALETTE.feather;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 3) * 0.3);
    ellipse(ctx, 0, 0, 8, 16);
    ctx.fillStyle = '#fff3b0';
    ellipse(ctx, -2, -4, 3, 9);
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life * 1.6);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world, best) {
  const stage = stageFor(world.distance);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`Score ${Math.floor(world.score)}`, 32, 42);
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText(`Distance ${Math.floor(world.distance)} / ${ESCAPE_DISTANCE} m`, 32, 66);
  ctx.fillText(`Best ${best}`, 330, 42);
  ctx.fillText(stage.name, 330, 66);

  // Lives as hearts, top right.
  for (let i = 0; i < 3; i += 1) {
    const x = FIELD.width - 120 + i * 36;
    ctx.fillStyle = i < world.lives ? PALETTE.heart : PALETTE.heartEmpty;
    ctx.beginPath();
    ctx.moveTo(x, 44);
    ctx.bezierCurveTo(x - 12, 30, x - 26, 44, x, 58);
    ctx.bezierCurveTo(x + 26, 44, x + 12, 30, x, 44);
    ctx.fill();
  }
  // Farmer gap meter: how close dinner is.
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, FIELD.width - 320, 84, 300, 22, 8);
  ctx.fill();
  const closeness = 1 - world.farmer.gap / 420;
  ctx.fillStyle = closeness > 0.75 ? '#ff5a5a' : '#ffb347';
  roundRect(ctx, FIELD.width - 316, 88, 292 * closeness, 14, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMER', FIELD.width - 170, 100);

  // Distance progress bar along the bottom.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, FIELD.height - 14, FIELD.width, 14);
  ctx.fillStyle = '#6ee7a0';
  ctx.fillRect(0, FIELD.height - 14, (FIELD.width * world.distance) / ESCAPE_DISTANCE, 14);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('FREEDOM →', FIELD.width - 70, FIELD.height - 18);

  if (world.messageTimer > 0 && world.message) {
    ctx.fillStyle = PALETTE.panel;
    const width = ctx.measureText(world.message).width + 36;
    roundRect(ctx, (FIELD.width - width) / 2, 96, width, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(world.message, FIELD.width / 2, 124);
  }
}

function drawCenteredPanel(ctx, lines) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 290, 130, 700, 460, 18);
  ctx.fill();
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 130, 700, 460, 18);
  ctx.stroke();
  ctx.textAlign = 'center';
  let y = 196;
  for (const line of lines) {
    ctx.fillStyle = line.color || PALETTE.text;
    ctx.font = line.font;
    ctx.fillText(line.text, FIELD.width / 2, y);
    y += line.gap;
  }
}

export function renderTitle(ctx, world, best) {
  const stage = STAGES[0];
  drawSky(ctx, stage, world.time);
  drawGround(ctx, stage, 0);
  drawFarmhouse(ctx, 0);
  drawTurkey(ctx, { ...world, turkey: { ...world.turkey, x: 150, y: FIELD.groundY - TURKEY.height, stun: 0, ducking: false } }, world.time);
  drawCenteredPanel(ctx, [
    { text: 'TURKEY RUN', font: 'bold 64px "Trebuchet MS", sans-serif', color: '#ffd94d', gap: 76 },
    { text: 'The Great Thanksgiving Escape', font: 'italic 26px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 44 },
    { text: 'Outrun the farmer. Dodge the oven and the carving knife.', font: '22px "Trebuchet MS", sans-serif', gap: 36 },
    { text: 'Reach 3000 m and you are free — get caught and you are dinner.', font: '22px "Trebuchet MS", sans-serif', gap: 48 },
    { text: 'SPACE / CLICK jump (twice for a double jump) · ↓ duck', font: '18px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 30 },
    { text: '← → pace · P pause · M mute', font: '18px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 46 },
    { text: 'Press SPACE or click to start', font: 'bold 24px "Trebuchet MS", sans-serif', color: '#6ee7a0', gap: 40 },
    { text: best > 0 ? `Best score: ${best}` : 'First run? The farmer is hungry. Good luck.', font: '18px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 0 },
  ]);
}

export function renderEnd(ctx, world, best, escaped) {
  const stage = stageFor(Math.min(world.distance, ESCAPE_DISTANCE - 1));
  drawSky(ctx, stage, world.time);
  drawGround(ctx, stage, world.distance * 30);
  drawCenteredPanel(ctx, escaped
    ? [
        { text: 'ESCAPED!', font: 'bold 64px "Trebuchet MS", sans-serif', color: '#6ee7a0', gap: 76 },
        { text: 'The turkey made it past the kitchen and into the wild.', font: '24px "Trebuchet MS", sans-serif', gap: 40 },
        { text: 'No Thanksgiving dinner this year.', font: 'italic 22px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 52 },
        { text: `Score ${Math.floor(world.score)}  ·  Corn ${world.cornEaten}  ·  Dodged ${world.dodged}`, font: '22px "Trebuchet MS", sans-serif', gap: 44 },
        { text: `Best score: ${best}`, font: '20px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 52 },
        { text: 'Press R or click to run again', font: 'bold 24px "Trebuchet MS", sans-serif', color: '#6ee7a0', gap: 0 },
      ]
    : [
        { text: 'CAUGHT!', font: 'bold 64px "Trebuchet MS", sans-serif', color: '#ff5a5a', gap: 76 },
        { text: 'The farmer got his Thanksgiving dinner after all.', font: '24px "Trebuchet MS", sans-serif', gap: 40 },
        { text: `You ran ${Math.floor(world.distance)} m of ${ESCAPE_DISTANCE} m.`, font: '22px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 52 },
        { text: `Score ${Math.floor(world.score)}  ·  Corn ${world.cornEaten}  ·  Dodged ${world.dodged}`, font: '22px "Trebuchet MS", sans-serif', gap: 44 },
        { text: `Best score: ${best}`, font: '20px "Trebuchet MS", sans-serif', color: PALETTE.muted, gap: 52 },
        { text: 'Press R or click to try again', font: 'bold 24px "Trebuchet MS", sans-serif', color: '#6ee7a0', gap: 0 },
      ]);
}

export function renderWorld(ctx, world, best) {
  const stage = stageFor(world.distance);
  drawSky(ctx, stage, world.time);
  drawFarmhouse(ctx, world.distance);
  drawGround(ctx, stage, world.distance);
  for (const pickup of world.pickups) drawPickup(ctx, pickup, world.time);
  for (const obstacle of world.obstacles) drawObstacle(ctx, obstacle, world.time);
  drawFarmer(ctx, world, world.time);
  drawTurkey(ctx, world, world.time);
  drawParticles(ctx, world);
  drawHud(ctx, world, best);
}
