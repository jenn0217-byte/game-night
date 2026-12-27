/* Retro Soccer: the start sheet, the match page and the result */
function liveBox(g) {
  const o = other(me),
    Lw = g && g.rsl,
    w = (Lw && Lw.w) || {};
  let rec = '';
  if (Lw && (w[me] || w[o]))
    rec = `<span>Live wins: ${esc(nameOf(me))} ${w[me] || 0} · ${esc(nameOf(o))} ${w[o] || 0}</span>`;
  return `<div class="qbbox"><small>Play live together</small><span>Both phones at once. Whoever has the chance attacks, the other defends.</span>${rec}<small style="margin-top:6px">Weather</small>${wxChips()}<small style="margin-top:6px">Your kit</small>${kitSw(KITK.get().k, 'soccer-kit')}<button class="btn arcplay" data-act="soccer-live">▶ Play live</button></div>`;
}
{
  const GZ = G.soccer,
    ov = GZ.view,
    oa = GZ.act;
  GZ.view = function (g) {
    const playing = ARS && ARS.gid === g.id && ARS.on,
      html = ov.call(this, g);
    if (playing) return html;
    const i = html.indexOf('<div class="arccard">');
    if (i < 0) return html;
    let card;
    if (RSUI.pick === 'season') card = seasonHTML();
    else
      card = html
        .slice(i + '<div class="arccard">'.length)
        .replace(/<\/div><\/div>\s*$/, '')
        .replace(
          /(<\/p>)/,
          `$1<div style="display:flex;gap:8px;margin:2px 0 10px"><button class="btn" style="flex:1" data-act="soccer-season">🏆 Season</button></div>${liveBox(g)}${recLine()}`,
        );
    let top = html
      .slice(0, i)
      .replace(
        'You both get the same level. Higher score wins.',
        RSUI.pick === 'season'
          ? 'Your season vs the computer'
          : 'Take turns: you both play the same match vs the computer. 100 a goal, minus 50 a goal against.',
      );
    return top + '<div class="arccard">' + card + '</div></div>';
  };
  GZ.act = async function (a, t, g) {
    if (a === 'soccer-wx') {
      WXK.set({ w: t.dataset.w });
      render();
      return;
    }
    if (a === 'soccer-kit') {
      KITK.set({ k: +t.dataset.k });
      render();
      return;
    }
    if (a === 'soccer-skit') {
      const SV = SVS.get();
      if (SV) {
        SV.ts[0].kit = +t.dataset.k;
        SV.ts.forEach((q, i) => {
          if (i && q.kit === SV.ts[0].kit) q.kit = (q.kit + 3) % KITS.length;
        });
        SVS.set(SV);
      }
      KITK.set({ k: +t.dataset.k });
      render();
      return;
    }
    if (a === 'soccer-season') {
      RSUI.pick = 'season';
      render();
      return;
    }
    if (a === 'soccer-back') {
      RSUI.pick = null;
      render();
      return;
    }
    if (a === 'soccer-snext') {
      const o = SVS.get(),
        n = SVnew();
      n.yr = ((o && o.yr) || 0) + 1;
      if (o) n.ts[0] = o.ts[0];
      SVS.set(n);
      render();
      return;
    }
    if (a === 'soccer-sgo' && g) {
      const SV = SVS.get();
      if (!SV) return;
      if (SV.cup) {
        const o = SV.ts[SV.cup.op];
        RSUI.pick = null;
        ARS = {
          gid: g.id,
          key: 'soccer',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          rsm: {
            mode: 'season',
            ko: 1,
            cup: 1,
            my: { name: SV.ts[0].name, kit: SV.ts[0].kit, str: 3 },
            op: { name: o.name, kit: o.kit, str: o.str },
            label: 'Cup final',
          },
        };
        render();
        return;
      }
      if (SV.w >= SV.wk.length) return;
      const p = SV.wk[SV.w].find(p => p[0] === 0 || p[1] === 0),
        o = SV.ts[p[0] === 0 ? p[1] : p[0]];
      RSUI.pick = null;
      ARS = {
        gid: g.id,
        key: 'soccer',
        on: true,
        counts: false,
        seed: Math.floor(Math.random() * 1e9) + 1,
        rsm: {
          mode: 'season',
          my: { name: SV.ts[0].name, kit: SV.ts[0].kit, str: 3 },
          op: { name: o.name, kit: o.kit, str: o.str },
          label: `Week ${SV.w + 1}`,
        },
      };
      render();
      return;
    }
    if (a === 'soccer-live' && g) {
      if (!store.db) {
        toast('Playing live needs you both online');
        return;
      }
      let done = false,
        un = null;
      const go = role => {
        RSUI.pick = null;
        ARS = {
          gid: g.id,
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
        un = store.db.doc('live/' + g.id + '_rs_' + other(me)).onSnapshot(
          s => {
            if (done) return;
            done = true;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            go(d && d.rs && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000 ? 'guest' : 'host');
          },
          () => toast('Could not connect'),
        );
      } catch (_) {
        toast('Could not connect');
      }
      return;
    }
    if (a === 'soccer-quit' && ARS && ARS.rsm) {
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
      if (S) rsStop(S);
      ARS = null;
      render();
      return;
    }
    return oa.call(this, a, t, g);
  };
}
window.rsDone = async (g, m, S) => {
  try {
    if (m.mode === 'live') {
      const role = S.net ? S.net.role : m.role,
        r = S.liveRes;
      rsStop(S);
      if (!r || role !== 'host') return;
      const o = other(me),
        win = r.w === 0 ? me : o;
      gnSfx(win === me ? 'win' : 'lose');
      const gg = games.find(x => x.id === g.id) || g,
        Lw = JSON.parse(JSON.stringify(gg.rsl || { w: {} }));
      Lw.w = Lw.w || {};
      Lw.w[win] = (Lw.w[win] || 0) + 1;
      Lw.last = { [me]: r.a, [o]: r.b, at: Date.now() };
      await store.update(g.id, { rsl: Lw });
      return;
    }
    if (m.mode === 'season') {
      const SV = SVS.get();
      if (!SV) return;
      if (m.cup && SV.cup) {
        SVcup(SV, S.M.sc[0], S.M.sc[1], S.liveRes ? S.liveRes.w : S.M.sc[0] > S.M.sc[1] ? 0 : 1);
        SVS.set(SV);
        RSUI.pick = 'season';
        return;
      }
      SVafter(SV, S.M.sc[0], S.M.sc[1]);
      SVS.set(SV);
      RSUI.pick = 'season';
      return;
    }
  } catch (e) {
    console.error(e);
  }
};
/*
 * the quick match (the card's Play button) uses the same engine vs the computer and counts as the
 * shared score: goal difference
 */
{
  const fin = Z.fullTime;
  Z.fullTime = function (S) {
    fin.call(this, S);
    if (S.final && !S.live && !S.tv && (!S.cfg || S.cfg.mode === 'quick')) {
      S.score = Math.max(0, S.M.sc[0] * 100 - S.M.sc[1] * 50);
      setTimeout(() => {
        if (ARS && ARS.S === S) S.over = true;
      }, 2600);
    } else if (S.final && S.cfg && S.cfg.mode === 'season')
      setTimeout(() => {
        if (ARS && ARS.S === S) S.over = true;
      }, 2600);
    else if (S.final && S.live && S.net && S.net.role === 'host')
      setTimeout(() => {
        if (ARS && ARS.S === S) S.over = true;
      }, 2600);
  };
}
