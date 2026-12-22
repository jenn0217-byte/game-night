/* fish-tv-p1 Go Fish on the TV (Dec 3), 1-6 players. TV: the green felt table with the pond, every ask played out big, books per player.
   Phones: your own hand. On your turn tap a card, pick who to ask, tap Ask. */
(function () {
  const { esc } = L;
  const colOf = (S, s) => s === 'cpu' ? '#8C8C9E' : (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => s === 'cpu' ? 'Computer' : esc((S.names || {})[s] || s);
  const isBot = (S, s) => s === 'cpu' || !!(S.seats && S.seats[s] && S.seats[s].bot);
  const SY = { S: '♠', H: '♥', D: '♦', C: '♣' }, RED = { H: 1, D: 1 };
  const plural = r => r === '6' ? 'sixes' : (r === 'A' ? 'Aces' : r === 'J' ? 'Jacks' : r === 'Q' ? 'Queens' : r === 'K' ? 'Kings' : r + 's');
  const card = (c, cls) => { const r = c.slice(0, -1), s = c.slice(-1); return `<span class="gqc ${RED[s] ? 'red' : ''} ${cls || ''}"><b>${r}</b><i>${SY[s]}</i><em>${SY[s]}</em></span>` };
  const CSS = `
/* swfont-p2 */@font-face{font-family:"SW Display";src:url(fonts/FredokaSB.woff2) format("woff2");font-display:swap;size-adjust:96%;ascent-override:95%;descent-override:23%}@font-face{font-family:"SW Body";src:url(fonts/Fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
html.ingame:has(.gqtv) #stage{top:0;padding:0}
html.ingame:has(.gqtv) .tvtop,html.ingame:has(.gqtv) #host,html.ingame:has(.gqtv) #bubble{display:none!important}
.gqtv{position:absolute;inset:0;overflow:hidden;font-family:"SW Body",ui-rounded,system-ui,sans-serif;color:#fff;background:url(art/mm/wood_mid.webp) center/cover,#8A5530}
.gqtv .gqfelt{position:absolute;left:40px;top:40px;width:1300px;height:1000px;border-radius:60px;background:radial-gradient(ellipse at 50% 42%,#2FA866,#1B7A45 60%,#125A33);border:14px solid #5A3418;box-shadow:inset 0 0 60px rgba(0,0,0,.45),0 12px 0 #3A2010,0 26px 40px rgba(0,0,0,.45);box-sizing:border-box}
.gqc{position:relative;display:inline-block;width:var(--cw,96px);height:calc(var(--cw,96px)*1.4);border-radius:calc(var(--cw,96px)*.12);background:linear-gradient(160deg,#fff,#FFF6E4);border:calc(var(--cw,96px)*.035) solid #2A2035;box-shadow:0 calc(var(--cw,96px)*.05) 0 #2A2035,0 calc(var(--cw,96px)*.1) calc(var(--cw,96px)*.16) rgba(0,0,0,.3);color:#2A2035;box-sizing:border-box;font-family:"SW Display",ui-rounded,sans-serif;flex:none}
.gqc.red{color:#E23D5A}
.gqc b{position:absolute;left:8%;top:3%;font-size:calc(var(--cw,96px)*.34);line-height:1}
.gqc i{position:absolute;left:10%;top:28%;font-style:normal;font-size:calc(var(--cw,96px)*.22);line-height:1}
.gqc em{position:absolute;right:8%;bottom:4%;font-style:normal;font-size:calc(var(--cw,96px)*.6);line-height:1;opacity:.9}
.gqback{position:absolute;width:var(--cw,80px);height:calc(var(--cw,80px)*1.4);border-radius:calc(var(--cw,80px)*.12);background:url(art/mm/pawback.webp) center/100% 100% no-repeat,#FB60A6;box-shadow:0 4px 0 rgba(0,0,0,.35),0 8px 14px rgba(0,0,0,.3)}
.gqtv .gqpond{position:absolute;left:50%;top:56%;width:520px;height:360px;transform:translate(-50%,-50%)}
.gqtv .gqpond .lab{position:absolute;left:50%;bottom:-58px;transform:translateX(-50%);background:rgba(0,0,0,.35);padding:8px 22px;border-radius:999px;font-size:26px;font-weight:900;white-space:nowrap}
.gqtv .gqmsg{position:absolute;left:60px;right:60px;top:56px;text-align:center}
.gqtv .gqmsg b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-size:72px;line-height:1.05;color:#FFC1DA;text-shadow:0 5px 0 rgba(0,0,0,.35)}
.gqtv .gqmsg span{display:block;font-size:34px;font-weight:900;margin-top:10px;text-shadow:0 3px 0 rgba(0,0,0,.3)}
.gqtv .gqshow{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);display:flex;gap:18px;--cw:150px;z-index:3;animation:gfpop .5s cubic-bezier(.2,1.6,.4,1)}@keyframes gfpop{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}}
.gqtv .gqshow.fish{--cw:170px}
.gqtv .gqside{position:absolute;left:1380px;right:40px;top:40px;bottom:40px;display:flex;flex-direction:column;gap:14px}
.gqtv .gqban{background:linear-gradient(180deg,#2A2035,#1d1626);border-radius:26px;padding:18px 26px;border-bottom:6px solid #F2559A}
.gqtv .gqban b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-size:50px;line-height:1;color:#FFC1DA}
.gqtv .gqban span{display:block;font-size:24px;font-weight:800;color:#E9E2FF;margin-top:8px}
.gqtv .gqrow{display:flex;align-items:center;gap:14px;padding:10px 16px;border-radius:24px;background:rgba(30,20,10,.62);border:4px solid transparent;transition:transform .3s,border-color .3s}
.gqtv .gqrow.turn{border-color:var(--pc);transform:scale(1.04);background:rgba(30,20,10,.85)}
.gqtv .gqrow.hit{border-color:#F2559A}
:root .gqtv .gqrow .av{width:62px!important;height:62px!important;flex:none;border-radius:50%;background:#fff;border:0!important;box-shadow:0 0 0 4px var(--pc);overflow:hidden;box-sizing:border-box}
.gqtv .gqrow .cpu{width:62px;height:62px;flex:none;border-radius:50%;background:#fff;box-shadow:0 0 0 4px var(--pc);display:grid;place-items:center;font-size:36px}
.gqtv .gqrow .n{flex:1;min-width:0;font-size:28px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gqtv .gqrow .n small{display:block;font-size:17px;font-weight:800;color:#FFE7A8}
.gqtv .gqrow .bk{display:flex;flex-direction:column;align-items:center;font-family:"SW Display",ui-rounded,sans-serif;font-size:44px;line-height:1;color:#FFC1DA}
.gqtv .gqrow .bk small{font-family:"SW Body",ui-rounded,sans-serif;font-size:14px;font-weight:900;color:#E9E2FF}
.gqtv .gqbooks{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.gqtv .gqbooks u{text-decoration:none;font-family:"SW Display",ui-rounded,sans-serif;font-size:16px;background:#fff;color:#2A2035;border-radius:6px;padding:1px 6px;box-shadow:0 2px 0 #2A2035}
.gqtv .gqhint{margin-top:auto;background:#fff;color:#2A2035;border-radius:26px;padding:18px 24px;font-size:26px;font-weight:900;border-bottom:6px solid #F2559A}
/* phone */
.gqph{display:flex;flex-direction:column;gap:12px}
.gqph .gqhand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;--cw:58px}
.gqph .gqhand button{border:0;padding:0;background:none;border-radius:10px;transition:transform .15s}
/* rv10-hd9 */.gqph .gqhand{gap:8px}.gqph .gqhand:has(>:nth-child(5)):not(:has(>:nth-child(7))){--cw:calc((min(100vw,430px) - 60px)/4);max-width:calc(3*var(--cw) + 18px);margin-left:auto;margin-right:auto}.gqph .gqhand:has(>:nth-child(7)):not(:has(>:nth-child(9))){--cw:calc((min(100vw,430px) - 60px)/4)}.gqph .gqhand:has(>:nth-child(9)):not(:has(>:nth-child(11))){--cw:calc((min(100vw,430px) - 68px)/5)}
.gqph .gqhand button.on{transform:translateY(-10px)}
.gqph .gqhand button.on .gqc{box-shadow:0 0 0 4px #FF4FA3,0 4px 0 #2A2035}
.gqph .gqhand button.dim .gqc{opacity:.55}
.gqph .gqwho{display:flex;flex-wrap:wrap;gap:8px}
.gqph .gqwho button{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:999px;border:3px solid var(--pc);background:#fff;font-weight:900;font-size:15px;color:#2A2035}
.gqph .gqwho button.on{background:var(--pc);color:#fff}
.gqph .gqwho .av{width:34px!important;height:34px!important;border-radius:50%}
.gqph .gqwho .cpu{font-size:22px}
.gqph .gqask[disabled]{opacity:.45}
/* wk-p10b the 13 books */.gqset{background:#fff;border-radius:20px;padding:12px 14px 12px;box-shadow:0 4px 14px rgba(194,58,120,.12);color:#2A2D3A}.gqset b{display:flex;justify-content:space-between;align-items:baseline;font-size:17px;font-weight:700}.gqset b small{font-size:13px;font-weight:500;color:#6E6474}.gqset>div{display:grid;grid-template-columns:repeat(13,1fr);gap:3px;margin:9px 0}.gqset u{text-decoration:none;text-align:center;font-weight:700;font-size:13px;line-height:32px;border-radius:7px;background:#F6EDF3;color:#7A6F80}.gqset u.got{background:var(--pc);color:#fff;animation:gfpop2 .45s cubic-bezier(.2,1.6,.4,1)}@keyframes gfpop2{0%{transform:scale(.3)}}.gqset span{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;font-size:14px;font-weight:600}.gqset span i{width:12px;height:12px;border-radius:50%;background:var(--pc)}.gqset span i:not(:first-child){margin-left:10px}
.gqph .gqlast{background:#fff;border-radius:16px;padding:10px 14px;font-weight:800;border:3px solid #2A2035}
`;
  if (!document.getElementById('gqcss')) { const st = document.createElement('style'); st.id = 'gqcss'; st.textContent = CSS; document.head.appendChild(st) }
  const paint = (el, h) => { if (el.__hk === h && el.firstChild) return false; el.__hk = h; return L.paint(el, h) };
  const R = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) };

  function what(S, p) { // the latest ask, as a headline and a line
    const l = p.last; if (!l) return null; const a = nm(S, l.by), b = nm(S, l.to), r = plural(l.r);
    const head = `${a} asks ${b} for ${r}`;
    const res = l.got ? `${b} hands over ${l.got === 1 ? 'one' : l.got}! ${a} goes again.` : l.lucky ? `Go Fish... and ${a} fished one! Go again.` : l.empty ? 'Go Fish... but the pond is empty.' : 'Go Fish!';
    return { head, res: res + (l.book ? ` New book of ${l.book.map(plural).join(' and ')}!` : '') };
  }
  function side(S, p) {
    const rows = p.P.map(s => `<div class="gqrow ${p.turn === s && p.phase === 'play' ? 'turn' : ''} ${p.last && p.last.to === s && p.busy ? 'hit' : ''}" style="--pc:${colOf(S, s)}">${s === 'cpu' ? '<div class="cpu">🤖</div>' : L.av(s)}<div class="n">${nm(S, s)}<small>${p.n[s]} ${p.n[s] === 1 ? 'card' : 'cards'}${p.turn === s && p.phase === 'play' ? ' · Turn' : ''}</small><div class="gqbooks">${p.books[s].map(r => `<u>${r}</u>`).join('')}</div></div><div class="bk">${p.books[s].length}<small>books</small></div></div>`).join('');
    const hint = p.phase !== 'play' ? 'All the books are made!' : p.busy ? `${nm(S, p.turn)} is asking...` /* bugs2-gf */ : isBot(S, p.turn) ? `${nm(S, p.turn)} is thinking...` : `${nm(S, p.turn)}, ask someone on your phone`;
    return `<div class="gqside"><div class="gqban"><b>Go Fish</b><span>${p.P.reduce((a, s) => a + p.books[s].length, 0)} of 13 books made</span></div>${rows}<div class="gqhint">${hint}</div></div>`;
  }
  function tv(el, S) {
    const p = S.pub; if (!p) return;
    const w = what(S, p), l = p.last;
    const pv = Math.min(p.pond, 18), pond = Array.from({ length: pv }, (_, k) => { const a = R(k, 1) * Math.PI * 2, rad = Math.sqrt(R(k, 2)); return `<span class="gqback" style="left:${(50 + Math.cos(a) * rad * 34).toFixed(1)}%;top:${(50 + Math.sin(a) * rad * 30).toFixed(1)}%;transform:translate(-50%,-50%) rotate(${(R(k, 3) * 70 - 35).toFixed(0)}deg)"></span>` }).join('');
    const show = l && p.busy ? (l.got && l.cards ? `<div class="gqshow">${l.cards.map(c => card(c)).join('')}</div>` : l.lucky && l.fishCard ? `<div class="gqshow fish">${card(l.fishCard)}</div>` : '') : '';
    const msg = p.phase === 'done' ? `<b>All 13 books made!</b>` : w && !p.busy && l && l.by !== p.turn ? `<b>${nm(S, p.turn)}'s turn</b><span>Last: ${w.head.replace(' asks ', ' asked ')}. ${w.res.replace(/ goes again\.| Go again\./, '')}</span>` /* gfhead-p1 */ : w ? `<b>${w.head}</b><span>${w.res}</span>` : `<b>Go Fish</b><span>${nm(S, p.turn)} goes first. Ask anyone for a rank you hold.</span>`;
    paint(el, `<div class="gqtv"><div class="gqfelt"><div class="gqmsg">${msg}</div><div class="gqpond">${pond}<span class="lab">${p.pond ? `Pond · ${p.pond}` : 'The pond is empty'}</span></div>${show}</div>${side(S, p)}</div>`);
  }
  let pick = { r: null, to: null, k: -1 };
  function ph(el, S) {
    const p = S.pub, me = L.seat, hand = ((S.priv || {}).hand) || [];
    if (p.over) return paint(el, `<div class="cxwait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'You win!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`);
    if (!p.P.includes(me)) return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>Go Fish is on</span></div>`);
    const mine = p.phase === 'play' && p.turn === me && !p.busy, opp = p.P.filter(s => s !== me && p.n[s]);
    if (pick.k !== p.k) pick = { r: null, to: null, k: p.k };
    if (pick.r && !hand.some(c => c.slice(0, -1) === pick.r)) pick.r = null;
    if (!pick.to && opp.length === 1) pick.to = opp[0];
    const w = what(S, p), ranks = new Set(hand.map(c => c.slice(0, -1)));
    const head = mine ? (pick.r ? `Ask ${pick.to ? nm(S, pick.to) : 'who'} for ${plural(pick.r)}?` : 'Your turn: tap a card') : p.turn === me ? 'Asking...' /* bdn-p15 */ : `${nm(S, p.turn)}'s turn`;
    const cards = hand.map(c => { const r = c.slice(0, -1); return `<button ${mine ? `data-a="gfr" data-r="${esc(r)}"` : 'disabled'} class="${pick.r === r ? 'on' : pick.r ? 'dim' : ''}">${card(c)}</button>` }).join('') || '<p class="hs">No cards right now</p>';
    const who = mine && pick.r && opp.length > 1 ? `<p class="hs">Who do you ask?</p><div class="gqwho">${opp.map(s => `<button data-a="gft" data-s="${esc(s)}" class="${pick.to === s ? 'on' : ''}" style="--pc:${colOf(S, s)}">${s === 'cpu' ? '<span class="cpu">🤖</span>' : L.av(s)}${nm(S, s)} · ${p.n[s]}</button>`).join('')}</div>` : '';
    const go = mine ? `<button class="btn pink gqask" data-a="gfgo" ${pick.r && pick.to ? '' : 'disabled'}>${pick.r && pick.to ? `Ask ${nm(S, pick.to)} for ${plural(pick.r)}` : 'Ask'}</button>` : '';
    void ranks;
    return paint(el, `<div class="gqph"><h1 class="h">${head}</h1>${w ? `<div class="gqlast">${w.head}. ${w.res}</div>` : ''}<div class="gqhand">${cards}</div>${who}${go}<div class="gqset"><b>Books<small>Four of a kind. Most books wins.</small></b><div>${['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'].map(r => { const o = p.P.find(s => p.books[s].includes(r)); return `<u class="${o ? 'got' : ''}" style="--pc:${o ? colOf(S, o) : '#fff'}">${r}</u>` }).join('')}</div><span>${p.P.map(s => `<i style="--pc:${colOf(S, s)}"></i>${s === me ? 'You' : nm(S, s)} ${p.books[s].length}`).join('')}</span></div></div>`);
  }
  function rerender() { const S = L.state; const el = document.querySelector('.gqph') && document.querySelector('.gqph').parentNode; if (S && el) { el.__hk = null; ph(el, S) } }
  function act(a, b) {
    if (a === 'gfr') { pick.r = b.dataset.r; L.buzz && L.buzz(8); return rerender() }
    if (a === 'gft') { pick.to = b.dataset.s; L.buzz && L.buzz(8); return rerender() }
    if (a === 'gfgo' && pick.r && pick.to) { L.send({ t: 'g', a: 'ask', to: pick.to, r: pick.r }); L.buzz && L.buzz(20); pick.r = null }
  }
  L.game('tvfish', { title: 'Go Fish', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();
