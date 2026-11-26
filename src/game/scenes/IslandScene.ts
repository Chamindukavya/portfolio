import Phaser from 'phaser';
import {
  BUILDINGS,
  ISLAND_BOUNDS,
  SPAWN_POINT,
  WORLD_HEIGHT,
  WORLD_OBJECTS,
  WORLD_WIDTH,
} from '@/src/game/config/worldConfig';
import { Player } from '@/src/game/entities/Player';
import { gameEventBus } from '@/src/game/events/GameEventBus';
import { soundManager } from '@/src/game/systems/SoundManager';
import type { BuildingConfig, InteractableTarget, WorldObjectConfig } from '@/src/types/game';

export class IslandScene extends Phaser.Scene {
  private player!: Player;
  private obstacles!: Phaser.Physics.Arcade.StaticGroup;
  private currentTarget: InteractableTarget | null = null;
  private currentZone = 'Central Plaza';
  private promptContainer!: Phaser.GameObjects.Container;
  private promptBg!: Phaser.GameObjects.Graphics;
  private promptText!: Phaser.GameObjects.Text;
  private unsubscribers: Array<() => void> = [];
  private inputLocked = false;
  private lastMovedEmit = 0;

  private handleWindowInteractKey = (e: KeyboardEvent) => {
    if (this.inputLocked || e.repeat) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }
    if (e.code === 'KeyE') {
      e.preventDefault();
      this.triggerActiveInteraction();
    }
  };

  constructor() {
    super({ key: 'IslandScene' });
  }

  create() {
    this.cameras.main.setBackgroundColor('#ffffff');
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.drawOceanAndIsland();
    this.drawPathwaysAndPlaza();
    this.drawGroundDetails();

    this.obstacles = this.physics.add.staticGroup();
    this.createBoundaryColliders();
    this.createBuildings();
    this.createEnvironmentProps();
    this.createWorldObjects();

    this.player = new Player(this, SPAWN_POINT.x, SPAWN_POINT.y);
    this.physics.add.collider(this.player.sprite, this.obstacles);

    this.createFloatingPrompt();

    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player.sprite, true, 0.12, 0.12);
    this.updateCameraZoom();

    window.addEventListener('keydown', this.handleWindowInteractKey);

    this.scale.on('resize', this.handleResize, this);

    this.unsubscribers.push(
      gameEventBus.on('SET_INPUT_LOCKED', ({ locked }) => {
        this.inputLocked = locked;
        this.player.setInputLocked(locked);
        if (locked) {
          this.promptContainer.setVisible(false);
        }
      }),
      gameEventBus.on('SET_TOUCH_VECTOR', ({ dx, dy }) => {
        this.player.setTouchVector(dx, dy);
      }),
      gameEventBus.on('TRIGGER_INTERACT', () => {
        this.triggerActiveInteraction();
      }),
      gameEventBus.on('NAVIGATE_TO_LOCATION', ({ locationId, openAfterArrive }) => {
        const building = BUILDINGS.find((b) => b.id === locationId);
        if (!building) return;
        soundManager.playTeleport();
        this.player.teleportTo(building.doorX, building.doorY + 12);
        this.cameras.main.pan(building.x, building.y, 260, 'Cubic.easeOut');
        gameEventBus.emit('PLAYER_MOVED', { x: building.doorX, y: building.doorY + 12 });

        if (openAfterArrive) {
          this.time.delayedCall(220, () => {
            soundManager.playInteract();
            gameEventBus.emit('INTERACT_TRIGGERED', { type: 'building', id: building.id });
          });
        }
      })
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);

    gameEventBus.emit('GAME_READY', {});
    gameEventBus.emit('PLAYER_MOVED', { x: SPAWN_POINT.x, y: SPAWN_POINT.y });
    gameEventBus.emit('LOCATION_ZONE_CHANGE', { zoneName: 'Central Plaza' });
  }

  private handleResize() {
    this.updateCameraZoom();
  }

  private updateCameraZoom() {
    const w = this.scale.width;
    if (w < 540) {
      this.cameras.main.setZoom(0.76);
    } else if (w < 900) {
      this.cameras.main.setZoom(0.88);
    } else {
      this.cameras.main.setZoom(1);
    }
  }

  private drawOceanAndIsland() {
    const g = this.add.graphics();
    g.setDepth(0);

    // Subtle monochrome water waves around perimeter
    g.lineStyle(2, 0x000000, 0.16);
    for (let y = 40; y < WORLD_HEIGHT; y += 90) {
      for (let x = 40; x < WORLD_WIDTH; x += 150) {
        const insideIsland =
          x > ISLAND_BOUNDS.left - 30 &&
          x < ISLAND_BOUNDS.right + 30 &&
          y > ISLAND_BOUNDS.top - 30 &&
          y < ISLAND_BOUNDS.bottom + 30;
        if (insideIsland) continue;
        const wavePath = new Phaser.Curves.Path(x, y);
        wavePath.quadraticBezierTo(x + 28, y, x + 14, y - 6);
        wavePath.quadraticBezierTo(x + 56, y, x + 42, y + 6);
        wavePath.draw(g);
      }
    }

    const islandW = ISLAND_BOUNDS.right - ISLAND_BOUNDS.left;
    const islandH = ISLAND_BOUNDS.bottom - ISLAND_BOUNDS.top;

    // Cliff thickness drop shadow
    g.fillStyle(0x000000, 1);
    g.fillRoundedRect(ISLAND_BOUNDS.left, ISLAND_BOUNDS.top + 16, islandW, islandH, 48);

    // Pure white island ground
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(ISLAND_BOUNDS.left, ISLAND_BOUNDS.top, islandW, islandH, 48);

    // Thick coastline outline
    g.lineStyle(4, 0x000000, 1);
    g.strokeRoundedRect(ISLAND_BOUNDS.left, ISLAND_BOUNDS.top, islandW, islandH, 48);

    // South Pier extending into ocean
    g.fillStyle(0xffffff, 1);
    g.fillRect(962, ISLAND_BOUNDS.bottom - 6, 76, 92);
    g.lineStyle(3.5, 0x000000, 1);
    g.strokeRect(962, ISLAND_BOUNDS.bottom - 6, 76, 92);
    for (let py = ISLAND_BOUNDS.bottom + 10; py < ISLAND_BOUNDS.bottom + 80; py += 14) {
      g.beginPath();
      g.moveTo(962, py);
      g.lineTo(1038, py);
      g.strokePath();
    }
    // Pier posts
    g.fillStyle(0x000000, 1);
    g.fillRect(956, ISLAND_BOUNDS.bottom + 72, 12, 16);
    g.fillRect(1032, ISLAND_BOUNDS.bottom + 72, 12, 16);
  }

  private drawPathwaysAndPlaza() {
    const g = this.add.graphics();
    g.setDepth(1);

    const paths: Array<[number, number, number, number]> = [
      // Central hub to Workshop (North)
      [SPAWN_POINT.x, SPAWN_POINT.y, 1000, 425],
      // Central hub to About Me (North-West)
      [SPAWN_POINT.x, SPAWN_POINT.y, 700, 720],
      [700, 720, 470, 550],
      // Central hub to Projects (North-East)
      [SPAWN_POINT.x, SPAWN_POINT.y, 1300, 720],
      [1300, 720, 1530, 555],
      // Central hub to Academy (South-West)
      [700, 720, 540, 900],
      // Central hub to Contact (South-East)
      [1300, 720, 1460, 900],
      // Central hub to South Pier Chest
      [SPAWN_POINT.x, SPAWN_POINT.y, 1000, 1254],
    ];

    // Outer road stroke
    g.lineStyle(46, 0x000000, 1);
    for (const [x1, y1, x2, y2] of paths) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
    }

    // Inner road white fill
    g.lineStyle(40, 0xffffff, 1);
    for (const [x1, y1, x2, y2] of paths) {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
    }

    // Central Plaza stone circle
    g.fillStyle(0xffffff, 1);
    g.fillCircle(SPAWN_POINT.x, SPAWN_POINT.y, 106);
    g.lineStyle(3.5, 0x000000, 1);
    g.strokeCircle(SPAWN_POINT.x, SPAWN_POINT.y, 106);
    g.lineStyle(1.5, 0x000000, 0.35);
    g.strokeCircle(SPAWN_POINT.x, SPAWN_POINT.y, 82);

    // Subtle cobblestone stepping marks along paths
    g.lineStyle(1.5, 0x000000, 0.25);
    for (const [x1, y1, x2, y2] of paths) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.floor(dist / 34);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = Phaser.Math.Linear(x1, x2, t);
        const py = Phaser.Math.Linear(y1, y2, t);
        const jitterX = ((i % 2 === 0 ? 1 : -1) * 8);
        g.strokeRoundedRect(px + jitterX - 6, py - 4, 12, 8, 3);
      }
    }

    // Plaza compass label
    this.add
      .text(SPAWN_POINT.x, SPAWN_POINT.y - 62, 'N', {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#000000',
      })
      .setOrigin(0.5)
      .setDepth(2);
    this.add
      .text(SPAWN_POINT.x, SPAWN_POINT.y + 62, 'S', {
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#000000',
      })
      .setOrigin(0.5)
      .setDepth(2);
  }

  private drawGroundDetails() {
    const g = this.add.graphics();
    g.setDepth(1);
    g.lineStyle(2, 0x000000, 0.35);

    const tufts: Array<[number, number]> = [
      [300, 290], [650, 250], [810, 480], [1200, 260], [1700, 300],
      [320, 690], [450, 790], [1640, 740], [1730, 860], [340, 1140],
      [780, 1120], [1220, 1140], [1690, 1150], [860, 560], [1150, 880],
    ];

    for (const [tx, ty] of tufts) {
      g.beginPath();
      g.moveTo(tx - 6, ty);
      g.lineTo(tx - 9, ty - 8);
      g.moveTo(tx, ty);
      g.lineTo(tx, ty - 11);
      g.moveTo(tx + 6, ty);
      g.lineTo(tx + 9, ty - 8);
      g.strokePath();
    }
  }

  private createBoundaryColliders() {
    const pad = 22;
    const w = ISLAND_BOUNDS.right - ISLAND_BOUNDS.left;
    const h = ISLAND_BOUNDS.bottom - ISLAND_BOUNDS.top;

    // Top, Left, Right walls
    this.addStaticBox(ISLAND_BOUNDS.left + w / 2, ISLAND_BOUNDS.top - pad, w + 80, 44);
    this.addStaticBox(ISLAND_BOUNDS.left - pad, ISLAND_BOUNDS.top + h / 2, 44, h + 80);
    this.addStaticBox(ISLAND_BOUNDS.right + pad, ISLAND_BOUNDS.top + h / 2, 44, h + 80);

    // Bottom wall split around South Pier entrance (962..1038)
    this.addStaticBox(560, ISLAND_BOUNDS.bottom + pad, 804, 44);
    this.addStaticBox(1440, ISLAND_BOUNDS.bottom + pad, 804, 44);
    // Pier end stopper
    this.addStaticBox(1000, ISLAND_BOUNDS.bottom + 98, 90, 24);
  }

  private addStaticBox(x: number, y: number, w: number, h: number) {
    const zone = this.add.zone(x, y, w, h);
    this.physics.add.existing(zone, true);
    this.obstacles.add(zone);
    return zone;
  }

  private createBuildings() {
    for (const b of BUILDINGS) {
      const img = this.add.image(b.x, b.y, `building-${b.id}`);
      img.setDepth(b.y + 30);
      img.setInteractive({ useHandCursor: true });

      img.on('pointerdown', () => {
        if (this.inputLocked) return;
        const dist = Phaser.Math.Distance.Between(
          this.player.sprite.x,
          this.player.sprite.y,
          b.doorX,
          b.doorY
        );
        if (dist <= b.interactionRadius + 30) {
          this.openBuilding(b);
        } else {
          // Fast-travel to clicked building doorstep
          soundManager.playTeleport();
          this.player.teleportTo(b.doorX, b.doorY + 12);
          gameEventBus.emit('PLAYER_MOVED', { x: b.doorX, y: b.doorY + 12 });
        }
      });

      // Solid physics footprint leaving door mat clear
      this.addStaticBox(b.x, b.y - 6, b.width - 14, b.height - 28);

      // Door mat marker
      const mat = this.add.graphics();
      mat.setDepth(2);
      mat.fillStyle(0x000000, 1);
      mat.fillRoundedRect(b.doorX - 24, b.doorY - 12, 48, 16, 4);
      mat.lineStyle(2, 0xffffff, 1);
      mat.strokeRoundedRect(b.doorX - 21, b.doorY - 9, 42, 10, 2);

      // Clean monochrome title plaque above building
      const plaqueY = b.y - b.height / 2 - 22;
      const labelText = `${b.name.toUpperCase()} · ${b.shortName}`;
      const label = this.add
        .text(b.x, plaqueY, labelText, {
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#000000',
          backgroundColor: '#ffffff',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(b.y + 40);

      const border = this.add.graphics().setDepth(b.y + 39);
      const bw = label.width + 4;
      const bh = label.height + 4;
      border.fillStyle(0x000000, 1);
      border.fillRect(b.x - bw / 2 + 2, plaqueY - bh / 2 + 2, bw, bh);
      border.lineStyle(2, 0x000000, 1);
      border.strokeRect(b.x - bw / 2, plaqueY - bh / 2, bw, bh);
    }
  }

  private createEnvironmentProps() {
    const trees: Array<{ x: number; y: number; tex: 'tree-oak' | 'tree-pine' }> = [
      { x: 250, y: 240, tex: 'tree-oak' },
      { x: 320, y: 310, tex: 'tree-pine' },
      { x: 690, y: 250, tex: 'tree-pine' },
      { x: 750, y: 310, tex: 'tree-oak' },
      { x: 1260, y: 230, tex: 'tree-oak' },
      { x: 1340, y: 280, tex: 'tree-pine' },
      { x: 1730, y: 260, tex: 'tree-oak' },
      { x: 1750, y: 580, tex: 'tree-pine' },
      { x: 255, y: 580, tex: 'tree-pine' },
      { x: 245, y: 840, tex: 'tree-oak' },
      { x: 290, y: 1130, tex: 'tree-pine' },
      { x: 750, y: 1140, tex: 'tree-oak' },
      { x: 1245, y: 1140, tex: 'tree-oak' },
      { x: 1730, y: 1120, tex: 'tree-pine' },
      { x: 1720, y: 850, tex: 'tree-oak' },
    ];

    for (const t of trees) {
      const sprite = this.add.image(t.x, t.y, t.tex);
      sprite.setDepth(t.y + 20);
      this.addStaticBox(t.x, t.y + 24, 28, 18);
    }

    const rocks: Array<[number, number]> = [
      [620, 560],
      [1385, 320],
      [420, 740],
      [1580, 745],
      [850, 960],
      [1150, 960],
    ];

    for (const [rx, ry] of rocks) {
      const r = this.add.image(rx, ry, 'rock-large');
      r.setDepth(ry + 10);
      this.addStaticBox(rx, ry + 4, 38, 20);
    }

    const benches: Array<[number, number]> = [
      [905, 650],
      [1095, 790],
      [650, 880],
    ];
    for (const [bx, by] of benches) {
      const b = this.add.image(bx, by, 'prop-bench');
      b.setDepth(by + 8);
      this.addStaticBox(bx, by + 2, 54, 18);
    }
  }

  private createWorldObjects() {
    const texMap: Record<WorldObjectConfig['kind'], string> = {
      signboard: 'obj-signboard',
      computer: 'obj-computer',
      mailbox: 'obj-mailbox',
      chest: 'obj-chest',
    };

    for (const obj of WORLD_OBJECTS) {
      const sprite = this.add.image(obj.x, obj.y, texMap[obj.kind]);
      sprite.setDepth(obj.y + 14);
      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', () => {
        if (this.inputLocked) return;
        const dist = Phaser.Math.Distance.Between(
          this.player.sprite.x,
          this.player.sprite.y,
          obj.x,
          obj.y
        );
        if (dist <= obj.interactionRadius + 30) {
          this.openWorldObject(obj);
        }
      });

      if (obj.boardLabel) {
        const plaqueY = obj.y - 36;
        const label = this.add
          .text(obj.x, plaqueY, obj.boardLabel, {
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 6, y: 3 },
          })
          .setOrigin(0.5)
          .setDepth(obj.y + 30);

        const plaqueBorder = this.add.graphics().setDepth(obj.y + 29);
        const bw = label.width + 2;
        const bh = label.height + 2;
        plaqueBorder.fillStyle(0x000000, 1);
        plaqueBorder.fillRect(obj.x - bw / 2 + 2, plaqueY - bh / 2 + 2, bw, bh);
        plaqueBorder.lineStyle(1.5, 0x000000, 1);
        plaqueBorder.strokeRect(obj.x - bw / 2, plaqueY - bh / 2, bw, bh);
      }

      if (obj.collides) {
        this.addStaticBox(obj.x, obj.y + 8, 34, 20);
      }
    }
  }

  private createFloatingPrompt() {
    this.promptBg = this.add.graphics();
    this.promptText = this.add
      .text(0, 0, '', {
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.promptContainer = this.add.container(0, 0, [this.promptBg, this.promptText]);
    this.promptContainer.setDepth(5000);
    this.promptContainer.setVisible(false);

    this.tweens.add({
      targets: this.promptContainer,
      y: '-=4',
      duration: 550,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private updateFloatingPrompt(target: InteractableTarget | null) {
    if (!target || this.inputLocked) {
      this.promptContainer.setVisible(false);
      return;
    }

    const label = `[E] ${target.promptLabel}`;
    this.promptText.setText(label);
    const padX = 12;
    const padY = 6;
    const w = this.promptText.width + padX * 2;
    const h = this.promptText.height + padY * 2;

    this.promptBg.clear();
    // Cartoon speech bubble pointer & pure black box
    this.promptBg.fillStyle(0x000000, 1);
    this.promptBg.fillRoundedRect(-w / 2, -h / 2, w, h, 6);
    this.promptBg.lineStyle(2, 0xffffff, 1);
    this.promptBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 6);
    this.promptBg.fillTriangle(-6, h / 2 - 1, 6, h / 2 - 1, 0, h / 2 + 8);

    this.promptContainer.setPosition(target.x, target.y - 44);
    this.promptContainer.setVisible(true);
  }

  private openBuilding(b: BuildingConfig) {
    this.player.playInteractPulse();
    soundManager.playInteract();
    gameEventBus.emit('INTERACT_TRIGGERED', { type: 'building', id: b.id });
  }

  private openWorldObject(obj: WorldObjectConfig) {
    this.player.playInteractPulse();
    if (obj.kind === 'chest') {
      soundManager.playChest();
    } else {
      soundManager.playInteract();
    }
    gameEventBus.emit('INTERACT_TRIGGERED', { type: 'object', id: obj.id });
  }

  private triggerActiveInteraction() {
    if (this.inputLocked || !this.currentTarget) return;
    if (this.currentTarget.type === 'building') {
      const b = BUILDINGS.find((item) => item.id === this.currentTarget?.id);
      if (b) this.openBuilding(b);
    } else {
      const o = WORLD_OBJECTS.find((item) => item.id === this.currentTarget?.id);
      if (o) this.openWorldObject(o);
    }
  }

  update(time: number) {
    if (!this.player) return;
    this.player.update(time);

    const px = this.player.sprite.x;
    const py = this.player.sprite.y;

    if (time - this.lastMovedEmit > 90) {
      this.lastMovedEmit = time;
      gameEventBus.emit('PLAYER_MOVED', { x: px, y: py });
    }

    // Proximity scan across buildings & world objects
    let bestTarget: InteractableTarget | null = null;
    let bestDist = Infinity;

    for (const b of BUILDINGS) {
      const d = Phaser.Math.Distance.Between(px, py, b.doorX, b.doorY);
      if (d <= b.interactionRadius && d < bestDist) {
        bestDist = d;
        bestTarget = {
          id: b.id,
          type: 'building',
          title: b.name,
          subtitle: b.shortName,
          promptLabel: `Explore ${b.shortName}`,
          x: b.doorX,
          y: b.doorY - 12,
        };
      }
    }

    for (const o of WORLD_OBJECTS) {
      const d = Phaser.Math.Distance.Between(px, py, o.x, o.y);
      if (d <= o.interactionRadius && d < bestDist) {
        bestDist = d;
        bestTarget = {
          id: o.id,
          type: 'object',
          title: o.title,
          subtitle: o.subtitle,
          promptLabel: `Inspect ${o.title}`,
          x: o.x,
          y: o.y,
        };
      }
    }

    if (
      bestTarget?.id !== this.currentTarget?.id ||
      bestTarget?.type !== this.currentTarget?.type
    ) {
      this.currentTarget = bestTarget;
      gameEventBus.emit('PROXIMITY_CHANGE', { target: bestTarget });
    }

    this.updateFloatingPrompt(bestTarget);

    // Determine named zone for HUD
    let nextZone = 'Developer Island';
    if (bestTarget?.type === 'building') {
      nextZone = bestTarget.title;
    } else if (Phaser.Math.Distance.Between(px, py, SPAWN_POINT.x, SPAWN_POINT.y) < 150) {
      nextZone = 'Central Plaza';
    } else if (py > ISLAND_BOUNDS.bottom - 90) {
      nextZone = 'South Pier';
    } else {
      // Nearest building region
      let nearestB = BUILDINGS[0];
      let minBDist = Infinity;
      for (const b of BUILDINGS) {
        const d = Phaser.Math.Distance.Between(px, py, b.x, b.y);
        if (d < minBDist) {
          minBDist = d;
          nearestB = b;
        }
      }
      if (minBDist < 280) {
        nextZone = `Near ${nearestB.name}`;
      }
    }

    if (nextZone !== this.currentZone) {
      this.currentZone = nextZone;
      gameEventBus.emit('LOCATION_ZONE_CHANGE', { zoneName: nextZone });
    }
  }

  private cleanup() {
    window.removeEventListener('keydown', this.handleWindowInteractKey);
    this.player?.destroy();
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
    this.scale.off('resize', this.handleResize, this);
  }
}
