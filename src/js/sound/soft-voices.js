/*
 * Soft voices: bubble, wood and glass, made on the spot. Menu taps use them, and so do the games whose
 * kit sounds felt too hard or too busy (Sorry!, Snake, Skee-Ball, Sea Battle's shots, Flick Kick).
 */
const SoftVoices = (() => {
  const LOUDNESS = { bubble: 0.28, wood: 0.27, glass: 0.4 };
  const clamp = (low, x, high) => Math.max(low, Math.min(high, x));

  /* one note: a pitch that may slide, a quick rise and a fade; [seconds, value] pairs on the audio clock */
  function note(audio, out, { at, type = 'sine', from, to, slide, rise, peak, length, tail = 0.02 }) {
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.type = type;
    if (to) {
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(to, at + slide);
    } else osc.frequency.value = from;
    if (rise) {
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(peak, at + rise);
    } else gain.gain.setValueAtTime(peak, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    osc.connect(gain).connect(out);
    osc.start(at);
    osc.stop(at + length + tail);
  }
  function lowpass(audio, out, frequency) {
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    filter.connect(out);
    return filter;
  }

  const voices = {
    /* a rounded blip that slides up */
    bubble(audio, out, at, pitch, big) {
      const length = big ? 0.11 : 0.075;
      note(audio, lowpass(audio, out, 2400), {
        at,
        from: 520 * pitch,
        to: (big ? 880 : 760) * pitch,
        slide: length * 0.6,
        rise: 0.006,
        peak: 0.55,
        length,
      });
    },
    /* a muted knock and a quiet overtone */
    wood(audio, out, at, pitch, big) {
      const soft = lowpass(audio, out, 1600),
        length = big ? 0.1 : 0.07,
        low = pitch * (big ? 0.9 : 1);
      note(audio, soft, { at, from: 330 * low, to: 250 * low, slide: length, rise: 0.004, peak: 0.7, length });
      note(audio, soft, { at, from: 660 * low, to: 520 * low, slide: length, rise: 0.004, peak: 0.18, length });
    },
    /* a tiny tick with a short ring */
    glass(audio, out, at, pitch, big) {
      const length = big ? 0.22 : 0.12,
        rings = [
          [1318, 0.26],
          [1976, 0.09],
        ];
      if (big) rings.push([2637, 0.05]);
      rings.forEach(([frequency, peak], i) =>
        note(audio, out, { at: at + (big ? i * 0.035 : 0), from: frequency * pitch, rise: 0.003, peak, length }),
      );
    },
  };

  /* Sea Battle's shots: no noise and no splash */
  const shots = {
    miss(audio, out, at) {
      const soft = lowpass(audio, out, 1400);
      note(audio, soft, {
        at,
        type: 'triangle',
        from: 330,
        to: 230,
        slide: 0.12,
        rise: 0.005,
        peak: 0.6,
        length: 0.12,
      });
      note(audio, soft, {
        at,
        type: 'triangle',
        from: 495,
        to: 345,
        slide: 0.09,
        rise: 0.005,
        peak: 0.15,
        length: 0.09,
      });
    },
    /* a round low punch with a bright click on top */
    hit(audio, out, at) {
      note(audio, out, { at, from: 150, to: 52, slide: 0.26, rise: 0.006, peak: 1, length: 0.3 });
      note(audio, out, { at, type: 'triangle', from: 1100, to: 500, slide: 0.04, peak: 0.35, length: 0.05 });
    },
    /* the punch, then a rising chime */
    sunk(audio, out, at) {
      shots.hit(audio, out, at);
      [1047, 1319, 1568].forEach((from, i) =>
        note(audio, out, { at: at + 0.14 + i * 0.09, from, rise: 0.004, peak: 0.28, length: 0.32 }),
      );
    },
  };
  const SHOT_LOUDNESS = { miss: 0.32, hit: 0.5, sunk: 0.5 };

  /* plays a voice at a given volume, delay seconds from now */
  function sound(voice, volume, pitch, big, delay = 0) {
    const audio = sharedAudio(),
      out = audio.createGain();
    out.gain.value = volume;
    out.connect(audio.destination);
    (voices[voice] || shots[voice])(audio, out, audio.currentTime + 0.002 + delay, pitch, big);
    SoundState.lastAt = performance.now();
  }
  const say = (voice, volume, pitch, big) => sound(voice, volume * LOUDNESS[voice], clamp(0.75, pitch, 1.3), big);

  /* the sounds that a game replaces while its screen is up: [voice, pitch, big] */
  const GAMES = [
    {
      screen: '.rhscene', // Sorry!
      sounds: {
        tick: ['bubble', 1],
        clack: ['bubble', 0.85],
        plip: ['bubble', 1.1],
        tok: ['bubble', 0.95],
        tap: ['bubble', 1],
        thwip: ['glass', 1],
        whoosh: ['glass', 1.1, true],
        note: ['glass', 1, true],
        boing: ['wood', 0.8, true],
        thunk: ['wood', 0.75],
      },
    },
    {
      screen: '[data-act=snake-quit]',
      sounds: {
        pop: ['bubble', 1.15], // the apple
        thunk: ['wood', 0.75, true], // the crash
        tick: ['bubble', 1],
        tok: ['bubble', 0.95],
        plip: ['bubble', 1.1],
        clack: ['bubble', 0.9],
        whoosh: ['glass', 1],
      },
    },
    {
      screen: '[data-act=skee-quit]',
      asIs: true, // always the same loudness and pitch
      sounds: {
        whoosh: ['wood', 0.9], // the roll
        clunk: ['wood', 1.1], // over the hump
        thunk: ({ pitch }) => (pitch > 1 ? ['bubble', 0.9, true] : ['wood', 0.75]), // into a hole, or the gutter
        tick: ['bubble', 1],
        tok: ['bubble', 1],
        plip: ['bubble', 1],
        pop: ['bubble', 1],
      },
    },
  ];
  const inGame = () => document.body.classList.contains('ingame');
  const onScreen = selector => !!document.querySelector(`#view ${selector}`);
  const gameWith = name => (inGame() ? GAMES.find(g => g.sounds[name] && onScreen(g.screen)) : null);

  function playFor(name, options) {
    const shot = { splash: 'miss', thunk: 'hit' }[name];
    if (shot && onScreen('#sea-main')) {
      shoot(shot, options);
      return true;
    }
    const game = gameWith(name);
    if (!game) return false;
    const entry = game.sounds[name],
      [voice, pitch, big] = typeof entry === 'function' ? entry(options) : entry;
    if (game.asIs) say(voice, 1, pitch, big);
    else
      say(
        voice,
        options.vol == null ? 1 : Math.min(1, options.vol + 0.3),
        pitch * clamp(0.8, options.pitch || 1, 1.25),
        big,
      );
    return true;
  }
  function shoot(shot, { vol } = {}) {
    if (SoundState.muted) return;
    sound(shot, SHOT_LOUDNESS[shot] * (vol == null ? 1 : Math.min(1, vol + 0.1)));
  }

  /* Candy Land's hops make no notes, and a spinner ticks only in Clue */
  const leavesOut = name =>
    (name === 'note' && inGame() && onScreen('.gp-cdl')) ||
    (name === 'ratchet' && !onScreen(':is(.kq,.gp-clue,.kq-env)'));

  /* Menu taps: one soft blip for every button outside a game, a chime for the ones that open or start a game */
  const OPENS_GAME = /^(new|open|surprise|practice-on|[a-z0-9]+-(start|play|go))$/;
  const SAME_TAP = 450,
    SAME_DRAW = 600; // ms
  const REPEATS_TAP = new Set(['tick', 'tap', 'tok', 'plip', 'pop', 'clack']);
  let menuTapAt = -Infinity,
    drawAt = -Infinity;

  function menuTap(target) {
    if (!target.closest || target.closest('canvas,input,textarea,select')) return null;
    const button = target.closest('[data-act],button');
    if (!button || button.disabled) return null;
    const act = button.dataset.act || '';
    if (inGame()) return act === 'home' || act === 'tab' ? 'bubble' : null;
    const opens = OPENS_GAME.test(act) && !(act === 'new' && !button.dataset.k);
    return opens ? 'glass' : 'bubble';
  }
  document.addEventListener(
    'click',
    ({ target }) => {
      if (target.closest && target.closest('[data-act=trail-draw]')) drawAt = performance.now();
      const voice = menuTap(target);
      if (!voice) return;
      menuTapAt = SoundState.lastAt = performance.now();
      if (!SoundState.muted) say(voice, 1, 1, voice === 'glass');
    },
    true,
  );
  const justTapped = () => performance.now() - menuTapAt < SAME_TAP;
  const menuTapPlayed = name => REPEATS_TAP.has(name) && justTapped();
  /* the tap sound of a game, unless this tap has been heard already or the game has its own */
  function tapPlayed() {
    if (justTapped() || (performance.now() - drawAt < SAME_DRAW && inGame() && onScreen('.gp-cdl'))) return true;
    if (!inGame() || !onScreen('.rhscene')) return false;
    say('bubble', 1, 1);
    return true;
  }

  return { sound, shoot, playFor, leavesOut, menuTapPlayed, tapPlayed };
})();
