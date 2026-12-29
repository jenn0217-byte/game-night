/* Made by tools/one-phone-rules.js from server/games/draw.js. Do not edit here. */
(function(){var module={exports:{}},require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Scribble Party: a drawing and bluffing party game for 2 to 8 phones. Lavi hosts.
// Matched to real Drawful 2 footage (YouTube pkSQYhz9n8k): everyone gets their own weird prompt and two colours and
// draws at the same time on their phone (~90 s, ends when all are in). Then each drawing shows on the TV, one at a time
// everyone except the artist writes a fake title (~40 s), then everyone picks the real title from the fakes (~30 s).
// Reveal: only the fakes somebody picked, fewest pickers first (who fell for it, then whose fake it was), then the actual
// title and who found it, then the summary of every title with its points. Two rounds; round 2 is worth double.
// Points: 500 for each player your fake fools, 500 for finding the actual title, and the artist gets 1000 for each
// player who found it (Drawful rules). Small games get Lavi's own titles mixed in so there are always 4+ choices.
'use strict';
const andList = (function(){var module={exports:{}};
/* "Ann, Ben and Mom": names in a sentence, for any number of players */
module.exports = a => (a.length < 3 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

;return module.exports})();
const CARD = [0, 7000, 7000],
  DRAW = 90000,
  COLLECT = 1800,
  SHOW = 3200,
  WRITE = 40000,
  PICK = 30000;
const LIE_SHOW = 5200,
  TRUTH_SHOW = 6000,
  TALLY = 6500,
  SCORES = 8000,
  PODIUM_EACH = 1100,
  WIN = 7000,
  LIMIT = 45,
  MIN_CH = 4;
const FOOL = 500,
  TRUTH = 500,
  ARTIST = 1000,
  ROUNDS = 2;
const PAL = [
  '#1E2233',
  '#E8344E',
  '#FF8A1F',
  '#F2C200',
  '#1FA65A',
  '#1F7BE8',
  '#8B4DE0',
  '#E85BA8',
  '#8B5E3C',
  '#0FA3A3',
];
const SHOWN = ['show', 'write', 'pick', 'reveal', 'tally']; // while one drawing is up on the TV
const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/^(an?|the)\s+/, '')
    .replace(/[^a-z0-9]/g, '');
const pick = (ctx, a) => a[Math.floor(ctx.rng() * a.length)];
const shuf = (ctx, a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(ctx.rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const NM = (ctx, s) => (s === 'lavi' ? 'Lavi' : ctx.names[s]);
const clean = t =>
  String(t || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, LIMIT);
const on = (st, ctx) => st.P.filter(s => (ctx.isOn ? ctx.isOn(s) : true));

function bank(ctx) {
  const b = ctx.bank('drawfib') || {};
  return { prompts: b.prompts || ['a happy cat'], spare: b.spare || ['a sleepy noodle'] };
}
function prompts(st, ctx, n) {
  const all = bank(ctx).prompts,
    seen = (ctx.saved.seen.drawfib = ctx.saved.seen.drawfib || []);
  let pool = all.filter(q => !seen.includes(q) && !st.used.has(q));
  if (pool.length < n) {
    ctx.saved.seen.drawfib = [];
    pool = all.filter(q => !st.used.has(q));
  }
  const out = shuf(ctx, pool).slice(0, n);
  for (const q of out) {
    st.used.add(q);
    ctx.saved.seen.drawfib.push(q);
  }
  ctx.persist();
  return out;
}
function round(st, ctx) {
  st.round++;
  st.ink = {};
  st.phase = 'round';
  st.dl = Date.now() + CARD[st.round];
  ctx.lavi(
    'happy',
    st.round === 1
      ? pick(ctx, [
          "Round one. Everyone gets something weird to draw. Then you make up fake titles for each other's drawings.",
          'Round one. Draw your prompt, then fool everyone with fake titles.',
        ])
      : 'Round two. A new drawing each, and everything is worth double.',
    { quiet: false },
  );
  st.timer = ctx.after(CARD[st.round], () => drawAll(st, ctx));
}
function drawAll(st, ctx) {
  const ps = prompts(st, ctx, st.P.length);
  st.art = {};
  st.prompt = {};
  st.cols = {};
  st.P.forEach((s, i) => {
    st.prompt[s] = ps[i];
    const a = Math.floor(ctx.rng() * PAL.length);
    let b = Math.floor(ctx.rng() * (PAL.length - 1));
    if (b >= a) b++;
    st.cols[s] = [PAL[a], PAL[b]];
  });
  st.phase = 'draw';
  const ms = DRAW * ctx.tmul;
  st.t0 = Date.now();
  st.dl = st.t0 + ms;
  ctx.lavi(
    'idle',
    pick(ctx, ['Time to draw! Look at your phone.', 'Time to draw. Your prompt is on your phone. Do not show anyone.']),
    { quiet: false },
  );
  st.timer = ctx.after(ms, () => collect(st, ctx));
  st.warn = ctx.after(ms - 10000, () => {
    if (st.phase === 'draw') ctx.lavi('shock', 'Ten seconds! Finish your masterpiece.', { quiet: false });
  });
}
const allDrawn = (st, ctx) => on(st, ctx).every(s => st.art[s]);
function collect(st, ctx) {
  // time is up: phones still drawing send what they have
  if (st.phase !== 'draw') return;
  ctx.cancel(st.timer);
  ctx.cancel(st.warn);
  st.phase = 'collect';
  st.dl = Date.now() + COLLECT;
  st.timer = ctx.after(COLLECT, () => gallery(st, ctx));
}
function gallery(st, ctx) {
  if (!['draw', 'collect'].includes(st.phase)) return;
  ctx.cancel(st.timer);
  ctx.cancel(st.warn);
  st.queue = shuf(
    ctx,
    st.P.filter(s => st.art[s] && st.art[s].length),
  );
  st.di = 0;
  st.dn = st.queue.length;
  if (!st.queue.length) {
    ctx.lavi('sad', 'Nobody drew anything. I am disappointed in all of you.', { quiet: false });
    return st.round >= ROUNDS ? podium(st, ctx) : round(st, ctx);
  }
  next(st, ctx);
}
function next(st, ctx) {
  if (st.di >= st.queue.length) return scores(st, ctx);
  st.artist = st.queue[st.di];
  st.di++;
  st.fake = {};
  st.picks = {};
  st.likes = {};
  st.ch = null;
  st.by = null;
  st.order = null;
  st.res = null;
  st.artId = (st.artId || 0) + 1;
  st.phase = 'show';
  st.dl = Date.now() + SHOW;
  ctx.lavi('idle', pick(ctx, ['What is it?', 'What could this be?', 'Hmm. What is it?']), { quiet: false });
  st.timer = ctx.after(SHOW, () => write(st, ctx));
}
const writers = (st, ctx) => on(st, ctx).filter(s => s !== st.artist);
function write(st, ctx) {
  st.phase = 'write';
  const ms = WRITE * ctx.tmul;
  st.t0 = Date.now();
  st.dl = st.t0 + ms;
  st.timer = ctx.after(ms, () => toPick(st, ctx));
  if (!writers(st, ctx).length) toPick(st, ctx);
}
const allIn = (st, ctx) => writers(st, ctx).every(s => st.fake[s]);
function toPick(st, ctx) {
  if (st.phase !== 'write') return;
  ctx.cancel(st.timer);
  const truth = st.prompt[st.artist],
    ch = [{ text: truth, kind: 'truth' }];
  for (const s of st.P) if (st.fake[s]) ch.push({ text: st.fake[s], kind: s });
  const taken = () => ch.map(c => norm(c.text)),
    B = bank(ctx);
  const house = shuf(
    ctx,
    B.prompts.filter(q => !Object.values(st.prompt).includes(q)),
  ).concat(shuf(ctx, B.spare));
  while (ch.length < MIN_CH) {
    const l = house.find(x => !taken().includes(norm(x)));
    if (!l) break;
    house.splice(house.indexOf(l), 1);
    ch.push({ text: l, kind: 'lavi' });
  }
  st.ch = shuf(ctx, ch);
  st.phase = 'pick';
  const ms = PICK * ctx.tmul;
  st.t0 = Date.now();
  st.dl = st.t0 + ms;
  ctx.lavi(
    'idle',
    pick(ctx, [
      'Now pick the actual title.',
      'Which title is the real one?',
      `What did ${NM(ctx, st.artist)} really draw?`,
    ]),
    { quiet: false },
  );
  st.timer = ctx.after(ms, () => reveal(st, ctx));
  if (allPicked(st, ctx)) reveal(st, ctx);
}
const pickers = (st, ctx) => on(st, ctx).filter(s => s !== st.artist);
const allPicked = (st, ctx) => pickers(st, ctx).every(s => st.picks[s] != null);
function reveal(st, ctx) {
  if (st.phase !== 'pick') return;
  ctx.cancel(st.timer);
  const mult = st.round,
    pts = Object.fromEntries(st.P.map(s => [s, 0])),
    by = st.ch.map(() => []);
  for (const s of st.P) {
    const i = st.picks[s];
    if (i != null && st.ch[i]) by[i].push(s);
  }
  st.ch.forEach((c, i) => {
    for (const s of by[i]) {
      if (c.kind === 'truth') {
        pts[s] += TRUTH * mult;
        pts[st.artist] += ARTIST * mult;
        st.tot.truth[s] = (st.tot.truth[s] || 0) + 1;
        st.tot.art[st.artist] = (st.tot.art[st.artist] || 0) + 1;
      } else if (c.kind !== 'lavi' && c.kind !== s) {
        pts[c.kind] += FOOL * mult;
        st.tot.fool[c.kind] = (st.tot.fool[c.kind] || 0) + 1;
      }
    }
  });
  st.was = Object.assign({}, st.scores);
  for (const s of st.P) st.scores[s] += pts[s];
  const lies = st.ch
    .map((c, i) => i)
    .filter(i => st.ch[i].kind !== 'truth' && by[i].length)
    .sort((a, b) => by[a].length - by[b].length);
  st.order = [...lies, st.ch.findIndex(c => c.kind === 'truth')];
  st.by = by;
  st.res = { pts, mult };
  st.phase = 'reveal';
  st.step = 0;
  showStep(st, ctx);
}
function showStep(st, ctx) {
  if (st.step >= st.order.length) return tally(st, ctx);
  const i = st.order[st.step],
    c = st.ch[i],
    who = st.by[i].map(s => NM(ctx, s)),
    truth = c.kind === 'truth';
  st.rvAt = Date.now();
  st.rv = i;
  ctx.lavi(
    truth ? 'cheer' : c.kind === 'lavi' ? 'smug' : 'happy',
    truth
      ? `The actual title: ${c.text}.` + (who.length ? '' : ' Nobody got it.')
      : `${c.text}. ${who.length > 2 ? who.length + ' of you' : who.join(' and ')} picked it.`,
    { quiet: false },
  );
  ctx.after(2400, () => {
    if (st.rv === i && st.phase === 'reveal' && !truth)
      ctx.lavi(
        c.kind === 'lavi' ? 'smug' : 'cheer',
        c.kind === 'lavi'
          ? pick(ctx, ['That was my title. I am an art critic.', 'Mine! I am very sneaky.'])
          : `That was ${NM(ctx, c.kind)}'s fake!`,
        { quiet: false },
      );
  });
  st.timer = ctx.after(truth ? TRUTH_SHOW : LIE_SHOW, () => {
    st.step++;
    showStep(st, ctx);
  });
}
function tally(st, ctx) {
  st.phase = 'tally';
  st.rv = null;
  st.dl = Date.now() + TALLY;
  st.timer = ctx.after(TALLY, () => next(st, ctx));
}
function scores(st, ctx) {
  st.phase = 'scores';
  st.artist = null;
  st.dl = Date.now() + SCORES;
  const lead = [...st.P].sort((a, b) => st.scores[b] - st.scores[a])[0];
  ctx.lavi('happy', st.round >= ROUNDS ? 'Final scores.' : `${NM(ctx, lead)} is in the lead.`, { quiet: false });
  st.timer = ctx.after(SCORES, () => (st.round >= ROUNDS ? podium(st, ctx) : round(st, ctx)));
}
function podium(st, ctx) {
  st.phase = 'podium';
  const ms = st.P.length * PODIUM_EACH + 2500;
  st.dl = Date.now() + ms;
  st.rvAt = Date.now();
  ctx.lavi('happy', 'Let us see how everyone did.', { quiet: false });
  st.timer = ctx.after(ms, () => winner(st, ctx));
}
function winner(st, ctx) {
  const top = Math.max(...st.P.map(s => st.scores[s]));
  st.phase = 'winner';
  st.winners = st.P.filter(s => st.scores[s] === top);
  st.dl = Date.now() + WIN;
  ctx.lavi(
    'cheer',
    st.winners.length > 1
      ? `It's a tie! ${andList(st.winners.map(s => NM(ctx, s)))} win!`
      : `${NM(ctx, st.winners[0])} wins! A true artist. And a liar.`,
    { quiet: false },
  );
  st.timer = ctx.after(WIN, () => fin(st, ctx));
}
function fin(st, ctx) {
  st.phase = 'done';
  const top = Math.max(...st.P.map(s => st.scores[s])),
    lead = st.P.filter(s => st.scores[s] === top);
  const ord = [...st.P].sort((a, b) => st.scores[b] - st.scores[a]),
    hl = [];
  const best = o =>
    Object.entries(o)
      .filter(e => e[1] > 0)
      .sort((a, b) => b[1] - a[1])[0];
  const lk = st.loved;
  if (lk && lk.n) hl.push({ s: lk.s, t: 'Most liked fake', v: '"' + lk.text + '"' });
  const a = best(st.tot.art);
  if (a) hl.push({ s: a[0], t: 'Clearest artist', v: `${a[1]} got it` });
  const f = best(st.tot.fool);
  if (f) hl.push({ s: f[0], t: 'Best faker', v: `fooled ${f[1]}` });
  ctx.saved.gallery = (ctx.saved.gallery || []).slice(-40);
  ctx.persist();
  ctx.finish(
    lead.length === 1 ? lead[0] : 'tie',
    ord.map(s => `${ctx.names[s]} ${st.scores[s].toLocaleString()}`).join(' · '),
    hl.slice(0, 3),
  );
}
function chips(st, mode) {
  // what the TV and phones may see about each title
  return st.ch.map((c, i) => {
    const shown = mode === 'all' || (mode === 'rev' && st.order.indexOf(i) >= 0 && st.order.indexOf(i) <= st.step);
    return {
      text: c.text,
      kind: shown ? c.kind : null,
      who: shown ? st.by[i] : [],
      likes: shown ? st.likeN[c.text] || 0 : 0,
    };
  });
}
function cleanArt(a) {
  // strokes from the phone: [{c, p:[x,y,...]}], 800x800 space; clamp everything
  if (!Array.isArray(a)) return [];
  const out = [];
  let n = 0;
  for (const k of a.slice(0, 500)) {
    if (!k || !Array.isArray(k.p)) continue;
    const p = k.p.slice(0, 4000).map(v => Math.max(0, Math.min(800, v | 0)));
    if (p.length < 2) continue;
    n += p.length;
    if (n > 60000) break;
    out.push({
      c: /^#[0-9a-f]{6}$/i.test(k.c) ? k.c : '#1E2233',
      w: Math.max(4, Math.min(30, +k.w || 10)),
      p: p.length % 2 ? p.slice(0, -1) : p,
    });
  }
  return out;
}

/* What a computer player draws: a wobbly doodle with the things its prompt names, in its two colours (800 x 800). */
const oval = (cx, cy, rx, ry = rx, from = 0, to = Math.PI * 2) => {
  const p = [],
    n = Math.max(8, Math.round((Math.abs(to - from) / (Math.PI * 2)) * 30));
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    p.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
  }
  return p;
};
const line = (...p) => {
  // corners stay corners: points are added along every side
  const out = [p[0], p[1]];
  for (let i = 2; i < p.length; i += 2)
    for (let k = 1; k <= 4; k++)
      out.push(p[i - 2] + ((p[i] - p[i - 2]) * k) / 4, p[i - 1] + ((p[i + 1] - p[i - 1]) * k) / 4);
  return out;
};
const wavy = (x0, x1, y, high, n) => {
  const p = [];
  for (let i = 0; i <= n * 6; i++) p.push(x0 + ((x1 - x0) * i) / (n * 6), y + Math.sin((i / 6) * Math.PI * 2) * high);
  return p;
};
// each part is a list of [which colour, line, how thick]; the head sits around 400, 330
const HEAD = [0, oval(400, 330, 150, 135)];
const BODY = [
  [0, oval(400, 580, 110, 125)],
  [0, line(330, 690, 325, 740, 290, 742)],
  [0, line(470, 690, 475, 740, 510, 742)],
];
const PERSON = [
  [0, oval(400, 280, 105)],
  [0, line(400, 385, 400, 580)],
  [0, line(260, 430, 400, 440, 540, 420)],
  [0, line(320, 730, 400, 580, 480, 730)],
];
const LEGS = [0, 1, 2, 3].flatMap(i => [
  [0, line(290 + i * 12, 330 + i * 40, 180 - i * 5, 270 + i * 70, 130, 370 + i * 80)],
  [0, line(510 - i * 12, 330 + i * 40, 620 + i * 5, 270 + i * 70, 670, 370 + i * 80)],
]);
const BIRD = [HEAD, ...BODY, [1, line(370, 370, 400, 420, 430, 370, 370, 370)], [0, oval(300, 580, 45, 95)]];
const THINGS = [
  [
    'volcano',
    [
      [0, line(150, 700, 320, 300, 480, 300, 650, 700, 150, 700)],
      [1, wavy(320, 480, 300, 26, 2)],
      [1, line(400, 270, 400, 150)],
      [1, line(340, 260, 290, 160)],
      [1, line(460, 260, 510, 160)],
    ],
    [400, 480, 0.8],
  ],
  // [words, parts, where the face goes (null: no face)]
  [
    'snowman|snowball',
    [
      [0, oval(400, 280, 100)],
      [0, oval(400, 530, 165)],
      [1, line(400, 290, 480, 305, 400, 318)],
      [1, line(235, 480, 130, 400)],
      [1, line(565, 480, 670, 400)],
    ],
    [400, 265, 0.7],
  ],
  [
    'cat',
    [
      HEAD,
      [0, line(270, 270, 265, 130, 350, 205)],
      [0, line(450, 205, 535, 130, 530, 270)],
      [0, line(290, 380, 170, 365), 6],
      [0, line(510, 380, 630, 365), 6],
      ...BODY,
      [0, [510, 600, 600, 620, 640, 540, 620, 470]],
    ],
  ],
  [
    'dog|lion|bear|raccoon|hamster|squirrel|beaver',
    [HEAD, [1, oval(262, 300, 42, 88)], [1, oval(538, 300, 42, 88)], ...BODY],
  ],
  ['mouse', [HEAD, [0, oval(260, 210, 75)], [0, oval(540, 210, 75)], ...BODY]],
  ['bunny|kangaroo', [HEAD, [0, oval(330, 130, 35, 105)], [0, oval(470, 130, 35, 105)], ...BODY]],
  [
    'reindeer',
    [
      HEAD,
      [1, line(330, 205, 290, 90, 230, 60)],
      [1, line(300, 125, 350, 80)],
      [1, line(470, 205, 510, 90, 570, 60)],
      [1, line(500, 125, 450, 80)],
      ...BODY,
    ],
  ],
  [
    'giraffe|llama',
    [
      [0, oval(400, 190, 110, 85)],
      [0, line(355, 270, 345, 560)],
      [0, line(445, 270, 455, 560)],
      [0, oval(400, 620, 180, 80)],
      [0, line(300, 690, 300, 770)],
      [0, line(500, 690, 500, 770)],
      [1, oval(385, 370, 18)],
      [1, oval(420, 460, 18)],
    ],
    [400, 175, 0.65],
  ],
  [
    'hippo|horse|sloth|monster|dinosaur|dragon',
    [
      HEAD,
      [1, line(300, 215, 320, 140, 355, 200)],
      [1, line(445, 200, 480, 140, 500, 215)],
      ...BODY,
      [1, line(330, 460, 350, 500, 370, 465, 390, 500, 410, 465)],
    ],
  ],
  ['penguin|goose|duck|owl|chicken|pigeon|parrot|bird', BIRD],
  [
    'shark|whale|fish|goldfish|mermaid',
    [
      [0, oval(360, 400, 220, 130)],
      [0, line(570, 400, 700, 290, 700, 510, 570, 400)],
      [1, line(330, 275, 390, 190, 430, 285)],
      [1, oval(180, 250, 22), 8],
      [1, oval(150, 180, 14), 8],
    ],
    [300, 380, 0.7],
  ],
  [
    'octopus|jellyfish|lobster',
    [
      [0, oval(400, 300, 180, 160, Math.PI, Math.PI * 2)],
      [0, line(220, 300, 220, 400, 580, 400, 580, 300)],
      ...[0, 1, 2, 3, 4].map(i => [1, [250 + i * 75, 400, 225 + i * 75, 500, 280 + i * 75, 580, 240 + i * 75, 690]]),
    ],
    [400, 290, 0.9],
  ],
  ['spider|ants', [[0, oval(400, 390, 130)], ...LEGS], [400, 370, 0.8]],
  [
    'bee|bat',
    [
      [0, oval(400, 420, 190, 120)],
      [1, line(330, 310, 330, 530)],
      [1, line(470, 310, 470, 530)],
      [1, oval(340, 230, 60, 90)],
      [1, oval(470, 230, 60, 90)],
    ],
    [240, 400, 0.4],
  ],
  [
    'snake|worm',
    [
      [0, [130, 620, 230, 480, 330, 620, 430, 740, 520, 600, 520, 420, 470, 330]],
      [0, oval(460, 260, 100, 80)],
      [1, line(360, 280, 300, 290, 270, 270)],
    ],
    [460, 245, 0.55],
  ],
  [
    'snail|turtle',
    [
      [0, oval(420, 430, 180, 160, Math.PI, Math.PI * 2)],
      [0, line(180, 435, 640, 435)],
      [1, oval(420, 370, 70, 55)],
      [0, oval(180, 370, 75, 65)],
      [0, line(300, 440, 300, 510)],
      [0, line(530, 440, 530, 510)],
    ],
    [175, 360, 0.42],
  ],
  ['frogs|frog', [HEAD, [0, oval(310, 195, 50)], [0, oval(490, 195, 50)], ...BODY]],
  [
    'ghost',
    [
      [0, [230, 680, 230, 300, 280, 180, 400, 130, 520, 180, 570, 300, 570, 680]],
      [0, wavy(230, 570, 680, 30, 3)],
    ],
    [400, 310, 1],
  ],
  [
    'cloud|thunderstorm',
    [
      [
        0,
        [180, 470, 130, 400, 190, 310, 280, 320, 320, 220, 450, 200, 520, 290, 630, 290, 670, 390, 610, 470, 180, 470],
      ],
      [1, line(300, 530, 270, 620)],
      [1, line(410, 530, 380, 640)],
      [1, line(520, 530, 490, 620)],
    ],
    [400, 360, 0.8],
  ],
  [
    'tree',
    [
      [1, line(350, 730, 360, 520)],
      [1, line(450, 730, 440, 520)],
      [0, [360, 520, 220, 500, 180, 380, 260, 270, 330, 160, 470, 160, 560, 270, 620, 380, 570, 500, 440, 520]],
    ],
    [400, 350, 0.9],
  ],
  [
    'cake|cupcake|muffin|candle|pancake',
    [
      [0, line(230, 460, 270, 700, 530, 700, 570, 460)],
      [1, [220, 460, 210, 370, 290, 330, 400, 270, 520, 330, 590, 370, 580, 460, 220, 460]],
      [0, line(400, 270, 400, 170)],
      [1, oval(400, 140, 16, 28)],
    ],
    [400, 550, 0.8],
  ],
  [
    'pizza|cheese',
    [
      [0, line(170, 250, 630, 250, 400, 710, 170, 250)],
      [1, oval(330, 330, 32)],
      [1, oval(480, 340, 32)],
      [1, oval(400, 560, 26)],
    ],
    [400, 430, 0.7],
  ],
  [
    'cookie|waffle|potato|oven',
    [
      [0, oval(400, 400, 230, 210)],
      [1, oval(270, 300, 20)],
      [1, oval(520, 280, 20)],
      [1, oval(560, 440, 20)],
      [1, oval(300, 530, 20)],
    ],
    [400, 390, 1],
  ],
  [
    'sandwich|hot dog|cereal|breakfast|dinner|snack',
    [
      [0, oval(400, 330, 230, 130, Math.PI, Math.PI * 2)],
      [1, wavy(170, 630, 350, 18, 5)],
      [0, line(180, 400, 620, 400)],
      [0, line(180, 400, 200, 500, 600, 500, 620, 400)],
    ],
    [400, 270, 0.7],
  ],
  [
    'toaster|oven',
    [
      [0, line(200, 320, 200, 620, 600, 620, 600, 320, 200, 320)],
      [1, line(290, 320, 290, 200, 510, 200, 510, 320)],
      [0, line(600, 400, 660, 400, 660, 440)],
    ],
    [400, 460, 1],
  ],
  [
    'robot|phone',
    [
      [0, line(250, 200, 550, 200, 550, 440, 250, 440, 250, 200)],
      [0, line(290, 480, 510, 480, 510, 690, 290, 690, 290, 480)],
      [1, line(400, 200, 400, 120)],
      [1, oval(400, 100, 20)],
      [0, line(290, 520, 180, 600)],
      [0, line(510, 520, 620, 600)],
    ],
    [400, 310, 1],
  ],
  [
    'clock|moon|lighthouse',
    [
      [0, oval(400, 400, 210)],
      [1, oval(250, 190, 60)],
      [1, oval(550, 190, 60)],
      [0, line(280, 590, 240, 680)],
      [0, line(520, 590, 560, 680)],
    ],
    [400, 390, 1],
  ],
  [
    'sock|mitten|mittens|sweater',
    [
      [0, line(300, 150, 480, 150, 480, 460, 640, 560, 610, 680, 440, 670, 300, 530, 300, 150)],
      [1, line(300, 220, 480, 220)],
      [1, line(300, 270, 480, 270)],
    ],
    [390, 390, 0.6],
  ],
  [
    'house|kitchen|yard|couch|skyscraper|bakery',
    [
      [0, line(200, 380, 200, 700, 600, 700, 600, 380)],
      [1, line(150, 400, 400, 170, 650, 400, 150, 400)],
      [0, line(350, 700, 350, 560, 450, 560, 450, 700)],
    ],
    [400, 470, 0.7],
  ],
  [
    'heart',
    [
      [
        0,
        [400, 680, 190, 450, 160, 330, 220, 230, 330, 220, 400, 310, 470, 220, 580, 230, 640, 330, 610, 450, 400, 680],
      ],
      [1, line(330, 500, 480, 440)],
    ],
    [400, 380, 0.8],
  ],
  [
    'balloon',
    [
      [0, oval(400, 300, 170, 200)],
      [1, [400, 505, 440, 580, 370, 650, 410, 740]],
    ],
    [400, 290, 0.9],
  ],
  [
    'piano',
    [
      [0, line(170, 330, 630, 330, 630, 560, 170, 560, 170, 330)],
      ...[0, 1, 2, 3, 4].map(i => [1, line(245 + i * 77, 330, 245 + i * 77, 560)]),
    ],
    null,
  ],
  [
    'pickle|carrot|cactus|vegetables|fruit|hair',
    [
      [0, oval(400, 430, 120, 250)],
      [1, line(400, 180, 350, 90)],
      [1, line(400, 180, 400, 70)],
      [1, line(400, 180, 455, 90)],
    ],
    [400, 370, 0.8],
  ],
  [
    'pumpkin',
    [
      [0, oval(400, 430, 230, 180)],
      [0, oval(400, 430, 110, 180)],
      [1, line(395, 250, 410, 170, 450, 160)],
    ],
    [400, 410, 1],
  ],
  [
    'teapot',
    [
      [0, oval(390, 440, 190, 150)],
      [0, line(575, 420, 690, 330)],
      [0, oval(190, 430, 60, 75)],
      [1, line(330, 295, 450, 295)],
      [1, oval(390, 265, 22)],
    ],
    [390, 430, 0.9],
  ],
  [
    'rainbow',
    [
      [0, oval(400, 560, 300, 330, Math.PI, Math.PI * 2)],
      [1, oval(400, 560, 240, 265, Math.PI, Math.PI * 2)],
      [0, oval(400, 560, 180, 200, Math.PI, Math.PI * 2)],
    ],
    [400, 510, 0.7],
  ],
  [
    'broom',
    [
      [0, line(400, 110, 400, 470)],
      [1, line(400, 470, 270, 700, 530, 700, 400, 470)],
      [1, line(350, 560, 340, 700), 6],
      [1, line(450, 560, 460, 700), 6],
    ],
    [400, 600, 0.5],
  ],
  [
    'mushroom',
    [
      [1, oval(400, 380, 240, 200, Math.PI, Math.PI * 2)],
      [1, line(160, 380, 640, 380)],
      [0, line(340, 380, 330, 660, 470, 660, 460, 380)],
    ],
    [400, 500, 0.6],
  ],
  [
    'snowflake',
    [0, 1, 2].map(i => [
      i % 2,
      line(
        400 + Math.cos((i * Math.PI) / 3) * 240,
        400 + Math.sin((i * Math.PI) / 3) * 240,
        400 - Math.cos((i * Math.PI) / 3) * 240,
        400 - Math.sin((i * Math.PI) / 3) * 240,
      ),
    ]),
    null,
  ],
];
const EXTRAS = [
  ['hug|love|wedding|heart|happiest', [[1, [650, 260, 600, 200, 615, 160, 650, 185, 685, 160, 700, 200, 650, 260]]]],
  [
    'beach|vacation|water|pool|dishes',
    [
      [1, wavy(80, 720, 755, 16, 6)],
      [1, oval(680, 120, 55)],
    ],
  ],
  [
    'sleep|sleepy|nap|night|late|bed|sleeping|lazy',
    [
      [1, line(600, 190, 660, 190, 600, 250, 660, 250)],
      [1, line(690, 90, 735, 90, 690, 135, 735, 135)],
    ],
  ],
  [
    'party|birthday|birthdays|disco|karaoke|adventure',
    [
      [1, line(340, 200, 400, 60, 460, 200)],
      [1, oval(150, 180, 12)],
      [1, oval(650, 160, 12)],
      [1, oval(120, 330, 12)],
    ],
  ],
  [
    'hat|hats|cowboy|pirate|magic|umbrella|gnome',
    [
      [1, line(280, 195, 520, 195)],
      [1, line(330, 195, 340, 90, 460, 90, 470, 195)],
    ],
  ],
  ['queen|fairy|boss|mayor|fancy', [[1, line(320, 200, 310, 90, 360, 140, 400, 80, 440, 140, 490, 90, 480, 200)]]],
  [
    "santa|santa's|elf|christmas|north",
    [
      [1, line(290, 200, 420, 60, 510, 200, 290, 200)],
      [1, oval(425, 50, 20)],
    ],
  ],
  [
    'skates|skateboarding|road|trip|hurry|fastest|traffic',
    [
      [1, line(250, 760, 550, 760)],
      [1, oval(310, 780, 16)],
      [1, oval(490, 780, 16)],
      [1, line(60, 450, 160, 450), 8],
      [1, line(40, 520, 150, 520), 8],
    ],
  ],
  [
    'superhero|bodyguard|gym|abs|ninja',
    [
      [1, line(290, 420, 170, 680, 280, 650)],
      [1, line(510, 420, 630, 680, 520, 650)],
    ],
  ],
  [
    'space|glitter|dream|wish|time',
    [120, 660, 700].map((x, i) => [
      1,
      line(x - 28, 150 + i * 90, x + 28, 150 + i * 90, x, 150 + i * 90, x, 122 + i * 90, x, 178 + i * 90),
      8,
    ]),
  ],
  [
    'job|business|taxes|résumé|school|list|meeting|map|office',
    [
      [1, line(590, 480, 710, 480, 710, 640, 590, 640, 590, 480)],
      [1, line(610, 520, 690, 520), 6],
      [1, line(610, 560, 690, 560), 6],
      [1, line(610, 600, 660, 600), 6],
    ],
  ],
];
const has = (words, list) => list.split('|').some(w => words.includes(w) || words.includes(w + 's'));
function face(words, [x, y, k]) {
  const angry = has(words, 'angry|grumpy|revenge|evil|fights|worst|scariest|strike'),
    down = has(
      words,
      'sad|bored|loneliest|goodbye|broken|nervous|worried|stressed|scared|afraid|sore|lost|shy|melting|unlucky|hot|missing',
    ),
    asleep = has(words, 'sleepy|nap|sleeping|lazy|tired');
  const eye = s =>
    asleep ? line(x + s * 55 * k - 22 * k, y, x + s * 55 * k + 22 * k, y) : oval(x + s * 55 * k, y, 10 * k, 13 * k);
  const out = [
    [0, eye(-1), 12],
    [0, eye(1), 12],
    [
      0,
      down || angry
        ? oval(x, y + 95 * k, 55 * k, 38 * k, Math.PI, Math.PI * 2)
        : oval(x, y + 45 * k, 60 * k, 45 * k, 0, Math.PI),
    ],
  ];
  if (angry)
    out.push(
      [0, line(x - 95 * k, y - 50 * k, x - 30 * k, y - 25 * k)],
      [0, line(x + 95 * k, y - 50 * k, x + 30 * k, y - 25 * k)],
    );
  if (down) out.push([1, oval(x + 75 * k, y + 45 * k, 9 * k, 16 * k), 8]);
  return out;
}
function doodle(prompt, cols, rnd = Math.random) {
  const words = String(prompt || '')
      .toLowerCase()
      .replace(/'s\b/g, '')
      .split(/[^a-zé]+/),
    // the first thing the prompt names is the star of the drawing
    found = THINGS.map(t => [t, words.findIndex(w => has([w], t[0]))]).filter(([, at]) => at >= 0),
    [, parts, at] = found.length ? found.sort((a, b) => a[1] - b[1])[0][0] : [0, PERSON, [400, 265, 0.75]];
  const all = [...parts];
  if (at !== null) all.push(...face(words, at || [400, 305, 1]));
  for (const [list, more] of EXTRAS) if (has(words, list)) all.push(...more);
  const size = 0.86 + rnd() * 0.12,
    lean = (rnd() - 0.5) * 0.12,
    [c, s] = [Math.cos(lean) * size, Math.sin(lean) * size],
    ink = (cols && cols.length > 1 && cols) || ['#1E2233', '#E8344E'];
  return all.map(([col, p, w]) => {
    const q = [];
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i] - 400 + (rnd() - 0.5) * 6,
        y = p[i + 1] - 400 + (rnd() - 0.5) * 6;
      q.push(...[400 + x * c - y * s, 410 + x * s + y * c].map(v => Math.max(12, Math.min(788, Math.round(v)))));
    }
    return { c: ink[col], w: w || 13, p: q };
  });
}

module.exports = {
  key: 'draw',
  _t: { doodle },
  ai: false,
  title: 'Scribble Party',
  icon: '🎨',
  cat: 'Drawing & words',
  min: 2,
  max: 8,
  blurb: 'Everyone draws something weird. Then make up fake titles for each drawing and find the real one.',
  create(ctx, o) {
    const P = (ctx.players || ['p1', 'p2']).slice(0, 8),
      z = () => Object.fromEntries(P.map(s => [s, 0]));
    return {
      P,
      phase: 'start',
      round: 0,
      scores: z(),
      was: z(),
      fake: {},
      picks: {},
      likes: {},
      likeN: {},
      used: new Set(),
      art: {},
      prompt: {},
      cols: {},
      tot: { fool: {}, truth: {}, art: {} },
      opts: o,
    };
  },
  begin(st, ctx) {
    round(st, ctx);
  },
  input(st, s, m, ctx) {
    if (!st.P.includes(s)) return;
    if (st.phase === 'draw' && m.a === 'ink') {
      (st.ink = st.ink || {})[s] = Math.max(0, Math.min(400, m.n | 0));
      return;
    } // line count only
    if (m.a === 'look') {
      // a phone asks for the drawing on the TV once, so it can show it too
      if (SHOWN.includes(st.phase) && st.artist)
        ctx.toSeat(s, { t: 'drawart', artId: st.artId, art: st.art[st.artist] || [] });
      return;
    }
    if (['draw', 'collect'].includes(st.phase) && m.a === 'art' && !st.art[s]) {
      st.art[s] = cleanArt(m.strokes);
      if (st.phase === 'draw' && allDrawn(st, ctx)) {
        ctx.cancel(st.timer);
        ctx.cancel(st.warn);
        gallery(st, ctx);
      } else if (st.phase === 'collect' && allDrawn(st, ctx)) gallery(st, ctx);
      return;
    }
    if (st.phase === 'write' && m.a === 'suggest' && s !== st.artist && !st.fake[s]) {
      const used = ((st.sugg = st.sugg || {})[s] = st.sugg[s] || []),
        B = bank(ctx),
        taken = [st.prompt[st.artist], ...Object.values(st.fake)].map(norm);
      const pool = B.spare
        .concat(B.prompts.filter(q => !Object.values(st.prompt).includes(q)))
        .filter(x => !used.includes(x) && !taken.includes(norm(x)));
      const l = pool.length ? pick(ctx, pool) : pick(ctx, B.spare);
      used.push(l);
      ctx.toSeat(s, { t: 'drawsug', text: l });
      return;
    }
    if (st.phase === 'write' && m.a === 'fake' && s !== st.artist && !st.fake[s]) {
      const t = clean(m.text);
      if (!t) return;
      const a = norm(t),
        tr = norm(st.prompt[st.artist]);
      if (a === tr || (a.length > 4 && tr.length > 4 && (tr.includes(a) || a.includes(tr))))
        return ctx.toSeat(s, { t: 'err', msg: "That's the actual title! Make up a fake one." });
      if (Object.values(st.fake).some(f => norm(f) === a))
        return ctx.toSeat(s, { t: 'err', msg: 'Someone already wrote that one. Try another.' });
      st.fake[s] = t;
      if (allIn(st, ctx)) toPick(st, ctx);
      return;
    }
    if (st.phase === 'pick' && m.a === 'pick' && s !== st.artist && st.picks[s] == null) {
      const i = m.i | 0,
        c = st.ch[i];
      if (!c || c.kind === s) return;
      st.picks[s] = i;
      if (allPicked(st, ctx)) reveal(st, ctx);
      return;
    }
    if (m.a === 'like' && ['pick', 'reveal', 'tally'].includes(st.phase) && st.ch) {
      const c = st.ch[m.i | 0];
      if (!c || c.kind === 'truth' || c.kind === s) return;
      const L = (st.likes[s] = st.likes[s] || []);
      if (L.includes(m.i | 0)) return;
      L.push(m.i | 0);
      const n = (st.likeN[c.text] = (st.likeN[c.text] || 0) + 1);
      if (c.kind !== 'lavi' && (!st.loved || n > st.loved.n)) st.loved = { s: c.kind, text: c.text, n };
    }
  },
  gone(st, s, ctx) {
    if (st.phase === 'draw' && allDrawn(st, ctx)) gallery(st, ctx);
    if (st.phase === 'write' && allIn(st, ctx)) toPick(st, ctx);
    if (st.phase === 'pick' && allPicked(st, ctx)) reveal(st, ctx);
  },
  pub(st) {
    const ph = st.phase,
      rev = ph === 'reveal',
      per = SHOWN.includes(ph);
    return {
      gid: st.gid,
      over: st.over,
      phase: ph,
      round: st.round,
      rounds: ROUNDS,
      dl: st.dl,
      t0: st.t0,
      players: st.P,
      mult: st.round,
      scores: rev ? st.was : st.scores,
      was: ph === 'tally' ? st.was : null,
      drew: ['draw', 'collect'].includes(ph) ? st.P.filter(s => st.art[s]) : null,
      ink: ph === 'draw' ? st.ink || {} : null,
      di: per ? st.di : null,
      dn: per ? st.dn : null,
      artist: per ? st.artist : null,
      artId: per ? st.artId : null,
      wrote: ph === 'write' ? st.P.filter(s => st.fake[s]) : null,
      picked: ph === 'pick' ? st.P.filter(s => st.picks[s] != null) : null,
      ch: ['pick', 'reveal', 'tally'].includes(ph) ? chips(st, ph === 'pick' ? null : rev ? 'rev' : 'all') : null,
      rv: rev ? st.rv : null,
      rvAt: rev || ph === 'podium' ? st.rvAt : null,
      step: rev ? st.step : null,
      title: ph === 'tally' || (rev && st.ch[st.rv] && st.ch[st.rv].kind === 'truth') ? st.prompt[st.artist] : null,
      pts: ph === 'tally' && st.res ? st.res.pts : null,
      winners: ph === 'winner' ? st.winners : null,
    };
  },
  tvpriv(st) {
    return SHOWN.includes(st.phase) && st.artist ? { artId: st.artId, art: st.art[st.artist] || [] } : {};
  },
  priv(st, s) {
    const o = { limit: LIMIT };
    if (['draw', 'collect'].includes(st.phase)) {
      o.prompt = st.prompt[s];
      o.cols = st.cols[s];
      o.sent = !!st.art[s];
    }
    if (st.artist) {
      o.artist = st.artist === s;
      o.fake = st.fake[s] || null;
      o.myPrompt = st.artist === s ? st.prompt[s] : null;
    }
    if (st.ch) {
      o.mine = st.ch.findIndex(c => c.kind === s);
      o.pick = st.picks[s] != null ? st.picks[s] : null;
      o.liked = (st.likes[s] || []).slice();
    }
    return o;
  },
};

(window.TV3D_MODS=window.TV3D_MODS||{})["draw"]=module.exports;(window.TV3D_SRV=window.TV3D_SRV||{})["draw"]=[].concat(module.exports).find(function(x){return x&&x.key==="draw"})||module.exports})();
// Scribble Party prompts for one phone (the big screen reads them from its own data folder)
(window.TV3D_BANK = window.TV3D_BANK || {})['drawfib'] = {
  prompts: [
    "a lobster's happiest memory",
    'a snowman at the dentist',
    "grandma's secret dance move",
    'a sad cloud on vacation',
    "the world's tiniest bodyguard",
    'a cat filing its taxes',
    'a nervous pancake',
    "the tooth fairy's day job",
    'a haunted sock drawer',
    "a dog's dream about cheese",
    'the last cookie in the jar',
    'a shy volcano',
    "a penguin's first day of school",
    'a superhero who only saves sandwiches',
    'a bored ghost',
    "a reindeer's résumé",
    "the moon's evil twin",
    'a very confident potato',
    'a cactus asking for a hug',
    'a cowboy riding a goose',
    "Santa's backup plan",
    "a goldfish's road trip",
    'an elf on strike',
    'a broom that is afraid of dust',
    'the inside of a sneeze',
    'a toaster in love',
    'a party for mittens',
    'a grumpy rainbow',
    'a turtle in a hurry',
    'a giraffe with a sore throat',
    'a vampire at the beach',
    'the scariest birthday cake',
    "a pizza's worst nightmare",
    "a hamster's gym routine",
    "a mermaid's yard sale",
    'a spider knitting a sweater',
    'the loneliest lighthouse',
    "a dragon who can't sneeze fire",
    'a fancy dinner for ants',
    'a snail wearing roller skates',
    'a polite thunderstorm',
    "a lost balloon's adventure",
    "the world's worst magic trick",
    'a jellyfish at a job interview',
    'a cupcake with a secret',
    "a squirrel's treasure map",
    'a robot learning to hug',
    'a cloud that rains glitter',
    'a family photo of fruit',
    'a sleepy alarm clock',
    'a ghost trying on hats',
    'the queen of the couch',
    'a llama getting a haircut',
    'an owl who stayed up too late',
    "a snowball's last wish",
    'a pirate who is scared of water',
    'an octopus doing dishes',
    'the kitchen at midnight',
    'a bee who lost its buzz',
    'a gingerbread house for sale',
    "a monster under a toddler's bed who is scared of the dark",
    'the sock that went missing',
    'a kangaroo with too much in its pocket',
    'a cat judging your outfit',
    "a carrot's revenge",
    'a chicken crossing the road for real reasons',
    'a karaoke night for frogs',
    'a broken heart fixed with tape',
    "a worm's wedding",
    'a mailman chased by a cat',
    'a disco for dinosaurs',
    'a mouse with a big idea',
    "a tree's bad hair day",
    'the boss of the playground',
    'a peaceful protest by vegetables',
    "a teddy bear's night shift",
    'a candle afraid of birthdays',
    'a dentist for sharks',
    'an unlucky four leaf clover',
    'a pigeon running for mayor',
    'a waffle with abs',
    'the snack that got away',
    'an ice cube on a hot day',
    "a raccoon's fancy dinner",
    'a phone that needs a nap',
    'a bat hanging out',
    'a sandwich with stage fright',
    'a cloud shaped like your uncle',
    "the world's fastest sloth",
    'a muffin top',
    'a hot dog in a sleeping bag',
    'a duck in a business meeting',
    "the Christmas tree's secret",
    'a fish out of water',
    'a cat stuck in a tree house',
    "the North Pole's traffic jam",
    'a stressed-out snowflake',
    'a cowboy hat for a horse',
    "a bird's nest with a pool",
    'a time-traveling teapot',
    'a worried pickle',
    'a beard full of secrets',
    'a mushroom umbrella',
    "a monster's first selfie",
    'a skateboarding grandma',
    'the elf who hates glitter',
    'a lazy Sunday for a lion',
    "a dog who thinks it's a cat",
    'a ninja in a bakery',
    'a breakfast that fights back',
    "a melting snowman's goodbye",
    'a whale doing yoga',
    'an angry bowl of cereal',
    'a balloon animal zoo',
    'a pumpkin that missed Halloween',
    'a beaver building a skyscraper',
    'the cheese that stood alone',
    'a parrot telling secrets',
    'a cozy sweater for a snake',
    'a bunny with a big plan',
    'a broom that wants to fly',
    'a pillow fight in space',
    "the world's smallest piano",
    'a nap that went too far',
    'a garden gnome on vacation',
    "a snowman's summer job",
    "a cookie's escape from the oven",
    "a sloth's to-do list",
    'a hippo in a tutu',
  ],
  spare: [
    'a sleepy noodle',
    "mom's favorite rock",
    "my neighbor's lawn",
    'a very tired banana',
    'the end of the world',
    'uncle Gary',
    'modern art',
    'a potato with feelings',
    'Tuesday morning',
    'a confused shoe',
    'breakfast in bed',
    'my last brain cell',
    'a cloud with legs',
    'the family dog',
    'a fancy rock',
    'spaghetti night',
    'a happy accident',
    'the floor is lava',
    'a lost hat',
    'my homework',
  ],
};
