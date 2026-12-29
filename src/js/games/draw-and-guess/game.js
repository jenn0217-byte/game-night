/*
 * DRAW & GUESS (Draw Something style: pick a word, draw it, they watch it replay and spell it from
 * letter tiles, then they draw back)
 */
const DG_W = {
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
const DG_COL = [
    '#1E2233',
    '#FFFFFF',
    '#FF3B5C',
    '#FF9F1C',
    '#FFD60A',
    '#2BB673',
    '#1F8BFF',
    '#9B5CFF',
    '#8B5E3C',
    '#FFB3C7',
  ],
  DG_SZ = [6, 14, 30];
function dgPick(seed) {
  const r = n => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  return [1, 2, 3].map(t => DG_W[t][r(DG_W[t].length)]);
}
function dgSeed(g) {
  let h = 7;
  for (const ch of (g.id || '') + (g.n || 0)) h = (h * 31 + ch.charCodeAt(0)) % 2147483647;
  return h || 1;
}
function dgBank(g) {
  const w = (g.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
    need = Math.max(12, Math.ceil(w.length / 6) * 6 + 6);
  let s = dgSeed(g);
  const r = n => {
    s = (s * 16807) % 2147483647;
    return s % n;
  };
  const L = w.split('');
  const AZ = 'ABCDEFGHIJKLMNOPRSTUW';
  while (L.length < need) L.push(AZ[r(AZ.length)]);
  for (let i = L.length - 1; i > 0; i--) {
    const j = r(i + 1);
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
}
const DG = { tool: { c: 0, s: 1 }, cur: null, strokes: [], play: null };
function dgGuesser(g) {
  return other(g.drawer);
}
G.dg = {
  title: 'Doodle Duo',
  blurb: 'Draw a word, they guess it from letter tiles, then they draw back. Keep the streak alive.',
  async start() {
    await create(
      base('dg', {
        drawer: me,
        phase: 'pick',
        n: 1,
        word: '',
        tier: 0,
        strokes: '',
        pts: { p1: 0, p2: 0 },
        streak: 0,
        best: 0,
        choices: dgPick(Date.now() % 2147483647 || 1),
        turn: me,
      }),
    );
  },
  myMove: g => g.status === 'active' && g.turn === me,
  sub: g =>
    g.phase === 'guess'
      ? g.turn === me
        ? `Guess ${nameOf(g.drawer)}'s drawing`
        : `${nameOf(dgGuesser(g))} is guessing`
      : g.turn === me
        ? 'Your turn to draw'
        : `${nameOf(g.drawer)} is drawing` + ` · streak ${g.streak || 0}`,
  view(g) {
    const opp = other(me),
      mine = g.turn === me,
      pts = g.pts || { p1: 0, p2: 0 };
    const hud = `<div class="thud">${tttAv(me, 'You', '', mine, `<span class="bgnear">${pts[me] || 0} coins</span>`)}<div class="tmid"><span class="tcap ${mine ? 'go' : ''}">${dgCap(g)}</span><small class="tnote">🔥 Streak ${g.streak || 0}${g.best ? ` · best ${g.best}` : ''}</small></div>${tttAv(opp, nm(opp), '', !mine && g.status === 'active', `<span class="bgnear">${pts[opp] || 0} coins</span>`)}</div>`;
    let body = '';
    if (g.status === 'done')
      body = `<div class="tfoot">${wgAgain(g, '<button class="btn" data-act="dg-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
    else if (g.phase === 'pick' && mine) {
      const last = g.last
        ? `<div class="dglast ${g.last.ok ? 'ok' : 'no'}">${g.last.ok ? `${esc(nameOf(g.last.by))} got <b>${esc(g.last.word.toUpperCase())}</b>! +${g.last.tier} coins each` : `${esc(nameOf(g.last.by))} gave up on <b>${esc(g.last.word.toUpperCase())}</b>. Streak reset.`}</div>`
        : '';
      body = `${last}<div class="dgpick"><h3>Pick a word to draw</h3>${(g.choices || []).map((w, i) => `<button class="dgw dgt${i + 1}" data-act="dg-word" data-i="${i}"><b>${esc(w.toUpperCase())}</b><span>${['Easy', 'Medium', 'Hard'][i]} · ${i + 1} coin${i ? 's' : ''}</span></button>`).join('')}
        <form class="dgown" data-act="dg-own-form"><input id="dg-own" maxlength="20" placeholder="Or type your own (inside jokes!)" autocomplete="off"><button class="btn" type="button" data-act="dg-own">Draw it</button></form>
        <button class="link" data-act="dg-reroll">New words</button></div>`;
    } else if (g.phase === 'draw' && mine) {
      body = `<div class="dgword">Draw: <b>${esc(g.word.toUpperCase())}</b></div><div class="dgcvw"><canvas id="dgcv" class="dgcv"></canvas></div>
        <div class="dgtools"><div class="dgcols">${DG_COL.map((c, i) => `<button class="dgc${DG.tool.c === i ? ' on' : ''}" style="--c:${c}" data-act="dg-col" data-i="${i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
        <div class="dgrow">${DG_SZ.map((s, i) => `<button class="dgs${DG.tool.s === i ? ' on' : ''}" data-act="dg-size" data-i="${i}" aria-label="Brush ${i + 1}"><i style="width:${4 + i * 6}px;height:${4 + i * 6}px"></i></button>`).join('')}<button class="dgb" data-act="dg-undo">↶ Undo</button><button class="dgb" data-act="dg-clear">Clear</button><button class="btn dgsend" data-act="dg-send">Send</button></div></div>`;
    } else if (g.phase === 'guess' && mine) {
      const w = (g.word || '').toUpperCase(),
        fill = ui.g.dgFill && ui.g.dgFill.id === g.id + ':' + g.n ? ui.g.dgFill.v : [],
        bank = dgBank(g);
      let k = 0;
      const blanks = [...w]
        .map(ch =>
          /[A-Z]/.test(ch)
            ? (() => {
                const j = k++;
                const f = fill[j];
                return `<button class="dgbl${f != null ? ' on' : ''}" ${f != null ? `data-act="dg-unfill" data-j="${j}"` : 'disabled'}>${f != null ? bank[f] : ''}</button>`;
              })()
            : '<span class="dgsp"></span>',
        )
        .join('');
      body = `<div class="dgcvw"><canvas id="dgcv" class="dgcv"></canvas><button class="dgreplay" data-act="dg-replay" aria-label="Replay drawing">↻</button></div><div class="dgblanks">${blanks}</div>
        <div class="dgbank">${bank.map((L, i) => `<button class="dgt${fill.includes(i) ? ' used' : ''}" ${fill.includes(i) ? 'disabled' : `data-act="dg-tile" data-i="${i}"`}>${L}</button>`).join('')}</div>
        <div class="dgrow"><button class="dgb" data-act="dg-hint">💡 Hint (−1 coin)</button><button class="dgb" data-act="dg-shuffle">Clear</button><button class="dgb" data-act="dg-giveup">Give up</button></div>`;
    } else {
      const txt =
        g.phase === 'guess'
          ? `${esc(nameOf(dgGuesser(g)))} is guessing your drawing of <b>${esc((g.word || '').toUpperCase())}</b>`
          : `${esc(nameOf(g.drawer))} is picking a word to draw`;
      body = `${g.last && g.last.by === opp ? `<div class="dglast ${g.last.ok ? 'ok' : 'no'}">${g.last.ok ? `${esc(nameOf(opp))} guessed <b>${esc(g.last.word.toUpperCase())}</b>! +${g.last.tier} coins each` : `${esc(nameOf(opp))} gave up on <b>${esc(g.last.word.toUpperCase())}</b>.`}</div>` : ''}<div class="dgwait">${txt}</div>${g.phase === 'guess' && g.strokes ? '<div class="dgcvw"><canvas id="dgcv" class="dgcv"></canvas></div>' : ''}<div class="dgrow"><button class="dgb" data-act="dg-end">End game</button></div>`;
    }
    const gal = g.gal || [];
    if (ui.g.dgGal === g.id)
      body = `<div class="dggal">${
        gal.length
          ? gal
              .slice()
              .reverse()
              .map(
                (d, i) =>
                  `<figure><canvas class="dggc" data-gi="${gal.length - 1 - i}"></canvas><figcaption><b>${esc(d.w.toUpperCase())}</b> by ${esc(nameOf(d.by))}${d.ok ? '' : ' · not guessed'}</figcaption></figure>`,
              )
              .join('')
          : '<p class="dgwait">No drawings yet</p>'
      }</div><div class="dgrow"><button class="btn" data-act="dg-galx">Back to the game</button></div>`;
    else if (gal.length && !(g.phase === 'draw' && mine))
      body += `<div class="dgrow"><button class="dgb" data-act="dg-gal">🖼 Gallery (${gal.length})</button></div>`;
    return `${head('Doodle Duo')}<div class="tsc dgsc">${hud}<div class="dgbody">${body}</div></div>`;
  },
  after(g) {
    wgRmToast(g);
    {
      const sc = document.querySelector('#view .tsc.dgsc');
      if (sc) {
        const vv = window.visualViewport,
          vh = vv ? vv.height : innerHeight,
          top = sc.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        sc.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    document.querySelectorAll('.dggc').forEach(c => {
      const d = (g.gal || [])[+c.dataset.gi];
      if (!d) return;
      const w = c.parentElement.clientWidth;
      c.width = w * 2;
      c.height = w * 2;
      c.style.height = w + 'px';
      let S = [];
      attempt(() => (S = JSON.parse(d.s)));
      dgPaint(c, S, 1);
    });
    const cv = document.getElementById('dgcv');
    if (!cv) return;
    const w = cv.parentElement.clientWidth,
      dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = w * dpr;
    cv.height = w * dpr;
    cv.style.height = w + 'px';
    if (g.phase === 'draw' && g.turn === me) {
      if (DG.gid !== g.id + ':' + g.n) {
        DG.gid = g.id + ':' + g.n;
        DG.strokes = Saved.json('gn-dg-' + g.id, []);
      }
      dgPaint(cv, DG.strokes, 1);
      dgBind(cv, g);
    } else if (g.strokes) {
      let S = [];
      attempt(() => (S = JSON.parse(g.strokes)));
      const key = g.id + ':' + g.n;
      if (g.phase === 'guess' && g.turn === me && ui.g.dgPlayed !== key) {
        ui.g.dgPlayed = key;
        dgReplay(cv, S);
      } else if (!DG.play || DG.play.cv !== cv) dgPaint(cv, S, 1);
    }
  },
  async act(a, t, g) {
    if (a === 'dg-again' || a === 'dg-start') return this.start();
    if (!g || g.status !== 'active') return;
    if (a === 'dg-end' || a === 'dg-end2') {
      if (a === 'dg-end') {
        toast('Tap End game again to finish');
        t.dataset.act = 'dg-end2';
        return;
      }
      const p = g.pts || {};
      await store.update(g.id, {
        status: 'done',
        winner: (p.p1 || 0) > (p.p2 || 0) ? 'p1' : (p.p2 || 0) > (p.p1 || 0) ? 'p2' : 'tie',
      });
      return;
    }
    if (a === 'dg-gal') {
      ui.g.dgGal = g.id;
      render();
      return;
    }
    if (a === 'dg-galx') {
      ui.g.dgGal = null;
      render();
      return;
    }
    if (g.turn !== me) return;
    if (a === 'dg-reroll') {
      await store.update(g.id, { choices: dgPick(Date.now() % 2147483647 || 3) });
      return;
    }
    if (a === 'dg-word' || a === 'dg-own') {
      let w, tier;
      if (a === 'dg-word') {
        const i = +t.dataset.i;
        w = g.choices[i];
        tier = i + 1;
      } else {
        const el = document.getElementById('dg-own');
        w = ((el && el.value) || '')
          .trim()
          .toLowerCase()
          .replace(/[^a-z ]/g, '')
          .replace(/\s+/g, ' ');
        tier = 2;
        if (w.replace(/ /g, '').length < 2) {
          toast('Type a word with letters');
          return;
        }
      }
      DG.strokes = [];
      Saved.remove('gn-dg-' + g.id);
      DG.gid = g.id + ':' + g.n;
      await store.update(g.id, { word: w, tier, phase: 'draw' });
      return;
    }
    if (a === 'dg-col') {
      DG.tool.c = +t.dataset.i;
      document.querySelectorAll('.dgc').forEach(b => b.classList.toggle('on', b === t));
      return;
    }
    if (a === 'dg-size') {
      DG.tool.s = +t.dataset.i;
      document.querySelectorAll('.dgs').forEach(b => b.classList.toggle('on', b === t));
      return;
    }
    if (a === 'dg-undo') {
      DG.strokes.pop();
      dgSave(g);
      const cv = document.getElementById('dgcv');
      cv && dgPaint(cv, DG.strokes, 1);
      return;
    }
    if (a === 'dg-clear') {
      if (!DG.strokes.length) return;

      DG.strokes = [];
      dgSave(g);
      const cv = document.getElementById('dgcv');
      cv && dgPaint(cv, DG.strokes, 1);
      return;
    }
    if (a === 'dg-send') {
      if (DG.strokes.length < 1) {
        toast('Draw something first');
        return;
      }
      const str = JSON.stringify(DG.strokes);
      Saved.remove('gn-dg-' + g.id);
      await store.update(g.id, { strokes: str, phase: 'guess', turn: other(me) });
      toast('Sent! ' + nameOf(other(me)) + ' gets to guess.');
      return;
    }
    const key = g.id + ':' + g.n;
    const F = () => {
      if (!ui.g.dgFill || ui.g.dgFill.id !== key) ui.g.dgFill = { id: key, v: [] };
      return ui.g.dgFill.v;
    };
    if (a === 'dg-replay') {
      const cv = document.getElementById('dgcv');
      let S = [];
      attempt(() => (S = JSON.parse(g.strokes)));
      cv && dgReplay(cv, S);
      return;
    }
    if (a === 'dg-shuffle') {
      ui.g.dgFill = { id: key, v: [] };
      render();
      return;
    }
    if (a === 'dg-unfill') {
      const v = F();
      v.splice(+t.dataset.j, 1);
      render();
      return;
    }
    if (a === 'dg-hint') {
      const v = F(),
        w = (g.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
        bank = dgBank(g);
      /* keep the correct prefix, drop the rest, then add the next right letter */
      let ok = 0;
      while (ok < v.length && bank[v[ok]] === w[ok]) ok++;
      v.length = ok;
      if (ok >= w.length - 1) {
        toast('Almost there, you got this!');
        render();
        return;
      }
      const j = bank.findIndex((L, i) => L === w[ok] && !v.includes(i));
      if (j >= 0) {
        v.push(j);
        ui.g.dgHints = (ui.g.dgHints && ui.g.dgHints.k === key ? ui.g.dgHints.n : 0) + 1;
        ui.g.dgHints = { k: key, n: ui.g.dgHints };
      }
      render();
      return;
    }
    if (a === 'dg-tile') {
      const v = F(),
        w = (g.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
        bank = dgBank(g);
      if (v.length >= w.length) return;
      v.push(+t.dataset.i);
      playSound('tap');
      if (v.length === w.length) {
        const guess = v.map(i => bank[i]).join('');
        if (guess === w) {
          const tier = g.tier || 1,
            hn = ui.g.dgHints && ui.g.dgHints.k === key ? ui.g.dgHints.n : 0,
            pts = { ...(g.pts || { p1: 0, p2: 0 }) };
          pts[me] = (pts[me] || 0) + Math.max(0, tier - hn);
          pts[g.drawer] = (pts[g.drawer] || 0) + tier;
          const st = (g.streak || 0) + 1;
          playSound('win');
          ui.g.dgFill = null;
          await store.update(g.id, {
            pts,
            streak: st,
            best: Math.max(g.best || 0, st),
            phase: 'pick',
            drawer: me,
            n: (g.n || 1) + 1,
            turn: me,
            choices: dgPick(dgSeed(g) + st),
            last: { word: g.word, tier, by: me, ok: true },
            strokes: '',
            word: '',
            gal: [...(g.gal || []), { w: g.word, by: g.drawer, s: g.strokes, ok: 1 }].slice(-6),
          });
          return;
        }
        render();
        setTimeout(() => {
          const b = document.querySelector('.dgblanks');
          if (b) {
            b.classList.add('dgshake');
            setTimeout(() => {
              ui.g.dgFill = { id: key, v: [] };
              render();
            }, 450);
          }
        }, 10);
        return;
      }
      render();
      return;
    }
    if (a === 'dg-giveup' || a === 'dg-giveup2') {
      if (a === 'dg-giveup') {
        toast(`Tap Give up again to see the word`);
        t.dataset.act = 'dg-giveup2';
        return;
      }
      ui.g.dgFill = null;
      await store.update(g.id, {
        streak: 0,
        phase: 'pick',
        drawer: me,
        n: (g.n || 1) + 1,
        turn: me,
        choices: dgPick(dgSeed(g) + 7),
        last: { word: g.word, tier: g.tier, by: me, ok: false },
        strokes: '',
        word: '',
        gal: [...(g.gal || []), { w: g.word, by: g.drawer, s: g.strokes, ok: 0 }].slice(-6),
      });
      return;
    }
  },
};
function dgCap(g) {
  const mine = g.turn === me;
  if (g.status === 'done') return 'GAME OVER';
  if (g.phase === 'pick') return mine ? 'Pick a word' : `${esc(nameOf(g.drawer))} is picking`;
  if (g.phase === 'draw') return mine ? 'DRAW IT!' : `${esc(nameOf(g.drawer))} is drawing`;
  return mine ? 'WHAT IS IT?' : `${esc(nameOf(dgGuesser(g)))} is guessing`;
}
function dgSave(g) {
  attempt(() => Saved.set('gn-dg-' + g.id, JSON.stringify(DG.strokes)));
}
/* stroke = [color, size, x0, y0, x1, y1,...] in 0..1000 */
function dgPaint(cv, S, upto) {
  const c = cv.getContext('2d'),
    k = cv.width / 1000;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, cv.width, cv.height);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  for (const s of S) dgStroke(c, k, s, s.length);
}
function dgStroke(c, k, s, n) {
  if (n < 4) return;
  c.strokeStyle = DG_COL[s[0]] || '#000';
  c.lineWidth = (DG_SZ[s[1]] || 10) * k * 1.6;
  c.beginPath();
  c.moveTo(s[2] * k, s[3] * k);
  if (n <= 4) {
    c.lineTo(s[2] * k + 0.1, s[3] * k + 0.1);
  } else {
    // smooth ink: curves through the midpoints
    let px = s[2],
      py = s[3];
    for (let i = 4; i + 1 < n; i += 2) {
      const x = s[i],
        y = s[i + 1],
        mx = (px + x) / 2,
        my = (py + y) / 2;
      c.quadraticCurveTo(px * k, py * k, mx * k, my * k);
      px = x;
      py = y;
    }
    c.lineTo(px * k, py * k);
  }
  c.stroke();
}
function dgReplay(cv, S) {
  const c = cv.getContext('2d'),
    k = cv.width / 1000;
  const total = S.reduce((a, s) => a + (s.length - 2) / 2, 0),
    per = Math.max(4, Math.min(16, 8000 / Math.max(1, total)));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#fff';
  c.fillRect(0, 0, cv.width, cv.height);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const P = (DG.play = { cv, stop: false });
  if (!cv._skip) {
    cv._skip = 1;
    cv.addEventListener('click', () => {
      if (DG.play && DG.play.cv === cv) {
        DG.play.stop = true;
        DG.play = null;
        dgPaint(cv, S, 1);
      }
    });
  }
  let si = 0,
    pi = 4,
    t0 = performance.now(),
    acc = 0;
  const tick = t => {
    if (P.stop || DG.play !== P || !cv.isConnected) return;
    acc += (t - t0) / per;
    t0 = t;
    while (acc >= 1 && si < S.length) {
      const s = S[si];
      if (pi > s.length) {
        si++;
        pi = 4;
        acc -= 6;
        continue;
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      dgPaint(cv, S.slice(0, si), 1);
      dgStroke(c, k, s, pi);
      pi += 2;
      acc -= 1;
    }
    if (si < S.length) requestAnimationFrame(tick);
    else {
      dgPaint(cv, S, 1);
      DG.play = null;
    }
  };
  requestAnimationFrame(tick);
}
function dgBind(cv, g) {
  if (cv._dg) return;
  cv._dg = 1;
  let cur = null;
  const pt = e => {
    const r = cv.getBoundingClientRect();
    return [
      Math.round(Math.max(0, Math.min(1000, ((e.clientX - r.left) / r.width) * 1000))),
      Math.round(Math.max(0, Math.min(1000, ((e.clientY - r.top) / r.height) * 1000))),
    ];
  };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault();
    attempt(() => cv.setPointerCapture(e.pointerId));
    const [x, y] = pt(e);
    cur = [DG.tool.c, DG.tool.s, x, y];
    DG.strokes.push(cur);
    dgPaint(cv, DG.strokes, 1);
  });
  cv.addEventListener('pointermove', e => {
    if (!cur) return;
    const [x, y] = pt(e),
      n = cur.length;
    if (Math.abs(x - cur[n - 2]) + Math.abs(y - cur[n - 1]) < 5) return;
    cur.push(x, y);
    const c = cv.getContext('2d'),
      k = cv.width / 1000;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = DG_COL[cur[0]];
    c.lineWidth = DG_SZ[cur[1]] * k * 1.6;
    c.beginPath();
    c.moveTo(cur[n - 2] * k, cur[n - 1] * k);
    c.lineTo(x * k, y * k);
    c.stroke();
  });
  const end = () => {
    if (!cur) return;
    if (cur.length === 4) cur.push(cur[2] + 1, cur[3] + 1);
    cur = null;
    dgSave(g);
    dgPaint(cv, DG.strokes, 1);
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
}
