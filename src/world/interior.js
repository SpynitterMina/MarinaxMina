import * as THREE from 'three';
import {
  createWoodTextures,
  createStoneTextures,
  createRugTexture,
  createGlowSpriteTexture,
  createSparkleStarTexture
} from './textures.js';
import { createWhiteCardRenderer, createGiftTagRenderers } from './cardCanvas.js';
import { createMiniToyFigurine } from './miniFigurine.js';
import { createBrickAndCartoonSmokeFX } from './brickFx.js';
import { createCubarsiJerseyAndTicket } from './barcaGift.js';
import { JOURNEY_CONFIG } from '../config/content.js';

/**
 * Builds the entire cozy interior living room seamlessly inside the cabin:
 * - Timber floors, exposed ceiling beams, woven hearth rug
 * - Center stone fireplace with animated dancing flames, glowing embers, flickering firelight, mantle garland & stockings
 * - Left-side lush Christmas tree with glowing fairy lights, ornaments, star topper
 * - Center coffee table with hot cocoa mug & the hero BIG WHITE CARD catching warm firelight
 * - Cozy armchair by the right window (looking out at real falling snow!)
 * - Animated Gift Box under the tree: subtle glint shimmer, untying ribbon bow, lifting lid,
 *   warm rising light cone, spinning luminous keepsake inside, and interactive small Gift Tag.
 */
export function createInteriorWorld(scene) {
  const root = new THREE.Group();
  root.name = 'InteriorWorld';
  scene.add(root);

  const floorY = 0.25;

  const floorWood = createWoodTextures({
    baseHex: '#5a351e',
    grainHex: '#351d0e',
    highlightHex: '#7c4c2c',
    plankCount: 8,
    repeatX: 3,
    repeatY: 3
  });
  const tableWood = createWoodTextures({
    baseHex: '#4f2c18',
    grainHex: '#2f180b',
    highlightHex: '#714326',
    plankCount: 5,
    repeatX: 1.5,
    repeatY: 1
  });
  const stoneTex = createStoneTextures({ repeatX: 2, repeatY: 3 });
  const rugTex = createRugTexture();
  const warmGlowTex = createGlowSpriteTexture('rgba(255, 220, 145, 1)', 'rgba(255, 145, 42, 0)');
  const fireGlowTex = createGlowSpriteTexture('rgba(255, 185, 78, 0.95)', 'rgba(255, 92, 18, 0)');
  const sparkleTex = createSparkleStarTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorWood.map,
    bumpMap: floorWood.bumpMap,
    bumpScale: 0.025,
    roughness: 0.68,
    metalness: 0.05
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.9,
    metalness: 0.04
  });
  const darkTimberMat = new THREE.MeshStandardMaterial({
    map: tableWood.map,
    bumpMap: tableWood.bumpMap,
    bumpScale: 0.02,
    roughness: 0.56,
    metalness: 0.08
  });

  // =========================================================================
  // 1. FLOOR, RUG, CEILING BEAMS & COZY AMBIENT INTERIOR FILL
  // =========================================================================
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(7.45, 6.65), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, floorY + 0.004, 0);
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Woven hearth rug in the center of the living room
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.45, 2.55),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.95 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.1, floorY + 0.012, -0.35);
  rug.receiveShadow = true;
  root.add(rug);

  // Exposed wooden ceiling tie-beams across the cozy living room
  for (const bz of [-2.1, -0.4, 1.3]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.16, 0.18), darkTimberMat);
    beam.position.set(0, 3.12, bz);
    root.add(beam);
  }

  // Soft warm ambient interior fill light (stays subtle so fireplace & tree glow are heroes)
  const roomWarmFill = new THREE.PointLight('#ffb974', 1.4, 11, 1.45);
  roomWarmFill.position.set(0.2, 2.65, 0.35);
  root.add(roomWarmFill);

  // =========================================================================
  // 2. CENTER STONE FIREPLACE (x = 0, z = -3.02)
  // =========================================================================
  const fpGroup = new THREE.Group();
  fpGroup.position.set(0, floorY, -3.02);
  root.add(fpGroup);

  // Raised stone hearth base
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 0.95), stoneMat);
  hearth.position.set(0, 0.08, 0.25);
  hearth.receiveShadow = true;
  fpGroup.add(hearth);

  // Stone surround piers & upper chimney breast
  const pierL = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.32, 0.65), stoneMat);
  pierL.position.set(-0.78, 0.72, 0.05);
  const pierR = new THREE.Mesh(new THREE.BoxGeometry(0.54, 1.32, 0.65), stoneMat);
  pierR.position.set(0.78, 0.72, 0.05);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.36, 0.65), stoneMat);
  lintel.position.set(0, 1.38, 0.05);
  const upperChimney = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.56), stoneMat);
  upperChimney.position.set(0, 2.72, 0.0);
  fpGroup.add(pierL, pierR, lintel, upperChimney);

  // Dark recessed firebox interior
  const fireboxBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 1.08, 0.14),
    new THREE.MeshStandardMaterial({ color: '#1b120e', roughness: 1 })
  );
  fireboxBack.position.set(0, 0.68, -0.18);
  fpGroup.add(fireboxBack);

  // Thick timber mantle shelf
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.12, 0.42), darkTimberMat);
  mantle.position.set(0, 1.60, 0.28);
  mantle.castShadow = true;
  mantle.receiveShadow = true;
  fpGroup.add(mantle);

  // Mantle decorations: pine garland, framed couple portrait, pillar candles, cozy stockings
  const garlandMat = new THREE.MeshStandardMaterial({ color: '#1c4a2b', roughness: 0.88 });
  for (let i = -5; i <= 5; i++) {
    const sprig = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), garlandMat);
    sprig.scale.set(1.4, 0.58, 0.80);
    // Keep center sprigs slightly lower/forward so the framed portrait sits proudly above them!
    const centerDip = Math.abs(i) <= 1 ? -0.025 : 0;
    sprig.position.set(i * 0.2, 1.655 + centerDip + Math.abs(i) * -0.004, 0.44);
    fpGroup.add(sprig);
  }

  // --- FRAMED COUPLE CHRISTMAS PORTRAIT (dead center on the fireplace mantle!) ---
  const frameGroup = new THREE.Group();
  frameGroup.name = 'MantleCouplePhotoFrame';
  // Centered on mantle shelf, subtly angled toward Stage 4 camera so it's crystal clear!
  frameGroup.position.set(0.0, 2.04, 0.30);
  frameGroup.rotation.set(-0.07, 0.08, 0);

  const photoTex = new THREE.TextureLoader().load('/images/couple-christmas-frame.jpg');
  photoTex.colorSpace = THREE.SRGBColorSpace;
  photoTex.anisotropy = 8;

  const photoW = 0.52;
  const photoH = 0.69; // exact 3:4 portrait aspect ratio!

  const frameWoodMat = new THREE.MeshStandardMaterial({
    color: '#3c2112',
    roughness: 0.42,
    metalness: 0.14
  });
  const frameGoldMat = new THREE.MeshStandardMaterial({
    color: '#e5bc66',
    roughness: 0.28,
    metalness: 0.82
  });
  const frameMatBoard = new THREE.MeshStandardMaterial({
    color: '#f8f0e0',
    roughness: 0.85
  });

  // Back wooden panel + easel kick-stand
  const frameBack = new THREE.Mesh(
    new THREE.BoxGeometry(photoW + 0.11, photoH + 0.11, 0.026),
    frameWoodMat
  );
  frameBack.castShadow = true;
  frameGroup.add(frameBack);

  const easelLeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.018), frameWoodMat);
  easelLeg.position.set(0, -0.14, -0.11);
  easelLeg.rotation.x = 0.42;
  frameGroup.add(easelLeg);

  // Cream archival inner mat border
  const innerMat = new THREE.Mesh(
    new THREE.PlaneGeometry(photoW + 0.045, photoH + 0.045),
    frameMatBoard
  );
  innerMat.position.z = 0.015;
  frameGroup.add(innerMat);

  // Crisp matte-print framed couple Christmas portrait (zero glare washout!)
  const photoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(photoW, photoH),
    new THREE.MeshStandardMaterial({
      map: photoTex,
      roughness: 0.92,
      metalness: 0.0,
      emissive: '#fff4e4',
      emissiveMap: photoTex,
      emissiveIntensity: 0.26
    })
  );
  photoPlane.position.z = 0.018;
  frameGroup.add(photoPlane);

  // Sculpted outer walnut + brushed-gold moulding strips around all 4 edges
  const fThick = 0.042;
  const fDepth = 0.042;
  const fTop = new THREE.Mesh(new THREE.BoxGeometry(photoW + 0.13, fThick, fDepth), frameWoodMat);
  fTop.position.set(0, photoH / 2 + 0.046, 0.012);
  const fBot = new THREE.Mesh(new THREE.BoxGeometry(photoW + 0.13, fThick, fDepth), frameWoodMat);
  fBot.position.set(0, -photoH / 2 - 0.046, 0.012);
  const fLeft = new THREE.Mesh(new THREE.BoxGeometry(fThick, photoH + 0.13, fDepth), frameWoodMat);
  fLeft.position.set(-photoW / 2 - 0.046, 0, 0.012);
  const fRight = new THREE.Mesh(new THREE.BoxGeometry(fThick, photoH + 0.13, fDepth), frameWoodMat);
  fRight.position.set(photoW / 2 + 0.046, 0, 0.012);

  // Inner gold inlay fillet strips
  const gThin = 0.012;
  const gTop = new THREE.Mesh(new THREE.BoxGeometry(photoW + 0.06, gThin, 0.024), frameGoldMat);
  gTop.position.set(0, photoH / 2 + 0.024, 0.02);
  const gBot = new THREE.Mesh(new THREE.BoxGeometry(photoW + 0.06, gThin, 0.024), frameGoldMat);
  gBot.position.set(0, -photoH / 2 - 0.024, 0.02);
  const gLeft = new THREE.Mesh(new THREE.BoxGeometry(gThin, photoH + 0.06, 0.024), frameGoldMat);
  gLeft.position.set(-photoW / 2 - 0.024, 0, 0.02);
  const gRight = new THREE.Mesh(new THREE.BoxGeometry(gThin, photoH + 0.06, 0.024), frameGoldMat);
  gRight.position.set(photoW / 2 + 0.024, 0, 0.02);

  frameGroup.add(fTop, fBot, fLeft, fRight, gTop, gBot, gLeft, gRight);

  // Gentle warm picture-frame illumination without specular washout
  const frameLight = new THREE.PointLight('#ffe0a8', 0.42, 2.4, 1.5);
  frameLight.position.set(0, 0.52, 0.56);
  frameGroup.add(frameLight);

  fpGroup.add(frameGroup);

  // 3 flickering cream pillar candles flanking the framed couple photo on the mantle
  const candleWaxMat = new THREE.MeshStandardMaterial({ color: '#f6ebd7', roughness: 0.65 });
  const candleFlames = [];
  for (const [cx, ch] of [[-0.82, 0.24], [-0.66, 0.16], [0.76, 0.22]]) {
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.04, ch, 12), candleWaxMat);
    candle.position.set(cx, 1.66 + ch / 2, 0.30);
    fpGroup.add(candle);

    const cFlame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: '#ffce6e',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    cFlame.position.set(cx, 1.66 + ch + 0.05, 0.30);
    cFlame.scale.set(0.16, 0.22, 1);
    fpGroup.add(cFlame);
    candleFlames.push(cFlame);
  }

  // Knitted stockings hanging from mantle
  const sockRedMat = new THREE.MeshStandardMaterial({ color: '#9c1f29', roughness: 0.92 });
  const sockTrimMat = new THREE.MeshStandardMaterial({ color: '#f3ead9', roughness: 0.95 });
  for (const sx of [-0.46, 0.46]) {
    const sock = new THREE.Group();
    sock.position.set(sx, 1.44, 0.46);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.07), sockTrimMat);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.06), sockRedMat);
    leg.position.y = -0.14;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.06), sockRedMat);
    foot.position.set(0.04, -0.26, 0);
    sock.add(cuff, leg, foot);
    fpGroup.add(sock);
  }

  // --- Firewood Logs, Glowing Embers & Animated Multi-Layer Flames ---
  const charredLogMat = new THREE.MeshStandardMaterial({
    color: '#2d1a11',
    roughness: 0.95,
    emissive: '#591604',
    emissiveIntensity: 0.45
  });
  const logConfigs = [
    { pos: [-0.14, 0.23, 0.06], rot: [0.1, 0.35, 1.48] },
    { pos: [0.16, 0.22, 0.08], rot: [-0.12, -0.4, 1.62] },
    { pos: [0.02, 0.31, 0.02], rot: [0.15, 0.1, 1.54] }
  ];
  logConfigs.forEach((lc) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.56, 8), charredLogMat);
    log.position.set(...lc.pos);
    log.rotation.set(...lc.rot);
    fpGroup.add(log);
  });

  // Glowing coal ember bed
  const emberBed = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 8),
    new THREE.MeshBasicMaterial({ color: '#ff5c16' })
  );
  emberBed.scale.set(1.35, 0.22, 0.72);
  emberBed.position.set(0, 0.18, 0.06);
  fpGroup.add(emberBed);

  // Layered glowing organic flames
  const flameSprites = [];
  const flameSpecs = [
    { x: 0, y: 0.48, z: 0.08, sx: 0.55, sy: 0.72, color: '#ff7b1c', phase: 0.0 },
    { x: -0.16, y: 0.43, z: 0.09, sx: 0.38, sy: 0.56, color: '#ff9429', phase: 1.4 },
    { x: 0.17, y: 0.42, z: 0.08, sx: 0.36, sy: 0.52, color: '#ff6d14', phase: 2.7 },
    { x: 0.02, y: 0.40, z: 0.11, sx: 0.32, sy: 0.45, color: '#ffe184', phase: 0.8 }
  ];
  flameSpecs.forEach((fs) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: fireGlowTex,
        color: fs.color,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sp.position.set(fs.x, fs.y, fs.z);
    sp.scale.set(fs.sx, fs.sy, 1);
    fpGroup.add(sp);
    flameSprites.push({ sprite: sp, base: fs });
  });

  // Rising glowing fire sparks inside hearth
  const sparks = [];
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Mesh(
      new THREE.SphereGeometry(0.012, 5, 5),
      new THREE.MeshBasicMaterial({ color: '#ffd36b' })
    );
    fpGroup.add(sp);
    sparks.push({
      mesh: sp,
      age: Math.random(),
      speed: 0.45 + Math.random() * 0.5,
      x0: (Math.random() - 0.5) * 0.46,
      z0: 0.04 + Math.random() * 0.14
    });
  }

  // Hero Dynamic Flickering Firelight illuminating the living room & White Card!
  const fireLight = new THREE.PointLight('#ff8f34', 6.8, 13.5, 1.55);
  fireLight.position.set(0, 0.86, 0.62);
  fireLight.castShadow = true;
  fireLight.shadow.mapSize.set(1024, 1024);
  fireLight.shadow.bias = -0.0005;
  fireLight.shadow.normalBias = 0.04;
  fpGroup.add(fireLight);

  // Secondary soft amber bounce light aimed toward the coffee table & white card
  const tableFireBounce = new THREE.PointLight('#ffab52', 1.85, 6.2, 1.5);
  tableFireBounce.position.set(0.1, 1.12, -1.15);
  root.add(tableFireBounce);

  // =========================================================================
  // 3. CHRISTMAS TREE ON LEFT OF FIREPLACE (x = -2.18, z = -2.05)
  // =========================================================================
  const treeGroup = new THREE.Group();
  treeGroup.name = 'ChristmasTree';
  treeGroup.position.set(-2.18, floorY, -2.05);
  root.add(treeGroup);

  // Woven tree skirt & trunk
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.85, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: '#7a1f28', roughness: 0.95 })
  );
  skirt.position.y = 0.03;
  skirt.receiveShadow = true;
  treeGroup.add(skirt);

  const treeTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.55, 10),
    new THREE.MeshStandardMaterial({ color: '#3b2113', roughness: 0.95 })
  );
  treeTrunk.position.y = 0.28;
  treeGroup.add(treeTrunk);

  // Lush multi-tiered layered spruce foliage (fits cleanly under the 3.12m ceiling rafters!)
  const spruceColors = ['#123822', '#17432a', '#1b4d30', '#143c25'];
  const tierCount = 7;
  for (let t = 0; t < tierCount; t++) {
    const progress = t / (tierCount - 1);
    const radius = 0.98 * (1 - progress * 0.76);
    const height = 0.62 - progress * 0.14;
    const y = 0.56 + t * 0.255;

    const foliageMat = new THREE.MeshStandardMaterial({
      color: spruceColors[t % spruceColors.length],
      roughness: 0.88,
      metalness: 0.02
    });
    const tier = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 12), foliageMat);
    tier.position.y = y;
    tier.rotation.y = t * 0.55;
    tier.castShadow = true;
    tier.receiveShadow = true;
    treeGroup.add(tier);
  }

  // Spiral Warm Fairy Lights & Glossy Ornaments nestled directly on the pine boughs
  const treeLights = [];
  const ornamentPalette = [
    new THREE.MeshStandardMaterial({ color: '#c41e2e', roughness: 0.18, metalness: 0.55 }), // ruby red
    new THREE.MeshStandardMaterial({ color: '#e5b85c', roughness: 0.2, metalness: 0.82 }),  // warm gold
    new THREE.MeshStandardMaterial({ color: '#f4e7d2', roughness: 0.24, metalness: 0.35 })  // pearl champagne
  ];

  const spiralSteps = 56;
  for (let i = 0; i < spiralSteps; i++) {
    const t = i / (spiralSteps - 1); // 0 bottom .. 1 top
    const angle = t * Math.PI * 10.5;
    const y = 0.44 + t * 1.72;
    const r = 0.88 * (1 - t * 0.82) + 0.02;
    const lx = Math.cos(angle) * r;
    const lz = Math.sin(angle) * r;

    // Fairy bulb + soft warm halo
    const bulbCol = i % 3 === 0 ? '#ffe7a6' : '#ffbf5e';
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 6, 6),
      new THREE.MeshBasicMaterial({ color: bulbCol })
    );
    bulb.position.set(lx, y, lz);
    treeGroup.add(bulb);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: bulbCol,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    halo.position.set(lx * 1.02, y, lz * 1.02);
    halo.scale.set(0.22, 0.22, 1);
    treeGroup.add(halo);
    treeLights.push({ halo, phase: i * 0.45 });

    // Every 3rd step nestle a glossy spherical ornament snugly inside the foliage silhouette
    if (i % 3 === 1 && t < 0.88) {
      const ornR = r * 0.90;
      const orn = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 12, 12),
        ornamentPalette[i % ornamentPalette.length]
      );
      orn.position.set(Math.cos(angle + 0.35) * ornR, y - 0.03, Math.sin(angle + 0.35) * ornR);
      treeGroup.add(orn);
    }
  }

  // Radiant Golden Star Topper (cleanly 45cm below ceiling beams)
  const starTopper = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.135, 0),
    new THREE.MeshStandardMaterial({
      color: '#ffe08a',
      emissive: '#ffbe4f',
      emissiveIntensity: 1.4,
      roughness: 0.2,
      metalness: 0.8
    })
  );
  starTopper.scale.set(1, 1.32, 0.42);
  starTopper.position.set(0, 2.38, 0);
  treeGroup.add(starTopper);

  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: '#ffda7a',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  starHalo.position.set(0, 2.38, 0);
  starHalo.scale.set(0.86, 0.86, 1);
  treeGroup.add(starHalo);

  // Soft warm glow from tree fairy lights
  const treePointLight = new THREE.PointLight('#ffc86b', 2.1, 6.2, 1.6);
  treePointLight.position.set(-1.6, floorY + 1.45, -1.6);
  root.add(treePointLight);

  // =========================================================================
  // 4. CENTER COFFEE TABLE + STEAMING COCOA + BIG WHITE CARD (x=0.12, z=-0.12)
  // =========================================================================
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0.12, floorY, -0.12);
  root.add(tableGroup);

  const tableTopY = 0.47;
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.78), darkTimberMat);
  tableTop.position.y = tableTopY;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  tableGroup.add(tableTop);

  // Lower shelf
  const tableShelf = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.035, 0.62), darkTimberMat);
  tableShelf.position.y = 0.16;
  tableGroup.add(tableShelf);

  // 4 tapered wooden table legs
  for (const lx of [-0.56, 0.56]) {
    for (const lz of [-0.30, 0.30]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, tableTopY, 0.065), darkTimberMat);
      leg.position.set(lx, tableTopY / 2, lz);
      leg.castShadow = true;
      tableGroup.add(leg);
    }
  }

  // Cozy ceramic mug of hot cocoa placed neatly on the front-left of the coffee table
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.46, tableTopY + 0.03, 0.16);
  const mugBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.046, 0.105, 16),
    new THREE.MeshStandardMaterial({ color: '#8f252e', roughness: 0.35 })
  );
  mugBody.position.y = 0.052;
  const cocoaTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.046, 14),
    new THREE.MeshStandardMaterial({ color: '#3b1e12', roughness: 0.25 })
  );
  cocoaTop.rotation.x = -Math.PI / 2;
  cocoaTop.position.y = 0.096;
  const mugHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.032, 0.008, 8, 14, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#8f252e', roughness: 0.35 })
  );
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.05, 0.055, 0);
  mugGroup.add(mugBody, cocoaTop, mugHandle);
  tableGroup.add(mugGroup);

  // --- MINIATURE 3D COLLECTIBLE TOY FIGURINE on the front-right side of the coffee table! ---
  const miniFigurine = createMiniToyFigurine();
  miniFigurine.position.set(0.31, tableTopY + 0.03, 0.23);
  miniFigurine.rotation.y = -0.26; // angled warmly toward her eyes with clean mobile margin!
  miniFigurine.scale.setScalar(1.16);
  tableGroup.add(miniFigurine);

  // Soft warm accent light giving crisp contrast on his thinking face, pixel sweater & gift behind him
  const figurineKeyLight = new THREE.PointLight('#ffe5ba', 0.52, 1.8, 1.45);
  figurineKeyLight.position.set(0.34, tableTopY + 0.48, 0.32);
  tableGroup.add(figurineKeyLight);

  // Small table candle on the left-back side of the table
  const tCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.038, 0.12, 12), candleWaxMat);
  tCandle.position.set(-0.46, tableTopY + 0.09, -0.16);
  const tFlame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: '#ffd275',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  tFlame.position.set(-0.46, tableTopY + 0.18, -0.16);
  tFlame.scale.set(0.15, 0.20, 1);
  tableGroup.add(tCandle, tFlame);
  candleFlames.push(tFlame);

  // --- HERO BIG WHITE CARD resting on coffee table -> flies up to camera with 12-panel comic! ---
  const whiteCardRenderer = createWhiteCardRenderer(JOURNEY_CONFIG.whiteCardPages);
  const whiteCardBasePos = new THREE.Vector3(-0.02, floorY + tableTopY + 0.04, -0.06);
  const whiteCardBaseQuat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-Math.PI / 2, 0, -0.10)
  );

  const whiteCardGroup = new THREE.Group();
  whiteCardGroup.name = 'HeroWhiteCard';
  whiteCardGroup.position.copy(whiteCardBasePos);
  whiteCardGroup.quaternion.copy(whiteCardBaseQuat);
  root.add(whiteCardGroup);

  const whiteCardFrontMat = new THREE.MeshStandardMaterial({
    map: whiteCardRenderer.texture,
    color: '#fffcf7',
    roughness: 0.56,
    metalness: 0.02,
    emissive: '#fff2de',
    emissiveMap: whiteCardRenderer.texture,
    emissiveIntensity: 0.42
  });
  const whiteCardEdgeMat = new THREE.MeshStandardMaterial({ color: '#ece0cc', roughness: 0.72 });

  // Card lies flat when rotated -PI/2 around X (exact 880x1400 aspect ratio for zero panel cropping!)
  const whiteCardW = 0.33;
  const whiteCardH = 0.525;
  const whiteCardMesh = new THREE.Mesh(
    new THREE.BoxGeometry(whiteCardW, whiteCardH, 0.01),
    [
      whiteCardEdgeMat,
      whiteCardEdgeMat,
      whiteCardEdgeMat,
      whiteCardEdgeMat,
      whiteCardFrontMat,
      whiteCardEdgeMat
    ]
  );
  whiteCardMesh.castShadow = true;
  whiteCardMesh.receiveShadow = false;
  whiteCardMesh.userData.interactive = 'whiteCard';
  whiteCardGroup.add(whiteCardMesh);

  // Attach 3D tumbling clay brick & vintage cartoon smoke cloud right onto the White Card!
  const brickFx = createBrickAndCartoonSmokeFX();
  whiteCardGroup.add(brickFx.root);

  // Subtle warm breathing aura on the white card when resting on the table
  const cardGlowHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: '#ffcf86',
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  cardGlowHalo.position.set(0, 0, 0.05);
  cardGlowHalo.scale.set(0.82, 0.82, 1);
  whiteCardGroup.add(cardGlowHalo);

  // =========================================================================
  // 5. COZY ARMCHAIR BY THE RIGHT WINDOW (grounded with turned wood legs!)
  // =========================================================================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(2.48, floorY, -1.35);
  chairGroup.rotation.y = -0.78;
  const velvetMat = new THREE.MeshStandardMaterial({ color: '#5c2429', roughness: 0.9 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.80), velvetMat);
  seat.position.y = 0.34;
  seat.castShadow = true;
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 0.20), velvetMat);
  backrest.position.set(0, 0.70, -0.31);
  backrest.castShadow = true;
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.78), velvetMat);
  armL.position.set(-0.42, 0.48, 0);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.78), velvetMat);
  armR.position.set(0.42, 0.48, 0);
  // 4 grounded wooden chair legs
  for (const lx of [-0.36, 0.36]) {
    for (const lz of [-0.32, 0.32]) {
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.24, 8), darkTimberMat);
      cLeg.position.set(lx, 0.12, lz);
      cLeg.castShadow = true;
      chairGroup.add(cLeg);
    }
  }
  const throwBlanket = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.40, 0.40),
    new THREE.MeshStandardMaterial({ color: '#e8dcc8', roughness: 0.95 })
  );
  throwBlanket.position.set(0.44, 0.48, 0.12);
  chairGroup.add(seat, backrest, armL, armR, throwBlanket);
  root.add(chairGroup);

  // =========================================================================
  // 6. THE GIFT IN FRONT OF THE CHRISTMAS TREE (x = -1.24, z = -0.92 — ZERO tree clipping!)
  // =========================================================================
  const giftWorldPos = new THREE.Vector3(-1.24, floorY + 0.02, -0.92);
  const giftGroup = new THREE.Group();
  giftGroup.name = 'ChristmasGift';
  giftGroup.position.copy(giftWorldPos);
  giftGroup.rotation.y = 0.58;
  root.add(giftGroup);

  const boxW = 0.40;
  const boxH = 0.30;
  const boxD = 0.40;

  const boxMat = new THREE.MeshStandardMaterial({
    color: '#8f1b28',
    roughness: 0.52,
    metalness: 0.08
  });
  const boxInsideMat = new THREE.MeshStandardMaterial({
    color: '#3a0b12',
    roughness: 0.85,
    side: THREE.BackSide
  });
  const satinGoldMat = new THREE.MeshStandardMaterial({
    color: '#ecc268',
    roughness: 0.26,
    metalness: 0.72
  });

  // Hollow open-top box base (5 sides so light & gift emerge from inside)
  const boxBase = new THREE.Group();
  const wallT = 0.02;
  const bBottom = new THREE.Mesh(new THREE.BoxGeometry(boxW, wallT, boxD), boxMat);
  bBottom.position.y = wallT / 2;
  const bFront = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), boxMat);
  bFront.position.set(0, boxH / 2, boxD / 2 - wallT / 2);
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), boxMat);
  bBack.position.set(0, boxH / 2, -boxD / 2 + wallT / 2);
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), boxMat);
  bLeft.position.set(-boxW / 2 + wallT / 2, boxH / 2, 0);
  const bRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), boxMat);
  bRight.position.set(boxW / 2 - wallT / 2, boxH / 2, 0);

  const ribFrontBack = new THREE.Mesh(new THREE.BoxGeometry(0.064, boxH + 0.004, boxD + 0.008), satinGoldMat);
  ribFrontBack.position.y = boxH / 2;
  const ribLeftRight = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.008, boxH + 0.004, 0.064), satinGoldMat);
  ribLeftRight.position.y = boxH / 2;

  [bBottom, bFront, bBack, bLeft, bRight, ribFrontBack, ribLeftRight].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.interactive = 'giftBox';
    boxBase.add(m);
  });
  const liner = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.04, boxH - 0.03, boxD - 0.04), boxInsideMat);
  liner.position.y = boxH / 2;
  boxBase.add(liner);
  giftGroup.add(boxBase);

  // --- Separate Animated Gift Lid + Untying Satin Ribbon Bow ---
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, boxH + 0.02, 0);
  const lidTop = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.04, 0.068, boxD + 0.04), boxMat);
  lidTop.castShadow = true;
  lidTop.userData.interactive = 'giftBox';
  const lidRibA = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.074, boxD + 0.048), satinGoldMat);
  const lidRibB = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.048, 0.074, 0.068), satinGoldMat);
  lidRibA.userData.interactive = 'giftBox';
  lidRibB.userData.interactive = 'giftBox';
  lidGroup.add(lidTop, lidRibA, lidRibB);

  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.052, 0);
  const bowLoops = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.016, 10, 18), satinGoldMat);
    loop.position.set(Math.cos(ang) * 0.052, 0.032, Math.sin(ang) * 0.052);
    loop.rotation.y = -ang;
    loop.rotation.x = 0.55;
    loop.userData.interactive = 'giftBox';
    bowGroup.add(loop);
    bowLoops.push({ mesh: loop, ang });
  }
  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), satinGoldMat);
  bowKnot.position.y = 0.024;
  bowGroup.add(bowKnot);
  lidGroup.add(bowGroup);
  giftGroup.add(lidGroup);

  // --- Subtle Mysterious Golden Glint Shimmer (Stage 4 & Stage 6) ---
  const giftGlint = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sparkleTex,
      color: '#ffea9f',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  giftGlint.position.set(0.11, boxH + 0.14, 0.12);
  giftGlint.scale.set(0.35, 0.35, 1);
  giftGroup.add(giftGlint);

  // --- Volumetric Golden Light Beam & Interior Glow when Gift Opens ---
  const giftInnerLight = new THREE.PointLight('#ffd27a', 0, 4.2, 1.5);
  giftInnerLight.position.set(0, boxH + 0.18, 0);
  giftGroup.add(giftInnerLight);

  const lightConeMat = new THREE.MeshBasicMaterial({
    color: '#ffe094',
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const lightCone = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.15, 1.08, 20, 1, true), lightConeMat);
  lightCone.position.set(0, boxH + 0.48, 0);
  giftGroup.add(lightCone);

  // --- THE REAL 3D GIFT: FOLDED FC BARCELONA #5 CUBARSÍ HOME JERSEY + SANTIAGO BERNABÉU TICKET! ---
  // Attached to `root` (world space) so it smoothly rises out of the crimson gift box in Stage 7,
  // and then glides neatly onto the coffee table right BEHIND the miniature figurine in Stage 8!
  const presentHeroGroup = new THREE.Group();
  presentHeroGroup.name = 'CubarsiJerseyGiftHero';
  presentHeroGroup.visible = false;
  root.add(presentHeroGroup);

  const barcaJerseyAndTicket = createCubarsiJerseyAndTicket();
  presentHeroGroup.add(barcaJerseyAndTicket);

  const keepsakeHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: '#ffe199',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  keepsakeHalo.scale.set(0.68, 0.68, 1);
  keepsakeHalo.position.set(0, 0.04, 0);
  presentHeroGroup.add(keepsakeHalo);

  // World-space key poses for the folded jersey + match ticket:
  // 1) Inside gift box -> 2) Floating tilted cleanly toward Stage 7 camera -> 3) Resting flat on coffee table BEHIND the figurine!
  const giftBoxInsidePos = new THREE.Vector3(giftWorldPos.x, giftWorldPos.y + 0.14, giftWorldPos.z);
  const giftFloatDisplayPos = new THREE.Vector3(giftWorldPos.x, giftWorldPos.y + 0.72, giftWorldPos.z + 0.04);
  const tableRestBehindFigurinePos = new THREE.Vector3(
    tableGroup.position.x + 0.44,
    floorY + tableTopY + 0.032,
    tableGroup.position.z - 0.15
  );
  const giftFloatQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.76, 0.58, 0));
  const tableRestQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -0.32, 0));

  const giftMotes = [];
  for (let i = 0; i < 16; i++) {
    const mote = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sparkleTex,
        color: '#ffeba8',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    mote.scale.set(0.08, 0.08, 1);
    giftGroup.add(mote);
    giftMotes.push({
      sprite: mote,
      angle: (i / 16) * Math.PI * 2,
      radius: 0.14 + (i % 4) * 0.055,
      yOffset: (i / 16) * 0.72,
      speed: 0.6 + (i % 3) * 0.25
    });
  }

  // --- DIEGETIC 3D DOUBLE-SIDED GIFT TAG (front-left corner -> 100% unobstructed when lid lands right!) ---
  const giftTagRenderers = createGiftTagRenderers(JOURNEY_CONFIG.giftTag);

  const tagAnchor = new THREE.Object3D();
  tagAnchor.position.set(-0.15, boxH - 0.11, 0.218);
  giftGroup.add(tagAnchor);

  const tagString = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.003, 0.09, 6),
    satinGoldMat
  );
  tagString.position.set(-0.15, boxH - 0.03, 0.218);
  giftGroup.add(tagString);

  // World-space Gift Tag group so it can smoothly fly right up in front of her eyes and flip 180°!
  const giftTagGroup = new THREE.Group();
  giftTagGroup.name = 'GiftTag3D';
  root.add(giftTagGroup);

  const tagFlipPivot = new THREE.Group();
  giftTagGroup.add(tagFlipPivot);

  const tagFrontMat = new THREE.MeshStandardMaterial({
    map: giftTagRenderers.frontTexture,
    roughness: 0.56,
    metalness: 0.02,
    emissive: '#fff1dc',
    emissiveMap: giftTagRenderers.frontTexture,
    emissiveIntensity: 0.46
  });
  const tagBackMat = new THREE.MeshStandardMaterial({
    map: giftTagRenderers.backTexture,
    roughness: 0.56,
    metalness: 0.02,
    emissive: '#fff1dc',
    emissiveMap: giftTagRenderers.backTexture,
    emissiveIntensity: 0.46
  });
  const tagEdgeMat = new THREE.MeshStandardMaterial({ color: '#e6d6b8', roughness: 0.7 });

  // Double-sided physical tag (material index 4 = +Z front, index 5 = -Z back!)
  const tagBaseW = 0.12;
  const tagBaseH = 0.16;
  const tagMesh = new THREE.Mesh(
    new THREE.BoxGeometry(tagBaseW, tagBaseH, 0.006),
    [tagEdgeMat, tagEdgeMat, tagEdgeMat, tagEdgeMat, tagFrontMat, tagBackMat]
  );
  tagMesh.userData.interactive = 'giftTag';
  tagFlipPivot.add(tagMesh);

  const tagGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: sparkleTex,
      color: '#ffe5a3',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  tagGlow.position.set(0, 0.055, -0.012);
  tagGlow.scale.set(0.18, 0.18, 1);
  giftTagGroup.add(tagGlow);

  // =========================================================================
  // HELPER: COMPUTE EXACT CAMERA-FITTED READING POSE FOR ANY 3D CARD
  // =========================================================================
  const _camForward = new THREE.Vector3();
  const _camUp = new THREE.Vector3();
  const _targetPos = new THREE.Vector3();
  const _targetQuat = new THREE.Quaternion();
  const _anchorWorldPos = new THREE.Vector3();
  const _anchorWorldQuat = new THREE.Quaternion();
  const _poseDummy = new THREE.Object3D();

  function computeCameraReadingPose(camera, cardW, cardH, fillW = 0.80, fillH = 0.62, yBias = 0.025) {
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const tanHalf = Math.tan(vFovRad / 2);
    const aspect = camera.aspect || 1;

    const dForW = (cardW / fillW) / (2 * tanHalf * aspect);
    const dForH = (cardH / fillH) / (2 * tanHalf);
    const dist = Math.max(0.42, Math.max(dForW, dForH));

    camera.getWorldDirection(_camForward);
    _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);

    _targetPos
      .copy(camera.position)
      .addScaledVector(_camForward, dist)
      .addScaledVector(_camUp, dist * yBias);

    _poseDummy.position.copy(_targetPos);
    _poseDummy.up.copy(_camUp);
    _poseDummy.lookAt(camera.position);
    _targetQuat.copy(_poseDummy.quaternion);
  }

  // =========================================================================
  // ANIMATION STATE & UPDATE LOOP
  // =========================================================================
  const state = {
    cardLiftTarget: 0,        // 0 = resting on table, 1 = floating right in front of camera
    cardLiftProgress: 0,
    cardPageFlipPulse: 0,     // tiny 3D paper-turn rock when flipping pages
    cardPulseActive: false,
    giftGlintActive: false,
    giftOpenTarget: 0,        // 0 = closed, 1 = untied & open & jersey floating
    giftOpenProgress: 0,
    giftOnTableTarget: 0,     // 0 = above gift box, 1 = placed neatly on coffee table BEHIND figurine!
    giftOnTableProgress: 0,
    tagHighlightActive: false,
    tagInspectTarget: 0,      // 0 = hanging on gift, 1 = floating right in front of camera
    tagInspectProgress: 0
  };

  const _giftCurPos = new THREE.Vector3();
  const _giftDisplayQuat = new THREE.Quaternion();
  const _swayEuler = new THREE.Euler();
  const _swayQuat = new THREE.Quaternion();

  function showWhiteCardCover() {
    brickFx.cancel();
    whiteCardRenderer.showCover();
  }
  function showWhiteCardPage(idx, opts) {
    state.cardPageFlipPulse = 1;
    whiteCardRenderer.showPage(idx, opts);
  }
  function getWhiteCardPage() {
    return whiteCardRenderer.getPageIndex();
  }
  function refreshCardFonts() {
    whiteCardRenderer.refresh();
    giftTagRenderers.refresh();
  }

  function update(dt, elapsed, camera) {
    // 1. Organic fireplace flame dance & dynamic flickering firelight
    const flicker =
      1.0 +
      Math.sin(elapsed * 7.8) * 0.11 +
      Math.sin(elapsed * 14.3) * 0.06 +
      Math.cos(elapsed * 21.1) * 0.035;

    fireLight.intensity = 6.6 * flicker;
    fireLight.position.x = Math.sin(elapsed * 6.2) * 0.04;
    fireLight.position.y = 0.86 + Math.sin(elapsed * 9.5) * 0.03;
    tableFireBounce.intensity = 1.75 * flicker;

    flameSprites.forEach((f) => {
      const wave = Math.sin(elapsed * 8.5 + f.base.phase);
      const wave2 = Math.cos(elapsed * 13.1 + f.base.phase);
      f.sprite.scale.set(
        f.base.sx * (1 + wave2 * 0.1),
        f.base.sy * (1 + wave * 0.16),
        1
      );
      f.sprite.position.x = f.base.x + wave2 * 0.025;
      f.sprite.position.y = f.base.y + wave * 0.035;
    });

    sparks.forEach((s) => {
      s.age += dt * s.speed;
      if (s.age > 1) s.age -= 1;
      s.mesh.position.set(
        s.x0 + Math.sin(elapsed * 4 + s.age * 8) * 0.06,
        0.24 + s.age * 0.72,
        s.z0
      );
      const sc = Math.sin(s.age * Math.PI) * 1.1;
      s.mesh.scale.setScalar(Math.max(0.001, sc));
    });

    candleFlames.forEach((cf, idx) => {
      const p = 1 + Math.sin(elapsed * 9.2 + idx * 2.1) * 0.12;
      cf.scale.set(0.15 * p, 0.21 * p, 1);
    });

    // 2. Twinkling Christmas tree fairy lights + topper shimmer
    treeLights.forEach((tl) => {
      tl.halo.material.opacity = 0.52 + 0.36 * Math.sin(elapsed * 2.6 + tl.phase);
    });
    starTopper.rotation.y = elapsed * 0.45;
    starHalo.scale.setScalar(0.92 + Math.sin(elapsed * 3.0) * 0.08);

    // 3. DIEGETIC 3D WHITE CARD + 3D TUMBLING BRICK & RETRO CARTOON SMOKE FX!
    whiteCardRenderer.update(dt);
    brickFx.update(dt, elapsed);
    state.cardLiftProgress += (state.cardLiftTarget - state.cardLiftProgress) * Math.min(1, dt * 4.2);
    state.cardPageFlipPulse *= Math.max(0, 1 - dt * 5.5);

    const cl = THREE.MathUtils.smoothstep(state.cardLiftProgress, 0, 1);
    const shake = brickFx.getCardShake();
    if (camera && cl > 0.002) {
      computeCameraReadingPose(camera, whiteCardW, whiteCardH, 0.85, 0.70, 0.03);
      whiteCardGroup.position.lerpVectors(whiteCardBasePos, _targetPos, cl);
      whiteCardGroup.quaternion.slerpQuaternions(whiteCardBaseQuat, _targetQuat, cl);
      // Gentle physical breath + subtle page-turn tilt + hilarious brick impact rattle!
      whiteCardMesh.rotation.y =
        Math.sin(elapsed * 1.4) * 0.02 * cl +
        state.cardPageFlipPulse * 0.14 +
        Math.sin(elapsed * 58) * 0.09 * shake;
      whiteCardMesh.rotation.x =
        Math.cos(elapsed * 1.1) * 0.012 * cl +
        Math.cos(elapsed * 46) * 0.06 * shake;
      whiteCardMesh.position.x = Math.sin(elapsed * 64) * 0.014 * shake;
      whiteCardMesh.position.y = Math.cos(elapsed * 52) * 0.010 * shake;
    } else {
      whiteCardGroup.position.copy(whiteCardBasePos);
      whiteCardGroup.quaternion.copy(whiteCardBaseQuat);
      whiteCardMesh.rotation.set(0, 0, 0);
      whiteCardMesh.position.set(0, 0, 0);
    }

    cardGlowHalo.material.opacity =
      state.cardPulseActive && cl < 0.15
        ? 0.24 + 0.16 * Math.sin(elapsed * 3.1)
        : 0.06 * flicker * (1 - cl);

    // 4. Mysterious subtle golden glint on the gift during Stage 4 & Stage 6
    if (state.giftGlintActive && state.giftOpenProgress < 0.15) {
      const cycle = (elapsed % 3.4) / 3.4;
      const glint = cycle < 0.22 ? Math.sin((cycle / 0.22) * Math.PI) : 0;
      giftGlint.material.opacity = glint * 0.95;
      giftGlint.scale.setScalar(0.22 + glint * 0.34);
      giftGlint.material.rotation = elapsed * 1.1;
    } else {
      giftGlint.material.opacity *= 0.85;
    }

    // 5. Gift opening choreography (100% clear in front of the tree — ZERO clipping!)
    state.giftOpenProgress += (state.giftOpenTarget - state.giftOpenProgress) * Math.min(1, dt * 1.65);
    const gp = state.giftOpenProgress;

    const ribbonT = THREE.MathUtils.clamp(gp / 0.38, 0, 1);
    bowLoops.forEach((bl) => {
      const spread = 0.052 + ribbonT * 0.105;
      bl.mesh.position.set(
        Math.cos(bl.ang) * spread,
        0.032 + ribbonT * 0.04,
        Math.sin(bl.ang) * spread
      );
      bl.mesh.scale.setScalar(1 - ribbonT * 0.45);
    });
    bowKnot.scale.setScalar(Math.max(0.01, 1 - ribbonT * 0.85));

    // Lid lifts UP and sets cleanly down on the RIGHT side of the gift (never covering the front-left tag!)
    const lidT = THREE.MathUtils.smoothstep(gp, 0.2, 0.76);
    lidGroup.position.set(
      lidT * 0.52,
      boxH + 0.02 + Math.sin(lidT * Math.PI) * 0.34 - lidT * 0.285,
      -lidT * 0.06
    );
    lidGroup.rotation.z = -lidT * 0.24;
    lidGroup.rotation.x = lidT * 0.10;

    const revealT = THREE.MathUtils.smoothstep(gp, 0.3, 1.0);
    state.giftOnTableProgress += (state.giftOnTableTarget - state.giftOnTableProgress) * Math.min(1, dt * 2.1);
    const tableT = THREE.MathUtils.smoothstep(state.giftOnTableProgress, 0, 1);

    // Fade box glow softly once jersey moves over to the coffee table
    giftInnerLight.intensity = revealT * (1 - tableT * 0.72) * 4.4 * (0.94 + Math.sin(elapsed * 4.5) * 0.06);
    lightConeMat.opacity = revealT * (1 - tableT) * 0.22;

    presentHeroGroup.visible = revealT > 0.02;
    if (presentHeroGroup.visible) {
      // Phase 1: Rise out of box to floating display pose; Phase 2: Smoothly arc onto coffee table BEHIND the figurine!
      _giftCurPos.lerpVectors(giftBoxInsidePos, giftFloatDisplayPos, revealT);
      _giftCurPos.y += Math.sin(elapsed * 2.0) * 0.022 * revealT * (1 - tableT);

      if (tableT > 0.001) {
        presentHeroGroup.position.lerpVectors(_giftCurPos, tableRestBehindFigurinePos, tableT);
        // Gentle graceful arc overhead as it glides from the tree to the coffee table
        presentHeroGroup.position.y += Math.sin(tableT * Math.PI) * 0.24;
      } else {
        presentHeroGroup.position.copy(_giftCurPos);
      }

      // Gentle left-right showcase turn while floating so she clearly sees CUBARSÍ #5 & Santiago Bernabéu ticket!
      _swayEuler.set(0, Math.sin(elapsed * 0.85) * 0.38 * revealT * (1 - tableT), 0);
      _swayQuat.setFromEuler(_swayEuler);
      _giftDisplayQuat.copy(giftFloatQuat).multiply(_swayQuat);

      presentHeroGroup.quaternion.slerpQuaternions(_giftDisplayQuat, tableRestQuat, tableT);

      // Clean generous display scale in midair -> exact realistic scale (1.02) resting on coffee table behind figurine!
      const boxToFloatScale = 0.46 + revealT * 0.68; // 0.46 -> 1.14
      presentHeroGroup.scale.setScalar(THREE.MathUtils.lerp(boxToFloatScale, 1.02, tableT));

      keepsakeHalo.material.opacity = revealT * (1 - tableT) * 0.52;
    }

    giftMotes.forEach((m) => {
      const ang = m.angle + elapsed * m.speed;
      const rise = (m.yOffset + elapsed * 0.18) % 0.82;
      m.sprite.position.set(
        Math.cos(ang) * m.radius,
        boxH + rise,
        Math.sin(ang) * m.radius
      );
      m.sprite.material.opacity = revealT * (1 - tableT) * Math.sin((rise / 0.82) * Math.PI) * 0.85;
    });

    // 6. DIEGETIC 3D SINGLE-SIDED GIFT TAG: hangs on gift -> floats straight in front of camera (no flip!)
    state.tagInspectProgress += (state.tagInspectTarget - state.tagInspectProgress) * Math.min(1, dt * 4.4);

    const ti = THREE.MathUtils.smoothstep(state.tagInspectProgress, 0, 1);
    tagAnchor.getWorldPosition(_anchorWorldPos);
    tagAnchor.getWorldQuaternion(_anchorWorldQuat);

    if (camera && ti > 0.002) {
      const readScale = 2.65;
      computeCameraReadingPose(camera, tagBaseW * readScale, tagBaseH * readScale, 0.78, 0.62, 0.03);
      giftTagGroup.position.lerpVectors(_anchorWorldPos, _targetPos, ti);
      giftTagGroup.quaternion.slerpQuaternions(_anchorWorldQuat, _targetQuat, ti);
      giftTagGroup.scale.setScalar(1 + (readScale - 1) * ti);
      tagString.visible = ti < 0.2;
    } else {
      giftTagGroup.position.copy(_anchorWorldPos);
      giftTagGroup.quaternion.copy(_anchorWorldQuat);
      giftTagGroup.scale.setScalar(1);
      tagString.visible = true;
    }

    // Gentle living hang sway on box / subtle breath when held up (single-sided, never flips!)
    tagFlipPivot.rotation.z = Math.sin(elapsed * 2.2) * 0.07 * (1 - ti);
    tagFlipPivot.rotation.y = Math.sin(elapsed * 1.5) * 0.025 * ti;

    tagGlow.material.opacity =
      state.tagHighlightActive && ti < 0.15
        ? 0.45 + 0.45 * Math.sin(elapsed * 3.8)
        : 0;
  }

  return {
    root,
    whiteCardMesh,
    whiteCardGroup,
    brickFx,
    giftGroup,
    giftWorldPos,
    giftTagGroup,
    tagMesh,
    state,
    showWhiteCardCover,
    showWhiteCardPage,
    getWhiteCardPage,
    refreshCardFonts,
    update
  };
}
