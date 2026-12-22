/* sea-tv-p1 Sea Battle on the TV (Dec 2), 2-5 players. TV: every player's sea side by side, GamePigeon-style water and the
   phone game's own ship drawings; each volley the TV fires everyone's shots one by one (splash, fire, sunk). Phones: hide your
   fleet (shuffle until you like it), then each volley tap 3 cells on any rivals' seas and press FIRE. */
(function () {
  const { esc } = L;
  let SN = 8;
  const sbHoriz = cells => cells.length < 2 || cells[1] - cells[0] === 1;
  /* ---- ship + mark drawings copied from the phone Sea Battle (index.html "SEA BATTLE (GamePigeon style)"), SB_N -> SN ---- */
const SB_HL={1:8.2,2:15.9,3:28.5,4:37.2},SB_HW={1:1.85,2:2.75,3:3.45,4:4.2};
function sbSprite(L,o={}){L=Math.min(L,4);const W=L*10,hy=SB_HW[L],bt=L===1?3.2:L===2?4.5:5.5,s=(W-SB_HL[L])/2,cy=5;
  /* v16: GamePigeon hulls: the big ships taper to a point at both ends, the small boats have a pointed bow and a rounded stern */
  const hull=(k=1)=>{const h=hy*k,a=s+(1-k)*2,b=W-s-(1-k)*2.6,t=bt*k;
    if(L>=3){const st=t*.85;return `M${a} ${cy}Q${a+st*.35} ${cy-h} ${a+st} ${cy-h}L${b-t} ${cy-h}Q${b-1.2} ${cy-h*.72} ${b} ${cy}Q${b-1.2} ${cy+h*.72} ${b-t} ${cy+h}L${a+st} ${cy+h}Q${a+st*.35} ${cy+h} ${a} ${cy}Z`}
    return `M${a} ${cy-h+1.4}Q${a} ${cy-h} ${a+1.8} ${cy-h}L${b-t} ${cy-h}Q${b-1.2} ${cy-h*.72} ${b} ${cy}Q${b-1.2} ${cy+h*.72} ${b-t} ${cy+h}L${a+1.8} ${cy+h}Q${a} ${cy+h} ${a} ${cy+h-1.4}Z`};
  if(o.sil)return `<path d="${hull()}" fill="rgba(255,255,255,.9)" stroke="rgba(0,30,90,.35)" stroke-width=".5"/><path d="${hull(.78)}" fill="none" stroke="rgba(0,40,110,.28)" stroke-width=".45"/>`;
  const dk=o.sunk?'#06140F':'#1A332F',mid=o.sunk?'#0E241F':'#245549',lt=o.sunk?'#173A32':'#3D8C7D';
  const tur=(x,d=1,r=1.35)=>`<g transform="translate(${x} ${cy})"><path d="M0 -.62h${2.3*d}M0 .62h${2.3*d}" stroke="${dk}" stroke-width=".5" stroke-linecap="round"/><circle r="${r}" fill="${mid}" stroke="${dk}" stroke-width=".32"/><circle r="${r*.55}" cx="${-.25*d}" fill="${lt}"/><circle r=".22" cx="${.5*d}" fill="${dk}"/></g>`;
  const bridge=(x,w,h=3.4)=>`<rect x="${x}" y="${cy-h/2}" width="${w}" height="${h}" rx=".7" fill="${lt}" stroke="${dk}" stroke-width=".3"/><rect x="${x+.6}" y="${cy-h/2+.6}" width="${w-1.4}" height="${h-1.2}" rx=".4" fill="${mid}"/><g fill="#0E1C18">${Array.from({length:Math.max(2,Math.round(h/.9))},(_,i)=>`<rect x="${x+w-.95}" y="${cy-h/2+.45+i*(h-.9)/Math.max(2,Math.round(h/.9))}" width=".5" height=".45"/>`).join('')}</g><circle cx="${x+w*.4}" cy="${cy}" r=".55" fill="${dk}"/><path d="M${x+w*.4} ${cy-1.5}v3" stroke="${dk}" stroke-width=".22"/>`;
  const funnel=x=>`<ellipse cx="${x}" cy="${cy}" rx="1.25" ry="1" fill="#2C3331" stroke="${dk}" stroke-width=".25"/><ellipse cx="${x+.1}" cy="${cy}" rx=".75" ry=".55" fill="#0B0D0C"/>`;
  const boats=(x0,x1)=>{let r='';for(let x=x0;x<x1;x+=2.6)r+=`<rect x="${x}" y="${cy-hy+.55}" width="1.9" height=".6" rx=".3" fill="${o.sunk?'#173A32':'#8FC3B4'}"/><rect x="${x}" y="${cy+hy-1.15}" width="1.9" height=".6" rx=".3" fill="${o.sunk?'#173A32':'#8FC3B4'}"/>`;return r};
  const hatch=(x,y,w=1.2,h=.9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${dk}" stroke-width=".18" opacity=".7"/>`;
  const aa=(x,y)=>`<circle cx="${x}" cy="${y}" r=".45" fill="${dk}"/><path d="M${x} ${y}h1" stroke="${dk}" stroke-width=".22"/>`;
  const X=f=>s+f*(W-2*s);let det='';
  if(L===1)det=bridge(2.2,3.4,2.6)+`<circle cx="7.3" cy="${cy}" r=".8" fill="${mid}" stroke="${dk}" stroke-width=".25"/><path d="M7.3 ${cy}h1.5" stroke="${dk}" stroke-width=".35"/>`+hatch(1.2,cy-.45,.8);
  else if(L===2)det=tur(X(.77),1,1.15)+bridge(X(.4),4.2)+funnel(X(.3))+tur(X(.16),-1,.95)+hatch(X(.62),cy-1.4)+hatch(X(.62),cy+.5)+aa(X(.52),cy-1.8)+aa(X(.52),cy+1.8);
  else if(L===3)det=tur(X(.86),1)+tur(X(.73),1,1.25)+bridge(X(.47),6.2,4)+funnel(X(.38))+funnel(X(.3))+tur(X(.1),-1)+boats(X(.22),X(.36))+aa(X(.62),cy-2)+aa(X(.62),cy+2)+hatch(X(.17),cy-.45);
  else det=tur(X(.88),1,1.5)+tur(X(.78),1,1.55)+bridge(X(.54),8,4.4)+funnel(X(.44))+funnel(X(.385))+tur(X(.22),-1,1.55)+tur(X(.12),-1,1.5)+boats(X(.3),X(.5))+aa(X(.69),cy-2.3)+aa(X(.69),cy+2.3)+aa(X(.33),cy)+`<circle cx="${X(.035)+1.3}" cy="${cy}" r="1.3" fill="none" stroke="#C9D6D0" stroke-width=".22" opacity=".8"/>`;
  return `<path d="${hull()}" transform="translate(.5 .8)" fill="rgba(0,30,80,.28)"/><path d="${hull()}" fill="url(#sbHull${o.sunk?'S':''})" stroke="${o.sunk?'#16352E':'#4A8A7C'}" stroke-width=".55"/><path d="${hull(.8)}" fill="${mid}" opacity=".55"/><path d="M${s+2} ${cy}H${W-s-bt}" stroke="${dk}" stroke-width=".15" opacity=".5"/><path d="${Array.from({length:Math.floor((W-2*s-bt-1.5)/1.6)},(_,k)=>`M${(s+2+k*1.6).toFixed(1)} ${(cy-hy*.78).toFixed(2)}v${(hy*1.56).toFixed(2)}`).join('')}" stroke="${dk}" stroke-width=".07" opacity=".55"/><path d="${hull(.93)}" fill="none" stroke="#5E9D8F" stroke-width=".22" opacity="${o.sunk?.15:.8}"/><path d="${hull()}" fill="url(#sbDeck)" opacity=".8"/>${det}${o.sunk?`<path d="${hull()}" fill="rgba(4,14,11,.35)"/>`:''}`}
function sbShip(cells,o={}){const L=cells.length,h=sbHoriz(cells),r=Math.floor(cells[0]/SN),c=cells[0]%SN;
  const tr=h?`translate(${c*10} ${r*10})`:`translate(${c*10} ${(r+L)*10}) rotate(-90)`;return `<g transform="${tr}">${sbSprite(L,o)}</g>`}
/* marks (static: nothing loops on the board) */
const sbXY=i=>[(i%SN)*10+5,Math.floor(i/SN)*10+5];
/* v15: a hit on a ship that is still afloat burns (static flame + smoke wisp, nothing loops); a sunk ship's cells are charred */
function sbHitMark(i,burn){const [x,y]=sbXY(i);return `<g class="sb-hit" data-m="${i}"><circle cx="${x}" cy="${y}" r="4" fill="#2A1408" opacity=".28"/><circle cx="${x}" cy="${y}" r="2.85" fill="#E3301C" stroke="#fff" stroke-width=".55"/><circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#8E1408" stroke-width=".3" opacity=".6"/><use href="#sbFire" transform="translate(${x} ${(y-.2).toFixed(2)}) scale(.82)"/></g>`}
function sbMissMark(i,auto){const [x,y]=sbXY(i);return auto?`<g class="sb-miss auto" data-m="${i}"><circle cx="${x}" cy="${y}" r=".9" fill="#fff" opacity=".72"/></g>`:`<g class="sb-miss" data-m="${i}"><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#fff" stroke-width=".3" opacity=".6"/><circle cx="${x+.2}" cy="${y+.3}" r="1.6" fill="#0A3A78" opacity=".3"/><circle cx="${x}" cy="${y}" r="1.55" fill="#fff"/><circle cx="${x+.35}" cy="${y+.4}" r=".9" fill="#D9E6F4"/><circle cx="${(x-.1).toFixed(2)}" cy="${(y-.1).toFixed(2)}" r=".95" fill="#fff"/></g>`}
const sbDeadMark=i=>{const [x,y]=sbXY(i);return `<g class="sb-dead sb-deadx" data-m="${i}"><path d="M${x-1.5} ${y-1.5}l3 3M${x+1.5} ${y-1.5}l-3 3" stroke="#E3301C" stroke-width=".95" stroke-linecap="round"/></g>`};
const SB_GRADS=`<linearGradient id="sbHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26594C"/><stop offset=".42" stop-color="#357867"/><stop offset=".58" stop-color="#2D6A5B"/><stop offset="1" stop-color="#1F4C41"/></linearGradient><linearGradient id="sbHullS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11302A"/><stop offset=".5" stop-color="#16352E"/><stop offset="1" stop-color="#0B211D"/></linearGradient><linearGradient id="sbDeck" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>`;
const sbFireSym=`<symbol id="sbFire" overflow="visible"><path d="M0 2.5C-2.4 2.5 -3 .4 -2.1 -1.2C-1.6 -.2 -.9 0 -.8 -.6C-1 -2.2 -.2 -3.6 .9 -4.4C.8 -3 1.7 -2.4 2.2 -1.4C2.6 -.6 3 .8 2.2 1.7C1.6 2.3 .8 2.5 0 2.5Z" fill="#FF4A1C"/><path d="M0 2.3C-1.5 2.3 -1.9 1 -1.3 -.1C-.9 .5 -.4 .5 -.3 0C-.4 -1.1 .2 -2 .9 -2.6C.9 -1.6 1.5 -1.1 1.7 -.4C2 .4 1.7 1.3 1.2 1.8C.8 2.1 .4 2.3 0 2.3Z" fill="#FFB21A"/><path d="M0 2.1C-.8 2.1 -1 1.3 -.6 .7C-.3 1 0 1 .1 .6C.1 0 .4 -.5 .8 -.8C.9 -.1 1.2 .3 1.2 .8C1.2 1.6 .6 2.1 0 2.1Z" fill="#FFF1A8"/></symbol>`;

  /* ---------------------------------------------------------------- */
  const paint = (el, h) => { const hk = h.replace(/--chd:[^;"]*;?/g, '').replace(/\bg[0-9a-z]{1,8}_/g, 'g_'); if (el.__hk === hk && el.firstChild) return false; el.__hk = hk; return L.paint(el, h) };
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const COLS = 'ABCDEFGHIJ';
  const cellName = c => COLS[c % SN] + (Math.floor(c / SN) + 1);
  // what has been shown so far: shots of the volley being fired appear one by one, in step with the TV
  function shown(S) {
    const p = S.pub, R = p.reveal; if (!R || p.phase !== 'reveal') return { hide: new Set(), sunkHide: new Set(), cur: -1 };
    const t = L.now() - p.rt0, k = Math.floor(t / p.shotMs), hide = new Set(), sunkHide = new Set();
    R.forEach((o, i) => { const at = i * p.shotMs + p.shotMs * .5; if (t < at) { if (!o.dup) hide.add(o.t + ':' + o.c); if (o.sunk) sunkHide.add(o.t + ':' + o.sunk.join(',')) } });
    return { hide, sunkHide, cur: Math.min(R.length - 1, k), t };
  }
  function sea(S, t, o) { // one player's sea as an svg. o: { ships (own fleet), pins [{c,col}], act, aim, fx }
    o = o || {}; const p = S.pub; SN = p.n; const W = SN * 10, V = shown(S), m = p.marks[t] || {}, sunkL = (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(',')));
    let grid = ''; for (let i = 0; i <= SN; i++) grid += `M${i * 10} 0V${W}M0 ${i * 10}H${W}`;
    const dead = new Set(sunkL.flat()), ar = new Set(); sunkL.forEach(sh => sh.forEach(x => { const r = Math.floor(x / SN), c = x % SN; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const r2 = r + a, c2 = c + b; if (r2 >= 0 && r2 < SN && c2 >= 0 && c2 < SN) ar.add(r2 * SN + c2) } }));
    let ships = ''; if (o.ships) ships = o.ships.map(sh => dead.has(sh[0]) ? `<g class="sb-dead">${sbShip(sh, { sunk: true })}</g>` : sbShip(sh)).join(''); else ships = sunkL.map(sh => `<g class="sb-dead">${sbShip(sh, { sunk: true })}</g>`).join('');
    let marks = ''; for (let i = 0; i < SN * SN; i++) { const v = m[i]; if (v == null || V.hide.has(t + ':' + i)) { if (v == null && ar.has(i) && !dead.has(i)) marks += sbMissMark(i, true); continue } marks += v === 1 ? (dead.has(i) ? sbDeadMark(i) : sbHitMark(i, true)) : sbMissMark(i) }
    const pins = (o.pins || []).map(q => { const [x, y] = sbXY(q.c); return `<g class="se-pin"><circle cx="${x}" cy="${y}" r="3.9" fill="none" stroke="${q.col}" stroke-width="1.1"/><path d="M${x - 5} ${y}h3M${x + 2} ${y}h3M${x} ${y - 5}v3M${x} ${y + 2}v3" stroke="${q.col}" stroke-width="1"/></g>` }).join('');
    let taps = ''; if (o.act) for (let i = 0; i < SN * SN; i++) if (m[i] == null && !ar.has(i)) taps += `<rect x="${(i % SN) * 10}" y="${Math.floor(i / SN) * 10}" width="10" height="10" fill="transparent" data-a="${o.act}" data-t="${t}" data-c="${i}"/>`;
    const lab = o.labels ? Array.from({ length: SN }, (_, k) => `<text x="${k * 10 + 5}" y="-2.2">${COLS[k]}</text><text x="-3.4" y="${k * 10 + 5}" dy=".36em">${k + 1}</text>`).join('') : '';
    return `<svg class="se-sea" viewBox="${o.labels ? '-7 -6.5 ' + (W + 8.5) + ' ' + (W + 8) : '-1 -1 ' + (W + 2) + ' ' + (W + 2)}" preserveAspectRatio="xMidYMid meet"><defs>${SB_GRADS}${sbFireSym}</defs>
      <rect x="0" y="0" width="${W}" height="${W}" rx="1.5" fill="url(#seWater)"/><defs><linearGradient id="seWater" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A6EB1"/><stop offset=".18" stop-color="#2B89DC"/><stop offset=".82" stop-color="#2B89DC"/><stop offset="1" stop-color="#1A6EB1"/></linearGradient></defs>
      ${lab ? `<g class="se-lab">${lab}</g>` : ''}<path d="${grid}" fill="none" stroke="#2372BB" stroke-width=".35"/><g>${ships}</g><g>${marks}</g>${o.fx || ''}${pins}${taps}</svg>`;
  }
  // moving water on top of a sea (one image sliding, cheap): never catches taps
  const water = (svg, lab) => { const W = SN * 10, a = lab ? [7 / (W + 8.5), 6.5 / (W + 8), W / (W + 8.5), W / (W + 8)] : [1 / (W + 2), 1 / (W + 2), W / (W + 2), W / (W + 2)], q = v => (v * 100).toFixed(2) + '%'; return `<div class="sewrap">${svg}<i class="sewv" style="left:${q(a[0])};top:${q(a[1])};width:${q(a[2])};height:${q(a[3])}"><u style="--chd:-${(L.now() % 14000)}ms"></u></i></div>` };
  const track = (S, t) => { const p = S.pub, V = shown(S), sz = (p.sizes[t] || p.sizes0).slice(), ns = (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(','))).map(sh => sh.length);
    return `<span class="se-trk">${sz.sort((a, b) => b - a).map(L2 => { const i = ns.indexOf(L2), d = i >= 0; if (d) ns.splice(i, 1); return `<i class="${d ? 'd' : ''}"><svg viewBox="0 0 ${L2 * 10} 10" style="aspect-ratio:${L2}">${sbSprite(L2, { sil: 1 })}</svg></i>` }).join('')}</span>` };
  const afloat = (S, t) => { const p = S.pub, V = shown(S); return (p.sizes[t] || p.sizes0).length - (p.sunk[t] || []).filter(sh => !V.sunkHide.has(t + ':' + sh.join(','))).length };

  if (!document.getElementById('se-css')) { const st = document.createElement('style'); st.id = 'se-css'; st.textContent = `
@font-face{font-family:"SW Display";src:url(fonts/FredokaSB.woff2) format("woff2");font-display:swap;size-adjust:96%;ascent-override:95%;descent-override:23%}
@font-face{font-family:"SW Body";src:url(fonts/Fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
html.ingame:has(.setv) .tvtop,html.ingame:has(.setv) #host,html.ingame:has(.setv) #bubble{display:none!important}
html.ingame:has(.setv) #stage{top:0;padding:0}
.setv{position:absolute;inset:0;overflow:hidden;font-family:"SW Body",ui-rounded,system-ui,sans-serif;color:#fff;background:radial-gradient(ellipse at 50% 30%,#1d4f86,#0d2a4f 70%,#081a33)}
.setv::before{content:"";position:absolute;inset:-50%;background:repeating-radial-gradient(circle at 30% 40%,rgba(255,255,255,.035) 0 2px,transparent 2px 60px);animation:sedrift 40s linear infinite}
@keyframes sedrift{to{transform:translate(120px,60px)}}
.seban{position:absolute;left:0;top:34px;display:flex;align-items:center;gap:22px;padding:14px 70px 18px 34px;background:linear-gradient(#2b2a4a,#171722);border-left:14px solid #F2559A;box-shadow:inset 0 -5px 0 #F2559A,0 8px 18px rgba(0,0,0,.35);clip-path:polygon(0 0,100% 0,calc(100% - 40px) 100%,0 100%);z-index:2}
.seban b{font-family:"SW Display",ui-rounded,sans-serif;font-size:48px;font-weight:400;letter-spacing:1px;line-height:1}.seban span{display:block;font-size:22px;font-weight:700;opacity:.9;margin-top:4px}
.seban .tm{font-family:"SW Display",ui-rounded,sans-serif;font-size:40px;color:#FFC1DA;min-width:70px;text-align:right}
.sestrip{position:absolute;left:0;bottom:0;height:7px;background:#FFC1DA;transition:width .3s linear}
.serow{position:absolute;left:30px;right:30px;top:170px;bottom:40px;display:flex;justify-content:center;align-items:center;gap:var(--gap,26px)}
.secard{position:relative;width:var(--cw);display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:28px;background:linear-gradient(#2b2a4a,#1b1a2c);border:4px solid var(--pc);box-shadow:0 12px 30px rgba(0,0,0,.45);transition:transform .25s,box-shadow .25s}
.secard.tgt{transform:scale(1.05);box-shadow:0 0 0 6px var(--sc,#F2559A),0 0 50px var(--sc,#F2559A)}
.secard.out .se-sea{filter:grayscale(.75) brightness(.7)}
.sehd{display:flex;align-items:center;gap:12px}:root .sehd .av{width:76px!important;height:76px!important;flex:none;overflow:hidden;display:grid;border-radius:50%;background:#fff;box-shadow:0 0 0 4px var(--pc);border:0!important;box-sizing:border-box}:root .sehd .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.sehd b{font-family:"SW Display",ui-rounded,sans-serif;font-weight:400;font-size:38px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sehd .meta{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}
.se-trk{display:flex;flex-wrap:wrap;gap:3px 7px;align-items:center}.se-trk i{position:relative;display:block;height:var(--th,25px)}.se-trk i svg{height:100%;display:block}.se-trk i.d svg{opacity:.32}.se-trk i.d::after{content:"";position:absolute;left:-3px;right:-3px;top:50%;height:5px;margin-top:-2px;border-radius:3px;background:#FF4A3D;transform:rotate(-12deg)}
.sewrap{position:relative}.sewv{position:absolute;overflow:hidden;border-radius:8px;pointer-events:none}.sewv u{position:absolute;left:-160px;right:0;top:-80px;bottom:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='80'%3E%3Cg fill='none' stroke='%23fff' stroke-width='3.4' stroke-linecap='round'%3E%3Cpath d='M12 20q9-9 18 0t18 0' opacity='.34'/%3E%3Cpath d='M92 34q8-8 16 0t16 0' opacity='.24'/%3E%3Cpath d='M44 62q10-9 20 0t20 0' opacity='.28'/%3E%3C/g%3E%3C/svg%3E") 0 0/160px 80px;animation:sewv 14s linear infinite;animation-delay:var(--chd)}@keyframes sewv{50%{transform:translate(80px,22px)}to{transform:translate(160px,80px)}}
.seban .tm{display:flex;align-items:center;gap:10px;min-width:0!important;padding:6px 20px 6px 14px;border-radius:99px;background:#fff!important;color:#2A2D3A!important;font-size:46px!important;line-height:1}.seban .tm svg{width:40px;height:40px}.seban .tm.hot{color:#D81F5B!important;animation:setm .5s ease-in-out infinite alternate}@keyframes setm{to{transform:scale(1.08)}}
.se-sea{width:100%;display:block;border-radius:10px}.se-sea .se-lab text{font-size:5px;fill:#cfe4ff;text-anchor:middle;font-weight:700}.sep .se-sea .se-lab text{fill:#3a5b85}
.sefoot{text-align:center;font-weight:700;font-size:30px;min-height:38px}.sefoot.ok{color:#7CF0B0}.sefoot .sd{display:inline-block;width:24px;height:24px;margin:0 5px;border-radius:50%;box-shadow:inset 0 0 0 4px #fff;opacity:.55;vertical-align:-4px}.sefoot .sd.on{background:#7CF0B0;box-shadow:none;opacity:1}
.seout{position:absolute;left:50%;top:55%;transform:translate(-50%,-50%) rotate(-8deg);font-family:"SW Display",ui-rounded,sans-serif;font-size:56px;color:#fff;background:#c8264f;padding:6px 26px;border-radius:16px;box-shadow:0 8px 0 #7a1230}
.sefire{position:absolute;left:50%;top:-58px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:var(--sc);padding:6px 18px 6px 6px;border-radius:999px;font-family:"SW Display",ui-rounded,sans-serif;font-size:26px;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.4);animation:sein .25s both}
:root .sefire .av{width:44px!important;height:44px!important;overflow:hidden;display:grid;border-radius:50%;background:#fff;border:0!important;box-sizing:border-box}:root .sefire .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.sepop{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:"SW Display",ui-rounded,sans-serif;font-size:84px;color:#fff;-webkit-text-stroke:8px #171722;paint-order:stroke;animation:sepop .9s ease-out both;pointer-events:none;white-space:nowrap}
.sepop.hit{color:#ff6a3d}.sepop.sunk{color:#FFD447;font-size:96px}.sepop.miss{color:#bfe3ff;font-size:60px}
@keyframes sepop{0%{opacity:0;transform:translate(-50%,-50%) scale(1.6)}20%{opacity:1;transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0}}
@keyframes sein{from{opacity:0;transform:translateX(-50%) translateY(10px)}}
svg.se-sea:has(.gnshot){overflow:visible}.gnshot .bl{animation:gnbl var(--t) linear var(--dl) both}@keyframes gnbl{0%{transform:translate(var(--sx),30px) scale(2.7)}25%{transform:translate(calc(var(--sx)*.72),2px) scale(2.6)}50%{transform:translate(calc(var(--sx)*.45),-13px) scale(2.2)}75%{transform:translate(calc(var(--sx)*.2),-13px) scale(1.6)}100%{transform:none}}.gnshot .sh{animation:gnsh var(--t) linear var(--dl) both}@keyframes gnsh{0%{opacity:0;transform:translate(var(--sx),34px) scale(2.4)}100%{opacity:.5;transform:none}}.se-boom circle{animation:seboom .6s ease-out both;transform-box:fill-box;transform-origin:center}@keyframes seboom{from{opacity:1;transform:scale(.2)}to{opacity:0;transform:scale(1.6)}}
.se-spk circle{animation:sespk .65s cubic-bezier(.2,.7,.4,1) both}@keyframes sespk{0%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y))}}
.seset{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:linear-gradient(#2b2a4a,#171722);border:6px solid #F2559A;border-radius:34px;padding:34px 60px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.5);min-width:760px;z-index:2}
.seset h1{margin:0;font-family:"SW Display",ui-rounded,sans-serif;font-weight:400;font-size:84px;color:#FFC1DA;text-shadow:0 6px 0 rgba(0,0,0,.45)}
.seset p{font-size:28px;font-weight:700;margin:10px 0}.seset .ppl{display:flex;justify-content:center;gap:22px;margin:22px 0}.seset .ppl div{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:22px;font-weight:700}
:root .seset .ppl .av{width:84px!important;height:84px!important;overflow:hidden;display:grid;border-radius:50%;background:#fff;box-shadow:0 0 0 5px var(--pc);border:0!important;box-sizing:border-box}:root .seset .ppl .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.seset .how{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:20px}.seset .how div{background:rgba(255,255,255,.08);border-radius:20px;padding:14px;font-size:21px;font-weight:700}.seset .how b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-weight:400;font-size:30px;color:#FFC1DA}
/* phone */
.sep{display:flex;flex-direction:column;gap:10px;padding-bottom:12px}
.sep .sebtns .btn,.sep>.btn{font-size:20px}.sep>.btn:disabled{opacity:1!important;background:#EADFE8!important;color:#6A5A70!important}.semine .se-trk{--th:16px}
.sep .se-sea{border-radius:12px;box-shadow:0 6px 18px rgba(10,40,90,.25)}
.setabs{display:flex;flex-wrap:wrap;gap:6px;padding:4px 2px}.setabs button{flex:none;display:flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:4px 12px 4px 4px;background:rgba(127,127,127,.14);font:inherit;font-weight:800;font-size:14px;color:inherit}
:root .setabs button .av{width:34px!important;height:34px!important;overflow:hidden;display:grid;border-radius:50%;background:#fff;box-shadow:0 0 0 3px var(--pc);border:0!important;box-sizing:border-box}:root .setabs button .av>*{width:100%!important;height:100%!important;border:0!important;box-sizing:border-box}
.setabs button.on{background:var(--pc);color:#fff}.setabs button em{font-style:normal;font-size:12px;opacity:.85}
.sehd2{display:flex;align-items:center;justify-content:space-between;font-weight:900}.sehd2 .dots{display:flex;gap:6px}.sehd2 .dots i{width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 3px var(--pc)}.sehd2 .dots i.on{background:var(--pc)}
.sebtns{display:flex;gap:10px}.sebtns .btn{flex:1}
.semine{display:flex;gap:10px;align-items:center}.semine .se-sea{width:42%;flex:none}.semine span{font-size:14px;font-weight:800;opacity:.8}
.sewait{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding-top:8px}.sewait b{font-size:24px}.sewait span{font-size:16px;font-weight:700;opacity:.85}
.seseg{display:flex;gap:6px}.seseg button{flex:1;border:0;border-radius:14px;padding:12px 4px;font:inherit;font-weight:900;font-size:15px;background:rgba(127,127,127,.15);color:inherit}.seseg button.on{background:#2B89DC;color:#fff}
`; document.head.appendChild(st) }

  /* ---------------- TV ---------------- */
  function tvHTML(S) {
    const p = S.pub, P = p.P, n = P.length;
    if (p.phase === 'setup') return `<div class="setv"><div class="seset"><h1>Sea Battle</h1><p>Hide your fleet. Hunt everyone else's. Last fleet afloat wins.</p>
      <div class="ppl">${P.map(s => `<div style="--pc:${colOf(S, s)}">${L.av(s)}<span>${nm(S, s)}</span></div>`).join('')}</div>
      <p>${p.n}×${p.n} seas · ${p.sizes0.length} ships each</p>
      <div class="how"><div><b>Hide</b>Shuffle your fleet on your phone until you like it</div><div><b>Aim</b>Tap 3 cells on anyone's sea, then FIRE</div><div><b>Sink</b>A fleet with every ship sunk is out</div></div>
      <p style="margin-top:20px;opacity:.85">${nm(S, P[0])} picks the sea size and starts on their phone</p></div></div>`;
    const V = shown(S), R = p.reveal, cur = R && V.cur >= 0 && V.t >= 0 ? R[V.cur] : null, shotT = cur ? V.t - V.cur * p.shotMs : 0;
    const secs = p.dl ? Math.max(0, Math.ceil((p.dl - L.now()) / 1000)) : 0, aimMs = 30000;
    const sub = p.phase === 'place' ? 'Hide your fleet on your phone' : p.phase === 'aim' ? ((w => !w.length ? 'Everyone is ready!' : w.length < P.filter(s => !p.out[s]).length ? `Waiting for ${w.map(s => nm(S, s)).join(' and ')}` : `Pick ${p.spv} spots on your phone, then FIRE`)(P.filter(s => !p.out[s] && !p.locked[s]))) : p.phase === 'reveal' ? 'Fire!' : '';
    const strip = p.phase === 'aim' ? Math.max(0, (p.dl - L.now()) / aimMs * 100) : p.phase === 'place' ? Math.max(0, (p.dl - L.now()) / 45000 * 100) : 0;
    const ban = `<div class="seban"><div><b>${p.phase === 'place' ? 'HIDE YOUR SHIPS' : 'ROUND ' + p.volley}</b><span>${sub}</span></div>${p.phase === 'aim' || p.phase === 'place' ? `<div class="tm ${secs <= 5 ? 'hot' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.4"/><path d="M12 8.6V13l3 2M9.4 2.2h5.2"/></svg>${secs}</div>` : ''}<i class="sestrip" style="width:${strip.toFixed(1)}%"></i></div>`;
    const cw = Math.min(650, Math.floor((1860 - (n - 1) * 26) / n) - 0);
    const cards = P.map(s => {
      const out = p.out[s] && !(R && R.some((o, i) => o.t === s && o.out && i * p.shotMs + p.shotMs * .5 > V.t)), isT = cur && cur.t === s && shotT < p.shotMs;
      let foot = '';
      if (p.phase === 'place') foot = p.ready[s] ? '<div class="sefoot ok">✓ Fleet hidden</div>' : '<div class="sefoot">Hiding ships…</div>';
      else if (p.phase === 'aim') foot = out ? '<div class="sefoot">&nbsp;</div>' : p.locked[s] ? '<div class="sefoot ok">✓ Locked in</div>' : `<div class="sefoot">Aiming ${Array.from({ length: p.spv }, (_, i) => `<i class="sd ${i < (p.npick[s] || 0) ? 'on' : ''}"></i>`).join('')}</div>`;
      else foot = `<div class="sefoot">${afloat(S, s)} ship${afloat(S, s) === 1 ? '' : 's'} afloat</div>`;
      let fx = '';
      if (isT) { SN = p.n; const [x, y] = sbXY(cur.c), col = colOf(S, cur.by); fx = shotT < p.shotMs * .5 ? `<g><circle cx="${x}" cy="${y}" r="4.2" fill="none" stroke="${col}" stroke-width="1.3"/><path d="M${x - 6} ${y}h3.5M${x + 2.5} ${y}h3.5M${x} ${y - 6}v3.5M${x} ${y + 2.5}v3.5" stroke="${col}" stroke-width="1.2"/></g>${/* gnbrd-p1 the shot flies in */ `<g transform="translate(${x} ${y})" class="gnshot" style="--t:${Math.round(p.shotMs * .5)}ms;--dl:-${Math.max(0, Math.round(shotT))}ms;--sx:${x > SN * 5 ? -34 : 34}px"><ellipse class="sh" rx="2.6" ry="1.7" fill="#06264f"/><g class="bl"><circle r="2.7" fill="#20233A" stroke="#fff" stroke-width=".5"/><circle cx="-.9" cy="-1" r=".75" fill="#fff" opacity=".75"/></g></g>`}` : (cur.r ? `<g class="se-boom"><circle cx="${x}" cy="${y}" r="11" fill="#FF6A2B" opacity=".9"/><circle cx="${x}" cy="${y}" r="7" fill="#FFD447"/></g><g class="se-spk">${Array.from({ length: 10 }, (_, k) => `<circle cx="${x}" cy="${y}" r="${k % 2 ? 1.3 : 1.9}" fill="${k % 3 ? '#FFB21A' : '#fff'}" style="--x:${(Math.cos(k * .63) * 15).toFixed(1)}px;--y:${(Math.sin(k * .63) * 15).toFixed(1)}px"/>`).join('')}</g>` : `<g class="se-boom"><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="#DDF1FF" stroke-width="1.4"/></g><g class="se-spk">${Array.from({ length: 8 }, (_, k) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fff" style="--x:${((k - 3.5) * 2.4).toFixed(1)}px;--y:${(-13 + Math.abs(k - 3.5) * 2).toFixed(1)}px"/>`).join('')}</g>`) }
      const pop = isT && shotT >= p.shotMs * .5 ? `<div class="sepop ${cur.sunk ? 'sunk' : cur.r ? 'hit' : 'miss'}">${cur.out ? 'FLEET SUNK!' : cur.sunk ? 'SUNK!' : cur.r ? 'HIT!' : cur.dup ? 'ALREADY HIT' : 'SPLASH'}</div>` : '';
      const fire = isT ? `<div class="sefire" style="--sc:${colOf(S, cur.by)}${shotT >= p.shotMs * .5 ? ';animation:none' : ''}">${L.av(cur.by)}${nm(S, cur.by)} fires at ${cellName(cur.c)}</div>` : '';
      return `<div class="secard ${out ? 'out' : ''} ${isT ? 'tgt' : ''}" style="--pc:${colOf(S, s)};--sc:${cur ? colOf(S, cur.by) : '#FFD447'};--cw:${cw}px">${fire}<div class="sehd">${L.av(s)}<div class="meta"><b>${nm(S, s)}</b>${track(S, s)}</div></div>${water(sea(S, s, { fx, labels: n <= 3 }), n <= 3)}${foot}${out ? '<div class="seout">SUNK</div>' : ''}${pop}</div>`;
    }).join('');
    return `<div class="setv">${ban}<div class="serow">${cards}</div></div>`;
  }
  L.game('tvsea', {
    title: 'Sea Battle', hideHost: true, noBubble: true, noLeadBan: true,
    tv(el, S) {
      const draw = () => { const S2 = L.state; if (!S2 || S2.key !== 'tvsea' || !el.isConnected) return false; const k = shown(S2); const sig = S2.v + ':' + k.cur + ':' + (k.t != null ? Math.floor((k.t - k.cur * S2.pub.shotMs) / (S2.pub.shotMs * .5)) : '') + ':' + (S2.pub.dl ? Math.ceil((S2.pub.dl - L.now()) / 1000) : ''); if (el.__sig === sig) return true; el.__sig = sig; paint(el, tvHTML(S2)); return true };
      draw(); clearInterval(el.__seT); el.__seT = setInterval(() => { if (!draw()) clearInterval(el.__seT) }, 120);
    },
    ph(el, S) {
      const p = S.pub, me = L.seat, pv = S.priv || {};
      if (p.over) return paint(el, `<div class="sewait">${L.fig(me, p.over.winner === me ? 'cheer' : 'happy')}<b>${p.over.winner === me ? 'Your fleet is the last afloat!' : p.over.winner === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc(p.over.summary)}</span></div>`);
      if (!p.P.includes(me)) return paint(el, `<div class="sewait"><b>Watch the TV</b><span>Sea Battle is on</span></div>`);
      SN = p.n;
      if (p.phase === 'setup') {
        if (me !== p.P[0]) return paint(el, `<div class="sewait">${L.fig(me, 'happy')}<b>Sea Battle</b><span>${nm(S, p.P[0])} picks the sea size and starts.</span></div>`);
        return paint(el, `<h1 class="h">Sea Battle</h1><p class="hs">Everyone hides a fleet. Each volley you pick 3 shots on anyone's sea. Last fleet afloat wins.</p>
          <div class="seseg" style="margin:14px 0">${[[7, 'Quick 7×7'], [8, 'Classic 8×8'], [10, 'Big 10×10']].map(([v, t]) => `<button class="${v === p.n ? 'on' : ''}" data-a="se-n" data-v="${v}">${t}</button>`).join('')}</div>
          <p class="hs">${p.n === 7 ? 'About 10 minutes with 5 players.' : p.n === 8 ? 'About 15 minutes with 5 players.' : 'A long game: 25 minutes or more with 5 players.'}</p><button class="btn pink" data-a="se-go">Start</button>`);
      }
      if (p.phase === 'place') {
        if (!pv.fleet) return paint(el, `<div class="sewait"><b>Getting your fleet…</b></div>`);
        return paint(el, `<div class="sep"><h1 class="h" style="margin:0">Hide your fleet</h1><p class="hs" style="margin:0">${pv.ready ? 'Hidden! Waiting for everyone else.' : 'Shuffle until you like it. Nobody else can see this.'}</p>${sea(S, me, { ships: pv.fleet, labels: true })}
          <div class="sebtns">${pv.ready ? '' : '<button class="btn ghost" data-a="se-shuf">Shuffle</button><button class="btn pink" data-a="se-ready">Ready</button>'}</div></div>`);
      }
      const out = !!p.out[me], rivals = p.P.filter(s => s !== me && !p.out[s]);
      const mine = pv.fleet ? `<div class="semine">${sea(S, me, { ships: pv.fleet })}<span>Your fleet<br>${afloat(S, me)} of ${p.sizes0.length} ships afloat</span></div>` : '';
      if (out) return paint(el, `<div class="sewait">${L.fig(me, 'sad')}<b>Your fleet sank</b><span>Watch the TV to see who wins.</span></div>${mine}`);
      if (p.phase === 'aim' && !pv.locked) {
        let tab = el.__seTab; if (!rivals.includes(tab)) tab = el.__seTab = rivals[0];
        const picks = pv.picks || [], left = p.spv - picks.length;
        return paint(el, `<div class="sep"><div class="sehd2" style="--pc:${colOf(S, me)}"><span>${left ? `Tap ${left} ${left < p.spv ? 'more ' : ''}spot${left === 1 ? '' : 's'}` : 'Ready to fire!'}</span><span class="dots">${Array.from({ length: p.spv }, (_, i) => `<i class="${i < picks.length ? 'on' : ''}"></i>`).join('')}</span></div>
          <div class="setabs">${rivals.map(s => `<button class="${s === tab ? 'on' : ''}" style="--pc:${colOf(S, s)}" data-a="se-tab" data-t="${s}">${L.av(s)}${nm(S, s)} <em>${picks.filter(q => q.t === s).length ? '🎯' + picks.filter(q => q.t === s).length : afloat(S, s) + ' ship' + (afloat(S, s) === 1 ? '' : 's')}</em></button>`).join('')}</div>
          ${water(sea(S, tab, { act: 'se-c', labels: true, pins: picks.filter(q => q.t === tab).map(q => ({ c: q.c, col: '#FFE14D' })) }), true)}
          <button class="btn pink" data-a="se-fire" ${picks.length ? '' : 'disabled'}>${!picks.length ? `Tap ${p.spv} spots on the water` : picks.length < p.spv ? `Fire ${picks.length} now, or tap ${left} more` : 'FIRE!'}</button>${mine}</div>`);
      }
      if (p.phase === 'aim') return paint(el, `<div class="sewait"><b>Shots locked in</b><span>${(pv.picks || []).map(q => `${nm(S, q.t)} ${cellName(q.c)}`).join(' · ')}</span><span>Waiting for the others…</span></div>${mine}`);
      return paint(el, `<div class="sewait"><b>Watch the TV!</b><span>Every shot is landing now</span></div>${mine}`);
    },
    act(a, b) {
      const d = b && b.dataset || {};
      if (a === 'se-n') L.g('n', { v: +d.v });
      if (a === 'se-go') L.g('go');
      if (a === 'se-shuf') { L.g('shuf'); L.buzz && L.buzz(10) }
      if (a === 'se-ready') { L.g('ready'); L.buzz && L.buzz(20) }
      if (a === 'se-tab') { const el = document.getElementById('gm'); if (el) { el.__seTab = d.t; el.__hk = null; GV.tvsea.ph(el, L.state) } }
      if (a === 'se-c') { L.g('pick', { tg: d.t, c: +d.c }) /* bdn-seatap */; L.buzz && L.buzz(12) }
      if (a === 'se-fire') { L.g('fire'); L.buzz && L.buzz([20, 30, 60]) }
    },
  });
  // phones follow the TV's reveal: repaint while a volley is firing
  setInterval(() => { try { const S = L.state; if (!S || S.key !== 'tvsea' || !S.pub || S.pub.phase !== 'reveal' || document.documentElement.classList.contains('tv')) return; const el = document.getElementById('gm'); if (el) GV.tvsea.ph(el, S) } catch (_) { } }, 300);
})();
/* bdn-p2 */
