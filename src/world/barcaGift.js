import * as THREE from 'three';

/**
 * Builds the 3D Christmas Present inside the crimson box:
 * 1. A neatly folded FC Barcelona 2026/27 Home Jersey (Blaugrana royal blue & garnet stripes)
 *    with the BACK facing cleanly up/outward showing golden "CUBARSÍ" and squad number "5",
 *    sculpted ribbed back collar with Catalan Senyera tab, layered fabric fold sides, and woven knit bump texture.
 * 2. A cozy storybook/cartoon 3D Estadio Santiago Bernabéu match ticket resting neatly
 *    on the corner of the folded jersey (notched ticket edges, subtle sketched stadium facade,
 *    and tasteful small match-day details).
 */

function createBarcaJerseyBackTextures() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 512;
  const bctx = bc.getContext('2d');

  // --- Classic FC Barcelona Blaugrana Vertical Stripes ---
  const stripeCount = 5;
  const stripeW = 1024 / stripeCount;
  const blueCol = '#0d3685';
  const garnetCol = '#9b1838';

  for (let i = 0; i < stripeCount; i++) {
    const x0 = i * stripeW;
    const isBlue = i % 2 === 0;
    const g = ctx.createLinearGradient(x0, 0, x0 + stripeW, 0);
    if (isBlue) {
      g.addColorStop(0, '#092a6a');
      g.addColorStop(0.5, blueCol);
      g.addColorStop(1, '#092a6a');
    } else {
      g.addColorStop(0, '#7e122c');
      g.addColorStop(0.5, garnetCol);
      g.addColorStop(1, '#7e122c');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, stripeW + 1, 1024);
  }

  // Subtle athletic jersey micro-mesh knit pattern + fabric fold shading
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 1024; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, y, 1024, 2);
  }
  for (let y = 0; y < 512; y += 4) {
    bctx.fillStyle = y % 8 === 0 ? '#9c9c9c' : '#646464';
    bctx.fillRect(0, y, 512, 2);
  }

  // Soft folded fabric edge shading (gives plump 3D folded pillow depth!)
  const edgeShadeL = ctx.createLinearGradient(0, 0, 125, 0);
  edgeShadeL.addColorStop(0, 'rgba(6, 10, 26, 0.42)');
  edgeShadeL.addColorStop(1, 'rgba(6, 10, 26, 0)');
  ctx.fillStyle = edgeShadeL;
  ctx.fillRect(0, 0, 125, 1024);

  const edgeShadeR = ctx.createLinearGradient(1024, 0, 899, 0);
  edgeShadeR.addColorStop(0, 'rgba(6, 10, 26, 0.42)');
  edgeShadeR.addColorStop(1, 'rgba(6, 10, 26, 0)');
  ctx.fillStyle = edgeShadeR;
  ctx.fillRect(899, 0, 125, 1024);

  // Subtle dark-blue curved ribbed back collar band at top center
  ctx.fillStyle = '#082154';
  ctx.beginPath();
  ctx.ellipse(512, 34, 225, 72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c336';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(512, 34, 212, 62, 0, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Authentic tiny Catalan Senyera flag tab right below the back neck collar!
  const senW = 74;
  const senH = 26;
  const senX = 512 - senW / 2;
  const senY = 104;
  ctx.fillStyle = '#f5ca2f';
  ctx.fillRect(senX, senY, senW, senH);
  ctx.fillStyle = '#c81d2f';
  for (let b = 0; b < 4; b++) {
    ctx.fillRect(senX + 7 + b * 16, senY, 8, senH);
  }

  // --- BOLD GOLDEN-YELLOW "CUBARSÍ" NAME ACROSS UPPER BACK ---
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 112px "Arial Black", "Segoe UI", system-ui, sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8, 18, 48, 0.72)';
  ctx.lineWidth = 14;
  ctx.strokeText('CUBARSÍ', 512, 245);
  ctx.fillStyle = '#f7ca3e';
  ctx.fillText('CUBARSÍ', 512, 245);
  ctx.restore();

  // --- ICONIC LARGE GOLDEN-YELLOW SQUAD NUMBER "5" (Pau Cubarsí #5!) ---
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 490px "Arial Black", Impact, system-ui, sans-serif';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8, 18, 48, 0.76)';
  ctx.lineWidth = 22;
  ctx.strokeText('5', 512, 575);
  const numGrad = ctx.createLinearGradient(0, 340, 0, 810);
  numGrad.addColorStop(0, '#ffe06b');
  numGrad.addColorStop(0.5, '#f6c531');
  numGrad.addColorStop(1, '#dfa41d');
  ctx.fillStyle = numGrad;
  ctx.fillText('5', 512, 575);

  // Subtle Barcelona Modernist inner accent highlight on the number
  ctx.strokeStyle = 'rgba(255, 248, 210, 0.42)';
  ctx.lineWidth = 5;
  ctx.strokeText('5', 512, 575);
  ctx.restore();

  // Tiny authentic Barça Foundation / UNHCR style emblem near bottom hem
  ctx.save();
  ctx.fillStyle = 'rgba(255, 224, 130, 0.88)';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FC BARCELONA', 512, 910);
  ctx.restore();

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function createBernabeuTicketTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 480;
  const ctx = c.getContext('2d');

  // Cozy storybook cream-parchment ticket card stock matching the cabin aesthetic!
  const bg = ctx.createLinearGradient(0, 0, 1024, 480);
  bg.addColorStop(0, '#fffaf0');
  bg.addColorStop(1, '#f3e5cc');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 480);

  // Subtle warm paper grain lines
  ctx.fillStyle = 'rgba(175, 140, 95, 0.06)';
  for (let y = 8; y < 480; y += 12) ctx.fillRect(0, y, 1024, 1.5);

  // Elegant royal-navy & champagne-gold storybook border frame
  ctx.strokeStyle = '#1b3568';
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 22, 980, 436);

  ctx.strokeStyle = '#d4a348';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(34, 34, 956, 412);

  // Perforated vertical tear line separating main ticket from stub
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 95, 62, 0.55)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(765, 36);
  ctx.lineTo(765, 444);
  ctx.stroke();
  ctx.restore();

  // --- LEFT SIDE: Charming Storybook Cartoon Illustration of Estadio Santiago Bernabéu! ---
  ctx.save();
  const sx = 62;
  const sy = 64;
  const sw = 300;
  const sh = 352;

  // Soft evening twilight sky wash inside mini vignette
  const sky = ctx.createLinearGradient(sx, sy, sx, sy + sh);
  sky.addColorStop(0, '#1a2d57');
  sky.addColorStop(0.65, '#3b578c');
  sky.addColorStop(1, '#f4e7cf');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 16);
  ctx.fill();
  ctx.strokeStyle = '#3d2819';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Tiny cartoon golden stars & floodlight beams in twilight sky
  ctx.fillStyle = '#ffe588';
  [[105, 105], [160, 88], [260, 98], [320, 120]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Soft warm stadium floodlight glow rising behind the iconic curved Bernabéu roof
  const flood = ctx.createRadialGradient(sx + 150, sy + 205, 12, sx + 150, sy + 205, 130);
  flood.addColorStop(0, 'rgba(255, 232, 155, 0.85)');
  flood.addColorStop(1, 'rgba(255, 232, 155, 0)');
  ctx.fillStyle = flood;
  ctx.fillRect(sx + 4, sy + 4, sw - 8, sh - 8);

  // Iconic sleek curved wrap-around silver-white Estadio Santiago Bernabéu stadium bowl!
  ctx.fillStyle = '#e7edf5';
  ctx.strokeStyle = '#2d2420';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx + 24, sy + 298);
  ctx.quadraticCurveTo(sx + 18, sy + 188, sx + 74, sy + 166);
  ctx.quadraticCurveTo(sx + 150, sy + 144, sx + 228, sy + 166);
  ctx.quadraticCurveTo(sx + 282, sy + 188, sx + 276, sy + 298);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal curved louvre facade lines (signature modern Santiago Bernabéu look!)
  ctx.strokeStyle = 'rgba(42, 66, 112, 0.45)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 5; row++) {
    const ry = sy + 195 + row * 19;
    ctx.beginPath();
    ctx.moveTo(sx + 34, ry);
    ctx.quadraticCurveTo(sx + 150, ry - 14, sx + 266, ry);
    ctx.stroke();
  }

  // Warm illuminated stadium entrance arch
  ctx.fillStyle = '#f8cb6a';
  ctx.beginPath();
  ctx.roundRect(sx + 118, sy + 260, 64, 38, [18, 18, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#2d2420';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tiny cute green pitch strip / plaza base
  ctx.fillStyle = '#d9ccb2';
  ctx.fillRect(sx + 14, sy + 298, sw - 28, 36);
  ctx.restore();

  // --- CENTER: Tasteful, Subtle Match Ticket Typography (NOT oversized!) ---
  ctx.save();
  ctx.textAlign = 'center';

  // Small festive gold header
  ctx.fillStyle = '#b4802c';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('★  MATCH DAY TICKET  ★', 562, 118);

  // Subtle decorative divider
  ctx.strokeStyle = 'rgba(180, 128, 44, 0.48)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(422, 144);
  ctx.lineTo(702, 144);
  ctx.stroke();

  // Clean subtle Estadio Santiago Bernabéu title (readable up close without overpowering the ticket!)
  ctx.fillStyle = '#1b3568';
  ctx.font = '800 32px Georgia, serif';
  ctx.fillText('ESTADIO', 562, 198);
  ctx.font = '800 34px Georgia, serif';
  ctx.fillText('SANTIAGO BERNABÉU', 562, 242);

  // Cute tiny football icon divider
  ctx.fillStyle = '#8f1f2b';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText('⚽   MADRID   ⚽', 562, 296);

  // Tiny seat & gate metadata strip
  ctx.fillStyle = 'rgba(27, 53, 104, 0.08)';
  ctx.beginPath();
  ctx.roundRect(408, 332, 308, 66, 12);
  ctx.fill();
  ctx.fillStyle = '#4e3c2e';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('GATE 14  •  SEC 105  •  SEAT 05', 562, 372);
  ctx.restore();

  // --- RIGHT STUB: Vertical VIP + Mini Barcode ---
  ctx.save();
  ctx.fillStyle = '#1b3568';
  ctx.font = '800 28px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ADMIT', 882, 118);
  ctx.fillStyle = '#b4802c';
  ctx.font = '800 34px Georgia, serif';
  ctx.fillText('ONE', 882, 158);

  // Crisp decorative barcode lines
  ctx.fillStyle = '#2d2219';
  let bx = 812;
  const barWidths = [5, 2, 7, 3, 2, 6, 4, 2, 5, 3, 7, 2, 4, 6, 2, 5, 3];
  barWidths.forEach((bw, idx) => {
    if (idx % 2 === 0) {
      ctx.fillRect(bx, 196, bw * 1.4, 155);
    }
    bx += bw * 1.4 + 4;
  });

  ctx.fillStyle = '#6f553f';
  ctx.font = '600 18px monospace';
  ctx.fillText('BERN-2512-05', 882, 392);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createCubarsiJerseyAndTicket() {
  const root = new THREE.Group();
  root.name = 'CubarsiBarcaJerseyAndTicket';

  const { map: backMap, bumpMap: knitBump } = createBarcaJerseyBackTextures();
  const ticketMap = createBernabeuTicketTexture();

  // =========================================================================
  // 1. SCULPTED 3D FOLDED FC BARCELONA #5 CUBARSÍ HOME JERSEY
  // =========================================================================
  const jerseyGroup = new THREE.Group();
  jerseyGroup.name = 'FoldedBarcaJersey';
  root.add(jerseyGroup);

  const w = 0.27;
  const d = 0.33;
  const h = 0.044;

  // Main neatly folded jersey body (back face is +Y top so it displays cleanly flat & tilted!)
  const jerseyTopMat = new THREE.MeshStandardMaterial({
    map: backMap,
    bumpMap: knitBump,
    bumpScale: 0.008,
    roughness: 0.86,
    metalness: 0.02
  });
  const jerseyBlueFoldMat = new THREE.MeshStandardMaterial({
    color: '#0c3075',
    bumpMap: knitBump,
    bumpScale: 0.008,
    roughness: 0.90
  });
  const jerseyGarnetFoldMat = new THREE.MeshStandardMaterial({
    color: '#881532',
    bumpMap: knitBump,
    bumpScale: 0.008,
    roughness: 0.90
  });

  // Top crisp back-of-shirt panel (BoxGeometry index 2 = +Y top face!)
  const mainFold = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    [
      jerseyBlueFoldMat,
      jerseyBlueFoldMat,
      jerseyTopMat,
      jerseyBlueFoldMat,
      jerseyGarnetFoldMat,
      jerseyBlueFoldMat
    ]
  );
  mainFold.position.y = h / 2 + 0.012;
  mainFold.castShadow = true;
  mainFold.receiveShadow = true;
  jerseyGroup.add(mainFold);

  // Soft tucked lower folded fabric layer underneath (makes it unmistakably look like folded cloth!)
  const lowerFold = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.96, 0.016, d * 0.96),
    jerseyGarnetFoldMat
  );
  lowerFold.position.y = 0.008;
  lowerFold.castShadow = true;
  jerseyGroup.add(lowerFold);

  // Soft rounded fabric side-fold bolsters along left & right folded creases
  const sideCreaseGeo = new THREE.CylinderGeometry(h * 0.48, h * 0.48, d * 0.98, 12);
  sideCreaseGeo.rotateX(Math.PI / 2);
  const creaseL = new THREE.Mesh(sideCreaseGeo, jerseyBlueFoldMat);
  creaseL.position.set(-w / 2, h / 2 + 0.012, 0);
  const creaseR = new THREE.Mesh(sideCreaseGeo, jerseyBlueFoldMat);
  creaseR.position.set(w / 2, h / 2 + 0.012, 0);
  jerseyGroup.add(creaseL, creaseR);

  // Sculpted 3D ribbed back neck collar rim at the top edge (-Z) of the folded jersey
  const collarArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.009, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#082154', roughness: 0.85 })
  );
  collarArc.rotation.x = Math.PI / 2;
  collarArc.position.set(0, h + 0.013, -d / 2 + 0.005);
  jerseyGroup.add(collarArc);

  // =========================================================================
  // 2. COZY STORYBOOK 3D ESTADIO SANTIAGO BERNABÉU MATCH TICKET ON TOP!
  // =========================================================================
  const ticketW = 0.148;
  const ticketD = 0.070;
  const ticketH = 0.0045;

  const ticketTopMat = new THREE.MeshStandardMaterial({
    map: ticketMap,
    roughness: 0.62,
    metalness: 0.04,
    emissive: '#fff4df',
    emissiveMap: ticketMap,
    emissiveIntensity: 0.24
  });
  const ticketEdgeMat = new THREE.MeshStandardMaterial({ color: '#e6d3b1', roughness: 0.75 });

  const ticketMesh = new THREE.Mesh(
    new THREE.BoxGeometry(ticketW, ticketH, ticketD),
    [ticketEdgeMat, ticketEdgeMat, ticketTopMat, ticketEdgeMat, ticketEdgeMat, ticketEdgeMat]
  );
  ticketMesh.name = 'SantiagoBernabeuTicket';
  // Rests neatly & playfully diagonally on the lower-right corner of the folded jersey
  // leaving "CUBARSÍ" and the big golden "5" 100% uncovered and crystal clear!
  ticketMesh.position.set(0.052, h + 0.017, 0.105);
  ticketMesh.rotation.y = 0.24;
  ticketMesh.castShadow = true;
  jerseyGroup.add(ticketMesh);

  return root;
}
