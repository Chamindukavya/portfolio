import Phaser from 'phaser';

function createCanvasTex(
  scene: Phaser.Scene,
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  tex.refresh();
}

function drawPlayerFrame(
  ctx: CanvasRenderingContext2D,
  dir: 'down' | 'up' | 'left' | 'right',
  step: 0 | 1 | 2
) {
  const cx = 24;
  const bob = step === 0 ? 0 : -2;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx, 44, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const leftLegY = step === 1 ? 37 : step === 2 ? 41 : 39;
  const rightLegY = step === 2 ? 37 : step === 1 ? 41 : 39;

  ctx.fillStyle = '#000000';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;

  if (dir === 'left' || dir === 'right') {
    const flip = dir === 'left' ? -1 : 1;
    // Stride legs
    const frontOffset = step === 1 ? 3 * flip : step === 2 ? -3 * flip : 0;
    const backOffset = -frontOffset;

    ctx.beginPath();
    ctx.roundRect(cx - 3 + backOffset, 33, 5, 9, 2);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(cx - 2 + frontOffset, 33, 5, 9, 2);
    ctx.fill();

    // Small explorer backpack on back
    const packX = dir === 'right' ? cx - 10 : cx + 4;
    ctx.beginPath();
    ctx.roundRect(packX, 22 + bob, 6, 11, 2);
    ctx.fill();
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.roundRect(cx - 6, 21 + bob, 12, 14, 4);
    ctx.fill();

    // Arm swing
    const armAngle = step === 1 ? 2 : step === 2 ? -2 : 0;
    ctx.beginPath();
    ctx.roundRect(cx - 2 + armAngle, 23 + bob, 4, 9, 2);
    ctx.fill();
    ctx.stroke();

    // Round head
    ctx.beginPath();
    ctx.arc(cx + flip * 1, 13 + bob, 8.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Left & right legs
    ctx.beginPath();
    ctx.roundRect(cx - 6, leftLegY - 5, 4.5, 8, 2);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(cx + 1.5, rightLegY - 5, 4.5, 8, 2);
    ctx.fill();

    // Torso
    ctx.beginPath();
    ctx.roundRect(cx - 8, 21 + bob, 16, 14, 5);
    ctx.fill();

    // Arms
    const leftArmY = step === 1 ? 22 + bob : 24 + bob;
    const rightArmY = step === 2 ? 22 + bob : 24 + bob;
    ctx.beginPath();
    ctx.roundRect(cx - 11, leftArmY, 4, 9, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx + 7, rightArmY, 4, 9, 2);
    ctx.fill();

    // Backpack hint when facing up
    if (dir === 'up') {
      ctx.beginPath();
      ctx.roundRect(cx - 5, 22 + bob, 10, 10, 2);
      ctx.fill();
      ctx.stroke();
    }

    // Round silhouette head
    ctx.beginPath();
    ctx.arc(cx, 13 + bob, 8.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function generateMonochromeTextures(scene: Phaser.Scene) {
  const dirs: Array<'down' | 'up' | 'left' | 'right'> = ['down', 'up', 'left', 'right'];
  const steps: Array<0 | 1 | 2> = [0, 1, 2];

  for (const dir of dirs) {
    for (const step of steps) {
      createCanvasTex(scene, `player-${dir}-${step}`, 48, 48, (ctx) => {
        drawPlayerFrame(ctx, dir, step);
      });
    }
  }

  // Building 1: The Starting Point (About Me) — Cozy Cottage
  createCanvasTex(scene, 'building-about', 216, 176, (ctx) => {
    // Hard shadow
    ctx.fillStyle = '#000000';
    ctx.fillRect(18, 52, 184, 114);

    // Chimney
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.fillRect(148, 16, 24, 42);
    ctx.strokeRect(148, 16, 24, 42);

    // Main walls
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 72, 180, 88);
    ctx.strokeRect(14, 72, 180, 88);

    // Pitched roof
    ctx.beginPath();
    ctx.moveTo(4, 78);
    ctx.lineTo(104, 18);
    ctx.lineTo(204, 78);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    // Roof ink stripes
    ctx.lineWidth = 2;
    for (let x = 36; x <= 172; x += 22) {
      const dist = Math.abs(104 - x);
      const topY = 18 + (dist / 100) * 60;
      ctx.beginPath();
      ctx.moveTo(x, topY + 2);
      ctx.lineTo(x, 78);
      ctx.stroke();
    }

    // Door
    ctx.fillStyle = '#000000';
    ctx.fillRect(88, 108, 32, 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(112, 132, 4, 4);

    // Windows
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(34, 102, 34, 30);
    ctx.strokeRect(34, 102, 34, 30);
    ctx.beginPath();
    ctx.moveTo(51, 102);
    ctx.lineTo(51, 132);
    ctx.moveTo(34, 117);
    ctx.lineTo(68, 117);
    ctx.stroke();

    ctx.fillRect(140, 102, 34, 30);
    ctx.strokeRect(140, 102, 34, 30);
    ctx.beginPath();
    ctx.moveTo(157, 102);
    ctx.lineTo(157, 132);
    ctx.moveTo(140, 117);
    ctx.lineTo(174, 117);
    ctx.stroke();

    // Attic round window
    ctx.beginPath();
    ctx.arc(104, 52, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
  });

  // Building 2: The Workshop (Technical Skills) — Studio Lab with Sawtooth Roof & Gear Emblem
  createCanvasTex(scene, 'building-skills', 244, 182, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(18, 44, 212, 128);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.fillRect(12, 60, 212, 106);
    ctx.strokeRect(12, 60, 212, 106);

    // Sawtooth industrial roof
    ctx.beginPath();
    ctx.moveTo(10, 62);
    ctx.lineTo(48, 26);
    ctx.lineTo(84, 62);
    ctx.lineTo(122, 26);
    ctx.lineTo(158, 62);
    ctx.lineTo(196, 26);
    ctx.lineTo(226, 62);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    // Skylight hatching
    ctx.lineWidth = 2.5;
    for (const sx of [48, 122, 196]) {
      ctx.beginPath();
      ctx.moveTo(sx, 26);
      ctx.lineTo(sx, 62);
      ctx.stroke();
    }

    // Double workshop doors
    ctx.fillStyle = '#000000';
    ctx.fillRect(96, 110, 44, 56);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(118, 110);
    ctx.lineTo(118, 166);
    ctx.stroke();

    // Wide terminal display windows
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 86, 50, 38);
    ctx.strokeRect(28, 86, 50, 38);
    ctx.fillRect(158, 86, 50, 38);
    ctx.strokeRect(158, 86, 50, 38);

    // Terminal code lines inside windows
    ctx.fillStyle = '#000000';
    ctx.fillRect(35, 95, 22, 3);
    ctx.fillRect(35, 103, 34, 3);
    ctx.fillRect(35, 111, 18, 3);
    ctx.fillRect(165, 95, 30, 3);
    ctx.fillRect(165, 103, 20, 3);
    ctx.fillRect(165, 111, 34, 3);

    // Gear badge above door
    ctx.beginPath();
    ctx.arc(118, 84, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(118, 84, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  });

  // Building 3: The Research Center (Projects) — Exhibition Dome Hall
  createCanvasTex(scene, 'building-projects', 256, 190, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(20, 52, 222, 128);

    // Main exhibition structure
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.fillRect(14, 68, 220, 106);
    ctx.strokeRect(14, 68, 220, 106);

    // Vaulted dome roof
    ctx.beginPath();
    ctx.arc(124, 68, 72, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    // Dome ribs
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(124, -4);
    ctx.moveTo(124, 2);
    ctx.lineTo(124, 68);
    ctx.moveTo(86, 10);
    ctx.quadraticCurveTo(96, 40, 96, 68);
    ctx.moveTo(162, 10);
    ctx.quadraticCurveTo(152, 40, 152, 68);
    ctx.stroke();

    // Grand entrance arch
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.roundRect(102, 106, 44, 68, [22, 22, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(124, 108);
    ctx.lineTo(124, 174);
    ctx.stroke();

    // Gallery showcase windows
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, 96, 52, 46);
    ctx.strokeRect(30, 96, 52, 46);
    ctx.fillRect(166, 96, 52, 46);
    ctx.strokeRect(166, 96, 52, 46);

    // Exhibit frames inside windows
    ctx.fillStyle = '#000000';
    ctx.fillRect(38, 106, 16, 22);
    ctx.fillRect(58, 112, 16, 16);
    ctx.fillRect(174, 108, 36, 10);
    ctx.fillRect(174, 122, 24, 12);
  });

  // Building 4: The Academy (Education & Experience) — Classical University Hall
  createCanvasTex(scene, 'building-academy', 248, 186, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(18, 48, 216, 128);

    // Main body
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.fillRect(12, 62, 216, 108);
    ctx.strokeRect(12, 62, 216, 108);

    // Classical pediment
    ctx.beginPath();
    ctx.moveTo(6, 64);
    ctx.lineTo(120, 18);
    ctx.lineTo(234, 64);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();

    // Clock emblem inside pediment
    ctx.beginPath();
    ctx.arc(120, 46, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(120, 46);
    ctx.lineTo(120, 39);
    ctx.moveTo(120, 46);
    ctx.lineTo(126, 46);
    ctx.stroke();

    // Four pillars
    for (const px of [30, 66, 162, 198]) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px, 74, 14, 96);
      ctx.strokeRect(px, 74, 14, 96);
    }

    // Door
    ctx.fillStyle = '#000000';
    ctx.fillRect(100, 108, 40, 62);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 108);
    ctx.lineTo(120, 170);
    ctx.stroke();
  });

  // Building 5: The Communication Center (Contact) — Relay Station
  createCanvasTex(scene, 'building-contact', 224, 186, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(18, 62, 192, 114);

    // Radio mast on roof
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(156, 62);
    ctx.lineTo(166, 14);
    ctx.lineTo(176, 62);
    ctx.moveTo(158, 42);
    ctx.lineTo(174, 42);
    ctx.stroke();

    // Signal arcs
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(166, 14, 10, -Math.PI * 0.8, -Math.PI * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(166, 14, 18, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    // Building shell
    ctx.lineWidth = 3.5;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(12, 62, 192, 108);
    ctx.strokeRect(12, 62, 192, 108);

    // Roof band
    ctx.fillStyle = '#000000';
    ctx.fillRect(12, 62, 192, 16);

    // Envelope window icon
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(30, 96, 56, 38);
    ctx.strokeRect(30, 96, 56, 38);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(30, 96);
    ctx.lineTo(58, 118);
    ctx.lineTo(86, 96);
    ctx.stroke();

    // Door
    ctx.fillStyle = '#000000';
    ctx.fillRect(114, 108, 36, 62);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(142, 138, 4, 5);
  });

  // Trees
  createCanvasTex(scene, 'tree-oak', 76, 88, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(38, 80, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#000000';
    ctx.fillRect(32, 48, 12, 32);

    // Canopy
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(38, 30, 22, 0, Math.PI * 2);
    ctx.arc(22, 38, 15, 0, Math.PI * 2);
    ctx.arc(54, 38, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(38, 30, 22, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, 38, 15, Math.PI * 0.4, Math.PI * 1.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(54, 38, 15, -Math.PI * 0.45, Math.PI * 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 53);
    ctx.lineTo(54, 53);
    ctx.stroke();
  });

  createCanvasTex(scene, 'tree-pine', 64, 88, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(32, 80, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.fillRect(27, 60, 10, 20);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3.5;
    for (const [topY, baseY, halfW] of [
      [34, 64, 24],
      [20, 48, 20],
      [8, 32, 14],
    ]) {
      ctx.beginPath();
      ctx.moveTo(32, topY);
      ctx.lineTo(32 - halfW, baseY);
      ctx.lineTo(32 + halfW, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });

  // Rock
  createCanvasTex(scene, 'rock-large', 52, 40, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(10, 34);
    ctx.lineTo(6, 20);
    ctx.lineTo(20, 8);
    ctx.lineTo(38, 10);
    ctx.lineTo(46, 24);
    ctx.lineTo(40, 34);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 32);
    ctx.lineTo(4, 18);
    ctx.lineTo(18, 6);
    ctx.lineTo(36, 8);
    ctx.lineTo(44, 22);
    ctx.lineTo(38, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 6);
    ctx.lineTo(24, 20);
    ctx.lineTo(38, 32);
    ctx.stroke();
  });

  // Bench
  createCanvasTex(scene, 'prop-bench', 64, 34, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2.5;
    ctx.fillRect(6, 6, 52, 10);
    ctx.strokeRect(6, 6, 52, 10);
    ctx.fillRect(4, 18, 56, 8);
    ctx.strokeRect(4, 18, 56, 8);
    ctx.fillStyle = '#000000';
    ctx.fillRect(10, 26, 5, 6);
    ctx.fillRect(49, 26, 5, 6);
  });

  // Signboard
  createCanvasTex(scene, 'obj-signboard', 44, 48, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(19, 24, 6, 20);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.fillRect(4, 4, 36, 24);
    ctx.strokeRect(4, 4, 36, 24);
    ctx.fillStyle = '#000000';
    ctx.fillRect(10, 11, 24, 3);
    ctx.fillRect(10, 17, 18, 3);
  });

  // Outdoor Terminal Computer
  createCanvasTex(scene, 'obj-computer', 48, 50, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.fillRect(8, 28, 32, 18);
    ctx.strokeRect(8, 28, 32, 18);
    ctx.fillRect(10, 6, 28, 22);
    ctx.strokeRect(10, 6, 28, 22);
    ctx.fillStyle = '#000000';
    ctx.fillRect(14, 10, 20, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(17, 14, 8, 2);
    ctx.fillRect(17, 18, 12, 2);
  });

  // Mailbox
  createCanvasTex(scene, 'obj-mailbox', 36, 48, (ctx) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(15, 22, 6, 22);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(6, 6, 24, 18, [8, 8, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.fillRect(11, 13, 14, 3);
  });

  // Treasure Chest
  createCanvasTex(scene, 'obj-chest', 44, 38, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(4, 6, 36, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.lineTo(40, 18);
    ctx.stroke();
    ctx.fillStyle = '#000000';
    ctx.fillRect(18, 14, 8, 9);
  });
}
