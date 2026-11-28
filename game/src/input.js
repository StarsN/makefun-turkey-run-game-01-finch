// Keyboard and mouse input. The game reads this module's edge-triggered
// events (jump pressed this frame) and its held keys (duck, speed control).

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const listeners = {};

  function on(eventName, handler) {
    (listeners[eventName] ??= []).push(handler);
  }

  function emit(eventName, detail) {
    for (const handler of listeners[eventName] ?? []) handler(detail);
  }

  function keyName(event) {
    return event.code;
  }

  function handleKeyDown(event) {
    const code = keyName(event);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(code);
    pressed.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') emit('jump');
    if (code === 'KeyM') emit('mute');
    if (code === 'KeyP') emit('pause');
    if (code === 'KeyR') emit('restart');
    if (code === 'Enter') emit('confirm');
    emit('any');
  }

  function handleKeyUp(event) {
    held.delete(keyName(event));
  }

  function handlePointerDown(event) {
    emit('any');
    emit('jump', { x: event.clientX, y: event.clientY });
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('pointerdown', handlePointerDown);

  return {
    on,
    isDown(code) {
      return held.has(code);
    },
    /** True while the player holds the duck key. */
    get ducking() {
      return held.has('ArrowDown') || held.has('KeyS');
    },
    /** -1 / 0 / +1 from the left/right keys: nudges the turkey's speed. */
    get speedNudge() {
      const left = held.has('ArrowLeft') || held.has('KeyA') ? 1 : 0;
      const right = held.has('ArrowRight') || held.has('KeyD') ? 1 : 0;
      return right - left;
    },
    /** True if the key was pressed since the last consume. */
    consumePressed(code) {
      const hit = pressed.has(code);
      pressed.delete(code);
      return hit;
    },
    /** Clear per-frame edge state at the end of each update. */
    endFrame() {
      pressed.clear();
    },
  };
}
