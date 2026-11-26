import Phaser from 'phaser';
import { generateMonochromeTextures } from '@/src/game/textures/MonochromeTextures';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    generateMonochromeTextures(this);
    this.scene.start('IslandScene');
  }
}
