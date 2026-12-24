import * as THREE from 'three';

/**
 * Procedural PBR Texture Factory
 * Generates crisp, lightweight canvas textures (albedo + bump) in <30ms
 * with zero external asset failures and cohesive warm storybook lighting.
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodTextures({
  baseHex = '#6e452a',
  grainHex = '#4a2b17',
  highlightHex = '#8a5938',
  plankCount = 6,
  repeatX = 2,
  repeatY = 2
} = {}) {
  const { c, ctx } = makeCanvas(512, 512);
  const { c: bc, ctx: bctx } = makeCanvas(512, 512);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  const plankH = 512 / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;

    // Slight tone variation per log/plank
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255,220,180,0.05)' : 'rgba(20,10,4,0.08)';
    ctx.fillRect(0, y0, 512, plankH);

    // Rounded bevel shading for cabin timber feel
    const grad = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    grad.addColorStop(0, 'rgba(18, 9, 3, 0.42)');
    grad.addColorStop(0.16, 'rgba(255, 224, 185, 0.14)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(0.88, 'rgba(16, 7, 2, 0.25)');
    grad.addColorStop(1, 'rgba(10, 4, 1, 0.58)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y0, 512, plankH);

    // Bump bevel
    const bgrad = bctx.createLinearGradient(0, y0, 0, y0 + plankH);
    bgrad.addColorStop(0, '#1a1a1a');
    bgrad.addColorStop(0.15, '#c8c8c8');
    bgrad.addColorStop(0.5, '#e8e8e8');
    bgrad.addColorStop(0.85, '#b0b0b0');
    bgrad.addColorStop(1, '#141414');
    bctx.fillStyle = bgrad;
    bctx.fillRect(0, y0, 512, plankH);

    // Organic wood grain lines
    for (let i = 0; i < 28; i++) {
      const gy = y0 + 5 + Math.random() * (plankH - 10);
      ctx.strokeStyle = i % 3 === 0 ? highlightHex : grainHex;
      ctx.globalAlpha = 0.12 + Math.random() * 0.2;
      ctx.lineWidth = 0.8 + Math.random() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = (Math.random() - 0.5) * 6;
      ctx.bezierCurveTo(170, gy + wave, 340, gy - wave, 512, gy + (Math.random() - 0.5) * 3);
      ctx.stroke();

      bctx.strokeStyle = i % 2 === 0 ? '#666' : '#aaa';
      bctx.globalAlpha = 0.2;
      bctx.lineWidth = 1;
      bctx.beginPath();
      bctx.moveTo(0, gy);
      bctx.lineTo(512, gy);
      bctx.stroke();
    }
    ctx.globalAlpha = 1;
    bctx.globalAlpha = 1;

    // Subtle knot
    if (Math.random() > 0.35) {
      const kx = 60 + Math.random() * 390;
      const ky = y0 + plankH * (0.3 + Math.random() * 0.4);
      ctx.fillStyle = 'rgba(30, 14, 6, 0.34)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 14, 6, (Math.random() - 0.5) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return {
    map: finalizeTexture(c, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(bc, { repeatX, repeatY, srgb: false })
  };
}

export function createStoneTextures({ repeatX = 2, repeatY = 3 } = {}) {
  const { c, ctx } = makeCanvas(512, 512);
  const { c: bc, ctx: bctx } = makeCanvas(512, 512);

  // Warm mortar base
  ctx.fillStyle = '#3b3530';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#222222';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  const palette = ['#696057', '#7b7065', '#5a524b', '#877a6d', '#4f4842', '#70655c'];

  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -38;
    const y = r * rowH;
    while (x < 512) {
      const w = 68 + Math.random() * 58;
      const pad = 4;
      const col = palette[Math.floor(Math.random() * palette.length)];

      // Stone block with rounded corners
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x + pad, y + pad, w - pad * 2, rowH - pad * 2, 7);
      ctx.fill();

      // Subtle warm highlight top-left
      const g = ctx.createLinearGradient(x, y, x, y + rowH);
      g.addColorStop(0, 'rgba(255, 236, 210, 0.14)');
      g.addColorStop(1, 'rgba(15, 10, 8, 0.25)');
      ctx.fillStyle = g;
      ctx.fill();

      // Speckle texture
      for (let s = 0; s < 16; s++) {
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x + pad + Math.random() * (w - 10), y + pad + Math.random() * (rowH - 10), 3, 3);
      }

      bctx.fillStyle = '#cfcfcf';
      bctx.beginPath();
      bctx.roundRect(x + pad, y + pad, w - pad * 2, rowH - pad * 2, 7);
      bctx.fill();

      x += w;
    }
  }

  return {
    map: finalizeTexture(c, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(bc, { repeatX, repeatY, srgb: false })
  };
}

export function createSnowTextures({ repeatX = 6, repeatY = 6 } = {}) {
  const { c, ctx } = makeCanvas(256, 256);
  const { c: bc, ctx: bctx } = makeCanvas(256, 256);

  ctx.fillStyle = '#dbe7f5';
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 9;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.35)' : 'rgba(176,200,232,0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.fillStyle = i % 2 === 0 ? 'rgba(215,215,215,0.22)' : 'rgba(60,60,60,0.18)';
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  return {
    map: finalizeTexture(c, { repeatX, repeatY, srgb: true }),
    bumpMap: finalizeTexture(bc, { repeatX, repeatY, srgb: false })
  };
}

export function createRugTexture() {
  const { c, ctx } = makeCanvas(512, 512);
  // Warm woven cream & festive burgundy rug
  ctx.fillStyle = '#dfd1bd';
  ctx.fillRect(0, 0, 512, 512);

  // Outer burgundy frame
  ctx.strokeStyle = '#6d232a';
  ctx.lineWidth = 34;
  ctx.strokeRect(32, 32, 448, 448);

  // Inner gold trim
  ctx.strokeStyle = '#b98f4d';
  ctx.lineWidth = 6;
  ctx.strokeRect(62, 62, 388, 388);

  // Subtle geometric diamond weave in center
  ctx.strokeStyle = 'rgba(109, 35, 42, 0.25)';
  ctx.lineWidth = 3;
  for (let x = 96; x < 420; x += 54) {
    for (let y = 96; y < 420; y += 54) {
      ctx.beginPath();
      ctx.moveTo(x, y - 16);
      ctx.lineTo(x + 16, y);
      ctx.lineTo(x, y + 16);
      ctx.lineTo(x - 16, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Soft fabric weave grain
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(40,25,15,0.05)';
    ctx.fillRect(0, y, 512, 2);
  }

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createWhiteCardTexture() {
  const { c, ctx } = makeCanvas(512, 640);
  // Warm ivory linen paper
  ctx.fillStyle = '#faf5eb';
  ctx.fillRect(0, 0, 512, 640);

  // Subtle warm linen fiber
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(195, 165, 130, 0.08)' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(Math.random() * 512, Math.random() * 640, 14, 1);
  }

  // Delicate minimalist gold inner border
  ctx.strokeStyle = 'rgba(186, 144, 86, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 444, 572);

  ctx.strokeStyle = 'rgba(186, 144, 86, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(46, 46, 420, 548);

  // Minimal star motif at top center
  ctx.fillStyle = '#c29248';
  ctx.beginPath();
  const cx = 256;
  const cy = 205;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 22 : 6;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Elegant Arabic calligraphic hint lines
  ctx.fillStyle = '#533c2a';
  ctx.font = '600 34px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('٣ أسابيع', 256, 305);

  ctx.fillStyle = 'rgba(92, 68, 48, 0.55)';
  ctx.font = '400 20px Cairo, sans-serif';
  ctx.fillText('دوسي عشان تفتحي الكارت', 256, 358);

  // Subtle decorative divider line
  ctx.strokeStyle = 'rgba(186, 144, 86, 0.48)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(160, 405);
  ctx.lineTo(352, 405);
  ctx.stroke();

  return finalizeTexture(c, { repeatX: 1, repeatY: 1, srgb: true });
}

export function createGlowSpriteTexture(innerColor = 'rgba(255, 224, 150, 1)', outerColor = 'rgba(255, 168, 60, 0)') {
  const { c, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, innerColor.replace(/[\d.]+\)$/, '0.68)'));
  g.addColorStop(0.65, outerColor.replace(/[\d.]+\)$/, '0.16)'));
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSnowflakeTexture() {
  const { c, ctx } = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.45, 'rgba(232, 244, 255, 0.78)');
  g.addColorStop(1, 'rgba(200, 225, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSmokeTexture() {
  const { c, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(218, 226, 240, 0.55)');
  g.addColorStop(0.55, 'rgba(182, 195, 218, 0.22)');
  g.addColorStop(1, 'rgba(150, 168, 196, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSparkleStarTexture() {
  const { c, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);

  // Soft golden core
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 56);
  g.addColorStop(0, 'rgba(255, 252, 232, 1)');
  g.addColorStop(0.25, 'rgba(255, 216, 122, 0.65)');
  g.addColorStop(1, 'rgba(255, 180, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Crisp 4-point star glint
  ctx.fillStyle = 'rgba(255, 250, 225, 0.95)';
  ctx.beginPath();
  ctx.moveTo(64, 4);
  ctx.quadraticCurveTo(67, 60, 124, 64);
  ctx.quadraticCurveTo(67, 68, 64, 124);
  ctx.quadraticCurveTo(61, 68, 4, 64);
  ctx.quadraticCurveTo(61, 60, 64, 4);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
