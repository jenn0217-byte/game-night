(() => {
  const I = {
    tap: '<circle class="f" cx="12" cy="12" r="4.5"/><circle class="p" cx="12" cy="12" r="9"/>',
    hold: '<circle class="f" cx="12" cy="9" r="4.5"/><path d="M5 20h14M8 16.5h8"/>',
    side: '<circle class="f" cx="12" cy="12" r="3.5"/><path d="M6 8l-4 4 4 4M18 8l4 4-4 4"/>',
    up: '<circle class="f" cx="12" cy="19" r="3.5"/><path d="M12 13V3M7 8l5-5 5 5"/>',
    down: '<circle class="f" cx="12" cy="5" r="3.5"/><path d="M12 11v10M7 16l5 5 5-5"/>',
    all: '<circle class="f" cx="12" cy="12" r="3"/><path d="M9.5 4.5L12 2l2.5 2.5M9.5 19.5L12 22l2.5-2.5M4.5 9.5L2 12l2.5 2.5M19.5 9.5L22 12l-2.5 2.5"/>',
    tilt: '<rect x="7.5" y="4" width="9" height="16" rx="2.5" transform="rotate(18 12 12)"/><path class="p" d="M2.5 9a10 10 0 0 0 0 6M21.5 9a10 10 0 0 1 0 6"/>',
    turn: '<rect x="3" y="7" width="18" height="10" rx="2.5"/><path class="p" d="M9 3.5h6M9 20.5h6"/>',
    star: '<path class="f" d="M12 2.5l2.900 6 6.600.9-4.800 4.600 1.200 6.5L12 17.400l-5.900 3.100 1.200-6.5L2.5 9.400l6.600-.9z"/>',
    no: '<path class="p" d="M12 3.5L22 20.5H2z"/><path d="M12 10v4.5M12 17.600v.1"/>',
    time: '<circle cx="12" cy="13" r="8.5"/><path class="p" d="M12 8.5V13l3 2M9.5 2h5"/>',
  };
  const S = {
    rock: [
      ['tap', 'Pick a song, then tap each colored fret'],
      ['time', 'Hit it as the note crosses the line'],
      ['star', 'Keep a streak for a bigger multiplier'],
    ],
    dance: [
      ['tap', 'Pick a song, then tap the arrows'],
      ['time', 'Tap as they land on the row'],
      ['hold', 'Hold the long arrows'],
    ],
    paintrush: [
      ['side', 'Left thumb runs'],
      ['tap', 'Right thumb aims and shoots'],
      ['no', 'Hide behind bunkers. You have 3 lives'],
    ],
    bubble: [
      ['side', 'Drag to aim, let go to shoot'],
      ['tap', 'Match 3 or more of a color'],
      ['star', 'Free the little fish for extra points'],
    ],
    stack: [
      ['tap', 'Tap to drop the block'],
      ['star', 'Line it up to keep it wide'],
      ['no', 'The part that hangs over is cut off'],
    ],
    snake: [
      ['all', 'Swipe to turn'],
      ['star', 'Every fifth fruit is worth 30'],
      ['no', 'Stay off the walls and your tail'],
    ],
    hopper: [
      ['side', 'Hold and slide to steer'],
      ['tap', 'Quick tap to shoot up'],
      ['star', 'Grab springs, hats and jetpacks'],
    ],
    roadhop: [
      ['tap', 'Tap to hop forward'],
      ['all', 'Swipe to hop left, right or back'],
      ['star', 'Five stars make a bubble that saves you once'],
    ],
    piano: [
      ['tap', 'Tap each dark tile'],
      ['no', 'Don’t let one reach the bottom'],
      ['time', 'It keeps getting faster'],
    ],
    flick: [
      ['up', 'Swipe up from the ball to shoot'],
      ['side', 'Curve your swipe to bend it'],
      ['star', 'Corners and the target score more'],
    ],
    qb: [
      ['tap', 'Touch the field to start the play'],
      ['side', 'Drag to aim ahead of a receiver, let go to throw'],
      ['star', 'Catch scores its yards, touchdown 50'],
    ],
    tennis: [
      ['up', 'You run by yourself. Swipe up as the ball reaches you'],
      ['side', 'Swipe up-left or up-right to aim'],
      ['down', 'Swipe down for a lob, flick fast for topspin'],
    ],
    soccer: [
      ['turn', 'Turn your phone sideways'],
      ['side', 'Drag to aim, let go to pass or shoot'],
      ['all', 'Defending: drag to run, flick to tackle'],
    ],
    skee: [
      ['side', 'Pick your spot with the arrows'],
      ['up', 'Hold and swipe up to roll. Medium lands in the middle'],
      ['star', 'Middle is 50, corner cups are 100'],
    ],
    tilt: [
      ['tilt', 'Tilt your phone to roll the ball'],
      ['star', 'Grab stars, then reach the flag'],
      ['side', 'No tilt? Drag your finger'],
    ],
    pinball: [
      ['down', 'Pull the plunger down, let go'],
      ['hold', 'Hold left or right to flip'],
      ['star', 'Light 4 stars for 2 balls at once'],
    ],
    diner: [
      ['turn', 'Turn your phone sideways'],
      ['tap', 'Seat, order, serve, collect, clear'],
      ['star', 'Repeat a job for chain bonuses'],
    ],
    salon: [
      ['tap', 'Pick a tool, rub it on the pet'],
      ['star', 'Do the steps in order'],
      ['time', 'You have 75 seconds'],
    ],
    kart: [
      ['tilt', 'Turn your phone like a steering wheel'],
      ['hold', 'Hold DRIFT in a turn, let go to boost'],
      ['star', 'Drive through ? boxes, tap ITEM'],
    ],
    derby: [
      ['hold', 'Hold the button to load up'],
      ['time', 'Let go when the ball reaches the plate'],
      ['side', 'Early goes left, late goes right'],
    ],
    bowl: [
      ['side', 'Line up with the arrows'],
      ['up', 'Hold and swipe up to roll'],
      ['side', 'Bend the end of your swipe to curve it'],
    ],
    cornhole: [
      ['side', 'Line up with the arrows'],
      ['up', 'Hold and swipe up, faster goes farther'],
      ['star', 'In the hole is 3, on the board is 1'],
    ],
    archery: [
      ['hold', 'Hold the button to draw your bow'],
      ['side', 'Slide your finger to aim, then let go'],
      ['star', 'The gold middle is worth 10'],
    ],
    boxing: [
      ['tap', 'Tap to jab, swipe up for an uppercut'],
      ['hold', 'Hold both to guard, arrows to dodge'],
      ['star', 'Punch 1, knockdown 50, win 100'],
    ],
  };
  /* games that are tilted on a phone: with a mouse and a keyboard nothing is tilted */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    S.tilt = [
      ['side', 'Roll the ball with the arrow keys'],
      ['star', 'Grab stars, then reach the flag'],
      ['hold', 'Or drag where it should roll'],
    ];
    Object.defineProperty(S, 'kart', {
      get: () => [
        ['side', KartArt.set.gas ? 'Hold ↑ for gas, steer with ← and →' : 'Steer with ← and →'],
        ['hold', 'Hold space in a turn, let go to boost'],
        ['star', `Drive through ? boxes, press ${KartArt.set.gas ? 'E' : '↑'} to use it`],
      ],
    });
    // the rows that change with a keyboard, by their place in the list
    const WITH_KEYS = {
      snake: { 0: 'Turn with the arrow keys' },
      roadhop: { 0: 'Press ↑ to hop forward', 1: '← → ↓ hop to the side or back' },
      stack: { 0: 'Press space to drop the block' },
      hopper: { 0: 'Steer with ← and →', 1: 'Press space to shoot up' },
      bubble: { 0: '← → aim, space shoots, ↓ swaps' },
      pinball: { 0: 'Hold space, let go to launch', 1: 'Flip with ← and →' },
      piano: { 0: 'Play the dark tiles with D, F, J, K' },
      rock: { 0: 'Pick a song, then play A, S, D, F, G' },
      dance: { 0: 'Pick a song, then use the arrow keys', 1: 'Press as they land on the row' },
      paintrush: { 0: 'Run with the arrow keys', 1: 'Space aims and shoots' },
      diner: { 0: 'Space picks guests, a number seats them', 1: 'Numbers are tables, Q, W, E, R the counter' },
    };
    for (const [key, rows] of Object.entries(WITH_KEYS))
      for (const [row, words] of Object.entries(rows)) S[key][row][1] = words;
  }
  /* top and bottom of the drawn person inside its picture, measured once */
  window.figureBox = im => {
    if (im._bx) return im._bx;
    const H = im._h | 0;
    let t = 0,
      b = H;
    attempt(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 50;
      canvas.height = Math.ceil(H / 4);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(im, 0, 0, 50, H / 4);
      const d = ctx.getImageData(0, 0, 50, canvas.height).data,
        on = y => {
          for (let q = 0; q < 50; q++) if (d[(y * 50 + q) * 4 + 3] > 60) return 1;
          return 0;
        };
      let y0 = 0,
        y1 = canvas.height - 1;
      while (y0 < y1 && !on(y0)) y0++;
      while (y1 > y0 && !on(y1)) y1--;
      if (y1 > y0) {
        t = y0 * 4;
        b = y1 * 4 + 4;
      }
    });
    return (im._bx = [t, b]);
  };
  window.arcadeHowTo = k =>
    !S[k]
      ? ''
      : '<ul class="wksteps">' +
        S[k]
          .map(
            ([i, t]) =>
              '<li><i><svg viewBox="0 0 24 24" aria-hidden="true">' + I[i] + '</svg></i><span>' + t + '</span></li>',
          )
          .join('') +
        '</ul>';
})();
