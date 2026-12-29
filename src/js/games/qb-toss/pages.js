/* QB Toss: the season page and the pages around a game */
function seasonHTML(game) {
  const season = seasonStore.get();
  if (!season)
    return `<div class="qbs"><h3>New season</h3><p style="margin:0 auto;text-align:center">Name your team and pick your colors. 14 games against computer teams, then the playoffs and the Retro Bowl. You play offense and defense. Saved on this phone.</p>
    <input class="qbin" id="qbteam" value="Tampa Bay" maxlength="16"><div class="qbsw">${PAL.map((p, i) => `<button class="${qbUi.col === i ? 'on' : ''}" style="background:${p.J}" data-act="qb-col" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>
    <button class="btn arcplay" data-act="qb-new">Start season</button><button class="link" data-act="qb-back">Back</button></div>`;
  const tab = qbUi.tab,
    wins = season.rec[0],
    ng = nextGame(season),
    tabs = [
      ['home', 'Home'],
      ['table', 'Table'],
      ['sched', 'Schedule'],
      ['ach', 'Awards'],
    ];
  let h = `<div class="qbs"><h3 style="margin:0">${esc(season.team.name)}</h3><div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">Year ${season.yr} · ${wins.w}-${wins.l}${wins.t ? '-' + wins.t : ''}</div>
    <div class="qbtabs">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="qb-tab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if (tab === 'home') {
    if (season.last)
      h += `<div class="qbbox"><small>Last game</small><span>${esc(season.last.txt)}</span>${(season.last.ach || []).map(id => `<span>🏅 ${esc(ACHIEVEMENT_BY_ID[id][1])}</span>`).join('')}</div>`;
    h += `<div class="qbbox">${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${weatherChoice.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}</div>`;
    h += `<div class="qbbox"><small>Uniform</small>${swatch(season.team.pal, 'qb-suni')}</div>`;
    if (ng) {
      const team = teamOf(season, ng.op);
      h += `<div class="qbbox"><small>${ng.label}${season.po ? '' : ' of 14'}</small><b>vs ${esc(team.name)}</b><span>Offense ${STAR(team.off)} · Defense ${STAR(team.def)}</span><button class="btn arcplay" data-act="qb-sgo">▶ Play game</button></div>`;
    } else {
      const team = teamOf(season, season.champ);
      h += `<div class="qbbox"><small>Season over</small><b>${season.champ === 0 ? '🏆 You won the Retro Bowl!' : esc(team.name) + ' won the Retro Bowl'}</b><span>Your record: ${wins.w}-${wins.l}${wins.t ? '-' + wins.t : ''}${season.po && !season.po.seeds[0].includes(0) ? ' · missed the playoffs' : ''}</span><button class="btn" data-act="qb-nextyr">Start year ${season.yr + 1}</button></div>`;
    }
    attempt(() => {
      const opponent = other(me),
        k = game && game.qbs && game.qbs[opponent];
      if (k)
        h += `<div class="qbbox"><small>${esc(nameOf(opponent))}'s season</small><span>${esc(k.team)} · Year ${k.yr} · ${esc(k.rec)}${k.note ? ' · ' + esc(k.note) : ''}</span></div>`;
    });
  }
  if (tab === 'table') {
    [0, 1].forEach(cf => {
      h += `<table class="qbt"><tr><th>${cf ? 'West' : 'East'}</th><th>W</th><th>L</th><th>T</th><th>PF</th><th>PA</th></tr>${table(
        season,
        cf,
      )
        .map(
          (x, i) =>
            `<tr class="${x.t.id === 0 ? 'me' : ''}"><td>${i + 1}. ${esc(x.t.name)}</td><td>${x.r.w}</td><td>${x.r.l}</td><td>${x.r.t}</td><td>${x.r.pf}</td><td>${x.r.pa}</td></tr>`,
        )
        .join('')}</table>`;
    });
    h += '<small style="color:#6B7189">Top 4 in each conference make the playoffs.</small>';
  }
  if (tab === 'sched') {
    h +=
      '<table class="qbt">' +
      season.sched
        .map((wk, k) => {
          const p = wk.find(x => x.includes(0)),
            op = p[0] === 0 ? p[1] : p[0],
            r = season.res[k] && season.res[k].find(x => x[0] === 0 || x[1] === 0);
          let s = '';
          if (r) {
            const m = r[0] === 0 ? r[2] : r[3],
              o = r[0] === 0 ? r[3] : r[2];
            s = `${m > o ? 'W' : m < o ? 'L' : 'T'} ${m}-${o}`;
          }
          return `<tr class="${k === season.wk && !season.po ? 'me' : ''}"><td>Week ${k + 1} vs ${esc(teamOf(season, op).name)}</td><td>${s}</td></tr>`;
        })
        .join('') +
      '</table>';
    if (season.po) {
      (season.po.hist || [])
        .concat(season.po.res.filter(Boolean).length ? [season.po.res.filter(Boolean)] : [])
        .forEach((rd, i) => {
          h +=
            `<b style="font:900 .85rem var(--display)">${PO_NAMES[i]}</b>` +
            rd
              .map(
                r =>
                  `<span style="font:700 .75rem var(--body)">${esc(teamOf(season, r[0]).name)} ${r[2]} - ${r[3]} ${esc(teamOf(season, r[1]).name)}</span>`,
              )
              .join('');
        });
    }
  }
  if (tab === 'ros') {
    h +=
      `<small style="color:#6B7189">Spend coaching credits to add a star. Stars make players faster, surer and stronger.</small>` +
      POS.map(([k, lab]) => {
        const p = season.ros[k],
          cost = p.s + 1;
        return `<div class="qbrow"><span style="width:84px">${lab}</span><b style="flex:1">${esc(p.n)}</b><span class="s">${STAR(p.s)}</span><button data-act="qb-up" data-p="${k}" ${p.s >= 5 || season.cc < cost ? 'disabled' : ''}>${p.s >= 5 ? 'MAX' : `+★ ${cost}`}</button></div>`;
      }).join('');
  }
  if (tab === 'ach') {
    const A = ACHS.get();
    h += ACH.map(
      a => `<div class="qbrow"><span>${A[a[0]] ? '🏅' : '⬜'}</span><span style="flex:1">${esc(a[1])}</span></div>`,
    ).join('');
  }
  return h + `<button class="link" data-act="qb-back">Back</button></div>`;
}
const rs = r => `${r.w}-${r.l}${r.t ? '-' + r.t : ''}`;
const newQbScore = () => ({ v: 3, n: 0, sc: { [me]: 0, [other(me)]: 0 }, log: [], toss: null, next: { kick: 1 } });
function headToHeadHtml(game) {
  const opponent = other(me),
    q = game.qbm,
    score = q.sc || {},
    myT = game.status === 'active' && game.turn === me;
  const qt = q.n < 8 ? `${['1st', '2nd', '3rd', '4th'][Math.floor(q.n / 2)]} quarter` : 'Overtime';
  let h = `<div class="qbs"><h3>QB Toss · head to head</h3><div class="arcsc2" style="margin:0 auto"><div class="${game.winner === me ? 'w' : ''}"><span>${esc(nameOf(me))}</span><b>${score[me] || 0}</b></div><div class="${game.winner === opponent ? 'w' : ''}"><span>${esc(nameOf(opponent))}</span><b>${score[opponent] || 0}</b></div></div>
    <div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">${game.status === 'done' ? 'Final' : qt + ' · ' + (myT ? 'your drive' : esc(nameOf(opponent)) + "'s drive")}${q.wx ? ' · ' + ({ clear: '☀️ Clear', rain: '🌧️ Rain', snow: '❄️ Snow', night: '🌙 Night' }[q.wx] || '') : ''}</div>`;
  if (q.log.length)
    h += `<div class="qbbox"><small>Drives</small>${q.log
      .slice(-6)
      .map(
        e =>
          `<span>${e.n < 8 ? 'Q' + (Math.floor(e.n / 2) + 1) : 'OT'} ${esc(nameOf(e.w))}: ${SCORE_LABELS[e.kind] || e.kind}${e.pts ? ` (+${e.pts})` : ''}${e.yds != null && e.kind !== 'kick' ? ` · ${e.yds} yds` : ''}</span>`,
      )
      .join('')}</div>`;
  if (myT)
    h += `<button class="btn arcplay" data-act="qb-h2h">▶ ${q.n === 0 && !q.toss ? 'Coin toss' : 'Play your drive'}</button>`;
  else if (game.status === 'active')
    h += `<p style="text-align:center;margin:0 auto">Waiting for ${esc(nameOf(opponent))} to finish this drive.</p>`;
  else
    h += `<div class="tfoot">${rematchButton(game, `<button class="btn" data-act="qb-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${game.id}">Clear from list</button></div>`;
  return (
    h + liveBox(game) + `<button class="btn ghost" data-act="qb-season">🏆 My season vs the computer</button></div>`
  );
}
{
  const quarterback = G.qb,
    view = quarterback.view,
    act = quarterback.act,
    omy = quarterback.myMove,
    osub = quarterback.sub;
  quarterback.start = async function () {
    await create(
      base('qb', {
        seed: Math.floor(Math.random() * 2147483646) + 1,
        res: {},
        turn: me,
        qbm: Object.assign(newQbScore(), { wx: pickWeather() }),
      }),
    );
  };
  quarterback.myMove = game => (game.qbm ? game.status === 'active' && game.turn === me : omy(game));
  quarterback.sub = game => {
    if (!game.qbm) return osub(game);
    const opponent = other(me),
      score = game.qbm.sc || {},
      line = `${nameOf(me)} ${score[me] || 0}, ${nameOf(opponent)} ${score[opponent] || 0}`;
    return game.status !== 'active'
      ? line
      : game.turn === me
        ? `Your drive · ${line}`
        : `${nameOf(opponent)}'s drive · ${line}`;
  };
  quarterback.view = function (game) {
    const playing = ARS && ARS.gid === game.id && ARS.on,
      html = view.call(this, game);
    if (playing) return html;
    const i = html.indexOf('<div class="arccard">');
    if (i < 0) return html;
    const opponent = other(me),
      myT = game.qbm ? game.status === 'active' && game.turn === me : false;
    let top = html.slice(0, i);
    if (qbUi.pick === 'season') {
      top = top.replace(
        /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
        `<span class="tcap">SEASON</span><small class="tnote">Your season vs the computer</small>`,
      );
    } else if (game.qbm) {
      top = top.replace(
        /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
        `<span class="tcap${myT ? ' go' : ''}">${game.status === 'done' ? 'Final' : myT ? 'Your go' : 'Waiting'}</span><small class="tnote">${game.status === 'done' ? (game.winner === 'tie' ? 'It’s a tie!' : game.winner === me ? 'You won!' : esc(nameOf(game.winner)) + ' won!') : myT ? 'Your drive' : esc(nameOf(opponent)) + ' has the ball'}</small>`,
      );
    }
    let card;
    if (qbUi.pick === 'season') card = seasonHTML(game);
    else if (game.qbm) card = headToHeadHtml(game);
    else
      card = html
        .slice(i + '<div class="arccard">'.length)
        .replace(/<\/div><\/div>\s*$/, '')
        .replace(
          /(<\/p>)/,
          `$1<div style="display:flex;gap:8px;margin:2px 0 10px">${game.status === 'active' ? '<button class="btn" style="flex:1" data-act="qb-h2hinit">Take turns</button>' : ''}<button class="btn" style="flex:1" data-act="qb-season">Season</button></div>${liveBox(game)}`,
        );
    return top + '<div class="arccard">' + card + '</div></div>';
  };
  quarterback.act = async function (action, element, game) {
    if (action === 'qb-wx') {
      weatherChoice.set({ w: element.dataset.w });
      render();
      return;
    }
    if (action === 'qb-uni') {
      UNI.set({ p: +element.dataset.c });
      render();
      return;
    }
    if (action === 'qb-suni') {
      const season = seasonStore.get();
      if (season) {
        season.team.pal = +element.dataset.c;
        const T0 = season.lg.find(x => x.id === 0);
        if (T0) T0.pal = season.team.pal;
        seasonStore.set(season);
      }
      render();
      return;
    }
    if (action === 'qb-live' && game) {
      if (!store.db) {
        toast('Playing live needs you both online');
        return;
      }
      let done = false,
        un = null;
      const go = role => {
        qbUi.pick = null;
        ARS = {
          gid: game.id,
          key: 'qb',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          qbm: { mode: 'live', role, myPal: UNI.get().p },
        };
        render();
      };
      try {
        un = store.db.doc('live/' + game.id + '_' + other(me)).onSnapshot(
          s => {
            if (done) return;
            done = true;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            go(d && d.qb && d.host && !d.bye && Math.abs(now() - d.at) < 6000 ? 'guest' : 'host');
          },
          () => toast('Could not connect'),
        );
      } catch (_) {
        toast('Could not connect');
      }
      return;
    }
    if (action === 'qb-quit' && ARS && ARS.qbm && ARS.qbm.mode === 'live') {
      if (!ARS.quitAsk) {
        ARS.quitAsk = 1;
        toast('Tap again to leave the live game');
        setTimeout(() => {
          if (ARS) ARS.quitAsk = 0;
        }, 2500);
        return;
      }
      const S = ARS.S;
      if (S) qbStop(S);
      ARS = null;
      render();
      return;
    }
    if (action === 'qb-season') {
      qbUi.pick = 'season';
      qbUi.tab = 'home';
      render();
      return;
    }
    if (action === 'qb-back') {
      qbUi.pick = null;
      render();
      return;
    }
    if (action === 'qb-tab') {
      qbUi.tab = element.dataset.t;
      render();
      return;
    }
    if (action === 'qb-col') {
      const v = (document.getElementById('qbteam') || {}).value;
      qbUi.col = +element.dataset.c;
      render();
      setTimeout(() => {
        const element = document.getElementById('qbteam');
        if (element && v != null) element.value = v;
      }, 0);
      return;
    }
    if (action === 'qb-new') {
      const v = ((document.getElementById('qbteam') || {}).value || '').trim().slice(0, 16) || 'Tampa Bay';
      newSeason(v, qbUi.col);
      qbUi.tab = 'home';
      render();
      return;
    }
    if (action === 'qb-up') {
      upgradeSeason(element.dataset.p);
      render();
      return;
    }
    if (action === 'qb-press') {
      pressSeason(+element.dataset.i);
      render();
      return;
    }
    if (action === 'qb-nextyr') {
      nextSeasonGame();
      qbUi.tab = 'home';
      render();
      return;
    }
    if (action === 'qb-sgo' && game) {
      const season = seasonStore.get(),
        ng = season && nextGame(season);
      if (!ng) return;
      const team = teamOf(season, ng.op);
      qbUi.pick = null;
      ARS = {
        gid: game.id,
        key: 'qb',
        on: true,
        counts: false,
        seed: Math.floor(Math.random() * 1e9) + 1,
        qbm: {
          mode: 'season',
          myName: season.team.name,
          myPal: season.team.pal,
          op: { name: team.name, pal: team.pal, off: team.off, def: team.def },
          ros: season.ros,
          playoff: ng.po,
          label: ng.label,
          myRec: rs(season.rec[0]),
          opRec: rs(season.rec[team.id]),
        },
      };
      render();
      return;
    }
    if (action === 'qb-h2hinit' && game) {
      await store.update(game.id, { qbm: Object.assign(newQbScore(), { wx: pickWeather() }), turn: me });
      render();
      return;
    }
    if (action === 'qb-h2h' && game) {
      const q = game.qbm;
      if (!q || game.status !== 'active' || game.turn !== me) return;
      if (!q.wx) {
        q.wx = pickWeather();
        try {
          await store.update(game.id, { qbm: q });
        } catch (error) {
          report(error);
        }
      }
      const opponent = other(me),
        L = q.log[q.log.length - 1];
      const last =
        L && L.w === opponent
          ? `${nameOf(opponent)}: ${SCORE_LABELS[L.kind] || L.kind}${L.pts ? ' (+' + L.pts + ')' : ''}`
          : '';
      ARS = {
        gid: game.id,
        key: 'qb',
        on: true,
        counts: false,
        seed: (game.seed || 1) + q.n * 7919,
        qbm: {
          mode: 'h2h',
          n: q.n,
          sc: [q.sc[me] || 0, q.sc[opponent] || 0],
          next: q.next || { kick: 1 },
          needToss: !q.toss && q.n === 0,
          last,
          wx: q.wx,
          myName: nameOf(me),
          myPal: 0,
          op: { name: nameOf(opponent), pal: 1, off: 3, def: 3 },
        },
      };
      render();
      return;
    }
    if (action === 'qb-quit' && ARS && ARS.qbm && ARS.S && !ARS.S.over) {
      const state = ARS.S;
      if (!ARS.quitAsk) {
        ARS.quitAsk = 1;
        toast(
          ARS.qbm.mode === 'h2h' && !state.toss
            ? 'Tap again to give up this drive (it counts as a punt)'
            : 'Tap again to leave. This game will not count.',
        );
        setTimeout(() => {
          if (ARS) ARS.quitAsk = 0;
        }, 2500);
        return;
      }
      if (ARS.qbm.mode === 'h2h' && !state.toss) {
        Q.forceEnd(state);
        return;
      }
      ARS = null;
      render();
      return;
    }
    return act.call(this, action, element, game);
  };
}

window.qbDone = async (game, m, state) => {
  try {
    if (m.mode === 'live') return await liveDone(game, m, state);
    if (m.mode === 'season') {
      const season = seasonStore.get();
      if (!season) return;
      const points = myPoints(state),
        op = opPoints(state);
      afterSeasonGame(season, points, op, state);
      seasonStore.set(season);
      qbUi.pick = 'season';
      qbUi.tab = 'home';
      playSound(points > op ? 'win' : 'lose');
      try {
        const wins = season.rec[0],
          note =
            season.champ === 0
              ? 'Retro Bowl champs'
              : season.po
                ? nextGame(season)
                  ? 'in the playoffs'
                  : 'season over'
                : 'Week ' + (season.wk + 1);
        const gg = games.find(x => x.id === game.id) || game;
        await store.update(game.id, {
          qbs: Object.assign({}, gg.qbs || {}, {
            [me]: {
              team: season.team.name,
              yr: season.yr,
              rec: `${wins.w}-${wins.l}${wins.t ? '-' + wins.t : ''}`,
              note,
            },
          }),
        });
      } catch (error) {
        report(error);
      }
      return;
    }
    if (m.mode === 'h2h') {
      const out = state.h2hOut;
      if (!out) return;
      const gg = games.find(x => x.id === game.id) || game,
        match = JSON.parse(JSON.stringify(gg.qbm || newQbScore())),
        opponent = other(me);
      if (out.tossLost) {
        match.toss = { w: opponent };
        match.next = { kick: 1 };
      } else if (out.kickChoice) {
        match.toss = { w: me, k: 1 };
        match.next = { kick: 1 };
        match.log.push({ w: me, n: -1, kind: 'kick', pts: 0 });
      } else {
        if (!match.toss) match.toss = { w: me };
        match.sc[me] = (match.sc[me] || 0) + out.pts;
        match.log.push({ w: me, n: match.n, kind: out.kind, pts: out.pts, yds: out.yds, plays: out.plays });
        match.n++;
        match.next = out.next;
      }
      match.log = match.log.filter(e => e.n >= 0 || e.kind === 'kick');
      const myScore = match.sc[me] || 0,
        theirScore = match.sc[opponent] || 0,
        done = match.n >= 8 && match.n % 2 === 0 && (myScore !== theirScore || match.n >= 12),
        patch = { qbm: match, turn: opponent };
      if (done) {
        patch.status = 'done';
        patch.winner = myScore > theirScore ? me : myScore < theirScore ? opponent : 'tie';
        if (myScore > theirScore) {
          const A = ACHS.get();
          A.beatK = 1;
          ACHS.set(A);
        }
      }
      await store.update(game.id, patch);
      playSound(done ? (myScore > theirScore ? 'win' : 'lose') : 'ding');
    }
  } catch (error) {
    console.error(error);
  }
};
