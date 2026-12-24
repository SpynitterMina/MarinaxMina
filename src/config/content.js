/**
 * Centralized editable content for Mina & Marina's 3-week Christmas journey.
 * Includes the complete 12-panel hand-drawn storyboard inside the Big White Card.
 */

export const JOURNEY_CONFIG = {
  // Target unlock time: December 25 at 00:00:00 (Egypt time)
  targetDateISO: '2026-12-25T00:00:00+02:00',

  // Optional custom MP3 path (if null, built-in Jingle Bells & Christmas medley plays)
  customMusicUrl: null,

  // Stage 2: Knocking responses before Dec 25 12:00 AM
  knockResponses: [
    {
      reply: 'لسه شوية 👀',
      sub: 'اصبري... الباب بيفتح يوم ٢٥ ديسمبر الساعة ١٢ بالليل بالظبط'
    },
    {
      reply: 'سمعتك على فكرة 🤫',
      sub: 'بس لسه بنظبط الدفاية والأنوار جوه... شوية صغيرين كمان'
    },
    {
      reply: 'مستعجلة ليه بس؟ 🎄',
      sub: 'أحلى الحاجات بتستاهل نستنى ميعادها'
    },
    {
      reply: 'تخبيطة كمان وهفتح الشباك أضحك عليكي 😂',
      sub: 'روحي اعملي حاجة دافية وارجعي لما العداد يخلص'
    },
    {
      reply: 'خلاص قربنا أوي... ✨',
      sub: 'أول ما الساعة تيجي ١٢، الباب ده هيفتح لوحده عشانك'
    },
    {
      reply: 'طيب خلاص أنا شايف حماسك ده 🤍',
      sub: 'خليكي هنا... اللحظة جاية'
    }
  ],

  // Stage 5: The Big White Card — Mina & Marina 12-Panel Hand-Drawn Comic Storyboard!
  // Each panel uses its sliced illustration (/storyboard/01.png .. 12.png) with live
  // hand-scribbling reveal animation + animated hand-inked Arabic bubbles & captions.
  whiteCardPages: [
    {
      id: 'panel-01',
      image: '/storyboard/01.png',
      bubbles: [
        { type: 'caption', text: 'دا مينا', x: 0.5, y: 0.125, maxW: 0.55 }
      ]
    },
    {
      id: 'panel-02',
      image: '/storyboard/02.png',
      bubbles: [
        { type: 'caption', text: 'يومه عبارة عن مذاكرة..', x: 0.5, y: 0.125, maxW: 0.78 }
      ]
    },
    {
      id: 'panel-03',
      image: '/storyboard/03.png',
      zzz: true,
      bubbles: [
        { type: 'caption', text: 'و نوم', x: 0.5, y: 0.125, maxW: 0.44 }
      ]
    },
    {
      id: 'panel-04',
      image: '/storyboard/04.png',
      // Triggers the live 3D tumbling clay brick flying across the card -> cartoon smoke -> Panel 05!
      triggersBrickThrow: true,
      bubbles: [
        { type: 'caption', text: 'لحد ما في يوم..', x: 0.5, y: 0.125, maxW: 0.68 }
      ]
    },
    {
      id: 'panel-05',
      image: '/storyboard/05.png',
      bubbles: [
        { type: 'shout', text: 'طــــاخ!! 🧱', x: 0.5, y: 0.135, maxW: 0.62 }
      ]
    },
    {
      id: 'panel-06',
      image: '/storyboard/06.png',
      smokeTransition: true,
      bubbles: [
        { type: 'caption', text: 'وهنا الحياة قررت تتغير..', x: 0.5, y: 0.14, maxW: 0.80 }
      ]
    },
    {
      id: 'panel-07',
      image: '/storyboard/07.png',
      bubbles: [
        { type: 'shout', text: 'إنت يا ابني!! بكلمك من ساعة! 💢', x: 0.52, y: 0.145, maxW: 0.84, tail: 'bottom' },
        { type: 'caption', text: 'ودي.. مارينا', x: 0.5, y: 0.905, maxW: 0.56 }
      ]
    },
    {
      id: 'panel-08',
      image: '/storyboard/08.png',
      bubbles: [
        { type: 'speech', text: 'استنى أحكيلك من الأول', x: 0.65, y: 0.115, maxW: 0.64, tail: 'bottom-right' },
        { type: 'speech', text: 'هو لسه فيه أول؟! 🫠', x: 0.34, y: 0.255, maxW: 0.62, tail: 'bottom-left' }
      ]
    },
    {
      id: 'panel-09',
      image: '/storyboard/09.png',
      bubbles: [
        { type: 'speech', text: 'وفجأة..', x: 0.28, y: 0.125, maxW: 0.42, tail: 'bottom-left' },
        { type: 'speech', text: 'ها؟! كمّل بسرعة 👀', x: 0.68, y: 0.23, maxW: 0.58, tail: 'bottom-right' }
      ]
    },
    {
      id: 'panel-10',
      image: '/storyboard/10.png',
      bubbles: [
        { type: 'speech', text: 'تعالى هنا', x: 0.72, y: 0.115, maxW: 0.46, tail: 'bottom-right' },
        { type: 'speech', text: 'صعبة دي فرق ٦٠٠ كيلو', x: 0.36, y: 0.24, maxW: 0.64, tail: 'bottom-left' }
      ]
    },
    {
      id: 'panel-11',
      image: '/storyboard/11.png',
      bubbles: [
        { type: 'speech', text: 'بص حصل إيه النهارده!', x: 0.30, y: 0.11, maxW: 0.52, tail: 'right' },
        { type: 'speech', text: 'استني، أنا عندي الأتقل 😂', x: 0.66, y: 0.57, maxW: 0.58, tail: 'bottom-left' }
      ]
    },
    {
      id: 'panel-12',
      image: '/storyboard/12.png',
      isFinale: true,
      bubbles: [
        {
          type: 'finale',
          text: 'وأقدر أقول إن مينا مبسوط أوي بالشخصية الـ bubbly دي... شكراً يا طوبة ❤️',
          x: 0.5,
          y: 0.915,
          maxW: 0.92
        }
      ]
    }
  ],

  // Stage 8: Small Single-Sided Gift Tag attached to the gift under the tree (no flip!)
  giftTag: {
    enLine: 'From Mina to Marina',
    arLine: 'عشان تعرفي اني طيب'
  },

  // Stage metadata for the discreet preview switcher
  stages: [
    { id: 0, key: 'START', label: '٠. شاشة البداية' },
    { id: 1, key: 'OUTSIDE', label: '١. برا البيت' },
    { id: 2, key: 'KNOCKING', label: '٢. التخبيط' },
    { id: 3, key: 'DOOR_OPEN', label: '٣. الباب يفتح' },
    { id: 4, key: 'LIVING_ROOM', label: '٤. الصالة' },
    { id: 5, key: 'WHITE_CARD', label: '٥. الكارت الأبيض' },
    { id: 6, key: 'TO_TREE', label: '٦. للشجرة' },
    { id: 7, key: 'GIFT_OPEN', label: '٧. الهدية' },
    { id: 8, key: 'GIFT_CARD', label: '٨. كارت الهدية والنهاية' }
  ]
};
