import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BootScene } from '@/src/game/scenes/BootScene';
import { IslandScene } from '@/src/game/scenes/IslandScene';

interface PhaserGameCanvasProps {
  onInitError?: () => void;
}

export function PhaserGameCanvas({ onInitError }: PhaserGameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const onInitErrorRef = useRef(onInitError);
  onInitErrorRef.current = onInitError;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || gameRef.current) return;

    try {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        parent: container,
        width: container.clientWidth || window.innerWidth,
        height: container.clientHeight || window.innerHeight,
        backgroundColor: '#ffffff',
        antialias: true,
        pixelArt: false,
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        physics: {
          default: 'arcade',
          arcade: {
            gravity: { x: 0, y: 0 },
            debug: false,
          },
        },
        scene: [BootScene, IslandScene],
      };

      const game = new Phaser.Game(config);
      gameRef.current = game;
      container.focus({ preventScroll: true });
    } catch {
      onInitErrorRef.current?.();
    }

    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  return (
    <div
      id="phaser-game-container"
      ref={containerRef}
      tabIndex={-1}
      className="h-full w-full bg-white outline-none"
      aria-label="Developer Island interactive 2D adventure game canvas"
    />
  );
}
