/*
 * Sound. One mute switch and one audio context for the whole app, and the two calls every game uses:
 *
 *   playEffect(name, { vol, pitch })   something happened in the game (the ball bounced, a card landed)
 *   playSound(name)                  a moment of the app itself (a tap, a game starting, a win)
 *
 * The names are those of the Lavi Sound Kit (sound/sound-kit.js). A few games have softer voices for
 * some of them (sound/soft-voices.js), and four sounds are recordings.
 */
window.SoundState = { muted: Saved.get('gn-mute') === '1', acs: [], context: null, lastAt: 0 };

/*
 * Every audio context is noted, so that mute also silences the games that make their own sounds. The 3D games run
 * in a page of their own inside the app and ask for the same (tv3d/app-settings.js).
 */
function followSoundSwitch(page) {
  const made = new Set();
  for (const name of ['AudioContext', 'webkitAudioContext']) {
    const Context = page[name];
    if (!Context) continue;
    page[name] = class extends Context {
      constructor(...args) {
        super(...args);
        SoundState.acs.push(this);
        made.add(this);
        if (SoundState.muted) this.suspend();
        this.addEventListener('statechange', () => (this.hasPlayed ||= this.state === 'running'));
      }
      resume() {
        return SoundState.muted ? Promise.resolve() : super.resume();
      }
    };
  }
  for (const moment of ['touchend', 'click', 'visibilitychange'])
    page.document.addEventListener(moment, wakeSound, { capture: true, passive: true });
  if (page === window) return;
  page.addEventListener('pagehide', () => {
    SoundState.acs = SoundState.acs.filter(context => !made.has(context)); // the game is closed
  });
}
followSoundSwitch(window);

/*
 * iPhones let sound start only when a finger lifts, and stop it for a call, an alarm or a locked screen ('interrupted')
 * without always starting it again. So every lifted finger, and coming back to the app, wakes what should be sounding.
 * One that a game stopped itself (a break) stays stopped.
 */
function wakeSound() {
  if (SoundState.muted || document.hidden) return;
  for (const context of SoundState.acs)
    if (context.state === 'interrupted' || (context.state === 'suspended' && !context.hasPlayed))
      context.resume().catch(() => {}); // too early: the next tap tries again
}

/* the audio context that all games share, made for the first sound */
function sharedAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!SoundState.context) SoundState.context = new Context();
  if (SoundState.context.state !== 'running' && !SoundState.muted) SoundState.context.resume().catch(() => {});
  return SoundState.context;
}

/* it takes a moment to make, so it is made as the finger comes down, before the tap that wants a sound */
addEventListener('pointerdown', () => SoundState.muted || attempt(sharedAudio), { once: true, capture: true });

function setMuted(on) {
  SoundState.muted = on;
  Saved.set('gn-mute', on ? '1' : '0');
  for (const context of SoundState.acs)
    if (context.state !== 'closed') (on ? context.suspend() : context.resume()).catch(() => {});
}

/* how a game sound feels in the hand; the ones not named here are only heard */
const EFFECT_VIBRATIONS = {
  tick: 'light',
  tok: 'light',
  tap: 'light',
  plip: 'light',
  beep: 'light',
  note: 'light',
  thwip: 'light',
  whoosh: 'medium',
  pop: 'medium',
  thunk: 'medium',
  clack: 'medium',
  clunk: 'medium',
  clank: 'medium',
  thup: 'medium',
  coin: 'medium',
  boing: 'medium',
  swish: 'medium',
  splash: 'medium',
  ding: 'medium',
  crunch: 'heavy',
  win: 'win',
};
const SOUND_VIBRATIONS = { tap: 8, ding: [12, 40, 12], win: [20, 40, 20, 40, 60] };
const WIN_WAIT = 350; // ms: the result card's win tune gets this long to take the place of the short win sound
const DING_GAP = 300;

function playEffect(name, options = {}) {
  const buzz = EFFECT_VIBRATIONS[name],
    faint = buzz === 'light' && options.vol != null && options.vol < 0.5;
  if (buzz && !faint && !options.nohap) PhoneBuzz.play(buzz);
  if (SoftVoices.leavesOut(name)) return;
  SoundState.lastAt = performance.now();
  if (SoundState.muted || SoftVoices.menuTapPlayed(name) || SoftVoices.playFor(name, options)) return;
  if (Recordings.has(name)) Recordings.play(name, options);
  else SoundKit.play(name, options);
}

function playSound(name) {
  if (name !== 'win') return playSoundEffect(name);
  if (WinTune.isPlaying()) return;
  setTimeout(() => {
    if (!WinTune.isPlaying()) playSoundEffect('win');
  }, WIN_WAIT);
}
function playSoundEffect(name) {
  const now = performance.now();
  if (name === 'ding') {
    if (now - playSoundEffect.lastDing < DING_GAP) return;
    playSoundEffect.lastDing = now;
  }
  SoundState.lastAt = now;
  navigator.vibrate(SOUND_VIBRATIONS[name] || 30);
  if (SoundState.muted || (name === 'tap' && SoftVoices.tapPlayed())) return;
  SoundKit.play(name);
}
playSoundEffect.lastDing = -Infinity;

/*
 * Recordings: files in snd/, fetched and unpacked once and then played from memory. Until a file is there,
 * play() returns false and the caller can use another sound.
 */
const Recordings = (() => {
  const files = {
    jet: { file: 'jet.wav', vol: 0.3 }, // Sea Battle: the plane
    bell: { file: 'bell.wav', vol: 0.5 }, // Word Search: time is up
    sting: { file: 'sting.mp3', vol: 0.42 }, // Clue: a suggestion
    winTune: { file: 'win.mp3', vol: 0.85 }, // the result card of a won game
  };
  const has = name => Object.hasOwn(files, name);

  async function load(name) {
    const entry = files[name];
    if (entry.asked) return;
    entry.asked = true;
    try {
      const answer = await fetch(`snd/${entry.file}`);
      if (!answer.ok) throw new Error(`snd/${entry.file}: ${answer.status}`);
      entry.sound = await sharedAudio().decodeAudioData(await answer.arrayBuffer());
    } catch (error) {
      entry.asked = false; // offline: the next touch tries again
      report(error);
    }
  }

  function play(name, { vol = 1, pitch = 1 } = {}) {
    const { sound, vol: loudness } = files[name];
    if (!sound) {
      load(name);
      return false;
    }
    const audio = sharedAudio(),
      source = audio.createBufferSource(),
      gain = audio.createGain();
    source.buffer = sound;
    source.playbackRate.value = pitch;
    gain.gain.value = loudness * vol;
    source.connect(gain).connect(audio.destination);
    source.start();
    return true;
  }
  const loadAll = () => Object.keys(files).forEach(load);
  return { has, loadAll, play, ready: name => !!files[name].sound };
})();

/* phones allow sound from the first touch on */
for (const type of ['pointerdown', 'touchend', 'keydown']) {
  document.addEventListener(type, () => Recordings.loadAll(), {
    capture: true,
    once: true,
    passive: true,
  });
}

/* a won game's result card plays the Lavi Games win tune, the same as on the big screen */
const WinTune = (() => {
  const LENGTH = 2500,
    GAP = 4000; // never twice in a row
  let startedAt = -Infinity;
  const isPlaying = () => performance.now() - startedAt < LENGTH;
  function play() {
    if (SoundState.muted || performance.now() - startedAt < GAP) return;
    if (Recordings.play('winTune')) startedAt = performance.now();
  }
  return { play, isPlaying };
})();
