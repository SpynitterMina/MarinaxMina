import * as THREE from 'three';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export function toArabicNum(n) {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);
}

/**
 * Word-wraps Arabic RTL text cleanly onto a Canvas 2D context.
 */
function drawWrappedRTL(ctx, text, cx, startY, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, startY + idx * lineHeight);
  });
  return startY + lines.length * lineHeight;
}

/**
 * Draws a subtle paper grain background for physical realism on 3D cards.
 */
function drawPaperBase(ctx, w, h, { topHex = '#fdf8ee', botHex = '#efe3cd', borderHex = 'rgba(186, 144, 84, 0.5)' } = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, topHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle deterministic linen weave fibers (no flicker between redraws)
  ctx.fillStyle = 'rgba(170, 138, 98, 0.05)';
  for (let y = 8; y < h; y += 14) {
    ctx.fillRect(0, y, w, 1.5);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let x = 12; x < w; x += 26) {
    ctx.fillRect(x, 0, 1.5, h);
  }

  // Warm inner double border
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.strokeStyle = 'rgba(186, 144, 84, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, w - 92, h - 92);
}

// =========================================================================
// 1. DIEGETIC 3D DOOR NOTE TEXTURE (Handwritten Reply + Live Countdown!)
// =========================================================================
export function createDoorNoteRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let currentReply = 'لسه شوية 👀';
  let currentSub = 'اصبري... الباب بيفتح يوم ٢٥ ديسمبر الساعة ١٢ بالليل بالظبط';

  function render(targetDateISO) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    ctx.direction = 'rtl';

    drawPaperBase(ctx, w, h, { topHex: '#fcf7ec', botHex: '#efe2cb' });

    // Little masking-tape strip at top center of the physical note
    ctx.save();
    ctx.translate(w / 2, 26);
    ctx.rotate(-0.025);
    ctx.fillStyle = 'rgba(226, 189, 126, 0.52)';
    ctx.fillRect(-75, -14, 150, 30);
    ctx.strokeStyle = 'rgba(176, 134, 72, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-75, -14, 150, 30);
    ctx.restore();

    // Small festive star mark
    ctx.fillStyle = '#9e2632';
    ctx.font = '700 34px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', w / 2, 118);

    // Handwritten main knock reply
    ctx.fillStyle = '#3b2517';
    ctx.font = '700 66px "Aref Ruqaa", Cairo, serif';
    ctx.textAlign = 'center';
    drawWrappedRTL(ctx, currentReply, w / 2, 210, w - 160, 82);

    // Subtitle
    ctx.fillStyle = '#755740';
    ctx.font = '600 32px Cairo, sans-serif';
    drawWrappedRTL(ctx, currentSub, w / 2, 332, w - 180, 48);

    // Countdown recessed paper box right on the card!
    const boxX = 110;
    const boxY = 448;
    const boxW = w - 220;
    const boxH = 196;
    ctx.fillStyle = 'rgba(94, 58, 32, 0.08)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 136, 78, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Calculate live countdown
    const target = new Date(targetDateISO).getTime();
    const diff = Math.max(0, target - Date.now());
    const days = String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0');
    const hours = String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0');
    const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0');
    const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');

    const units = [
      { val: days, label: 'يوم' },
      { val: hours, label: 'ساعة' },
      { val: mins, label: 'دقيقة' },
      { val: secs, label: 'ثانية' }
    ];

    ctx.direction = 'ltr';
    const colW = boxW / 4;
    units.forEach((u, i) => {
      const cx = boxX + colW * i + colW / 2;
      ctx.fillStyle = '#8f1f2b';
      ctx.font = '700 66px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(u.val, cx, boxY + 104);

      ctx.fillStyle = '#6f513b';
      ctx.font = '600 26px Cairo, sans-serif';
      ctx.fillText(u.label, cx, boxY + 154);

      if (i < 3) {
        ctx.fillStyle = 'rgba(120, 86, 56, 0.42)';
        ctx.font = '700 54px Cairo, sans-serif';
        ctx.fillText(':', boxX + colW * (i + 1), boxY + 98);
      }
    });

    // Bottom date whisper
    ctx.direction = 'rtl';
    ctx.fillStyle = 'rgba(116, 86, 62, 0.72)';
    ctx.font = '600 24px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('٢٥ ديسمبر • منتصف الليل', w / 2, 696);

    ctx.restore();
    texture.needsUpdate = true;
  }

  function setReply(reply, sub, targetDateISO) {
    currentReply = reply;
    currentSub = sub;
    render(targetDateISO);
  }

  return { texture, render, setReply };
}

// =========================================================================
// 2. DIEGETIC 3D BIG WHITE CARD RENDERER (12-Panel Hand-Drawn Storyboard!)
//    - Preloads /storyboard/01.png .. 12.png
//    - Live hand-scribbling zig-zag brush reveal ("اكن الحكاية مرسومة باليد")
//    - Authentic hand-inked comic speech bubbles, jagged shout bubbles & captions
// =========================================================================

// Deterministic tiny organic wobble so hand-inked comic lines feel hand-drawn without jittering!
function wobble(seed, amp = 3.2) {
  return Math.sin(seed * 12.9898) * amp;
}

function drawWobblyRectPath(ctx, x, y, w, h, radius = 22, seed = 1) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y + wobble(seed + 1, 2));
  ctx.quadraticCurveTo(x + w / 2, y + wobble(seed + 2, 3.2), x + w - r, y + wobble(seed + 3, 2));
  ctx.quadraticCurveTo(x + w + wobble(seed + 4, 2), y, x + w + wobble(seed + 5, 2), y + r);
  ctx.quadraticCurveTo(x + w + wobble(seed + 6, 3), y + h / 2, x + w + wobble(seed + 7, 2), y + h - r);
  ctx.quadraticCurveTo(x + w, y + h + wobble(seed + 8, 2), x + w - r, y + h + wobble(seed + 9, 2));
  ctx.quadraticCurveTo(x + w / 2, y + h + wobble(seed + 10, 3.2), x + r, y + h + wobble(seed + 11, 2));
  ctx.quadraticCurveTo(x + wobble(seed + 12, 2), y + h, x + wobble(seed + 13, 2), y + h - r);
  ctx.quadraticCurveTo(x + wobble(seed + 14, 3), y + h / 2, x + wobble(seed + 15, 2), y + r);
  ctx.quadraticCurveTo(x, y + wobble(seed + 16, 2), x + r, y + wobble(seed + 1, 2));
  ctx.closePath();
}

function drawShoutBurstPath(ctx, cx, cy, rx, ry, spikes = 16) {
  ctx.beginPath();
  const total = spikes * 2;
  for (let i = 0; i <= total; i++) {
    const ang = (i / total) * Math.PI * 2 - Math.PI / 2;
    const isOuter = i % 2 === 0;
    const mul = isOuter ? 1.08 + wobble(i + 3, 0.05) : 0.87 + wobble(i + 9, 0.04);
    const px = cx + Math.cos(ang) * rx * mul;
    const py = cy + Math.sin(ang) * ry * mul;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function measureWrappedLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Precompute zig-zag diagonal hand-scribble brush strokes covering (0..1, 0..1)
// so revealing any illustration looks like rapid energetic hand-sketching on paper!
const SCRIBBLE_POINTS = (() => {
  const pts = [];
  const passes = 15;
  for (let i = 0; i <= passes; i++) {
    const t = i / passes;
    // Alternate diagonal sweep from top-right across toward bottom-left
    if (i % 2 === 0) {
      pts.push([Math.min(1.18, t * 1.95 + 0.05), Math.max(-0.12, t * 1.35 - 0.32)]);
    } else {
      pts.push([Math.max(-0.15, t * 1.65 - 0.58), Math.min(1.16, t * 1.72 + 0.08)]);
    }
  }
  return pts;
})();

export function createWhiteCardRenderer(pages) {
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 1400;
  const ctx = canvas.getContext('2d');

  // Offscreen compositing buffer matching panel viewport (760 x 1220 -> matches 410x693 ratio with zero crop!)
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = 760;
  maskCanvas.height = 1220;
  const mctx = maskCanvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  // Preload all 12 sliced storyboard panel PNGs immediately so page turns are instant
  const panelImages = pages.map((p) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (mode === 'page' && pages[pageIndex] === p) {
        renderPage();
      }
    };
    img.src = p.image;
    return img;
  });

  let mode = 'cover'; // 'cover' (resting on coffee table) | 'page' (reading up close)
  let pageIndex = 0;
  let revealTime = 0; // seconds since page opened: 0..0.78 scribble reveal, 0.72..1.45 bubbles pop in!
  let skipScribble = false;

  function renderCover() {
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    ctx.direction = 'rtl';
    drawPaperBase(ctx, w, h, { topHex: '#fffcf6', botHex: '#f5ead8' });

    // Hand-inked sketchbook cover frame
    ctx.strokeStyle = 'rgba(84, 56, 36, 0.58)';
    ctx.lineWidth = 4;
    drawWobblyRectPath(ctx, 50, 50, w - 100, h - 100, 18, 7);
    ctx.stroke();

    // Little golden star emblem
    ctx.fillStyle = '#c49246';
    ctx.beginPath();
    const cx = w / 2;
    const cy = 435;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 - Math.PI / 2;
      const r = i % 2 === 0 ? 50 : 14;
      const px = cx + Math.cos(ang) * r;
      const py = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#3f2818';
    ctx.font = '700 88px "Aref Ruqaa", Cairo, serif';
    ctx.textAlign = 'center';
    ctx.fillText('مينا و مارينا', cx, 635);

    ctx.strokeStyle = 'rgba(186, 144, 86, 0.58)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx - 170, 725);
    ctx.lineTo(cx + 170, 725);
    ctx.stroke();

    ctx.fillStyle = '#78553b';
    ctx.font = '600 38px Cairo, sans-serif';
    ctx.fillText('حكاية ٣ أسابيع 🎄', cx, 815);

    ctx.restore();
    texture.needsUpdate = true;
  }

  function drawComicBubble(b, panelX, panelY, panelW, panelH, popScale, seed) {
    if (popScale <= 0.02) return;

    const bx = panelX + b.x * panelW;
    const by = panelY + b.y * panelH;
    const maxTextW = b.maxW * panelW - 46;

    ctx.save();
    ctx.direction = 'rtl';
    ctx.translate(bx, by);
    ctx.scale(popScale, popScale);

    const isFinale = b.type === 'finale';
    const isShout = b.type === 'shout';
    const isCaption = b.type === 'caption';

    const fontSize = isFinale ? 33 : isShout ? 38 : isCaption ? 44 : 36;
    const lineH = fontSize * 1.36;
    ctx.font = isCaption || isShout
      ? `700 ${fontSize}px "Aref Ruqaa", Cairo, serif`
      : `700 ${fontSize}px Cairo, sans-serif`;

    const lines = measureWrappedLines(ctx, b.text, maxTextW);
    let maxLineW = 0;
    lines.forEach((l) => {
      maxLineW = Math.max(maxLineW, ctx.measureText(l).width);
    });

    const padX = isShout ? 42 : isFinale ? 30 : 30;
    const padY = isShout ? 30 : isFinale ? 20 : 20;
    const boxW = Math.min(b.maxW * panelW, maxLineW + padX * 2);
    const boxH = lines.length * lineH + padY * 2 - 6;

    // Soft hand-drawn comic shadow offset
    ctx.save();
    ctx.translate(4, 6);
    ctx.fillStyle = 'rgba(54, 34, 20, 0.16)';
    if (isShout) {
      drawShoutBurstPath(ctx, 0, 0, boxW * 0.56, boxH * 0.64, 16);
    } else {
      drawWobblyRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, isCaption ? 12 : 26, seed);
    }
    ctx.fill();
    ctx.restore();

    // Optional comic speech tail pointing toward Mina or Marina
    if (b.tail) {
      ctx.fillStyle = isShout ? '#fff8e6' : '#fffdf8';
      ctx.strokeStyle = '#382416';
      ctx.lineWidth = 3.8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (b.tail === 'bottom') {
        ctx.moveTo(-14, boxH / 2 - 5);
        ctx.lineTo(0, boxH / 2 + 24);
        ctx.lineTo(14, boxH / 2 - 5);
      } else if (b.tail === 'bottom-right') {
        ctx.moveTo(boxW * 0.12, boxH / 2 - 5);
        ctx.lineTo(boxW * 0.24, boxH / 2 + 26);
        ctx.lineTo(boxW * 0.28, boxH / 2 - 5);
      } else if (b.tail === 'bottom-left') {
        ctx.moveTo(-boxW * 0.28, boxH / 2 - 5);
        ctx.lineTo(-boxW * 0.22, boxH / 2 + 26);
        ctx.lineTo(-boxW * 0.10, boxH / 2 - 5);
      } else if (b.tail === 'right') {
        ctx.moveTo(boxW / 2 - 5, -10);
        ctx.lineTo(boxW / 2 + 24, 6);
        ctx.lineTo(boxW / 2 - 5, 14);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Main bubble / caption fill & hand-inked outline
    if (isShout) {
      ctx.fillStyle = '#fff9e8';
      ctx.strokeStyle = '#99202b';
      ctx.lineWidth = 4.6;
      drawShoutBurstPath(ctx, 0, 0, boxW * 0.56, boxH * 0.64, 16);
      ctx.fill();
      ctx.stroke();
    } else if (isFinale) {
      ctx.fillStyle = 'rgba(255, 251, 242, 0.96)';
      ctx.strokeStyle = '#b48038';
      ctx.lineWidth = 4;
      drawWobblyRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 16, seed);
      ctx.fill();
      ctx.stroke();
    } else if (isCaption) {
      ctx.fillStyle = '#fdf6e6';
      ctx.strokeStyle = '#472f1e';
      ctx.lineWidth = 3.8;
      drawWobblyRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 10, seed);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fffdf8';
      ctx.strokeStyle = '#382416';
      ctx.lineWidth = 3.8;
      drawWobblyRectPath(ctx, -boxW / 2, -boxH / 2, boxW, boxH, 28, seed);
      ctx.fill();
      ctx.stroke();
    }

    // Crisp RTL Arabic text inside bubble!
    ctx.fillStyle = isShout ? '#8f1b28' : '#352013';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startY = -((lines.length - 1) * lineH) / 2;
    lines.forEach((line, i) => {
      ctx.fillText(line, 0, startY + i * lineH);
    });

    ctx.restore();
  }

  function renderPage() {
    const page = pages[pageIndex] || pages[0];
    const img = panelImages[pageIndex];
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.direction = 'rtl';

    // Warm ivory sketchbook paper base matching our watercolor panels seamlessly!
    drawPaperBase(ctx, w, h, { topHex: '#faf4e8', botHex: '#f5ebd8', borderHex: 'rgba(182, 140, 82, 0.38)' });

    // Subtle top margin header: panel counter (١ / ١٢) + story title
    ctx.fillStyle = '#9d6e32';
    ctx.font = '700 28px Cairo, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${toArabicNum(pageIndex + 1)} / ${toArabicNum(pages.length)}`, w - 64, 78);

    ctx.fillStyle = '#7e5d43';
    ctx.font = '700 30px "Aref Ruqaa", Cairo, serif';
    ctx.textAlign = 'left';
    ctx.fillText('حكاية مينا و مارينا', 64, 80);

    // Panel viewport rectangle inside the 3D White Card (760 x 1220)
    const panelX = 60;
    const panelY = 104;
    const panelW = w - 120; // 760
    const panelH = h - 180; // 1220

    // Fill warm cream background inside panel first so contain-fit edges blend invisibly
    ctx.save();
    drawWobblyRectPath(ctx, panelX, panelY, panelW, panelH, 16, pageIndex + 1);
    ctx.fillStyle = '#faf4e8';
    ctx.fill();
    ctx.restore();

    // --- LIVE HAND-SCRIBBLING BRUSH REVEAL ("اكن الحكاية مرسومة مش مجرد صور") ---
    const scribbleT = skipScribble ? 1 : THREE.MathUtils.clamp(revealTime / 0.78, 0, 1);

    if (img && img.complete && img.naturalWidth > 0) {
      // ZERO-CROP CONTAIN FIT! Preserves 100% of headroom, Mina's Santa hat, Marina's head, and the ribboned brick!
      // On Panel 12 finale, reserve the bottom 15% of the panel cleanly for the closing caption so the wrapped brick stays fully visible!
      const availH = page.isFinale ? panelH * 0.835 : panelH;
      const scale = Math.min(panelW / img.naturalWidth, availH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (panelW - drawW) / 2;
      const dy = page.isFinale ? 8 : (panelH - drawH) / 2;

      if (scribbleT >= 0.995) {
        ctx.save();
        drawWobblyRectPath(ctx, panelX, panelY, panelW, panelH, 16, pageIndex + 1);
        ctx.clip();
        ctx.drawImage(img, panelX + dx, panelY + dy, drawW, drawH);
        ctx.restore();
      } else {
        // Composite through diagonal hand-scribbled zig-zag marker strokes on maskCanvas!
        mctx.clearRect(0, 0, panelW, panelH);
        mctx.save();
        mctx.globalCompositeOperation = 'source-over';
        mctx.lineCap = 'round';
        mctx.lineJoin = 'round';
        mctx.strokeStyle = '#000000';
        mctx.lineWidth = 175;

        const segs = SCRIBBLE_POINTS.length - 1;
        const exact = scribbleT * segs;
        const full = Math.floor(exact);
        const frac = exact - full;

        mctx.beginPath();
        mctx.moveTo(SCRIBBLE_POINTS[0][0] * panelW, SCRIBBLE_POINTS[0][1] * panelH);
        for (let i = 1; i <= full; i++) {
          mctx.lineTo(SCRIBBLE_POINTS[i][0] * panelW, SCRIBBLE_POINTS[i][1] * panelH);
        }
        if (full < segs && frac > 0) {
          const a = SCRIBBLE_POINTS[full];
          const b = SCRIBBLE_POINTS[full + 1];
          mctx.lineTo(
            (a[0] + (b[0] - a[0]) * frac) * panelW,
            (a[1] + (b[1] - a[1]) * frac) * panelH
          );
        }
        mctx.stroke();

        mctx.globalCompositeOperation = 'source-in';
        mctx.drawImage(img, dx, dy, drawW, drawH);
        mctx.restore();

        ctx.save();
        drawWobblyRectPath(ctx, panelX, panelY, panelW, panelH, 16, pageIndex + 1);
        ctx.clip();
        ctx.drawImage(maskCanvas, panelX, panelY);

        if (full < segs) {
          const a = SCRIBBLE_POINTS[full];
          const b = SCRIBBLE_POINTS[full + 1];
          const tipX = panelX + (a[0] + (b[0] - a[0]) * frac) * panelW;
          const tipY = panelY + (a[1] + (b[1] - a[1]) * frac) * panelH;
          ctx.strokeStyle = 'rgba(68, 44, 28, 0.34)';
          ctx.lineWidth = 3.5;
          for (let s = -2; s <= 2; s++) {
            ctx.beginPath();
            ctx.moveTo(tipX - 42 + s * 12, tipY - 20 + s * 8);
            ctx.lineTo(tipX + 42 + s * 12, tipY + 20 + s * 8);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // Subtle hand-drawn watercolor paper hatching overlay (integrates art organically with the card!)
    ctx.save();
    drawWobblyRectPath(ctx, panelX, panelY, panelW, panelH, 16, pageIndex + 1);
    ctx.clip();
    ctx.strokeStyle = 'rgba(92, 62, 38, 0.045)';
    ctx.lineWidth = 2;
    for (let k = -panelH; k < panelW + panelH; k += 42) {
      ctx.beginPath();
      ctx.moveTo(panelX + k, panelY);
      ctx.lineTo(panelX + k - 160, panelY + panelH);
      ctx.stroke();
    }
    ctx.restore();

    // Hand-inked organic sketchbook panel border
    ctx.strokeStyle = '#3c2719';
    ctx.lineWidth = 4.5;
    drawWobblyRectPath(ctx, panelX, panelY, panelW, panelH, 16, pageIndex + 1);
    ctx.stroke();

    // Cute hand-drawn floating "Zzz" ink letters on Panel 03 ("و نوم")
    if (page.zzz && scribbleT > 0.6) {
      const zAlpha = THREE.MathUtils.clamp((scribbleT - 0.6) / 0.4, 0, 1);
      ctx.save();
      ctx.globalAlpha = zAlpha;
      ctx.fillStyle = '#4b3322';
      ctx.font = '700 44px Georgia, serif';
      ctx.fillText('z', panelX + panelW * 0.66, panelY + panelH * 0.46);
      ctx.font = '700 58px Georgia, serif';
      ctx.fillText('Z', panelX + panelW * 0.72, panelY + panelH * 0.39);
      ctx.font = '700 72px Georgia, serif';
      ctx.fillText('Z', panelX + panelW * 0.79, panelY + panelH * 0.31);
      ctx.restore();
    }

    // --- Animated Hand-Sketched Comic Speech Bubbles & Captions! ---
    const bubbles = page.bubbles || [];
    bubbles.forEach((b, idx) => {
      const startSec = skipScribble ? 0 : 0.62 + idx * 0.28;
      const raw = THREE.MathUtils.clamp((revealTime - startSec) / 0.32, 0, 1);
      // Playful comic pop-in spring overshoot!
      const pop = raw >= 1 ? 1 : raw <= 0 ? 0 : 1 + Math.sin(raw * Math.PI) * 0.12 - (1 - raw) * (1 - raw);
      drawComicBubble(b, panelX, panelY, panelW, panelH, pop, pageIndex * 10 + idx + 1);
    });

    // Bottom delicate progress dots across the 12 panels
    const dotY = h - 38;
    const dotSpacing = 36;
    const startX = w / 2 - ((pages.length - 1) * dotSpacing) / 2;
    pages.forEach((_, idx) => {
      const dx = startX + idx * dotSpacing;
      ctx.fillStyle = idx === pageIndex ? '#99222d' : 'rgba(130, 96, 66, 0.26)';
      ctx.beginPath();
      if (idx === pageIndex) {
        ctx.roundRect(dx - 13, dotY - 5, 26, 10, 5);
      } else {
        ctx.arc(dx, dotY, 5, 0, Math.PI * 2);
      }
      ctx.fill();
    });

    ctx.restore();
    texture.needsUpdate = true;
  }

  function showCover() {
    mode = 'cover';
    renderCover();
  }

  function showPage(idx, { instant = false } = {}) {
    mode = 'page';
    pageIndex = Math.max(0, Math.min(pages.length - 1, idx));
    skipScribble = instant;
    revealTime = instant ? 2.5 : 0;
    renderPage();
  }

  function update(dt) {
    if (mode === 'page' && revealTime < 1.65) {
      revealTime += dt;
      renderPage();
    }
  }

  function refresh() {
    if (mode === 'cover') renderCover();
    else renderPage();
  }

  renderCover();
  return {
    texture,
    showCover,
    showPage,
    update,
    refresh,
    getPageIndex: () => pageIndex
  };
}

// =========================================================================
// 3. DIEGETIC 3D SINGLE-SIDED GIFT TAG RENDERER ("From Mina to Marina / عشان تعرفي اني طيب")
// =========================================================================
export function createGiftTagRenderers(giftTagConfig) {
  function makeFace(drawFn) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 1024;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const render = () => {
      drawFn(ctx, c.width, c.height);
      tex.needsUpdate = true;
    };
    render();
    return { texture: tex, render };
  }

  const front = makeFace((ctx, w, h) => {
    ctx.save();
    drawPaperBase(ctx, w, h, { topHex: '#fdf8ee', botHex: '#f1e3ca' });

    // Tag string hole eyelet at top center
    ctx.fillStyle = '#241710';
    ctx.beginPath();
    ctx.arc(w / 2, 92, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d4a65a';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Warm festive star emblem
    ctx.fillStyle = '#99222d';
    ctx.font = '700 72px serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', w / 2, 285);

    // Line 1: From Mina to Marina (LTR elegant warm serif)
    ctx.direction = 'ltr';
    ctx.fillStyle = '#8b5e2b';
    ctx.font = '700 46px Georgia, "Times New Roman", serif';
    ctx.fillText(giftTagConfig.enLine || 'From Mina to Marina', w / 2, 435);

    // Delicate golden ornamental divider
    ctx.strokeStyle = 'rgba(186, 144, 86, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 150, 518);
    ctx.lineTo(w / 2 + 150, 518);
    ctx.stroke();

    // Line 2: عشان تعرفي اني طيب (RTL warm Arabic calligraphy)
    ctx.direction = 'rtl';
    ctx.fillStyle = '#3b2416';
    ctx.font = '700 76px "Aref Ruqaa", Cairo, serif';
    drawWrappedRTL(ctx, giftTagConfig.arLine || 'عشان تعرفي اني طيب', w / 2, 645, w - 120, 96);

    // Subtle bottom festive flourish
    ctx.fillStyle = 'rgba(153, 34, 45, 0.72)';
    ctx.font = '700 38px serif';
    ctx.fillText('❄   ✦   ❄', w / 2, h - 115);

    ctx.restore();
  });

  const back = makeFace((ctx, w, h) => {
    drawPaperBase(ctx, w, h, { topHex: '#f7eedc', botHex: '#ece0c8' });
  });

  return {
    frontTexture: front.texture,
    backTexture: back.texture,
    refresh() {
      front.render();
      back.render();
    }
  };
}
