/* ARCADE ENGINE: score-attack games. Same seed for both, each plays on their own time, higher score wins. */
const ARC = {};
let ARS = null;
/* the key of the arcade game that is being played, for scripts outside the app's own scope */
window.arcadePlaying = () => (ARS ? ARS.key : '');
window.arcadeState = () => ARS;
window.ArcadeGames = ARC;
function arcRng(seed) {
  let s = seed >>> 0 || 1;
  const roll = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  roll.seedNow = () => s; // arcRng(roll.seedNow()) goes on from here
  return roll;
}
function arcDefine(key, definition) {
  ARC[key] = definition;
  G[key] = {
    title: definition.title,
    blurb: definition.blurb,
    async start() {
      await create(base(key, { seed: Math.floor(Math.random() * 2147483646) + 1, res: {}, turn: me }));
    },
    myMove: game => game.status === 'active' && !(game.res && game.res[me]),
    sub: game => {
      const result = game.res || {},
        opponent = other(me);
      return result[me] && result[opponent]
        ? `${result[me].score} to ${result[opponent].score}`
        : result[opponent]
          ? `${nameOf(opponent)} scored ${result[opponent].score}. Your go!`
          : result[me]
            ? `You scored ${result[me].score}. Waiting for ${nameOf(opponent)}`
            : key === 'kart'
              ? 'Same track for both. The best race wins'
              : 'Same level for both. Higher score wins';
    },
    view(game) {
      const result = game.res || {},
        opponent = other(me),
        playing = ARS && ARS.gid === game.id && ARS.on;
      if (playing)
        return `<div class="cpstage arcstage${ArcadeKeep.ownMenu(ARS) ? '' : ' one-way-out'}"><div class="cvwrap arcwrap" id="archost"><canvas id="arccv"></canvas></div><button class="cpmenu" data-act="${key}-quit" aria-label="Stop"><i></i></button><div class="archud" id="archud"></div></div>`;
      const best = p => (result[p] ? `<b>${result[p].score.toLocaleString()}</b>` : '<i>not yet</i>');
      let msg;
      if (game.status === 'done')
        msg =
          game.winner === 'tie' ? 'It’s a tie!' : game.winner === me ? 'You won!' : `${esc(nameOf(game.winner))} won!`;
      else if (result[me]) msg = `Waiting for ${esc(nameOf(opponent))} to play`;
      else if (result[opponent])
        msg = `${esc(nameOf(opponent))} scored ${result[opponent].score.toLocaleString()}. Beat it!`;
      else
        msg =
          key === 'kart'
            ? 'Same track for both of you. The best race wins.'
            : 'You both get the same level. Higher score wins.';
      return `${head(definition.title)}<div class="tsc arcsc${game.status === 'active' && result[me] ? ' waiting' : ''}" style="--ac1:${definition.c1};--ac2:${definition.c2}"><div class="thud">${ticTacToePlayerBadge(me, 'You', '', !result[me] && game.status === 'active', '')}<div class="tmid"><span class="tcap${!result[me] && game.status === 'active' ? ' go' : ''}">${game.status === 'done' ? 'Final' : result[me] ? 'Done' : 'Your go'}</span><small class="tnote">${msg}</small></div>${ticTacToePlayerBadge(opponent, nameHtml(opponent), '', !result[opponent] && game.status === 'active', '')}</div>
        ${key === 'diner' ? `<div class="arccard">${window.arcadeBest ? arcadeBest(key, definition.title) : `<div class="arcico">${ICON[key] || ''}</div><h3>${esc(definition.title)}</h3>`}<p>${esc(definition.how)}</p>` : game.status === 'done' ? resultPanel(game, definition, result, opponent, msg) : `<div class="arccard ac2"><div class="acburst"></div>${window.arcadeBest ? arcadeBest(key, definition.title) : `<div class="arcico">${ICON[key] || ''}</div><h3>${esc(definition.title)}</h3>`}<p class="acblurb">${esc(definition.blurb || '')}</p>${(window.arcadeHowTo && arcadeHowTo(key)) || `<p class="achow">${esc(definition.how)}</p>`}`}
        <div class="arcsc2"><div class="${game.winner === me ? 'w' : ''}">${window.arcadeFirst && game.status !== 'done' ? arcadeFirst(me) : ''}<span>You</span>${best(me)}</div><div class="${game.winner === opponent ? 'w' : ''}">${window.arcadeFirst && game.status !== 'done' ? arcadeFirst(opponent) : ''}<span>${esc(nameOf(opponent))}</span>${best(opponent)}</div></div>
        ${game.status === 'active' && !result[me] ? `<button class="btn arcplay" data-act="${key}-play">▶ Play</button>` : game.status === 'done' ? `<div class="tfoot">${rematchButton(game, `<button class="btn" data-act="${key}-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>` : waitingFoot(game)}
        ${key === 'kart' && game.status === 'active' && !result[me] ? `<div class="kart-start-row">${KartSetup.button}${KartRaces.button}</div>` : ''}${key === 'kart' && window.KartLive ? KartLive.btn(game) : ''}</div></div>`;
    },
    /* the card at the end says both scores */
    resLine: game => {
      const result = game.res || {},
        opponent = other(me);
      return result[me] && result[opponent]
        ? `You ${result[me].score.toLocaleString()} · ${nameOf(opponent)} ${result[opponent].score.toLocaleString()}`
        : '';
    },
    after(game) {
      showRematchToast(game);
      const element = document.querySelector('#view .tsc.arcsc');
      if (element) {
        const viewport = window.visualViewport,
          vh = viewport ? viewport.height : innerHeight,
          top = element.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        element.style.minHeight = Math.max(innerWidth > innerHeight ? 200 : 300, Math.floor(vh - top - pb)) + 'px';
      }
      if (ARS && ARS.gid === game.id && ARS.on) arcMount(game);
    },
    async act(action, t, game) {
      if (action === key + '-start') return this.start();
      if (!game) return;
      if (action === key + '-again') {
        await startRematch(game, () => this.start());
        return;
      }
      if ((action === key + '-live' || action === key + '-liveteam') && window.KartLive) {
        if (window.KartTeams) KartTeams.wantLive = action === key + '-liveteam' ? 1 : 0;
        KartLive.go(game, {
          store,
          me,
          other,
          toast,
          render,
          set: v => {
            ARS = v;
          },
        });
        return;
      }
      if (action === key + '-play' || action === key + '-practice') {
        if (game.status !== 'active' && action === key + '-play') return;
        ARS = {
          gid: game.id,
          key,
          on: true,
          counts: action === key + '-play' && !(game.res && game.res[me]),
          seed: action === key + '-play' ? game.seed : Math.floor(Math.random() * 1e9) + 1,
        };
        render();
        return;
      }
      if (action === key + '-quit') {
        if (ARS && ARS.counts && ARS.S && !ARS.S.over) {
          if (!ARS.quitAsk) {
            ARS.quitAsk = 1;
            toast('Tap again to end your run (your score counts)');
            setTimeout(() => {
              if (ARS) ARS.quitAsk = 0;
            }, 2500);
            return;
          }
          ARS.S.over = true;
          arcFinish(game);
          return;
        }
        ARS = null;
        render();
      }
    },
  };
}
function podiumOf(game, opponent) {
  try {
    if (!CH.full || !game.winner) return '';
    const tie = 'tie' === game.winner,
      f = e => {
        const w = !tie && game.winner === e;
        return `<i class="${tie ? 't' : w ? 'w' : 'l'}"><b>${CH.full(e, tie ? 'happy' : w ? 'cheer' : 'pout')}</b><u>${tie || w ? '1' : '2'}</u></i>`;
      };
    return `<div class="wkpod">${f(me)}${f(opponent)}</div>`;
  } catch (error) {
    return '';
  }
}
function resultPanel(game, d, result, opponent, msg) {
  const tie = game.winner === 'tie',
    f = p => `<i class="${tie ? '' : game.winner === p ? 'w' : 'l'}">${ava(p)}</i>`,
    score = result[me] && result[me].score,
    b = result[opponent] && result[opponent].score;
  const has = score != null && b != null,
    df = has ? Math.abs(score - b) : 0;
  return `<div class="arccard ac2 wk6d"><div class="acburst"></div>${podiumOf(game, opponent) || `<div class="wk6p">${f(me)}${f(opponent)}</div>`}<h3>${msg}</h3><p class="acblurb">${esc(d.title)}${df ? ` · by ${df.toLocaleString()}` : ''}</p>`;
}
/* a phone held sideways: board and card games have a layout for it (css/sideways-games.css) */
window.heldSideways = () => innerWidth > innerHeight && innerHeight < 520 && matchMedia('(pointer:coarse)').matches;
/* these only work with the phone standing up, so they ask for it */
const UPRIGHT_GAMES = /^(pool|tower|surgeon|ice|hoops|pong|golf|cup|hockey|tanks)$/;
function askForUpright() {
  const g = route.screen === 'game' ? cur() : null,
    on = !!g && UPRIGHT_GAMES.test(g.type) && heldSideways();
  let element = document.getElementById('wkside2');
  if (on && !element) {
    element = document.createElement('div');
    element.id = 'wkside2';
    element.innerHTML =
      '<svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><g fill="none" stroke="#E0317D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 74a44 44 0 0 1 14-42M20 30l13 1-1 13"/><path d="M102 46a44 44 0 0 1-14 42M100 90l-13-1 1-13"/></g><rect x="40" y="24" width="40" height="72" rx="9" fill="#2A2D3A"/><rect x="45" y="32" width="30" height="54" rx="3" fill="#FF8DC1"/><circle cx="60" cy="91" r="2.4" fill="#fff"/></svg><div><b>Turn your phone upright</b><span>This game is played with the phone standing up.</span></div>';
    document.body.appendChild(element);
  } else if (!on && element) element.remove();
}
addEventListener('resize', () => setTimeout(askForUpright, 60));
setInterval(askForUpright, 700);
function showTurnHint() {
  try {
    const on = !!ARS && !/^(kart|diner)$/.test(ARS.key) && heldSideways();
    let element = document.getElementById('wkside');
    if (on && !element) {
      element = document.createElement('div');
      element.id = 'wkside';
      element.innerHTML =
        '<svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><g fill="none" stroke="#E0317D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 74a44 44 0 0 1 14-42M20 30l13 1-1 13"/><path d="M102 46a44 44 0 0 1-14 42M100 90l-13-1 1-13"/></g><rect x="40" y="24" width="40" height="72" rx="9" fill="#2A2D3A"/><rect x="45" y="32" width="30" height="54" rx="3" fill="#FF8DC1"/><circle cx="60" cy="91" r="2.4" fill="#fff"/></svg><div><b>Turn your phone upright</b><span>This game waits until you do.</span></div>';
      document.body.appendChild(element);
    } else if (!on && element) element.remove();
    return on;
  } catch (_) {
    return false;
  }
}
function arcFresh(run) {
  const state = { W: 100, H: run.H, rnd: arcRng(run.seed), score: 0, t: 0, over: false, fx: [] };
  ARC[run.key].init(state, run.seed);
  state.t0 = performance.now();
  return state;
}
/* this very game is being played and its picture is on the page */
function arcadeGoesOn(game) {
  return !!(
    ARS &&
    ARS.on &&
    ARS.gid === game.id &&
    ARS.S &&
    !ARS.S.over &&
    !ARS.hold &&
    document.getElementById('arccv')?._arc === ARS
  );
}
function arcMount(game) {
  const canvas = document.getElementById('arccv');
  if (!canvas) return;
  const host = canvas.parentElement,
    stage = host.closest('.cpstage'),
    wrap = document.querySelector('.wrap');
  const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  const party = document.documentElement.classList.contains('arcparty'); // the whole phone, whatever the page still does
  if (stage) stage.style.width = stage.style.marginInline = '';
  let width = (party ? innerWidth : host.clientWidth) || 360;
  /* a low window (a laptop, a tablet on its side): the game gets narrower instead of losing its bottom edge */
  const room = vh - host.getBoundingClientRect().top,
    tallest = Math.floor(room / (ARC[ARS.key].shape || 1.4));
  if (stage && !party && ARS.key !== 'kart' && innerHeight >= 500 && tallest < width) {
    width = tallest;
    stage.style.width = width + 'px';
    stage.style.marginInline = 'auto';
  }
  let h = Math.max(Math.round(width * 1.4), Math.round(vh - (party ? 0 : host.getBoundingClientRect().top)));
  const dpr = Math.min(2, devicePixelRatio || 1);
  window.remountArcade = () => {
    attempt(() => {
      if (ARS && document.getElementById('arccv') === canvas) arcMount(game);
    });
  };
  {
    let F = null;
    attempt(() => (F = ARS.key === 'kart' && window.kartFitScreen && kartFitScreen()));
    if (F) {
      width = F.w;
      h = F.h;
    }
  }
  if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
  if (canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
  canvas.style.width = width + 'px';
  canvas.style.height = h + 'px';
  const card = ARC[ARS.key];
  ARS.k = width / 100;
  ARS.dpr = dpr;
  ARS.H = h / ARS.k;
  if (!ARS.S) {
    ARS.S = arcFresh(ARS);
    if (ARS.kept) ArcadeKeep.fill(ARS);
  } else ARS.S.H = ARS.H;
  if (ARS.hold) ArcadeKeep.cover(host);
  const pt = event => {
    if (canvas.turnedBy && window.kartPointer) {
      const q = kartPointer(event, canvas);
      return { x: q[0] * 100, y: q[1] * ARS.H, id: event.pointerId };
    }
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * ARS.H,
      id: event.pointerId,
    };
  };
  if (!canvas._arc) {
    canvas._arc = ARS; // the run this picture belongs to
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault();
      attempt(() => canvas.setPointerCapture(event.pointerId));
      if (ARS && ARS.S && !ARS.S.over && !ARS.hold && ARS.hasPictures && card.down) card.down(ARS.S, pt(event));
    });
    canvas.addEventListener('pointermove', event => {
      if (ARS && ARS.S && !ARS.S.over && card.move && (event.buttons || event.pointerType === 'touch'))
        card.move(ARS.S, pt(event));
    });
    const onRelease = e => {
      if (ARS && ARS.S && !ARS.S.over && card.up) card.up(ARS.S, pt(e));
    };
    canvas.addEventListener('pointerup', onRelease);
    canvas.addEventListener('pointercancel', onRelease);
  }
  if (!ARS.loop) {
    ARS.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!ARS || !document.getElementById('arccv')) {
        if (ARS) ARS.loop = 0;
        const element = document.getElementById('wkside');
        if (element) element.remove();
        return;
      }
      if (showTurnHint()) {
        last = t;
        requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const state = ARS.S;
      ARS.hasPictures ||= picturesReady(ARS.key);
      if (!state.over && !ARS.hold && ARS.hasPictures) {
        state.t += dt;
        try {
          card.step(state, dt);
        } catch (error) {
          console.error('game step', error);
        }
        if (card.leadSignAt) arcLead(state, card.leadSignAt);
      }
      if (state.over && !state.finQ) {
        state.finQ = 1;
        const game = cur();
        if (game) setTimeout(() => arcFinish(game), card.endMs || 900);
      }
      const ctx = (document.getElementById('arccv') || canvas).getContext('2d');
      ctx.setTransform(ARS.k * ARS.dpr, 0, 0, ARS.k * ARS.dpr, 0, 0);
      try {
        card.draw(ctx, state, t);
      } catch (error) {
        for (let i = 0; i < 20; i++) ctx.restore();
        ctx.setTransform(ARS.k * ARS.dpr, 0, 0, ARS.k * ARS.dpr, 0, 0);
        ctx.globalAlpha = 1;
        ctx.setLineDash([]);
        console.error('game draw', error);
      }
      if (window.arcadeGlow) arcadeGlow(ctx.canvas, t);
      for (const f of state.fx) {
        const e = (t - f.t) / (f.big ? 1250 : 800);
        if (e > 1) continue;
        ctx.globalAlpha = Math.min(1, 2 - e * 2); // solid for the first half, so it can be read
        ctx.font = golfFont(f.big ? 6 : 3.6, 900);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 1.3;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(20,16,40,.85)';
        ctx.strokeText(f.txt, f.x, f.y - e * 8); // readable pops
        ctx.fillStyle = f.col || '#fff';
        ctx.fillText(f.txt, f.x, f.y - e * 8);
        ctx.globalAlpha = 1;
      }
      state.fx = state.fx.filter(f => t - f.t < 1250);
      arcSignDraw(ctx, state, t);
      const hud = document.getElementById('archud');
      if (hud) {
        {
          const game = games.find(game => game.id === ARS.gid),
            opponent = other(me),
            result = (game && game.res) || {},
            ro = result[opponent],
            ho = card.hud ? card.hud(state) : '',
            // long numbers are drawn smaller, five digits only when both players have them
            long = (score, beside) => score > 99999 || (score > 9999 && beside && beside.score > 9999),
            cl = p => `var(--${p}c,${p === 'p1' ? '#FF2D87' : '#7C5CE0'})`;
          const h =
            `<div class="score-panel-card on" style="--c:${cl(me)}"><div class="score-panel-face">${ava(me)}</div><div class="score-panel-text"><b>You</b><small>${esc((ho || (ARS.counts ? 'Playing' : 'Practice')).replace(/(\d) of (\d)/, '$1/$2'))}</small></div><div class="score-panel-score${long(state.score, ro) ? ' sx' : ''}">${state.score.toLocaleString()}</div></div>` +
            (game && opponent && ARS.counts
              ? `<div class="score-panel-card r" style="--c:${cl(opponent)}"><div class="score-panel-face">${ava(opponent)}</div><div class="score-panel-text"><b>${esc(String(nameOf(opponent)).replace(/^Bot\s+(?=\S)/, ''))}</b><small>${ro ? (state.score > ro.score ? 'Passed!' : 'Beat ' + ro.score.toLocaleString()) : /^Bot\s/.test(nameOf(opponent)) ? 'Bot' : 'Not yet'}</small></div><div class="score-panel-score${ro && long(ro.score, state) ? ' sx' : ''}">${ro ? ro.score.toLocaleString() : '–'}</div></div>`
              : '');
          if (hud.drawnHtml !== h) {
            hud.drawnHtml = h;
            hud.innerHTML = h;
            hud.classList.add('score-panel-phone');
          }
        }
      } // shared score panel
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
function arcPop(state, txt, x, y, col, big) {
  if (/^#FFD(60A|25E|21F)$/i.test(col || '')) col = '#FFC1DA';
  txt = String(txt).replace(/[A-Z]{2}[A-Z' ]*/, w => w[0] + w.slice(1).toLowerCase());
  state.fx.push({ txt, x, y, col, big, t: performance.now() });
}
/*
 * One big sign for the big moments of an arcade game ("Captain down!"). There is only ever one, so
 * words never pile up; a smaller moment (low rank) cannot push away a bigger one that just came.
 */
function arcSign(state, word, note = '', { rank = 1, ms = 1300, y = 0.32 } = {}) {
  const now = performance.now(),
    old = state.sign;
  if (old && old.rank > rank && now - old.t < old.ms * 0.7) return;
  state.sign = { word, note, rank, ms, y, t: now };
}
function arcSignDraw(ctx, state, t) {
  const sign = state.sign,
    age = sign ? (t - sign.t) / 1000 : 0,
    left = sign ? sign.ms / 1000 - age : 0;
  if (!sign || left <= 0) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
    grow = still ? 1 : age < 0.14 ? 0.5 + Math.max(0, age) * 4.6 : 1 + 0.14 * Math.exp(-(age - 0.14) * 11),
    size = Math.min(13, 118 / Math.max(6, sign.word.length));
  const outlined = (txt, y, px, col) => {
    ctx.font = golfFont(px, 800);
    ctx.lineWidth = px * 0.34;
    ctx.strokeStyle = '#fff';
    ctx.strokeText(txt, 0, y);
    ctx.fillStyle = col;
    ctx.fillText(txt, 0, y);
  };
  ctx.save();
  ctx.globalAlpha = Math.min(1, left / 0.25);
  ctx.translate(50, state.H * sign.y);
  ctx.scale(grow, grow);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(42,32,53,.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  outlined(sign.word, 0, size, window.LaviColors ? LaviColors.color('#E0317D') : '#E0317D');
  if (sign.note) outlined(sign.note, size * 0.5 + 4.6, 5.2, '#2A2D3A');
  ctx.restore();
}
/* the score to beat: { name, score }, or null when the other player has not played yet */
function arcRival() {
  const game = ARS && games.find(game => game.id === ARS.gid),
    seat = other(me),
    res = game && game.res && game.res[seat];
  if (!res || !ARS.counts) return null;
  return {
    score: res.score,
    name: String(nameOf(seat) || 'Them')
      .replace(/^Bot\s+/, '')
      .slice(0, 12),
  };
}
/* once in a run, the moment you pass the other player's score; `leadSignAt` of a game says how far down it shows */
function arcLead(state, y) {
  const rival = state.passed ? null : arcRival();
  if (!rival || !rival.score || state.score <= rival.score) return;
  state.passed = 1;
  arcSign(state, 'In the lead!', `${rival.name} got ${rival.score.toLocaleString()}`, { rank: 3, ms: 1500, y });
  playEffect('chime', { vol: 0.6, pitch: 1.1 });
}
/* a run beside the score match (Kart Dash's tracks and cups, a race on two phones) is a game of its own in the history */
function payFreeRun(type, record, words) {
  const id = newId(),
    until = Date.now() + 8000;
  saveOnePhoneGame(id, type, record, Date.now());
  const look = setInterval(() => {
    const news = window.PlayerStats?.newsOf('t3-' + id);
    if (!news && Date.now() < until) return;
    clearInterval(look);
    if (news && !ARS) toast(`${words} · +${news.coins} coins`);
  }, 200);
}
async function arcFinish(game) {
  if (!ARS || ARS.done) return;
  if (ARS.gid === 'arcparty') {
    ARS.done = 1;
    return;
  }
  // the TV keeps the score
  if (ARS.rsm && window.rsDone) {
    const m = ARS.rsm,
      S0 = ARS.S;
    ARS.done = 1;
    ARS = null;
    await rsDone(game, m, S0);
    render();
    return;
  }
  if (ARS.qbm && window.qbDone) {
    const m = ARS.qbm,
      S0 = ARS.S;
    ARS.done = 1;
    ARS = null;
    await qbDone(game, m, S0);
    render();
    return;
  }
  if (ARS.dn && window.dnDone) {
    const dn = ARS.dn,
      S0 = ARS.S;
    ARS.done = 1;
    ARS = null;
    dnDone(game, dn, S0);
    render();
    return;
  }
  ARS.done = 1;
  const state = ARS.S,
    shownScore = Math.round(state.score),
    counts = ARS.counts;
  ARS = null;
  if (!counts) {
    const { freeWords, freeRecord } = ARC[game.type] || {},
      words = freeWords?.(state) || `Practice score: ${shownScore.toLocaleString()}`,
      record = freeRecord?.(state);
    toast(words);
    if (record) payFreeRun(game.type, record, words);
    render();
    return;
  }
  const gg = games.find(x => x.id === game.id) || game,
    r = { ...(gg.res || {}), [me]: { score: shownScore, at: now() } },
    opponent = other(me),
    patch = { res: { [me]: { score: shownScore, at: now() } } };
  if (r[opponent]) {
    patch.status = 'done';
    patch.winner = shownScore > r[opponent].score ? me : shownScore < r[opponent].score ? opponent : 'tie';
  } else patch.turn = opponent;
  const rival = botEngine.on(game) && ARC[game.type].rival?.(state);
  if (rival != null && rival !== false) patch.rival = rival; // how the computer player did in the same race
  playSound(r[opponent] ? (patch.winner === me ? 'win' : 'lose') : 'ding');
  await store.update(game.id, patch);
  render();
}

/* Bubble Shooter (arcade) */
const BUB = { C: 9, COLS: ['#FF3B5C', '#FFC400', '#2BB673', '#1F8BFF', '#9B5CFF'], SPD: 190, SHOTS: 45 };
function bubbleRadius() {
  return 100 / (BUB.C * 2); // a full row reaches from side to side
}
function bubblePosition(state, r, c) {
  const R = bubbleRadius(),
    odd = (r + state.shift) % 2;
  return [R + c * 2 * R + (odd ? R : 0) + (odd ? 0 : 0), state.top + R + r * R * 1.74];
}
function bubCols(state, r) {
  return (r + state.shift) % 2 ? BUB.C - 1 : BUB.C;
}
function bubNeighbors(state, r, c) {
  const odd = (r + state.shift) % 2,
    d = odd
      ? [
          [0, -1],
          [0, 1],
          [-1, 0],
          [-1, 1],
          [1, 0],
          [1, 1],
        ]
      : [
          [0, -1],
          [0, 1],
          [-1, -1],
          [-1, 0],
          [1, -1],
          [1, 0],
        ];
  return d
    .map(([dr, dc]) => [r + dr, c + dc])
    .filter(([a, b]) => a >= 0 && b >= 0 && a < state.g.length && b < bubCols(state, a));
}
function bubColors(state) {
  const s = new Set();
  state.g.forEach(row =>
    row.forEach(v => {
      if (v != null) s.add(v);
    }),
  );
  return [...s];
}
function bubNext(state) {
  const cs = bubColors(state);
  return cs.length ? cs[Math.floor(state.rnd() * cs.length)] : 0;
}
