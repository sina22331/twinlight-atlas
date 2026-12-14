// Pointer and keyboard, translated into the game's 1280x800 logical space.
// The canvas may be any size on screen; the atlas page inside it never is.

export const LOGICAL_W = 1280;
export const LOGICAL_H = 800;

export function attachInput(canvas, handlers) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((event.clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    handlers.onMove(p.x, p.y, event);
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.focus();
    const p = toLogical(event);
    handlers.onPointer(p.x, p.y, event);
  });
  canvas.addEventListener('pointerleave', () => handlers.onLeave());
  window.addEventListener('keydown', (event) => handlers.onKey(event.key, true, event));
  window.addEventListener('keyup', (event) => handlers.onKey(event.key, false, event));
}
