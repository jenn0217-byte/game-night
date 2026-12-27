/* Made by tools/one-phone-rules.js from server/games/draw.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},__dirname='',require=function(name){if(name==='../problems')return report;if(name==='../swing-log')return{throwDone:function(){},swing:function(){}};throw new Error('not on a phone: '+name)};
// Scribble Party (was Draw and Guess), rebuilt as our Drawful-style party game for 2 to 8 phones. Lavi hosts.
// Matched to real Drawful 2 footage (YouTube pkSQYhz9n8k): everyone gets their own weird prompt and two colours and
// draws at the same time on their phone (~90 s, ends when all are in). Then each drawing shows on the TV, one at a time
// everyone except the artist writes a fake title (~40 s), then everyone picks the real title from the fakes (~30 s).
// Reveal: only the fakes somebody picked, fewest pickers first (who fell for it, then whose fake it was), then the actual
// title and who found it, then the summary of every title with its points. Two rounds; round 2 is worth double.
// Points: 500 for each player your fake fools, 500 for finding the actual title, and the artist gets 1000 for each
// player who found it (Drawful rules). Small games get Lavi's own titles mixed in so there are always 4+ choices.
'use strict';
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
      ? `It's a tie! ${st.winners.map(s => NM(ctx, s)).join(' and ')} win!`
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

module.exports = {
  key: 'draw',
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
    } /* line count only */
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
      per = ['show', 'write', 'pick', 'reveal', 'tally'].includes(ph);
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
    return ['show', 'write', 'pick', 'reveal', 'tally'].includes(st.phase) && st.artist
      ? { artId: st.artId, art: st.art[st.artist] || [] }
      : {};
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
(window.TV3D_BANK=window.TV3D_BANK||{})["drawfib"]={
"prompts": [
"a lobster's happiest memory",
"a snowman at the dentist",
"grandma's secret dance move",
"a sad cloud on vacation",
"the world's tiniest bodyguard",
"a cat filing its taxes",
"a nervous pancake",
"the tooth fairy's day job",
"a haunted sock drawer",
"a dog's dream about cheese",
"the last cookie in the jar",
"a shy volcano",
"a penguin's first day of school",
"a superhero who only saves sandwiches",
"a bored ghost",
"a reindeer's résumé",
"the moon's evil twin",
"a very confident potato",
"a cactus asking for a hug",
"a cowboy riding a goose",
"Santa's backup plan",
"a goldfish's road trip",
"an elf on strike",
"a broom that is afraid of dust",
"the inside of a sneeze",
"a toaster in love",
"a party for mittens",
"a grumpy rainbow",
"a turtle in a hurry",
"a giraffe with a sore throat",
"a vampire at the beach",
"the scariest birthday cake",
"a pizza's worst nightmare",
"a hamster's gym routine",
"a mermaid's yard sale",
"a spider knitting a sweater",
"the loneliest lighthouse",
"a dragon who can't sneeze fire",
"a fancy dinner for ants",
"a snail wearing roller skates",
"a polite thunderstorm",
"a lost balloon's adventure",
"the world's worst magic trick",
"a jellyfish at a job interview",
"a cupcake with a secret",
"a squirrel's treasure map",
"a robot learning to hug",
"a cloud that rains glitter",
"a family photo of fruit",
"a sleepy alarm clock",
"a ghost trying on hats",
"the queen of the couch",
"a llama getting a haircut",
"an owl who stayed up too late",
"a snowball's last wish",
"a pirate who is scared of water",
"an octopus doing dishes",
"the kitchen at midnight",
"a bee who lost its buzz",
"a gingerbread house for sale",
"a monster under a toddler's bed who is scared of the dark",
"the sock that went missing",
"a kangaroo with too much in its pocket",
"a cat judging your outfit",
"a carrot's revenge",
"a chicken crossing the road for real reasons",
"a karaoke night for frogs",
"a broken heart fixed with tape",
"a worm's wedding",
"a mailman chased by a cat",
"a disco for dinosaurs",
"a mouse with a big idea",
"a tree's bad hair day",
"the boss of the playground",
"a peaceful protest by vegetables",
"a teddy bear's night shift",
"a candle afraid of birthdays",
"a dentist for sharks",
"an unlucky four leaf clover",
"a pigeon running for mayor",
"a waffle with abs",
"the snack that got away",
"an ice cube on a hot day",
"a raccoon's fancy dinner",
"a phone that needs a nap",
"a bat hanging out",
"a sandwich with stage fright",
"a cloud shaped like your uncle",
"the world's fastest sloth",
"a muffin top",
"a hot dog in a sleeping bag",
"a duck in a business meeting",
"the Christmas tree's secret",
"a fish out of water",
"a cat stuck in a tree house",
"the North Pole's traffic jam",
"a stressed-out snowflake",
"a cowboy hat for a horse",
"a bird's nest with a pool",
"a time-traveling teapot",
"a worried pickle",
"a beard full of secrets",
"a mushroom umbrella",
"a monster's first selfie",
"a skateboarding grandma",
"the elf who hates glitter",
"a lazy Sunday for a lion",
"a dog who thinks it's a cat",
"a ninja in a bakery",
"a breakfast that fights back",
"a melting snowman's goodbye",
"a whale doing yoga",
"an angry bowl of cereal",
"a balloon animal zoo",
"a pumpkin that missed Halloween",
"a beaver building a skyscraper",
"the cheese that stood alone",
"a parrot telling secrets",
"a cozy sweater for a snake",
"a bunny with a big plan",
"a broom that wants to fly",
"a pillow fight in space",
"the world's smallest piano",
"a nap that went too far",
"a garden gnome on vacation",
"a snowman's summer job",
"a cookie's escape from the oven",
"a sloth's to-do list",
"a hippo in a tutu"
],
"spare": [
"a sleepy noodle",
"mom's favorite rock",
"my neighbor's lawn",
"a very tired banana",
"the end of the world",
"uncle Gary",
"modern art",
"a potato with feelings",
"Tuesday morning",
"a confused shoe",
"breakfast in bed",
"my last brain cell",
"a cloud with legs",
"the family dog",
"a fancy rock",
"spaghetti night",
"a happy accident",
"the floor is lava",
"a lost hat",
"my homework"
]
};
