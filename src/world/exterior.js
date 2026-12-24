import * as THREE from 'three';
import {
  createWoodTextures,
  createStoneTextures,
  createSnowTextures,
  createGlowSpriteTexture,
  createSnowflakeTexture,
  createSmokeTexture
} from './textures.js';
import { createDoorNoteRenderer } from './cardCanvas.js';
import { JOURNEY_CONFIG } from '../config/content.js';

/**
 * Builds the snowy midnight exterior world + wooden cabin shell +
 * animated front door, brass doorknob, under-door light crack,
 * sliding 3D under-door note, chimney smoke, roof fairy lights, and snowfall.
 */
export function createExteriorWorld(scene) {
  const root = new THREE.Group();
  root.name = 'ExteriorWorld';
  scene.add(root);

  const woodExt = createWoodTextures({
    baseHex: '#5e3922',
    grainHex: '#382011',
    highlightHex: '#7d4e31',
    plankCount: 7,
    repeatX: 2,
    repeatY: 1.5
  });
  const doorWood = createWoodTextures({
    baseHex: '#4b2a17',
    grainHex: '#2b160a',
    highlightHex: '#6c3e24',
    plankCount: 4,
    repeatX: 1,
    repeatY: 1
  });
  const stoneTex = createStoneTextures({ repeatX: 1.5, repeatY: 3 });
  const snowTex = createSnowTextures({ repeatX: 10, repeatY: 10 });
  const warmGlowTex = createGlowSpriteTexture('rgba(255, 224, 152, 1)', 'rgba(255, 162, 54, 0)');
  const coolGlowTex = createGlowSpriteTexture('rgba(215, 232, 255, 0.9)', 'rgba(130, 170, 240, 0)');
  const flakeTex = createSnowflakeTexture();
  const smokeTex = createSmokeTexture();

  // --- Shared Materials ---
  const logMat = new THREE.MeshStandardMaterial({
    map: woodExt.map,
    bumpMap: woodExt.bumpMap,
    bumpScale: 0.045,
    roughness: 0.84,
    metalness: 0.04
  });

  const trimWoodMat = new THREE.MeshStandardMaterial({
    color: '#3a2214',
    roughness: 0.8,
    metalness: 0.05
  });

  const snowMat = new THREE.MeshStandardMaterial({
    map: snowTex.map,
    bumpMap: snowTex.bumpMap,
    bumpScale: 0.03,
    color: '#e5eef9',
    roughness: 0.92,
    metalness: 0.02
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.06,
    roughness: 0.92,
    metalness: 0.04
  });

  // =========================================================================
  // 1. STARRY MIDNIGHT SKY + CRESCENT MOON + LIGHTING
  // =========================================================================
  scene.background = new THREE.Color('#070d1c');
  scene.fog = new THREE.FogExp2('#091124', 0.026);

  // Subtle moonlight hemisphere + directional light
  const hemiLight = new THREE.HemisphereLight('#4b6ca8', '#141926', 0.65);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight('#a7c4f2', 0.85);
  moonLight.position.set(-14, 22, 16);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.near = 2;
  moonLight.shadow.camera.far = 55;
  moonLight.shadow.camera.left = -16;
  moonLight.shadow.camera.right = 16;
  moonLight.shadow.camera.top = 16;
  moonLight.shadow.camera.bottom = -16;
  moonLight.shadow.bias = -0.0008;
  scene.add(moonLight);

  // Twinkling Starfield Dome
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const r = 42 + Math.random() * 14;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = Math.max(4.5, r * Math.cos(phi));
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#e8f1ff',
    size: 0.24,
    transparent: true,
    opacity: 0.85,
    fog: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  root.add(stars);

  // Soft Glowing Moon in upper-left winter sky
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-11, 14.5, -24);
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 24, 24),
    new THREE.MeshBasicMaterial({ color: '#eef4ff', fog: false })
  );
  moonGroup.add(moonDisc);
  const moonHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: coolGlowTex,
      color: '#a9c7f8',
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  moonHalo.scale.set(9.5, 9.5, 1);
  moonGroup.add(moonHalo);
  root.add(moonGroup);

  // =========================================================================
  // 2. ROLLING SNOW TERRAIN + WALKWAY PATH
  // =========================================================================
  const groundGeo = new THREE.PlaneGeometry(76, 76, 64, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const posAttr = groundGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    // Keep cabin footprint and front path gently flat
    const inCabin = Math.abs(x) < 4.5 && Math.abs(z) < 4.3;
    const onPath = Math.abs(x) < 1.35 && z >= 3.0 && z <= 13.5;
    let h = 0;
    if (!inCabin && !onPath) {
      const dist = Math.hypot(x, z);
      const ridge = Math.sin(x * 0.16) * Math.cos(z * 0.14) * 0.55 + Math.sin(x * 0.35 + z * 0.25) * 0.18;
      const bowl = Math.max(0, (dist - 7) * 0.065);
      h = Math.max(0, ridge + bowl);
    } else if (onPath) {
      // Slightly trodden snow walkway
      h = -0.04 + Math.abs(x) * 0.03;
    }
    posAttr.setY(i, h);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, snowMat);
  ground.receiveShadow = true;
  root.add(ground);

  // Subtle stepping stones & snow banks framing the path to the porch
  const pathStoneMat = new THREE.MeshStandardMaterial({ color: '#585c66', roughness: 0.9 });
  for (let i = 0; i < 6; i++) {
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 12), pathStoneMat);
    stone.position.set((i % 2 === 0 ? -0.14 : 0.14), 0.01, 5.4 + i * 0.95);
    stone.scale.set(1.15, 1, 0.72);
    stone.receiveShadow = true;
    root.add(stone);
  }

  // =========================================================================
  // 3. SNOW-COVERED PINE FOREST (framing cabin + visible from side window!)
  // =========================================================================
  const pineTrunkMat = new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.95 });
  const pineLeafMat = new THREE.MeshStandardMaterial({ color: '#163024', roughness: 0.9 });
  const pineSnowMat = new THREE.MeshStandardMaterial({ color: '#dfe9f7', roughness: 0.88 });

  function makeSnowyPine(x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 1.2 * scale, 7), pineTrunkMat);
    trunk.position.y = 0.6 * scale;
    trunk.castShadow = true;
    g.add(trunk);

    const tiers = 4;
    for (let t = 0; t < tiers; t++) {
      const r = (1.35 - t * 0.26) * scale;
      const h = (1.6 - t * 0.18) * scale;
      const y = (1.35 + t * 0.88) * scale;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pineLeafMat);
      cone.position.y = y;
      cone.rotation.y = t * 0.4;
      cone.castShadow = true;
      cone.receiveShadow = true;
      g.add(cone);

      // Snow cap clinging to upper cone slope
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.78, h * 0.56, 8), pineSnowMat);
      cap.position.y = y + h * 0.24;
      cap.rotation.y = t * 0.4;
      g.add(cap);
    }
    return g;
  }

  const treeCoords = [
    // Left & right mid-ground flanking the cabin
    [-6.6, 4.8, 1.1], [-8.8, 1.5, 1.35], [-7.4, -2.5, 1.25], [-9.6, -5.8, 1.5],
    [-5.8, -7.8, 1.3], [-2.4, -9.2, 1.45], [2.6, -8.8, 1.4], [6.2, -7.4, 1.35],
    // Right side outside the interior viewing window (+X)
    [6.9, -1.8, 1.15], [8.5, 0.4, 1.35], [7.2, 3.6, 1.05], [10.4, -3.5, 1.5],
    [11.2, 2.2, 1.4], [6.4, -4.6, 1.2],
    // Further background forest ring
    [-12.5, 5.5, 1.6], [-13.8, -1.2, 1.75], [-11.5, -9.6, 1.7], [-5.2, -13.2, 1.85],
    [0.4, -14.2, 1.9], [6.8, -12.6, 1.75], [12.5, -8.8, 1.7], [14.2, -0.8, 1.65],
    [12.8, 6.2, 1.45], [-9.2, 8.8, 1.2], [9.5, 8.4, 1.15], [-6.8, 9.6, 0.95], [6.6, 9.8, 0.98]
  ];
  treeCoords.forEach(([tx, tz, sc]) => root.add(makeSnowyPine(tx, tz, sc)));

  // =========================================================================
  // 4. WOODEN CHRISTMAS CABIN SHELL (with true cutouts for door & windows)
  // =========================================================================
  const cabin = new THREE.Group();
  cabin.name = 'CabinStructure';
  root.add(cabin);

  const W = 7.6; // x: -3.8 .. +3.8
  const D = 6.8; // z: -3.4 .. +3.4
  const floorY = 0.25;
  const wallH = 2.85; // wall top at y = 3.10
  const wallThick = 0.24;

  // Cabin stone foundation plinth
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, floorY, D + 0.16), stoneMat);
  foundation.position.set(0, floorY / 2, 0);
  foundation.receiveShadow = true;
  cabin.add(foundation);

  function addWallBlock(w, h, d, x, y, z, mat = logMat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    cabin.add(m);
    return m;
  }

  // --- Back Wall (z = -3.4) WITH BACK-RIGHT SNOW VIEWING WINDOW (x: +1.35 .. +3.15, y: 0.95 .. 2.28) ---
  // Left & center section behind tree and fireplace (x: -3.8 .. +1.35 -> w 5.15, center -1.225)
  addWallBlock(5.15, wallH, wallThick, -1.225, floorY + wallH / 2, -D / 2);
  // Far right section (x: +3.15 .. +3.8 -> w 0.65, center +3.475)
  addWallBlock(0.65, wallH, wallThick, 3.475, floorY + wallH / 2, -D / 2);
  // Under-window sill section (y: 0.25 .. 0.95 -> h 0.70, center 0.60, x center +2.25, w 1.80)
  addWallBlock(1.80, 0.70, wallThick, 2.25, 0.60, -D / 2);
  // Above-window header section (y: 2.28 .. 3.10 -> h 0.82, center 2.69, x center +2.25, w 1.80)
  addWallBlock(1.80, 0.82, wallThick, 2.25, 2.69, -D / 2);

  // Back-right frosted window frame & mullions looking out at falling snow & snowy pine trees!
  const backWinFrame = new THREE.Group();
  backWinFrame.position.set(2.25, 1.615, -D / 2);
  const bwDepth = wallThick + 0.08;
  const bwTop = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, bwDepth), trimWoodMat);
  bwTop.position.y = 0.66;
  const bwBot = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.09, bwDepth + 0.08), trimWoodMat);
  bwBot.position.y = -0.66;
  const bwL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.34, bwDepth), trimWoodMat);
  bwL.position.x = -0.90;
  const bwR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.34, bwDepth), trimWoodMat);
  bwR.position.x = 0.90;
  const bwMidV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.28, 0.06), trimWoodMat);
  const bwMidH = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.055, 0.06), trimWoodMat);
  const bwGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.28),
    new THREE.MeshPhysicalMaterial({
      color: '#c9e0ff',
      transparent: true,
      opacity: 0.14,
      roughness: 0.18,
      side: THREE.DoubleSide
    })
  );
  // Snow resting on exterior back window sill
  const bwSnow = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.08, 0.14), snowMat);
  bwSnow.position.set(0, -0.59, -0.15);
  // Soft cool moonlit night backlight right outside the window so snow & pines sparkle visibly!
  const backWindowMoonLight = new THREE.PointLight('#8fb7f5', 1.9, 9.5, 1.5);
  backWindowMoonLight.position.set(0.15, 0.55, -2.6);
  backWinFrame.add(bwTop, bwBot, bwL, bwR, bwMidV, bwMidH, bwGlass, bwSnow, backWindowMoonLight);
  cabin.add(backWinFrame);

  // Two scenic snow-covered pines right outside the back-right window for Stage 8!
  root.add(makeSnowyPine(1.9, -6.2, 0.92));
  root.add(makeSnowyPine(3.8, -5.6, 1.08));

  // --- Left Wall (x = -3.8) ---
  addWallBlock(wallThick, wallH, D, -W / 2, floorY + wallH / 2, 0);

  // --- Right Wall (x = +3.8) WITH REAL VIEWING WINDOW (z from -1.55 to +0.35, y from 0.95 to 2.25) ---
  // Window opening: width 1.9m (z: -1.55 .. +0.35), y: 0.95 .. 2.25
  // Back section (z: -3.4 .. -1.55 -> len 1.85, center -2.475)
  addWallBlock(wallThick, wallH, 1.85, W / 2, floorY + wallH / 2, -2.475);
  // Front section (z: +0.35 .. +3.4 -> len 3.05, center +1.875)
  addWallBlock(wallThick, wallH, 3.05, W / 2, floorY + wallH / 2, 1.875);
  // Under-window sill section (y: 0.25 .. 0.95 -> h 0.70, center 0.60)
  addWallBlock(wallThick, 0.70, 1.90, W / 2, 0.60, -0.60);
  // Above-window header section (y: 2.25 .. 3.10 -> h 0.85, center 2.675)
  addWallBlock(wallThick, 0.85, 1.90, W / 2, 2.675, -0.60);

  // Right window mullions + wooden frame (transparent glass so real snow is visible outside!)
  const rightWinFrame = new THREE.Group();
  rightWinFrame.position.set(W / 2, 1.60, -0.60);
  const frameDepth = wallThick + 0.08;
  // Top & bottom & sides
  const rwTop = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, 0.08, 1.98), trimWoodMat);
  rwTop.position.y = 0.65;
  const rwBot = new THREE.Mesh(new THREE.BoxGeometry(frameDepth + 0.08, 0.09, 2.06), trimWoodMat);
  rwBot.position.y = -0.65;
  const rwLeft = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, 1.32, 0.08), trimWoodMat);
  rwLeft.position.z = -0.95;
  const rwRight = new THREE.Mesh(new THREE.BoxGeometry(frameDepth, 1.32, 0.08), trimWoodMat);
  rwRight.position.z = 0.95;
  // Cross mullions
  const rwMidV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.26, 0.055), trimWoodMat);
  const rwMidH = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 1.88), trimWoodMat);
  // Frosted subtle reflective glass pane (real transparency!)
  const rwGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.88, 1.26),
    new THREE.MeshPhysicalMaterial({
      color: '#cfe2ff',
      transparent: true,
      opacity: 0.14,
      roughness: 0.18,
      metalness: 0.05,
      side: THREE.DoubleSide
    })
  );
  rwGlass.rotation.y = Math.PI / 2;
  // Snow resting on exterior sill
  const rwSnow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 1.95), snowMat);
  rwSnow.position.set(0.15, -0.58, 0);
  rightWinFrame.add(rwTop, rwBot, rwLeft, rwRight, rwMidV, rwMidH, rwGlass, rwSnow);
  cabin.add(rightWinFrame);

  // --- Front Wall (z = +3.4) WITH DOOR OPENING (x: -0.575 .. +0.575, y: 0.25 .. 2.50) ---
  // Left wall segment (x: -3.8 .. -0.575 -> w 3.225, center -2.1875)
  addWallBlock(3.225, wallH, wallThick, -2.1875, floorY + wallH / 2, D / 2);
  // Right wall segment (x: +0.575 .. +3.8 -> w 3.225, center +2.1875)
  addWallBlock(3.225, wallH, wallThick, 2.1875, floorY + wallH / 2, D / 2);
  // Header above door (y: 2.50 .. 3.10 -> h 0.60, center 2.80)
  addWallBlock(1.15, 0.60, wallThick, 0, 2.80, D / 2);

  // Protruding authentic log-cabin corner joints at all 4 corners
  const cornerLogGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.55, 10);
  for (let row = 0; row < 11; row++) {
    const ly = floorY + 0.14 + row * 0.255;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const logX = new THREE.Mesh(cornerLogGeo, logMat);
        logX.rotation.z = Math.PI / 2;
        logX.position.set(sx * (W / 2 + 0.08), ly, sz * (D / 2 - 0.05));
        cabin.add(logX);

        const logZ = new THREE.Mesh(cornerLogGeo, logMat);
        logZ.rotation.x = Math.PI / 2;
        logZ.position.set(sx * (W / 2 - 0.05), ly + 0.08, sz * (D / 2 + 0.08));
        cabin.add(logZ);
      }
    }
  }

  // --- Front Glowing Warm Yellow Windows (left x=-2.2, right x=+2.2) ---
  const frontWindowLightColor = new THREE.Color('#ffba52');
  const frontWindowGlowMat = new THREE.MeshBasicMaterial({ color: '#ffd078' });
  const frontWindowLights = [];

  for (const wx of [-2.2, 2.2]) {
    const winG = new THREE.Group();
    winG.position.set(wx, 1.52, D / 2 + 0.125);

    // Glowing yellow interior pane
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.12), frontWindowGlowMat);
    winG.add(pane);

    // Wooden outer frame + mullions
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.12), trimWoodMat);
    frameTop.position.y = 0.59;
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.11, 0.20), trimWoodMat);
    frameBot.position.y = -0.59;
    const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.24, 0.12), trimWoodMat);
    frameL.position.x = -0.63;
    const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.24, 0.12), trimWoodMat);
    frameR.position.x = 0.63;
    const mulV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.14, 0.08), trimWoodMat);
    mulV.position.z = 0.02;
    const mulH = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.08), trimWoodMat);
    mulH.position.z = 0.02;

    // Snow piled on sill
    const sillSnow = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.09, 0.16), snowMat);
    sillSnow.position.set(0, -0.51, 0.04);

    // Soft additive warm window aura sprite
    const winAura = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: warmGlowTex,
        color: '#ffb94f',
        transparent: true,
        opacity: 0.48,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    winAura.position.set(0, 0, 0.18);
    winAura.scale.set(2.9, 2.6, 1);

    winG.add(pane, frameTop, frameBot, frameL, frameR, mulV, mulH, sillSnow, winAura);
    cabin.add(winG);

    // Warm yellow light spilling out onto the snow
    const wLight = new THREE.PointLight(frontWindowLightColor, 2.2, 6.5, 1.8);
    wLight.position.set(wx, 1.48, D / 2 + 0.55);
    cabin.add(wLight);
    frontWindowLights.push(wLight);
  }

  // =========================================================================
  // 5. PITCHED SNOW-LADEN ROOF + GABLES + ROOFTOP CHRISTMAS LIGHTS + CHIMNEY
  // =========================================================================
  const ridgeY = 4.95;
  const eaveY = floorY + wallH; // 3.10
  const roofOverhangX = 0.65;
  const roofOverhangZ = 0.95;
  const halfSpanX = W / 2 + roofOverhangX; // 4.45
  const slopeRise = ridgeY - eaveY; // 1.85
  const slopeLen = Math.hypot(halfSpanX, slopeRise);
  const slopeAngle = Math.atan2(slopeRise, halfSpanX);
  const roofDepthZ = D + roofOverhangZ * 2; // 8.7

  // Front & back triangular gables
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-W / 2, 0);
  gableShape.lineTo(W / 2, 0);
  gableShape.lineTo(0, slopeRise + 0.05);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: wallThick, bevelEnabled: false });

  const frontGable = new THREE.Mesh(gableGeo, logMat);
  frontGable.position.set(0, eaveY, D / 2 - wallThick / 2);
  cabin.add(frontGable);

  const backGable = new THREE.Mesh(gableGeo, logMat);
  backGable.position.set(0, eaveY, -D / 2 - wallThick / 2);
  cabin.add(backGable);

  // Two dark timber roof panels + thick white snow blankets on top
  const roofTimberMat = new THREE.MeshStandardMaterial({ color: '#2c1a10', roughness: 0.9 });
  for (const side of [-1, 1]) {
    const panelGroup = new THREE.Group();
    panelGroup.position.set(side * (halfSpanX / 2), eaveY + slopeRise / 2, 0);
    panelGroup.rotation.z = -side * slopeAngle;

    const timber = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, roofDepthZ), roofTimberMat);
    timber.castShadow = true;
    timber.receiveShadow = true;
    panelGroup.add(timber);

    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.1, 0.24, roofDepthZ + 0.12), snowMat);
    roofSnow.position.y = 0.18;
    roofSnow.receiveShadow = true;
    panelGroup.add(roofSnow);

    cabin.add(panelGroup);
  }

  // Snow ridge cap along top peak
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, roofDepthZ + 0.18, 10), snowMat);
  ridgeCap.rotation.x = Math.PI / 2;
  ridgeCap.position.set(0, ridgeY + 0.15, 0);
  cabin.add(ridgeCap);

  // --- Festive Roofline String Lights (warm golden + soft holiday accents) ---
  const roofBulbs = [];
  const bulbColors = ['#ffd479', '#ffba52', '#ffe8aa', '#ff9d42'];
  const bulbGeo = new THREE.SphereGeometry(0.048, 8, 8);

  // Front gable roofline V-string lights
  const lightsPerSlope = 13;
  for (const side of [-1, 1]) {
    for (let i = 0; i <= lightsPerSlope; i++) {
      const t = i / lightsPerSlope;
      const bx = side * (halfSpanX - 0.12) * t;
      const by = ridgeY - 0.08 - slopeRise * t - Math.sin(t * Math.PI) * 0.08;
      const bz = D / 2 + roofOverhangZ - 0.05;
      const col = bulbColors[i % bulbColors.length];

      const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: col }));
      bulb.position.set(bx, by, bz);
      cabin.add(bulb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          color: col,
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.position.set(bx, by, bz + 0.03);
      halo.scale.set(0.42, 0.42, 1);
      cabin.add(halo);
      roofBulbs.push({ halo, phase: i * 0.65 + (side > 0 ? 1.5 : 0) });
    }
  }

  // Porch eave fairy lights + tiny crystalline icicles
  const icicleMat = new THREE.MeshPhysicalMaterial({
    color: '#d9ecff',
    transparent: true,
    opacity: 0.72,
    roughness: 0.15
  });
  for (let i = -9; i <= 9; i++) {
    const ix = i * 0.44;
    const len = 0.16 + ((Math.abs(i * 7) % 5) * 0.05);
    const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.025, len, 6), icicleMat);
    icicle.rotation.x = Math.PI;
    icicle.position.set(ix, eaveY - 0.12 - len / 2, D / 2 + roofOverhangZ - 0.06);
    cabin.add(icicle);
  }

  // --- Stone Chimney + Animated Rising Smoke ---
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.75, 1.05), stoneMat);
  chimney.position.set(0, 4.75, -2.95);
  chimney.castShadow = true;
  cabin.add(chimney);

  const chimneyRim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 1.22), stoneMat);
  chimneyRim.position.set(0, 6.12, -2.95);
  cabin.add(chimneyRim);

  const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.12, 1.14), snowMat);
  chimneySnow.position.set(0, 6.24, -2.95);
  cabin.add(chimneySnow);

  const smokeParticles = [];
  for (let i = 0; i < 18; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    const age = i / 18;
    sp.position.set(0, 6.3 + age * 4.5, -2.95);
    cabin.add(sp);
    smokeParticles.push({
      sprite: sp,
      age,
      speed: 0.16 + Math.random() * 0.05,
      driftX: 0.25 + Math.random() * 0.22,
      driftZ: (Math.random() - 0.5) * 0.18
    });
  }

  // =========================================================================
  // 6. FRONT PORCH, STEPS, LANTERN, DOORFRAME, HINGED DOOR & UNDER-DOOR LIGHT
  // =========================================================================
  // Raised wooden porch deck in front of door
  const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 1.35), trimWoodMat);
  porchDeck.position.set(0, 0.12, D / 2 + 0.675);
  porchDeck.receiveShadow = true;
  cabin.add(porchDeck);

  // Porch step down to snow path
  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.42), trimWoodMat);
  porchStep.position.set(0, 0.06, D / 2 + 1.52);
  porchStep.receiveShadow = true;
  cabin.add(porchStep);

  // Two wooden porch pillars holding a mini snow-topped awning
  for (const px of [-1.22, 1.22]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.14), trimWoodMat);
    post.position.set(px, 1.48, D / 2 + 1.18);
    post.castShadow = true;
    cabin.add(post);
  }
  // Porch pine garland draped across top beam
  const porchBeam = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 0.16), trimWoodMat);
  porchBeam.position.set(0, 2.75, D / 2 + 1.18);
  cabin.add(porchBeam);

  // Hanging brass porch lantern on left side of door
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-0.92, 2.28, D / 2 + 0.28);
  const lanternBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.06, 0.22, 6),
    new THREE.MeshBasicMaterial({ color: '#ffd98c' })
  );
  const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.09, 6), trimWoodMat);
  lanternCap.position.y = 0.14;
  const lanternHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: warmGlowTex,
      color: '#ffbf5e',
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  lanternHalo.scale.set(0.95, 0.95, 1);
  const porchLight = new THREE.PointLight('#ffbe63', 1.65, 5.5, 1.8);
  porchLight.position.set(0, -0.05, 0.15);
  lanternGroup.add(lanternBody, lanternCap, lanternHalo, porchLight);
  cabin.add(lanternGroup);

  // Door frame trim around opening (x: -0.575..0.575, y: 0.25..2.50)
  const dfL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.32, 0.30), trimWoodMat);
  dfL.position.set(-0.625, 1.40, D / 2);
  const dfR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.32, 0.30), trimWoodMat);
  dfR.position.set(0.625, 1.40, D / 2);
  const dfT = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 0.32), trimWoodMat);
  dfT.position.set(0, 2.55, D / 2);
  cabin.add(dfL, dfR, dfT);

  // --- HINGED FRONT DOOR (pivots inward on left hinge at x = -0.575, z = +3.4) ---
  const doorPivot = new THREE.Group();
  doorPivot.name = 'FrontDoorPivot';
  doorPivot.position.set(-0.575, floorY + 0.04, D / 2); // 4cm glowing light crack underneath!
  cabin.add(doorPivot);

  const doorPanelMat = new THREE.MeshStandardMaterial({
    map: doorWood.map,
    bumpMap: doorWood.bumpMap,
    bumpScale: 0.035,
    roughness: 0.72,
    metalness: 0.06
  });

  const doorHeight = 2.21;
  const doorWidth = 1.14;
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(doorWidth, doorHeight, 0.09), doorPanelMat);
  doorMesh.position.set(doorWidth / 2, doorHeight / 2, 0);
  doorMesh.castShadow = true;
  doorMesh.receiveShadow = true;
  doorMesh.userData.interactive = 'door';
  doorPivot.add(doorMesh);

  // Recessed decorative wood panels on door exterior
  const panelTrimMat = new THREE.MeshStandardMaterial({ color: '#391e10', roughness: 0.78 });
  const upperPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.78, 0.02), panelTrimMat);
  upperPanel.position.set(doorWidth / 2, 1.54, 0.048);
  upperPanel.userData.interactive = 'door';
  const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.02), panelTrimMat);
  lowerPanel.position.set(doorWidth / 2, 0.58, 0.048);
  lowerPanel.userData.interactive = 'door';
  doorPivot.add(upperPanel, lowerPanel);

  // Christmas Wreath on the front door!
  const wreathGroup = new THREE.Group();
  wreathGroup.position.set(doorWidth / 2, 1.54, 0.085);
  const wreathRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.065, 10, 24),
    new THREE.MeshStandardMaterial({ color: '#1b472a', roughness: 0.85 })
  );
  wreathRing.userData.interactive = 'door';
  wreathGroup.add(wreathRing);

  // Red berries & velvet bow on wreath
  const berryMat = new THREE.MeshStandardMaterial({ color: '#c4222c', roughness: 0.3, metalness: 0.1 });
  for (let b = 0; b < 10; b++) {
    const a = (b / 10) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), berryMat);
    berry.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0.05);
    wreathGroup.add(berry);
  }
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), berryMat);
  bowCenter.position.set(0, -0.23, 0.06);
  const bowL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.025), berryMat);
  bowL.position.set(-0.07, -0.24, 0.055);
  bowL.rotation.z = 0.28;
  const bowR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.025), berryMat);
  bowR.position.set(0.07, -0.24, 0.055);
  bowR.rotation.z = -0.28;
  wreathGroup.add(bowCenter, bowL, bowR);
  doorPivot.add(wreathGroup);

  // --- Rotating Brass Doorknob Assembly (interactive & animated!) ---
  const doorknobGroup = new THREE.Group();
  doorknobGroup.name = 'Doorknob';
  doorknobGroup.position.set(doorWidth - 0.16, 1.02, 0.055);
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#e0b35a',
    roughness: 0.24,
    metalness: 0.88
  });
  const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.20, 0.015), brassMat);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.06, 10), brassMat);
  stem.rotation.x = Math.PI / 2;
  stem.position.z = 0.03;
  // Lever handle so rotation is unmistakable and cinematic!
  const handlePivot = new THREE.Group();
  handlePivot.position.set(0, 0, 0.06);
  const knobSphere = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), brassMat);
  const leverArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.09, 6, 10), brassMat);
  leverArm.rotation.z = Math.PI / 2;
  leverArm.position.x = -0.055;
  handlePivot.add(knobSphere, leverArm);
  doorknobGroup.add(backplate, stem, handlePivot);
  doorPivot.add(doorknobGroup);

  // --- Glowing Warm Line of Light Underneath the Door + Light Spill on Porch ---
  const underDoorGlowStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 0.045),
    new THREE.MeshBasicMaterial({
      color: '#ffcf75',
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide
    })
  );
  underDoorGlowStrip.position.set(0, floorY + 0.022, D / 2 + 0.048);
  cabin.add(underDoorGlowStrip);

  // Warm golden light spill stretching onto the porch deck from under the door
  const spillTex = createGlowSpriteTexture('rgba(255, 206, 112, 0.92)', 'rgba(255, 160, 50, 0)');
  const underDoorSpill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.15),
    new THREE.MeshBasicMaterial({
      map: spillTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  underDoorSpill.rotation.x = -Math.PI / 2;
  underDoorSpill.position.set(0, floorY + 0.005, D / 2 + 0.42);
  cabin.add(underDoorSpill);

  const underDoorPointLight = new THREE.PointLight('#ffbd54', 1.25, 2.8, 1.9);
  underDoorPointLight.position.set(0, floorY + 0.14, D / 2 + 0.25);
  cabin.add(underDoorPointLight);

  // --- 3D Diegetic Paper Note Card (slides from under door -> rises to eye-readable 3D pose!) ---
  const doorNoteRenderer = createDoorNoteRenderer();
  doorNoteRenderer.render(JOURNEY_CONFIG.targetDateISO);

  const noteEdgeMat = new THREE.MeshStandardMaterial({ color: '#e6d8be', roughness: 0.8 });
  const noteFaceMat = new THREE.MeshStandardMaterial({
    map: doorNoteRenderer.texture,
    roughness: 0.72,
    metalness: 0.02,
    emissive: '#fff1dc',
    emissiveMap: doorNoteRenderer.texture,
    emissiveIntensity: 0.52
  });

  // Physical 3D card mesh (0.52m wide x 0.39m tall, 6mm thick cardstock)
  // Front face is +Z so lookAt(camera) faces the user cleanly!
  const doorNoteCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.52, 0.39, 0.006),
    [noteEdgeMat, noteEdgeMat, noteEdgeMat, noteEdgeMat, noteFaceMat, noteEdgeMat]
  );
  doorNoteCard.name = 'DoorNote3DCard';
  doorNoteCard.userData.interactive = 'doorNote';
  doorNoteCard.castShadow = true;
  doorNoteCard.visible = false;
  cabin.add(doorNoteCard);

  // Subtle warm fill light illuminating the held 3D door note in the winter night
  const noteReadLight = new THREE.PointLight('#ffdfaa', 0, 1.8, 1.6);
  noteReadLight.position.set(0, 1.25, 4.92);
  cabin.add(noteReadLight);

  // =========================================================================
  // 7. FALLING 3D SNOWFLAKES (excludes interior cabin volume!)
  // =========================================================================
  const snowCount = 1400;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);

  function respawnFlake(i, randomY = false) {
    let x, z;
    // Ensure flakes stay outside the cabin footprint so snow never falls indoors
    for (let attempt = 0; attempt < 6; attempt++) {
      x = (Math.random() - 0.5) * 30;
      z = (Math.random() - 0.5) * 28 + 2;
      if (Math.abs(x) > 4.0 || Math.abs(z) > 3.65) break;
    }
    const y = randomY ? Math.random() * 14 : 11.5 + Math.random() * 4;
    snowPositions[i * 3] = x;
    snowPositions[i * 3 + 1] = y;
    snowPositions[i * 3 + 2] = z;
    snowSpeeds[i] = 0.65 + Math.random() * 0.95;
    snowPhases[i] = Math.random() * Math.PI * 2;
  }

  for (let i = 0; i < snowCount; i++) {
    respawnFlake(i, true);
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowPointsMat = new THREE.PointsMaterial({
    map: flakeTex,
    size: 0.15,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const snowSystem = new THREE.Points(snowGeo, snowPointsMat);
  root.add(snowSystem);

  // =========================================================================
  // ANIMATION STATE & UPDATE LOOP
  // =========================================================================
  const state = {
    doorOpenTarget: 0,      // 0 = closed, 1 = wide open
    doorOpenProgress: 0,
    handleTurnTarget: 0,    // 0 = horizontal, 1 = turned down
    handleTurnProgress: 0,
    // 0 = dark behind door (before Dec 25 12:00 AM), 1 = warm golden light turns ON when time arrives!
    doorLightOnTarget: 0,
    doorLightOnProgress: 0,
    // 0 = hidden inside behind door, 1 = slid out on porch, 2 = lifted up in readable 3D pose!
    noteStageTarget: 0,
    noteStageProgress: 0
  };

  // Fixed world-space reading pose on the porch so when she knocks again,
  // her eyes look UP at the door and then turn back DOWN to the ALREADY-THERE 3D card!
  const noteStartPos = new THREE.Vector3(0, floorY + 0.015, D / 2 - 0.18);
  const notePorchPos = new THREE.Vector3(0, floorY + 0.015, D / 2 + 0.45);
  const noteReadPos = new THREE.Vector3(0, 0.96, 4.34);
  const noteReadLook = new THREE.Vector3(0, 1.46, 5.18);

  const flatQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0.04));
  const readDummy = new THREE.Object3D();
  readDummy.position.copy(noteReadPos);
  readDummy.lookAt(noteReadLook);
  const readQuat = readDummy.quaternion.clone();

  let countdownTimerAccum = 0;

  function setNoteContent(replyText, subText) {
    doorNoteRenderer.setReply(replyText, subText, JOURNEY_CONFIG.targetDateISO);
  }

  function refreshNoteFonts() {
    doorNoteRenderer.render(JOURNEY_CONFIG.targetDateISO);
  }

  function update(dt, elapsed) {
    // 1. Twinkle roofline string lights gently
    for (let i = 0; i < roofBulbs.length; i++) {
      const b = roofBulbs[i];
      const pulse = 0.58 + 0.34 * Math.sin(elapsed * 2.1 + b.phase);
      b.halo.material.opacity = pulse;
    }

    // 2. Behind-door light stays DARK ("النور مطفي") until Dec 25 midnight, then turns ON warmly!
    state.doorLightOnProgress +=
      (state.doorLightOnTarget - state.doorLightOnProgress) * Math.min(1, dt * 1.8);
    const dl = state.doorLightOnProgress;

    const fireBreath = 1 + Math.sin(elapsed * 5.2) * 0.06 + Math.sin(elapsed * 11.7) * 0.03;
    underDoorPointLight.intensity = 1.45 * dl * fireBreath * (1 - state.doorOpenProgress * 0.75);
    underDoorGlowStrip.visible = dl > 0.01;
    underDoorGlowStrip.material.opacity = 0.96 * dl * (1 - state.doorOpenProgress);
    underDoorSpill.visible = dl > 0.01;
    underDoorSpill.material.opacity = 0.88 * dl * fireBreath * (1 - state.doorOpenProgress * 0.45);
    frontWindowLights.forEach((l, idx) => {
      l.intensity = (0.45 + 1.85 * dl) + Math.sin(elapsed * 4.1 + idx) * 0.14 * dl;
    });
    // Dim the front window pane color while cabin lights are off, brightening warmly when Dec 25 arrives!
    frontWindowGlowMat.color.setRGB(
      THREE.MathUtils.lerp(0.14, 1.0, dl),
      THREE.MathUtils.lerp(0.16, 0.82, dl),
      THREE.MathUtils.lerp(0.24, 0.47, dl)
    );

    // 3. Chimney smoke puffs drifting up and dissolving
    for (let i = 0; i < smokeParticles.length; i++) {
      const p = smokeParticles[i];
      p.age += dt * p.speed;
      if (p.age >= 1) p.age -= 1;
      const t = p.age;
      p.sprite.position.set(
        Math.sin(elapsed * 0.7 + i) * 0.18 + t * t * p.driftX * 3.8,
        6.28 + t * 4.4,
        -2.95 + t * p.driftZ * 2.5
      );
      const scale = 0.55 + t * 2.1;
      p.sprite.scale.set(scale, scale, 1);
      p.sprite.material.opacity = Math.sin(t * Math.PI) * 0.42;
    }

    // 4. Falling snowfall with gentle wind sway
    const arr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      const idx = i * 3;
      arr[idx] += Math.sin(elapsed * 0.65 + snowPhases[i]) * dt * 0.38 + dt * 0.18;
      arr[idx + 1] -= snowSpeeds[i] * dt;
      arr[idx + 2] += Math.cos(elapsed * 0.5 + snowPhases[i]) * dt * 0.22;

      const x = arr[idx];
      const y = arr[idx + 1];
      const z = arr[idx + 2];
      // Prevent flakes drifting into cabin interior
      if (y < 0.05 || (Math.abs(x) < 3.9 && Math.abs(z) < 3.55 && y < 4.5)) {
        respawnFlake(i, false);
      }
    }
    snowGeo.attributes.position.needsUpdate = true;

    // 5. Door & handle smooth articulation
    state.handleTurnProgress += (state.handleTurnTarget - state.handleTurnProgress) * Math.min(1, dt * 8);
    handlePivot.rotation.z = state.handleTurnProgress * 0.65;

    state.doorOpenProgress += (state.doorOpenTarget - state.doorOpenProgress) * Math.min(1, dt * 2.4);
    doorPivot.rotation.y = -state.doorOpenProgress * 1.82;

    // 6. Diegetic 3D Door Note: slide out from under door (0->1) -> lift into eye-readable pose (1->2)
    const speed = state.noteStageTarget > state.noteStageProgress ? 3.2 : 5.5;
    state.noteStageProgress += (state.noteStageTarget - state.noteStageProgress) * Math.min(1, dt * speed);
    const np = state.noteStageProgress;

    doorNoteCard.visible = np > 0.02;
    if (doorNoteCard.visible) {
      if (np <= 1) {
        const t = THREE.MathUtils.smoothstep(np, 0, 1);
        doorNoteCard.position.lerpVectors(noteStartPos, notePorchPos, t);
        doorNoteCard.quaternion.copy(flatQuat);
        doorNoteCard.scale.setScalar(0.62);
        noteReadLight.intensity = 0;
      } else {
        const t = THREE.MathUtils.smoothstep(np - 1, 0, 1);
        doorNoteCard.position.lerpVectors(notePorchPos, noteReadPos, t);
        // Subtle organic float once held in reading view
        doorNoteCard.position.y += Math.sin(elapsed * 1.8) * 0.006 * t;
        doorNoteCard.quaternion.slerpQuaternions(flatQuat, readQuat, t);
        doorNoteCard.scale.setScalar(0.58 + t * 0.28);
        noteReadLight.intensity = t * 1.25;
      }

      // Tick live countdown directly on the physical 3D paper texture every second!
      countdownTimerAccum += dt;
      if (countdownTimerAccum >= 1.0) {
        countdownTimerAccum = 0;
        doorNoteRenderer.render(JOURNEY_CONFIG.targetDateISO);
      }
    } else {
      noteReadLight.intensity = 0;
    }
  }

  return {
    root,
    doorMesh,
    doorPivot,
    doorNoteCard,
    state,
    setNoteContent,
    refreshNoteFonts,
    update
  };
}
