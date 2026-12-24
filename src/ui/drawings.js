/**
 * Minimalist hand-drawn ink SVG illustrations for the Big White Card.
 * Every path is animated sequentially using stroke-dashoffset so each line
 * literally draws itself in front of her eyes ("رسومات بتترسم قدامها واحدة واحدة").
 */

const DRAWINGS = {
  constellation: `
    <svg viewBox="0 0 240 135" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-svg">
      <!-- Graceful connecting arc -->
      <path class="draw-stroke" d="M28 96 C62 56, 108 42, 134 68 C156 90, 186 64, 212 36" stroke="#b68642" stroke-width="1.8" stroke-linecap="round" />
      <!-- Three week stars -->
      <path class="draw-stroke" d="M36 92 L40 82 L44 92 L54 96 L44 100 L40 110 L36 100 L26 96 Z" stroke="#533824" stroke-width="1.8" stroke-linejoin="round" />
      <path class="draw-stroke" d="M122 58 L127 44 L132 58 L146 63 L132 68 L127 82 L122 68 L108 63 Z" stroke="#533824" stroke-width="1.8" stroke-linejoin="round" />
      <path class="draw-stroke" d="M202 32 L206 20 L210 32 L222 36 L210 40 L206 52 L202 40 L190 36 Z" stroke="#9e2a2f" stroke-width="1.9" stroke-linejoin="round" />
      <!-- Little sparkle accents -->
      <path class="draw-stroke" d="M84 44 L84 52 M80 48 L88 48" stroke="#c8974f" stroke-width="1.5" stroke-linecap="round" />
      <path class="draw-stroke" d="M168 88 L168 96 M164 92 L172 92" stroke="#c8974f" stroke-width="1.5" stroke-linecap="round" />
    </svg>
  `,

  coffeeChats: `
    <svg viewBox="0 0 240 135" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-svg">
      <!-- Two cozy mugs facing each other -->
      <path class="draw-stroke" d="M52 62 H102 V102 C102 110, 95 114, 77 114 C59 114, 52 110, 52 102 Z" stroke="#533824" stroke-width="2" stroke-linejoin="round" />
      <path class="draw-stroke" d="M52 72 C39 72, 39 94, 52 94" stroke="#533824" stroke-width="2" stroke-linecap="round" />
      <path class="draw-stroke" d="M138 62 H188 V102 C188 110, 181 114, 163 114 C145 114, 138 110, 138 102 Z" stroke="#533824" stroke-width="2" stroke-linejoin="round" />
      <path class="draw-stroke" d="M188 72 C201 72, 201 94, 188 94" stroke="#533824" stroke-width="2" stroke-linecap="round" />
      <!-- Rising steam curls -->
      <path class="draw-stroke" d="M70 54 C66 44, 78 38, 74 28" stroke="#c28e48" stroke-width="1.7" stroke-linecap="round" />
      <path class="draw-stroke" d="M84 54 C80 45, 92 39, 88 31" stroke="#c28e48" stroke-width="1.7" stroke-linecap="round" />
      <path class="draw-stroke" d="M156 54 C152 44, 164 38, 160 28" stroke="#c28e48" stroke-width="1.7" stroke-linecap="round" />
      <path class="draw-stroke" d="M170 54 C166 45, 178 39, 174 31" stroke="#c28e48" stroke-width="1.7" stroke-linecap="round" />
      <!-- Little warm heart between them -->
      <path class="draw-stroke" d="M120 46 C115 36, 102 38, 104 49 C106 58, 120 66, 120 66 C120 66, 134 58, 136 49 C138 38, 125 36, 120 46 Z" stroke="#9e2a2f" stroke-width="1.9" stroke-linejoin="round" />
    </svg>
  `,

  moonWalk: `
    <svg viewBox="0 0 240 135" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-svg">
      <!-- Crescent winter moon -->
      <path class="draw-stroke" d="M132 24 C112 28, 102 48, 108 66 C114 84, 134 92, 152 84 C135 84, 122 72, 122 54 C122 40, 126 30, 132 24 Z" stroke="#b68642" stroke-width="2" stroke-linejoin="round" />
      <!-- Snowy pine silhouettes along horizon -->
      <path class="draw-stroke" d="M22 114 Q120 96 218 114" stroke="#533824" stroke-width="1.8" stroke-linecap="round" />
      <path class="draw-stroke" d="M54 108 L66 74 L78 108" stroke="#2c533c" stroke-width="1.9" stroke-linejoin="round" />
      <path class="draw-stroke" d="M168 108 L182 68 L196 108" stroke="#2c533c" stroke-width="1.9" stroke-linejoin="round" />
      <path class="draw-stroke" d="M192 110 L202 82 L212 110" stroke="#2c533c" stroke-width="1.7" stroke-linejoin="round" />
      <!-- Twinkling sky stars -->
      <path class="draw-stroke" d="M64 42 L64 52 M59 47 L69 47" stroke="#c28e48" stroke-width="1.6" stroke-linecap="round" />
      <path class="draw-stroke" d="M174 36 L174 44 M170 40 L178 40" stroke="#c28e48" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  `,

  sparkleHeart: `
    <svg viewBox="0 0 240 135" fill="none" xmlns="http://www.w3.org/2000/svg" class="sketch-svg">
      <!-- Continuous single-line minimalist heart & ribbon flourish -->
      <path class="draw-stroke" d="M36 92 C66 94, 88 76, 120 50 C134 32, 160 36, 158 58 C156 80, 120 104, 120 104 C120 104, 84 80, 82 58 C80 36, 106 32, 120 50 C148 74, 174 92, 206 90" stroke="#9e2a2f" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />
      <!-- Golden winter sparkles around the heart -->
      <path class="draw-stroke" d="M120 14 L120 26 M114 20 L126 20" stroke="#c28e48" stroke-width="1.7" stroke-linecap="round" />
      <path class="draw-stroke" d="M62 46 L62 56 M57 51 L67 51" stroke="#c28e48" stroke-width="1.6" stroke-linecap="round" />
      <path class="draw-stroke" d="M178 46 L178 56 M173 51 L183 51" stroke="#c28e48" stroke-width="1.6" stroke-linecap="round" />
    </svg>
  `
};

/**
 * Injects the named SVG illustration into containerEl and animates every
 * `.draw-stroke` path sequentially so it draws itself smoothly line by line.
 */
export function renderAnimatedDrawing(containerEl, drawingKey) {
  containerEl.innerHTML = DRAWINGS[drawingKey] || DRAWINGS.constellation;
  const paths = containerEl.querySelectorAll('.draw-stroke');
  let delay = 140;

  paths.forEach((path) => {
    const len = typeof path.getTotalLength === 'function' ? path.getTotalLength() : 260;
    const duration = Math.min(1150, Math.max(420, len * 3.8));

    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    path.style.transition = 'none';

    // Force layout flush before triggering smooth ink draw transition
    path.getBoundingClientRect();

    setTimeout(() => {
      path.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(0.36, 0.08, 0.24, 1)`;
      path.style.strokeDashoffset = '0';
    }, delay);

    delay += Math.min(480, duration * 0.58);
  });
}
