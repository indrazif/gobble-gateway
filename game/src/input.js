// Keyboard and mouse (keys listed in the README). One-shot presses are queued as bit flags
// and taken once per frame, so no press is lost or counted twice.

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_HIDE = 16;
export const ACTION_DECOY = 32;

const JUMP = new Set(['Space', 'KeyW', 'ArrowUp']);
const DUCK = new Set(['KeyS', 'ArrowDown']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const HIDE = new Set(['KeyE', 'KeyH', 'ShiftLeft', 'ShiftRight']);
const DECOY = new Set(['KeyC', 'KeyQ']);

export function createInput(canvas, toStage) {
  let jumpHeld = false;
  let duckKey = false;
  let duckMouse = false;
  let actions = 0;
  /** The last click in stage coordinates, for on-screen buttons. */
  let click = null;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_JUMP | ACTION_CONFIRM;
      jumpHeld = true;
    } else if (DUCK.has(event.code)) duckKey = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (HIDE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_HIDE;
    } else if (DECOY.has(event.code)) {
      if (!event.repeat) actions |= ACTION_DECOY;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (JUMP.has(event.code)) jumpHeld = false;
    else if (DUCK.has(event.code)) duckKey = false;
  });
  window.addEventListener('blur', () => {
    jumpHeld = false;
    duckKey = false;
    duckMouse = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      duckMouse = true;
      return;
    }
    click = toStage(event.clientX, event.clientY);
    actions |= ACTION_JUMP | ACTION_CONFIRM;
    jumpHeld = true;
  });
  window.addEventListener('pointerup', (event) => {
    if (event.button === 2) duckMouse = false;
    else jumpHeld = false;
  });

  return {
    isJumpHeld: () => jumpHeld,
    isDucking: () => duckKey || duckMouse,
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last click position (stage pixels), taken once. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
  };
}
