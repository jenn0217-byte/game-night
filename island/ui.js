// Lavi Island phone panels: shop, book, basket + mailbox, tasks, Lavi, seeds, decorating.
// panel(el, name, data, ctx) draws into el. ctx: { st, me, names{id:name}, root, op, act(kind, args), close }
const R = window.IslandRules;
const hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
const esc = s =>
  String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const ICON = {
  fish: c =>
    `<svg viewBox="0 0 64 40"><ellipse cx="30" cy="20" rx="22" ry="13" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><path d="M50 20 L62 8 L62 32 Z" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3" stroke-linejoin="round"/><circle cx="18" cy="17" r="3.5" fill="#2a1c38"/><path d="M24 26 Q30 30 38 26" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/></svg>`,
  bug: (c, kind) =>
    kind === 'night'
      ? `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="${hex(c)}" opacity=".35"/><circle cx="32" cy="34" r="9" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><ellipse cx="32" cy="22" rx="5" ry="6" fill="#4a3560"/></svg>`
      : kind === 'ground'
        ? `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="36" rx="20" ry="17" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><circle cx="32" cy="18" r="8" fill="#2a1c38"/><circle cx="25" cy="34" r="4" fill="#2a1c38"/><circle cx="39" cy="40" r="4" fill="#2a1c38"/><path d="M32 20 V52" stroke="#2a1c38" stroke-width="3"/></svg>`
        : `<svg viewBox="0 0 64 64"><ellipse cx="20" cy="24" rx="15" ry="12" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><ellipse cx="44" cy="24" rx="15" ry="12" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><ellipse cx="23" cy="44" rx="10" ry="9" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><ellipse cx="41" cy="44" rx="10" ry="9" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><rect x="29" y="16" width="6" height="36" rx="3" fill="#4a3560"/></svg>`,
  flower: c =>
    `<svg viewBox="0 0 64 64"><path d="M32 40 V62" stroke="#5fae48" stroke-width="5"/><path d="M32 54 Q22 48 18 52 Q24 58 32 56" fill="#7cc35a"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="16" rx="9" ry="13" fill="${hex(c)}" stroke="#2a1c38" stroke-width="2.5" transform="rotate(${a} 32 28)"/>`).join('')}<circle cx="32" cy="28" r="7" fill="#ffd447" stroke="#2a1c38" stroke-width="2.5"/></svg>`,
  shell: (c, id) =>
    id === 'star'
      ? `<svg viewBox="0 0 64 64"><path d="M32 6 L39 25 L59 25 L43 37 L49 57 L32 45 L15 57 L21 37 L5 25 L25 25 Z" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3" stroke-linejoin="round"/></svg>`
      : id === 'pearl'
        ? `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="18" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><circle cx="26" cy="28" r="5" fill="#fff"/></svg>`
        : `<svg viewBox="0 0 64 64"><path d="M32 8 C12 18 8 40 12 52 L52 52 C56 40 52 18 32 8 Z" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3" stroke-linejoin="round"/><path d="M32 12 V50 M22 18 L18 50 M42 18 L46 50" stroke="#2a1c38" stroke-width="2" opacity=".35"/></svg>`,
  fruit: c =>
    `<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="20" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3"/><path d="M32 16 Q34 8 40 6" stroke="#6a4a2a" stroke-width="4" fill="none"/><ellipse cx="42" cy="12" rx="7" ry="4" fill="#7cc35a"/><circle cx="25" cy="29" r="5" fill="#fff" opacity=".5"/></svg>`,
  gift: () =>
    `<svg viewBox="0 0 64 64"><rect x="10" y="24" width="44" height="32" rx="5" fill="#b98be0" stroke="#2a1c38" stroke-width="3"/><rect x="28" y="24" width="8" height="32" fill="#ffd447"/><rect x="8" y="18" width="48" height="10" rx="4" fill="#cfa6f0" stroke="#2a1c38" stroke-width="3"/><path d="M32 18 C22 6 14 14 24 18 M32 18 C42 6 50 14 40 18" stroke="#ffd447" stroke-width="4" fill="none"/></svg>`,
  fossil: c =>
    `<svg viewBox="0 0 64 64"><path d="M10 40 C8 24 22 10 36 12 C52 14 58 30 54 42 C50 54 22 58 10 40 Z" fill="#d8c8a6" stroke="#2a1c38" stroke-width="3"/><path d="M32 34 m-10 0 a10 10 0 1 1 10 10 a6 6 0 1 1 -6 -6 a3 3 0 1 1 3 3" fill="none" stroke="${hex(c)}" stroke-width="4" stroke-linecap="round"/></svg>`,
  gem: c =>
    `<svg viewBox="0 0 64 64"><path d="M18 10 H46 L58 26 L32 58 L6 26 Z" fill="${hex(c)}" stroke="#2a1c38" stroke-width="3" stroke-linejoin="round"/><path d="M6 26 H58 M18 10 L24 26 L32 58 L40 26 L46 10" fill="none" stroke="#2a1c38" stroke-width="2" opacity=".45"/><path d="M14 22 L20 14" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`,
  star: () =>
    `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="26" fill="#fff2b0" opacity=".5"/><path d="M32 6 L39 25 L59 25 L43 37 L49 57 L32 45 L15 57 L21 37 L5 25 L25 25 Z" fill="#ffe27a" stroke="#2a1c38" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="28" r="3" fill="#2a1c38"/><circle cx="38" cy="28" r="3" fill="#2a1c38"/></svg>`,
  q: () =>
    `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="#e3d6ee"/><text x="32" y="44" font-size="34" text-anchor="middle" fill="#fff" font-family="Lilita,sans-serif">?</text></svg>`,
};
export function itemIcon(it) {
  if (it.t === 'fish') {
    const F = R.byId(R.FISH, it.id);
    return ICON.fish(F ? F[7] : 0x999999);
  }
  if (it.t === 'bug') {
    const B = R.byId(R.BUGS, it.id);
    return ICON.bug(B ? B[5] : 0x999999, B && B[2]);
  }
  if (it.t === 'shell') {
    const S = R.byId(R.SHELLS, it.id);
    return ICON.shell(S ? S[3] : 0xffffff, it.id);
  }
  if (it.t === 'fruit') {
    const F = R.byId(R.FRUIT, it.id);
    return ICON.fruit(F ? F[3] : 0xff0000);
  }
  if (it.t === 'flower') return ICON.flower(R.FCOL[it.col] || 0xffffff);
  if (it.t === 'fossil') {
    const F = R.byId(R.FOSSILS, it.id);
    return ICON.fossil(F ? F[3] : 0xcccccc);
  }
  if (it.t === 'star') return ICON.star();
  if (it.t === 'gem') {
    const G = R.byId(R.GEMS, it.id);
    return ICON.gem(G ? G[3] : 0xb98be0);
  }
  return ICON.q();
}
const WHERE = { isle: 'Sunset Isle sea', lagoon: 'waterfall lagoon', tide: 'rock pools', cave: 'cave pool' };
const name2 = it => (R.byId(R.FURN, it) || [0, it])[1];
const TH = new URL('./th/', import.meta.url).href;
const thumb = (ctx, id) => `<img src="${TH}${id}.png" alt="" onerror="this.style.visibility='hidden'">`;
const tok = n => (n == null ? '' : `<span class="ico"></span>${Number(n).toLocaleString('en-US')}`);

const swBg = c => (c ? c : 'repeating-linear-gradient(45deg,#d9b48a 0 6px,#c49a6c 6px 12px)'); // '' = as it comes
const swatches = (list, cur, x, extra) =>
  `<div class="isw">${list.map(c => `<span data-x="${x}" data-v="${c}" ${extra || ''} class="${(cur || '') === c ? 'on' : ''}" style="background:${swBg(c)}" title="${c ? '' : 'As it comes'}"></span>`).join('')}</div>`;
export function panel(el, name, data, ctx) {
  const st = ctx.st(),
    me = ctx.me,
    coins = ctx.coins ? ctx.coins() : null,
    poor = n => coins != null && coins < n,
    nm = id =>
      (ctx.names && ctx.names[id]) ||
      (id === 'p1' ? 'Player 1' : id === 'p2' ? 'Player 2' : id === 'garden' ? 'the garden' : id || '');
  el.__v = el.__v || {};
  const V = el.__v;
  if (V.name !== name) {
    el.__v = { name };
  }
  const S = el.__v;
  const H = (title, tabs, body, foot) => {
    el.innerHTML = `<div class="ipanel"><div class="ih"><h2>${title}</h2><span style="font:600 16px Fredoka">${coins == null ? '' : tok(coins) + ' tokens'}</span><button class="ix" data-x="close">✕</button></div>${tabs ? `<div class="itabs">${tabs.map(([k, t]) => `<button class="${S.tab === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>` : ''}<div class="ib">${body}</div>${foot ? `<div class="ifoot">${foot}</div>` : ''}</div>`;
    const sc = el.querySelector('.ib');
    if (S.scroll) sc.scrollTop = S.scroll;
    sc.addEventListener('scroll', () => (S.scroll = sc.scrollTop));
    el.querySelectorAll('[data-tab]').forEach(
      b =>
        (b.onclick = () => {
          S.tab = b.dataset.tab;
          S.sel = null;
          S.scroll = 0;
          redraw();
        }),
    );
    el.querySelectorAll('[data-x]').forEach(
      b =>
        (b.onclick = e => {
          e.stopPropagation();
          click(b.dataset.x, b.dataset);
        }),
    );
  };
  const redraw = () => panel(el, name, data, ctx);
  const click = (x, d) => {
    if (x === 'close') {
      ctx.close();
      return;
    }
    if (x === 'sel') {
      S.sel = d.v;
      redraw();
      return;
    }
    if (x === 'col') {
      S.col = d.v;
      redraw();
      return;
    }
    if (x === 'recol') {
      ctx.act('recol', { u: S.mu, col: d.v });
      setTimeout(redraw, 250);
      return;
    }
    if (x === 'room') {
      S.room = +d.v;
      redraw();
      return;
    }
    if (x === 'ext') {
      ctx.op({ k: 'ext', part: d.p, col: d.v });
      setTimeout(redraw, 250);
      return;
    }
    if (x === 'buy') {
      const F0 = R.byId(R.FURN, S.sel);
      ctx.op({ k: 'buy', it: S.sel, col: S.col || undefined });
      ctx.toast &&
        ctx.toast(
          F0 && F0[7] === 'out'
            ? 'Bought! Place it outside with Build.'
            : 'Bought! It is in our storage. Place it with Decorate.',
        );
      return;
    }
    if (x === 'build') {
      ctx.act('build', { p: d.v });
      return;
    } // hammer + flying planks when you stand at the site
    if (x === 'seed') {
      ctx.op({ k: 'seeds', it: d.v });
      return;
    }
    if (x === 'unlock') {
      ctx.op({ k: 'unlock', it: d.v });
      ctx.toast && ctx.toast('Unlocked!');
      return;
    }
    if (x === 'wall' || x === 'floor') {
      ctx.op({ k: x, it: d.v, room: S.room === 2 || S.room === 3 ? S.room : undefined });
      setTimeout(redraw, 250);
      return;
    }
    if (x === 'tog') {
      S.pick = S.pick || {};
      S.pick[d.v] = !S.pick[d.v];
      redraw();
      return;
    }
    if (x === 'sellsel') {
      const us = Object.keys(S.pick || {}).filter(u => S.pick[u]);
      if (us.length) ctx.op({ k: 'sell', us });
      S.pick = {};
      return;
    }
    if (x === 'sellall') {
      const us = st.bag.map(i => i.u);
      if (us.length) ctx.op({ k: 'sell', us });
      S.pick = {};
      return;
    }
    if (x === 'claim') {
      ctx.act('claim', { i: +d.v });
      return;
    }
    if (x === 'wgoal') {
      ctx.op({ k: 'wgoal', i: +d.v });
      ctx.toast && ctx.toast('Weekly goal done! Tokens added.');
      setTimeout(redraw, 250);
      return;
    }
    if (x === 'pl') {
      ctx.act('pl', { a: d.v });
      return;
    }
    if (x === 'hall') {
      S.hall = d.v;
      redraw();
      return;
    }
    if (x === 'lavi') {
      ctx.act('lavi', { a: d.v });
      return;
    }
    if (x === 'plant') {
      ctx.act('plant', { f: d.v, col: d.c });
      return;
    }
    if (x === 'move') {
      ctx.act('deco', { u: d.v });
      return;
    }
    if (x === 'pickmode') {
      ctx.act('pickmode', {});
      return;
    }
    if (x === 'store') {
      ctx.act('store', {});
      return;
    }
    if (x === 'open') {
      ctx.op({ k: 'open', u: d.v });
      return;
    }
    if (x === 'send') {
      const to = S.to || (me === 'p1' ? 'p2' : 'p1');
      const note = (el.querySelector('#imnote') || {}).value || '';
      if (!S.gift && !note.trim()) return;
      ctx.op({ k: 'mail', u: S.gift || null, to, note: note.trim(), stamp: S.stamp || 'heart' });
      S.gift = null;
      S.tab = 'in';
      ctx.toast && ctx.toast('Sent! It is in the mailbox.');
      redraw();
      return;
    }
    if (x === 'gift') {
      S.gift = S.gift === d.v ? null : d.v;
      redraw();
      return;
    }
    if (x === 'stamp') {
      S.stamp = d.v;
      redraw();
      return;
    }
    if (x === 'to') {
      S.to = d.v;
      redraw();
      return;
    }
  };
  if (name === 'shop') {
    if (data && data.tab && S.tabFrom !== data) {
      S.tab = data.tab;
      S.tabFrom = data;
    } // the sell box opens on Sell
    S.tab = S.tab || 'furn';
    const tabs = [
      ['furn', 'Furniture'],
      ['out', 'Outside'],
      ['home', 'Walls & floors'],
      ['seeds', 'Seeds'],
      ['unl', 'Unlocks'],
      ['sell', `Sell (${st.bag.length})`],
    ];
    const stars = R.rating(st).n,
      locked = f => f[9] && stars < f[9];
    if (S.tab === 'furn' || S.tab === 'out') {
      // outdoor things have their own tab; the best ones need more island stars
      const L = R.FURN.filter(f => f[3] > 0 && (S.tab === 'out') === (f[7] === 'out'));
      if (S.sel && !L.some(f => f[0] === S.sel)) S.sel = null;
      S.sel = S.sel || L[0][0];
      const F = R.byId(R.FURN, S.sel);
      const sw = F[6] || (F[2][0] === '@' && !/^@o:/.test(F[2]) ? null : R.PAINT);
      if (sw && !sw.includes(S.col)) S.col = F[5] || '';
      const has = id => st.store.concat(st.placed, st.out || []).filter(x => x.it === id).length;
      const det = `<div class="idet"><div class="iv">${thumb(ctx, F[0])}</div><div style="flex:1"><h3>${F[1]}</h3><p>${tok(F[3])}${has(F[0]) ? ` · we have ${has(F[0])}` : ''}${locked(F) ? ` · <b style="color:#e7478f">needs ${'★'.repeat(F[9])} island</b>` : ''}</p>${sw ? `<div style="margin-top:8px">${swatches(sw, S.col, 'col')}</div>` : ''}</div></div>`;
      H(
        'Lavi Shop',
        tabs,
        det +
          (S.tab === 'out'
            ? `<div class="inote">Our island: ${'★'.repeat(stars)}<span style="opacity:.3">${'★'.repeat(5 - stars)}</span> · build, plant and decorate for more stars</div>`
            : '') +
          `<div class="ig">${L.map(f => `<button class="ic ${S.sel === f[0] ? 'sel' : ''} ${poor(f[3]) || locked(f) ? 'no' : ''}" data-x="sel" data-v="${f[0]}">${has(f[0]) ? '<span class="own">HAVE</span>' : ''}${locked(f) ? `<span class="own lock">${'★'.repeat(f[9])}</span>` : ''}${thumb(ctx, f[0])}<div>${f[1]}</div><div class="pr">${f[3]}</div></button>`).join('')}</div>`,
        `<span class="inote" style="flex:1">${S.tab === 'out' ? 'Buys go to storage. Place them outside with Build.' : 'Buys go to our storage. Place them inside the house.'}</span><button class="ibtn" data-x="buy" ${poor(F[3]) || locked(F) ? 'disabled' : ''}>Buy · ${F[3]}</button>`,
      );
    } else if (S.tab === 'home') {
      const row = (L, k, cur) =>
        L.map(
          w =>
            `<button class="ic ${cur === w[0] ? 'sel' : ''}" data-x="${k}" data-v="${w[0]}"><div class="iv" style="background:repeating-linear-gradient(90deg,${w[2]} 0 14px,${w[3]} 14px 22px)"></div><div>${w[1]}</div><div class="pr">${st.owned[w[0]] ? (cur === w[0] ? 'Using' : 'Use') : w[4]}</div></button>`,
        ).join('');
      H(
        'Lavi Shop',
        tabs,
        `<div class="inote">Wallpaper</div><div class="ig">${row(R.WALLS, 'wall', st.wall)}</div><div class="inote" style="margin-top:12px">Floor</div><div class="ig">${row(R.FLOORS, 'floor', st.floor)}</div>`,
      );
    } else if (S.tab === 'seeds') {
      H(
        'Lavi Shop',
        tabs,
        `<div class="inote">A bag has 3 seeds. Plant them in the garden, water once a day, and they bloom on the third day. Two colours side by side can make a new colour!</div>` +
          R.FLOWERS.map(
            f =>
              `<div class="irow"><div class="iv">${ICON.flower(R.FCOL[f[3][0]])}</div><div class="it">${f[1]} seeds<small>${f[3].join(', ')} · we have ${st.seeds[f[0]] || 0}</small></div><button class="ibtn g" data-x="seed" data-v="${f[0]}" ${poor(R.SEED_PRICE) ? 'disabled' : ''}>${R.SEED_PRICE}</button></div>`,
          ).join(''),
      );
    } else if (S.tab === 'unl') {
      H(
        'Lavi Shop',
        tabs,
        R.UNLOCKS.map(
          u =>
            `<div class="irow"><div class="iv" style="font-size:30px">${{ fireflies: '✨', kite: '🪁', pear: '🍐', peach: '🍑', cherry: '🍒', orange: '🍊', net: '🦋', rod: '🎣', room2: '🛏️' }[u[0]]}</div><div class="it">${u[1]}<small>${u[3]}</small></div>${st.unl[u[0]] ? `<span class="ibtn g" style="padding:8px 14px;font-size:16px">Have it</span>` : `<button class="ibtn" data-x="unlock" data-v="${u[0]}" ${poor(u[2]) ? 'disabled' : ''}>${u[2]}</button>`}</div>`,
        ).join(''),
      );
    } else {
      S.pick = S.pick || {};
      const tot = st.bag.reduce((a, i) => a + R.val(i), 0),
        sel = st.bag.filter(i => S.pick[i.u]);
      H(
        'Lavi Shop',
        tabs,
        `<div class="inote">Selling pays island tokens into our shared purse.</div>` +
          (st.bag.length
            ? `<div class="ig">${st.bag.map(i => `<button class="ic ${S.pick[i.u] ? 'sel' : ''}" data-x="tog" data-v="${i.u}"><div class="iv">${itemIcon(i)}</div><div>${esc(R.nameOf(i))}</div><div class="pr">${R.val(i)}</div></button>`).join('')}</div>`
            : `<div class="inote">Our basket is empty. Go fishing, shake trees, find shells and catch bugs!</div>`),
        `<button class="ibtn p" data-x="sellsel" ${sel.length ? '' : 'disabled'}>Sell ${sel.length || ''}</button><span style="flex:1"></span><button class="ibtn" data-x="sellall" ${st.bag.length ? '' : 'disabled'}>Sell all · ${tot}</button>`,
      );
    }
    return;
  }
  if (name === 'book') {
    S.tab = S.tab || 'fish';
    const cats = {
      fish: R.FISH,
      bug: R.BUGS,
      shell: R.SHELLS,
      gift: R.GIFTS,
      flower: null,
      fossil: R.FOSSILS,
      gem: R.GEMS,
    };
    const B = st.book[S.tab] || {};
    const count = k => Object.keys(st.book[k] || {}).length;
    const tabs = [
      ['fish', `Fish ${count('fish')}/${R.FISH.length}`],
      ['bug', `Bugs ${count('bug')}/${R.BUGS.length}`],
      ['flower', `Flowers ${count('flower')}`],
      ['shell', `Shells ${count('shell')}/${R.SHELLS.length}`],
      ['fossil', `Fossils ${count('fossil')}/${R.FOSSILS.length}`],
      ['gem', `Crystals ${count('gem')}/${R.GEMS.length}`],
      ['gift', `Lavi's gifts ${count('gift')}/${R.GIFTS.length}`],
    ];
    let list;
    if (S.tab === 'flower') {
      const all = [];
      for (const f of R.FLOWERS)
        for (const c of Object.keys(R.FCOL))
          all.push([f[0] + ':' + c, c[0].toUpperCase() + c.slice(1) + ' ' + f[1].toLowerCase(), c]);
      list = all.filter(x => B[x[0]] || R.FLOWERS.some(f => x[0] === f[0] + ':' + f[3][0]));
    } else list = cats[S.tab].map(x => [x[0], x[1]]);
    const ic = x =>
      S.tab === 'fish'
        ? ICON.fish(R.byId(R.FISH, x[0])[7])
        : S.tab === 'bug'
          ? ICON.bug(R.byId(R.BUGS, x[0])[5], R.byId(R.BUGS, x[0])[2])
          : S.tab === 'shell'
            ? ICON.shell(R.byId(R.SHELLS, x[0])[3], x[0])
            : S.tab === 'flower'
              ? ICON.flower(R.FCOL[x[2]])
              : S.tab === 'fossil'
                ? ICON.fossil(R.byId(R.FOSSILS, x[0])[3])
                : S.tab === 'gem'
                  ? ICON.gem(R.byId(R.GEMS, x[0])[3])
                  : ICON.gift();
    const sel = S.sel && B[S.sel] ? list.find(x => x[0] === S.sel) : null;
    let det = '';
    if (sel) {
      const e = B[sel[0]];
      const F = S.tab === 'fish' ? R.byId(R.FISH, sel[0]) : null;
      const when = F ? { m: 'mornings', d: 'daytime', e: 'evenings', n: 'nights' } : null;
      det = `<div class="idet"><div class="iv">${ic(sel)}</div><div><h3>${esc(sel[1])}</h3><p>Found by ${esc(nm(e.by))}${e.size ? ` · ${e.size} cm` : ''}${e.n > 1 ? ` · ${e.n} found` : ''}</p>${
        F
          ? `<p>📍 ${WHERE[F[2]] || F[2]} · ${F[3]
              .split('')
              .map(c => when[c])
              .join(', ')}</p><p>Sells for ${F[6]}</p>`
          : ''
      }</div></div>`;
    }
    H(
      'Our Book',
      tabs,
      det +
        `<div class="ig">${list
          .map(x => {
            const e = B[x[0]];
            return `<button class="ic ${S.sel === x[0] ? 'sel' : ''}" data-x="sel" data-v="${x[0]}"><div class="iv${e ? '' : ' unk'}">${ic(x)}</div><div>${e ? esc(x[1]) : '???'}</div><div style="font:500 12px Fredoka;color:${e ? '#8e63d2' : '#9a8aa8'}">${e ? 'by ' + esc(nm(e.by)) : S.tab === 'fish' ? WHERE[R.byId(R.FISH, x[0])[2]] || R.byId(R.FISH, x[0])[2] : S.tab === 'bug' && R.byId(R.BUGS, x[0])[6] ? 'Sunset Isle' : S.tab === 'shell' && R.byId(R.SHELLS, x[0])[4] ? 'Sunset Isle' : S.tab === 'gem' ? 'cave' : ''}</div></button>`;
          })
          .join('')}</div>`,
    );
    return;
  }
  if (name === 'tasks') {
    const d = R.dayKey(),
      L = R.tasksFor(d),
      T0 = (st.tasks[d] || {})[me] || { p: [0, 0, 0], c: [0, 0, 0] };
    S.tab = S.tab || (st.tut ? 'today' : 'first');
    const nE = R.nextEvent(d),
      evN = R.eventFor(d);
    const tabs = [].concat(st.tut ? [] : [['first', "Lavi's first day"]], [
      ['today', 'Today'],
      ['week', 'This week'],
      ['event', evN ? evN.icon + ' Event' : 'Events'],
      ['story', 'Island story'],
    ]);
    const GI = {
      fish: '🎣',
      bug: '🦋',
      fruit: '🍎',
      shell: '🐚',
      fossil: '🦴',
      flower: '🌸',
      sold: '🪙',
      newkind: '📖',
      picnic: '🧺',
      visitor: '🐾',
      race: '🏁',
      seek: '🙈',
    };
    if (S.tab === 'first' && !st.tut) {
      H(
        "Lavi's first day",
        tabs,
        `<div class="inote">Lavi will show you around. Do these five little things for a welcome gift: <b>a cat tower and 100 tokens</b>. A pink arrow points the way.</div>` +
          R.TUT.map(t => {
            const ok = R.tutDone(st, t[0]);
            return `<div class="irow"><div class="iv" style="font-size:28px">${t[2]}</div><div class="it">${t[1]}<small>${ok ? 'Done' : 'Not yet'}</small></div>${ok ? '<span class="ibtn g" style="padding:8px 14px;font-size:16px">✓</span>' : ''}</div>`;
          }).join(''),
        `<button class="ibtn" data-x="pl" data-v="tutskip">Skip the first day</button>`,
      );
      return;
    }
    if (S.tab === 'week') {
      const wk = R.weekKey(d),
        G = R.goalsFor(wk),
        W = (st.wk || {})[wk] || { p: [0, 0, 0], c: [0, 0, 0] };
      const left = 7 - ((new Date(d + 'T12:00:00').getDay() + 6) % 7);
      H(
        "This week's goals",
        tabs,
        `<div class="inote">Bigger goals for all of us together. New goals every Monday · ${left} day${left > 1 ? 's' : ''} left.</div>` +
          G.map(
            (g, i) =>
              `<div class="irow"><div class="iv" style="font-size:28px">${GI[g.k] || '⭐'}</div><div class="it">${g.txt}<small>${Math.min(W.p[i], g.n)}/${g.n} · ${g.pay} tokens</small><div class="ibar"><i style="width:${Math.min(100, (W.p[i] / g.n) * 100)}%"></i></div></div>${W.c[i] ? '<span class="ibtn g" style="padding:8px 14px;font-size:16px">Done</span>' : `<button class="ibtn" data-x="wgoal" data-v="${i}" ${W.p[i] >= g.n ? '' : 'disabled'}>Claim</button>`}</div>`,
          ).join(''),
      );
      return;
    }
    if (S.tab === 'event') {
      const E2 = (st.ev || {})[d] || {};
      const ids = Object.keys(ctx.names || {}).length ? Object.keys(ctx.names) : Object.keys(E2);
      const rows = evN
        ? ids
            .map(id => [id, E2[id] || 0])
            .sort((a, b) => b[1] - a[1])
            .map(
              ([id, v], i) =>
                `<div class="irow"><div class="iv" style="font-size:26px">${v && i === 0 ? '🏆' : '•'}</div><div class="it">${esc(nm(id))}<small>${v ? (evN.k === 'fish' ? 'Biggest fish ' + v + ' cm' : v + ' bug' + (v > 1 ? 's' : '')) : 'Nothing yet'}</small></div></div>`,
            )
            .join('')
        : '';
      const past = Object.keys(st.ev || {})
        .filter(k => k < d)
        .sort()
        .slice(-3)
        .reverse()
        .map(k => {
          const e = R.eventFor(k),
            V2 = st.ev[k],
            b = Math.max(...Object.values(V2));
          return `<div class="irow"><div class="iv" style="font-size:24px">${e ? e.icon : '🏆'}</div><div class="it">${e ? e.name : 'Contest'} · ${k.slice(5)}<small>Winner: ${Object.keys(
            V2,
          )
            .filter(x => V2[x] === b)
            .map(nm)
            .map(esc)
            .join(' and ')}</small></div></div>`;
        })
        .join('');
      H(
        'Events',
        tabs,
        (evN
          ? `<div class="inote"><b>${evN.icon} ${evN.name} today!</b> ${evN.txt}. The winner gets 200 tokens, everyone else 60. Prizes come the next morning.</div>${rows}`
          : `<div class="inote">No event today.</div>`) +
          (nE
            ? `<div class="inote" style="margin-top:10px">Next: <b>${nE.icon} ${nE.name}</b> in ${nE.inDays} day${nE.inDays > 1 ? 's' : ''} (${new Date(nE.day + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' })})</div>`
            : '') +
          (past ? `<div class="ish">Past winners</div>${past}` : ''),
      );
      return;
    }
    if (S.tab === 'story') {
      H(
        'Island story',
        tabs,
        `<div class="inote">Each step opens a new place on the island.</div>` +
          R.STORY.map(s0 => {
            const done = (st.story || {})[s0[0]],
              pr = R.storyProg(st, s0[0]);
            return `<div class="irow"><div class="iv" style="font-size:28px">${{ museum: '🏛️', cafe: '☕', show: '🌸' }[s0[0]]}</div><div class="it">${s0[1]}<small>${done ? 'Open! Find it on the map.' : `${s0[2]} · ${Math.min(pr, s0[3])}/${s0[3]}`}</small>${done ? '' : `<div class="ibar"><i style="width:${Math.min(100, (pr / s0[3]) * 100)}%"></i></div>`}</div>${done ? '<span class="ibtn g" style="padding:8px 14px;font-size:16px">Open</span>' : ''}</div>`;
          }).join(''),
      );
      return;
    }
    S.tab = 'today';
    H(
      "Today's tasks",
      tabs,
      `<div class="inote">New tasks every day, the same for both of you. Each task pays island tokens.</div>` +
        L.map(
          (t, i) =>
            `<div class="irow"><div class="iv" style="font-size:28px">${{ fish: '🎣', fruit: '🍎', shell: '🐚', water: '💧', bug: '🦋', pet: '💜', sell: '🪙', brush: '✨', plant: '🌱', yarn: '🧶' }[t.k]}</div><div class="it">${t.txt}<small>${Math.min(T0.p[i], t.n)}/${t.n} · ${t.pay} tokens</small><div class="ibar"><i style="width:${Math.min(100, (T0.p[i] / t.n) * 100)}%"></i></div></div>${T0.c[i] ? '<span class="ibtn g" style="padding:8px 14px;font-size:16px">Done</span>' : `<button class="ibtn" data-x="claim" data-v="${i}" ${T0.p[i] >= t.n ? '' : 'disabled'}>Claim</button>`}</div>`,
        ).join(''),
    );
    return;
  }
  if (name === 'lavi') {
    const d = R.dayKey(),
      brushed = (st.lavi.brush || {})[d],
      fish = st.bag.some(i => i.t === 'fish');
    H(
      'Lavi',
      null,
      `<div class="ibig"><button data-x="lavi" data-v="pet"><span>💜</span>Pet<small>She purrs</small></button><button data-x="lavi" data-v="brush"><span>✨</span>Brush<small>${brushed ? 'Already fluffy today' : 'Once a day'}</small></button><button data-x="lavi" data-v="yarn"><span>🧶</span>Yarn ball<small>She chases it</small></button><button data-x="lavi" data-v="treat" ${fish ? '' : 'disabled style="opacity:.5"'}><span>🐟</span>Treat<small>${fish ? 'Uses a fish from the basket' : 'Catch a fish first'}</small></button></div><button class="ibtn" style="width:100%;margin:10px 0 0" data-x="lavi" data-v="seek">🙈 Hide and seek · Lavi hides outside, find her!</button><div class="ish">Tricks</div><div class="itr">${R.TRICKS.map(
        t => {
          const e = R.trickOf(st, t[0]),
            known = e.n >= R.TRICK_N,
            today = e.d.includes(d);
          return `<button data-x="lavi" data-v="trick:${t[0]}" ${!known && today ? 'disabled' : ''}><span>${t[2]}</span>${t[1]}<small>${known ? 'Do it!' : today ? 'Practised today' : `Teach · ${e.n}/${R.TRICK_N}`}</small>${known ? '' : `<i class="idots">${[0, 1, 2].map(k => `<b class="${k < e.n ? 'on' : ''}"></b>`).join('')}</i>`}</button>`;
        },
      ).join(
        '',
      )}</div><div class="inote" style="text-align:center">Teach a trick one lesson a day. After 3 lessons she knows it. Lavi brings a little gift once a day too!</div>`,
    );
    return;
  }
  if (name === 'map') {
    // the island map
    const D = data && data.img ? data : S.mapD || {};
    S.mapD = D;
    const mk = (D.marks || [])
      .map(m =>
        m.me
          ? `<span class="imk me" style="left:${m.u * 100}%;top:${m.v * 100}%;background:${m.c}" title="${esc(m.lab)}">${esc(m.n)}</span>`
          : `<span class="imk${m.big ? ' big' : ''}" style="left:${m.u * 100}%;top:${m.v * 100}%" title="${esc(m.lab)}">${m.ic}${m.big ? `<em>${esc(m.lab)}</em>` : ''}</span>`,
      )
      .join('');
    H(
      D.title || 'Island map',
      null,
      `<div class="imap">${D.img ? `<img src="${D.img}" alt="">` : ''}${mk}</div>` +
        ((D.ready || []).length
          ? `<div class="ish">Ready now</div><div class="irdy">${D.ready.map(r => `<span>${esc(r)}</span>`).join('')}</div>`
          : `<div class="inote">Everything is done for now. Come back later!</div>`),
    );
    return;
  }
  if (name === 'museum') {
    // the island museum: one hall per kind
    S.hall = S.hall || 'fish';
    const HL = [
      ['fish', '🐟 Aquarium', R.FISH],
      ['bug', '🦋 Bug garden', R.BUGS],
      ['fossil', '🦴 Fossil hall', R.FOSSILS],
      ['shell', '🐚 Shells', R.SHELLS],
      ['gem', '💎 Crystals', R.GEMS],
    ];
    const tot = HL.reduce((a, h) => a + h[2].length, 0),
      got = HL.reduce((a, h) => a + Object.keys(st.book[h[0]] || {}).length, 0);
    const hl = HL.find(h => h[0] === S.hall);
    const B = st.book[S.hall] || {};
    const ic = x =>
      S.hall === 'fish'
        ? ICON.fish(x[7])
        : S.hall === 'bug'
          ? ICON.bug(x[5], x[2])
          : S.hall === 'shell'
            ? ICON.shell(x[3], x[0])
            : S.hall === 'gem'
              ? ICON.gem(x[3])
              : ICON.fossil(x[3]);
    H(
      'The island museum',
      null,
      `<div class="inote">Everything we found, on show. ${got}/${tot} in the museum.</div><div class="itabs" style="margin:0 0 8px">${HL.map(h => `<button class="${S.hall === h[0] ? 'on' : ''}" data-x="hall" data-v="${h[0]}">${h[1]} ${Object.keys(st.book[h[0]] || {}).length}/${h[2].length}</button>`).join('')}</div><div class="ibar" style="margin:0 0 10px"><i style="width:${(Object.keys(B).length / hl[2].length) * 100}%"></i></div><div class="ig">${hl[2]
        .map(x => {
          const e = B[x[0]];
          return `<div class="ic"><div class="iv${e ? '' : ' unk'}">${ic(x)}</div><div>${e ? esc(x[1]) : '???'}</div><div style="font:500 12px Fredoka;color:#8e63d2">${e ? 'by ' + esc(nm(e.by)) : ''}</div></div>`;
        })
        .join('')}</div>`,
    );
    return;
  }
  if (name === 'seeds') {
    const have = R.FLOWERS.filter(f => st.seeds[f[0]] > 0);
    H(
      'Plant seeds',
      null,
      have.length
        ? have
            .map(
              f =>
                `<div class="irow"><div class="iv">${ICON.flower(R.FCOL[f[3][0]])}</div><div class="it">${f[1]}<small>${st.seeds[f[0]]} seeds</small></div>${f[3].map(c => `<button class="ibtn" style="background:${hex(R.FCOL[c])};color:${c === 'white' || c === 'yellow' ? '#4a3560' : '#fff'};box-shadow:0 4px 0 #0003;padding:8px 12px;font-size:15px" data-x="plant" data-v="${f[0]}" data-c="${c}">${c}</button>`).join('')}</div>`,
            )
            .join('')
        : '<div class="inote">No seeds. Buy some at the Lavi Shop.</div>',
    );
    return;
  }
  /* one card per kind of thing in storage (×3), numbered names for placed copies, and walk-up picking */
  const PICKB = `<button class="ibtn" style="width:100%;margin:2px 0 10px" data-x="pickmode">✋ Walk up to a thing and pick it up</button>`;
  const groupL = L => {
    const m = new Map();
    for (const p of L) {
      const k = p.it + '|' + (p.col || '');
      const g = m.get(k);
      if (g) g.n++;
      else m.set(k, { u: p.u, it: p.it, n: 1, lab: name2(p.it) });
    }
    return [...m.values()];
  };
  const numL = L => {
    const c = {},
      k = {};
    for (const p of L) c[p.it] = (c[p.it] || 0) + 1;
    return L.map(p => {
      k[p.it] = (k[p.it] || 0) + 1;
      return { u: p.u, it: p.it, n: 1, lab: name2(p.it) + (c[p.it] > 1 ? ' ' + k[p.it] : '') };
    });
  };
  if (name === 'decorate') {
    S.tab = S.tab || 'store';
    const inStore = st.store.filter(x => (R.byId(R.FURN, x.it) || [])[7] !== 'out');
    const th = R.projOf(st, 'treehouse').done;
    const tabs = [
      ['store', `Storage (${inStore.length})`],
      ['placed', `In the rooms (${st.placed.length})`],
      ['home', 'Walls, floors & house'],
    ];
    if (S.tab === 'home') {
      const r2 = S.room === 2 && st.unl.room2,
        r3 = S.room === 3 && th;
      const cw = r3 ? st.wall3 || 'wlog' : r2 ? st.wall2 || st.wall : st.wall,
        cf = r3 ? st.floor3 || 'fhoney' : r2 ? st.floor2 || st.floor : st.floor;
      const row = (L, k, cur) =>
        L.filter(w => st.owned[w[0]] || w[0] === cur)
          .map(
            w =>
              `<button class="ic ${cur === w[0] ? 'sel' : ''}" data-x="${k}" data-v="${w[0]}"><div class="iv" style="background:repeating-linear-gradient(90deg,${w[2]} 0 14px,${w[3]} 14px 22px)"></div><div>${w[1]}</div></button>`,
          )
          .join('');
      const rooms =
        st.unl.room2 || th
          ? `<div class="itabs" style="margin:0 0 8px"><button class="${r2 || r3 ? '' : 'on'}" data-x="room" data-v="1">Living room</button>${st.unl.room2 ? `<button class="${r2 ? 'on' : ''}" data-x="room" data-v="2">Bedroom</button>` : ''}${th ? `<button class="${r3 ? 'on' : ''}" data-x="room" data-v="3">Treehouse</button>` : ''}</div>`
          : '';
      const E = st.ext || {},
        ext = [
          ['roof', 'Roof'],
          ['wall', 'Walls'],
          ['door', 'Door'],
          ['shut', 'Shutters'],
        ]
          .map(
            ([p, n]) =>
              `<div class="irow" style="align-items:center"><div class="it" style="min-width:80px">${n}</div>${swatches(R.EXT[p], E[p] || R.EXT[p][0], 'ext', `data-p="${p}"`)}</div>`,
          )
          .join('');
      H(
        'Decorate',
        tabs,
        rooms +
          `<div class="inote">Wallpaper</div><div class="ig">${row(R.WALLS, 'wall', cw)}</div><div class="inote" style="margin-top:10px">Floor</div><div class="ig">${row(R.FLOORS, 'floor', cf)}</div><div class="inote">Buy more at the Lavi Shop.</div><div class="inote" style="margin-top:14px"><b>Our house outside</b> (free to change)</div>${ext}`,
      );
      return;
    }
    const L = S.tab === 'store' ? groupL(inStore) : numL(st.placed);
    const TOURB =
      st.placed.length >= 4
        ? `<button class="ibtn g" style="width:100%;margin:2px 0 10px" data-x="pl" data-v="tour">🏠 Room tour · show off our room</button>`
        : '';
    H(
      'Decorate',
      tabs,
      TOURB +
        (S.tab === 'placed' && st.placed.length ? PICKB : '') +
        (L.length
          ? `<div class="inote">${S.tab === 'store' ? 'Tap a thing, then move it with the joystick. A puts it down, B turns it (8 ways).' : 'Or tap a thing to move it or put it away.'}</div><div class="ig">${L.map(p => `<button class="ic" data-x="move" data-v="${p.u}">${thumb(ctx, p.it)}<div>${esc(p.lab)}</div>${p.n > 1 ? `<em class="icnt">×${p.n}</em>` : ''}</button>`).join('')}</div>`
          : `<div class="inote">${S.tab === 'store' ? 'Storage is empty. Buy furniture at the Lavi Shop.' : 'Nothing placed yet.'}</div>`),
    );
    return;
  }
  if (name === 'moving') {
    const u = (data && data.u) || S.mu;
    S.mu = u;
    const it = u && st.placed.concat(st.store, st.out || []).find(x => x.u === u);
    const F = it && R.byId(R.FURN, it.it);
    const sw = F && (F[6] || (F[2][0] === '@' && !/^@o:/.test(F[2]) ? null : R.PAINT));
    H(
      'Moving',
      null,
      `<div class="inote">${F && F[7] === 'out' ? 'Move the ring on the grass with the joystick. Paths and fences join up.' : 'Move it with the joystick.'} <b>A</b> puts it down, <b>B</b> turns it.</div>${sw ? `<div class="inote" style="margin-top:6px">Colour</div>${swatches(sw, it.col, 'recol')}` : ''}`,
      `<button class="ibtn p" data-x="store">Put away</button><span style="flex:1"></span><button class="ibtn" data-x="close">Done</button>`,
    );
    return;
  }
  if (name === 'build') {
    // building together: place outdoor things, the shared projects, our island stars
    S.tab = S.tab || 'out';
    const outStore = st.store.filter(x => (R.byId(R.FURN, x.it) || [])[7] === 'out'),
      outP = st.out || [],
      r = R.rating(st),
      m = st.mats || { wood: 0, stone: 0 };
    const tabs = [
      ['out', `Outside things (${outStore.length})`],
      ['placed', `On the island (${outP.length})`],
      ['proj', 'Projects'],
      ['stars', 'Island stars'],
    ];
    if (S.tab === 'out' || S.tab === 'placed') {
      const L = S.tab === 'out' ? outStore : outP;
      const L2 = S.tab === 'out' ? groupL(L) : numL(L);
      H(
        'Build',
        tabs,
        L.length
          ? (S.tab === 'placed' ? PICKB : '') +
              `<div class="inote">${S.tab === 'out' ? 'Tap a thing, then move the ring on the grass with the joystick. A puts it down, B turns it (8 ways). Paths and fences keep coming one after another.' : 'Or tap a thing to move it, change its colour or put it away.'}</div><div class="ig">${L2.map(p => `<button class="ic" data-x="move" data-v="${p.u}">${thumb(ctx, p.it)}<div>${esc(p.lab)}</div>${p.n > 1 ? `<em class="icnt">×${p.n}</em>` : ''}</button>`).join('')}</div>`
          : `<div class="inote">${S.tab === 'out' ? 'Nothing to place. Buy paths, fences and garden things in the Lavi Shop (Outside tab).' : 'Nothing placed outside yet.'}</div>`,
      );
      return;
    }
    if (S.tab === 'proj') {
      const d = R.dayKey();
      const where = {
        treehouse: 'the big oak west of the river',
        slide: 'the treehouse',
        bridge: 'the oak north-west of the treehouse',
        gazebo: 'the flower meadow',
        lighthouse: 'the east beach',
        greenhouse: 'next to the garden',
      };
      H(
        'Build',
        tabs,
        `<div class="inote">We have <b>🪵 ${m.wood} wood</b> and <b>🪨 ${m.stone} stone</b>. Find driftwood on the beaches and stone piles under the cliffs. Bring them to a building sign.</div>` +
          R.PROJ.map(D => {
            const P0 = R.projOf(st, D[0]),
              need = D[3] && !R.projOf(st, D[3]).done,
              s0 = D[4][P0.s];
            return `<div class="irow"><div class="iv" style="font-size:30px">${{ treehouse: '🌳', slide: '🛝', bridge: '🌉', gazebo: '⛲', lighthouse: '🗼', greenhouse: '🌷' }[D[0]]}</div><div class="it">${D[1]}<small>${P0.done ? 'Finished! ✨' : need ? 'Finish the treehouse first' : `${s0[2]} · 🪵 ${P0.w}/${s0[0]} 🪨 ${P0.t}/${s0[1]}${P0.d === d ? ' · next part tomorrow' : ''}`}</small><small>📍 ${where[D[0]]} · part ${Math.min(P0.s + 1, D[4].length)} of ${D[4].length}</small><div class="ibar"><i style="width:${(P0.s / D[4].length) * 100}%"></i></div></div></div>`;
          }).join(''),
      );
      return;
    }
    const pts = [
      ['Paths', 0.5, 'each'],
      ['Fences + hedges', 0.7, 'each'],
      ['Garden things outside', 3, 'each'],
      ['Flowers growing', 1.5, 'each'],
      ['Furniture in the house', 1.2, 'each (up to 40)'],
      ['Each part of a project', 8, '+6 when finished'],
      ['Lavi Shop unlocks', 2, 'each'],
    ];
    H(
      'Build',
      tabs,
      `<div class="ibig1" style="text-align:center;font:600 34px Lilita,sans-serif;color:#ffb400;letter-spacing:4px">${'★'.repeat(r.n)}<span style="color:#e3d6ee">${'★'.repeat(5 - r.n)}</span></div><div class="inote" style="text-align:center">${r.p} island points${r.next ? ` · next star at ${r.next}` : ' · the top!'}</div>${r.next ? `<div class="ibar" style="margin:6px 20px 12px"><i style="width:${Math.min(100, (r.p / r.next) * 100)}%"></i></div>` : ''}<div class="ish">How our island earns points</div>${pts.map(([a, b, c]) => `<div class="irow"><div class="it">${a}<small>${b} points ${c}</small></div></div>`).join('')}<div class="ish">A gift at each new star</div>${Object.entries(
        R.STARPRIZE,
      )
        .map(
          ([n, z]) =>
            `<div class="irow"><div class="it">${'★'.repeat(+n)}<small>${z[0]} tokens + ${name2(z[1])}${(st.starp || {})[n] ? ' · got it ✓' : ''}</small></div></div>`,
        )
        .join('')}<div class="inote">More stars open new things in the Lavi Shop.</div>`,
    );
    return;
  }
  if (name === 'project') {
    const id = (data && data.p) || S.p;
    S.p = id;
    const D = R.byId(R.PROJ, id);
    if (!D) {
      el.innerHTML = '';
      return;
    }
    const P0 = R.projOf(st, id),
      m = st.mats || { wood: 0, stone: 0 },
      d = R.dayKey(),
      need = D[3] && !R.projOf(st, D[3]).done,
      s0 = D[4][P0.s];
    const helpers = Object.entries(P0.by || {})
      .map(([k, v]) => `${esc(nm(k))} ${v}`)
      .join(' · ');
    const can =
      !P0.done && !need && P0.d !== d && s0 && ((m.wood > 0 && P0.w < s0[0]) || (m.stone > 0 && P0.t < s0[1]));
    H(
      D[1],
      null,
      `<div class="inote">${D[2]}</div>${D[4].map((x, i) => `<div class="irow"><div class="iv" style="font-size:26px">${i < P0.s ? '✅' : i === P0.s ? '🔨' : '⬜'}</div><div class="it">${x[2]}<small>${x[0]} wood · ${x[1]} stone</small>${i === P0.s && !P0.done ? `<div class="ibar"><i style="width:${((P0.w + P0.t) / Math.max(1, x[0] + x[1])) * 100}%"></i></div><small>🪵 ${P0.w}/${x[0]} · 🪨 ${P0.t}/${x[1]}</small>` : ''}</div></div>`).join('')}
      <div class="inote">${P0.done ? 'Finished! ✨' : need ? 'Finish the treehouse first.' : P0.d === d ? 'We built a part today. It settles overnight: the next part can start tomorrow.' : `We have 🪵 ${m.wood} wood and 🪨 ${m.stone} stone.`}${helpers ? `<br>Built by ${helpers}` : ''}</div>`,
      P0.done
        ? `<span style="flex:1"></span><button class="ibtn" data-x="close">Done</button>`
        : `<span class="inote" style="flex:1">One part a day, built together.</span><button class="ibtn g" data-x="build" data-v="${id}" ${can ? '' : 'disabled'}>Add our wood + stone</button>`,
    );
    return;
  }
  if (name === 'mail') {
    S.tab = S.tab || 'in';
    const mine = st.mail
      .filter(m => m.to === me || m.to === 'all')
      .slice()
      .reverse();
    const unread = mine.filter(m => !m.open).length;
    const others = Object.keys(ctx.names || { p1: 1, p2: 1 }).filter(x => x !== me);
    S.to = S.to || others[0] || (me === 'p1' ? 'p2' : 'p1');
    const tabs = [
      ['in', `Inbox${unread ? ` (${unread})` : ''}`],
      ['send', 'Send a gift'],
      ['sent', 'Sent'],
    ];
    if (S.tab === 'in' || S.tab === 'sent') {
      const L =
        S.tab === 'in'
          ? mine
          : st.mail
              .filter(m => m.from === me)
              .slice()
              .reverse();
      H(
        'Mailbox',
        tabs,
        L.length
          ? L.map(
              m =>
                `<div class="irow"><div class="iv" style="font-size:30px">${m.open || S.tab === 'sent' ? '💌' : '✉️'}</div><div class="it">${S.tab === 'in' ? 'From ' + esc(nm(m.from)) : 'To ' + esc(nm(m.to))}${m.note ? `<small>“${esc(m.note)}”</small>` : ''}${m.thing ? `<small>${m.open || S.tab === 'sent' ? '🎁 ' + esc(m.thing.t ? R.nameOf(m.thing) : name2(m.thing.it)) : '🎁 a present inside'}</small>` : ''}</div>${S.tab === 'in' && !m.open ? `<button class="ibtn" data-x="open" data-v="${m.u}">Open</button>` : ''}</div>`,
            ).join('')
          : `<div class="inote">${S.tab === 'in' ? 'No letters yet.' : 'Nothing sent yet.'}</div>`,
      );
    } else {
      const things = st.bag
        .map(i => ({ u: i.u, html: itemIcon(i), n: R.nameOf(i) }))
        .concat(st.store.map(i => ({ u: i.u, html: thumb(ctx, i.it), n: name2(i.it) })));
      H(
        'Mailbox',
        tabs,
        `<div class="inote">To</div><div class="itabs" style="padding:0 0 8px">${others.map(x => `<button class="${S.to === x ? 'on' : ''}" data-x="to" data-v="${x}">${esc(nm(x))}</button>`).join('')}</div><input id="imnote" type="text" maxlength="60" placeholder="A little note (you can leave it empty)"><div class="inote">Stamp</div><div class="itabs" style="padding:0 0 8px">${['heart', 'star', 'paw', 'flower'].map(s => `<button class="${(S.stamp || 'heart') === s ? 'on' : ''}" data-x="stamp" data-v="${s}">${{ heart: '💜', star: '⭐', paw: '🐾', flower: '🌸' }[s]}</button>`).join('')}</div><div class="inote">Put something in (from the basket or storage)</div><div class="ig">${things.map(t => `<button class="ic ${S.gift === t.u ? 'sel' : ''}" data-x="gift" data-v="${t.u}"><div class="iv">${t.html}</div><div>${esc(t.n)}</div></button>`).join('') || '<div class="inote">Nothing to send yet.</div>'}</div>`,
        `<span style="flex:1"></span><button class="ibtn" data-x="send">Send</button>`,
      );
    }
    return;
  }
  if (name === 'bag') {
    H(
      'Our basket',
      null,
      st.bag.length
        ? `<div class="ig">${st.bag.map(i => `<div class="ic"><div class="iv">${itemIcon(i)}</div><div>${esc(R.nameOf(i))}</div><div style="font:500 12px Fredoka;color:#8e63d2">by ${esc(nm(i.by))}</div></div>`).join('')}</div><div class="inote">Sell at the Lavi Shop. The basket holds ${R.BAGMAX}.</div>`
        : `<div class="inote">Empty. Go fishing, shake trees, find shells and catch bugs!</div>`,
    );
    return;
  }
  el.innerHTML = '';
}
