/* hang-tv-p1 Hangman on the TV (Dec 3), balloon version, 1-6 players. TV: the phrase as letter tiles, the category, six balloons
   holding up a present (a wrong guess pops one), the letters tried, and everyone's points. Phones: on your turn pick a letter or solve. */
(function () {
  const { esc } = L;
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const isBot = (S, s) => !!(S.seats && S.seats[s] && S.seats[s].bot);
  const BAL = ['#FF4F7B', '#FFB627', '#3FC1FF', '#7ED957', '#B57BFF', '#FF7A3D'];
  const CSS = `
/* swfont-p2 */@font-face{font-family:"SW Display";src:url(fonts/FredokaSB.woff2) format("woff2");font-display:swap;size-adjust:96%;ascent-override:95%;descent-override:23%}@font-face{font-family:"SW Body";src:url(fonts/Fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
html.ingame:has(.hgtv) #stage{top:0;padding:0}
html.ingame:has(.hgtv) .tvtop,html.ingame:has(.hgtv) #host,html.ingame:has(.hgtv) #bubble{display:none!important}
.hgtv{position:absolute;inset:0;overflow:hidden;font-family:"SW Body",ui-rounded,system-ui,sans-serif;color:#fff;background:radial-gradient(ellipse at 30% 20%,#5BB8FF,#2F7FD8 55%,#1D4FA0)}
.hgtv::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.08) 2px,transparent 3px) 0 0/48px 48px}
.hgtv .cloud{position:absolute;aspect-ratio:2.05;background:url(art/hang/cloud.webp) center/contain no-repeat;opacity:.95;animation:hgcl 9s ease-in-out infinite alternate}@keyframes hgcl{to{transform:translateX(46px)}}@media(prefers-reduced-motion:reduce){.hgtv .cloud{animation:none}}.hgtv div.cloud{background-color:transparent!important;box-shadow:none!important;border-radius:0}.hgtv div.cloud:before,.hgtv div.cloud:after{display:none!important}html.foc .hgtv div.cloud{display:block}html.foc .hgtv div.cloud:nth-child(1){left:300px!important;top:470px!important;width:190px!important}html.foc .hgtv div.cloud:nth-child(2){left:1130px!important;top:440px!important;width:230px!important}html.foc .hgtv div.cloud:nth-child(3){left:560px!important;top:30px!important;width:190px!important}html.foc .hgtv div.cloud:nth-child(4){left:-30px!important;top:350px!important;width:190px!important}html.foc .hgtv div.cloud:nth-child(5){left:1190px!important;top:50px!important;width:160px!important}/* wk-p22b */
.hgtv .hgsky{position:absolute;left:60px;top:40px;width:560px;height:620px}
.hgtv .hgsky svg{width:100%;height:100%;overflow:visible}
.hgtv .hgfloat{animation:hgf 3.2s ease-in-out infinite alternate}@keyframes hgf{to{transform:translateY(-14px)}}
.hgtv .pop{animation:hgpop .5s ease-out forwards;transform-box:fill-box;transform-origin:center}@keyframes hgpop{0%{transform:scale(1)}40%{transform:scale(1.35);opacity:1}100%{transform:scale(1.6);opacity:0}}
.hgtv .hgmain{position:absolute;left:660px;right:440px;top:60px;bottom:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px}
.hgtv .hgcat{font-family:"SW Display",ui-rounded,sans-serif;font-size:44px;background:#FFC1DA;color:#2A2035;padding:10px 34px;border-radius:999px;box-shadow:0 6px 0 #C2337A}
.hgtv .hgword{display:flex;flex-wrap:wrap;justify-content:center;gap:26px 50px}
.hgtv .hgw{display:flex;gap:10px}
.hgtv .t{width:74px;height:96px;border-radius:14px;background:#fff;color:#2A2035;display:grid;place-items:center;font-family:"SW Display",ui-rounded,sans-serif;font-size:62px;box-shadow:0 6px 0 #1B3E7A,0 10px 18px rgba(0,0,0,.25)}
.hgtv .t.h{background:linear-gradient(180deg,#E8F1FF,#C9DCFA);color:transparent}
.hgtv .t.new{animation:hgt .55s cubic-bezier(.2,1.5,.4,1)}@keyframes hgt{0%{transform:rotateX(90deg)}100%{transform:none}}
.hgtv .t.miss{background:#FFE1E1;color:#C2283C}
.hgtv .hgused{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:1000px}
.hgtv .hgused span{width:46px;height:52px;border-radius:10px;display:grid;place-items:center;font-weight:900;font-size:28px;background:rgba(255,255,255,.2)}
.hgtv .hgused span.y{background:#7ED957;color:#173d0a}.hgtv .hgused span.n{background:#FF4F7B;text-decoration:line-through}
.hgtv .hgmsg{font-size:38px;font-weight:900;background:rgba(10,30,70,.55);padding:14px 30px;border-radius:24px;min-height:52px}
.hgtv .hgside{position:absolute;right:40px;top:40px;bottom:40px;width:380px;display:flex;flex-direction:column;gap:14px}
.hgtv .hgban{background:#1B2A55;border-radius:24px;padding:18px 22px;border-bottom:6px solid #F2559A}
.hgtv .hgban b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-size:46px;color:#FFC1DA;line-height:1}
.hgtv .hgban span{font-size:22px;font-weight:800;color:#DDE8FF}
.hgtv .hgrow{display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:22px;background:rgba(10,30,70,.6);border:4px solid transparent;transition:transform .3s}
.hgtv .hgrow.turn{border-color:var(--pc);transform:scale(1.04);background:rgba(10,30,70,.85)}
:root .hgtv .hgrow .av{width:60px!important;height:60px!important;flex:none;border-radius:50%;background:#fff;border:0!important;box-shadow:0 0 0 4px var(--pc);overflow:hidden;box-sizing:border-box}
.hgtv .hgrow .n{flex:1;font-size:28px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hgtv .hgrow .n small{display:block;font-size:16px;color:#FFE7A8}
.hgtv .hgrow .p{font-family:"SW Display",ui-rounded,sans-serif;font-size:40px;color:#FFC1DA}
.hgtv .hgclock{height:10px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}.hgtv .hgclock i{display:block;height:100%;background:#FFC1DA;transform-origin:left}
/* phone */
.hgph{display:flex;flex-direction:column;gap:12px}
.hgph h1.h{font-size:clamp(24px,8vw,36px)!important;line-height:1.15!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;max-width:100%!important} /* pf-hang */
.hgph .pw{font-family:ui-monospace,monospace;font-size:24px;font-weight:900;letter-spacing:4px;text-align:center;word-break:break-word;background:#fff;border-radius:14px;padding:10px}
.hgph .kb{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.hgph .kb button{min-height:48px;border-radius:12px;border:0;background:#2F7FD8;color:#fff;font-weight:900;font-size:20px;box-shadow:0 3px 0 #1B3E7A}
.hgph .kb button[disabled]{background:#ddd;color:#999;box-shadow:none}
.hgph .kb button.w[disabled]{background:#DCE9F8;color:#48658C}
.hgph .kb button.y[disabled]{background:#BDEBA7;color:#2d5d16}.hgph .kb button.n[disabled]{background:#FFC2CF;color:#9c2238}
`;
  if (!document.getElementById('hgcss')) { const st = document.createElement('style'); st.id = 'hgcss'; st.textContent = CSS; document.head.appendChild(st) }
  const paint = (el, h) => { if (el.__hk === h && el.firstChild) return false; el.__hk = h; return L.paint(el, h) };
  function balloons(p) {
    const left = p.POPS - p.pops, xs = [140, 210, 280, 175, 245, 315], ys = [120, 80, 120, 200, 180, 210];
    let h = '';
    for (let i = 0; i < p.POPS; i++) {
      const on = i < left, just = !on && i === left && p.last && (p.last.kind === 'miss' || p.last.kind === 'wrong' || p.last.kind === 'lost');
      if (!on && !just) continue;
      h += `<g class="${on ? '' : 'pop'}"><path d="M${xs[i]} ${ys[i] + 76} Q ${(xs[i] + 230) / 2 + 10} ${(ys[i] + 420) / 2} 230 430" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
        <image href="art/hang/b${i}.webp" x="${xs[i] - 58}" y="${ys[i] - 69}" width="116.5" height="151"/></g>`;
    }
    const sink = p.pops * 16, lost = p.pops >= p.POPS;
    return `<svg viewBox="0 0 460 620"><g class="${lost ? '' : 'hgfloat'}" style="transform:translateY(${lost ? 140 : sink}px);transition:transform .8s">${h}
      <g><image href="art/hang/gift.webp" x="144" y="376" width="173" height="173"/></g></g></svg>`;
  }
  function msg(S, p) {
    const l = p.last || {}; if (p.phase === 'intro') return 'Get ready...';
    if (l.kind === 'hit') return `${nm(S, l.by)}: ${l.n} ${l.c}${l.n > 1 ? "'s" : ''}! +${l.pts}`;
    if (l.kind === 'miss') return `${nm(S, l.by)}: no ${l.c}. Pop!`;
    if (l.kind === 'wrong') return `${nm(S, l.by)} guessed "${esc(l.guess)}". Pop!`;
    if (l.kind === 'solved' || l.kind === 'done') return `${nm(S, l.by)} got it! +${l.pts}`;
    if (l.kind === 'lost') return 'All the balloons popped!';
    return isBot(S, p.turn) ? `${nm(S, p.turn)} is thinking...` : `${nm(S, p.turn)}, pick a letter on your phone`;
  }
  function tv(el, S) {
    const p = S.pub; if (!p) return;
    const words = p.board.split(' '); let idx = 0;
    const fresh = p.last && p.last.kind === 'hit' && (el.__hgk !== p.last.k ? (el.__hgk = p.last.k, el.__hgt = Date.now(), true) : Date.now() - el.__hgt < 520) ? p.last.c : null /* hgnew-p1 */, lost = p.phase === 'end' && !p.won;
    const tiles = words.map(w => `<div class="hgw">${w.split('').map(c => { const real = c !== '_'; const t = `<div class="t ${real ? (lost && !p.used.includes(c) ? 'miss' : '') : 'h'} ${real && c === fresh ? 'new' : ''}">${real ? c : ''}</div>`; idx++; return t }).join('')}</div>`).join('');
    const word = p.board.replace(/[_ ]/g, '');
    const used = p.used.map(c => `<span class="${p.board.includes(c) ? 'y' : 'n'}">${c}</span>`).join('');
    const rows = p.P.map(s => `<div class="hgrow ${p.turn === s && p.phase === 'play' ? 'turn' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<div class="n">${nm(S, s)}<small>${p.turn === s && p.phase === 'play' ? 'Turn' : isBot(S, s) ? 'computer' : ''}</small></div><div class="p">${p.scores[s]}</div></div>`).join('');
    paint(el, `<div class="hgtv"><div class="cloud" style="left:70px;top:760px;width:380px"></div><div class="cloud" style="left:640px;top:880px;width:260px;animation-duration:13s"></div><div class="cloud" style="left:1180px;top:850px;width:330px;animation-duration:11s"></div><div class="cloud" style="left:-60px;top:330px;width:250px;opacity:.8"></div><div class="cloud" style="left:470px;top:60px;width:200px;opacity:.75;animation-duration:15s"></div>
      <div class="hgsky">${balloons(p)}</div>
      <div class="hgmain"><div class="hgcat">${esc(p.cat || '')}</div><div class="hgword">${tiles}</div><div class="hgmsg">${msg(S, p)}</div><div class="hgused">${used}</div></div>
      <div class="hgside"><div class="hgban"><b>Hangman</b><span>Phrase ${p.round} of ${p.rounds} · ${p.POPS - p.pops} balloon${p.POPS - p.pops === 1 ? '' : 's'} left</span></div>${rows}</div></div>`);
  }
  function ph(el, S) {
    const p = S.pub, me = L.seat;
    if (p.over) return paint(el, `<div class="cxwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You win!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`);
    if (!p.P.includes(me)) return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>Hangman is on</span></div>`);
    const board = `<div class="pw hgpw">${/* rv10-hgw */ p.board.split(' ').filter(Boolean).map(w => `<span>${[...w].map(c => c === '_' ? '<i></i>' : `<i class="on">${esc(c)}</i>`).join('')}</span>`).join('')}</div>`;
    const keys = live => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c => { const u = p.used.includes(c); return `<button class="${u ? (p.board.includes(c) ? 'y' : 'n') : live ? '' : 'w'}" ${u || !live ? 'disabled' : `data-a="hg" data-c="${c}"`}>${c}</button>` }).join(''); /* bdn-p15 the letters stay in view while you wait */
    if (p.phase !== 'play' || p.turn !== me) return paint(el, `<div class="hgph"><h1 class="h">${p.phase === 'play' ? `${nm(S, p.turn)}'s turn` : 'Next phrase coming up'}</h1><p class="hs">${esc(p.cat || '')} · ${p.POPS - p.pops} balloon${p.POPS - p.pops === 1 ? '' : 's'} left</p>${board}${p.phase === 'play' ? `<div class="kb">${keys(false)}</div>` : ''}<p class="hs">You have ${p.scores[me]} points. ${p.phase === 'play' ? 'Plan your next letter!' : 'Watch the TV!'}</p></div>`);
    const kb = keys(true);
    paint(el, `<div class="hgph"><h1 class="h">Your turn!</h1><p class="hs">${esc(p.cat || '')} · ${p.POPS - p.pops} balloon${p.POPS - p.pops === 1 ? '' : 's'} left</p>${board}<div class="kb">${kb}</div>
      <form data-form="hg" class="dgform"><input class="field" maxlength="40" autocomplete="off" autocapitalize="characters" placeholder="Know it? Type the whole thing" enterkeyhint="send"><div class="row"><button class="btn pink">Solve it</button></div></form></div>`);
  }
  function act(a, b) { if (a !== 'hg') return; L.g('letter', { v: b.dataset.c }); L.buzz && L.buzz(15) }
  document.addEventListener('submit', e => { const f = e.target.closest('[data-form=hg]'); if (!f) return; e.preventDefault(); const i = f.querySelector('input'); if (i.value.trim()) { L.g('solve', { v: i.value.trim() }); i.value = ''; L.buzz && L.buzz(15) } });
  L.game('tvhang', { title: 'Hangman', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();

/* nrfix-p1-hg: balloon/balloons */
