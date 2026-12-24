import * as THREE from 'three';
import { JOURNEY_CONFIG } from '../config/content.js';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * First-Person Camera & 9-Stage Narrative Director
 * "الكاميرا عينيها هي" — zero step-by-step cue banners!
 * Camera movement, stopping, warm light, and diegetic 3D cards carry the whole story:
 * - Stage 2: First knock slides 3D countdown card from under the door into eye view.
 *   Subsequent knocks smoothly tilt camera UP to the door, knock, and turn back DOWN
 *   to the ALREADY-THERE 3D card (never bouncing the card back and forth!).
 * - Stage 5: Real 3D White Card flies off the coffee table right up to her eyes with
 *   live stroke-by-stroke drawings on the physical card surface.
 * - Stage 6-7: Gift sits cleanly in front of the tree (zero tree clipping!).
 * - Stage 8: Real double-sided 3D Gift Tag flies up to her eyes and flips 180° in 3D!
 */
export class JourneyDirector {
  constructor({ camera, domElement, exterior, interior, sound, ui }) {
    this.camera = camera;
    this.domElement = domElement;
    this.exterior = exterior;
    this.interior = interior;
    this.sound = sound;
    this.ui = ui;

    this.stage = 0;
    this.subStep = '';
    this.knockCount = 0;
    this.isKnockingAnim = false;
    this.reopenMode = null; // when reopening cards during cozy ending
    this.timers = [];

    // Camera transition state
    this.camPos = new THREE.Vector3(0, 1.78, 11.4);
    this.camLook = new THREE.Vector3(0, 1.95, 2.2);
    this.camFov = 58;

    this.anim = {
      active: false,
      elapsed: 0,
      duration: 1,
      walking: false,
      fromPos: this.camPos.clone(),
      toPos: this.camPos.clone(),
      fromLook: this.camLook.clone(),
      toLook: this.camLook.clone(),
      fromFov: 58,
      toFov: 58,
      onComplete: null
    };

    // First-person gaze offset ("her eyes" gentle drag parallax)
    this.lookOffset = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0 };
    this.isDragging = false;
    this.lastPointerPos = { x: 0, y: 0 };
    this.dragDistance = 0;

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();

    this._bindInput();
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  _clearTimers() {
    this.timers.forEach((id) => clearTimeout(id));
    this.timers = [];
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
  }

  _effectiveFov(baseFov) {
    const aspect = this.camera.aspect || 1;
    if (aspect < 1) {
      return Math.min(82, baseFov + (1 - aspect) * 38);
    }
    return baseFov;
  }

  _moveCamera({ pos, look, fov = 56, duration = 2.2, walking = false, onComplete = null }) {
    this.anim.active = true;
    this.anim.elapsed = 0;
    this.anim.duration = Math.max(0.05, duration);
    this.anim.walking = walking;
    this.anim.fromPos.copy(this.camPos);
    this.anim.toPos.set(...pos);
    this.anim.fromLook.copy(this.camLook);
    this.anim.toLook.set(...look);
    this.anim.fromFov = this.camFov;
    this.anim.toFov = fov;
    this.anim.onComplete = onComplete;
  }

  _snapCamera({ pos, look, fov = 56 }) {
    this.anim.active = false;
    this.anim.walking = false;
    this.camPos.set(...pos);
    this.camLook.set(...look);
    this.camFov = fov;
    this.camera.fov = this._effectiveFov(fov);
    this.camera.updateProjectionMatrix();
  }

  isTargetTimeReached() {
    // Hidden URL param ?preview=1 lets Mina test Dec 25 opening anytime without exposing any button
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === '1') {
      return true;
    }
    const target = new Date(JOURNEY_CONFIG.targetDateISO).getTime();
    return Date.now() >= target;
  }

  // =========================================================================
  // STAGE TRANSITIONS (0 .. 8)
  // =========================================================================
  goToStage(stageId, { fromMenu = false } = {}) {
    this._clearTimers();
    this.stage = stageId;
    this.subStep = '';
    this.isKnockingAnim = false;
    this.reopenMode = null;
    this.lookOffset.targetYaw = 0;
    this.lookOffset.targetPitch = 0;

    // Reset all UI bars cleanly
    this.ui.hideWhiteCardBar();
    this.ui.hideGiftTagBar();
    this.ui.hideEndingBar();
    this.ui.setLightFlood(false);

    if (stageId < 8) {
      this.interior.state.giftOnTableTarget = 0;
    }

    if (stageId > 0) {
      this.ui.hideStartScreen();
      if (!this.sound.isUnlocked && fromMenu) {
        this.sound.unlock();
      }
    }

    switch (stageId) {
      case 0:
        this._enterStage0Start();
        break;
      case 1:
        this._enterStage1Outside();
        break;
      case 2:
        this._enterStage2Knocking(fromMenu);
        break;
      case 3:
        this._enterStage3DoorOpen(fromMenu);
        break;
      case 4:
        this._enterStage4LivingRoom(fromMenu);
        break;
      case 5:
        this._enterStage5WhiteCard(fromMenu);
        break;
      case 6:
        this._enterStage6ToTree(fromMenu);
        break;
      case 7:
        this._enterStage7GiftOpen(fromMenu);
        break;
      case 8:
        this._enterStage8GiftTag(fromMenu);
        break;
    }
  }

  // Stage 0: Start screen outside in the snow (door & windows dark if before Dec 25 midnight!)
  _enterStage0Start() {
    this.exterior.state.doorOpenTarget = 0;
    this.exterior.state.handleTurnTarget = 0;
    this.exterior.state.noteStageTarget = 0;
    this.exterior.state.doorLightOnTarget = this.isTargetTimeReached() ? 1 : 0;
    this.exterior.state.doorLightOnProgress = this.exterior.state.doorLightOnTarget;
    this.interior.state.cardLiftTarget = 0;
    this.interior.showWhiteCardCover();
    this.interior.state.cardPulseActive = false;
    this.interior.state.giftGlintActive = false;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.giftOnTableTarget = 0;
    this.interior.state.tagHighlightActive = false;
    this.interior.state.tagInspectTarget = 0;
    this.knockCount = 0;
    this._wasUnlockedTime = this.isTargetTimeReached();

    this._snapCamera({ pos: [0, 1.78, 11.4], look: [0, 1.95, 2.2], fov: 58 });
    this.ui.showStartScreen();
  }

  // Stage 1: Outside the cabin -> naturally walks up to the porch door without any cue text!
  _enterStage1Outside() {
    this.sound.unlock();
    this.sound.setEnvironment('outside');

    this.exterior.state.doorOpenTarget = 0;
    this.exterior.state.handleTurnTarget = 0;
    this.exterior.state.noteStageTarget = 0;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.tagInspectTarget = 0;

    this._moveCamera({
      pos: [0, 1.72, 8.25],
      look: [0, 1.62, 3.4],
      fov: 58,
      duration: 2.5,
      walking: true,
      onComplete: () => {
        // Pause briefly taking in the snowy cabin, then naturally walk up onto the porch
        this._later(() => {
          if (this.stage === 1) this.goToStage(2);
        }, 1800);
      }
    });
  }

  // Stage 2: Standing right at the wooden front door -> tap anywhere on door/screen to knock!
  _enterStage2Knocking(fromMenu) {
    this.sound.setEnvironment('outside');
    this.exterior.state.doorOpenTarget = 0;
    this.exterior.state.handleTurnTarget = 0;
    this.exterior.state.noteStageTarget = 0;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.tagInspectTarget = 0;
    this.knockCount = 0;

    if (fromMenu) {
      this._snapCamera({ pos: [0, 1.56, 5.26], look: [0, 1.32, 3.4], fov: 58 });
    } else {
      this._moveCamera({
        pos: [0, 1.56, 5.26],
        look: [0, 1.32, 3.4],
        fov: 58,
        duration: 1.9,
        walking: true
      });
    }
  }

  /**
   * Knocking choreography:
   * - If Dec 25 midnight has arrived (lights behind the door turned ON!):
   *   Camera looks up at the lit door -> plays "تك تك" knock -> brief beat -> door opens (Stage 3)!
   * - Before Dec 25 midnight (behind door is dark):
   *   - Knock #1: Knock at door -> glance down -> 3D card slides out from under door
   *     and lifts cleanly up to eye-readable 3D pose with live ticking countdown!
   *   - Knock #2+: The 3D card STAYS RIGHT THERE! Camera smoothly tilts UP to look at
   *     the wooden door -> physical knock bump & sound -> updates message on the card ->
   *     camera smoothly turns back DOWN to the ALREADY-THERE 3D card!
   */
  triggerKnock() {
    if (this.stage !== 2 || this.isKnockingAnim) return;

    this.isKnockingAnim = true;

    // --- UNLOCKED TIME (Dec 25 12:00 AM+): Knock on the lit door -> Door opens! ---
    if (this.isTargetTimeReached()) {
      this.exterior.state.noteStageTarget = 0;
      this.exterior.state.doorLightOnTarget = 1;
      this._moveCamera({
        pos: [0, 1.56, 5.18],
        look: [0, 1.36, 3.4],
        fov: 58,
        duration: 0.45,
        onComplete: () => {
          this.sound.playKnockAndPauseMusic();
          this._moveCamera({
            pos: [0, 1.55, 5.04],
            look: [0, 1.36, 3.4],
            fov: 57,
            duration: 0.24,
            onComplete: () => {
              this._later(() => {
                this.isKnockingAnim = false;
                this.goToStage(3);
              }, 520);
            }
          });
        }
      });
      return;
    }

    const isFirstKnock = this.knockCount === 0;
    const responses = JOURNEY_CONFIG.knockResponses;
    const item = responses[this.knockCount % responses.length];
    this.knockCount++;

    if (isFirstKnock) {
      // --- KNOCK #1: Knock -> slide card from under door -> lift card up to eye view ---
      this.sound.playKnockAndPauseMusic();
      this._moveCamera({
        pos: [0, 1.55, 5.08],
        look: [0, 1.38, 3.4],
        fov: 57,
        duration: 0.28,
        onComplete: () => {
          // Glance down toward the crack under the door
          this._moveCamera({
            pos: [0, 1.46, 5.18],
            look: [0, 0.48, 3.65],
            fov: 58,
            duration: 0.72
          });
        }
      });

      this._later(() => {
        this.exterior.setNoteContent(item.reply, item.sub);
        this.exterior.state.noteStageTarget = 1;
      }, 650);

      this._later(() => {
        this.exterior.state.noteStageTarget = 2;
        this._moveCamera({
          pos: [0, 1.46, 5.18],
          look: [0, 0.94, 4.34],
          fov: 54,
          duration: 0.95,
          onComplete: () => {
            this.isKnockingAnim = false;
          }
        });
      }, 1250);
    } else {
      // --- KNOCK #2+: Card STAYS RIGHT THERE! Look UP at door -> knock -> look BACK DOWN at card! ---
      this._moveCamera({
        pos: [0, 1.56, 5.20],
        look: [0, 1.44, 3.40],
        fov: 58,
        duration: 0.62,
        onComplete: () => {
          this.sound.playKnockAndPauseMusic();
          this._moveCamera({
            pos: [0, 1.55, 5.04],
            look: [0, 1.46, 3.40],
            fov: 57,
            duration: 0.24,
            onComplete: () => {
              this.exterior.setNoteContent(item.reply, item.sub);
              this._later(() => {
                this._moveCamera({
                  pos: [0, 1.46, 5.18],
                  look: [0, 0.94, 4.34],
                  fov: 54,
                  duration: 0.85,
                  onComplete: () => {
                    this.isKnockingAnim = false;
                  }
                });
              }, 380);
            }
          });
        }
      });
    }
  }

  // Stage 3: Handle turns -> door creaks open -> warm light floods -> step inside!
  _enterStage3DoorOpen(fromMenu) {
    this.exterior.state.noteStageTarget = 0;
    this.exterior.state.doorOpenTarget = 0;
    this.exterior.state.handleTurnTarget = 0;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.tagInspectTarget = 0;
    this.interior.state.giftGlintActive = true;

    if (fromMenu) {
      this._snapCamera({ pos: [0, 1.56, 5.15], look: [0.06, 1.30, 3.4], fov: 58 });
    } else {
      this._moveCamera({
        pos: [0, 1.56, 5.15],
        look: [0.06, 1.30, 3.4],
        fov: 58,
        duration: 0.65
      });
    }

    this._later(() => {
      this.exterior.state.handleTurnTarget = 1;
      this.sound.playDoorOpen();
    }, 350);

    this._later(() => {
      this.exterior.state.doorOpenTarget = 1;
      this.sound.setEnvironment('inside');
    }, 900);

    this._later(() => {
      this.ui.setLightFlood(true);
    }, 1350);

    this._later(() => {
      this.exterior.state.handleTurnTarget = 0;
      this.ui.setLightFlood(false);
      this._moveCamera({
        pos: [0.34, 1.60, 2.38],
        look: [-0.26, 1.15, -1.75],
        fov: 60,
        duration: 2.3,
        walking: true,
        onComplete: () => {
          this.goToStage(4);
        }
      });
    }, 2050);
  }

  // Stage 4: Living Room — walk to coffee table & stop looking warmly at the firelit 3D White Card (no cue text!)
  _enterStage4LivingRoom(fromMenu) {
    this.sound.setEnvironment('inside');
    this.exterior.state.doorOpenTarget = 1;
    this.exterior.state.noteStageTarget = 0;
    this.interior.state.cardLiftTarget = 0;
    this.interior.showWhiteCardCover();
    this.interior.state.cardPulseActive = true;
    this.interior.state.giftGlintActive = true;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.tagHighlightActive = false;
    this.interior.state.tagInspectTarget = 0;

    if (fromMenu) {
      this._snapCamera({ pos: [0.34, 1.50, 1.58], look: [-0.18, 0.84, -0.75], fov: 60 });
    } else {
      this._moveCamera({
        pos: [0.34, 1.50, 1.58],
        look: [-0.18, 0.84, -0.75],
        fov: 60,
        duration: 2.2,
        walking: true
      });
    }
  }

  // Stage 5: Real 3D White Card lifts right up in front of camera eyes with 12-panel hand-drawn comic!
  _enterStage5WhiteCard(fromMenu) {
    this.sound.setEnvironment('inside');
    this.exterior.state.doorOpenTarget = 1;
    this.exterior.state.noteStageTarget = 0;
    this.interior.state.cardPulseActive = false;
    this.interior.state.giftGlintActive = true;
    this.interior.state.tagInspectTarget = 0;

    this.sound.playCardRustle();
    this.sound.playPencilScribble();
    this.interior.showWhiteCardPage(0);
    this.interior.state.cardLiftTarget = 1;

    const showControls = () => {
      this.ui.showWhiteCardBar(0, JOURNEY_CONFIG.whiteCardPages.length);
    };

    if (fromMenu) {
      this._snapCamera({ pos: [0.14, 1.40, 0.96], look: [0.06, 1.02, -0.45], fov: 56 });
      showControls();
    } else {
      this._moveCamera({
        pos: [0.14, 1.40, 0.96],
        look: [0.06, 1.02, -0.45],
        fov: 56,
        duration: 0.95,
        onComplete: showControls
      });
    }
  }

  _launchBrickSequenceToPanel5() {
    const total = JOURNEY_CONFIG.whiteCardPages.length;
    this.interior.brickFx.triggerBrickThrow({
      onImpact: () => {
        this.sound.playBrickBonk();
        this.sound.playSmokePoof();
        // Instantly swap standing Mina (Panel 04) -> bonked dizzy Mina (Panel 05) hidden behind cartoon cloud!
        this.interior.showWhiteCardPage(4, { instant: true });
        this.ui.showWhiteCardBar(4, total);
      }
    });
  }

  whiteCardNext() {
    if (this.interior.brickFx.isPlaying()) return;

    const pages = JOURNEY_CONFIG.whiteCardPages;
    const total = pages.length;
    const cur = this.interior.getWhiteCardPage();

    if (cur >= total - 1) {
      this.whiteCardClose();
      return;
    }

    const nextIdx = cur + 1;
    const curPage = pages[cur];
    const nextPage = pages[nextIdx];

    // Panel 04 ("لحد ما في يوم..") -> Panel 05 ("طــــاخ!! 🧱"):
    // Fire the REAL 3D tumbling clay brick + retro cartoon smoke cloud transition!
    if (curPage && curPage.triggersBrickThrow && nextIdx === 4) {
      this._launchBrickSequenceToPanel5();
      return;
    }

    // Panel 05 -> Panel 06 ("وهنا الحياة قررت تتغير.."):
    // Vintage cartoon dreamy smoke cloud transition into fainted Mina on the floor!
    if (nextPage && nextPage.smokeTransition) {
      this.sound.playSmokePoof();
      this.interior.brickFx.triggerSmokeTransition({
        onMidpoint: () => {
          this.interior.showWhiteCardPage(nextIdx, { instant: true });
          this.ui.showWhiteCardBar(nextIdx, total);
        }
      });
      return;
    }

    // Normal comic panel turn with hand-scribble reveal + subtle graphite pencil sound!
    this.sound.playCardRustle();
    this.sound.playPencilScribble();
    this.interior.showWhiteCardPage(nextIdx);
    this.ui.showWhiteCardBar(nextIdx, total);
  }

  whiteCardPrev() {
    if (this.interior.brickFx.isPlaying()) return;
    const total = JOURNEY_CONFIG.whiteCardPages.length;
    const cur = this.interior.getWhiteCardPage();
    if (cur > 0) {
      this.sound.playCardRustle();
      this.sound.playPencilScribble();
      this.interior.showWhiteCardPage(cur - 1);
      this.ui.showWhiteCardBar(cur - 1, total);
    }
  }

  whiteCardClose() {
    this.interior.brickFx.cancel();
    this.sound.playCardRustle();
    this.ui.hideWhiteCardBar();
    this.interior.state.cardLiftTarget = 0;
    this._later(() => this.interior.showWhiteCardCover(), 420);

    if (this.reopenMode === 'whiteCard') {
      this.reopenMode = null;
      this._showEndingControls();
    } else {
      this._later(() => this.goToStage(6), 650);
    }
  }

  // Stage 6: Walk to Christmas tree -> gaze UP at lights -> naturally tilt DOWN to the gift cleanly in front of tree!
  _enterStage6ToTree(fromMenu) {
    this.sound.setEnvironment('inside');
    this.exterior.state.doorOpenTarget = 1;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.cardPulseActive = false;
    this.interior.state.giftGlintActive = true;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.tagHighlightActive = false;
    this.interior.state.tagInspectTarget = 0;
    this.subStep = 'lookUp';

    const gp = this.interior.giftWorldPos; // (-1.24, 0.27, -0.92) cleanly in front of tree!

    const lookDownAtGift = () => {
      if (this.stage !== 6) return;
      this.subStep = 'foundGift';
      this._moveCamera({
        pos: [-0.36, 1.24, 0.08],
        look: [gp.x, gp.y + 0.16, gp.z],
        fov: 56,
        duration: 1.9
      });
    };

    const startDelay = fromMenu ? 120 : 350;
    if (fromMenu) {
      this._snapCamera({ pos: [0.16, 1.48, 1.15], look: [-0.9, 1.35, -1.2], fov: 58 });
    }

    this._later(() => {
      // Walk near tree & gaze UP admiring the glowing fairy lights and star topper
      this._moveCamera({
        pos: [-0.32, 1.54, 0.28],
        look: [-2.12, 2.02, -2.02],
        fov: 58,
        duration: 2.2,
        walking: true,
        onComplete: () => {
          // Automatically tilt down to discover the glinting gift box cleanly in front of the tree
          this._later(lookDownAtGift, 2200);
        }
      });
    }, startDelay);
  }

  // Stage 7: Tap gift -> ribbon unties -> lid lands on right -> folded Cubarsi #5 Barca jersey + Bernabeu ticket floats & sways!
  _enterStage7GiftOpen(fromMenu) {
    this.exterior.state.doorOpenTarget = 1;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.giftGlintActive = false;
    this.interior.state.giftOpenTarget = 0;
    this.interior.state.giftOnTableTarget = 0;
    this.interior.state.tagHighlightActive = false;
    this.interior.state.tagInspectTarget = 0;

    const gp = this.interior.giftWorldPos;

    if (fromMenu) {
      this._snapCamera({
        pos: [-0.34, 1.15, 0.08],
        look: [gp.x, gp.y + 0.36, gp.z],
        fov: 54
      });
    } else {
      this._moveCamera({
        pos: [-0.34, 1.15, 0.08],
        look: [gp.x, gp.y + 0.36, gp.z],
        fov: 54,
        duration: 1.2
      });
    }

    // Lower music softly & open gift with golden shimmer!
    this._later(() => {
      this.sound.setEnvironment('gift');
      this.sound.playGiftShimmer();
      this.interior.state.giftOpenTarget = 1;
    }, 350);

    // Follow rising folded Cubarsi #5 jersey & Santiago Bernabeu ticket gently upward
    this._later(() => {
      this._moveCamera({
        pos: [-0.28, 1.26, 0.16],
        look: [gp.x, gp.y + 0.64, gp.z],
        fov: 54,
        duration: 2.0
      });
    }, 1050);

    // Soft glint on the dangling front-left 3D gift tag so her eye notices it naturally
    this._later(() => {
      this.interior.state.tagHighlightActive = true;
      this.subStep = 'tagReady';
    }, 2500);
  }

  // Stage 8: Single-sided 3D Gift Tag ("From Mina to Marina / عشان تعرفي اني طيب") -> Cozy Ending!
  _enterStage8GiftTag(fromMenu) {
    this.sound.setEnvironment('gift');
    this.exterior.state.doorOpenTarget = 1;
    this.interior.state.cardLiftTarget = 0;
    this.interior.state.giftGlintActive = false;
    this.interior.state.giftOpenTarget = 1;
    this.interior.state.giftOnTableTarget = 0;
    this.interior.state.tagHighlightActive = false;

    const gp = this.interior.giftWorldPos;

    if (fromMenu) {
      this._snapCamera({
        pos: [-0.28, 1.24, 0.16],
        look: [gp.x, gp.y + 0.60, gp.z],
        fov: 54
      });
    }

    this.sound.playCardRustle();
    this.interior.state.tagInspectTarget = 1;
    this.ui.showGiftTagBar();
  }

  finishGiftTag() {
    this.sound.playCardRustle();
    this.ui.hideGiftTagBar();
    this.interior.state.tagInspectTarget = 0;

    if (this.reopenMode === 'giftTag') {
      this.reopenMode = null;
      this._showEndingControls();
    } else {
      // Place the folded Cubarsi #5 jersey + Santiago Bernabeu ticket neatly on the coffee table BEHIND the figurine!
      this.interior.state.giftOnTableTarget = 1;
      this._later(() => this._enterCozyEndingView(), 320);
    }
  }

  _showEndingControls() {
    this.ui.showEndingBar({
      onOpenWhiteCard: () => {
        this.reopenMode = 'whiteCard';
        this.ui.hideEndingBar();
        this.sound.playCardRustle();
        this.interior.showWhiteCardPage(0);
        this.interior.state.cardLiftTarget = 1;
        this.ui.showWhiteCardBar(0, JOURNEY_CONFIG.whiteCardPages.length);
      },
      onOpenGiftTag: () => {
        this.reopenMode = 'giftTag';
        this.ui.hideEndingBar();
        this.sound.playCardRustle();
        this.interior.state.tagInspectTarget = 1;
        this.ui.showGiftTagBar();
      },
      onReplay: () => this.goToStage(0)
    });
  }

  _enterCozyEndingView() {
    this.subStep = 'ending';
    this.sound.setEnvironment('gift');
    this.interior.state.giftOnTableTarget = 1;
    // Frame fireplace (left), frosted snowy window (right), AND coffee table with the miniature figurine
    // + neatly folded Cubarsi #5 Barca jersey & Santiago Bernabeu ticket right behind him!
    this._moveCamera({
      pos: [0.56, 1.48, 1.56],
      look: [0.68, 1.08, -1.85],
      fov: 62,
      duration: 2.4,
      onComplete: () => this._showEndingControls()
    });
  }

  // =========================================================================
  // TOUCH / POINTER INTERACTION (Natural Look-Around + Direct 3D Object Taps!)
  // =========================================================================
  _bindInput() {
    const el = this.domElement;

    el.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragDistance = 0;
      this.lastPointerPos = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      this.dragDistance += Math.hypot(dx, dy);
      this.lastPointerPos = { x: e.clientX, y: e.clientY };

      const holdingCard =
        this.interior.state.cardLiftTarget > 0.5 ||
        this.interior.state.tagInspectTarget > 0.5;
      const maxYaw = this.subStep === 'ending' && !holdingCard ? 1.15 : holdingCard ? 0.10 : 0.34;
      const maxPitch = this.subStep === 'ending' && !holdingCard ? 0.36 : holdingCard ? 0.08 : 0.20;

      this.lookOffset.targetYaw = THREE.MathUtils.clamp(
        this.lookOffset.targetYaw + dx * 0.0028,
        -maxYaw,
        maxYaw
      );
      this.lookOffset.targetPitch = THREE.MathUtils.clamp(
        this.lookOffset.targetPitch + dy * 0.0022,
        -maxPitch,
        maxPitch
      );
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDistance < 12) {
        this._handleSceneTap(e.clientX, e.clientY);
      }
    });
  }

  _handleSceneTap(clientX, clientY) {
    if (this.stage === 0) return;

    const rect = this.domElement.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const targets = [
      this.exterior.doorPivot,
      this.exterior.doorNoteCard,
      this.interior.whiteCardGroup,
      this.interior.giftGroup,
      this.interior.giftTagGroup
    ];
    const hits = this.raycaster.intersectObjects(targets, true);
    const hitKind = hits.find((h) => h.object.userData.interactive)?.object.userData.interactive;

    // 1. Direct tap on held 3D White Card turns to next comic panel
    if (this.interior.state.cardLiftTarget > 0.5 && hitKind === 'whiteCard') {
      this.whiteCardNext();
      return;
    }

    // 2. Natural stage progression by tapping the 3D objects directly!
    if (this.stage === 1 && hitKind === 'door') {
      this.goToStage(2);
    } else if (this.stage === 2) {
      // Tap anywhere on the porch/door/card to knock (no UI button needed!)
      this.triggerKnock();
    } else if (this.stage === 4 && hitKind === 'whiteCard') {
      this.goToStage(5);
    } else if (this.stage === 6 && this.subStep === 'foundGift' && hitKind === 'giftBox') {
      this.goToStage(7);
    } else if (this.stage === 7 && this.subStep === 'tagReady' && (hitKind === 'giftTag' || hitKind === 'giftBox')) {
      this.goToStage(8);
    }
  }

  // =========================================================================
  // FRAME UPDATE (60fps smooth first-person eye simulation + live midnight light-on!)
  // =========================================================================
  update(dt, elapsed) {
    // Live-check Dec 25 midnight unlock so behind-door light turns ON right when the clock hits 12:00 AM!
    const unlockedNow = this.isTargetTimeReached() || this.stage >= 3;
    this.exterior.state.doorLightOnTarget = unlockedNow ? 1 : 0;

    if (unlockedNow && !this._wasUnlockedTime) {
      this._wasUnlockedTime = true;
      if (this.stage === 2 && this.knockCount > 0) {
        this.sound.playGiftShimmer();
        this.exterior.setNoteContent('النور نوّر جوه ✨', 'جه المعاد... خبّطي على الباب عشان يفتح 🚪');
      }
    }

    let walkBobY = 0;
    let walkSwayX = 0;

    if (this.anim.active) {
      this.anim.elapsed += dt;
      const rawT = Math.min(1, this.anim.elapsed / this.anim.duration);
      const t = easeInOutCubic(rawT);

      this.camPos.lerpVectors(this.anim.fromPos, this.anim.toPos, t);
      this.camLook.lerpVectors(this.anim.fromLook, this.anim.toLook, t);
      this.camFov = THREE.MathUtils.lerp(this.anim.fromFov, this.anim.toFov, t);

      if (this.anim.walking) {
        const envelope = Math.sin(rawT * Math.PI);
        walkBobY = Math.sin(elapsed * 8.2) * 0.026 * envelope;
        walkSwayX = Math.cos(elapsed * 4.1) * 0.018 * envelope;
      }

      if (rawT >= 1) {
        this.anim.active = false;
        this.anim.walking = false;
        const cb = this.anim.onComplete;
        this.anim.onComplete = null;
        if (cb) cb();
      }
    }

    const springSpeed = this.isDragging ? 11 : 4.2;
    this.lookOffset.yaw += (this.lookOffset.targetYaw - this.lookOffset.yaw) * Math.min(1, dt * springSpeed);
    this.lookOffset.pitch += (this.lookOffset.targetPitch - this.lookOffset.pitch) * Math.min(1, dt * springSpeed);

    const breathY = Math.sin(elapsed * 1.35) * 0.011;
    const breathX = Math.cos(elapsed * 0.85) * 0.008;

    this.camera.position.set(
      this.camPos.x + breathX + walkSwayX,
      this.camPos.y + breathY + walkBobY,
      this.camPos.z
    );

    const baseDir = this.camLook.clone().sub(this.camera.position).normalize();
    const euler = new THREE.Euler(this.lookOffset.pitch, this.lookOffset.yaw, 0, 'YXZ');
    baseDir.applyEuler(euler);
    const finalLook = this.camera.position.clone().add(baseDir.multiplyScalar(3.0));

    this.camera.lookAt(finalLook);

    const targetFov = this._effectiveFov(this.camFov);
    if (Math.abs(this.camera.fov - targetFov) > 0.01) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }
  }
}
