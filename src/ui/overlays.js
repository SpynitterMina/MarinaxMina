/**
 * Clean production UI controller:
 * - Stage 0 Start screen ("دوسي عشان تسمعي")
 * - NO preview switcher, NO direct-unlock button, NO door-knock buttons
 * - Compact bottom bars ONLY when actively holding the 3D White Card or 3D Gift Tag
 * - Discreet audio mute toggle in the corner
 */
export function createOverlaysUI({
  onStart,
  onWhiteCardPrev,
  onWhiteCardNext,
  onWhiteCardClose,
  onGiftTagFinish,
  onToggleMute
}) {
  const startScreen = document.getElementById('start-screen');
  const startBtn = document.getElementById('start-btn');
  const lightFlood = document.getElementById('door-light-flood');

  // Stage 5 3D White Card Bar
  const whiteCardBar = document.getElementById('white-card-bar');
  const wcPrevBtn = document.getElementById('wc-prev-btn');
  const wcNextBtn = document.getElementById('wc-next-btn');
  const wcCloseBtn = document.getElementById('wc-close-btn');

  // Stage 8 Single-Sided 3D Gift Tag Bar
  const giftTagBar = document.getElementById('gift-tag-bar');
  const giftFinishBtn = document.getElementById('gift-finish-btn');

  // Ending Bar
  const endingBar = document.getElementById('ending-bar');
  const endingReadCard = document.getElementById('ending-read-card');
  const endingReadTag = document.getElementById('ending-read-tag');
  const endingReplay = document.getElementById('ending-replay');

  // Top HUD: Audio mute only
  const audioToggleBtn = document.getElementById('audio-toggle-btn');
  const audioIcon = document.getElementById('audio-icon');

  let endingHandlers = {};

  startBtn.addEventListener('click', () => onStart());

  wcPrevBtn.addEventListener('click', () => onWhiteCardPrev());
  wcNextBtn.addEventListener('click', () => onWhiteCardNext());
  wcCloseBtn.addEventListener('click', () => onWhiteCardClose());

  giftFinishBtn.addEventListener('click', () => onGiftTagFinish());

  endingReadCard.addEventListener('click', () => endingHandlers.onOpenWhiteCard?.());
  endingReadTag.addEventListener('click', () => endingHandlers.onOpenGiftTag?.());
  endingReplay.addEventListener('click', () => endingHandlers.onReplay?.());

  audioToggleBtn.addEventListener('click', () => {
    const muted = onToggleMute();
    audioIcon.textContent = muted ? '🔇' : '🔊';
  });

  function setVisible(el, visible) {
    el.classList.toggle('is-visible', visible);
    el.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  return {
    showStartScreen: () => startScreen.classList.add('is-visible'),
    hideStartScreen: () => startScreen.classList.remove('is-visible'),
    setLightFlood: (active) => lightFlood.classList.toggle('is-active', active),

    showWhiteCardBar: (pageIdx, totalPages) => {
      wcPrevBtn.style.display = pageIdx === 0 ? 'none' : 'inline-flex';
      wcNextBtn.textContent =
        pageIdx >= totalPages - 1 ? 'رجّعي الكارت وكمّلي ←' : 'اللي بعده';
      setVisible(whiteCardBar, true);
    },
    hideWhiteCardBar: () => setVisible(whiteCardBar, false),

    showGiftTagBar: () => setVisible(giftTagBar, true),
    hideGiftTagBar: () => setVisible(giftTagBar, false),

    showEndingBar: (handlers) => {
      endingHandlers = handlers || {};
      setVisible(endingBar, true);
    },
    hideEndingBar: () => setVisible(endingBar, false)
  };
}
