import * as THREE from 'three';
import './style.css';
import { createExteriorWorld } from './world/exterior.js';
import { createInteriorWorld } from './world/interior.js';
import { SoundEngine } from './audio/soundEngine.js';
import { JourneyDirector } from './engine/director.js';
import { createOverlaysUI } from './ui/overlays.js';

function bootstrap() {
  const canvas = document.getElementById('scene-canvas');

  // --- Renderer optimized for smooth 60fps on iPhone & Android mobile GPUs ---
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // --- Scene & First-Person Perspective Camera ("her eyes") ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    58,
    window.innerWidth / window.innerHeight,
    0.06,
    120
  );

  // --- Build Seamless 3D Exterior + Interior World ---
  const exterior = createExteriorWorld(scene);
  const interior = createInteriorWorld(scene);
  const sound = new SoundEngine();

  let director = null;

  // --- Bind Production Diegetic Controls ---
  const ui = createOverlaysUI({
    onStart: () => {
      sound.unlock();
      director.goToStage(1);
    },
    onWhiteCardPrev: () => director.whiteCardPrev(),
    onWhiteCardNext: () => director.whiteCardNext(),
    onWhiteCardClose: () => director.whiteCardClose(),
    onGiftTagFinish: () => director.finishGiftTag(),
    onToggleMute: () => sound.toggleMute()
  });

  // --- Initialize First-Person Narrative Director ---
  director = new JourneyDirector({
    camera,
    domElement: canvas,
    exterior,
    interior,
    sound,
    ui
  });

  // Re-render all 3 diegetic 3D card textures once Arabic web fonts finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      exterior.refreshNoteFonts();
      interior.refreshCardFonts();
    });
  }

  director.goToStage(0);
  window.__journeyDirector = director;

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
  window.addEventListener('resize', onResize);

  // --- Main 60fps Animation Loop ---
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    director.update(dt, elapsed);
    exterior.update(dt, elapsed);
    interior.update(dt, elapsed, camera);

    renderer.render(scene, camera);
  }
  animate();
}

bootstrap();
