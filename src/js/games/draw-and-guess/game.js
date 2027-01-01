/*
 * DRAW & GUESS (Draw Something style: pick a word, draw it, they watch it replay and spell it from
 * letter tiles, then they draw back)
 */
const DRAWING_WORDS = {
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
const DRAWING_COLOR = [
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
  DRAWING_SIZES = [6, 14, 30];
function pickDrawingWords(seed) {
  const random = n => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  return [1, 2, 3].map(t => DRAWING_WORDS[t][random(DRAWING_WORDS[t].length)]);
}
function drawingSeed(game) {
  let h = 7;
  for (const ch of (game.id || '') + (game.n || 0)) h = (h * 31 + ch.charCodeAt(0)) % 2147483647;
  return h || 1;
}
function drawingBank(game) {
  const w = (game.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
    need = Math.max(12, Math.ceil(w.length / 6) * 6 + 6);
  let s = drawingSeed(game);
  const random = n => {
    s = (s * 16807) % 2147483647;
    return s % n;
  };
  const parts = w.split('');
  const AZ = 'ABCDEFGHIJKLMNOPRSTUW';
  while (parts.length < need) parts.push(AZ[random(AZ.length)]);
  for (let i = parts.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [parts[i], parts[j]] = [parts[j], parts[i]];
  }
  return parts;
}
const drawingBoard = { tool: { c: 0, s: 1 }, cur: null, strokes: [], play: null };
function drawingGuesser(game) {
  return other(game.drawer);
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
        choices: pickDrawingWords(Date.now() % 2147483647 || 1),
        turn: me,
      }),
    );
  },
  myMove: game => game.status === 'active' && game.turn === me,
  sub: game =>
    game.phase === 'guess'
      ? game.turn === me
        ? `Guess ${nameOf(game.drawer)}'s drawing`
        : `${nameOf(drawingGuesser(game))} is guessing`
      : game.turn === me
        ? 'Your turn to draw'
        : `${nameOf(game.drawer)} is drawing` + ` · streak ${game.streak || 0}`,
  view(game) {
    const opp = other(me),
      mine = game.turn === me,
      pts = game.pts || { p1: 0, p2: 0 };
    const hud = `<div class="thud">${ticTacToePlayerBadge(me, 'You', '', mine, `<span class="bgnear">${pts[me] || 0} coins</span>`)}<div class="tmid"><span class="tcap ${mine ? 'go' : ''}">${drawingCaption(game)}</span><small class="tnote">🔥 Streak ${game.streak || 0}${game.best ? ` · best ${game.best}` : ''}</small></div>${ticTacToePlayerBadge(opp, nameHtml(opp), '', !mine && game.status === 'active', `<span class="bgnear">${pts[opp] || 0} coins</span>`)}</div>`;
    let body = '';
    if (game.status === 'done')
      body = `<div class="tfoot">${rematchButton(game, '<button class="btn" data-act="dg-again">Play again</button>')}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
    else if (game.phase === 'pick' && mine) {
      const last = game.last
        ? `<div class="dglast ${game.last.ok ? 'ok' : 'no'}">${game.last.ok ? `${esc(nameOf(game.last.by))} got <b>${esc(game.last.word.toUpperCase())}</b>! +${game.last.tier} coins each` : `${esc(nameOf(game.last.by))} gave up on <b>${esc(game.last.word.toUpperCase())}</b>. Streak reset.`}</div>`
        : '';
      body = `${last}<div class="dgpick"><h3>Pick a word to draw</h3>${(game.choices || []).map((choice, i) => `<button class="dgw dgt${i + 1}" data-act="dg-word" data-i="${i}"><b>${esc(choice.toUpperCase())}</b><span>${['Easy', 'Medium', 'Hard'][i]} · ${i + 1} coin${i ? 's' : ''}</span></button>`).join('')}
        <form class="dgown" data-act="dg-own-form"><input id="dg-own" maxlength="20" placeholder="Or type your own (inside jokes!)" autocomplete="off"><button class="btn" type="button" data-act="dg-own">Draw it</button></form>
        <button class="link" data-act="dg-reroll">New words</button></div>`;
    } else if (game.phase === 'draw' && mine) {
      body = `<div class="dgword">Draw: <b>${esc(game.word.toUpperCase())}</b></div><div class="dgcvw"><canvas id="dgcv" class="dgcv"></canvas></div>
        <div class="dgtools"><div class="dgcols">${DRAWING_COLOR.map((c, i) => `<button class="dgc${drawingBoard.tool.c === i ? ' on' : ''}" style="--c:${c}" data-act="dg-col" data-i="${i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>
        <div class="dgrow">${DRAWING_SIZES.map((s, i) => `<button class="dgs${drawingBoard.tool.s === i ? ' on' : ''}" data-act="dg-size" data-i="${i}" aria-label="Brush ${i + 1}"><i style="width:${4 + i * 6}px;height:${4 + i * 6}px"></i></button>`).join('')}<button class="dgb" data-act="dg-undo">↶ Undo</button><button class="dgb" data-act="dg-clear">Clear</button><button class="btn dgsend" data-act="dg-send">Send</button></div></div>`;
    } else if (game.phase === 'guess' && mine) {
      const w = (game.word || '').toUpperCase(),
        fill = ui.g.dgFill && ui.g.dgFill.id === game.id + ':' + game.n ? ui.g.dgFill.v : [],
        bank = drawingBank(game);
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
        game.phase === 'guess'
          ? `${esc(nameOf(drawingGuesser(game)))} is guessing your drawing of <b>${esc((game.word || '').toUpperCase())}</b>`
          : `${esc(nameOf(game.drawer))} is picking a word to draw`;
      body = `${game.last && game.last.by === opp ? `<div class="dglast ${game.last.ok ? 'ok' : 'no'}">${game.last.ok ? `${esc(nameOf(opp))} guessed <b>${esc(game.last.word.toUpperCase())}</b>! +${game.last.tier} coins each` : `${esc(nameOf(opp))} gave up on <b>${esc(game.last.word.toUpperCase())}</b>.`}</div>` : ''}<div class="dgwait">${txt}</div>${game.phase === 'guess' && game.strokes ? '<div class="dgcvw"><canvas id="dgcv" class="dgcv"></canvas></div>' : ''}<div class="dgrow"><button class="dgb" data-act="dg-end">End game</button></div>`;
    }
    const gal = game.gal || [];
    if (ui.g.dgGal === game.id)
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
    else if (gal.length && !(game.phase === 'draw' && mine))
      body += `<div class="dgrow"><button class="dgb" data-act="dg-gal">🖼 Gallery (${gal.length})</button></div>`;
    return `${head('Doodle Duo')}<div class="tsc dgsc">${hud}<div class="dgbody">${body}</div></div>`;
  },
  after(game) {
    showRematchToast(game);
    {
      const element = document.querySelector('#view .tsc.dgsc');
      if (element) {
        const viewport = window.visualViewport,
          vh = viewport ? viewport.height : innerHeight,
          top = element.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        element.style.minHeight = Math.max(300, Math.floor(vh - top - pb)) + 'px';
      }
    }
    document.querySelectorAll('.dggc').forEach(element => {
      const d = (game.gal || [])[+element.dataset.gi];
      if (!d) return;
      const width = element.parentElement.clientWidth;
      element.width = width * 2;
      element.height = width * 2;
      element.style.height = width + 'px';
      let S = [];
      attempt(() => (S = JSON.parse(d.s)));
      paintDrawing(element, S, 1);
    });
    const element = document.getElementById('dgcv');
    if (!element) return;
    const width = element.parentElement.clientWidth,
      dpr = Math.min(2, devicePixelRatio || 1);
    element.width = width * dpr;
    element.height = width * dpr;
    element.style.height = width + 'px';
    if (game.phase === 'draw' && game.turn === me) {
      if (drawingBoard.gid !== game.id + ':' + game.n) {
        drawingBoard.gid = game.id + ':' + game.n;
        drawingBoard.strokes = Saved.json('gn-dg-' + game.id, []);
      }
      paintDrawing(element, drawingBoard.strokes, 1);
      bindDrawingCanvas(element, game);
    } else if (game.strokes) {
      let S = [];
      attempt(() => (S = JSON.parse(game.strokes)));
      const key = game.id + ':' + game.n;
      if (game.phase === 'guess' && game.turn === me && ui.g.dgPlayed !== key) {
        ui.g.dgPlayed = key;
        replayDrawing(element, S);
      } else if (!drawingBoard.play || drawingBoard.play.cv !== element) paintDrawing(element, S, 1);
    }
  },
  async act(action, element, game) {
    if (action === 'dg-again' || action === 'dg-start') return this.start();
    if (!game || game.status !== 'active') return;
    if (action === 'dg-end' || action === 'dg-end2') {
      if (action === 'dg-end') {
        toast('Tap End game again to finish');
        element.dataset.act = 'dg-end2';
        return;
      }
      const points = game.pts || {};
      await store.update(game.id, {
        status: 'done',
        winner: (points.p1 || 0) > (points.p2 || 0) ? 'p1' : (points.p2 || 0) > (points.p1 || 0) ? 'p2' : 'tie',
      });
      return;
    }
    if (action === 'dg-gal') {
      ui.g.dgGal = game.id;
      render();
      return;
    }
    if (action === 'dg-galx') {
      ui.g.dgGal = null;
      render();
      return;
    }
    if (game.turn !== me) return;
    if (action === 'dg-reroll') {
      await store.update(game.id, { choices: pickDrawingWords(Date.now() % 2147483647 || 3) });
      return;
    }
    if (action === 'dg-word' || action === 'dg-own') {
      let w, tier;
      if (action === 'dg-word') {
        const i = +element.dataset.i;
        w = game.choices[i];
        tier = i + 1;
      } else {
        const element = document.getElementById('dg-own');
        w = ((element && element.value) || '')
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
      drawingBoard.strokes = [];
      Saved.remove('gn-dg-' + game.id);
      drawingBoard.gid = game.id + ':' + game.n;
      await store.update(game.id, { word: w, tier, phase: 'draw' });
      return;
    }
    if (action === 'dg-col') {
      drawingBoard.tool.c = +element.dataset.i;
      document.querySelectorAll('.dgc').forEach(b => b.classList.toggle('on', b === element));
      return;
    }
    if (action === 'dg-size') {
      drawingBoard.tool.s = +element.dataset.i;
      document.querySelectorAll('.dgs').forEach(b => b.classList.toggle('on', b === element));
      return;
    }
    if (action === 'dg-undo') {
      drawingBoard.strokes.pop();
      saveDrawing(game);
      const element = document.getElementById('dgcv');
      element && paintDrawing(element, drawingBoard.strokes, 1);
      return;
    }
    if (action === 'dg-clear') {
      if (!drawingBoard.strokes.length) return;

      drawingBoard.strokes = [];
      saveDrawing(game);
      const element = document.getElementById('dgcv');
      element && paintDrawing(element, drawingBoard.strokes, 1);
      return;
    }
    if (action === 'dg-send') {
      if (drawingBoard.strokes.length < 1) {
        toast('Draw something first');
        return;
      }
      const str = JSON.stringify(drawingBoard.strokes);
      Saved.remove('gn-dg-' + game.id);
      await store.update(game.id, { strokes: str, phase: 'guess', turn: other(me) });
      toast('Sent! ' + nameOf(other(me)) + ' gets to guess.');
      return;
    }
    const key = game.id + ':' + game.n;
    const F = () => {
      if (!ui.g.dgFill || ui.g.dgFill.id !== key) ui.g.dgFill = { id: key, v: [] };
      return ui.g.dgFill.v;
    };
    if (action === 'dg-replay') {
      const element = document.getElementById('dgcv');
      let S = [];
      attempt(() => (S = JSON.parse(game.strokes)));
      element && replayDrawing(element, S);
      return;
    }
    if (action === 'dg-shuffle') {
      ui.g.dgFill = { id: key, v: [] };
      render();
      return;
    }
    if (action === 'dg-unfill') {
      const v = F();
      v.splice(+element.dataset.j, 1);
      render();
      return;
    }
    if (action === 'dg-hint') {
      const v = F(),
        w = (game.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
        bank = drawingBank(game);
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
    if (action === 'dg-tile') {
      const v = F(),
        w = (game.word || '').toUpperCase().replace(/[^A-Z]/g, ''),
        bank = drawingBank(game);
      if (v.length >= w.length) return;
      v.push(+element.dataset.i);
      playSound('tap');
      if (v.length === w.length) {
        const guess = v.map(i => bank[i]).join('');
        if (guess === w) {
          const tier = game.tier || 1,
            hn = ui.g.dgHints && ui.g.dgHints.k === key ? ui.g.dgHints.n : 0,
            pts = { ...(game.pts || { p1: 0, p2: 0 }) };
          pts[me] = (pts[me] || 0) + Math.max(0, tier - hn);
          pts[game.drawer] = (pts[game.drawer] || 0) + tier;
          const st = (game.streak || 0) + 1;
          playSound('win');
          ui.g.dgFill = null;
          await store.update(game.id, {
            pts,
            streak: st,
            best: Math.max(game.best || 0, st),
            phase: 'pick',
            drawer: me,
            n: (game.n || 1) + 1,
            turn: me,
            choices: pickDrawingWords(drawingSeed(game) + st),
            last: { word: game.word, tier, by: me, ok: true },
            strokes: '',
            word: '',
            gal: [...(game.gal || []), { w: game.word, by: game.drawer, s: game.strokes, ok: 1 }].slice(-6),
          });
          return;
        }
        render();
        setTimeout(() => {
          const element = document.querySelector('.dgblanks');
          if (element) {
            element.classList.add('dgshake');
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
    if (action === 'dg-giveup' || action === 'dg-giveup2') {
      if (action === 'dg-giveup') {
        toast(`Tap Give up again to see the word`);
        element.dataset.act = 'dg-giveup2';
        return;
      }
      ui.g.dgFill = null;
      await store.update(game.id, {
        streak: 0,
        phase: 'pick',
        drawer: me,
        n: (game.n || 1) + 1,
        turn: me,
        choices: pickDrawingWords(drawingSeed(game) + 7),
        last: { word: game.word, tier: game.tier, by: me, ok: false },
        strokes: '',
        word: '',
        gal: [...(game.gal || []), { w: game.word, by: game.drawer, s: game.strokes, ok: 0 }].slice(-6),
      });
      return;
    }
  },
};
function drawingCaption(game) {
  const mine = game.turn === me;
  if (game.status === 'done') return 'GAME OVER';
  if (game.phase === 'pick') return mine ? 'Pick a word' : `${esc(nameOf(game.drawer))} is picking`;
  if (game.phase === 'draw') return mine ? 'DRAW IT!' : `${esc(nameOf(game.drawer))} is drawing`;
  return mine ? 'WHAT IS IT?' : `${esc(nameOf(drawingGuesser(game)))} is guessing`;
}
function saveDrawing(game) {
  attempt(() => Saved.set('gn-dg-' + game.id, JSON.stringify(drawingBoard.strokes)));
}
/* stroke = [color, size, x0, y0, x1, y1,...] in 0..1000 */
function paintDrawing(canvas, state, upto) {
  const ctx = canvas.getContext('2d'),
    k = canvas.width / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of state) drawStroke(ctx, k, s, s.length);
}
function drawStroke(ctx, k, s, n) {
  if (n < 4) return;
  ctx.strokeStyle = DRAWING_COLOR[s[0]] || '#000';
  ctx.lineWidth = (DRAWING_SIZES[s[1]] || 10) * k * 1.6;
  ctx.beginPath();
  ctx.moveTo(s[2] * k, s[3] * k);
  if (n <= 4) {
    ctx.lineTo(s[2] * k + 0.1, s[3] * k + 0.1);
  } else {
    // smooth ink: curves through the midpoints
    let px = s[2],
      py = s[3];
    for (let i = 4; i + 1 < n; i += 2) {
      const x = s[i],
        y = s[i + 1],
        mx = (px + x) / 2,
        my = (py + y) / 2;
      ctx.quadraticCurveTo(px * k, py * k, mx * k, my * k);
      px = x;
      py = y;
    }
    ctx.lineTo(px * k, py * k);
  }
  ctx.stroke();
}
function replayDrawing(canvas, state) {
  const ctx = canvas.getContext('2d'),
    k = canvas.width / 1000;
  const total = state.reduce((a, s) => a + (s.length - 2) / 2, 0),
    per = Math.max(4, Math.min(16, 8000 / Math.max(1, total)));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const P = (drawingBoard.play = { cv: canvas, stop: false });
  if (!canvas._skip) {
    canvas._skip = 1;
    canvas.addEventListener('click', () => {
      if (drawingBoard.play && drawingBoard.play.cv === canvas) {
        drawingBoard.play.stop = true;
        drawingBoard.play = null;
        paintDrawing(canvas, state, 1);
      }
    });
  }
  let strokeIndex = 0,
    pi = 4,
    startTime = performance.now(),
    acc = 0;
  const tick = t => {
    if (P.stop || drawingBoard.play !== P || !canvas.isConnected) return;
    acc += (t - startTime) / per;
    startTime = t;
    while (acc >= 1 && strokeIndex < state.length) {
      const s = state[strokeIndex];
      if (pi > s.length) {
        strokeIndex++;
        pi = 4;
        acc -= 6;
        continue;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      paintDrawing(canvas, state.slice(0, strokeIndex), 1);
      drawStroke(ctx, k, s, pi);
      pi += 2;
      acc -= 1;
    }
    if (strokeIndex < state.length) requestAnimationFrame(tick);
    else {
      paintDrawing(canvas, state, 1);
      drawingBoard.play = null;
    }
  };
  requestAnimationFrame(tick);
}
function bindDrawingCanvas(canvas, game) {
  if (canvas._dg) return;
  canvas._dg = 1;
  let cur = null,
    frame = 0;
  // the line under the finger is as round as the finished one
  const showLine = () => {
    frame = 0;
    paintDrawing(canvas, drawingBoard.strokes, 1);
  };
  const pt = event => {
    const rect = canvas.getBoundingClientRect();
    return [
      Math.round(Math.max(0, Math.min(1000, ((event.clientX - rect.left) / rect.width) * 1000))),
      Math.round(Math.max(0, Math.min(1000, ((event.clientY - rect.top) / rect.height) * 1000))),
    ];
  };
  canvas.addEventListener('pointerdown', event => {
    event.preventDefault();
    attempt(() => canvas.setPointerCapture(event.pointerId));
    ui.penDown = true; // the page waits with news: drawing it again now would cut the line off
    const [x, y] = pt(event);
    cur = [drawingBoard.tool.c, drawingBoard.tool.s, x, y];
    drawingBoard.strokes.push(cur);
    paintDrawing(canvas, drawingBoard.strokes, 1);
  });
  canvas.addEventListener('pointermove', event => {
    if (!cur) return;
    const from = cur.length,
      all = event.getCoalescedEvents ? event.getCoalescedEvents() : []; // every point of a quick stroke
    for (const one of all.length ? all : [event]) {
      const [x, y] = pt(one);
      if (Math.abs(x - cur.at(-2)) + Math.abs(y - cur.at(-1)) >= 8) cur.push(x, y);
    }
    if (cur.length === from) return;
    frame ||= requestAnimationFrame(showLine);
  });
  const end = () => {
    if (!cur) return;
    if (cur.length === 4) cur.push(cur[2] + 1, cur[3] + 1);
    cur = null;
    saveDrawing(game);
    paintDrawing(canvas, drawingBoard.strokes, 1);
    ui.penDown = false;
    if (ui.needRender) {
      ui.needRender = false;
      render();
    }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
}
