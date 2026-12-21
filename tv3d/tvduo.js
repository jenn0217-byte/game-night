/* rpsart-p1: Rock Paper Scissors uses the same rock / paper / scissors pictures as the phone game */
var RPSI = { r: '<img class="rpi" src="./art/rps/rock.webp" alt="Rock" draggable="false">', p: '<img class="rpi" src="./art/rps/paper.webp" alt="Paper" draggable="false">', s: '<img class="rpi" src="./art/rps/scissors.webp" alt="Scissors" draggable="false">' };
/* tvduo-p1 Connect 4, Tic Tac Toe, Super Tic Tac Toe, Rock Paper Scissors and Mancala on the TV (Dec 16).
   TV: the board big on a wooden table, the two players at the side. Phones: the controls. */
(function () {
  const { esc } = L;
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const paint = (el, h) => { if (el.__hk === h && el.firstChild) return false; el.__hk = h; return L.paint(el, h) };
  const CSS = `
html.ingame:has(.dutv) #stage{top:0;padding:0}
html.ingame:has(.dutv) .tvtop,html.ingame:has(.dutv) #host,html.ingame:has(.dutv) #bubble{display:none!important}
.dutv{position:absolute;inset:0;overflow:hidden;font-family:"SW Body",ui-rounded,system-ui,sans-serif;color:#fff;background:url(art/mm/wood_mid.webp) center/cover,#8A5530}
.dutv::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 40% 45%,rgba(255,220,170,.16),rgba(40,20,5,.58) 78%)}
.dutv .dust{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform:translate(-50%,-50%) scale(var(--gs,.6667))}
.dutv .duside{position:absolute;right:40px;top:50px;bottom:50px;width:570px;display:flex;flex-direction:column;justify-content:center;gap:30px}/*tvsize-p1*/
.dutv .duttl{font-family:"SW Display",ui-rounded,sans-serif;font-size:84px;line-height:1;color:#FFD447;text-shadow:0 6px 0 #2A2035}
.dutv .dusub{font-size:36px;font-weight:900;color:#FFF3DA;margin-top:-6px}
.dutv .durow{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:28px;background:rgba(30,20,10,.68);border:5px solid transparent;transition:transform .3s}
.dutv .durow.on{border-color:#FFD447;transform:translateX(-14px);box-shadow:0 0 0 6px rgba(255,212,71,.25)}
:root .dutv .durow .av{width:116px!important;height:116px!important;border:5px solid var(--pc)!important;border-radius:50%;background:#fff}
.dutv .durow b{font-family:"SW Display",ui-rounded,sans-serif;font-size:54px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dutv .durow .tok{width:64px;height:64px;border-radius:50%;background:var(--pc);border:5px solid #2A2035;display:grid;place-items:center;font-family:"SW Display",ui-rounded,sans-serif;font-size:50px;color:#fff;flex:none}
.dutv .durow .sc{font-family:"SW Display",ui-rounded,sans-serif;font-size:70px;color:#FFD447;min-width:60px;text-align:right}
.dutv .dumsg{padding:26px 28px;border-radius:30px;background:linear-gradient(180deg,#2A2035,#1d1626);border-bottom:8px solid #FFD447;font-size:44px;font-weight:900;text-align:center;line-height:1.2}
.dutv .dubd{position:absolute;left:60px;top:40px;width:1250px;height:1000px;display:grid;place-items:center}
/* connect 4 */
.dutv .c4{position:relative;padding:26px;border-radius:40px;background:linear-gradient(170deg,#3D7BFF,#1F4FC9);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5);display:grid;grid-template-columns:repeat(7,120px);gap:16px}
.dutv .c4 i{width:132px;height:132px;border-radius:50%;background:#16224A;box-shadow:inset 0 8px 0 rgba(0,0,0,.35);position:relative}
.dutv .c4 i b{position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,color-mix(in srgb,var(--pc) 60%,#fff),var(--pc) 60%,color-mix(in srgb,var(--pc) 70%,#000));box-shadow:inset 0 -8px 0 rgba(0,0,0,.2)}
.dutv .c4 i b.new{animation:c4drop .55s cubic-bezier(.5,0,.6,1.3)}@keyframes c4drop{0%{transform:translateY(calc(var(--r) * -136px - 160px))}}
.dutv .c4 i b.win{box-shadow:0 0 0 7px #FFD447,0 0 30px #FFD447}
/* tic tac toe */
.dutv .t3{display:grid;grid-template-columns:repeat(3,280px);gap:24px;padding:30px;border-radius:40px;background:linear-gradient(160deg,#FFFDF6,#FFF0D2);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5)}
.dutv .t3 i{height:280px;border-radius:26px;background:#F3E8D2;display:grid;place-items:center;font-style:normal;font-family:"SW Display",ui-rounded,sans-serif;font-size:220px;line-height:1;color:var(--pc);text-shadow:0 8px 0 #2A2035}
.dutv .t3 i.new{animation:t3pop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes t3pop{0%{transform:scale(.2)}}
.dutv .t3 i.win{background:#FFE27A}
/* super ttt */
.dutv .u9{display:grid;grid-template-columns:repeat(3,300px);gap:20px;padding:24px;border-radius:40px;background:linear-gradient(160deg,#FFFDF6,#FFF0D2);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5)}
.dutv .u9 .ub{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;border-radius:18px;background:#F3E8D2;border:5px solid transparent}
.dutv .u9 .ub.nx{border-color:#FFB21A;background:#FFF2C2;box-shadow:0 0 0 5px rgba(255,178,26,.35)}
.dutv .u9 .ub i{height:88px;border-radius:10px;background:#fff;display:grid;place-items:center;font-style:normal;font-family:"SW Display",ui-rounded,sans-serif;font-size:62px;color:var(--pc)}
.dutv .u9 .ub i.new{background:#FFE27A}
.dutv .u9 .ub .big{position:absolute;inset:0;border-radius:14px;display:grid;place-items:center;font-family:"SW Display",ui-rounded,sans-serif;font-size:250px;line-height:1;color:var(--pc);background:color-mix(in srgb,var(--pc) 22%,rgba(255,255,255,.78));text-shadow:0 8px 0 #2A2035}
.dutv .u9 .ub.win .big{background:#FFE27A}
/* rps */
.dutv .rps{display:flex;gap:120px;align-items:center}
.dutv .rps .hd{width:540px;text-align:center}
.dutv .rps .hand{width:480px;height:480px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--pc) 40%,#fff),var(--pc));border:9px solid #2A2035;box-shadow:0 14px 0 #2A2035;display:grid;place-items:center;font-size:230px}
.rpi{width:72%;height:72%;object-fit:contain;pointer-events:none}.rpsp .rpi{display:block;width:64px;height:64px;margin:0 auto 4px}.dutv .rps .hand.wait{font-size:120px;animation:rpsb .6s ease-in-out infinite alternate}@keyframes rpsb{to{transform:translateY(-20px) rotate(-8deg)}}
.dutv .rps .hand.win{box-shadow:0 14px 0 #2A2035,0 0 0 14px #FFD447}
.dutv .rps .hand.lose{filter:grayscale(.7);opacity:.7}
.dutv .rps b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-size:66px;margin-top:22px}
.dutv .rps small{display:block;font-size:38px;font-weight:900;color:#FFF3DA}
.dutv .rps .vs{font-family:"SW Display",ui-rounded,sans-serif;font-size:130px;color:#FFD447;text-shadow:0 6px 0 #2A2035}
/* mancala */
.dutv .mc{display:grid;grid-template-columns:146px repeat(6,128px) 146px;grid-template-rows:210px 210px;gap:16px;padding:28px;border-radius:110px;background:linear-gradient(170deg,#B97A42,#7E4B22);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5)}
.dutv .mc i{position:relative;border-radius:50%;background:radial-gradient(circle at 50% 40%,#5A3415,#3B200B);box-shadow:inset 0 12px 0 rgba(0,0,0,.35);display:grid;place-items:center;font-style:normal;border:5px solid transparent}
.dutv .mc i.store{grid-row:1/3;border-radius:80px}
.dutv .mc i.mine{border-color:var(--pc)}
.dutv .mc i.new{border-color:#FFD447;box-shadow:inset 0 12px 0 rgba(0,0,0,.35),0 0 24px #FFD447}
.dutv .mc i .n{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);min-width:54px;padding:2px 12px;border-radius:22px;background:#2A2035;font-family:"SW Display",ui-rounded,sans-serif;font-size:44px;line-height:1.15;color:#fff;text-align:center;z-index:1}
.dutv .mc i .sd{position:absolute;inset:10px 10px 22px;pointer-events:none}
.dutv .mc i .sd u{position:absolute;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,var(--sc));text-decoration:none}
/* phone */
.duend{display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px 16px;text-align:center}.duend b{font-size:30px;font-weight:900}.duend span{font-size:17px;opacity:.8}
.duph{display:flex;flex-direction:column;gap:12px;align-items:stretch}
.duph .dupill{padding:12px 14px;border-radius:16px;background:#F4F0FA;font-weight:900;text-align:center;font-size:18px}
.duph .dupill.go{background:#FFE27A}
.duph .c4p{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;padding:8px;border-radius:16px;background:#3D7BFF}
.duph .c4p button{aspect-ratio:1;border-radius:50%;border:0;background:#16224A;padding:0}
.duph .c4p button b{display:block;width:100%;height:100%;border-radius:50%;background:var(--pc)}
.duph .c4c{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.duph .c4c button{height:64px;border-radius:14px;border:3px solid #2A2035;background:var(--pc);color:#fff;font-size:26px;font-weight:900;padding:0}
.duph .c4c button:disabled{opacity:.3}
.duph .t3p{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.duph .t3p button{aspect-ratio:1;border-radius:18px;border:3px solid #2A2035;background:#FFF7E8;font-size:64px;font-weight:900;color:var(--pc);padding:0}
.duph .u9p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%}
.duph .u9p .ub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));min-width:0;gap:2px;padding:3px;border-radius:10px;background:#E9E0CE;position:relative;border:3px solid transparent}
.duph .u9p .ub.nx{border-color:#FFB21A;background:#FFF2C2}
.duph .u9p .ub button{aspect-ratio:1;border:0;border-radius:5px;background:#fff;font-size:18px;font-weight:900;color:var(--pc);padding:0}
.duph .u9p .ub button.ok{background:#FFF9D6;box-shadow:inset 0 0 0 2px #FFB21A}
.duph .u9p .ub .big{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-weight:900;color:var(--pc);background:rgba(255,255,255,.75);border-radius:8px;pointer-events:none}
.duph .rpsp{display:flex;flex-direction:column;gap:12px}
.duph .rpsp button{height:110px;border-radius:24px;border:4px solid #2A2035;background:#FFF7E8;font-size:64px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:900}
.duph .rpsp button span{font-size:24px}
.duph .rpsp button.on{background:#FFE27A}
.duph .mcp{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.duph .mcp button{height:84px;border-radius:50%;border:4px solid var(--pc);background:#5A3415;color:#fff;font-size:26px;font-weight:900;padding:0}
.duph .mcp button:disabled{opacity:.35}
.duph .mcrow{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;opacity:.85}
.duph .mcrow i{height:44px;border-radius:50%;background:#7E4B22;color:#fff;display:grid;place-items:center;font-style:normal;font-weight:900}
.duph .mcst{display:flex;justify-content:space-between;font-weight:900}
`;
  if (!document.getElementById('ducss')) { const st = document.createElement('style'); st.id = 'ducss'; st.textContent = CSS; document.head.appendChild(st) }
  function fit(el) { const g = el.querySelector('.dutv'); if (g && g.clientWidth) g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4)) }
  addEventListener('resize', () => { const g = document.querySelector('.dutv'); g && fit(g.parentNode) });
  const TT = { tvc4: 'Connect 4', tvttt: 'Tic Tac Toe', tvuttt: 'Super Tic Tac Toe', tvrps: 'Rock Paper Scissors', tvmanc: 'Mancala' };
  function side(S, p, key, sub, tok, sc, msg) {
    return `<div class="duside"><div><div class="duttl">${TT[key]}</div><div class="dusub">${sub || ''}</div></div>${p.P.map(s => `<div class="durow ${p.phase === 'play' && p.turn === s && key !== 'tvrps' ? 'on' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b>${tok ? `<span class="tok">${tok(s)}</span>` : ''}${sc ? `<span class="sc">${sc(s)}</span>` : ''}</div>`).join('')}${msg ? `<div class="dumsg">${msg}</div>` : ''}</div>`;
  }
  const turnMsg = (S, p) => p.phase === 'play' ? `${nm(S, p.turn)}’s turn` : '';
  function wrap(el, inner) { paint(el, `<div class="dutv"><div class="dust">${inner}</div></div>`); fit(el) }
  /* ---------- TV ---------- */
  const TV = {
    tvc4(el, S, p) { const win = new Set(p.line || []);
      const cells = p.b.map((s, i) => `<i>${s ? `<b class="${i === p.last ? 'new' : ''} ${win.has(i) ? 'win' : ''}" style="--pc:${colOf(S, s)};--r:${Math.floor(i / 7)}"></b>` : ''}</i>`).join('');
      wrap(el, `<div class="dubd"><div class="c4">${cells}</div></div>${side(S, p, 'tvc4', 'Four in a row wins', null, null, p.phase === 'play' ? turnMsg(S, p) + '<br><small style="font-size:32px;opacity:.8">Pick a column on your phone</small>' : '')}`) },
    tvttt(el, S, p) { const win = new Set(p.line || []);
      const cells = p.b.map((s, i) => `<i class="${i === p.last ? 'new' : ''} ${win.has(i) ? 'win' : ''}" style="--pc:${s ? colOf(S, s) : '#000'}">${s ? p.mark[s] : ''}</i>`).join('');
      const msg = p.res ? (p.res === 'tie' ? 'A tie this game' : `${nm(S, p.res)} wins game ${p.g}`) : turnMsg(S, p);
      wrap(el, `<div class="dubd"><div class="t3">${cells}</div></div>${side(S, p, 'tvttt', `Game ${p.g} · first to 3 wins`, s => p.mark[s], s => p.wins[s], msg)}`) },
    tvuttt(el, S, p) { const win = new Set(p.line || []);
      const boards = Array.from({ length: 9 }, (_, b) => { const w = p.sw[b], nx = p.phase === 'play' && !w && (p.nb == null || p.nb === b);
        return `<div class="ub ${nx ? 'nx' : ''} ${win.has(b) ? 'win' : ''}">${Array.from({ length: 9 }, (_, c) => { const s = p.b[b * 9 + c]; return `<i class="${b * 9 + c === p.last ? 'new' : ''}" style="--pc:${s ? colOf(S, s) : '#000'}">${s ? p.mark[s] : ''}</i>` }).join('')}${w && w !== 'tie' ? `<div class="big" style="--pc:${colOf(S, w)}">${p.mark[w]}</div>` : w === 'tie' ? '<div class="big" style="--pc:#8C8C9E">–</div>' : ''}</div>` }).join('');
      wrap(el, `<div class="dubd"><div class="u9">${boards}</div></div>${side(S, p, 'tvuttt', 'Win three boards in a row', s => p.mark[s], s => p.scores[s], p.phase === 'play' ? turnMsg(S, p) + `<br><small style="font-size:32px;opacity:.8">${p.nb == null ? 'Play on any open board' : 'Play on the glowing board'}</small>` : '')}`) },
    tvrps(el, S, p) { const H = RPSI, sh = p.show;
      const hand = s => { const pc = colOf(S, s); if (sh) return `<div class="hd" style="--pc:${pc}"><div class="hand ${sh.w === s ? 'win' : sh.w ? 'lose' : ''}">${H[sh[s]]}</div><b>${nm(S, s)}</b><small>${p.wins[s]} win${p.wins[s] === 1 ? '' : 's'}</small></div>`;
        return `<div class="hd" style="--pc:${pc}"><div class="hand wait">${p.locked[s] ? '✔️' : '❔'}</div><b>${nm(S, s)}</b><small>${p.locked[s] ? 'Ready' : 'Picking…'} · ${p.wins[s]} win${p.wins[s] === 1 ? '' : 's'}</small></div>` };
      const msg = sh ? (sh.w ? `${nm(S, sh.w)} wins round ${p.rd}` : 'Same hand. Nobody wins this round') : `Round ${p.rd}: pick on your phone`;
      wrap(el, `<div class="dubd" style="width:1920px;left:0;top:120px;height:760px"><div class="rps">${hand(p.P[0])}<div class="vs">VS</div>${hand(p.P[1])}</div></div><div style="position:absolute;left:0;right:0;top:40px;text-align:center"><div class="duttl" style="font-size:96px">Rock Paper Scissors</div><div class="dusub">First to 3 wins</div></div><div class="dumsg" style="position:absolute;left:50%;transform:translateX(-50%);bottom:60px;width:1000px">${msg}</div>`) },
    tvmanc(el, S, p) { const [a, z] = p.P, b = p.b, L1 = p.last, newp = new Set(L1 ? [L1.end] : []);
      const seeds = (n, i) => { let h = ''; for (let k = 0; k < Math.min(n, 18); k++) { const ang = k * 2.4 + i, rad = 12 + (k % 6) * 7.5; h += `<u style="left:calc(50% + ${Math.cos(ang) * rad}px - 13px);top:calc(50% + ${Math.sin(ang) * rad}px - 13px);--sc:${['#7FD1FF', '#FF8FB1', '#FFD447', '#9BF0B5'][k % 4]}"></u>` } return `<span class="sd">${h}</span>` };
      const pit = (i, own) => `<i class="${own ? 'mine' : ''} ${newp.has(i) ? 'new' : ''}" style="--pc:${colOf(S, own)}">${seeds(b[i], i)}<span class="n">${b[i]}</span></i>`;
      const top = [12, 11, 10, 9, 8, 7].map(i => pit(i, z)).join(''), bot = [0, 1, 2, 3, 4, 5].map(i => pit(i, a)).join('');
      const msg = p.phase === 'play' ? (L1 && L1.again && p.turn === L1.by ? `${nm(S, L1.by)} ended in their store. Go again!` : L1 && L1.cap ? `${nm(S, L1.by)} captured ${L1.cap}!` : turnMsg(S, p)) : '';
      wrap(el, `<div class="dubd" style="left:24px;width:1300px"><div class="mc"><i class="store mine" style="--pc:${colOf(S, z)};grid-column:1;grid-row:1/3">${seeds(b[13], 13)}<span class="n">${b[13]}</span></i>${top}<i class="store mine" style="--pc:${colOf(S, a)};grid-column:8;grid-row:1/3">${seeds(b[6], 6)}<span class="n">${b[6]}</span></i>${bot}</div></div>${side(S, p, 'tvmanc', 'Most seeds in your store wins', null, s => s === a ? b[6] : b[13], msg)}`) },
  };
  /* ---------- phone ---------- */
  const PH = {
    tvc4(S, p, me, my) { const full = c => !!p.b[c];
      return `${p.b.length ? `<div class="c4c">${Array.from({ length: 7 }, (_, c) => `<button style="--pc:${colOf(S, me)}" data-a="du" data-v='{"a":"drop","c":${c}}' ${!my || full(c) ? 'disabled' : ''}>▼</button>`).join('')}</div>` : ''}<div class="c4p">${p.b.map(s => `<button disabled>${s ? `<b style="--pc:${colOf(S, s)}"></b>` : ''}</button>`).join('')}</div>` },
    tvttt(S, p, me, my) { return `<div class="t3p">${p.b.map((s, i) => `<button style="--pc:${s ? colOf(S, s) : '#000'}" data-a="du" data-v='{"a":"mark","i":${i}}' ${!my || s || p.pause ? 'disabled' : ''}>${s ? p.mark[s] : ''}</button>`).join('')}</div><div class="mcst"><span>You are ${p.mark[me]}</span><span>Game ${p.g} · first to 3</span></div>` },
    tvuttt(S, p, me, my) { return `<div class="u9p">${Array.from({ length: 9 }, (_, b) => { const w = p.sw[b], nx = my && !w && (p.nb == null || p.nb === b);
        return `<div class="ub ${nx ? 'nx' : ''}">${Array.from({ length: 9 }, (_, c) => { const i = b * 9 + c, s = p.b[i], ok = nx && !s; return `<button class="${ok ? 'ok' : ''}" style="--pc:${s ? colOf(S, s) : '#000'}" data-a="du" data-v='{"a":"mark","i":${i}}' ${ok ? '' : 'disabled'}>${s ? p.mark[s] : ''}</button>` }).join('')}${w && w !== 'tie' ? `<div class="big" style="--pc:${colOf(S, w)}">${p.mark[w]}</div>` : ''}</div>` }).join('')}</div><div class="mcst"><span>You are ${p.mark[me]}</span><span>${p.nb == null ? 'Any open board' : 'Glowing board'}</span></div>` },
    tvrps(S, p, me) { const mine = p.locked[me], H = [['r', RPSI.r, 'Rock'], ['p', RPSI.p, 'Paper'], ['s', RPSI.s, 'Scissors']];
      if (p.show) return `<div class="dupill">${p.show.w === me ? 'You win this round!' : p.show.w ? 'They win this round' : 'Same hand!'}</div>`;
      return `<div class="rpsp">${H.map(([k, e, t]) => `<button data-a="du" data-v='{"a":"pick","v":"${k}"}' ${mine ? 'disabled' : ''}>${e}<span>${t}</span></button>`).join('')}</div>` },
    tvmanc(S, p, me, my) { const side = p.P.indexOf(me), b = p.b, base = side ? 7 : 0, oppBase = side ? 0 : 7, myStore = side ? 13 : 6, oStore = side ? 6 : 13;
      return `<div class="mcst"><span>Their store ${b[oStore]}</span><span>Your store ${b[myStore]}</span></div><div class="mcrow">${[5, 4, 3, 2, 1, 0].map(k => `<i>${b[oppBase + k]}</i>`).join('')}</div><div class="mcp">${[0, 1, 2, 3, 4, 5].map(k => `<button style="--pc:${colOf(S, me)}" data-a="du" data-v='{"a":"sow","i":${k}}' ${!my || !b[base + k] ? 'disabled' : ''}>${b[base + k]}</button>`).join('')}</div><div class="hs" style="text-align:center;font-size:13px">Your pits, sowing left to right toward your store</div>` },
  };
  function mk(key) {
    return {
      title: TT[key], hideHost: true, noBubble: true, noLeadBan: true,
      tv(el, S) { const p = S.pub; if (p) TV[key](el, S, p) },
      ph(el, S) { const p = S.pub, me = L.seat; if (!p) return;
        if (!p.P.includes(me)) return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>${TT[key]} is on</span></div>`);
        if (p.phase === 'end' || p.over) { const w = p.over && p.over.winner; return paint(el, `<div class="cxwait duend">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You win!' : w === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`) }
        const my = key === 'tvrps' ? !p.locked[me] && !p.show : p.turn === me, op = p.P.find(x => x !== me);
        const pill = key === 'tvrps' ? (p.show ? '' : p.locked[me] ? `Locked in. Waiting for ${nm(S, op)}` : `Round ${p.rd}: pick your hand`) : my ? 'Your turn' : `${nm(S, op)}’s turn`;
        paint(el, `<div class="duph"><h1 class="h" style="margin:0">${TT[key]}</h1>${pill ? `<div class="dupill ${my ? 'go' : ''}">${pill}</div>` : ''}${PH[key](S, p, me, my)}</div>`) },
      act(a, b) { if (a !== 'du') return; let v = null; try { v = JSON.parse(b.dataset.v) } catch (_) { } if (!v) return; const { a: x } = v; delete v.a; L.g(x, v); L.buzz && L.buzz(15) },
    };
  }
  for (const k of Object.keys(TT)) L.game(k, mk(k));
})();
