/* Made by tools/one-phone-rules.js from server/bots.js. Do not edit here. */
(function(){var module={exports:{}},exports=module.exports,process={env:{}},require=function(p){var m=/games\/(\w+)\.js/.exec(p);if(m&&window.TV3D_MODS&&window.TV3D_MODS[m[1]])return window.TV3D_MODS[m[1]];throw new Error('tv3d: no '+p)};
/*
 * per-game computer players ("Bot Mochi" and friends) so every TV game runs with 1 to 5 people. The
 * server calls bot(state, seat, api) about every 400 ms for each bot seat while a game runs.
 * api.send(msg) sends exactly what that seat's phone would send, through the game's own input.
 * Nothing here reaches into a game's rules. wait: true -> the game waits for the bot like a person.
 * Without it a bot counts as "away", and games that already play an empty seat by themselves (board
 * games, sports turns, air hockey, tilt maze) do it for the bot. Games missing from this list still
 * get bots; they rely on that built-in empty-seat play.
 */
'use strict';
const RK_NEXT = new WeakMap(); // Rhythm Rock: how far each computer player is in the song, and how good it is. Not on the game itself: see keep.js
const R = a => a[Math.floor(Math.random() * a.length)];
const T = new Map(),
  Q = new Map(); // Q: queued inputs a bot sends one per tick // per seat "think" timers, so a bot acts a few seconds in, like a person
function after(st, s, tag, lo, hi) {
  // true once, lo..hi ms after this tag is first seen for this seat
  const k = (st.gid || '') + s + tag,
    now = Date.now();
  if (!T.has(k)) {
    if (T.size > 4000) T.clear();
    T.set(k, now + lo + Math.random() * (hi - lo));
    return false;
  }
  const t = T.get(k);
  if (t && now >= t) {
    T.set(k, 0);
    return true;
  }
  return false;
}
const lvX = (b, easy, hard) => {
  const l = b && b.ctx && b.ctx.level;
  return l === 'easy' ? easy : l === 'hard' ? hard : 1;
}; // the Computer players setting: how far off a shot may be
const FUNNY = [
  'A very confused goose',
  'Grandma, but faster',
  'Socks with sandals',
  'A suspicious amount of cheese',
  'My cat, obviously',
  'Sir Fluffington the Third',
  'Free samples at Costco',
  'A tiny hat for a horse',
  'Way too much glitter',
  'An emotional support potato',
  'Crocs, but fancy',
  'The loud uncle',
  'Ranch on everything',
  'A nap that lasts a week',
  'Yelling at the printer',
  'One more episode',
  'A haunted toaster',
  'Dancing like nobody is watching',
  'Spaghetti, but crunchy',
  'A raccoon in a trench coat',
];
const TITLES = [
  'a sad snowman',
  'cat in a box',
  'the last pizza',
  'grandpa skiing',
  'a dancing tree',
  'a lost sock',
  'a very fancy duck',
  'a robot birthday',
  'my first day at work',
  'a potato in disguise',
  'the world record for napping',
  'a nervous ghost',
  'how soup is made',
  'a suspicious cloud',
  'the boss in pajamas',
  'a bear who found wifi',
  'two raccoons in a coat',
  'the neighbor who sings',
  'a haunted sandwich',
  'a wizard late for the bus',
];
const WORDS = {
  noun: ['pickle', 'trampoline', 'banana', 'sock', 'goose', 'toaster', 'snowman', 'cupcake'],
  plural: ['pickles', 'llamas', 'socks', 'meatballs', 'elves', 'cupcakes'],
  verb: ['wiggle', 'yeet', 'tiptoe', 'sneeze', 'moonwalk', 'gallop'],
  ing: ['wiggling', 'sneezing', 'moonwalking', 'galloping'],
  past: ['wiggled', 'yeeted', 'sneezed', 'galloped'],
  adj: ['soggy', 'sparkly', 'grumpy', 'fluffy', 'enormous', 'sticky'],
  adv: ['loudly', 'sneakily', 'gracefully', 'angrily'],
  num: ['42', '7', '1,000', '3'],
  place: ['Costco', 'the moon', "Grandma's attic", 'the North Pole'],
  name: ['Gary', 'Sir Fluffington', 'Aunt Linda', 'Santa'],
  food: ['meatloaf', 'fruitcake', 'ranch', 'spaghetti'],
  animal: ['possum', 'llama', 'penguin', 'goat'],
  body: ['elbow', 'nose', 'left knee', 'big toe'],
  sound: ['BOING', 'meep', 'splat', 'honk'],
  color: ['beige', 'hot pink', 'neon green'],
  other: ['spaghetti', 'a damp sock', 'Tuesday', 'yikes'],
};
function wordFor(k) {
  k = String(k || '').toLowerCase();
  const f = [
    ['plural', 'plural'],
    ['ing', 'ing'],
    ['past', 'past'],
    ['adverb', 'adv'],
    ['verb', 'verb'],
    ['adj', 'adj'],
    ['number', 'num'],
    ['place', 'place'],
    ['name', 'name'],
    ['person', 'name'],
    ['celebr', 'name'],
    ['food', 'food'],
    ['animal', 'animal'],
    ['body', 'body'],
    ['sound', 'sound'],
    ['exclam', 'sound'],
    ['color', 'color'],
    ['colour', 'color'],
    ['noun', 'noun'],
    ['thing', 'noun'],
    ['object', 'noun'],
  ].find(([a]) => k.includes(a));
  return R(WORDS[f ? f[1] : 'other']);
}
/* helpers */
const CNQ = new Map(),
  CNM = 'llama3.1:8b',
  CNSYS = 'You are Lavi, a clever cat playing the word game Codenames Duet with a friend. Always reply with JSON only.';
function cnAsk(key, mk) {
  // one AI request per key; returns {pending} or {v} (v null = failed)
  let q = CNQ.get(key);
  if (!q) {
    if (CNQ.size > 200) CNQ.clear();
    q = { pending: true, t: Date.now() };
    CNQ.set(key, q);
    Promise.resolve()
      .then(mk)
      .then(
        v => {
          q.v = v || null;
          q.pending = false;
        },
        () => {
          q.v = null;
          q.pending = false;
        },
      );
  }
  if (q.pending && Date.now() - q.t > 30000) {
    q.pending = false;
    q.v = null;
  }
  return q;
}
const cnLow = w =>
  String(w || '')
    .toLowerCase()
    .trim();
async function cnClue(ctx, board, mine, ass, by) {
  // 3 ideas, then each one is checked by a blind guesser; keep the clue that leads to the most agents first
  const r = await ctx.ollama(
    `Board words: ${board.join(', ')}.\nYour agents (your friend must find these): ${mine.join(', ')}.\nASSASSINS, never hint at these: ${ass.join(', ') || 'none'}.\nBystanders, avoid: ${by.join(', ')}.\nThink of 3 different clues. Each clue is ONE ordinary English word, not a board word and not part of one, that strongly links 2 or 3 of your agents. Reply {"clues":[{"clue":"word","targets":["agent1","agent2"]}]}`,
    CNSYS,
    { model: CNM, temperature: 0.7, num_predict: 200, ms: 30000 },
  );
  const L = board.map(cnLow),
    G = mine.map(cnLow),
    A = ass.map(cnLow);
  const ideas = (r && Array.isArray(r.clues) ? r.clues : [])
    .map(x => cnLow(x && x.clue))
    .filter(
      (c, i, a) =>
        a.indexOf(c) === i &&
        /^[a-z]{3,16}$/.test(c) &&
        !L.some(w => w === c || (w.length > 3 && c.includes(w)) || (c.length > 3 && w.includes(c))),
    )
    .slice(0, 3);
  let best = null;
  for (const c of ideas) {
    const g = await ctx.ollama(
      `The clue is "${c}". Words on the board: ${board.join(', ')}.\nList the 4 board words that best match the clue, best first. Reply {"order":["word1","word2","word3","word4"]}`,
      CNSYS,
      { model: CNM, temperature: 0, num_predict: 60, ms: 20000 },
    );
    const o = (g && Array.isArray(g.order) ? g.order : []).map(cnLow).filter(w => L.includes(w));
    let n = 0;
    for (const w of o) {
      if (G.includes(w)) n++;
      else break;
    }
    if (o.slice(0, n + 1).some(w => A.includes(w))) continue;
    n = Math.min(n, 3);
    if (n && (!best || n > best.n)) best = { clue: c, n };
  }
  return best;
}
function cnAI(st, s, b) {
  cnAsk(st.gid + 'warm', () =>
    b.ctx.ollama('Reply {"ok":1}', '', { model: CNM, temperature: 0, num_predict: 4, ms: 60000 }),
  ); // load the model early
  const oth = s === 'p1' ? 'p2' : 'p1',
    W = st.words,
    open = i => !st.found.includes(i) && !(st.miss[oth] || []).includes(i);
  if (st.giver === s && !st.clue) {
    // Lavi gives a clue
    if (!after(st, s, 'ai-c' + st.tokens, 2500, 4500) && !CNQ.has(st.gid + s + 'c' + st.tokens)) return 'wait';
    const mine = W.map((w, i) => i).filter(i => st.key[s][i] === 'g' && !st.found.includes(i));
    if (!mine.length) return 'fallback';
    const ass = W.filter((w, i) => st.key[s][i] === 'a' && !st.found.includes(i)),
      by = W.filter((w, i) => st.key[s][i] === 'n' && !st.found.includes(i));
    const q = cnAsk(st.gid + s + 'c' + st.tokens, () =>
      cnClue(
        b.ctx,
        W.filter((w, i) => !st.found.includes(i)),
        mine.map(i => W[i]),
        ass,
        by,
      ),
    );
    if (q.pending) return 'wait';
    const v = q.v;
    if (!v || !v.clue || !v.n) return 'fallback';
    return (b.send({ a: 'clue', word: v.clue, n: v.n }), 'sent');
  }
  if (st.clue && st.giver === oth) {
    // Lavi guesses her friend's clue by meaning
    const k = st.log.length;
    const cand = W.map((w, i) => i).filter(open);
    if (!cand.length) return 'fallback';
    const q = cnAsk(st.gid + s + 'g' + k, () =>
      b.ctx.ollama(
        `Your friend's clue is "${st.clue.w}" for ${st.clue.n || 'some'} word(s).\nWords still on the board: ${cand.map(i => W[i]).join(', ')}.\nList the board words that best match the clue, best first, at most ${Math.max(1, Math.min(4, (st.clue.n || 2) + 1))}. Reply {"order":["word1","word2"]}`,
        CNSYS,
        { model: CNM, temperature: 0.2, num_predict: 80, ms: 25000 },
      ),
    );
    if (q.pending) return 'wait';
    if (!q.v || !Array.isArray(q.v.order)) return 'fallback';
    const tag = k + '.' + st.guessesLeft;
    if (!after(st, s, 'ai-g' + tag, 2200, 4500)) return 'wait';
    const last = st.log[st.log.length - 1],
      used = st.clue.n + 1 - st.guessesLeft;
    if (st.clue.n > 0 && used >= st.clue.n && last && last.hits > 0) return (b.send({ a: 'stop' }), 'sent');
    const pick = q.v.order
      .map(cnLow)
      .map(w => W.findIndex((x, i) => cnLow(x) === w && open(i)))
      .find(i => i >= 0);
    if (pick == null || pick < 0) return used > 0 ? (b.send({ a: 'stop' }), 'sent') : 'fallback';
    return (b.send({ a: 'tap', i: pick }), 'sent');
  }
  return 'fallback';
}
const smart = n => Math.random() < n; // how often a bot gets a quiz question right
const others = (st, s, list) => list.map((c, i) => [c, i]).filter(([c]) => c.kind !== s);

const byLevel = (b, easy, normal, hard) => {
  const l = b && b.ctx && b.ctx.level;
  return l === 'easy' ? easy : l === 'hard' ? hard : normal;
}; // one value per difficulty
// Connect 4 on Hard: looks a few drops ahead. Returns the column.
function c4Think(D, board, me, foe, depth) {
  const cols = [3, 2, 4, 1, 5, 0, 6],
    look = (bd, who, d, lo, hi) => {
      let any = false;
      for (const c of cols) {
        const i = D.c4drop(bd, c);
        if (i < 0) continue;
        any = true;
        bd[i] = who;
        const v = D.c4win(bd, i) ? 100 + d : d ? -look(bd, who === me ? foe : me, d - 1, -hi, -lo) : 0;
        bd[i] = board[i];
        if (v > lo) lo = v;
        if (lo >= hi) break;
      }
      return any ? lo : 0;
    };
  let best = -1,
    bv = -1e9;
  const bd = board.slice();
  for (const c of cols) {
    const i = D.c4drop(bd, c);
    if (i < 0) continue;
    bd[i] = me;
    const v =
      (D.c4win(bd, i) ? 200 : -look(bd, foe, depth - 1, -300, 300)) - Math.abs(c - 3) * 0.2 + Math.random() * 0.5;
    bd[i] = board[i];
    if (v > bv) {
      bv = v;
      best = c;
    }
  }
  return best;
}
// Mancala on Hard: how good a move is for `me` once both sides have played on a little
function mancThink(M, r, mover, me, depth) {
  const mine = me ? 13 : 6,
    lead = r.b[mine] - r.b[me ? 6 : 13];
  if (!depth || M.mDone(r.b)) return lead;
  const next = r.again ? mover : 1 - mover;
  let best = null;
  for (let p = 0; p < 6; p++) {
    const q = M.mSow(r.b, next, p);
    if (!q) continue;
    const v = mancThink(M, q, next, me, depth - 1);
    if (best == null || (next === me ? v > best : v < best)) best = v;
  }
  return best == null ? lead : best;
} // one value per difficulty
const PQ = new WeakMap();
module.exports = {
  trivia: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'pickcat' && st.picker === s && after(st, s, 'cat' + st.n, 1500, 3500))
        return b.send({ a: 'cat', v: R(st.choices) });
      if (st.phase === 'wager' && st.wager && st.wager[s] == null && after(st, s, 'bet', 1500, 4000))
        return b.send({ a: 'wager', v: Math.round(Math.max(st.scores[s], 500) * (0.3 + Math.random() * 0.7)) });
      if (
        st.phase === 'open' &&
        st.picks[s] == null &&
        (!st.tb || (st.tbSeats || []).includes(s)) &&
        after(st, s, 'ans' + st.n + (st.tb ? 'tb' : ''), 2500, 11000)
      )
        return b.send({ a: 'ans', i: smart(byLevel(b, 0.38, 0.55, 0.72)) ? st.a : Math.floor(Math.random() * 4) });
    },
  },
  spooky: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'open' && st.picks[s] == null && after(st, s, 'ans' + st.n, 2500, 11000))
        return b.send({ a: 'ans', i: smart(byLevel(b, 0.38, 0.55, 0.72)) ? st.a : Math.floor(Math.random() * 4) });
      if (
        st.phase === 'scare' &&
        st.scare &&
        st.scare[s] &&
        st.scare[s].res == null &&
        after(st, s, 'mg' + st.n, 3000, 8000)
      )
        return b.send({ a: 'mg', ok: smart(byLevel(b, 0.35, 0.5, 0.7)) });
    },
  },
  tvodd: {
    wait: true,
    bot(st, s, b) {
      require('./games/tvodd.js').bot(st, s, b);
    },
  }, // the thinking lives with the game
  judges: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'answer' && !st.ans[s] && after(st, s, 'ans' + st.n, 6000, 20000))
        return b.send({ a: 'ans', text: R(FUNNY) });
    },
  },
  bluff: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'cat' && st.chooser === s && after(st, s, 'cat' + st.round, 1500, 3500))
        return b.send({ a: 'cat', i: Math.floor(Math.random() * 3) });
      if (st.phase === 'write' && !st.fake[s] && after(st, s, 'w' + st.round + '.' + (st.qi || 0), 5000, 16000)) {
        const taken = Object.values(st.fake).map(x => String(x).toLowerCase()),
          pool = [].concat(...st.Q.map(q => q.lies || [])).filter(l => !taken.includes(String(l).toLowerCase()));
        return b.send({ a: 'fake', text: pool.length ? R(pool) : R(FUNNY) + ' ' + Math.floor(Math.random() * 99) });
      }
      if (st.phase === 'pick' && st.ch) {
        const p = st.picks[s] || [];
        for (let k = 0; k < st.Q.length; k++)
          if (p[k] == null && after(st, s, 'p' + st.round + '.' + (st.qi || 0) + '.' + k, 3000, 9000)) {
            const ok = others(st, s, st.ch),
              tr = ok.find(([c]) => c.kind === 'truth');
            return b.send({ a: 'pick', i: tr && smart(byLevel(b, 0.25, 0.4, 0.6)) ? tr[1] : R(ok)[1], k });
          }
      }
    },
  },
  witty: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'write') {
        const M = st.M || [];
        for (let k = 0; k < M.length; k++) {
          const m = M[k];
          if (m.a.includes(s) && !m.ans[s] && after(st, s, 'w' + st.round + '.' + k, 6000, 25000))
            return b.send(
              m.fin ? { a: 'ans', k, text: [R(FUNNY), R(FUNNY), R(FUNNY)] } : { a: 'ans', k, text: R(FUNNY) },
            );
        }
      }
      if (st.phase === 'vote') {
        const m = st.M[st.mi];
        if (m && !m.a.includes(s) && m.votes[s] == null && after(st, s, 'v' + st.round + '.' + st.mi, 2000, 6000))
          return b.send({ a: 'vote', i: Math.random() < 0.5 ? 0 : 1 });
      }
    },
  },
  madlibs: {
    wait: true,
    bot(st, s, b) {
      if (st.phase === 'fill' && !st.done[s] && after(st, s, 'f' + st.si, 5000, 15000))
        return b.send({ a: 'fill', v: st.blanks.filter(x => x.by === s).map(x => wordFor(x.k || x.t || x.type)) });
      if (
        st.phase === 'vote' &&
        st.votes &&
        st.votes[s] == null &&
        st.fin &&
        !st.picking &&
        after(st, s, 'v' + st.si, 2500, 7000)
      ) {
        const ok = st.fin.filter(w => w.by !== s);
        if (ok.length) return b.send({ a: 'vote', i: R(ok).i });
      }
    },
  },
  draw: {
    wait: true,
    bot(st, s, b) {
      if (['draw', 'collect'].includes(st.phase) && !st.art[s] && after(st, s, 'd' + st.round, 8000, 20000))
        return b.send({ a: 'art', strokes: require('./games/draw.js')._t.doodle(st.prompt[s], st.cols[s]) });
      if (
        st.phase === 'write' &&
        s !== st.artist &&
        !st.fake[s] &&
        after(st, s, 'w' + st.round + st.artist, 4000, 12000)
      )
        return b.send({
          a: 'fake',
          text: R(TITLES.filter(t => !Object.values(st.fake).includes(t))),
        });
      if (
        st.phase === 'pick' &&
        s !== st.artist &&
        st.picks[s] == null &&
        st.ch &&
        after(st, s, 'p' + st.round + st.artist, 3000, 8000)
      ) {
        const ok = others(st, s, st.ch);
        const tr = ok.find(([c]) => c.kind === 'truth');
        if (tr && smart(byLevel(b, 0, 0.15, 0.5))) return b.send({ a: 'pick', i: tr[1] });
        if (ok.length) return b.send({ a: 'pick', i: R(ok)[1] });
      }
    },
  },
  // Bingo: daub called numbers a beat after the ball, shout BINGO when the card is done (the server checks it)
  tvbingo: {
    bot(st, s, b) {
      if (!['call', 'check'].includes(st.phase) || !st.cards || !st.cards[s]) return;
      const c = st.cards[s],
        d = st.daub[s] || [],
        cl = new Set(st.balls),
        i = c.findIndex((n, k) => n && !d[k] && cl.has(n));
      if (i >= 0 && after(st, s, 'd' + st.g + '.' + st.balls.length + '.' + i, 500, 2500))
        return b.send({ a: 'daub', i });
      if (i < 0 && !(st.shout || []).includes(s) && after(st, s, 'b' + st.g + '.' + st.balls.length, 600, 2200))
        return b.send({ a: 'bingo' });
    },
  },
  // Codenames Duet partner: as clue giver it names a starting letter ("B, 2"); as guesser it usually finds a right word
  codenames: {
    wait: true,
    bot(st, s, b) {
      if (st.phase !== 'clue') return;
      const oth = s === 'p1' ? 'p2' : 'p1';
      // Lavi as your Codenames partner.
      // one-word clues that link 2-3 of her agents, and guesses your clues by meaning.
      if (b.ctx && b.ctx.ollama && st.phase === 'clue' && !st.sudden) {
        const r = cnAI(st, s, b);
        if (r !== 'fallback') return;
      }
      const open = i => !st.found.includes(i) && !(st.miss[oth] || []).includes(i);
      if (st.sudden) {
        if (after(st, s, 'sd' + st.found.length, 4000, 9000)) {
          const g = st.words.map((w, i) => i).filter(i => !st.found.includes(i) && st.key[oth][i] === 'g');
          if (g.length)
            return b.send({
              a: 'tap',
              i: smart(0.85) ? R(g) : R(st.words.map((w, i) => i).filter(i => !st.found.includes(i))),
            });
        }
        return;
      }
      if (st.giver === s && !st.clue && after(st, s, 'c' + st.tokens, 3000, 7000)) {
        const mine = st.words.map((w, i) => i).filter(i => st.key[s][i] === 'g' && !st.found.includes(i)),
          by = {};
        for (const i of mine) {
          const L = String(st.words[i])[0].toUpperCase();
          (by[L] = by[L] || []).push(i);
        }
        const bad = L =>
          st.words.some((w, i) => st.key[s][i] === 'a' && !st.found.includes(i) && String(w)[0].toUpperCase() === L);
        const best = Object.entries(by).sort((x, y) => bad(x[0]) - bad(y[0]) || y[1].length - x[1].length)[0];
        if (best) return b.send({ a: 'clue', word: best[0], n: Math.min(best[1].length, 3) });
      }
      if (st.clue && st.giver === oth) {
        const k = st.log.length + '.' + st.guessesLeft;
        if (!after(st, s, 'g' + k, 2500, 6000)) return;
        const last = st.log[st.log.length - 1],
          used = st.clue.n + 1 - st.guessesLeft;
        if (st.clue.n > 0 && used >= st.clue.n && last && last.hits > 0) return b.send({ a: 'stop' });
        const cand = st.words.map((w, i) => i).filter(open),
          g = cand.filter(i => st.key[oth][i] === 'g'),
          safe = cand.filter(i => st.key[oth][i] !== 'a');
        const L = String(st.clue.w)[0].toUpperCase(),
          byL = g.filter(i => String(st.words[i])[0].toUpperCase() === L);
        const pickI =
          byL.length && st.clue.w.length === 1 ? R(byL) : smart(0.7) && g.length ? R(g) : R(safe.length ? safe : cand);
        if (pickI != null) return b.send({ a: 'tap', i: pickI });
      }
    },
  },
  // Retro Bowl runs on the TV; the bot plays QB like a thumb would: pick a play, then hand off or drag back and throw.
  // The TV ignores offense inputs while the bot is on defense, and the TV's own defenders cover for it.
  retrobowl: {
    bot(st, s, b) {
      if (st.phase !== 'play') return;
      const q = Q.get(s) || [];
      Q.set(s, q);
      if (q.length) return b.send(q.shift());
      if (after(st, s, 'rb' + Math.floor(Date.now() / 4000), 600, 3200)) {
        q.push({ a: 'dlg', v: 1 }, { a: 'play', v: Math.floor(Math.random() * 3) });
        if (Math.random() < 0.45) q.push({ a: 'run' });
        else {
          const y = (Math.random() - 0.5) * 0.8;
          q.push(
            { a: 'pad', k: 'd', x: 0, y: 0 },
            { a: 'pad', k: 'm', x: -0.35, y: y / 2 },
            { a: 'pad', k: 'm', x: -0.7, y },
            { a: 'pad', k: 'u', x: -0.7, y },
          );
        }
      }
    },
  },
  // Jigsaw Together: the computer partner picks up one of its own pieces and puts it in place every few seconds
  jigsaw: {
    bot(st, s, b) {
      if (st.phase !== 'play' || !st.own || !(st.own[s] || []).length) return;
      const h = st.held && st.held[s];
      if (h == null && after(st, s, 'h' + st.own[s].length, 2500, 6000)) return b.send({ a: 'hold', i: R(st.own[s]) });
      if (h != null && after(st, s, 'p' + h, 1200, 3000)) return b.send({ a: 'place', i: h, at: h });
    },
  },
  // Memory Match: remembers about half the cards it has seen, so it plays like a person
  tvmemory: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || st.busy || !after(st, s, 'm' + st.k, 900, 2000)) return;
      const key = (st.gid || '') + s + 'mem',
        mem = Q.get(key) || {};
      Q.set(key, mem);
      for (const i of Object.keys(st.seen)) if (mem[i] == null) mem[i] = smart(byLevel(b, 0.32, 0.55, 0.8)) ? 1 : 0;
      const open = st.cards.map((_, i) => i).filter(i => !st.got[i] && !st.up.includes(i)),
        known = open.filter(i => mem[i] && st.seen[i]);
      if (st.up.length === 1) {
        const f = st.cards[st.up[0]],
          m = known.find(i => st.seen[i] === f);
        if (m != null) return b.send({ a: 'flip', i: m });
        const fresh = open.filter(i => st.seen[i] == null);
        return b.send({ a: 'flip', i: R(fresh.length ? fresh : open) });
      }
      for (const i of known) {
        const j = known.find(x => x !== i && st.seen[x] === st.seen[i]);
        if (j != null) return b.send({ a: 'flip', i });
      }
      const fresh = open.filter(i => st.seen[i] == null);
      return b.send({ a: 'flip', i: R(fresh.length ? fresh : open) });
    },
  },
  // Hangman: common letters first (sometimes a wild one), solves when only a couple of letters are left
  tvhang: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'h' + st.k, 1800, 4200)) return;
      const all = [...new Set(st.word.replace(/ /g, ''))],
        left = all.filter(c => !st.used.includes(c));
      if (left.length <= all.length * byLevel(b, 0.15, 0.25, 0.34) && smart(byLevel(b, 0.35, 0.5, 0.6)))
        return b.send({ a: 'solve', v: st.word });
      const order = 'EAOTIRNSLHDCUMPGBYFWKVXZJQ'.split('').filter(c => !st.used.includes(c));
      return b.send({
        a: 'letter',
        v: smart(byLevel(b, 0.6, 0.8, 0.9))
          ? order[Math.floor(Math.random() * Math.min(byLevel(b, 7, 5, 4), order.length))]
          : R(order),
      });
    },
  },
  // Dots and Boxes: closes a box when it can, else avoids giving one away (same brain as the TV's own computer seat)
  tvdots: {
    bot(st, s, b) {
      if (st.phase === 'setup' && st.P[0] === s && after(st, s, 'go', 1500, 3000)) return b.send({ a: 'go' });
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'd' + st.k, 1200, 2800)) return;
      const l = require('./games/tvdots.js')._t.pickLine(st, byLevel(b, 0.82, 0.92, 1));
      if (l) b.send({ a: 'line', l });
    },
  },
  // Simon Says: plays the pattern back a step at a time, with a small chance to slip on each step
  tvsimon: {
    bot(st, s, b) {
      if (st.turn !== s || !after(st, s, 's' + st.k + ':' + st.i + st.phase, 450, 950)) return;
      if (st.phase === 'add') return b.send({ a: 'pad', k: Math.floor(Math.random() * 4) });
      if (st.phase === 'rep') {
        const want = st.seq[st.i];
        return b.send({
          a: 'pad',
          k: Math.random() < byLevel(b, 0.06, 0.035, 0.018) ? (want + 1 + Math.floor(Math.random() * 3)) % 4 : want,
        });
      }
    },
  },
  // Go Fish: remembers who asked for what (same brain as the TV's own computer seat)
  tvfish: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || st.busy || !after(st, s, 'f' + st.k, 1500, 3200)) return;
      const m = require('./games/tvfish.js')._t.pickAsk(st, s, byLevel(b, 0.2, 0.55, 0.95));
      if (m) b.send({ a: 'ask', to: m.to, r: m.r });
    },
  },
  // Don't Break the Ice: tests blocks on a copy of the tray and taps one that rarely drops the penguin
  tvice: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'i' + st.k, 1400, 3000)) return;
      const k = require('./games/tvice.js')._t.pick(st, byLevel(b, 0.45, 0.7, 0.95));
      if (k) b.send({ a: 'tap', k });
    },
  },
  // Gin Rummy: takes the face-up card when it helps, throws the card that leaves the fewest leftovers, knocks when it can
  tvgin: {
    bot(st, s, b) {
      if (st.phase !== 'play') return;
      if (st.res) {
        if (!st.next[s] && after(st, s, 'n' + st.hn, 1500, 4000)) b.send({ a: 'next' });
        return;
      }
      if (st.turn !== s || !after(st, s, 'g' + st.k, 1300, 3000)) return;
      const m = require('./games/tvgin.js')._t.plan(st, s, byLevel(b, 0.87, 0.94, 0.98));
      if (m) b.send(m);
    },
  },
  // Word Duel: guesses a word that fits every colour it has seen so far, a few seconds apart like a person typing
  // Guess Who?: answers truthfully, flips by the answers it got, asks the question that splits its faces best
  tvwho: {
    bot(st, s, b) {
      if (st.phase !== 'play') return;
      const W = require('./games/tvwho.js')._t,
        o = W.other(st, s);
      if (st.pend && st.pend.by === o && st.turn === s) {
        if (after(st, s, 'a' + st.k, 1500, 3500))
          b.send({ a: 'ans', v: st.pend.q >= 0 ? (W.truth(st, s, st.pend.q) ? 1 : 0) : Math.random() < 0.5 ? 1 : 0 });
        return;
      }
      if (st.turn !== s || st.pend || !after(st, s, 'q' + st.k, 2200, 4500)) return;
      let alive = [...Array(24).keys()];
      for (const x of st.asked)
        if (x.by === s && x.a != null && x.q >= 0 && !(b.ctx.level === 'easy' && x.q % 3 === 2))
          alive = alive.filter(i => !!W.CAST[st.cast[i]][2][x.q] === !!x.a);
      b.send({ a: 'flips', v: [...Array(24).keys()].filter(i => !alive.includes(i)) });
      if (alive.length <= 1 || (alive.length === 2 && Math.random() < 0.5))
        return b.send({ a: 'guess', i: alive.length ? alive[Math.floor(Math.random() * alive.length)] : 0 });
      const done = new Set(st.asked.filter(x => x.by === s).map(x => x.q));
      let best = [],
        bv = 1e9;
      W.QS.forEach((q, qi) => {
        if (done.has(qi)) return;
        const y = alive.filter(i => W.CAST[st.cast[i]][2][qi]).length,
          n = alive.length - y;
        if (!y || !n) return;
        const v = Math.abs(y - n);
        if (v < bv) {
          bv = v;
          best = [qi];
        } else if (v === bv) best.push(qi);
      });
      if (!best.length) return b.send({ a: 'guess', i: alive[0] || 0 });
      if (smart(byLevel(b, 0.9, 0.35, 0))) {
        const useful = W.QS.map((_, qi) => qi).filter(qi => {
          const y = alive.filter(i => W.CAST[st.cast[i]][2][qi]).length;
          return !done.has(qi) && y && y < alive.length;
        });
        if (useful.length) best = useful;
      } // not always the sharpest question
      b.send({ a: 'ask', q: best[Math.floor(Math.random() * best.length)] });
    },
  },
  // computer players for the five small 2-player games
  tvc4: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'm' + st.k, 900, 2200)) return;
      const D = require('./games/tvduo.js')[0]._t,
        o = st.P.find(x => x !== s),
        cols = [...Array(7).keys()].filter(c => D.c4drop(st.b, c) >= 0);
      if (b.ctx.level === 'hard' && smart(0.9)) return b.send({ a: 'drop', c: c4Think(D, st.b, s, o, 5) });
      const wins = who =>
        cols.find(c => {
          const b2 = st.b.slice(),
            i = D.c4drop(b2, c);
          b2[i] = who;
          return D.c4win(b2, i);
        });
      let c = wins(s);
      if (c == null && smart(byLevel(b, 0.45, 0.9, 1))) c = wins(o);
      if (c == null) {
        const safe = cols.filter(c => {
          const b2 = st.b.slice();
          b2[D.c4drop(b2, c)] = s;
          const j = D.c4drop(b2, c);
          if (j < 0) return true;
          b2[j] = o;
          return !D.c4win(b2, j);
        });
        const pool = safe.length && smart(byLevel(b, 0.6, 0.85, 1)) ? safe : cols;
        pool.sort((x, y) => Math.abs(x - 3) - Math.abs(y - 3) + (Math.random() - 0.5) * 1.5);
        c = pool[0];
      }
      b.send({ a: 'drop', c });
    },
  },
  tvttt: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || st.pause || !after(st, s, 'm' + st.k, 800, 1800)) return;
      const L = require('./games/tvduo.js')[1]._t.line3,
        o = st.P.find(x => x !== s),
        free = [...Array(9).keys()].filter(i => !st.b[i]);
      const hit = who =>
        free.find(i => {
          const b2 = st.b.slice();
          b2[i] = who;
          return L(b2, who);
        });
      let i = hit(s);
      if (i == null && smart(byLevel(b, 0.55, 0.85, 0.93))) i = hit(o);
      if (i == null && !st.b[4] && smart(byLevel(b, 0.5, 1, 1))) i = 4;
      if (i == null) {
        const cn = free.filter(x => [0, 2, 6, 8].includes(x));
        i = R(cn.length && Math.random() < 0.7 ? cn : free);
      }
      b.send({ a: 'mark', i });
    },
  },
  tvuttt: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'm' + st.k, 900, 2000)) return;
      const T = require('./games/tvduo.js')[2]._t,
        L = require('./games/tvduo.js')[1]._t.line3,
        o = st.P.find(x => x !== s),
        legal = T.uLegal(st);
      if (!legal.length) return;
      const wonSmall = (i, who) => {
        const sb = st.b.slice(Math.floor(i / 9) * 9, Math.floor(i / 9) * 9 + 9);
        sb[i % 9] = who;
        return L(sb, who);
      };
      let i = smart(byLevel(b, 0.5, 1, 1)) ? legal.find(x => wonSmall(x, s)) : null;
      if (i == null && smart(byLevel(b, 0.4, 1, 1))) i = legal.find(x => wonSmall(x, o));
      if (i == null) {
        const ok = legal.filter(
          x =>
            st.sw[x % 9] == null &&
            !st.b.slice((x % 9) * 9, (x % 9) * 9 + 9).some(
              (v, j) =>
                !v &&
                (() => {
                  const sb = st.b.slice((x % 9) * 9, (x % 9) * 9 + 9);
                  sb[j] = o;
                  return L(sb, o);
                })(),
            ),
        );
        i = R(ok.length && smart(byLevel(b, 0.35, 1, 1)) ? ok : legal);
      }
      b.send({ a: 'mark', i });
    },
  },
  tvrps: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.show || st.pick[s] || !after(st, s, 'r' + st.rd, 1500, 5000)) return;
      b.send({ a: 'pick', v: R(['r', 'p', 's']) });
    },
  },
  tvmanc: {
    bot(st, s, b) {
      const sw = st.last ? st.last.n * 190 + (st.last.cap ? 700 : 0) : 0;
      // wait for the seeds
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'm' + st.k, 1100 + sw, 2200 + sw)) return;
      const M = require('./games/tvduo.js')[4]._t,
        side = st.P.indexOf(s),
        own = side ? 13 : 6;
      let best = -1,
        bv = -1e9;
      const deep = b.ctx.level === 'hard';
      for (let p = 0; p < 6; p++) {
        const r = M.mSow(st.b, side, p);
        if (!r) continue;
        const v = deep
          ? mancThink(M, r, side, side, 2) + Math.random() * 5
          : (r.again ? 6 : 0) + r.cap * 1.5 + (r.b[own] - st.b[own]) + Math.random() * byLevel(b, 15, 3.5, 0);
        if (v > bv) {
          bv = v;
          best = p;
        }
      }
      if (best >= 0) b.send({ a: 'sow', i: best });
    },
  },
  // computer players: find a word / fill in a clue every so often, like a person
  tvws: {
    bot(st, s, b) {
      if (st.phase !== 'play') return;
      const n = Object.keys(st.found).length;
      if (!after(st, s, 'w' + n, byLevel(b, 11000, 9000, 8000), byLevel(b, 28000, 23000, 19000))) return;
      const left = st.words.filter(x => !st.found[x.w]);
      if (!left.length) return;
      const w = R(left);
      b.send({ a: 'find', s: w.cells[0], e: w.cells[w.cells.length - 1] });
    },
  },
  tvxw: {
    bot(st, s, b) {
      if (st.phase !== 'play') return;
      // picks a clue nobody is on, thinks, types it letter by letter, then sends it
      const at = st.at[s];
      if (!at) {
        const taken = Object.keys(st.at).map(x => st.at[x].id),
          open = st.words.filter(x => st.solved[x.id] == null),
          free = open.filter(x => !taken.includes(x.id));
        if (open.length && after(st, s, 'pick' + Object.keys(st.solved).length, 900, 2600))
          b.send({ a: 'at', id: R(free.length ? free : open).id, n: 0 });
        return;
      }
      const w = st.words.find(x => x.id === at.id),
        blanks = w.cells.filter(i => !st.cellBy[i]).length,
        tries = (st.wrong[s] || {}).k || 0,
        tag = 'x' + tries + '.' + w.id + '.';
      if (at.n === 0 && !after(st, s, tag, byLevel(b, 15000, 11000, 8000), byLevel(b, 27000, 21000, 15000))) return;
      if (at.n < blanks) {
        if (at.n === 0 || after(st, s, tag + at.n, 300, 700)) b.send({ a: 'at', id: w.id, n: at.n + 1 });
        return;
      }
      if (!after(st, s, tag + 'send', 300, 700)) return;
      b.send({ a: 'solve', id: w.id, txt: Math.random() < byLevel(b, 0.75, 0.85, 0.95) ? w.w : 'OOPS' });
    },
  },
  // Hoops: the computer shoots about once a second on its turn, mostly on target (Ping Pong's computer paddle runs on the TV)
  tvhoops: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !st.live || Date.now() < (st.restAt || 0) + 250) return;
      if (!after(st, s, 'h' + st.k, 500, 1300)) return;
      const g = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      const w = lvX(b, 1.3, 0.87);
      b.send({ a: 'shot', ang: Math.atan((50 - st.rest) / 111.1) + g() * 0.14 * w, p: 1 + g() * 0.35 * w });
    },
  },
  // 8 Ball: the computer lines up a ghost-ball shot at one of its balls (tries each pocket on the phone game's own physics), a little off on purpose
  tvpool: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s) return; // the shots are tried in small steps (12 ms), started as soon as it is its turn
      let J = PQ.get(st);
      if (!J || J.k !== st.k || J.s !== s) {
        J = { k: st.k, s, out: null };
        PQ.set(st, J);
        const it = module.exports.tvpool.think(st, s, lvX(b, 3, 0.4)),
          step = () => {
            const t0 = performance.now();
            try {
              let r;
              do {
                r = it.next();
                if (r.done) {
                  J.out = r.value || { ang: Math.random() * 6.28, pow: 0.5, sp: [0, 0] };
                  return;
                }
              } while (performance.now() - t0 < 12);
            } catch (e) {
              console.error('pool bot', e);
              J.out = { ang: Math.random() * 6.28, pow: 0.5, sp: [0, 0] };
              return;
            }
            if (PQ.get(st) === J) setTimeout(step, 10);
          };
        setTimeout(step, 1);
      }
      if (Date.now() < (st.busy || 0)) return;
      if (after(st, s, 'p' + st.k, 1400, 2600)) J.go = 1;
      if (!J.go || !J.out) return;
      b.send({ a: 'shot', ...J.out });
    },
    *think(st, s, w = 1) {
      const T = require('./games/tvbar.js')[0]._t,
        K = T.PLK();
      if (!K) return;
      const balls = st.balls.filter(x => !x.in),
        cue = balls.find(x => x.n === 0);
      if (!cue) return;
      const g = st.grp[s],
        left = g ? balls.filter(x => x.n && x.n !== 8 && T.ptype(x.n) === g).length : 1,
        want = n => n !== 0 && (g ? (left ? n !== 8 && T.ptype(n) === g : n === 8) : n !== 8);
      // the rack still stands together: break it hard
      {
        const o = balls.filter(x => x.n),
          xs = o.map(x => x.x),
          ys = o.map(x => x.y);
        if (
          o.length === 15 &&
          Math.max(...xs) - Math.min(...xs) < K.PL.r * 12 &&
          Math.max(...ys) - Math.min(...ys) < K.PL.r * 12
        ) {
          const h = o
            .slice()
            .sort((a, c) => Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(c.x - cue.x, c.y - cue.y))[0];
          let bk = null;
          for (let i = 0; i < 9; i++) {
            const ang = Math.atan2(h.y - cue.y, h.x - cue.x) + (Math.random() - 0.5) * 0.05,
              r = T.poolPlay(
                st.balls.map(x => ({ ...x })),
                ang,
                1,
                [0, 0],
              ),
              sc = (r.pk.includes(0) || r.pk.includes(8) ? -5 : 0) + Math.random();
            if (!bk || sc > bk.sc) bk = { ang, sc };
            yield;
          }
          return { ang: bk.ang, pow: 1, sp: [0, 0] };
        }
      }
      let best = null;
      for (const t of balls.filter(x => want(x.n)))
        for (const [px, py] of K.POCKETS) {
          const ux = px - t.x,
            uy = py - t.y,
            d = Math.hypot(ux, uy) || 1,
            gx = t.x - (ux / d) * K.PL.r * 2,
            gy = t.y - (uy / d) * K.PL.r * 2,
            ang = Math.atan2(gy - cue.y, gx - cue.x);
          for (const pow of [0.3, 0.5, 0.7]) {
            const r = T.poolPlay(
                st.balls.map(x => ({ ...x })),
                ang,
                pow,
                [0, 0],
              ),
              ok =
                r.pk.includes(t.n) &&
                !r.pk.includes(0) &&
                (t.n === 8 || !r.pk.includes(8)) &&
                r.first != null &&
                want(r.first);
            const sc =
              (ok ? 10 : 0) +
              (r.first != null && want(r.first) ? 2 : 0) -
              (r.pk.includes(0) ? 8 : 0) -
              (r.pk.includes(8) && t.n !== 8 ? 20 : 0) +
              Math.random();
            if (!best || sc > best.sc) best = { sc, ang, pow };
            yield;
          }
        }
      if (!best) best = { ang: Math.random() * 6.28, pow: 0.5 };
      return { ang: best.ang + (Math.random() - 0.5) * 0.03 * w, pow: best.pow, sp: [0, 0] };
    },
  },
  // Paintball: the computer moves somewhere it can shoot from and fires toward the other player, sometimes it just ducks
  tvpaint: {
    bot(st, s, b) {
      if (st.phase !== 'play' || (st.plan && st.plan[s]) || Date.now() < (st.busy || 0)) return;
      if (!after(st, s, 'r' + st.rd, 1200, 3000)) return;
      const P = require('./games/tvbar.js')[1]._t,
        o = st.P.find(x => x !== s),
        op = st.pos[o],
        cells = P.reach(st, st.pos[s], 2),
        where = P.reach(st, op, 2); // Hard thinks about where the other player can go, not only where they stand
      const open = c => +P.DIRS.some(d => P.ray(st, op, d).cells.some(q => q[0] === c[0] && q[1] === c[1]));
      let best = null;
      for (const c of cells)
        for (let d = 0; d < 8; d++) {
          const R2 = P.ray(st, c, P.DIRS[d]),
            hit = R2.cells.some(q => q[0] === op[0] && q[1] === op[1]),
            may = where.filter(w => R2.cells.some(q => q[0] === w[0] && q[1] === w[1])).length / where.length,
            sc =
              (hit ? byLevel(b, 5, 10, 4) : 0) +
              may * byLevel(b, 0, 0, 14) -
              byLevel(b, 0, 0, 5) * open(c) +
              Math.random() * byLevel(b, 7, 3, 2) -
              (Math.abs(c[0] - op[0]) + Math.abs(c[1] - op[1])) * 0.1;
          if (!best || sc > best.sc) best = { sc, to: c, d };
        }
      if (!best) return;
      b.send({ a: 'plan', to: best.to, d: best.d });
    },
  },
  tvword: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.fin[s] || !after(st, s, 'w' + st.round + ':' + (st.g[s] || []).length, 8000, 15000))
        return;
      b.send({
        a: 'guess',
        w: require('./games/tvword.js')._t.guessFor(
          st,
          s,
          (st.g[s] || []).length < 2 ? byLevel(b, 0.2, 0.35, 0.55) : byLevel(b, 0.4, 0.6, 0.8),
        ),
        force: 1,
      });
    },
  },
  // Knockout: tries a few aims on a copy of the floe and locks in the one that knocks off the most
  tvknock: {
    bot(st, s, b) {
      if (st.phase !== 'aim' || st.lock[s] || !st.alive.includes(s) || !after(st, s, 'k' + st.rd, 3000, 9000)) return;
      b.send({ a: 'aim', v: require('./games/tvknock.js')._t.plan(st, s, byLevel(b, 0.3, 0.55, 1)) });
    },
  },
  // Jenga: pulls a low-risk block, like a careful person
  tvjenga: {
    bot(st, s, b) {
      if (st.phase !== 'play' || st.turn !== s || !after(st, s, 'j' + st.k, 1800, 4000)) return;
      const m = require('./games/tvjenga.js')._t.pick(st, byLevel(b, 0.4, 0.7, 0.95));
      if (m) b.send({ a: 'pull', lv: m[0], i: m[1] });
    },
  },
  tvcup: {
    bot(st, s, b) {
      if (st.phase !== 'aim' || st.shooter !== s || !after(st, s, 'c' + st.k, 1500, 3500)) return;
      const G = require('./games/tvcup.js')._t,
        w = lvX(b, 1.35, 0.75),
        t = G.plan(st.cups[st.team === 'A' ? 'B' : 'A'], [5 * w, 4.5 * w]);
      b.send({ a: 'throw', X: t.X, d: t.d });
    },
  },
  // Christmas action games run on the TV; a bot taps like a person would and the TV decides what each tap does
  tvrock: {
    bot(st, s, b) {
      // plays the notes that are due in the next moment, like a decent (not perfect) guitarist; plain timers, so a note does not send the whole state to every phone
      if ((st.phase !== 'play' && st.phase !== 'ready') || !st.sc[s] || !st.notes) return;
      const G = require('./games/tvrock.js'),
        P = st.sc[s],
        C = (st.charts && st.charts[P.d]) || st.notes,
        B = RK_NEXT.get(st) || { hit: {} },
        t = (Date.now() - st.t0) / 1000,
        hit = (B.hit[s] = B.hit[s] || byLevel(b, 0.76, 0.85, 0.91) + (Math.random() - 0.5) * 0.1);
      if (B[s] == null) B[s] = 0;
      RK_NEXT.set(st, B);
      while (B[s] < C.length && C[B[s]].t < t + 0.6) {
        const i = B[s]++,
          ms = (C[i].t - t) * 1000,
          off = Math.max(-150, Math.min(150, (Math.random() + Math.random() + Math.random() - 1.5) * 110));
        if (ms < -300) continue;
        const ok = Math.random() < hit;
        setTimeout(
          () => {
            const m = ok ? { a: 'h', i, d: off } : { a: 'm', i };
            if (st.phase !== 'play' || st.over) return;
            if (b.live) b.live(m);
            else G.live(st, s, m, b.ctx);
          },
          Math.max(1, ms + (ok ? off : 260)),
        );
      }
    },
  },
  ornament: {
    bot(st, s, b) {
      if (st.phase === 'play' && after(st, s, 'o' + Math.floor(Date.now() / 2500), 300, 2200))
        b.send({ a: 'toss', x: (Math.random() - 0.5) * 0.6, y: -(0.55 + Math.random() * 0.45) });
    },
  },
  chimney: {
    bot(st, s, b) {
      if (st.phase === 'play' && after(st, s, 'c' + Math.floor(Date.now() / 1400), 100, 1300)) b.send({ a: 'drop' });
    },
  },
  snowman: {
    bot(st, s, b) {
      if (st.phase === 'play' && after(st, s, 's' + Math.floor(Date.now() / 2600), 200, 2400)) b.send({ a: 'drop' });
    },
  },
};
module.exports._t = { after, wordFor };
module.exports.tvsnack = {
  wait: true,
  bot(st, s, b) {
    require('./games/tvsnack.js')._t.bot(st, s, b.send, after, b.ctx && b.ctx.level);
  },
};

window.TV3D_BOTS=module.exports})();
