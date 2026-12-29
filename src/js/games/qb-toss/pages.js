/* QB Toss: the season page and the pages around a game */
function seasonHTML(g) {
  const SV = SVS.get();
  if (!SV)
    return `<div class="qbs"><h3>New season</h3><p style="margin:0 auto;text-align:center">Name your team and pick your colors. 14 games against computer teams, then the playoffs and the Retro Bowl. You play offense and defense. Saved on this phone.</p>
    <input class="qbin" id="qbteam" value="Tampa Bay" maxlength="16"><div class="qbsw">${PAL.map((p, i) => `<button class="${QBUI.col === i ? 'on' : ''}" style="background:${p.J}" data-act="qb-col" data-c="${i}" aria-label="${p.n}"></button>`).join('')}</div>
    <button class="btn arcplay" data-act="qb-new">Start season</button><button class="link" data-act="qb-back">Back</button></div>`;
  const tab = QBUI.tab,
    r0 = SV.rec[0],
    ng = nextGame(SV),
    tabs = [
      ['home', 'Home'],
      ['table', 'Table'],
      ['sched', 'Schedule'],
      ['ach', 'Awards'],
    ];
  let h = `<div class="qbs"><h3 style="margin:0">${esc(SV.team.name)}</h3><div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">Year ${SV.yr} · ${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}</div>
    <div class="qbtabs">${tabs.map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" data-act="qb-tab" data-t="${k}">${l}</button>`).join('')}</div>`;
  if (tab === 'home') {
    if (SV.last)
      h += `<div class="qbbox"><small>Last game</small><span>${esc(SV.last.txt)}</span>${(SV.last.ach || []).map(id => `<span>🏅 ${esc(ACHN[id][1])}</span>`).join('')}</div>`;
    h += `<div class="qbbox">${`<small style="margin-top:6px">Weather</small><div class="qbsw" style="gap:6px">${['random', 'clear', 'rain', 'night'].map(w => `<button class="${WXK.get().w === w ? 'on' : ''}" style="width:auto;height:auto;border-radius:12px;padding:5px 9px;font:800 .72rem var(--body);background:#fff" data-act="qb-wx" data-w="${w}">${{ random: '🎲', clear: '☀️', rain: '🌧️', snow: '❄️', night: '🌙' }[w]} ${w}</button>`).join('')}</div>`}</div>`;
    h += `<div class="qbbox"><small>Uniform</small>${swatch(SV.team.pal, 'qb-suni')}</div>`;
    if (ng) {
      const T = teamOf(SV, ng.op);
      h += `<div class="qbbox"><small>${ng.label}${SV.po ? '' : ' of 14'}</small><b>vs ${esc(T.name)}</b><span>Offense ${STAR(T.off)} · Defense ${STAR(T.def)}</span><button class="btn arcplay" data-act="qb-sgo">▶ Play game</button></div>`;
    } else {
      const C = teamOf(SV, SV.champ);
      h += `<div class="qbbox"><small>Season over</small><b>${SV.champ === 0 ? '🏆 You won the Retro Bowl!' : esc(C.name) + ' won the Retro Bowl'}</b><span>Your record: ${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}${SV.po && !SV.po.seeds[0].includes(0) ? ' · missed the playoffs' : ''}</span><button class="btn" data-act="qb-nextyr">Start year ${SV.yr + 1}</button></div>`;
    }
    try {
      const o = other(me),
        k = g && g.qbs && g.qbs[o];
      if (k)
        h += `<div class="qbbox"><small>${esc(nameOf(o))}'s season</small><span>${esc(k.team)} · Year ${k.yr} · ${esc(k.rec)}${k.note ? ' · ' + esc(k.note) : ''}</span></div>`;
    } catch (e) {
      report(e);
    }
  }
  if (tab === 'table') {
    [0, 1].forEach(cf => {
      h += `<table class="qbt"><tr><th>${cf ? 'West' : 'East'}</th><th>W</th><th>L</th><th>T</th><th>PF</th><th>PA</th></tr>${table(
        SV,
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
      SV.sched
        .map((wk, k) => {
          const p = wk.find(x => x.includes(0)),
            op = p[0] === 0 ? p[1] : p[0],
            r = SV.res[k] && SV.res[k].find(x => x[0] === 0 || x[1] === 0);
          let s = '';
          if (r) {
            const m = r[0] === 0 ? r[2] : r[3],
              o = r[0] === 0 ? r[3] : r[2];
            s = `${m > o ? 'W' : m < o ? 'L' : 'T'} ${m}-${o}`;
          }
          return `<tr class="${k === SV.wk && !SV.po ? 'me' : ''}"><td>Week ${k + 1} vs ${esc(teamOf(SV, op).name)}</td><td>${s}</td></tr>`;
        })
        .join('') +
      '</table>';
    if (SV.po) {
      (SV.po.hist || [])
        .concat(SV.po.res.filter(Boolean).length ? [SV.po.res.filter(Boolean)] : [])
        .forEach((rd, i) => {
          h +=
            `<b style="font:900 .85rem var(--display)">${PO_NAMES[i]}</b>` +
            rd
              .map(
                r =>
                  `<span style="font:700 .75rem var(--body)">${esc(teamOf(SV, r[0]).name)} ${r[2]} - ${r[3]} ${esc(teamOf(SV, r[1]).name)}</span>`,
              )
              .join('');
        });
    }
  }
  if (tab === 'ros') {
    h +=
      `<small style="color:#6B7189">Spend coaching credits to add a star. Stars make players faster, surer and stronger.</small>` +
      POS.map(([k, lab]) => {
        const p = SV.ros[k],
          cost = p.s + 1;
        return `<div class="qbrow"><span style="width:84px">${lab}</span><b style="flex:1">${esc(p.n)}</b><span class="s">${STAR(p.s)}</span><button data-act="qb-up" data-p="${k}" ${p.s >= 5 || SV.cc < cost ? 'disabled' : ''}>${p.s >= 5 ? 'MAX' : `+★ ${cost}`}</button></div>`;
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
const initQ = () => ({ v: 3, n: 0, sc: { [me]: 0, [other(me)]: 0 }, log: [], toss: null, next: { kick: 1 } });
function h2hHTML(g) {
  const o = other(me),
    q = g.qbm,
    s = q.sc || {},
    myT = g.status === 'active' && g.turn === me;
  const qt = q.n < 8 ? `${['1st', '2nd', '3rd', '4th'][Math.floor(q.n / 2)]} quarter` : 'Overtime';
  let h = `<div class="qbs"><h3>QB Toss · head to head</h3><div class="arcsc2" style="margin:0 auto"><div class="${g.winner === me ? 'w' : ''}"><span>${esc(nameOf(me))}</span><b>${s[me] || 0}</b></div><div class="${g.winner === o ? 'w' : ''}"><span>${esc(nameOf(o))}</span><b>${s[o] || 0}</b></div></div>
    <div style="text-align:center;font:800 .8rem var(--body);color:#6B7189">${g.status === 'done' ? 'Final' : qt + ' · ' + (myT ? 'your drive' : esc(nameOf(o)) + "'s drive")}${q.wx ? ' · ' + ({ clear: '☀️ Clear', rain: '🌧️ Rain', snow: '❄️ Snow', night: '🌙 Night' }[q.wx] || '') : ''}</div>`;
  if (q.log.length)
    h += `<div class="qbbox"><small>Drives</small>${q.log
      .slice(-6)
      .map(
        e =>
          `<span>${e.n < 8 ? 'Q' + (Math.floor(e.n / 2) + 1) : 'OT'} ${esc(nameOf(e.w))}: ${KLAB[e.kind] || e.kind}${e.pts ? ` (+${e.pts})` : ''}${e.yds != null && e.kind !== 'kick' ? ` · ${e.yds} yds` : ''}</span>`,
      )
      .join('')}</div>`;
  if (myT)
    h += `<button class="btn arcplay" data-act="qb-h2h">▶ ${q.n === 0 && !q.toss ? 'Coin toss' : 'Play your drive'}</button>`;
  else if (g.status === 'active')
    h += `<p style="text-align:center;margin:0 auto">Waiting for ${esc(nameOf(o))} to finish this drive.</p>`;
  else
    h += `<div class="tfoot">${wgAgain(g, `<button class="btn" data-act="qb-again">Play again</button>`)}<button class="btn ghost" data-act="archive" data-id="${g.id}">Clear from list</button></div>`;
  return h + liveBox(g) + `<button class="btn ghost" data-act="qb-season">🏆 My season vs the computer</button></div>`;
}
{
  const GQ = G.qb,
    ov = GQ.view,
    oa = GQ.act,
    omy = GQ.myMove,
    osub = GQ.sub;
  GQ.start = async function () {
    await create(
      base('qb', {
        seed: Math.floor(Math.random() * 2147483646) + 1,
        res: {},
        turn: me,
        qbm: Object.assign(initQ(), { wx: wxPick() }),
      }),
    );
  };
  GQ.myMove = g => (g.qbm ? g.status === 'active' && g.turn === me : omy(g));
  GQ.sub = g => {
    if (!g.qbm) return osub(g);
    const o = other(me),
      s = g.qbm.sc || {},
      line = `${nameOf(me)} ${s[me] || 0}, ${nameOf(o)} ${s[o] || 0}`;
    return g.status !== 'active' ? line : g.turn === me ? `Your drive · ${line}` : `${nameOf(o)}'s drive · ${line}`;
  };
  GQ.view = function (g) {
    const playing = ARS && ARS.gid === g.id && ARS.on,
      html = ov.call(this, g);
    if (playing) return html;
    const i = html.indexOf('<div class="arccard">');
    if (i < 0) return html;
    const o = other(me),
      myT = g.qbm ? g.status === 'active' && g.turn === me : false;
    let top = html.slice(0, i);
    if (QBUI.pick === 'season') {
      top = top.replace(
        /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
        `<span class="tcap">SEASON</span><small class="tnote">Your season vs the computer</small>`,
      );
    } else if (g.qbm) {
      top = top.replace(
        /<span class="tcap[^"]*">[^<]*<\/span><small class="tnote">[\s\S]*?<\/small>/,
        `<span class="tcap${myT ? ' go' : ''}">${g.status === 'done' ? 'Final' : myT ? 'Your go' : 'Waiting'}</span><small class="tnote">${g.status === 'done' ? (g.winner === 'tie' ? 'It’s a tie!' : g.winner === me ? 'You won!' : esc(nameOf(g.winner)) + ' won!') : myT ? 'Your drive' : esc(nameOf(o)) + ' has the ball'}</small>`,
      );
    }
    let card;
    if (QBUI.pick === 'season') card = seasonHTML(g);
    else if (g.qbm) card = h2hHTML(g);
    else
      card = html
        .slice(i + '<div class="arccard">'.length)
        .replace(/<\/div><\/div>\s*$/, '')
        .replace(
          /(<\/p>)/,
          `$1<div style="display:flex;gap:8px;margin:2px 0 10px">${g.status === 'active' ? '<button class="btn" style="flex:1" data-act="qb-h2hinit">Take turns</button>' : ''}<button class="btn" style="flex:1" data-act="qb-season">Season</button></div>${liveBox(g)}`,
        );
    return top + '<div class="arccard">' + card + '</div></div>';
  };
  GQ.act = async function (a, t, g) {
    if (a === 'qb-wx') {
      WXK.set({ w: t.dataset.w });
      render();
      return;
    }
    if (a === 'qb-uni') {
      UNI.set({ p: +t.dataset.c });
      render();
      return;
    }
    if (a === 'qb-suni') {
      const SV = SVS.get();
      if (SV) {
        SV.team.pal = +t.dataset.c;
        const T0 = SV.lg.find(x => x.id === 0);
        if (T0) T0.pal = SV.team.pal;
        SVS.set(SV);
      }
      render();
      return;
    }
    if (a === 'qb-live' && g) {
      if (!store.db) {
        toast('Playing live needs you both online');
        return;
      }
      let done = false,
        un = null;
      const go = role => {
        QBUI.pick = null;
        ARS = {
          gid: g.id,
          key: 'qb',
          on: true,
          counts: false,
          seed: Math.floor(Math.random() * 1e9) + 1,
          qbm: { mode: 'live', role, myPal: UNI.get().p },
        };
        render();
      };
      try {
        un = store.db.doc('live/' + g.id + '_' + other(me)).onSnapshot(
          s => {
            if (done) return;
            done = true;
            setTimeout(() => {
              un && un();
            }, 0);
            const d = s.exists ? s.data() : null;
            go(d && d.qb && d.host && !d.bye && Math.abs(Date.now() - d.at) < 6000 ? 'guest' : 'host');
          },
          () => toast('Could not connect'),
        );
      } catch (_) {
        toast('Could not connect');
      }
      return;
    }
    if (a === 'qb-quit' && ARS && ARS.qbm && ARS.qbm.mode === 'live') {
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
    if (a === 'qb-season') {
      QBUI.pick = 'season';
      QBUI.tab = 'home';
      render();
      return;
    }
    if (a === 'qb-back') {
      QBUI.pick = null;
      render();
      return;
    }
    if (a === 'qb-tab') {
      QBUI.tab = t.dataset.t;
      render();
      return;
    }
    if (a === 'qb-col') {
      const v = (document.getElementById('qbteam') || {}).value;
      QBUI.col = +t.dataset.c;
      render();
      setTimeout(() => {
        const el = document.getElementById('qbteam');
        if (el && v != null) el.value = v;
      }, 0);
      return;
    }
    if (a === 'qb-new') {
      const v = ((document.getElementById('qbteam') || {}).value || '').trim().slice(0, 16) || 'Tampa Bay';
      SVnew(v, QBUI.col);
      QBUI.tab = 'home';
      render();
      return;
    }
    if (a === 'qb-up') {
      SVup(t.dataset.p);
      render();
      return;
    }
    if (a === 'qb-press') {
      SVpress(+t.dataset.i);
      render();
      return;
    }
    if (a === 'qb-nextyr') {
      SVnext();
      QBUI.tab = 'home';
      render();
      return;
    }
    if (a === 'qb-sgo' && g) {
      const SV = SVS.get(),
        ng = SV && nextGame(SV);
      if (!ng) return;
      const T = teamOf(SV, ng.op);
      QBUI.pick = null;
      ARS = {
        gid: g.id,
        key: 'qb',
        on: true,
        counts: false,
        seed: Math.floor(Math.random() * 1e9) + 1,
        qbm: {
          mode: 'season',
          myName: SV.team.name,
          myPal: SV.team.pal,
          op: { name: T.name, pal: T.pal, off: T.off, def: T.def },
          ros: SV.ros,
          playoff: ng.po,
          label: ng.label,
          myRec: rs(SV.rec[0]),
          opRec: rs(SV.rec[T.id]),
        },
      };
      render();
      return;
    }
    if (a === 'qb-h2hinit' && g) {
      await store.update(g.id, { qbm: Object.assign(initQ(), { wx: wxPick() }), turn: me });
      render();
      return;
    }
    if (a === 'qb-h2h' && g) {
      const q = g.qbm;
      if (!q || g.status !== 'active' || g.turn !== me) return;
      if (!q.wx) {
        q.wx = wxPick();
        try {
          await store.update(g.id, { qbm: q });
        } catch (e) {
          report(e);
        }
      }
      const o = other(me),
        L = q.log[q.log.length - 1];
      const last = L && L.w === o ? `${nameOf(o)}: ${KLAB[L.kind] || L.kind}${L.pts ? ' (+' + L.pts + ')' : ''}` : '';
      ARS = {
        gid: g.id,
        key: 'qb',
        on: true,
        counts: false,
        seed: (g.seed || 1) + q.n * 7919,
        qbm: {
          mode: 'h2h',
          n: q.n,
          sc: [q.sc[me] || 0, q.sc[o] || 0],
          next: q.next || { kick: 1 },
          needToss: !q.toss && q.n === 0,
          last,
          wx: q.wx,
          myName: nameOf(me),
          myPal: 0,
          op: { name: nameOf(o), pal: 1, off: 3, def: 3 },
        },
      };
      render();
      return;
    }
    if (a === 'qb-quit' && ARS && ARS.qbm && ARS.S && !ARS.S.over) {
      const S = ARS.S;
      if (!ARS.quitAsk) {
        ARS.quitAsk = 1;
        toast(
          ARS.qbm.mode === 'h2h' && !S.toss
            ? 'Tap again to give up this drive (it counts as a punt)'
            : 'Tap again to leave. This game will not count.',
        );
        setTimeout(() => {
          if (ARS) ARS.quitAsk = 0;
        }, 2500);
        return;
      }
      if (ARS.qbm.mode === 'h2h' && !S.toss) {
        Q.forceEnd(S);
        return;
      }
      ARS = null;
      render();
      return;
    }
    return oa.call(this, a, t, g);
  };
}

window.qbDone = async (g, m, S) => {
  try {
    if (m.mode === 'live') return await liveDone(g, m, S);
    if (m.mode === 'season') {
      const SV = SVS.get();
      if (!SV) return;
      const my = myPts(S),
        op = opPts(S);
      SVafter(SV, my, op, S);
      SVS.set(SV);
      QBUI.pick = 'season';
      QBUI.tab = 'home';
      gnSfx(my > op ? 'win' : 'lose');
      try {
        const r0 = SV.rec[0],
          note =
            SV.champ === 0
              ? 'Retro Bowl champs'
              : SV.po
                ? nextGame(SV)
                  ? 'in the playoffs'
                  : 'season over'
                : 'Week ' + (SV.wk + 1);
        const gg = games.find(x => x.id === g.id) || g;
        await store.update(g.id, {
          qbs: Object.assign({}, gg.qbs || {}, {
            [me]: { team: SV.team.name, yr: SV.yr, rec: `${r0.w}-${r0.l}${r0.t ? '-' + r0.t : ''}`, note },
          }),
        });
      } catch (e) {
        report(e);
      }
      return;
    }
    if (m.mode === 'h2h') {
      const out = S.h2hOut;
      if (!out) return;
      const gg = games.find(x => x.id === g.id) || g,
        q = JSON.parse(JSON.stringify(gg.qbm || initQ())),
        o = other(me);
      if (out.tossLost) {
        q.toss = { w: o };
        q.next = { kick: 1 };
      } else if (out.kickChoice) {
        q.toss = { w: me, k: 1 };
        q.next = { kick: 1 };
        q.log.push({ w: me, n: -1, kind: 'kick', pts: 0 });
      } else {
        if (!q.toss) q.toss = { w: me };
        q.sc[me] = (q.sc[me] || 0) + out.pts;
        q.log.push({ w: me, n: q.n, kind: out.kind, pts: out.pts, yds: out.yds, plays: out.plays });
        q.n++;
        q.next = out.next;
      }
      q.log = q.log.filter(e => e.n >= 0 || e.kind === 'kick');
      const a = q.sc[me] || 0,
        b = q.sc[o] || 0,
        done = q.n >= 8 && q.n % 2 === 0 && (a !== b || q.n >= 12),
        patch = { qbm: q, turn: o };
      if (done) {
        patch.status = 'done';
        patch.winner = a > b ? me : a < b ? o : 'tie';
        if (a > b) {
          const A = ACHS.get();
          A.beatK = 1;
          ACHS.set(A);
        }
      }
      await store.update(g.id, patch);
      gnSfx(done ? (a > b ? 'win' : 'lose') : 'ding');
    }
  } catch (e) {
    console.error(e);
  }
};
