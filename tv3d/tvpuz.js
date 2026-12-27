/* Made by tools/one-phone-screens.js from public/games/tvpuz.js. Do not edit here. */
/* Word Search and Crossword on the TV. TV: the puzzle big. Phones: your own grid / the clues. */
(function () {
  const { esc } = L;
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  const CSS = `
html.ingame:has(.pztv) #stage{top:0;padding:0}
html.ingame:has(.pztv) .tvtop,html.ingame:has(.pztv) #host,html.ingame:has(.pztv) #bubble{display:none!important}
.pztv{position:absolute;inset:0;overflow:hidden;font-family:"Lavi Text",ui-rounded,system-ui,sans-serif;color:#fff;background:linear-gradient(160deg,#2B3F8F,#1A2459)}
.pztv::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 30% 40%,rgba(255,255,255,.12),transparent 60%),radial-gradient(rgba(255,255,255,.07) 2px,transparent 2.5px) 0 0/34px 34px}
.pztv.xw{background:linear-gradient(160deg,#1F6B5A,#0F3A33)}
.pztv .pzst{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform:translate(-50%,-50%) scale(var(--gs,.6667))}
.pztv .pzbd{position:absolute;left:70px;top:70px;width:940px;height:940px;display:grid;place-items:center}
.pztv .wsg{position:relative;display:grid;grid-template-columns:repeat(12,72px);grid-auto-rows:72px;padding:22px;border-radius:36px;background:#FFFDF6;border:7px solid #1E2233;box-shadow:0 14px 0 #1E2233,0 34px 60px rgba(0,0,0,.45)}
.pztv .wsg i{display:grid;place-items:center;font-style:normal;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:44px;color:#1E2233;position:relative;z-index:1}
.pztv .wsg svg{position:absolute;left:22px;top:22px;width:864px;height:864px;z-index:0;overflow:visible}
.pztv .wsg svg line{stroke-linecap:round;stroke-width:58px;opacity:.55}
.pztv .wsg svg line.new{animation:pzpop .7s ease-out}
@keyframes pzpop{0%{stroke-width:90px;opacity:1}100%{stroke-width:58px;opacity:.55}}
.pztv .pzside{position:absolute;right:56px;top:56px;width:800px;display:flex;flex-direction:column;gap:18px}
.pztv .pzttl{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:66px;line-height:1;color:#FFC1DA;text-shadow:0 6px 0 #10152E}
.pztv .pzsub{font-size:30px;font-weight:900;color:#E6ECFF;margin-top:-4px;display:flex;justify-content:space-between}
.pztv .pzsub b{font-family:"Lavi Display",ui-rounded,sans-serif;color:#FFC1DA}
.pztv .pzpl{display:flex;flex-wrap:wrap;gap:12px}
.pztv .pzp{display:flex;align-items:center;gap:12px;padding:10px 18px 10px 10px;border-radius:40px;background:rgba(10,15,40,.6);border:5px solid var(--pc)}
:root .pztv .pzp .av{width:60px!important;height:60px!important;border-radius:50%;background:#fff}
.pztv .pzp b{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:34px;max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pztv .pzp span{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:40px;color:#FFC1DA;min-width:34px;text-align:right}
.pztv .wsw{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;padding:20px 24px;border-radius:28px;background:rgba(10,15,40,.55)}
.pztv .wsw div{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:40px;letter-spacing:2px;padding:6px 16px;border-radius:18px;color:#fff}
.pztv .wsw div.f{background:var(--pc);color:#1E2233;text-decoration:line-through;text-decoration-thickness:4px}
.pztv .pzmsg{padding:18px 24px;border-radius:26px;background:#10152E;border-bottom:7px solid #F2559A;font-size:34px;font-weight:900;text-align:center}
.pztv .xwg{display:grid;gap:8px;padding:22px;border-radius:30px;background:#1E2233;box-shadow:0 14px 0 #0b0f1f,0 34px 60px rgba(0,0,0,.45)}
.pztv .xwg i{position:relative;width:160px;height:160px;border-radius:12px;background:#FFFDF6;display:grid;place-items:center;font-style:normal;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:100px;color:var(--pc,#1E2233)}
.pztv .xwg i.blk{background:transparent}
.pztv .xwg i.new{animation:pzcell .8s ease-out}
@keyframes pzcell{0%{transform:scale(1.18);background:#FFC1DA}100%{transform:scale(1)}}
.pztv .xwg i small{position:absolute;left:10px;top:6px;font-family:"Lavi Text",ui-rounded,sans-serif;font-weight:900;font-size:30px;color:#1E2233}
.pztv .xwc{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.pztv .xwc h3{margin:0 0 8px;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:40px;color:#FFC1DA}
.pztv .xwc div.c{display:flex;gap:12px;align-items:baseline;font-size:30px;font-weight:800;line-height:1.2;padding:8px 12px;border-radius:14px;margin-bottom:6px;background:rgba(0,0,0,.25)}
.pztv .xwc div.c b{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:32px;color:#FFC1DA;min-width:34px}
.pztv .xwc div.c.s{background:var(--pc);color:#1E2233}
.pztv .xwc div.c.s b{color:#1E2233} /* readable on the pink stage */ .pztv .pzmsg{background:#2A2D3A!important;color:#fff!important;border-bottom-color:#F2559A!important} .pztv .pzsub{color:#B04A7A!important}.pztv .pzsub b{color:#C2337A!important} .pztv .wsw{background:#2A2D3A!important} .pztv .xwc div.c:not(.s){background:#fff!important;color:#2A2D3A!important;box-shadow:0 2px 8px rgba(176,74,122,.14)} .pztv .xwc h3{color:#C2337A!important} 

.pzph{display:flex;flex-direction:column;gap:10px;align-items:stretch}
.pzph .pzpill{padding:10px 12px;border-radius:14px;background:#F4F0FA;font-weight:900;text-align:center;font-size:17px;display:flex;justify-content:space-between;gap:8px}
.pzph .pzpill.go{background:#FFC1DA}
.pzph .wsp{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:0;padding:6px;border-radius:14px;background:#FFFDF6;border:3px solid #1E2233;touch-action:none;user-select:none;-webkit-user-select:none;position:relative}
.pzph .wsp i{aspect-ratio:1;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:clamp(14px,4.6vw,22px);color:#1E2233;border-radius:50%;background:var(--bg,transparent)}
.pzph .wsp i.sel{background:#FFE070!important}
.pzph .wsl{display:flex;flex-wrap:wrap;gap:6px}
.pzph .wsl span{padding:5px 10px;border-radius:12px;background:#EEF0F8;font-weight:900;font-size:14px;letter-spacing:1px}
.pzph .wsl span.f{background:var(--pc);text-decoration:line-through;opacity:.8}
.pzph .xwp{display:grid;gap:3px;margin:0 auto;padding:6px;border-radius:12px;background:#1E2233}
.pzph .xwp i{width:44px;height:44px;border-radius:6px;background:#fff;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:24px;color:var(--pc,#1E2233);position:relative}
.pzph .xwp i.blk{background:transparent}
.pzph .xwp i.hi{background:#FFF2C2}
.pzph .xwp i small{position:absolute;left:3px;top:1px;font-size:10px;color:#1E2233}
.pzph .xwl{display:flex;flex-direction:column;gap:6px}
.pzph .xwl button{display:flex;gap:10px;text-align:left;padding:10px 12px;border-radius:14px;border:3px solid #E3E0EE;background:#fff;font-size:16px;font-weight:800;color:#1E2233}
.pzph .xwl button b{min-width:34px;color:#7A5CFF}
.pzph .xwl button.on{border-color:#FFB21A;background:#FFF9D6}
.pzph .xwl button.s{background:var(--pc);opacity:.55;border-color:transparent}
.pzph .xwin{display:flex;gap:8px}
.pzph .xwin input{flex:1;min-width:0;font-size:24px;font-weight:900;letter-spacing:4px;text-transform:uppercase;padding:10px 12px;border-radius:14px;border:3px solid #1E2233}
.pzph .xwin button{font-size:18px;font-weight:900;padding:0 18px;border-radius:14px;border:0;background:#22A653;color:#fff}
.pzph .xwbad{color:#E5322B;font-weight:900;text-align:center;font-size:15px}
.pzph h3{margin:6px 0 0;font-size:16px}
.pzend{display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px 16px;text-align:center}.pzend b{font-size:30px;font-weight:900}.pzend span{font-size:17px;opacity:.8}
`;
  if (!document.getElementById('pzcss')) {
    const st = document.createElement('style');
    st.id = 'pzcss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function fit(el) {
    const g = el.querySelector('.pztv');
    if (g && g.clientWidth)
      g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
  }
  addEventListener('resize', () => {
    const g = document.querySelector('.pztv');
    g && fit(g.parentNode);
  });
  const left = dl => {
    const s = Math.max(0, Math.ceil((dl - (L.now ? L.now() : Date.now())) / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  const pzTk = () => {
    document.querySelectorAll('[data-pzdl]').forEach(e => {
      const t = left(+e.dataset.pzdl);
      if (e.textContent !== t) e.textContent = t;
    });
  };
  setInterval(pzTk, 250);
  /* a redrawn clock is filled in the same frame, it blinked before */ try {
    new MutationObserver(() => {
      let u = 0;
      for (const e of document.querySelectorAll('[data-pzdl]'))
        if (!e.__sy) {
          e.__sy = 1;
          u = 1;
        }
      if (u)
        try {
          pzTk();
        } catch (error) {
          report(error);
        }
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (error) {
    report(error);
  }
  const players = (S, p) =>
    `<div class="pzpl">${p.P.map(s => `<div class="pzp" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b><span>${p.scores[s]}</span></div>`).join('')}</div>`;
  function tvWs(el, S, p) {
    const n = p.n,
      Z = 72,
      ctr = i => [(i % n) * Z + Z / 2, Math.floor(i / n) * Z + Z / 2];
    const lines =
      p.words
        .filter(w => p.found[w.w])
        .map(w => {
          const [x1, y1] = ctr(w.cells[0]),
            [x2, y2] = ctr(w.cells[w.cells.length - 1]);
          return `<line class="${p.last && p.last.w === w.w ? 'new' : ''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${colOf(S, p.found[w.w])}"/>`;
        })
        .join('') +
      (p.hint && p.phase === 'play'
        ? (([hx, hy]) => `<circle class="wshint" cx="${hx}" cy="${hy}" r="32"/>`)(ctr(p.hint.i))
        : '') +
      (p.phase === 'end'
        ? p.words
            .filter(w => !p.found[w.w])
            .map(w => {
              const [x1, y1] = ctr(w.cells[0]),
                [x2, y2] = ctr(w.cells[w.cells.length - 1]);
              return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#B9B2C6"/>`;
            })
            .join('')
        : '');
    const cells = p.grid
      .split('')
      .map(c => `<i>${c}</i>`)
      .join('');
    const nf = Object.keys(p.found).length;
    const msg =
      p.phase === 'play'
        ? p.hint
          ? `Hint: <b style="color:#FFD447">${p.hint.w}</b> starts at the circle`
          : p.last
            ? `${nm(S, p.last.by)} found <b style="color:#FFD447">${p.last.w}</b>!`
            : 'Drag across a word on your phone'
        : '';
    paint(
      el,
      `<div class="pztv"><div class="pzst"><div class="pzbd"><div class="wsg"><svg viewBox="0 0 864 864">${lines}</svg>${cells}</div></div>
      <div class="pzside"><div><div class="pzttl">Word Search</div><div class="pzsub"><span>${esc(p.theme)} · ${nf} of ${p.words.length} found</span>${p.phase === 'play' ? `<b data-pzdl="${p.dl}">${left(p.dl)}</b>` : ''}</div></div>${players(S, p)}
      <div class="wsw">${p.words.map(w => `<div class="${p.found[w.w] ? 'f' : ''}" style="--pc:${p.found[w.w] ? colOf(S, p.found[w.w]) : '#fff'}">${w.w}</div>`).join('')}</div>${msg ? `<div class="pzmsg">${msg}</div>` : ''}</div></div></div>`,
    );
    fit(el);
  }
  function tvXw(el, S, p) {
    const nums = {};
    p.words.forEach(w => (nums[w.cells[0]] = w.n));
    const lastCells = new Set(p.last && p.last.ok ? (p.words.find(w => w.id === p.last.id) || {}).cells || [] : []);
    const cells = Array.from({ length: p.R * p.C }, (_, i) =>
      p.block.includes(i)
        ? '<i class="blk"></i>'
        : `<i class="${lastCells.has(i) ? 'new' : ''}" style="--pc:${p.cellBy[i] ? colOf(S, p.cellBy[i]) : '#1E2233'}">${nums[i] ? `<small>${nums[i]}</small>` : ''}${p.fill[i] || ''}</i>`,
    ).join('');
    const clue = w =>
      `<div class="c ${w.by ? 's' : ''}" style="--pc:${w.by ? colOf(S, w.by) : '#fff'}"><b>${w.n}</b><span>${esc(w.cl)}</span></div>`;
    const lw = p.last && p.words.find(w => w.id === p.last.id),
      lab = lw ? `${lw.n} ${lw.d ? 'Down' : 'Across'}` : '';
    const msg =
      p.phase === 'play'
        ? p.last
          ? p.last.ok
            ? `${nm(S, p.last.by)} got ${lab}!`
            : `Not quite, ${nm(S, p.last.by)}. Try ${lab} again`
          : 'Pick a clue on your phone and type the answer'
        : '';
    const solved = p.words.filter(w => w.by).length;
    paint(
      el,
      `<div class="pztv xw"><div class="pzst"><div class="pzbd"><div class="xwg" style="grid-template-columns:repeat(${p.C},160px)">${cells}</div></div>
      <div class="pzside"><div><div class="pzttl">Crossword</div><div class="pzsub"><span>Solve it together · ${solved} of ${p.words.length}</span>${p.phase === 'play' ? `<b data-pzdl="${p.dl}">${left(p.dl)}</b>` : ''}</div></div>${players(S, p)}
      <div class="xwc"><div><h3>Across</h3>${p.words
        .filter(w => !w.d)
        .map(clue)
        .join('')}</div><div><h3>Down</h3>${p.words
        .filter(w => w.d)
        .map(clue)
        .join('')}</div></div>${msg ? `<div class="pzmsg">${msg}</div>` : ''}</div></div></div>`,
    );
    fit(el);
  }
  let drag = null;
  const X = { pick: null, txt: '' };
  function phWs(S, p, me) {
    const own = {};
    p.words.forEach(w => {
      if (p.found[w.w]) w.cells.forEach(i => (own[i] = colOf(S, p.found[w.w])));
    });
    const mine = p.scores[me] || 0,
      nf = Object.keys(p.found).length;
    return `<div class="pzpill go"><span>${esc(p.theme)} · you found ${mine}</span><span data-pzdl="${p.dl}">${left(p.dl)}</span></div>
      <div class="wsp" data-pzg="1">${p.grid
        .split('')
        .map(
          (c, i) =>
            `<i data-ci="${i}"${p.hint && p.hint.i === i ? ' class="hnt"' : ''} style="${own[i] ? `--bg:color-mix(in srgb,${own[i]} 55%,#fff)` : ''}">${c}</i>`,
        )
        .join('')}</div>
      <div class="hs" style="text-align:center;font-size:13px">${p.miss && p.miss[me] && p.miss[me] === p.k ? '<b style="color:#C2185B">Not one of the words. Try again</b>' : p.hint ? `<b>Hint: ${p.hint.w} starts at the ringed letter</b>` : `Drag across a word: across, down or slanted. ${nf} of ${p.words.length} found`}</div>
      <div class="wsl">${p.words.map(w => `<span class="${p.found[w.w] ? 'f' : ''}" style="--pc:${p.found[w.w] ? colOf(S, p.found[w.w]) : '#eee'}">${w.w}</span>`).join('')}</div>`;
  }
  function phXw(S, p, me) {
    const nums = {};
    p.words.forEach(w => (nums[w.cells[0]] = w.n));
    if (X.pick != null && (p.words.find(w => w.id === X.pick) || {}).by) {
      X.pick = null;
      X.txt = '';
    }
    const pw = p.words.find(w => w.id === X.pick),
      hi = new Set(pw ? pw.cells : []);
    const grid = `<div class="xwp" style="grid-template-columns:repeat(${p.C},44px)">${Array.from({ length: p.R * p.C }, (_, i) => (p.block.includes(i) ? '<i class="blk"></i>' : `<i class="${hi.has(i) ? 'hi' : ''}" style="--pc:${p.cellBy[i] ? colOf(S, p.cellBy[i]) : '#1E2233'}">${nums[i] ? `<small>${nums[i]}</small>` : ''}${p.fill[i] || ''}</i>`)).join('')}</div>`;
    const bad =
      p.wrong && p.wrong[me] && pw && p.wrong[me].id === pw.id
        ? `<div class="xwbad">${esc(p.wrong[me].txt)} isn't it. Try again</div>`
        : '';
    const box = pw
      ? `<div class="pzpill go"><span>${pw.n} ${pw.d ? 'Down' : 'Across'}: ${esc(pw.cl)}</span><span>${pw.len} letters</span></div><div class="xwin"><input id="pzin" maxlength="${pw.len}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${pw.cells.map(i => p.fill[i] || '_').join('')}"><button data-a="pz" data-v='{"a":"send"}'>Send</button></div>${bad}`
      : '<div class="pzpill go"><span>Tap a clue, then type the answer</span></div>';
    const list = d =>
      p.words
        .filter(w => w.d === d)
        .map(
          w =>
            `<button class="${w.by ? 's' : ''} ${w.id === X.pick ? 'on' : ''}" style="--pc:${w.by ? colOf(S, w.by) : '#fff'}" data-a="pz" data-v='{"a":"pick","id":${w.id}}' ${w.by ? 'disabled' : ''}><b>${w.n}</b><span>${esc(w.cl)}</span></button>`,
        )
        .join('');
    return `${grid}${box}<h3>Across</h3><div class="xwl">${list(0)}</div><h3>Down</h3><div class="xwl">${list(1)}</div>`;
  }
  function afterPaint() {
    const i = document.getElementById('pzin');
    if (i) {
      i.value = X.txt;
      if (X.focus) {
        i.focus();
        X.focus = false;
      }
    }
  }
  document.addEventListener('input', e => {
    if (e.target && e.target.id === 'pzin') X.txt = e.target.value.toUpperCase();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'pzin') {
      e.preventDefault();
      sendXw();
    }
  });
  function sendXw() {
    if (X.pick == null || !X.txt.trim()) return;
    L.g('solve', { id: X.pick, txt: X.txt });
    X.txt = '';
    X.focus = true;
    const i = document.getElementById('pzin');
    if (i) {
      i.value = '';
      i.focus();
    }
    L.buzz && L.buzz(15);
  }
  // word search drag (pointer events on the page, so a repaint mid-drag doesn't lose it)
  const cellAt = (x, y) => {
    const e = document.elementFromPoint(x, y);
    return e && e.closest && e.closest('[data-ci]');
  };
  function selLine(a, b) {
    const n = 12,
      r0 = Math.floor(a / n),
      c0 = a % n,
      r1 = Math.floor(b / n),
      c1 = b % n,
      dr = r1 - r0,
      dc = c1 - c0;
    let R = r1,
      C = c1;
    if (dr && dc && Math.abs(dr) !== Math.abs(dc)) {
      if (Math.abs(dr) > 2 * Math.abs(dc)) C = c0;
      else if (Math.abs(dc) > 2 * Math.abs(dr)) R = r0;
      else {
        const m = Math.min(Math.abs(dr), Math.abs(dc));
        R = r0 + Math.sign(dr) * m;
        C = c0 + Math.sign(dc) * m;
      }
    }
    const sr = Math.sign(R - r0),
      sc = Math.sign(C - c0),
      Ln = Math.max(Math.abs(R - r0), Math.abs(C - c0)) + 1;
    return Array.from({ length: Ln }, (_, i) => (r0 + sr * i) * n + c0 + sc * i);
  }
  function showSel(cells) {
    document.querySelectorAll('.wsp i.sel').forEach(e => e.classList.remove('sel'));
    (cells || []).forEach(i => {
      const e = document.querySelector(`.wsp [data-ci="${i}"]`);
      e && e.classList.add('sel');
    });
  }
  document.addEventListener(
    'pointerdown',
    e => {
      const c = e.target.closest && e.target.closest('.wsp [data-ci]');
      if (!c) return;
      e.preventDefault();
      drag = { a: +c.dataset.ci, cells: [+c.dataset.ci] };
      showSel(drag.cells);
    },
    { passive: false },
  );
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const c = cellAt(e.clientX, e.clientY);
    if (!c) return;
    drag.cells = selLine(drag.a, +c.dataset.ci);
    showSel(drag.cells);
  });
  const up = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (d.cells.length > 1) {
      L.g('find', { s: d.cells[0], e: d.cells[d.cells.length - 1] });
      L.buzz && L.buzz(12);
    }
    setTimeout(() => showSel(null), 250);
  };
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  const TT = { tvws: 'Word Search', tvxw: 'Crossword' };
  function mk(key) {
    const G = {
      title: TT[key],
      hideHost: true,
      noBubble: true,
      noLeadBan: true,
      tv(el, S) {
        const p = S.pub;
        if (p) {
          (key === 'tvws' ? tvWs : tvXw)(el, S, p);
          const l = p.last,
            wd = l && l.ok !== false && p.words.find(w => (key === 'tvws' ? w.w === l.w : w.id === l.id)),
            k = wd && p.phase === 'play' ? p.gid + ':' + (wd.w || wd.id) : '';
          const n = performance.now();
          if (k && el.__hop !== k) {
            el.__hop = k;
            el.__ht = n;
          }
          const g = el.querySelector('.wsg,.xwg'),
            el0 = n - el.__ht;
          if (k && g && el0 < 700 + wd.cells.length * 85 && el.__hg !== g) {
            el.__hg = g;
            const is = el.querySelectorAll(key === 'tvws' ? '.wsg i' : '.xwg i'),
              col = colOf(S, l.by);
            if (is.length >= wd.cells.length)
              wd.cells.forEach((c, j) => {
                const e = is[c];
                if (e && e.animate) {
                  e.style.position = 'relative';
                  e.style.zIndex = 5;
                  e.animate(
                    [
                      { transform: 'none' },
                      { transform: 'translateY(-26px) scale(1.45) rotate(-7deg)', color: col, offset: 0.4 },
                      { transform: 'translateY(4px) scale(.94)', offset: 0.75 },
                      { transform: 'none' },
                    ],
                    { duration: 620, delay: j * 85, easing: 'ease-out' },
                  ).currentTime = el0;
                }
              });
          }
        }
      },
      ph(el, S) {
        const p = S.pub,
          me = L.seat;
        if (!p) return;
        if (!p.P.includes(me))
          return paint(el, `<div class="cxwait pzend"><b>Watch the TV</b><span>${TT[key]} is on</span></div>`);
        if (p.phase === 'end' || p.over) {
          const w = p.over && p.over.winner;
          return paint(
            el,
            `<div class="cxwait pzend">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You win!' : w === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`,
          );
        }
        const h = `<div class="pzph"><h1 class="h" style="margin:0">${TT[key]}</h1>${key === 'tvws' ? phWs(S, p, me) : phXw(S, p, me)}</div>`;
        if (paint(el, h) !== false && key === 'tvxw') afterPaint();
        if (drag) showSel(drag.cells);
      },
      act(a, b) {
        if (a !== 'pz') return;
        let v = null;
        try {
          v = JSON.parse(b.dataset.v);
        } catch (error) {
          report(error);
        }
        if (!v) return;
        if (v.a === 'pick') {
          X.pick = v.id;
          X.txt = '';
          X.focus = true;
          const el = b.closest('.pzph');
          if (el && el.parentNode) {
            el.parentNode.__hk = null;
            G.ph(el.parentNode, L.state);
          }
          return;
        }
        if (v.a === 'send') {
          const i = document.getElementById('pzin');
          if (i) X.txt = i.value.toUpperCase();
          sendXw();
          const el = b.closest('.pzph');
          if (el && el.parentNode) {
            el.parentNode.__hk = null;
            G.ph(el.parentNode, L.state);
          }
        }
      },
    };
    return G;
  }
  for (const k of Object.keys(TT)) L.game(k, mk(k));
})();
(function () {
  try {
    if (document.getElementById('look-tvpuz')) return;
    var st = document.createElement('style');
    st.id = 'look-tvpuz';
    st.textContent =
      'html.tv .pztv{background:radial-gradient(ellipse at 40% 35%,#FFFFFF,#FFF0F6 45%,#FFDCEA)!important;color:#2A2D3A!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
(function () {
  try {
    if (document.getElementById('ptc-puz')) return;
    var st = document.createElement('style');
    st.id = 'ptc-puz';
    st.textContent =
      '.pztv .wshint{fill:none;stroke:#F2559A;stroke-width:7px;transform-box:fill-box;transform-origin:center;animation:ptcring 1.1s ease-in-out infinite}@keyframes ptcring{50%{transform:scale(1.14)}}.pzph .wsp i.hnt{box-shadow:inset 0 0 0 3px #F2559A}.pztv .xwc div.c.s,.pztv .wsw div.f{background:color-mix(in srgb,var(--pc) 45%,#fff)!important;color:#1E2233!important}.pztv .pzp{background:#fff!important;color:#2A2D3A}.pztv .pzp span{color:#C2337A!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (error) {
    report(error);
  }
})();
