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
/*wk71a*/
  /* wk-p71 one phone held upright: the balloons get the whole screen, both players watch from the hill, and the letters sit under the phrase.
     Rules and turns are untouched, only the picture. Off: window.__wkOff */
  const GX = { el: null, S: null, k: -1 };
  const gxE = p => p.phase === 'end' || p.phase === 'done';
  const gxOK = p => { try { return !window.__wkOff && !!window.TV3D_CFG && !/\/tv/.test(location.pathname) && innerHeight > innerWidth * 1.15 && p.P[0] === L.seat && (p.phase === 'play' || (GX.el || !p.over) && (gxE(p))) } catch (_) { return false } };
  const gxRM = (() => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches } catch (_) { return false } })();
  function gxOff() { if (!GX.el) return; document.documentElement.classList.remove('hyxon', 'hgxon'); try { GX.el.remove() } catch (_) { } GX.el = null }
  const GXCSS = `
html.hgxon #tvwrap,html.hgxon #gm,html.hgxon #bighint{visibility:hidden!important}
#hgx{position:fixed;inset:0;z-index:45;overflow:hidden;overflow:clip;display:flex;flex-direction:column;-webkit-user-select:none;user-select:none;font-family:"SW Display",Fredoka,system-ui,sans-serif;color:#2A2D3A;background:linear-gradient(#4FA8F2,#8FD0FF 46%,#CDEBFF 62%,#FBE3EF)}
#hgx *{box-sizing:border-box}
.gxhud{flex:none;margin:calc(9px + env(safe-area-inset-top,0px)) 10px 0 62px;display:flex;gap:6px;position:relative;z-index:4}
.gxc{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:6px;height:46px;padding:0 6px 0 5px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2px #E3E6F0,0 3px 8px rgba(20,50,110,.2)}
.gxc.t{box-shadow:inset 0 0 0 3px var(--pc),0 3px 10px rgba(20,50,110,.28)}
:root .gxc .av{width:34px!important;height:34px!important;flex:none;border-radius:50%;overflow:hidden;background:#fff;box-shadow:0 0 0 2px var(--pc);border:0!important;display:grid}:root .gxc .av>*{width:100%!important;height:100%!important;border:0!important}
.gxc>div{flex:1;min-width:0}.gxc b{display:block;font-weight:600;font-size:15px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.gxc span{display:block;overflow:hidden;font-size:12px;line-height:1.2;color:#5E6273;white-space:nowrap}
.gxc i{font-style:normal;font-weight:600;font-size:19px;line-height:32px;min-width:32px;padding:0 5px;text-align:center;border-radius:10px;background:var(--pc);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35);flex:none}
.gxhud.m .gxc{flex-direction:column;height:auto;padding:5px 2px 4px;gap:2px}.gxhud.m .gxc>div,.gxhud.m .gxc .av{flex:none;max-width:100%}.gxhud.m .gxc span{display:none}.gxhud.m .gxc b{font-size:12px;padding:0 2px}.gxhud.m .gxc i{font-size:15px;line-height:20px;border-radius:7px}
@media (max-width:350px){.gxhud:not(.m) .gxc .av{display:none!important}.gxhud:not(.m) .gxc{padding-left:9px}}
.gxsky{flex:1 1 0;min-height:0;position:relative}
.gxsky .cl{position:absolute;aspect-ratio:2.05;background:url(art/hang/cloud.webp) center/contain no-repeat;animation:gxcl 11s ease-in-out infinite alternate}@keyframes gxcl{to{transform:translateX(34px)}}
.gxhill{position:absolute;left:-12%;right:-12%;bottom:-34px;height:calc(15% + 34px);border-radius:50% 50% 0 0/100% 100% 0 0;background:linear-gradient(#8ADB7C,#5DBE68 calc(100% - 34px));box-shadow:inset 0 5px 0 rgba(255,255,255,.4)}
.gxhill::after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle,#fff 1.6px,transparent 2.2px) 8px 14px/46px 30px,radial-gradient(circle,#FFB3D3 1.8px,transparent 2.4px) 30px 26px/62px 38px;opacity:.75;-webkit-mask-image:linear-gradient(transparent 8%,#000 26%);mask-image:linear-gradient(transparent 8%,#000 26%)}
.gxfig{position:absolute;bottom:3%;height:max(min(46%,230px),min(104px,74%));aspect-ratio:.8;z-index:2;pointer-events:none}.gxfig.a{left:1%}.gxfig.b{right:1%}
.gxfig::before{content:"";position:absolute;left:18%;right:18%;bottom:0;height:7%;border-radius:50%;background:rgba(20,70,40,.28)}
.gxfig .fig{position:absolute;inset:0;width:100%!important;height:100%!important;margin:0!important;display:grid;place-items:center}.gxfig .fig img,.gxfig .fig svg,.gxfig .fig canvas{width:100%!important;height:100%!important;object-fit:contain;object-position:50% 100%;max-width:none!important}
.gxfig.jump{animation:gxj .36s ease-in-out 6 alternate}@keyframes gxj{to{transform:translateY(-12%)}}
.gxbal{position:absolute;left:50%;top:0;height:100%;aspect-ratio:.72;transform:translateX(-50%);z-index:1}.gxbal>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.gxs{transition:transform .9s cubic-bezier(.3,.1,.3,1)}.gxs.down{transition:transform .8s cubic-bezier(.5,0,.9,.6)}.gxs.up{transition:transform 3.6s cubic-bezier(.5,0,.8,.7)}
.gxf{animation:gxf 2.9s ease-in-out infinite alternate;transform-box:view-box;transform-origin:50% 0}@keyframes gxf{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg) translateY(-8px)}}
.gxs.down .gxf{animation:none}
.gxp{animation:gxp .5s ease-out both}@keyframes gxp{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(1.5)}}.gxp{transform-box:fill-box;transform-origin:center}
.gxpt{animation:gxt 1.1s ease-out both;transform-box:fill-box;transform-origin:center}@keyframes gxt{0%{opacity:0;transform:scale(.3)}18%{opacity:1;transform:scale(1.15)}70%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-16px)}}
.gxw{flex:none;position:relative;z-index:3;padding:6px 10px 0;text-align:center}
#hgx .gxw::before{content:"";position:absolute;left:0;right:0;top:-1px;height:120vh;z-index:-1;background:linear-gradient(#5DBE68,#47A85F 30%,#2F8A56 70%)}
.gxcat{display:inline-block;background:#F2559A;color:#fff;font-weight:600;font-size:17px;line-height:1;padding:7px 16px;border-radius:99px;box-shadow:0 3px 0 #C2337A}
.gxb{display:flex;flex-wrap:wrap;justify-content:center;gap:7px calc(var(--t)*.5);margin:9px 0 8px}.gxb div{display:flex;gap:4px}
.gxb i{font-style:normal;width:var(--t);height:calc(var(--t)*1.2);border-radius:calc(var(--t)*.2);display:grid;place-items:center;font-weight:600;font-size:calc(var(--t)*.82);line-height:1;background:#fff;box-shadow:0 3px 0 #1F6A3F,0 6px 10px rgba(10,60,30,.25)}
.gxb i.gh{background:linear-gradient(#F4F9FF,#D3E4FB)}.gxb i.x{background:#FFE0EA;color:#B3174F}.gxb i.gn{animation:gxn .5s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i)*70ms)}@keyframes gxn{0%{transform:rotateX(90deg)}100%{transform:none}}
.gxm{display:inline-block;max-width:100%;font-weight:600;font-size:18px;line-height:1.2;padding:7px 18px;border-radius:99px;background:#2A2D3A;color:#fff}.gxm.me{background:#fff;box-shadow:0 3px 8px rgba(20,50,110,.18);color:#2A2D3A}.gxm.good{background:#D9F7DC;color:#155A2A}.gxm.bad{background:#FFE0EA;color:#A3154A}
.gxk{flex:none;display:grid;grid-template-columns:repeat(7,1fr);gap:7px 6px;width:100%;max-width:720px;margin:0 auto;padding:10px 10px calc(14px + env(safe-area-inset-bottom,0px));position:relative;z-index:3}
.gxk button{height:clamp(44px,6.4vh,70px);border:0;border-radius:13px;background:#fff;color:#2A2D3A;font:600 clamp(20px,2.7vh,30px)/1 "SW Display",Fredoka,sans-serif;box-shadow:0 3px 0 #1B6440,0 5px 10px rgba(10,60,30,.2);padding:0;touch-action:manipulation}
.gxk button:active{transform:translateY(3px);box-shadow:none}
.gxk button.y{background:#FFC1DA;color:#8E1650;box-shadow:none}.gxk button.n{background:#2A7A4C;color:#BFE5CB;box-shadow:none;text-decoration:line-through}.gxk.w button:not(.y):not(.n){background:#DDEFE2;color:#4B6A57;box-shadow:none}.gxk.w button.s{background:#C9849F!important;color:#fff!important}
.gxk button.s{grid-column:span 2;background:linear-gradient(#F2559A,#D93C84);color:#fff;font-size:clamp(17px,2.2vh,24px);box-shadow:0 3px 0 #A82A66}
.gxsol{position:absolute;left:10px;right:10px;top:calc(62px + env(safe-area-inset-top,0px));z-index:9;max-width:520px;margin:0 auto;background:#fff;border-radius:22px;padding:14px;box-shadow:0 14px 40px rgba(20,30,80,.4);display:none}.gxsol.on{display:block;animation:gxn .25s ease-out}
.gxsol b{display:block;font-weight:600;font-size:19px;margin:0 0 2px}.gxsol small{display:block;font-size:14px;color:#5E6273;margin-bottom:9px}
.gxsol input{width:100%;height:50px;border-radius:14px;border:2.5px solid #2A2D3A;background:#fff;color:#2A2D3A;font:600 20px "SW Display",Fredoka,sans-serif;padding:0 14px;text-transform:uppercase;-webkit-user-select:text;user-select:text}
.gxsol div{display:flex;gap:8px;margin-top:10px}.gxsol button{flex:1;height:48px;border:0;border-radius:99px;font:600 18px "SW Display",Fredoka,sans-serif;background:#EEF0F6;color:#2A2D3A}.gxsol button[type=submit]{background:linear-gradient(#F2559A,#D93C84);color:#fff}
.gxcf{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:hidden}.gxcf i{position:absolute;top:-16px;width:9px;height:14px;border-radius:2px;animation:gxc 2.4s linear both}@keyframes gxc{to{transform:translate(var(--dx),110vh) rotate(900deg)}}
@media (min-width:600px){.gxm,.gxcat{font-size:23px}.gxc{height:56px}.gxc b{font-size:19px}.gxc span{font-size:15px}.gxk{gap:10px}}
@media (prefers-reduced-motion:reduce){#hgx *{animation:none!important;transition:none!important}.gxp,.gxpt{display:none}}`;
  function gxOn() {
    if (GX.el && GX.el.isConnected) return; gxOff(); GX.k = -1;
    if (!document.getElementById('gx-css')) { const st = document.createElement('style'); st.id = 'gx-css'; st.textContent = GXCSS; document.head.appendChild(st) }
    const d = document.createElement('div'); d.id = 'hgx'; d.innerHTML = '<div class="gxhud"></div><div class="gxsky"><div class="cl" style="left:4%;top:12%;width:27%"></div><div class="cl" style="right:3%;top:5%;width:24%;animation-duration:15s"></div><div class="cl" style="right:9%;top:36%;width:19%;opacity:.85;animation-duration:13s"></div><div class="gxhill"></div><div class="gxfig a"></div><div class="gxfig b"></div><div class="gxbal"></div></div><div class="gxw"><div class="gxcat"></div><div class="gxb"></div><div class="gxm"></div></div><div class="gxk"></div><form class="gxsol"><b>Know the whole thing?</b><small>A wrong answer pops a balloon.</small><input maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" enterkeyhint="send" aria-label="Your answer"><div><button type="button" data-x="1">Not yet</button><button type="submit">Solve it</button></div></form><div class="gxcf"></div>';
    document.body.appendChild(d); GX.el = d; d.addEventListener('scroll', () => { if (d.scrollTop || d.scrollLeft) d.scrollTop = d.scrollLeft = 0 }); document.documentElement.classList.add('hyxon', 'hgxon'); const f = d.querySelector('.gxsol'), i = f.querySelector('input'), shut = () => { f.classList.remove('on'); i.blur() };
    d.querySelector('.gxk').addEventListener('click', e => { const b = e.target.closest('button'), p = GX.S && GX.S.pub; if (!b || !p || p.phase !== 'play' || p.turn !== L.seat) return; if (b.dataset.s) { f.classList.add('on'); i.value = ''; i.focus(); return } if (b.dataset.c && !p.used.includes(b.dataset.c)) { L.g('letter', { v: b.dataset.c }); L.buzz && L.buzz(15) } });
    f.addEventListener('click', e => { if (e.target.dataset.x) shut() }); f.addEventListener('submit', e => { e.preventDefault(); e.stopPropagation(); const v = i.value.trim(); if (!v) return; shut(); L.g('solve', { v }); L.buzz && L.buzz(15) }); GX.shut = shut;
    try { ['pout', 'cheer', 'happy'].forEach(m => GX.S.pub.P.slice(0, 2).forEach(s => L.fig(s, m))) } catch (_) { }
  }
  const GXX = [96, 176, 256, 134, 216, 176], GXY = [92, 60, 92, 156, 156, 204]; // six balloons in a bunch; the last ones to pop sit in the middle
  const GXO = [0, 2, 3, 4, 1, 5];
  function gxBal(p, l) {
    const short = (GX.el.querySelector('.gxsky').clientHeight || 300) < 190, gy = short ? 268 : 392, just = /^(miss|wrong|lost)$/.test(l.kind || ''), lost = gxE(p) && !p.won, up = gxE(p) && !!p.won; let h = '', o = '';
    GXO.forEach((i, n) => { const x = GXX[i], y = GXY[i], on = n >= p.pops; if (on) h += `<path d="M${x} ${y + 56} Q${(x + 176) / 2 + (x < 176 ? 8 : -8)} ${(y + gy) / 2} 176 ${gy}" stroke="#fff" stroke-width="2.6" fill="none" opacity=".9"/>`; else if (just && n === p.pops - 1) o = `<g class="gxp">${[...Array(10)].map((_, q) => { const a = q * .628; return `<line x1="${x + Math.cos(a) * 30}" y1="${y + Math.sin(a) * 34}" x2="${x + Math.cos(a) * 58}" y2="${y + Math.sin(a) * 64}" stroke="${BAL[i]}" stroke-width="9" stroke-linecap="round"/>` }).join('')}</g><text class="gxpt" x="${x}" y="${y + 14}" text-anchor="middle" font-size="46" font-weight="600" fill="#fff" stroke="#2A2D3A" stroke-width="9" stroke-linejoin="round" paint-order="stroke">POP!</text>` });
    GXO.forEach((i, n) => { if (n >= p.pops) h += `<image href="art/hang/b${i}.webp" x="${GXX[i] - 47}" y="${GXY[i] - 56}" width="94" height="121.5"/>` });
    return `<svg viewBox="0 -62 352 ${gy + 174}"><g class="gxs${lost ? ' down' : up ? ' up' : ''}" style="transform:translateY(${up ? -760 : lost ? 4 : (-54 + p.pops * 9)}px)"><g class="gxf">${h}<image href="art/hang/gift.webp" x="116" y="${gy - 16}" width="120" height="120"/></g></g>${o}</svg>`;
  }
  function gxPaint(q, h) { const e = GX.el.querySelector(q); if (e.__hk !== h) { e.__hk = h; L.paint(e, h) } return e }
  function hgx(S) {
    const p = S.pub; GX.S = S; if (!gxOK(p) || p.over && GX.out === p.gid) { gxOff(); return } gxOn();
    if (p.over) { if (!GX.ot) GX.ot = setTimeout(() => { GX.ot = 0; GX.out = p.gid; gxOff() }, 1500) } else if (GX.ot) { clearTimeout(GX.ot); GX.ot = 0 } if (!p.over) GX.out = null;
    const me = L.seat, l = p.last || {}, mine = p.phase === 'play' && p.turn === me, fresh = GX.k !== p.k, first = GX.k < 0; GX.k = p.k; const opp = p.P.length > 1 ? (p.turn !== me ? p.turn : l.by && l.by !== me ? l.by : GX.opp && p.P.includes(GX.opp) ? GX.opp : p.P[1]) : null; GX.opp = opp; if (!mine) GX.shut();
    const many = p.P.length > 2; gxPaint('.gxhud', p.P.map(s => `<div class="gxc${p.phase === 'play' && p.turn === s ? ' t' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<div><b>${s === me ? 'You' : nm(S, s)}</b><span>${s === me ? `Round ${p.round}/${p.rounds}` : p.turn === s && p.phase === 'play' ? 'Thinking...' : 'Points'}</span></div><i>${p.scores[s]}</i></div>`).join('')).classList.toggle('m', many);
    gxPaint('.gxbal', gxBal(p, fresh ? l : GX.l || l)); GX.l = l;
    const mood = s => gxE(p) ? (p.won ? (p.won === s ? 'cheer' : 'happy') : 'pout') : l.by === s ? (l.kind === 'hit' ? 'cheer' : 'pout') : 'happy';
    [['.a', me], ['.b', opp]].forEach(([c, s]) => { const e = gxPaint('.gxfig' + c, s ? L.fig(s, mood(s)) : ''); e.style.display = s ? '' : 'none'; e.classList.toggle('jump', !!s && mood(s) === 'cheer') });
    gxPaint('.gxcat', esc(p.cat || ''));
    const words = p.board.split(' '), W = innerWidth, H = innerHeight, mx = Math.max(...words.map(w => w.length)), rowsAt = t => { let r = 1, x = 0; for (const w of words) { const q = w.length * (t + 4) - 4; if (x && x + t * .5 + q > W - 20) { r++; x = q } else x += (x ? t * .5 : 0) + q } return r };
    let t = Math.min(W > 600 ? 64 : 42, Math.floor((W - 22 - (mx - 1) * 4) / mx)); while (t > 20 && rowsAt(t) * (t * 1.2 + 7) > H * .2) t--;
    let n = 0; const lost = gxE(p) && !p.won, c = l.kind === 'hit' ? l.c : null, all = gxE(p);
    const b = gxPaint('.gxb', words.map(w => `<div>${w.split('').map(x => x === '_' ? '<i class="gh"></i>' : `<i class="${(x === c || all && !p.used.includes(x)) ? 'gn' : ''}${lost && !p.used.includes(x) ? ' x' : ''}" style="--i:${x === c || all ? n++ : 0}">${x}</i>`).join('')}</div>`).join('')); b.style.setProperty('--t', t + 'px'); b.setAttribute('aria-label', p.board.replace(/_/g, ' blank '));
    const who = s => s === me ? 'You' : nm(S, s), bl = p.POPS - p.pops; let m = '', mc = '';
    if (l.kind === 'solved' || l.kind === 'done') { m = `${who(l.by)} got it! +${l.pts}`; mc = 'good' } else if (gxE(p)) { m = 'All the balloons popped!'; mc = 'bad' }
    else if (l.kind === 'hit') { m = mine ? `${l.n} ${l.c}${l.n > 1 ? '’s' : ''}! +${l.pts}. Go again` : `${who(l.by)}: ${l.n} ${l.c}${l.n > 1 ? '’s' : ''}! +${l.pts}`; mc = 'good' } else if (l.kind === 'miss') { m = `No ${l.c}. ${mine ? 'Your turn' : nm(S, p.turn) + '’s turn'}`; mc = 'bad' } else if (l.kind === 'wrong') { m = `Not “${esc(l.guess)}”. ${mine ? 'Your turn' : nm(S, p.turn) + '’s turn'}`; mc = 'bad' } else { m = mine ? 'Tap a letter' : `${nm(S, p.turn)} is thinking...`; mc = 'me' }
    gxPaint('.gxm', m).className = 'gxm ' + mc;
    const K = gxPaint('.gxk', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(x => { const u = p.used.includes(x), y = u && p.board.includes(x); return `<button type="button" data-c="${x}" class="${u ? y ? 'y' : 'n' : ''}"${u ? ` aria-disabled="true" aria-label="${x}, ${y ? 'in the phrase' : 'not in it'}"` : ''}>${x}</button>` }).join('') + '<button type="button" class="s" data-s="1">Solve</button>'); K.classList.toggle('w', !mine);
    if (fresh && !first && gxE(p) && p.won && !gxRM) { const C = ['#F2559A', '#FFFFFF', '#FFC1DA', '#4FA3FF', '#7ED957', '#B57BFF']; const e = GX.el.querySelector('.gxcf'); e.innerHTML = [...Array(44)].map((_, i) => `<i style="left:${(i * 37.7) % 100}%;background:${C[i % 6]};--dx:${(i * 53 % 90) - 45}px;animation-delay:${(i * 29 % 90) / 100}s"></i>`).join(''); clearTimeout(GX.ct); GX.ct = setTimeout(() => { e.innerHTML = '' }, 4200) }
  }
  addEventListener('resize', () => { try { const a = document.activeElement; if (GX.S && !(a && a.tagName === 'INPUT')) hgx(GX.S) } catch (_) { } });
/*wk71z*/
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
    const p = S.pub; if (!p) return; try { hgx(S) } catch (e) { console.error('hgx', e); gxOff() }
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
