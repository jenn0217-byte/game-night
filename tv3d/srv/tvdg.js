/* Made by tools/one-phone-rules.js from server/games/tvdg.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// the phone's Draw & Guess (Draw Something style) on the TV.
// Two players take turns: the drawer picks a word and draws it on their phone, the drawing appears on the TV as it is drawn
// the other player spells the word from letter tiles on their phone. Keep the streak alive. Team game: you play together.
// A computer player fills the other seat for one person (it draws simple pictures and guesses).
'use strict';
const TITLE = 'Doodle Duo';
const nmOf = (ctx, s) => (ctx.names || {})[s] || s;
const W = {
  1: 'apple ball banana bed bee bird boat book bread bus cake car cat chair cloud cookie cup dog door duck egg eye fish flower frog ghost hat heart house ice kite leaf moon mouse nose pizza rain ring sock star sun tree truck worm cheese candy shoe bell key lamp spoon snail pig cow fork smile ant arm bag bat beach bear bone boot bow box brush button cap carrot chain chicken clock comb corn crab desk drum ear fan fence fire flag foot frame gift glass glove grapes hammer hand horse jar kitten leg lemon lips lock map mitten mushroom nail nest net owl pan pants pear pen pencil pillow plate rabbit rope sandwich scissors shell ship shirt snake soap spider stairs table tent tie tooth towel train wheel window zipper'.split(
    ' ',
  ),
  2: 'airplane,anchor,backpack,balloon,bridge,butterfly,cactus,camera,campfire,castle,crown,dinosaur,dragon,fireworks,giraffe,guitar,hamburger,helicopter,igloo,jellyfish,ladder,lighthouse,lobster,mermaid,octopus,parrot,penguin,pirate,rainbow,robot,rocket,scarecrow,shark,skateboard,snowman,sunflower,tornado,turtle,unicorn,vampire,volcano,waterfall,whale,wizard,zombie,popcorn,pumpkin,cupcake,bathtub,toaster,accordion,alligator,astronaut,avocado,ballerina,barn,beaver,bicycle,birdhouse,bow tie,bulldozer,calculator,candle,canoe,caterpillar,chef,chimney,clown,compass,cowboy,crocodile,dolphin,doughnut,dragonfly,drawbridge,elephant,elevator,envelope,escalator,fairy,feather,firetruck,flamingo,fountain,garden,genie,globe,grasshopper,hammock,harp,headphones,hedgehog,iceberg,island,kangaroo,knight,ladybug,lawnmower,lion,magnet,microphone,microscope,monkey,motorcycle,necklace,ostrich,parachute,peacock,piano,pineapple,popsicle,porcupine,raccoon,reindeer,rooster,saxophone,scooter,seahorse,sled,sloth,squirrel,starfish,strawberry,submarine,suitcase,swan,sword,teapot,telescope,toothbrush,treasure,trophy,trumpet,umbrella,walrus,watermelon,wheelbarrow,windmill,witch,zebra,ghost ship,hot air balloon,ice cream,palm tree,rocking chair,shopping cart,traffic light'.split(
    ',',
  ),
  3: [
    'sleepwalking',
    'brain freeze',
    'road trip',
    'sunburn',
    'karaoke',
    'selfie',
    'traffic jam',
    'breakfast in bed',
    'pillow fort',
    'bubble bath',
    'couch potato',
    'game night',
    'thunderstorm',
    'bonfire',
    'time travel',
    'haunted house',
    'beach day',
    'ice skating',
    'hot tub',
    'movie night',
    'roller coaster',
    'farmers market',
    'sleepover',
    'zoo',
    'aquarium',
    'camping',
    'fishing',
    'birthday',
    'wedding',
    'art class',
    'baking cookies',
    'barbecue',
    'blowing bubbles',
    'lightning storm',
    'bungee jumping',
    'car wash',
    'cat nap',
    'chasing the bus',
    'costume party',
    'dance party',
    'daydreaming',
    'dizzy',
    'dog walking',
    'fire drill',
    'flat tire',
    'food fight',
    'fortune teller',
    'full moon',
    'gardening',
    'hide and seek',
    'hiccups',
    'high five',
    'jump rope',
    'laundry day',
    'left handed',
    'lost and found',
    'magic trick',
    'marching band',
    'missing sock',
    'moving day',
    'musical chairs',
    'nightmare',
    'photo booth',
    'picnic',
    'pie in the face',
    'pinky promise',
    'playing catch',
    'puppet show',
    'rainy day',
    'rock climbing',
    'sandcastle',
    'scuba diving',
    'shooting star',
    'skydiving',
    'sleeping in',
    'snowball fight',
    'spilled milk',
    'staring contest',
    'stage fright',
    'stuck in the mud',
    'surfing',
    'surprise party',
    'tea party',
    'tickling',
    'toothache',
    'treasure hunt',
    'tug of war',
    'walking the dog',
    'window shopping',
    'yard sale',
  ],
};
/* simple pictures the computer player draws (800 x 800 space) */
const circ = (cx, cy, r, ry, n) => {
  const p = [];
  n = n || 28;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    p.push(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * (ry || r)));
  }
  return p;
};
const CLIP = {
  sun: [
    { c: '#FF9F1C', w: 14, p: circ(400, 400, 130) },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(k => {
      const a = (k * Math.PI) / 4;
      return {
        c: '#FF9F1C',
        w: 12,
        p: [
          (400 + Math.cos(a) * 180) | 0,
          (400 + Math.sin(a) * 180) | 0,
          (400 + Math.cos(a) * 260) | 0,
          (400 + Math.sin(a) * 260) | 0,
        ],
      };
    }),
  ],
  house: [
    { c: '#8B5E3C', w: 12, p: [200, 380, 200, 680, 600, 680, 600, 380] },
    { c: '#FF3B5C', w: 12, p: [160, 400, 400, 170, 640, 400] },
    { c: '#1F8BFF', w: 10, p: [350, 680, 350, 520, 450, 520, 450, 680] },
  ],
  tree: [
    { c: '#8B5E3C', w: 18, p: [380, 700, 380, 470, 420, 470, 420, 700] },
    { c: '#2BB673', w: 14, p: circ(400, 330, 170, 150) },
  ],
  heart: [
    {
      c: '#FF3B5C',
      w: 14,
      p: [400, 650, 200, 430, 170, 330, 220, 240, 310, 220, 400, 300, 490, 220, 580, 240, 630, 330, 600, 430, 400, 650],
    },
  ],
  star: [
    {
      c: '#FFD60A',
      w: 14,
      p: [400, 140, 465, 320, 650, 320, 500, 430, 560, 620, 400, 505, 240, 620, 300, 430, 150, 320, 335, 320, 400, 140],
    },
  ],
  moon: [
    {
      c: '#FFD60A',
      w: 14,
      p: [480, 160, 360, 190, 270, 300, 260, 440, 330, 580, 470, 640, 560, 620, 450, 560, 390, 440, 400, 300, 480, 160],
    },
  ],
  fish: [
    { c: '#1F8BFF', w: 14, p: circ(360, 400, 190, 110) },
    { c: '#1F8BFF', w: 14, p: [540, 400, 680, 300, 680, 500, 540, 400] },
    { c: '#1E2233', w: 16, p: [270, 370, 272, 372] },
  ],
  flower: [
    { c: '#2BB673', w: 12, p: [400, 460, 400, 720] },
    ...[0, 1, 2, 3, 4].map(k => {
      const a = (k * Math.PI * 2) / 5;
      return { c: '#FF3B5C', w: 12, p: circ((400 + Math.cos(a) * 90) | 0, (330 + Math.sin(a) * 90) | 0, 60) };
    }),
    { c: '#FFD60A', w: 14, p: circ(400, 330, 40) },
  ],
  cloud: [
    {
      c: '#1F8BFF',
      w: 12,
      p: [
        180, 520, 160, 440, 220, 380, 300, 390, 340, 300, 440, 280, 510, 340, 560, 330, 630, 380, 640, 460, 600, 520,
        180, 520,
      ],
    },
  ],
  apple: [
    { c: '#FF3B5C', w: 14, p: circ(400, 440, 190, 180) },
    { c: '#8B5E3C', w: 12, p: [400, 260, 420, 170] },
    { c: '#2BB673', w: 12, p: [420, 210, 500, 170, 520, 230, 420, 210] },
  ],
  cat: [
    { c: '#1E2233', w: 12, p: circ(400, 420, 200, 180) },
    { c: '#1E2233', w: 12, p: [240, 320, 250, 160, 350, 250] },
    { c: '#1E2233', w: 12, p: [450, 250, 550, 160, 560, 320] },
    { c: '#1E2233', w: 14, p: [330, 400, 332, 402] },
    { c: '#1E2233', w: 14, p: [470, 400, 472, 402] },
    { c: '#1E2233', w: 8, p: [300, 470, 150, 450] },
    { c: '#1E2233', w: 8, p: [500, 470, 650, 450] },
  ],
  ball: [
    { c: '#1F8BFF', w: 14, p: circ(400, 400, 210) },
    { c: '#FF3B5C', w: 12, p: [190, 400, 610, 400] },
  ],
  smile: [
    { c: '#FFD60A', w: 14, p: circ(400, 400, 230) },
    { c: '#1E2233', w: 16, p: [320, 340, 322, 342] },
    { c: '#1E2233', w: 16, p: [480, 340, 482, 342] },
    { c: '#1E2233', w: 12, p: [290, 460, 340, 520, 400, 540, 460, 520, 510, 460] },
  ],
};
const pick = (ctx, a) => a[Math.floor((ctx.rng || Math.random)() * a.length)];
function choices(ctx, st) {
  const used = new Set(st.used);
  return [1, 2, 3].map(t => {
    const l = W[t].filter(w => !used.has(w));
    return pick(ctx, l.length ? l : W[t]);
  });
}
const letters = w =>
  String(w || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
function bank(ctx, w) {
  const L = letters(w).split(''),
    need = Math.max(12, Math.ceil(L.length / 6) * 6 + 6),
    AZ = 'ABCDEFGHIJKLMNOPRSTUW';
  while (L.length < need) L.push(pick(ctx, AZ.split('')));
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor((ctx.rng || Math.random)() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
}
function cleanArt(a) {
  if (!Array.isArray(a)) return [];
  const out = [];
  let n = 0;
  for (const k of a.slice(0, 400)) {
    if (!k || !Array.isArray(k.p)) continue;
    const p = k.p.slice(0, 3000).map(v => Math.max(0, Math.min(800, v | 0)));
    if (p.length < 2) continue;
    n += p.length;
    if (n > 40000) break;
    out.push({
      c: /^#[0-9a-f]{6}$/i.test(k.c) ? k.c : '#1E2233',
      w: Math.max(3, Math.min(40, +k.w || 10)),
      p: p.length % 2 ? p.slice(0, -1) : p,
    });
  }
  return out;
}
const oth = (st, s) => st.P.find(x => x !== s);
function fin(st, ctx) {
  if (st.phase === 'end') return;
  st.phase = 'end';
  const n = st.got,
    t = st.done;
  ctx.finish('tie', `You guessed ${n} of ${t} drawing${t === 1 ? '' : 's'} together. Best streak ${st.best}`, []);
}
function newTurn(st, ctx) {
  if (st.done >= st.N) return fin(st, ctx);
  st.phase = 'pick';
  st.word = '';
  st.tier = 0;
  st.ink = [];
  st.art = null;
  st.bank = null;
  st.hints = 0;
  st.wrong = 0;
  st.miss = '';
  st.k++;
  st.choices = ctx.isOn(st.drawer)
    ? choices(ctx, st)
    : [
        pick(
          ctx,
          Object.keys(CLIP).filter(w => !st.used.includes(w)),
        ) || 'sun',
        '',
        '',
      ];
  if (!ctx.isOn(st.drawer)) {
    const g = st.gid,
      k = st.k;
    ctx.after(2200, () => {
      if (st.gid !== g || st.k !== k || st.phase !== 'pick') return;
      setWord(st, ctx, st.choices[0], 1);
      const art = CLIP[st.word] || CLIP.sun;
      let i = 0;
      const step = () => {
        if (st.gid !== g || st.phase !== 'draw') return;
        if (i < art.length) {
          st.ink = art.slice(0, ++i);
          ctx.push && ctx.push();
          ctx.after(700, step);
        } else sendArt(st, ctx, art);
      };
      ctx.after(900, step);
    });
  }
}
function setWord(st, ctx, w, tier) {
  st.word = w;
  st.tier = tier;
  st.used.push(w);
  st.phase = 'draw';
  st.ink = [];
  st.k++;
  st.t0 = Date.now();
}
function sendArt(st, ctx, a) {
  st.art = cleanArt(a);
  st.ink = st.art;
  st.bank = bank(ctx, st.word);
  st.phase = 'guess';
  st.k++;
  st.t1 = Date.now();
  const gs = oth(st, st.drawer);
  if (!ctx.isOn(gs)) {
    const g = st.gid,
      k = st.k,
      lv = ctx.level === 'hard' ? 0.9 : ctx.level === 'easy' ? 0.6 : 0.75;
    ctx.after(6000 + Math.floor((ctx.rng || Math.random)() * 7000), () => {
      if (st.gid !== g || st.k !== k || st.phase !== 'guess') return;
      if ((ctx.rng || Math.random)() < lv) result(st, ctx, true);
      else result(st, ctx, false);
    });
  }
}
function result(st, ctx, ok) {
  const gs = oth(st, st.drawer);
  st.done++;
  if (ok) {
    st.got++;
    st.streak++;
    st.best = Math.max(st.best, st.streak);
    const pts = Math.max(0, st.tier - (st.hints ? 1 : 0)) + 1;
    st.P.forEach(s => (st.scores[s] += pts));
  } else st.streak = 0;
  st.last = { ok, word: st.word, by: gs, drawer: st.drawer, tier: st.tier };
  st.gal.push({ w: st.word, by: st.drawer, ok, a: st.art || [] });
  if (st.gal.length > 12) st.gal.shift();
  st.phase = 'result';
  st.k++;
  const g = st.gid,
    k = st.k;
  ctx.after(4200, () => {
    if (st.gid !== g || st.k !== k) return;
    st.drawer = gs;
    newTurn(st, ctx);
  });
}
const tvdg = {
  key: 'tvdg',
  title: TITLE,
  icon: '🖍️',
  cat: 'Party',
  min: 2,
  max: 2,
  hideHost: true,
  blurb:
    'Take turns: one of you draws a word on your phone, the other spells it from letter tiles. Keep the streak alive.',
  create(ctx, o) {
    const r = ctx.rng || Math.random,
      P = (ctx.players || ['p1', 'p2']).slice(0, 2);
    return {
      P,
      N: (o && +o.n) || 6,
      phase: 'pick',
      drawer: P[Math.floor(r() * 2)],
      k: 0,
      done: 0,
      got: 0,
      streak: 0,
      best: 0,
      used: [],
      gal: [],
      last: null,
      scores: Object.fromEntries(P.map(s => [s, 0])),
      opts: o,
    };
  },
  begin(st, ctx) {
    newTurn(st, ctx);
  },
  input(st, s, m, ctx) {
    if (!st.P.includes(s)) return;
    const a = m.a;
    if (st.phase === 'pick' && s === st.drawer) {
      if (a === 'word') {
        const i = +m.i;
        if (!(i >= 0 && i < 3) || !st.choices[i]) return;
        return setWord(st, ctx, st.choices[i], i + 1);
      }
      if (a === 'own') {
        const w = String(m.w || '')
          .trim()
          .slice(0, 20);
        if (letters(w).length < 2) return;
        return setWord(st, ctx, w.toLowerCase(), 2);
      }
      if (a === 'reroll') {
        st.choices = choices(ctx, st);
        st.k++;
        return;
      }
    }
    if (st.phase === 'draw' && s === st.drawer) {
      if (a === 'ink') {
        st.ink = cleanArt(m.strokes);
        return;
      }
      if (a === 'art') {
        const c = cleanArt(m.strokes);
        if (!c.length) return;
        return sendArt(st, ctx, c);
      }
    }
    if (st.phase === 'guess' && s === oth(st, st.drawer)) {
      if (a === 'guess') {
        if (letters(m.w) === letters(st.word)) return result(st, ctx, true);
        st.wrong++;
        st.miss = letters(m.w).slice(0, 20);
        st.k++;
        return;
      }
      if (a === 'hint') {
        if (st.hints < letters(st.word).length - 1) {
          st.hints++;
          st.k++;
        }
        return;
      }
      if (a === 'giveup') return result(st, ctx, false);
    }
  },
  gone(st, s, ctx) {
    if (!st.P.includes(s) || st.phase === 'end') return;
    const g = st.gid,
      k = st.k; // a short drop is fine; after 15 s the round moves on without that phone
    ctx.after(15000, () => {
      if (st.gid !== g || st.k !== k || ctx.isOn(s)) return;
      if ((st.phase === 'pick' || st.phase === 'draw') && s === st.drawer) return newTurn(st, ctx);
      if (st.phase === 'guess' && s !== st.drawer) return result(st, ctx, false);
    });
  },
  pub(st) {
    const L = letters(st.word);
    return {
      gid: st.gid,
      over: st.over,
      phase: st.phase,
      P: st.P,
      drawer: st.drawer,
      guesser: oth(st, st.drawer),
      n: st.phase === 'result' || st.phase === 'end' ? st.done : st.done + 1, // the drawing on show
      N: st.N,
      k: st.k,
      streak: st.streak,
      best: st.best,
      got: st.got,
      ink: ['draw', 'guess', 'result'].includes(st.phase) ? st.ink : [],
      len:
        st.phase === 'guess' || st.phase === 'result' ? st.word.split('').map(c => (/[a-z]/i.test(c) ? 1 : 0)) : null,
      hint: st.phase === 'guess' ? L.slice(0, st.hints) : '',
      wrong: st.wrong,
      miss: st.phase === 'guess' ? st.miss || '' : '', // the last wrong guess
      marks: st.gal.map(d => (d.ok ? 1 : 0)), // how each drawing went
      last: st.last,
      tier: st.tier,
      scores: st.scores,
      gal: st.phase === 'end' ? st.gal : null,
    };
  },
  priv(st, s) {
    if (s === st.drawer && st.phase === 'pick') return { choices: st.choices };
    if (s === st.drawer && (st.phase === 'draw' || st.phase === 'guess')) return { word: st.word };
    if (s !== st.drawer && st.phase === 'guess')
      return { bank: st.bank, word: st.word.toUpperCase().replace(/[A-Z]/g, '_') };
    return {};
  },
  _t: { CLIP, W, letters },
};
module.exports = [tvdg];

(window.TV3D_MODS=window.TV3D_MODS||{})["tvdg"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["tvdg"]=[].concat(module.exports).find(function(x){return x&&x.key==="tvdg"})||module.exports})();
