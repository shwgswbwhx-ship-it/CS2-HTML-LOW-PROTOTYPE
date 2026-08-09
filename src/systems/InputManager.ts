export interface InputState {
  moveForward: boolean;
  moveBackward: boolean;
  moveLeft: boolean;
  moveRight: boolean;
  jump: boolean;
  crouch: boolean;
  fire: boolean;
  secondaryFire: boolean;
  reload: boolean;
  inspect: boolean;
  buyMenu: boolean;
  scoreboard: boolean;
  weaponSlot1: boolean;
  weaponSlot2: boolean;
  weaponSlot3: boolean;
  weaponSlot4: boolean;
  touchMoveVector: { x: number; y: number };
  touchLookVector: { x: number; y: number };
}

export class InputManager {
  private static instance: InputManager;
  public isTouchDevice = false;

  public keys: Record<string, boolean> = {};
  public state: InputState = {
    moveForward: false,
    moveBackward: false,
    moveLeft: false,
    moveRight: false,
    jump: false,
    crouch: false,
    fire: false,
    secondaryFire: false,
    reload: false,
    inspect: false,
    buyMenu: false,
    scoreboard: false,
    weaponSlot1: false,
    weaponSlot2: false,
    weaponSlot3: false,
    weaponSlot4: false,
    touchMoveVector: { x: 0, y: 0 },
    touchLookVector: { x: 0, y: 0 },
  };

  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public isPointerLocked = false;

  private constructor() {
    this.detectTouch();
    this.setupKeyboardListeners();
    this.setupMouseListeners();
  }

  public static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  private detectTouch() {
    this.isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  public requestPointerLock(element: HTMLElement) {
    if (!this.isTouchDevice) {
      element.requestPointerLock().catch(() => {});
    }
  }

  public exitPointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
  }

  public triggerHaptic(duration = 20) {
    if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(duration);
      } catch (e) {
        // Ignored
      }
    }
  }

  private setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      this.updateState();
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
      this.updateState();
    });
  }

  private setupMouseListeners() {
    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = !!document.pointerLockElement;
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked) {
        this.mouseDeltaX += e.movementX;
        this.mouseDeltaY += e.movementY;
      }
    });

    window.addEventListener('mousedown', (e) => {
      if (this.isPointerLocked) {
        if (e.button === 0) this.state.fire = true;
        if (e.button === 2) this.state.secondaryFire = true;
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.state.fire = false;
      if (e.button === 2) this.state.secondaryFire = false;
    });
  }

  public consumeMouseDelta(): { x: number; y: number } {
    const delta = { x: this.mouseDeltaX, y: this.mouseDeltaY };
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    return delta;
  }

  private updateState() {
    this.state.moveForward = !!(this.keys['KeyW'] || this.keys['ArrowUp']);
    this.state.moveBackward = !!(this.keys['KeyS'] || this.keys['ArrowDown']);
    this.state.moveLeft = !!(this.keys['KeyA'] || this.keys['ArrowLeft']);
    this.state.moveRight = !!(this.keys['KeyD'] || this.keys['ArrowRight']);
    this.state.jump = !!(this.keys['Space']);
    this.state.crouch = !!(this.keys['ControlLeft'] || this.keys['KeyC']);
    this.state.reload = !!(this.keys['KeyR']);
    this.state.inspect = !!(this.keys['KeyF']);
    this.state.buyMenu = !!(this.keys['KeyB']);
    this.state.scoreboard = !!(this.keys['Tab']);
    this.state.weaponSlot1 = !!(this.keys['Digit1']);
    this.state.weaponSlot2 = !!(this.keys['Digit2']);
    this.state.weaponSlot3 = !!(this.keys['Digit3']);
    this.state.weaponSlot4 = !!(this.keys['Digit4']);
  }
}
