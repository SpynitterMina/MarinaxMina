import * as THREE from 'three';

/**
 * Builds a charming stylized 3D miniature vinyl-toy figurine modeled after the user's
 * solo Christmas Bitmoji photo:
 * - Playful thinking pose: right hand resting under chin, left hand on hip
 * - Raised skeptical eyebrow & sideways glance thinking expression
 * - Drooping crimson Santa hat with fluffy white fur brim & pom-pom
 * - Black Christmas sweater with exact pixel-art Christmas tree + gifts on chest,
 *   crimson collar/hem/cuffs, and white-red-black forearm stripes
 * - Cream pleated wide-leg trousers with tiny green thigh badge
 * - Chunky white low-top sneakers on a miniature collectible wooden stand
 */

function createFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm peach-tan skin base
  const skinGrad = ctx.createRadialGradient(256, 256, 40, 256, 256, 260);
  skinGrad.addColorStop(0, '#f3cca6');
  skinGrad.addColorStop(0.7, '#e7ba90');
  skinGrad.addColorStop(1, '#d8a57a');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Back & sides dark short hair wrap (for UV edges around back/sides of sphere)
  ctx.fillStyle = '#1d1b1d';
  ctx.fillRect(0, 0, 122, 512);
  ctx.fillRect(390, 0, 122, 512);
  ctx.fillRect(0, 0, 512, 128);
  // Neat sideburn tapers beside cheeks
  ctx.beginPath();
  ctx.moveTo(118, 120);
  ctx.lineTo(148, 130);
  ctx.lineTo(136, 245);
  ctx.lineTo(118, 260);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(394, 120);
  ctx.lineTo(364, 130);
  ctx.lineTo(376, 245);
  ctx.lineTo(394, 260);
  ctx.closePath();
  ctx.fill();

  // Subtle warm cheek blush
  const blushL = ctx.createRadialGradient(196, 296, 4, 196, 296, 42);
  blushL.addColorStop(0, 'rgba(222, 124, 98, 0.25)');
  blushL.addColorStop(1, 'rgba(222, 124, 98, 0)');
  ctx.fillStyle = blushL;
  ctx.fillRect(150, 250, 95, 95);

  const blushR = ctx.createRadialGradient(316, 296, 4, 316, 296, 42);
  blushR.addColorStop(0, 'rgba(222, 124, 98, 0.25)');
  blushR.addColorStop(1, 'rgba(222, 124, 98, 0)');
  ctx.fillStyle = blushR;
  ctx.fillRect(270, 250, 95, 95);

  // --- Eyebrows (iconic thinking expression!) ---
  // Viewer-left (his right): slightly lowered & furrowed
  ctx.fillStyle = '#1b1817';
  ctx.beginPath();
  ctx.moveTo(166, 212);
  ctx.quadraticCurveTo(202, 200, 232, 208);
  ctx.quadraticCurveTo(202, 214, 166, 224);
  ctx.closePath();
  ctx.fill();

  // Viewer-right (his left): arched high & playful!
  ctx.beginPath();
  ctx.moveTo(274, 196);
  ctx.quadraticCurveTo(312, 174, 348, 196);
  ctx.quadraticCurveTo(312, 190, 274, 208);
  ctx.closePath();
  ctx.fill();

  // --- Expressive Almond Eyes glancing sideways to viewer-right ---
  function drawEye(cx, cy, squint = 0) {
    ctx.save();
    // White sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy + 2);
    ctx.quadraticCurveTo(cx, cy - 22 + squint, cx + 32, cy - 2);
    ctx.quadraticCurveTo(cx, cy + 16, cx - 32, cy + 2);
    ctx.closePath();
    ctx.fill();

    // Clip to eye interior for iris
    ctx.save();
    ctx.clip();
    // Dark brown iris shifted slightly viewer-right (thinking sideways glance)
    ctx.fillStyle = '#2d1c14';
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 1, 14, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#0e0907';
    ctx.beginPath();
    ctx.arc(cx + 9, cy - 1, 7, 0, Math.PI * 2);
    ctx.fill();
    // Glossy catchlight dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + 13, cy - 6, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp upper eyelid outline
    ctx.strokeStyle = '#1a1412';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 33, cy + 2);
    ctx.quadraticCurveTo(cx, cy - 23 + squint, cx + 33, cy - 2);
    ctx.stroke();

    // Delicate lower lash contour
    ctx.strokeStyle = 'rgba(72, 46, 34, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy + 4);
    ctx.quadraticCurveTo(cx, cy + 15, cx + 26, cy + 2);
    ctx.stroke();
    ctx.restore();
  }

  drawEye(202, 246, 5); // slightly narrowed thinking right eye
  drawEye(308, 240, 0); // wide expressive arched left eye

  // Subtle nose bridge shading
  ctx.strokeStyle = 'rgba(165, 110, 74, 0.45)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 250);
  ctx.quadraticCurveTo(252, 286, 247, 302);
  ctx.quadraticCurveTo(256, 308, 265, 302);
  ctx.stroke();

  // --- Cute Pursed Thinking Mouth (slightly tilted off-center!) ---
  ctx.strokeStyle = '#a4644e';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(228, 348);
  ctx.quadraticCurveTo(252, 341, 272, 346);
  ctx.stroke();

  // Subtle lower lip shadow
  ctx.strokeStyle = 'rgba(150, 88, 68, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(238, 358);
  ctx.quadraticCurveTo(252, 363, 264, 357);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSweaterTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep charcoal-black knitted sweater body
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle knit stitch texture
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < 512; y += 8) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Crimson red crewneck collar band at top
  ctx.fillStyle = '#b41e2b';
  ctx.fillRect(0, 0, 512, 46);

  // Crimson red ribbed hem band at bottom
  ctx.fillStyle = '#b41e2b';
  ctx.fillRect(0, 444, 512, 68);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < 512; x += 14) {
    ctx.fillRect(x, 444, 4, 68);
  }

  // --- EXACT PIXEL-ART CHRISTMAS TREE + PRESENTS centered on front chest (u=0.5 -> x=256) ---
  const px = 11; // pixel block size
  const ox = 256;
  const oy = 96;

  function block(gx, gy, color) {
    ctx.fillStyle = color;
    ctx.fillRect(ox + gx * px - px / 2, oy + gy * px, px - 0.5, px - 0.5);
  }

  // Yellow pixel star on top
  block(0, 0, '#ffe34d');
  block(-1, 1, '#ffd426');
  block(0, 1, '#fff38a');
  block(1, 1, '#ffd426');
  block(0, 2, '#ffd426');

  // Layered pixel pine tree rows
  const treeRows = [
    [-1, 1],
    [-2, 2],
    [-1, 1],
    [-3, 3],
    [-4, 4],
    [-2, 2],
    [-4, 4],
    [-5, 5],
    [-6, 6],
    [-3, 3],
    [-5, 5],
    [-7, 7],
    [-8, 8],
    [-7, 7]
  ];
  treeRows.forEach(([minX, maxX], rowIdx) => {
    const gy = 3 + rowIdx;
    for (let x = minX; x <= maxX; x++) {
      const shade = (x + gy) % 3 === 0 ? '#2f7a38' : '#1f5e28';
      block(x, gy, shade);
    }
  });

  // Colorful pixel ornaments on the tree
  [
    [0, 5, '#e83434'], [-2, 8, '#ffd447'], [2, 9, '#4ea8ff'],
    [-3, 11, '#e83434'], [1, 12, '#ffd447'], [4, 13, '#e83434'],
    [-4, 14, '#4ea8ff'], [0, 15, '#ff8f3a'], [5, 15, '#ffd447']
  ].forEach(([gx, gy, col]) => block(gx, gy, col));

  // Brown tree trunk
  for (let gx = -1; gx <= 1; gx++) {
    block(gx, 17, '#6b3e24');
    block(gx, 18, '#532d18');
  }

  // Pixel gift boxes clustered beneath the tree (green left, blue mid-left, red mid, green right!)
  function drawPixelGift(startX, startY, w, h, boxCol, ribCol) {
    for (let dx = 0; dx < w; dx++) {
      for (let dy = 0; dy < h; dy++) {
        const isRib = dx === Math.floor(w / 2) || dy === Math.floor(h / 2);
        block(startX + dx, startY + dy, isRib ? ribCol : boxCol);
      }
    }
  }
  drawPixelGift(-8, 16, 4, 5, '#3da832', '#f7f7f7'); // green gift left
  drawPixelGift(-4, 18, 4, 5, '#2b67d8', '#f7f7f7'); // blue gift mid-left
  drawPixelGift(1, 19, 4, 5, '#c9232f', '#ffd761');  // red gift mid-right
  drawPixelGift(5, 16, 4, 5, '#3da832', '#f7f7f7');  // green gift right

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSleeveTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Black sweater sleeve with bold white, crimson-red, white stripes on lower forearm + red cuff!
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(0, 0, 256, 256);

  // TubeGeometry U runs along sleeve length from 0 (shoulder) -> 1 (wrist)!
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(142, 0, 22, 256); // bold white band
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(164, 0, 14, 256); // black gap
  ctx.fillStyle = '#be202e';
  ctx.fillRect(178, 0, 22, 256); // bold red band
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(200, 0, 14, 256); // black gap
  ctx.fillStyle = '#f2f2f2';
  ctx.fillRect(214, 0, 14, 256); // thin white band
  ctx.fillStyle = '#be202e';
  ctx.fillRect(228, 0, 28, 256); // red wrist cuff!

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createMiniToyFigurine() {
  const root = new THREE.Group();
  root.name = 'MiniBitmojiToyFigurine';

  const faceTex = createFaceTexture();
  const sweaterTex = createSweaterTexture();
  const sleeveTex = createSleeveTexture();

  // Materials (smooth matte-satin collectible vinyl toy finish!)
  const skinMat = new THREE.MeshStandardMaterial({ color: '#ecc098', roughness: 0.52, metalness: 0.02 });
  const headMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.48, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1b191b', roughness: 0.72 });
  const sweaterMat = new THREE.MeshStandardMaterial({ map: sweaterTex, roughness: 0.82 });
  const sleeveMat = new THREE.MeshStandardMaterial({ map: sleeveTex, roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#d7c8b0', roughness: 0.86 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#f4f6f8', roughness: 0.42, metalness: 0.04 });
  const soleMat = new THREE.MeshStandardMaterial({ color: '#dce0e6', roughness: 0.65 });
  const hatRedMat = new THREE.MeshStandardMaterial({ color: '#bf1826', roughness: 0.78 });
  const hatFurMat = new THREE.MeshStandardMaterial({ color: '#f7f8fa', roughness: 0.96 });
  const standWoodMat = new THREE.MeshStandardMaterial({ color: '#3b2113', roughness: 0.45, metalness: 0.12 });
  const standGoldMat = new THREE.MeshStandardMaterial({ color: '#dfb15c', roughness: 0.28, metalness: 0.82 });

  // --- 1. Sleek Round Collectible Toy Pedestal Stand ---
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.012, 24), standWoodMat);
  stand.position.y = 0.006;
  stand.castShadow = true;
  stand.receiveShadow = true;
  root.add(stand);

  const standTrim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0028, 8, 28), standGoldMat);
  standTrim.rotation.x = Math.PI / 2;
  standTrim.position.y = 0.012;
  root.add(standTrim);

  // Figure group resting cleanly on top of the stand (total height ~0.23m)
  const fig = new THREE.Group();
  fig.position.y = 0.012;
  root.add(fig);

  // --- 2. Chunky White Low-Top Sneakers ---
  function makeSneaker(x, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.007, 0.046), soleMat);
    sole.position.set(0, 0.0035, 0.006);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 6, 10), shoeMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.06, 0.92, 0.88);
    upper.position.set(0, 0.012, 0.008);
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.014, 0.02), shoeMat);
    heel.position.set(0, 0.013, -0.005);
    g.add(sole, upper, heel);
    return g;
  }
  fig.add(makeSneaker(-0.020, 0.002, -0.22)); // his right foot (viewer-left)
  fig.add(makeSneaker(0.019, 0.006, 0.14));   // his left foot (viewer-right)

  // --- 3. Wide-Leg Cream Pleated Trousers + Tiny Green Thigh Patch ---
  const hipBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.033, 0.026, 14), pantsMat);
  hipBlock.scale.set(1.12, 1, 0.78);
  hipBlock.position.set(0, 0.088, 0);
  fig.add(hipBlock);

  function makePantLeg(xTop, xBot, zBot) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.082, 12), pantsMat);
    leg.position.set((xTop + xBot) / 2, 0.048, zBot / 2);
    leg.rotation.z = (xBot - xTop) * 4.5;
    leg.castShadow = true;
    // Subtle front pleat crease strip
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.076, 0.004), new THREE.MeshStandardMaterial({ color: '#c4b39a', roughness: 0.9 }));
    pleat.position.set(0, 0, 0.017);
    leg.add(pleat);
    return leg;
  }
  fig.add(makePantLeg(-0.015, -0.020, 0.002));
  fig.add(makePantLeg(0.015, 0.019, 0.005));

  // Tiny green Lacoste-style rectangular badge on upper left thigh (viewer-right)
  const patch = new THREE.Mesh(
    new THREE.BoxGeometry(0.009, 0.004, 0.003),
    new THREE.MeshStandardMaterial({ color: '#2b6b47', roughness: 0.7 })
  );
  patch.position.set(0.020, 0.084, 0.025);
  fig.add(patch);

  // --- 4. Black Pixel-Art Christmas Sweater Torso ---
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.033, 0.070, 20), sweaterMat);
  // Rotate so UV seam sits at the back (-Z) and pixel Christmas tree faces cleanly forward (+Z)!
  torso.rotation.y = -Math.PI / 2;
  torso.scale.set(0.76, 1, 1.15);
  torso.position.set(0, 0.132, 0);
  torso.castShadow = true;
  fig.add(torso);

  // Rounded shoulders cap
  const shoulderCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.033, 16, 12),
    new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.82 })
  );
  shoulderCap.scale.set(1.16, 0.55, 0.76);
  shoulderCap.position.set(0, 0.163, 0);
  fig.add(shoulderCap);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.018, 12), skinMat);
  neck.position.set(0, 0.174, 0.002);
  fig.add(neck);

  // --- 5. Exact Thinking Pose Arms (Right hand under chin, Left hand on hip!) ---
  // His RIGHT arm (viewer-left, x < 0): shoulder -> bent elbow -> forearm up -> hand touching chin!
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.035, 0.160, 0.002),
    new THREE.Vector3(-0.056, 0.146, 0.014),
    new THREE.Vector3(-0.044, 0.156, 0.028),
    new THREE.Vector3(-0.018, 0.171, 0.032)
  ]);
  const rightArm = new THREE.Mesh(new THREE.TubeGeometry(rightArmCurve, 18, 0.0095, 10, false), sleeveMat);
  rightArm.castShadow = true;
  fig.add(rightArm);

  // Right hand resting playfully right under his chin!
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 10), skinMat);
  rightHand.scale.set(1.25, 0.78, 0.9);
  rightHand.position.set(-0.008, 0.173, 0.033);
  fig.add(rightHand);

  // His LEFT arm (viewer-right, x > 0): shoulder -> elbow bent out akimbo -> hand resting on hip!
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.035, 0.160, 0.002),
    new THREE.Vector3(0.058, 0.136, 0.008),
    new THREE.Vector3(0.048, 0.116, 0.016),
    new THREE.Vector3(0.028, 0.106, 0.022)
  ]);
  const leftArm = new THREE.Mesh(new THREE.TubeGeometry(leftArmCurve, 18, 0.0095, 10, false), sleeveMat);
  leftArm.castShadow = true;
  fig.add(leftArm);

  // Left hand confidently planted on hip!
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 10, 10), skinMat);
  leftHand.scale.set(1.15, 0.82, 0.85);
  leftHand.position.set(0.022, 0.105, 0.025);
  fig.add(leftHand);

  // --- 6. Expressive Sculpted Head + Ears + Nose + Hair + Drooping Santa Hat ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.214, 0.004);
  // Slight playful thinking head tilt matching the solo photo!
  headGroup.rotation.set(0.04, 0.08, 0.07);
  fig.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.037, 24, 24), headMat);
  // Rotate sphere so canvas center (u=0.5) faces cleanly forward (+Z)!
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.scale.set(0.92, 1.07, 0.95);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Sculpted cute ears on both sides
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), skinMat);
    ear.scale.set(0.55, 1.15, 0.72);
    ear.position.set(sx * 0.034, -0.002, -0.002);
    headGroup.add(ear);
  }

  // Subtle sculpted 3D nose button
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 10), skinMat);
  nose.scale.set(0.9, 1.15, 1.1);
  nose.position.set(0, -0.004, 0.034);
  headGroup.add(nose);

  // Sleek dark hair back volume peeking below Santa hat
  const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.0375, 16, 16), hairMat);
  backHair.position.set(0, 0.003, -0.006);
  backHair.scale.set(0.94, 0.98, 0.88);
  headGroup.add(backHair);

  // --- Drooping Crimson Santa Hat with Fluffy White Fur Trim & Pom-Pom! ---
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.022, -0.002);
  hatGroup.rotation.z = -0.10; // tilts playfully toward his left side (viewer-right)
  headGroup.add(hatGroup);

  // Fluffy white fur headband cuff
  const furCuff = new THREE.Mesh(new THREE.TorusGeometry(0.0355, 0.0095, 10, 22), hatFurMat);
  furCuff.rotation.x = Math.PI / 2;
  furCuff.scale.set(1.0, 1.06, 0.92);
  hatGroup.add(furCuff);

  // Extra little fluffy puffs around the white trim so it looks cozy & textured
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), hatFurMat);
    puff.position.set(Math.cos(a) * 0.035, (i % 2) * 0.002, Math.sin(a) * 0.037);
    hatGroup.add(puff);
  }

  // Curved drooping crimson Santa hat body
  const hatBaseDome = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), hatRedMat);
  hatBaseDome.scale.set(1.0, 1.15, 1.02);
  hatBaseDome.position.set(0, 0.003, 0);
  hatGroup.add(hatBaseDome);

  const hatTailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.022, 0.0),
    new THREE.Vector3(0.016, 0.044, -0.004),
    new THREE.Vector3(0.038, 0.034, -0.006),
    new THREE.Vector3(0.046, 0.008, -0.004)
  ]);
  const hatTail = new THREE.Mesh(new THREE.TubeGeometry(hatTailCurve, 14, 0.016, 10, false), hatRedMat);
  hatGroup.add(hatTail);

  // Fluffy white pom-pom hanging off the drooping tip on viewer-right!
  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 12, 12), hatFurMat);
  pomPom.position.set(0.047, 0.002, -0.003);
  hatGroup.add(pomPom);

  return root;
}
