/* Retro Soccer: the start sheet, the match page and the result */
function liveBox(game) {
  const opponent = other(me),
    Lw = game && game.rsl,
    width = (Lw && Lw.w) || {};
  let rec = '';
  if (Lw && (width[me] || width[opponent]))
    rec = `<span>Live wins: ${esc(nameOf(me))} ${width[me] || 0} · ${esc(nameOf(opponent))} ${width[opponent] || 0}</span>`;
  return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. Whoever has the chance attacks, the other defends.</span>${rec}<small style="margin-top:6px">Weather</small>${weatherChips()}<small style="margin-top:6px">Your kit</small>${kitSwatches(KITK.get().k, 'soccer-kit')}<button class="btn arcplay" data-act="soccer-live">▶ Play live</button></div>`;
}
{
  const soccer = G.soccer,
    view = soccer.view,
    act = soccer.act;
  soccer.view = function (game) {
    const playing = ARS && ARS.gid === game.id && ARS.on,
      html = view.call(this, game);
    if (playing) return html;
    const i = html.indexOf('<div class="arccard">');
    if (i < 0) return html;
    let card;
    if (soccerUi.pick === 'season') card = seasonHTML();
    else
      card = html
        .slice(i + '<div class="arccard">'.length)
        .replace(/<\/div><\/div>\s*$/, '')
        .replace(
          /(<\/p>)/,
          `$1<div style="display:flex;gap:8px;margin:2px 0 10px"><button class="btn" style="flex:1" data-act="soccer-season">🏆 Season</button></div>${liveBox(game)}${recLine()}`,
        );
    let top = html
      .slice(0, i)
      .replace(
        'You both get the same level. Higher score wins.',
        soccerUi.pick === 'season'
          ? 'Your season vs the computer'
          : 'Take turns: you both play the same match vs the computer. 100 a goal, minus 50 a goal against.',
      );
    return top + '<div class="arccard">' + card + '</div></div>';
  };
  soccer.act = async function (action, element, game) {
    if (action === 'soccer-wx') {
      weatherChoice.set({ w: element.dataset.w });
      render();
      return;
    }
    if (action === 'soccer-kit') {
      KITK.set({ k: +element.dataset.k });
      render();
      return;
    }
    if (action === 'soccer-skit') {
      const season = seasonStore.get();
      if (season) {
        season.ts[0].kit = +element.dataset.k;
        season.ts.forEach((q, i) => {
          if (i && q.kit === season.ts[0].kit) q.kit = (q.kit + 3) % KITS.length;
        });
        seasonStore.set(season);
      }
      KITK.set({ k: +element.dataset.k });
      render();
      return;
    }
    if (action === 'soccer-season') {
      soccerUi.pick = 'season';
      render();
      return;
    }
    if (action === 'soccer-back') {
      soccerUi.pick = null;
      render();
      return;
    }
    if (action === 'soccer-snext') {
      const o = seasonStore.get(),
        n = newCupSeason();
      n.yr = ((o && o.yr) || 0) + 1;
      if (o) n.ts[0] = o.ts[0];
      seasonStore.set(n);
      render();
      return;
    }
    if (action === 'soccer-sgo' && game) {
      const season = seasonStore.get();
      if (!season) return;
      if (season.cup) {
        const o = season.ts[season.cup.op];
        soccerUi.pick = null;
        ARS = {
          gid: game.id,
          key: 'soccer',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          rsm: {
            mode: 'season',
            ko: 1,
            cup: 1,
            my: { name: season.ts[0].name, kit: season.ts[0].kit, str: 3 },
            op: { name: o.name, kit: o.kit, str: o.str },
            label: 'Cup final',
          },
        };
        render();
        return;
      }
      if (season.w >= season.wk.length) return;
      const p = season.wk[season.w].find(p => p[0] === 0 || p[1] === 0),
        o = season.ts[p[0] === 0 ? p[1] : p[0]];
      soccerUi.pick = null;
      ARS = {
        gid: game.id,
        key: 'soccer',
        on: true,
        counts: false,
        seed: Math.floor(Math.random() * 1e9) + 1,
        rsm: {
          mode: 'season',
          my: { name: season.ts[0].name, kit: season.ts[0].kit, str: 3 },
          op: { name: o.name, kit: o.kit, str: o.str },
          label: `Week ${season.w + 1}`,
        },
      };
      render();
      return;
    }
    if (action === 'soccer-live' && game) {
      if (!store.db) {
        toast('Playing live needs you both online');
        return;
      }
      let done = false,
        un = null;
      const go = role => {
        soccerUi.pick = null;
        ARS = {
          gid: game.id,
          key: 'soccer',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          rsm: {
            mode: 'live',
            role,
            my: { name: nameOf(role === 'host' ? me : other(me)), kit: KITK.get().k, str: 3 },
            op: { name: nameOf(role === 'host' ? other(me) : me), kit: (KITK.get().k + 1) % KITS.length, str: 3 },
          },
        };
        render();
      };
      try {
        un = store.db.doc('live/' + game.id + '_rs_' + other(me)).onSnapshot(
          s => {
            if (done) return;
            done = true;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            go(d && d.rs && d.host && !d.bye && Math.abs(now() - d.at) < 6000 ? 'guest' : 'host');
          },
          () => toast('Could not connect'),
        );
      } catch (_) {
        toast('Could not connect');
      }
      return;
    }
    if (action === 'soccer-quit' && ARS && ARS.rsm) {
      if (!ARS.quitAsk) {
        ARS.quitAsk = 1;
        toast(
          ARS.rsm.mode === 'live'
            ? 'Tap again to leave the live game'
            : 'Tap again to leave. This match will not count.',
        );
        setTimeout(() => {
          if (ARS) ARS.quitAsk = 0;
        }, 2500);
        return;
      }
      const S = ARS.S;
      if (S) soccerStop(S);
      ARS = null;
      render();
      return;
    }
    return act.call(this, action, element, game);
  };
}
window.rsDone = async (game, m, state) => {
  try {
    if (m.mode === 'live') {
      const role = state.net ? state.net.role : m.role,
        liveRes = state.liveRes;
      soccerStop(state);
      if (!liveRes || role !== 'host') return;
      const opponent = other(me),
        win = liveRes.w === 0 ? me : opponent;
      playSound(win === me ? 'win' : 'lose');
      const gg = games.find(x => x.id === game.id) || game,
        Lw = JSON.parse(JSON.stringify(gg.rsl || { w: {} }));
      Lw.w = Lw.w || {};
      Lw.w[win] = (Lw.w[win] || 0) + 1;
      Lw.last = { [me]: liveRes.a, [opponent]: liveRes.b, at: Date.now() };
      await store.update(game.id, { rsl: Lw });
      return;
    }
    if (m.mode === 'season') {
      const season = seasonStore.get();
      if (!season) return;
      if (m.cup && season.cup) {
        saveCupGame(
          season,
          state.M.sc[0],
          state.M.sc[1],
          state.liveRes ? state.liveRes.w : state.M.sc[0] > state.M.sc[1] ? 0 : 1,
        );
        seasonStore.set(season);
        soccerUi.pick = 'season';
        return;
      }
      afterCupGame(season, state.M.sc[0], state.M.sc[1]);
      seasonStore.set(season);
      soccerUi.pick = 'season';
      return;
    }
  } catch (error) {
    console.error(error);
  }
};
/*
 * the quick match (the card's Play button) uses the same engine vs the computer and counts as the
 * shared score: goal difference
 */

Z.fullTime = function (state) {
  Z.endMatch(state);
  if (state.final && !state.live && !state.tv && (!state.cfg || state.cfg.mode === 'quick')) {
    state.score = Math.max(0, state.M.sc[0] * 100 - state.M.sc[1] * 50);
    setTimeout(() => {
      if (ARS && ARS.S === state) state.over = true;
    }, 2600);
  } else if (state.final && state.cfg && state.cfg.mode === 'season')
    setTimeout(() => {
      if (ARS && ARS.S === state) state.over = true;
    }, 2600);
  else if (state.final && state.live && state.net && state.net.role === 'host')
    setTimeout(() => {
      if (ARS && ARS.S === state) state.over = true;
    }, 2600);
};
