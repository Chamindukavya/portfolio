import Phaser from 'phaser';
import { PLAYER_SPEED } from '@/src/game/config/worldConfig';
import { soundManager } from '@/src/game/systems/SoundManager';

export type FacingDir = 'down' | 'up' | 'left' | 'right';

export class Player {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys | null = null;
  private wasd: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  } | null = null;
  private pressedKeys = new Set<string>();
  private facing: FacingDir = 'down';
  private touchVector = { dx: 0, dy: 0 };
  private inputLocked = false;
  private lastFootstepDust = 0;

  private handleWindowKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD'
    ) {
      if (!this.inputLocked) {
        e.preventDefault();
      }
      this.pressedKeys.add(code);
    }
  };

  private handleWindowKeyUp = (e: KeyboardEvent) => {
    this.pressedKeys.delete(e.code);
  };

  private handleWindowBlur = () => {
    this.pressedKeys.clear();
  };

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.registerAnimations();

    this.sprite = scene.physics.add.sprite(x, y, 'player-down-0');
    this.sprite.setDepth(20);
    this.sprite.setCollideWorldBounds(true);

    const body = this.sprite.body as Phaser.Physics.Arcade.Body;
    body.setSize(20, 14);
    body.setOffset(14, 30);

    if (scene.input.keyboard) {
      this.cursors = scene.input.keyboard.createCursorKeys();
      this.wasd = {
        up: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, false),
        down: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, false),
        left: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, false),
        right: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, false),
      };
    }

    window.addEventListener('keydown', this.handleWindowKeyDown);
    window.addEventListener('keyup', this.handleWindowKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);

    this.sprite.play('idle-down');
  }

  private registerAnimations() {
    const dirs: FacingDir[] = ['down', 'up', 'left', 'right'];
    for (const dir of dirs) {
      if (!this.scene.anims.exists(`idle-${dir}`)) {
        this.scene.anims.create({
          key: `idle-${dir}`,
          frames: [{ key: `player-${dir}-0` }],
          frameRate: 1,
          repeat: -1,
        });
      }
      if (!this.scene.anims.exists(`walk-${dir}`)) {
        this.scene.anims.create({
          key: `walk-${dir}`,
          frames: [
            { key: `player-${dir}-1` },
            { key: `player-${dir}-0` },
            { key: `player-${dir}-2` },
            { key: `player-${dir}-0` },
          ],
          frameRate: 9,
          repeat: -1,
        });
      }
    }
  }

  setInputLocked(locked: boolean) {
    this.inputLocked = locked;
    if (locked) {
      this.pressedKeys.clear();
      this.sprite.setVelocity(0, 0);
      this.sprite.play(`idle-${this.facing}`, true);
    }
  }

  setTouchVector(dx: number, dy: number) {
    this.touchVector.dx = dx;
    this.touchVector.dy = dy;
  }

  teleportTo(x: number, y: number) {
    this.sprite.setPosition(x, y);
    this.sprite.setVelocity(0, 0);
    this.facing = 'down';
    this.sprite.play('idle-down', true);
    this.playInteractPulse();
  }

  playInteractPulse() {
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: 1.14,
      scaleX: 0.92,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  update(time: number) {
    if (this.inputLocked) {
      this.sprite.setVelocity(0, 0);
      return;
    }

    let vx = this.touchVector.dx;
    let vy = this.touchVector.dy;

    const leftDown =
      this.pressedKeys.has('ArrowLeft') ||
      this.pressedKeys.has('KeyA') ||
      Boolean(this.cursors?.left.isDown || this.wasd?.left.isDown);
    const rightDown =
      this.pressedKeys.has('ArrowRight') ||
      this.pressedKeys.has('KeyD') ||
      Boolean(this.cursors?.right.isDown || this.wasd?.right.isDown);
    const upDown =
      this.pressedKeys.has('ArrowUp') ||
      this.pressedKeys.has('KeyW') ||
      Boolean(this.cursors?.up.isDown || this.wasd?.up.isDown);
    const downDown =
      this.pressedKeys.has('ArrowDown') ||
      this.pressedKeys.has('KeyS') ||
      Boolean(this.cursors?.down.isDown || this.wasd?.down.isDown);

    if (leftDown) vx -= 1;
    if (rightDown) vx += 1;
    if (upDown) vy -= 1;
    if (downDown) vy += 1;

    const mag = Math.hypot(vx, vy);
    if (mag > 0.05) {
      const nx = vx / Math.max(1, mag);
      const ny = vy / Math.max(1, mag);
      this.sprite.setVelocity(nx * PLAYER_SPEED, ny * PLAYER_SPEED);

      if (Math.abs(nx) > Math.abs(ny)) {
        this.facing = nx < 0 ? 'left' : 'right';
      } else {
        this.facing = ny < 0 ? 'up' : 'down';
      }

      this.sprite.play(`walk-${this.facing}`, true);
      soundManager.playStep();

      if (time - this.lastFootstepDust > 190) {
        this.lastFootstepDust = time;
        this.spawnDustPuff();
      }
    } else {
      this.sprite.setVelocity(0, 0);
      this.sprite.play(`idle-${this.facing}`, true);
    }

    this.sprite.setDepth(this.sprite.y);
  }

  private spawnDustPuff() {
    const puff = this.scene.add.circle(this.sprite.x, this.sprite.y + 18, 3, 0x000000, 0.25);
    puff.setDepth(5);
    this.scene.tweens.add({
      targets: puff,
      scale: 1.8,
      alpha: 0,
      duration: 240,
      onComplete: () => puff.destroy(),
    });
  }

  destroy() {
    window.removeEventListener('keydown', this.handleWindowKeyDown);
    window.removeEventListener('keyup', this.handleWindowKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
  }
}
