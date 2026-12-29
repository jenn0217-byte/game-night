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
function arcDefine(key, d) {
  ARC[key] = d;
  G[key] = {
    title: d.title,
    blurb: d.blurb,
    async start() {
      await create(base(key, { seed: Math.floor(Math.random() * 2147483646) + 1, res: {}, turn: me }));
    },
    myMove: g => g.status === 'active' && !(g.res && g.res[me]),
    sub: g => {
      const r = g.res || {},
        o = other(me);
      return r[me] && r[o]
        ? `${r[me].score} to ${r[o].score}`
        : r[o]
          ? `${nameOf(o)} scored ${r[o].score}. Your go!`
          : r[me]
            ? `You scored ${r[me].score}. Waiting for ${nameOf(o)}`
            : key === 'kart'
              ? 'Same track for both. The best race wins'
              : 'Same level for both. Higher score wins';
    },
    view(g) {
      const r = g.res || {},
        o = other(me),
        playing = ARS && ARS.gid === g.id && ARS.on;
      if (playing)
        return `<div class="cpstage arcstage${ArcadeKeep.ownMenu(ARS) ? '' : ' one-way-out'}"><div class="cvwrap arcwrap" id="archost"><canvas id="arccv"></canvas></div><button class="cpmenu" data-act="${key}-quit" aria-label="Stop"><i></i></button><div class="archud" id="archud"></div></div>`;
      const best = p => (r[p] ? `<b>${r[p].score.toLocaleString()}</b>` : '<i>not yet</i>');
      let msg;
      if (g.status === 'done')
        msg = g.winner === 'tie' ? 'It’s a tie!' : g.winner === me ? 'You won!' : `${esc(nameOf(g.winner))} won!`;
      else if (r[me]) msg = `Waiting for ${esc(nameOf(o))} to play`;
      else if (r[o]) msg = `${esc(nameOf(o))} scored ${r[o].score.toLocaleString()}. Beat it!`;
      else
        msg =
          key === 'kart'
            ? 'Same track for both of you. The best race wins.'
            : 'You both get the same level. Higher score wins.';
      return `${head(d.title)}<div class="tsc arcsc${g.status === 'active' && r[me] ? ' waiting' : ''}" style="--ac1:${d.c1};--ac2:${d.c2}"><div class="thud">${tttAv(me, 'You', '', !r[me] && g.status === 'active', '')}<div class="tmid"><span class="tcap${!r[me] && g.status === 'active' ? ' go' : ''}">${g.status === 'done' ? 'Final' : r[me] ? 'Done' : 'Your go'}</span><small class="tnote">${msg}</small></div>${tttAv(o, nm(o), '', !r[o] && g.status === 'active', '')}</div>
        ${key === 'diner' ? `<div class="arccard">${window.arcadeBest ? arcadeBest(key, d.title) : `<div class="arcico">${ICON[key] || ''}</div><h3>${esc(d.title)}</h3>`}<p>${esc(d.how)}</p>` : g.status === 'done' ? resultPanel(g, d, r, o, msg) : `<div class="arccard ac2"><div class="acburst"></div>${window.arcadeBest ? arcadeBest(key, d.title) : `<div class="arcico">${ICON[key] || ''}</div><h3>${esc(d.title)}</h3>`}<p class="acblurb">${esc(d.blurb || '')}</p>${(window.arcadeHowTo && arcadeHowTo(key)) || `<p class="achow">${esc(d.how)}</p>`}`}
        <div class="arcsc2"><div class="${g.winner === me ? 'w' : ''}">${window.arcadeFirst && g.status !== 'done' ? arcadeFirst(me) : ''}<span>You</span>${best(me)}</div><div class="${g.winner === o ? 'w' : ''}">${window.arcadeFirst && g.status !== 'done' ? arcadeFirst(o) : ''}<span>${esc(nameOf(o))}</span>${best(o)}</div></div>
        ${g.status === 'active' && !r[me] ? `<button class="btn arcplay" data-act="${key}-play">▶ Play</button>` : g.status === 'done' ? `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="${key}-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>` : ''}
        ${key === 'kart' && g.status === 'active' && !r[me] ? KartSetup.button : ''}${key === 'kart' && window.KartLive ? KartLive.btn(g) : ''}</div></div>`;
    },
    /* the card at the end says both scores */
    resLine: g => {
      const r = g.res || {},
        o = other(me);
      return r[me] && r[o] ? `You ${r[me].score.toLocaleString()} · ${nameOf(o)} ${r[o].score.toLocaleString()}` : '';
    },
    after(g) {
      wgRmToast(g);
      const sc = document.querySelector('#view .tsc.arcsc');
      if (sc) {
        const vv = window.visualViewport,
          vh = vv ? vv.height : innerHeight,
          top = sc.getBoundingClientRect().top,
          pb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;
        sc.style.minHeight = Math.max(innerWidth > innerHeight ? 200 : 300, Math.floor(vh - top - pb)) + 'px';
      }
      if (ARS && ARS.gid === g.id && ARS.on) arcMount(g);
    },
    async act(a, t, g) {
      if (a === key + '-start') return this.start();
      if (!g) return;
      if (a === key + '-again') {
        await wgRematch(g, () => this.start());
        return;
      }
      if ((a === key + '-live' || a === key + '-liveteam') && window.KartLive) {
        if (window.KartTeams) KartTeams.wantLive = a === key + '-liveteam' ? 1 : 0;
        KartLive.go(g, {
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
      if (a === key + '-play' || a === key + '-practice') {
        if (g.status !== 'active' && a === key + '-play') return;
        ARS = {
          gid: g.id,
          key,
          on: true,
          counts: a === key + '-play' && !(g.res && g.res[me]),
          seed: a === key + '-play' ? g.seed : Math.floor(Math.random() * 1e9) + 1,
        };
        render();
        return;
      }
      if (a === key + '-quit') {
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
          arcFinish(g);
          return;
        }
        ARS = null;
        render();
      }
    },
  };
}
function podiumOf(t, o) {
  try {
    if (!CH.full || !t.winner) return '';
    const tie = 'tie' === t.winner,
      f = e => {
        const w = !tie && t.winner === e;
        return `<i class="${tie ? 't' : w ? 'w' : 'l'}"><b>${CH.full(e, tie ? 'happy' : w ? 'cheer' : 'pout')}</b><u>${tie || w ? '1' : '2'}</u></i>`;
      };
    return `<div class="wkpod">${f(me)}${f(o)}</div>`;
  } catch (e) {
    return '';
  }
}
function resultPanel(g, d, r, o, msg) {
  const tie = g.winner === 'tie',
    f = p => `<i class="${tie ? '' : g.winner === p ? 'w' : 'l'}">${ava(p)}</i>`,
    a = r[me] && r[me].score,
    b = r[o] && r[o].score;
  const has = a != null && b != null,
    df = has ? Math.abs(a - b) : 0;
  return `<div class="arccard ac2 wk6d"><div class="acburst"></div>${podiumOf(g, o) || `<div class="wk6p">${f(me)}${f(o)}</div>`}<h3>${msg}</h3><p class="acblurb">${esc(d.title)}${df ? ` · by ${df.toLocaleString()}` : ''}</p>`;
}
/* a phone held sideways: board and card games have a layout for it (css/sideways-games.css) */
window.heldSideways = () => innerWidth > innerHeight && innerHeight < 520 && matchMedia('(pointer:coarse)').matches;
/* these only work with the phone standing up, so they ask for it */
const UPRIGHT_GAMES = /^(pool|tower|surgeon|ice|hoops|pong|golf|cup|hockey|tanks)$/;
function askForUpright() {
  const g = route.screen === 'game' ? cur() : null,
    on = !!g && UPRIGHT_GAMES.test(g.type) && heldSideways();
  let e = document.getElementById('wkside2');
  if (on && !e) {
    e = document.createElement('div');
    e.id = 'wkside2';
    e.innerHTML =
      '<svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><g fill="none" stroke="#E0317D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 74a44 44 0 0 1 14-42M20 30l13 1-1 13"/><path d="M102 46a44 44 0 0 1-14 42M100 90l-13-1 1-13"/></g><rect x="40" y="24" width="40" height="72" rx="9" fill="#2A2D3A"/><rect x="45" y="32" width="30" height="54" rx="3" fill="#FF8DC1"/><circle cx="60" cy="91" r="2.4" fill="#fff"/></svg><div><b>Turn your phone upright</b><span>This game is played with the phone standing up.</span></div>';
    document.body.appendChild(e);
  } else if (!on && e) e.remove();
}
addEventListener('resize', () => setTimeout(askForUpright, 60));
setInterval(askForUpright, 700);
function showTurnHint() {
  try {
    const on = !!ARS && !/^(kart|diner)$/.test(ARS.key) && heldSideways();
    let e = document.getElementById('wkside');
    if (on && !e) {
      e = document.createElement('div');
      e.id = 'wkside';
      e.innerHTML =
        '<svg viewBox="0 0 120 120" width="104" height="104" aria-hidden="true"><g fill="none" stroke="#E0317D" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 74a44 44 0 0 1 14-42M20 30l13 1-1 13"/><path d="M102 46a44 44 0 0 1-14 42M100 90l-13-1 1-13"/></g><rect x="40" y="24" width="40" height="72" rx="9" fill="#2A2D3A"/><rect x="45" y="32" width="30" height="54" rx="3" fill="#FF8DC1"/><circle cx="60" cy="91" r="2.4" fill="#fff"/></svg><div><b>Turn your phone upright</b><span>This game waits until you do.</span></div>';
      document.body.appendChild(e);
    } else if (!on && e) e.remove();
    return on;
  } catch (_) {
    return false;
  }
}
function arcFresh(run) {
  const S = { W: 100, H: run.H, rnd: arcRng(run.seed), score: 0, t: 0, over: false, fx: [] };
  ARC[run.key].init(S, run.seed);
  S.t0 = performance.now();
  return S;
}
function arcMount(g) {
  const cv = document.getElementById('arccv');
  if (!cv) return;
  const host = cv.parentElement,
    stage = host.closest('.cpstage'),
    wrap = document.querySelector('.wrap');
  const vh = Math.min(innerHeight, window.visualViewport ? visualViewport.height : 1e9);
  if (stage && wrap) {
    const pad =
      (parseFloat(getComputedStyle(wrap).paddingBottom) || 0) +
      (parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0);
    stage.style.marginBottom = -pad + 'px';
  }
  let w = host.clientWidth || 360,
    h = Math.max(Math.round(w * 1.4), Math.round(vh - host.getBoundingClientRect().top));
  const dpr = Math.min(2, devicePixelRatio || 1);
  window.remountArcade = () => {
    attempt(() => {
      if (ARS && document.getElementById('arccv') === cv) arcMount(g);
    });
  };
  {
    let F = null;
    attempt(() => (F = ARS.key === 'kart' && window.kartFitScreen && kartFitScreen()));
    if (F) {
      w = F.w;
      h = F.h;
    }
  }
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = w + 'px';
  cv.style.height = h + 'px';
  const d = ARC[ARS.key];
  ARS.k = w / 100;
  ARS.dpr = dpr;
  ARS.H = h / ARS.k;
  if (!ARS.S) {
    ARS.S = arcFresh(ARS);
    if (ARS.kept) ArcadeKeep.fill(ARS);
  } else ARS.S.H = ARS.H;
  if (ARS.hold) ArcadeKeep.cover(host);
  const pt = e => {
    if (cv.turnedBy && window.kartPointer) {
      const q = kartPointer(e, cv);
      return { x: q[0] * 100, y: q[1] * ARS.H };
    }
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * ARS.H };
  };
  if (!cv._arc) {
    cv._arc = 1;
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      attempt(() => cv.setPointerCapture(e.pointerId));
      if (ARS && ARS.S && !ARS.S.over && !ARS.hold && ARS.hasPictures && d.down) d.down(ARS.S, pt(e));
    });
    cv.addEventListener('pointermove', e => {
      if (ARS && ARS.S && !ARS.S.over && d.move && (e.buttons || e.pointerType === 'touch')) d.move(ARS.S, pt(e));
    });
    const up = e => {
      if (ARS && ARS.S && !ARS.S.over && d.up) d.up(ARS.S, pt(e));
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
  }
  if (!ARS.loop) {
    ARS.loop = 1;
    let last = performance.now();
    const tick = t => {
      if (!ARS || !document.getElementById('arccv')) {
        if (ARS) ARS.loop = 0;
        const e = document.getElementById('wkside');
        if (e) e.remove();
        return;
      }
      if (showTurnHint()) {
        last = t;
        requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;
      const S = ARS.S;
      ARS.hasPictures ||= picturesReady(ARS.key);
      if (!S.over && !ARS.hold && ARS.hasPictures) {
        S.t += dt;
        try {
          d.step(S, dt);
        } catch (e) {
          console.error('game step', e);
        }
      }
      if (S.over && !S.finQ) {
        S.finQ = 1;
        const gg = cur();
        if (gg) setTimeout(() => arcFinish(gg), d.endMs || 900);
      }
      const c = (document.getElementById('arccv') || cv).getContext('2d');
      c.setTransform(ARS.k * ARS.dpr, 0, 0, ARS.k * ARS.dpr, 0, 0);
      try {
        d.draw(c, S, t);
      } catch (e) {
        for (let i = 0; i < 20; i++) c.restore();
        c.setTransform(ARS.k * ARS.dpr, 0, 0, ARS.k * ARS.dpr, 0, 0);
        c.globalAlpha = 1;
        c.setLineDash([]);
        console.error('game draw', e);
      }
      if (window.arcadeGlow) arcadeGlow(c.canvas, t);
      for (const f of S.fx) {
        const e = (t - f.t) / (f.big ? 1250 : 800);
        if (e > 1) continue;
        c.globalAlpha = Math.min(1, 2 - e * 2); // solid for the first half, so it can be read
        c.font = mgFont(f.big ? 6 : 3.6, 900);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 1.3;
        c.lineJoin = 'round';
        c.strokeStyle = 'rgba(20,16,40,.85)';
        c.strokeText(f.txt, f.x, f.y - e * 8); // readable pops
        c.fillStyle = f.col || '#fff';
        c.fillText(f.txt, f.x, f.y - e * 8);
        c.globalAlpha = 1;
      }
      S.fx = S.fx.filter(f => t - f.t < 1250);
      arcSignDraw(c, S, t);
      const hud = document.getElementById('archud');
      if (hud) {
        {
          const g0 = games.find(x => x.id === ARS.gid),
            o = other(me),
            rr = (g0 && g0.res) || {},
            ro = rr[o],
            ho = d.hud ? d.hud(S) : '',
            cl = p => `var(--${p}c,${p === 'p1' ? '#FF2D87' : '#7C5CE0'})`;
          const h =
            `<div class="score-panel-card on" style="--c:${cl(me)}"><div class="score-panel-face">${ava(me)}</div><div class="score-panel-text"><b>You</b><small>${esc((ho || (ARS.counts ? 'Playing' : 'Practice')).replace(/(\d) of (\d)/, '$1/$2'))}</small></div><div class="score-panel-score${S.score > 99999 ? ' sx' : ''}">${S.score.toLocaleString()}</div></div>` +
            (g0 && o && ARS.counts
              ? `<div class="score-panel-card r" style="--c:${cl(o)}"><div class="score-panel-face">${ava(o)}</div><div class="score-panel-text"><b>${esc(String(nameOf(o)).replace(/^Bot\s+(?=\S)/, ''))}</b><small>${ro ? 'Beat ' + ro.score.toLocaleString() : /^Bot\s/.test(nameOf(o)) ? 'Bot' : 'Not yet'}</small></div><div class="score-panel-score${ro && ro.score > 99999 ? ' sx' : ''}">${ro ? ro.score.toLocaleString() : '–'}</div></div>`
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
function arcPop(S, txt, x, y, col, big) {
  if (/^#FFD(60A|25E|21F)$/i.test(col || '')) col = '#FFC1DA';
  txt = String(txt).replace(/[A-Z]{2}[A-Z' ]*/, w => w[0] + w.slice(1).toLowerCase());
  S.fx.push({ txt, x, y, col, big, t: performance.now() });
}
/*
 * One big sign for the big moments of an arcade game ("Captain down!"). There is only ever one, so
 * words never pile up; a smaller moment (low rank) cannot push away a bigger one that just came.
 */
function arcSign(S, word, note = '', { rank = 1, ms = 1300, y = 0.32 } = {}) {
  const now = performance.now(),
    old = S.sign;
  if (old && old.rank > rank && now - old.t < old.ms * 0.7) return;
  S.sign = { word, note, rank, ms, y, t: now };
}
function arcSignDraw(c, S, t) {
  const sign = S.sign,
    age = sign ? (t - sign.t) / 1000 : 0,
    left = sign ? sign.ms / 1000 - age : 0;
  if (!sign || left <= 0) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches,
    grow = still ? 1 : age < 0.14 ? 0.5 + Math.max(0, age) * 4.6 : 1 + 0.14 * Math.exp(-(age - 0.14) * 11),
    size = Math.min(13, 118 / Math.max(6, sign.word.length));
  const outlined = (txt, y, px, col) => {
    c.font = mgFont(px, 800);
    c.lineWidth = px * 0.34;
    c.strokeStyle = '#fff';
    c.strokeText(txt, 0, y);
    c.fillStyle = col;
    c.fillText(txt, 0, y);
  };
  c.save();
  c.globalAlpha = Math.min(1, left / 0.25);
  c.translate(50, S.H * sign.y);
  c.scale(grow, grow);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.shadowColor = 'rgba(42,32,53,.35)';
  c.shadowBlur = 6;
  c.shadowOffsetY = 3;
  outlined(sign.word, 0, size, window.LaviColors ? LaviColors.color('#E0317D') : '#E0317D');
  if (sign.note) outlined(sign.note, size * 0.5 + 4.6, 5.2, '#2A2D3A');
  c.restore();
}
/* the score to beat: { name, score }, or null when the other player has not played yet */
function arcRival() {
  const g = ARS && games.find(x => x.id === ARS.gid),
    seat = other(me),
    res = g && g.res && g.res[seat];
  if (!res || !ARS.counts) return null;
  return {
    score: res.score,
    name: String(nameOf(seat) || 'Them')
      .replace(/^Bot\s+/, '')
      .slice(0, 12),
  };
}
async function arcFinish(g) {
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
    await rsDone(g, m, S0);
    render();
    return;
  }
  if (ARS.qbm && window.qbDone) {
    const m = ARS.qbm,
      S0 = ARS.S;
    ARS.done = 1;
    ARS = null;
    await qbDone(g, m, S0);
    render();
    return;
  }
  if (ARS.dn && window.dnDone) {
    const dn = ARS.dn,
      S0 = ARS.S;
    ARS.done = 1;
    ARS = null;
    dnDone(g, dn, S0);
    render();
    return;
  }
  ARS.done = 1;
  const S = ARS.S,
    sc = Math.round(S.score),
    counts = ARS.counts;
  ARS = null;
  if (!counts) {
    toast(`Practice score: ${sc.toLocaleString()}`);
    render();
    return;
  }
  const gg = games.find(x => x.id === g.id) || g,
    r = { ...(gg.res || {}), [me]: { score: sc, at: now() } },
    o = other(me),
    patch = { res: { [me]: { score: sc, at: now() } } };
  if (r[o]) {
    patch.status = 'done';
    patch.winner = sc > r[o].score ? me : sc < r[o].score ? o : 'tie';
  } else patch.turn = o;
  const rival = VB.on(g) && ARC[g.type].rival?.(S);
  if (rival != null && rival !== false) patch.rival = rival; // how the computer player did in the same race
  playSound(r[o] ? (patch.winner === me ? 'win' : 'lose') : 'ding');
  await store.update(g.id, patch);
  render();
}

/* Bubble Shooter (arcade) */
const BUB = { C: 9, COLS: ['#FF3B5C', '#FFC400', '#2BB673', '#1F8BFF', '#9B5CFF'], SPD: 190, SHOTS: 45 };
function bubR() {
  return 100 / (BUB.C * 2); // a full row reaches from side to side
}
function bubXY(S, r, c) {
  const R = bubR(),
    odd = (r + S.shift) % 2;
  return [R + c * 2 * R + (odd ? R : 0) + (odd ? 0 : 0), S.top + R + r * R * 1.74];
}
function bubCols(S, r) {
  return (r + S.shift) % 2 ? BUB.C - 1 : BUB.C;
}
function bubNeighbors(S, r, c) {
  const odd = (r + S.shift) % 2,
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
    .filter(([a, b]) => a >= 0 && b >= 0 && a < S.g.length && b < bubCols(S, a));
}
function bubColors(S) {
  const s = new Set();
  S.g.forEach(row =>
    row.forEach(v => {
      if (v != null) s.add(v);
    }),
  );
  return [...s];
}
function bubNext(S) {
  const cs = bubColors(S);
  return cs.length ? cs[Math.floor(S.rnd() * cs.length)] : 0;
}
