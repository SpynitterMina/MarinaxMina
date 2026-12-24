import * as THREE from 'three';

/**
 * High-Quality 3D Tumbling Red Clay Brick + Vintage Cartoon Smoke Cloud Burst
 * Attached directly in front of the 3D White Card so when Panel 4 ("لحد ما في يوم..") plays:
 * 1. A detailed beveled terracotta clay brick (with PBR porous clay texture & 3 masonry holes)
 *    flies in from the side tumbling/flipping end-over-end in full 3D straight toward Mina's head!
 * 2. On exact impact: card rattles, a puffy retro-cartoon smoke cloud + spinning 3D comic stars
 *    erupt right over Mina, masking the instant comedic transition into Panel 5 ("طــــاخ!! 🧱"),
 *    while the brick bounces away tumbling off-screen!
 */

function createClayBrickTextures() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 256;
  const bctx = bc.getContext('2d');

  // Rich kiln-baked terracotta red clay base
  const g = ctx.createLinearGradient(0, 0, 512, 256);
  g.addColorStop(0, '#be4b31');
  g.addColorStop(0.5, '#a83c24');
  g.addColorStop(1, '#8c2f1b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 256);

  // Authentic porous masonry clay pits, kiln mottling & sandy mortar edge dust
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 4.5;
    if (i % 5 === 0) {
      ctx.fillStyle = 'rgba(232, 185, 148, 0.16)'; // dusty clay speckle
      bctx.fillStyle = 'rgba(210, 210, 210, 0.35)';
    } else if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(62, 18, 10, 0.22)'; // dark kiln pore
      bctx.fillStyle = 'rgba(30, 30, 30, 0.45)';
    } else {
      ctx.fillStyle = 'rgba(195, 86, 52, 0.18)';
      bctx.fillStyle = 'rgba(155, 155, 155, 0.25)';
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  // Subtle sandy wear along brick edges
  ctx.strokeStyle = 'rgba(225, 175, 138, 0.28)';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 246);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

export function createBrickAndCartoonSmokeFX() {
  const root = new THREE.Group();
  root.name = 'BrickAndCartoonSmokeFX';

  // =========================================================================
  // 1. HIGH-QUALITY BEVELED 3D CLAY BRICK WITH 3 MASONRY CORE HOLES
  // =========================================================================
  const { map: brickMap, bumpMap: brickBump } = createClayBrickTextures();
  const brickMat = new THREE.MeshStandardMaterial({
    map: brickMap,
    bumpMap: brickBump,
    bumpScale: 0.015,
    roughness: 0.84,
    metalness: 0.04
  });
  const holeDarkMat = new THREE.MeshStandardMaterial({
    color: '#4a180d',
    roughness: 0.96
  });

  // Sculpted beveled brick body (real standard brick ratio 2.1 : 1 : 0.72)
  const bw = 0.095;
  const bd = 0.046;
  const bh = 0.036;

  const brickShape = new THREE.Shape();
  const r = 0.005;
  brickShape.moveTo(-bw / 2 + r, -bd / 2);
  brickShape.lineTo(bw / 2 - r, -bd / 2);
  brickShape.quadraticCurveTo(bw / 2, -bd / 2, bw / 2, -bd / 2 + r);
  brickShape.lineTo(bw / 2, bd / 2 - r);
  brickShape.quadraticCurveTo(bw / 2, bd / 2, bw / 2 - r, bd / 2);
  brickShape.lineTo(-bw / 2 + r, bd / 2);
  brickShape.quadraticCurveTo(-bw / 2, bd / 2, -bw / 2, bd / 2 - r);
  brickShape.lineTo(-bw / 2, -bd / 2 + r);
  brickShape.quadraticCurveTo(-bw / 2, -bd / 2, -bw / 2 + r, -bd / 2);

  // Punch 3 authentic circular brick holes right through the extruded geometry!
  for (const hx of [-0.028, 0, 0.028]) {
    const hole = new THREE.Path();
    hole.absarc(hx, 0, 0.0095, 0, Math.PI * 2, true);
    brickShape.holes.push(hole);
  }

  const brickGeo = new THREE.ExtrudeGeometry(brickShape, {
    depth: bh,
    bevelEnabled: true,
    bevelThickness: 0.0045,
    bevelSize: 0.004,
    bevelSegments: 3
  });
  brickGeo.center();

  const brickGroup = new THREE.Group();
  brickGroup.name = 'TumblingClayBrick3D';
  const brickMesh = new THREE.Mesh(brickGeo, brickMat);
  brickMesh.castShadow = true;
  brickGroup.add(brickMesh);

  // Subtle dark inner depth cylinders inside the 3 brick holes so they read crisply from all angles
  for (const hx of [-0.028, 0, 0.028]) {
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.0092, 0.0092, bh * 0.92, 12), holeDarkMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.set(hx, 0, 0);
    brickGroup.add(inner);
  }

  brickGroup.visible = false;
  root.add(brickGroup);

  // =========================================================================
  // 2. RETRO CARTOON PUFFY SMOKE CLOUD BURST + SPINNING 3D COMIC STARS
  // =========================================================================
  const cloudGroup = new THREE.Group();
  cloudGroup.name = 'RetroCartoonSmokeCloud';
  cloudGroup.visible = false;
  root.add(cloudGroup);

  const cloudMat = new THREE.MeshStandardMaterial({
    color: '#fdf6e7',
    emissive: '#f5e4c6',
    emissiveIntensity: 0.35,
    roughness: 0.92,
    transparent: true,
    opacity: 0.96
  });

  // 14 vintage Looney-Tunes puffy cloud spheres forming a classic comic impact/transition poof!
  const puffs = [];
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const dist = i < 4 ? 0.025 : 0.065 + (i % 3) * 0.028;
    const baseRad = i < 4 ? 0.056 : 0.042 + (i % 3) * 0.012;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(baseRad, 14, 12), cloudMat.clone());
    cloudGroup.add(puff);
    puffs.push({
      mesh: puff,
      dirX: Math.cos(ang) * dist,
      dirY: Math.sin(ang) * dist * 1.12,
      dirZ: 0.022 + (i % 4) * 0.012,
      phase: i * 0.6
    });
  }

  // 6 spinning golden 3D cartoon stars popping out on brick impact!
  const starMat = new THREE.MeshStandardMaterial({
    color: '#ffe052',
    emissive: '#ffbb29',
    emissiveIntensity: 0.75,
    roughness: 0.25,
    metalness: 0.35,
    transparent: true,
    opacity: 1
  });
  const stars = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.3;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.017, 0), starMat.clone());
    star.scale.set(1.15, 1.15, 0.38);
    cloudGroup.add(star);
    stars.push({
      mesh: star,
      dirX: Math.cos(ang) * 0.155,
      dirY: Math.sin(ang) * 0.165,
      spin: (i % 2 === 0 ? 1 : -1) * (5 + i)
    });
  }

  // =========================================================================
  // ANIMATION PLAYBACK ENGINE
  // =========================================================================
  const fx = {
    mode: 'idle', // 'idle' | 'brick' | 'smokeOnly'
    t: 0,
    duration: 1.85,
    impactFired: false,
    onImpact: null,
    onDone: null,
    cardShake: 0
  };

  function triggerBrickThrow({ onImpact, onDone } = {}) {
    fx.mode = 'brick';
    fx.t = 0;
    fx.duration = 1.9;
    fx.impactFired = false;
    fx.onImpact = onImpact || null;
    fx.onDone = onDone || null;
    fx.cardShake = 0;
    brickGroup.visible = true;
    cloudGroup.visible = false;
  }

  function triggerSmokeTransition({ onMidpoint, onDone } = {}) {
    fx.mode = 'smokeOnly';
    fx.t = 0;
    fx.duration = 1.15;
    fx.impactFired = false;
    fx.onImpact = onMidpoint || null;
    fx.onDone = onDone || null;
    brickGroup.visible = false;
    cloudGroup.visible = true;
  }

  function cancel() {
    fx.mode = 'idle';
    fx.cardShake = 0;
    brickGroup.visible = false;
    cloudGroup.visible = false;
  }

  function update(dt, elapsed) {
    fx.cardShake *= Math.max(0, 1 - dt * 11);

    if (fx.mode === 'idle') return;

    fx.t += dt;
    const norm = Math.min(1, fx.t / fx.duration);

    if (fx.mode === 'brick') {
      // Phase 1 (0 .. 0.44): High-quality 3D brick flies in from right-side foreground flipping end-over-end!
      // Target head area on the 3D White Card is local (0.0, 0.045, 0.025)
      const impactNorm = 0.44;
      if (norm < impactNorm) {
        const p = norm / impactNorm;
        const ease = p * p * (3 - 2 * p);
        // Dramatic parabolic throw arc from outside right edge straight to Mina's forehead!
        brickGroup.position.set(
          THREE.MathUtils.lerp(0.38, 0.0, ease),
          THREE.MathUtils.lerp(0.18, 0.045, ease) + Math.sin(p * Math.PI) * 0.09,
          THREE.MathUtils.lerp(0.28, 0.038, ease)
        );
        // High-energy end-over-end 3D tumbling flip!
        brickGroup.rotation.set(
          p * Math.PI * 4.2,
          p * Math.PI * 2.4 + 0.4,
          p * Math.PI * 3.1
        );
        brickGroup.scale.setScalar(0.85 + Math.sin(p * Math.PI) * 0.32);
      } else {
        // Trigger exact BONK + cartoon cloud swap on the first frame past impactNorm!
        if (!fx.impactFired) {
          fx.impactFired = true;
          fx.cardShake = 1.0;
          cloudGroup.visible = true;
          cloudGroup.position.set(0.0, 0.02, 0.03);
          if (fx.onImpact) fx.onImpact();
        }

        // Phase 2 (0.44 .. 1.0): Brick ricochets comically off to bottom-left while cartoon smoke poofs & clears!
        const b = (norm - impactNorm) / (1 - impactNorm);
        brickGroup.position.set(
          -b * 0.42,
          0.045 + Math.sin(b * Math.PI * 0.7) * 0.14 - b * b * 0.48,
          0.038 + b * 0.24
        );
        brickGroup.rotation.x += dt * 13;
        brickGroup.rotation.z -= dt * 10;
        brickGroup.visible = b < 0.78;

        // Puffy vintage-cartoon cloud expands rapidly to cover swap, then swirls outward & dissolves!
        const cloudExpand = Math.min(1, b / 0.22);
        const cloudFade = b < 0.35 ? 1 : Math.max(0, 1 - (b - 0.35) / 0.65);

        puffs.forEach((pf) => {
          const spread = 0.35 + cloudExpand * 1.15 + b * 0.55;
          pf.mesh.position.set(
            pf.dirX * spread,
            pf.dirY * spread,
            pf.dirZ + b * 0.02
          );
          const sc = (0.45 + Math.sin(Math.min(1, b * 1.5) * Math.PI) * 0.95) * (0.4 + cloudFade * 0.75);
          pf.mesh.scale.setScalar(Math.max(0.01, sc));
          pf.mesh.material.opacity = cloudFade * 0.96;
        });

        stars.forEach((st) => {
          const sSpread = 0.2 + Math.pow(b, 0.65) * 1.35;
          st.mesh.position.set(
            st.dirX * sSpread,
            st.dirY * sSpread + Math.sin(b * Math.PI) * 0.04,
            0.055
          );
          st.mesh.rotation.z = elapsed * st.spin;
          st.mesh.rotation.y = elapsed * st.spin * 0.6;
          st.mesh.scale.setScalar(Math.max(0.01, cloudFade * 1.1));
          st.mesh.material.opacity = cloudFade;
        });
      }
    } else if (fx.mode === 'smokeOnly') {
      // Gentle dreamy vintage-cartoon smoke swirl transition (Panel 5 -> Panel 6 fainted)
      cloudGroup.position.set(0, -0.01, 0.03);
      if (norm >= 0.36 && !fx.impactFired) {
        fx.impactFired = true;
        if (fx.onImpact) fx.onImpact();
      }
      const env = Math.sin(norm * Math.PI);
      puffs.forEach((pf) => {
        const spread = 0.55 + norm * 1.15;
        pf.mesh.position.set(
          pf.dirX * spread + Math.sin(elapsed * 4 + pf.phase) * 0.012,
          pf.dirY * spread + norm * 0.04,
          pf.dirZ
        );
        pf.mesh.scale.setScalar(Math.max(0.01, env * 1.25));
        pf.mesh.material.opacity = env * 0.92;
      });
      stars.forEach((st) => {
        st.mesh.scale.setScalar(0.001);
        st.mesh.material.opacity = 0;
      });
    }

    if (norm >= 1) {
      const doneCb = fx.onDone;
      cancel();
      if (doneCb) doneCb();
    }
  }

  return {
    root,
    triggerBrickThrow,
    triggerSmokeTransition,
    cancel,
    getCardShake: () => fx.cardShake,
    isPlaying: () => fx.mode !== 'idle',
    update
  };
}
