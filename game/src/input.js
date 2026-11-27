// Keyboard + touch input. Keys are tracked as a held set; presses are edge-detected
// so a jump fires once per key-down, not once per frame.
const KEYMAP = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'duck',
  KeyS: 'duck',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  KeyP: 'pause',
  KeyM: 'mute',
  Enter: 'confirm',
};

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.touch = { left: false, right: false, duck: false };
    this.onPress = null;
    window.addEventListener('keydown', (e) => {
      const action = KEYMAP[e.code];
      if (!action) return;
      e.preventDefault();
      if (!this.held.has(action)) {
        this.pressed.add(action);
        if (this.onPress) this.onPress(action);
      }
      this.held.add(action);
    });
    window.addEventListener('keyup', (e) => {
      const action = KEYMAP[e.code];
      if (action) this.held.delete(action);
    });
    window.addEventListener('blur', () => {
      this.held.clear();
      this.touch.left = this.touch.right = this.touch.duck = false;
    });
    // Touch: left half = jump, right half = duck; swipes left/right move.
    let touchX = null;
    window.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      touchX = t.clientX;
      if (t.clientX < window.innerWidth / 2) this.pressed.add('jump');
      else this.pressed.add('duck');
      e.preventDefault();
    }, { passive: false });
    window.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (touchX === null) return;
      const dx = t.clientX - touchX;
      this.touch.left = dx < -24;
      this.touch.right = dx > 24;
      e.preventDefault();
    }, { passive: false });
    window.addEventListener('touchend', () => {
      touchX = null;
      this.touch.left = this.touch.right = false;
      this.held.delete('duck');
    });
  }

  is(action) {
    return this.held.has(action) || this.touch[action] === true;
  }

  wasPressed(action) {
    return this.pressed.has(action);
  }

  endFrame() {
    this.pressed.clear();
  }
}
