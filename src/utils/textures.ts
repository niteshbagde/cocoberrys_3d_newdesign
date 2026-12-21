import * as THREE from 'three';

/**
 * Generates a tileable cotton-knit bump & roughness texture pair
 * so the 3D T-shirt has realistic woven fabric micro-detail.
 */
export function createCottonFabricTextures(): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // Base neutral
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  // Fine jersey knit V-stitch / weave pattern
  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const n = Math.sin(x * 0.78 + y * 0.39) * Math.cos(y * 0.78 - x * 0.39);
      const jitter = (Math.random() - 0.5) * 18;
      const val = Math.max(0, Math.min(255, Math.round(128 + n * 42 + jitter)));
      bCtx.fillStyle = `rgb(${val},${val},${val})`;
      bCtx.fillRect(x, y, 3, 3);

      const rVal = Math.max(185, Math.min(250, Math.round(220 - n * 16 + jitter * 0.4)));
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(x, y, 4, 4);
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(14, 14);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 14);

  return { bumpMap, roughnessMap };
}

/**
 * Generates a warm boutique oak wood grain texture + bump map
 * for the articulated wooden mannequin.
 */
export function createWoodGrainTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Warm honey-oak base
  cCtx.fillStyle = '#b9895b';
  cCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Organic wood grain rings & streaks
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * width;
    const thickness = 0.6 + Math.random() * 2.4;
    const darkness = Math.random() > 0.45 ? 'rgba(92, 56, 28, 0.16)' : 'rgba(222, 184, 138, 0.14)';
    cCtx.strokeStyle = darkness;
    cCtx.lineWidth = thickness;

    bCtx.strokeStyle = Math.random() > 0.5 ? 'rgba(70,70,70,0.22)' : 'rgba(170,170,170,0.18)';
    bCtx.lineWidth = thickness;

    cCtx.beginPath();
    bCtx.beginPath();
    const drift = (Math.random() - 0.5) * 28;
    const wave = 8 + Math.random() * 14;
    cCtx.moveTo(x, 0);
    bCtx.moveTo(x, 0);
    for (let y = 0; y <= height; y += 32) {
      const offset = Math.sin((y / height) * Math.PI * 2 + i) * wave + (y / height) * drift;
      cCtx.lineTo(x + offset, y);
      bCtx.lineTo(x + offset, y);
    }
    cCtx.stroke();
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates crisp transparent PNG artwork data URLs for the built-in
 * Cocoberrys collection presets (demonstrating how any PNG overlays on 3D).
 */
export function createPresetPrintDataUrl(presetId: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (presetId === 'paws-puns') {
    // Cute minimalist cat face + badge
    ctx.strokeStyle = '#ff6b6b';
    ctx.lineWidth = 10;
    ctx.fillStyle = '#fff5f5';
    ctx.beginPath();
    ctx.arc(256, 225, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cat ears
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(155, 165);
    ctx.lineTo(138, 72);
    ctx.lineTo(212, 122);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(357, 165);
    ctx.lineTo(374, 72);
    ctx.lineTo(300, 122);
    ctx.closePath();
    ctx.fill();

    // Eyes & whiskers
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(214, 215, 13, 0, Math.PI * 2);
    ctx.arc(298, 215, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(244, 248, 12, 0, Math.PI);
    ctx.arc(268, 248, 12, 0, Math.PI);
    ctx.stroke();

    ctx.font = 'bold 34px Comfortaa, sans-serif';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('PURR-FECTLY', 256, 395);
    ctx.font = 'bold 26px "Anonymous Pro", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('UNBOTHERED • COCOBERRYS', 256, 440);
  } else if (presetId === 'caffeine-club') {
    // Steaming cup emblem
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
    ctx.beginPath();
    ctx.roundRect(156, 185, 200, 150, [14, 14, 65, 65]);
    ctx.fill();
    ctx.stroke();

    // Handle
    ctx.beginPath();
    ctx.arc(366, 250, 34, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Steam lines
    ctx.lineWidth = 8;
    for (const sx of [210, 256, 302]) {
      ctx.beginPath();
      ctx.moveTo(sx, 160);
      ctx.quadraticCurveTo(sx - 18, 125, sx + 8, 95);
      ctx.stroke();
    }

    ctx.font = 'bold 36px Comfortaa, sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('CHAI-O-LOGY', 256, 395);
    ctx.font = 'bold 24px "Anonymous Pro", monospace';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('THE CAFFEINE CLUB', 256, 438);
  } else if (presetId === 'gym-vibe') {
    // Minimalist barbell + lightning
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(110, 225);
    ctx.lineTo(402, 225);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(128, 155, 26, 140);
    ctx.fillRect(164, 175, 18, 100);
    ctx.fillRect(358, 155, 26, 140);
    ctx.fillRect(330, 175, 18, 100);

    ctx.font = 'bold 38px Comfortaa, sans-serif';
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText('LIFT & PURR', 256, 375);
    ctx.font = 'bold 24px "Anonymous Pro", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('220 GSM • GYM VIBE', 256, 422);
  } else {
    // Stadium Spirit crest
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 10;
    ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
    ctx.beginPath();
    ctx.moveTo(256, 85);
    ctx.lineTo(386, 140);
    ctx.lineTo(360, 290);
    ctx.lineTo(256, 355);
    ctx.lineTo(152, 290);
    ctx.lineTo(126, 140);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 54px Comfortaa, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('CB', 256, 225);

    ctx.font = 'bold 34px Comfortaa, sans-serif';
    ctx.fillStyle = '#c4b5fd';
    ctx.fillText('STADIUM SPIRIT', 256, 405);
    ctx.font = 'bold 22px "Anonymous Pro", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('LIMITED DROP • 2026', 256, 446);
  }

  return canvas.toDataURL('image/png');
}

