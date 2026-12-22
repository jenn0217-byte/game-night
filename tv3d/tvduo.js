/* rpsart-p1: Rock Paper Scissors uses the same rock / paper / scissors pictures as the phone game */
var RPSI = { r: '<img class="rpi" src="./art/rps/rock.webp" alt="Rock" draggable="false">', p: '<img class="rpi" src="./art/rps/paper.webp" alt="Paper" draggable="false">', s: '<img class="rpi" src="./art/rps/scissors.webp" alt="Scissors" draggable="false">' };
/* bdn-p1 (Dec 21): real Connect 4 front, pen-stroke X and O, Super TTT send-off, RPS count-in, Mancala stones that travel */
/* tvduo-p1 Connect 4, Tic Tac Toe, Super Tic Tac Toe, Rock Paper Scissors and Mancala on the TV (Dec 16).
   TV: the board big on a wooden table, the two players at the side. Phones: the controls. */
(function () {
  const { esc } = L;
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const paint = (el, h) => { if (el.__hk === h && el.firstChild) return false; el.__hk = h; return L.paint(el, h) };
  const CSS = `
/* swfont-p2 */@font-face{font-family:"SW Display";src:url(fonts/FredokaSB.woff2) format("woff2");font-display:swap;size-adjust:96%;ascent-override:95%;descent-override:23%}@font-face{font-family:"SW Body";src:url(fonts/Fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
html.ingame:has(.dutv) #stage{top:0;padding:0}
html.ingame:has(.dutv) .tvtop,html.ingame:has(.dutv) #host,html.ingame:has(.dutv) #bubble{display:none!important}
.dutv{position:absolute;inset:0;overflow:hidden;font-family:"SW Body",ui-rounded,system-ui,sans-serif;color:#fff;background:url(art/mm/wood_mid.webp) center/cover,#8A5530}
.dutv::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 40% 45%,rgba(255,220,170,.16),rgba(40,20,5,.58) 78%)}
.dutv .dust{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform:translate(-50%,-50%) scale(var(--gs,.6667))}
.dutv .duside{position:absolute;right:40px;top:50px;bottom:50px;width:570px;display:flex;flex-direction:column;justify-content:center;gap:30px}/*tvsize-p1*/
.dutv .duttl{font-family:"SW Display",ui-rounded,sans-serif;font-size:84px;line-height:1;color:#FFC1DA;text-shadow:0 6px 0 #2A2035}
.dutv .dusub{font-size:36px;font-weight:900;color:#fff;margin-top:-6px}
.dutv .durow{display:flex;align-items:center;gap:18px;padding:18px 22px;border-radius:28px;background:rgba(30,20,10,.68);border:5px solid transparent;transition:transform .3s}
.dutv .durow.on{border-color:#F2559A;transform:translateX(-14px);box-shadow:0 0 0 6px rgba(242,85,154,.25)}
:root .dutv .durow .av{width:116px!important;height:116px!important;border:5px solid var(--pc)!important;border-radius:50%;background:#fff}
.dutv .durow b{font-family:"SW Display",ui-rounded,sans-serif;font-size:54px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dutv .durow .tok{width:64px;height:64px;border-radius:50%;background:var(--pc);border:5px solid #2A2035;display:grid;place-items:center;font-family:"SW Display",ui-rounded,sans-serif;font-size:50px;color:#fff;flex:none}
.dutv .durow .sc{font-family:"SW Display",ui-rounded,sans-serif;font-size:70px;color:#FFC1DA;min-width:60px;text-align:right}
.dutv .dumsg{padding:26px 28px;border-radius:30px;background:linear-gradient(180deg,#2A2035,#1d1626);border-bottom:8px solid #F2559A;font-size:44px;font-weight:900;text-align:center;line-height:1.2}
.dutv .dubd{position:absolute;left:60px;top:40px;width:1250px;height:1000px;display:grid;place-items:center}
/* connect 4 (bdn-p1): real board = discs fall behind a blue front with round windows */
.dutv .c4{position:relative;padding:26px;border-radius:44px;background:#1B3F9E;border:7px solid #2A2035;box-shadow:0 16px 0 #2A2035,0 40px 70px rgba(0,0,0,.5);margin-bottom:46px}
.dutv .c4::before,.dutv .c4::after{content:"";position:absolute;bottom:-62px;width:150px;height:66px;background:linear-gradient(180deg,#2B5FE0,#173A94);border:7px solid #2A2035;border-radius:0 0 26px 26px;z-index:-1}.dutv .c4::before{left:70px}.dutv .c4::after{right:70px}
.dutv .c4d,.dutv .c4f{display:grid;grid-template-columns:repeat(7,136px);grid-auto-rows:136px}
.dutv .c4d{background:radial-gradient(circle at 50% 30%,#13265f,#0b1840);border-radius:22px;overflow:hidden}
.dutv .c4f{position:absolute;inset:26px;border-radius:22px;background:linear-gradient(165deg,#5C97FF,#2C64EE 45%,#1F4FC9);-webkit-mask:radial-gradient(circle at 50% 50%,transparent 57px,#000 58.5px) 0 0/136px 136px;mask:radial-gradient(circle at 50% 50%,transparent 57px,#000 58.5px) 0 0/136px 136px}
.dutv .c4r{position:absolute;inset:26px;background:radial-gradient(circle at 50% 50%,transparent 56px,rgba(10,25,80,.55) 57px 62px,rgba(160,200,255,.35) 63px 65px,transparent 66px) 0 0/136px 136px;pointer-events:none}
.dutv .c4d i{position:relative}
.dutv .c4d i b{position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 38px,rgba(0,0,0,.16) 39px 42px,transparent 43px),radial-gradient(circle at 34% 26%,#fff 0 5px,color-mix(in srgb,var(--pc) 45%,#fff) 12px,var(--pc) 62%,color-mix(in srgb,var(--pc) 72%,#000));box-shadow:inset 0 -9px 0 rgba(0,0,0,.18)}
.dutv .c4d i b.new{animation:c4drop var(--dt,.6s) linear}
#dufx{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}#dufx .w{position:absolute;white-space:nowrap;line-height:1;font-family:"SW Display",Fredoka,ui-rounded,sans-serif;font-weight:600;color:var(--pc);-webkit-text-stroke:.2em #fff;paint-order:stroke;filter:drop-shadow(0 .06em .08em rgba(42,45,58,.45))}
@keyframes c4drop{0%{transform:translateY(calc(var(--r) * -136px - 170px));animation-timing-function:cubic-bezier(.45,0,.9,.6)}62%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.5,1)}76%{transform:translateY(-34px);animation-timing-function:cubic-bezier(.5,0,.8,.5)}88%{transform:none}94%{transform:translateY(-9px)}100%{transform:none}}
.dutv .c4.won i b:not(.win){filter:brightness(.86) saturate(.6);opacity:.72;transition:filter .4s .7s,opacity .4s .7s}/* wk-p26 */
.dutv .c4 i b.win{animation:c4win .7s .7s ease-in-out infinite alternate}
@keyframes c4win{0%{transform:scale(1)}100%{transform:scale(.9);box-shadow:inset 0 0 0 9px #F2559A,0 0 34px 8px #F2559A}}
.dutv .c4 i em{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 9px rgba(255,255,255,.85);margin:9px;opacity:0;animation:c4last .3s .75s forwards}@keyframes c4last{to{opacity:1}}
/* tic tac toe (bdn-p1): marks are drawn with a pen stroke */
.dutv .t3{position:relative;display:grid;grid-template-columns:repeat(3,280px);gap:24px;padding:30px;border-radius:40px;background:linear-gradient(160deg,#FFFDF6,#FFF0D2);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5)}
.dutv .t3 i{height:280px;border-radius:26px;background:#F3E8D2;box-shadow:inset 0 7px 0 rgba(90,60,20,.12);display:grid;place-items:center;color:var(--pc)}
.dutv .t3 i svg{width:210px;height:210px}
.duxo{display:block;width:100%;height:100%;overflow:visible}.duxo .o{fill:none;stroke:#2A2035;stroke-width:27;stroke-linecap:round}.duxo .c{fill:none;stroke:currentColor;stroke-width:17;stroke-linecap:round}
.duxo.new path{stroke-dasharray:1;stroke-dashoffset:1;animation:duxo .26s ease-out forwards}.duxo.new .p2{animation-delay:.24s}.duxo.new .ring{animation-duration:.5s}@keyframes duxo{to{stroke-dashoffset:0}}
.dutv .t3.won i:not(.win){opacity:.5;transition:opacity .4s .5s}
.dutv .t3 i.win{animation:t3win .5s .5s ease-in-out infinite alternate}@keyframes t3win{0%{background:#FFE9A0}100%{background:#FFC1DA;transform:scale(1.05)}}
/* super ttt */
.dutv .u9{position:relative;display:grid;grid-template-columns:repeat(3,300px);gap:20px;padding:24px;border-radius:40px;background:linear-gradient(160deg,#FFFDF6,#FFF0D2);border:7px solid #2A2035;box-shadow:0 14px 0 #2A2035,0 34px 60px rgba(0,0,0,.5)}
.dutv .u9 .ub{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;border-radius:18px;background:#EADFC8;border:5px solid transparent}
.dutv .u9 .ub.off{opacity:.72}
.dutv .u9 .ub.nx{border-color:var(--tc,#FFB21A);background:color-mix(in srgb,var(--tc,#FFB21A) 30%,#FFF7D8);animation:ubnx .8s ease-in-out infinite alternate}@keyframes ubnx{0%{box-shadow:0 0 0 4px color-mix(in srgb,var(--tc,#FFB21A) 30%,transparent)}100%{box-shadow:0 0 0 13px color-mix(in srgb,var(--tc,#FFB21A) 45%,transparent),0 0 34px var(--tc,#FFB21A)}}
.dutv .u9 .ub i{height:88px;border-radius:10px;background:#fff;display:grid;place-items:center;color:var(--pc)}
.dutv .u9 .ub i svg{width:68px;height:68px}
.dutv .u9 .ub i.new{background:#FFC1DA}
.dutv .u9 .ub.done i{opacity:.12}
.dutv .u9 .ub .big{position:absolute;inset:0;border-radius:14px;display:grid;place-items:center;color:var(--pc);background:color-mix(in srgb,var(--pc) 24%,rgba(255,255,255,.7));font-family:"SW Display",ui-rounded,sans-serif;font-size:200px;line-height:1}
.dutv .u9 .ub .big svg{width:225px;height:225px}
.dutv .u9 .ub.just .big{animation:ubbig .6s cubic-bezier(.2,1.6,.4,1)}@keyframes ubbig{0%{transform:scale(1.7) rotate(-8deg);opacity:0}}
.dutv .u9 .ub.win .big{background:#FFC1DA;animation:t3win .5s .5s ease-in-out infinite alternate}
.dutv .u9 .usend{position:absolute;left:0;top:0;width:88px;height:88px;border-radius:14px;border:9px solid var(--tc);box-shadow:0 0 30px var(--tc);pointer-events:none;box-sizing:border-box;opacity:0;z-index:3}
/* wk-p25 */
.dutv .t3,.dutv .u9{border:0;padding:34px;background:linear-gradient(170deg,#FFB3D3,#F277AD 60%,#E45A99);box-shadow:inset 0 6px 0 rgba(255,255,255,.55),inset 0 -8px 14px rgba(160,24,88,.35),0 18px 0 #B92A6E,0 44px 60px rgba(0,0,0,.45)}
.dutv .u9{padding:26px}
.dutv .t3 i{background:linear-gradient(180deg,#F3E1EC,#FFFBFD 55%);box-shadow:inset 0 12px 16px rgba(130,40,90,.26),inset 0 -4px 0 #fff,0 3px 0 rgba(255,255,255,.6)}
.dutv .u9 .ub{background:#F7D3E3;box-shadow:inset 0 6px 9px rgba(130,40,90,.24),0 3px 0 rgba(255,255,255,.55)}
.dutv .u9 .ub i{background:linear-gradient(180deg,#FFFDFE,#FDF1F7);box-shadow:0 3px 0 rgba(170,60,115,.26)}
.dutv .u9 .ub.off{opacity:1}.dutv .u9 .ub.off:not(.done) i{background:#F8E6EF}
.dutv .t3.won i:not(.win){opacity:1}.dutv .t3.won i:not(.win) svg{opacity:.42;transition:opacity .4s .5s}
.duxo .o{stroke:color-mix(in srgb,currentColor 55%,#2A1035);stroke-width:26}
.duxo .h{stroke:#fff;stroke-width:4.2;stroke-linecap:round;opacity:.62}
.duxo.new .h{animation:duxh .25s .46s ease-out both!important;stroke-dasharray:none;stroke-dashoffset:0}@keyframes duxh{0%{opacity:0}100%{opacity:.62}}
.dutv .t3 i svg{filter:drop-shadow(0 11px 5px rgba(70,20,60,.3))}
.dutv .t3 i.win{animation-name:t3winp}@keyframes t3winp{0%{background:color-mix(in srgb,var(--pc) 16%,#fff)}100%{background:color-mix(in srgb,var(--pc) 38%,#fff);transform:scale(1.05)}}
.dutv .u9 .ub.win .big{background:color-mix(in srgb,var(--pc) 34%,#fff);animation-name:t3winp}
/* rps */
.dutv .rps{display:flex;gap:120px;align-items:center}
.dutv .rps .hd{width:540px;text-align:center}
.dutv .rps .hand{width:480px;height:480px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--pc) 40%,#fff),var(--pc));border:9px solid #2A2035;box-shadow:0 14px 0 #2A2035;display:grid;place-items:center;font-size:230px}
.rpi{width:72%;height:72%;object-fit:contain;pointer-events:none}.rpsp .rpi{display:block;width:64px;height:64px;margin:0}/* bdn-p15 picture and word sit together */.dutv .rps .hand.wait{font-size:120px;animation:rpsb .6s ease-in-out infinite alternate}@keyframes rpsb{to{transform:translateY(-20px) rotate(-8deg)}}
.dutv .rps .hand.win{box-shadow:0 14px 0 #2A2035,0 0 0 14px #F2559A}
.dutv .rps .hand.lose{filter:grayscale(.7);opacity:.7}
.dutv .rps b{display:block;font-family:"SW Display",ui-rounded,sans-serif;font-size:66px;margin-top:22px}
.dutv .rps small{display:block;font-size:38px;font-weight:900;color:#FFF3DA}
.dutv .rps .vs{font-family:"SW Display",ui-rounded,sans-serif;font-size:130px;color:#FFC1DA;text-shadow:0 6px 0 #2A2035}
/* rps count (bdn-p1) */
.dutv .rps .hand.shk{animation:rpsk .46s cubic-bezier(.4,0,.6,1) infinite}@keyframes rpsk{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-70px) rotate(-14deg)}}
.dutv .rps .hd:last-child .hand.shk{animation-name:rpsk2}@keyframes rpsk2{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-70px) rotate(14deg)}}
.dutv .rps .hand.pop{animation:rpsp .45s cubic-bezier(.2,1.7,.4,1)}@keyframes rpsp{0%{transform:scale(.55)}}
.dutv .rps .hd:last-child .hand .rpi{transform:scaleX(-1)}
.dutv .rps .hand.win.pop{animation:rpsp .45s cubic-bezier(.2,1.7,.4,1),rpsw .5s .5s ease-in-out infinite alternate}@keyframes rpsw{to{transform:scale(1.09)}}
.dutv .rps .hand.lose.pop{animation:rpsp .45s cubic-bezier(.2,1.7,.4,1),rpsl .4s .5s forwards}@keyframes rpsl{to{transform:scale(.8) rotate(10deg)}}
.dutv .rps .vs{width:340px;text-align:center}
.dutv .rps .vs.cnt{font-size:96px;animation:rpsc .46s cubic-bezier(.2,1.6,.4,1)}@keyframes rpsc{0%{transform:scale(.3)}}
.dutv .pips{display:flex;gap:14px;justify-content:center;margin-top:12px}.dutv .pips u{width:34px;height:34px;border-radius:50%;border:5px solid #FFF3DA;box-sizing:border-box}.dutv .pips u.on{background:#FFC1DA;border-color:#F2559A;box-shadow:0 0 16px #F2559A}
/* mancala (bdn-p1): 48 glass stones that really travel from pit to pit */
.dutv .mc{position:relative;width:1286px;height:640px;border-radius:120px;background:linear-gradient(165deg,#D29A5C,#9A612F 55%,#7A471F);border:7px solid #2A2035;box-shadow:inset 0 10px 0 rgba(255,235,200,.28),0 16px 0 #2A2035,0 40px 70px rgba(0,0,0,.5);box-sizing:border-box}
.dutv .mc i{position:absolute;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#40230c,#6b4120 78%);box-shadow:inset 0 14px 14px rgba(0,0,0,.5),0 4px 0 rgba(255,230,190,.35);border:6px solid var(--pc);box-sizing:border-box;transition:box-shadow .2s}
.dutv .mc i.store{border-radius:78px}
.dutv .mc i.can{animation:mccan .9s ease-in-out infinite alternate}@keyframes mccan{to{box-shadow:inset 0 14px 14px rgba(0,0,0,.5),0 0 0 9px color-mix(in srgb,var(--pc) 45%,transparent),0 0 26px var(--pc)}}
.dutv .mc i.hit{box-shadow:inset 0 14px 14px rgba(0,0,0,.4),0 0 0 8px #F2559A,0 0 30px #F2559A}
.dutv .mc .n{position:absolute;transform:translate(-50%,-50%);min-width:66px;padding:2px 12px;border-radius:26px;background:#fff;border:5px solid var(--pc);box-sizing:border-box;font-family:"SW Display",ui-rounded,sans-serif;font-size:46px;line-height:1.1;color:#2A2D3A;text-align:center;z-index:3}
.dutv .mc .n.st{font-size:66px;min-width:100px}
.dutv .mc .n.bump{animation:mcb .22s ease-out}@keyframes mcb{50%{transform:translate(-50%,-50%) scale(1.3)}}
.dutv .mc u{position:absolute;left:0;top:0;width:38px;height:38px;border-radius:50%;z-index:2;text-decoration:none;background:radial-gradient(circle at 32% 26%,#fff 0 4px,color-mix(in srgb,var(--sc) 45%,#fff) 9px,var(--sc) 60%,color-mix(in srgb,var(--sc) 65%,#000));box-shadow:0 5px 5px rgba(0,0,0,.45);transition:transform .3s cubic-bezier(.3,.1,.3,1)}
.dutv .mc u.fly{z-index:5;transition:transform .34s cubic-bezier(.3,-.35,.45,1)}
.dutv .mcw{display:flex;flex-direction:column;gap:20px;align-items:stretch;width:1286px}
.dutv .mclab{display:flex;align-items:center;gap:18px;padding:10px 26px 10px 12px;border-radius:60px;background:var(--pc);color:#fff;font-size:42px;font-weight:900;align-self:flex-start;border:5px solid #fff;box-shadow:0 8px 0 rgba(30,20,10,.45);transition:transform .3s,box-shadow .3s;text-shadow:0 2px 0 rgba(0,0,0,.3)}/* bc5-mc */html.tv:not(.tv3d) .mcw{transform:scale(.965);transform-origin:0 50%}.mclab:not(.on){box-shadow:none;border-color:rgba(255,255,255,.55)}
.dutv .mclab.r{align-self:flex-end}.dutv .mclab.on{opacity:1;transform:scale(1.06)}
:root .dutv .mclab .av{width:74px!important;height:74px!important;border-radius:50%;background:#fff;border:0!important}
/* phone */
.duend{display:flex;flex-direction:column;align-items:center;gap:8px;padding:20px 16px;text-align:center}.duend b{font-size:30px;font-weight:900}.duend span{font-size:17px;opacity:.8}
.duph{display:flex;flex-direction:column;gap:14px;align-items:stretch;min-height:calc(100dvh - 128px)}
.duph .dubox{display:flex;flex-direction:column;gap:14px;margin:auto 0}
.duph .dutwo{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.duph .dutwo>div{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 7px;border-radius:18px;background:#fff;border:3px solid transparent;box-shadow:0 3px 10px rgba(194,58,120,.12);font-weight:900;min-width:0;color:#2A2D3A}
.duph .dutwo>div.on{border-color:var(--pc)}
:root .duph .dutwo .av{width:42px!important;height:42px!important;flex:none;border-radius:50%;box-shadow:0 0 0 3px var(--pc)}
.duph .dutwo b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}
.duph .dutwo em{font-style:normal;font-size:24px;color:var(--pc);display:inline-grid;place-items:center;min-width:26px}.duph .dutwo em .duxo{width:26px;height:26px;margin:0}.duph .dutwo em u{width:24px;height:24px;border-radius:50%;background:var(--pc);box-shadow:inset 0 -3px 0 rgba(0,0,0,.2)}
.duph .dupill{padding:12px 14px;border-radius:16px;background:#F4F0FA;font-weight:900;text-align:center;font-size:18px}
.duph .dupill.go{background:#FFC1DA}
.duph .c4p{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;padding:8px;border-radius:16px;background:#3D7BFF}
.duph .c4p button{aspect-ratio:1;border-radius:50%;border:0;background:#16224A;padding:0}
.duph .c4p button b{display:block;width:100%;height:100%;border-radius:50%;background:var(--pc)}
.duph .c4c{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
.duph .c4c button{height:64px;border-radius:14px;border:3px solid #2A2035;background:var(--pc);color:#fff;font-size:26px;font-weight:900;padding:0}
.duph .c4c button:disabled{opacity:.3}
.duph .c4p button.tapc{box-shadow:inset 0 0 0 2px rgba(255,255,255,.28)}.duph .c4p button.lst b{box-shadow:inset 0 0 0 4px #fff}
.duph .c4p button:disabled{opacity:1}
.duph .duxo{width:70%;height:70%;margin:auto}.duph .ub button .duxo{width:84%;height:84%}.duph .ub .big .duxo{width:80%;height:80%}
.duph .zoom{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px;border-radius:22px;background:color-mix(in srgb,var(--tc) 28%,#fff);border:4px solid var(--tc)}
.duph .zoom button{aspect-ratio:1;border:0;border-radius:14px;background:#fff;color:var(--pc);padding:0;display:grid;place-items:center;box-shadow:0 3px 0 rgba(42,45,58,.16)}
.duph .zoom button:disabled{background:#F4EEF6;box-shadow:none;opacity:1}
.duph .u9p.mini{width:62%;margin:0 auto}.duph .u9p.mini .ub button{pointer-events:none}
.duph .t3p button:disabled{opacity:1}
.duph .t3p button{display:grid;place-items:center}
.duph .t3p{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.duph .t3p button{aspect-ratio:1;border-radius:18px;border:3px solid #2A2035;background:#FFF7E8;font-size:64px;font-weight:900;color:var(--pc);padding:0}
.duph .u9p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%}
.duph .u9p .ub{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));min-width:0;gap:2px;padding:3px;border-radius:10px;background:#E9E0CE;position:relative;border:3px solid transparent}
.duph .u9p .ub.nx{border-color:#FFB21A;background:#FFF2C2}
.duph .u9p .ub button{aspect-ratio:1;border:0;border-radius:5px;background:#fff;font-size:18px;font-weight:900;color:var(--pc);padding:0}
.duph .u9p .ub button.ok{background:#FFF9D6;box-shadow:inset 0 0 0 2px #FFB21A}
.duph .u9p .ub .big{position:absolute;inset:0;display:grid;place-items:center;font-size:64px;font-weight:900;color:var(--pc);background:rgba(255,255,255,.75);border-radius:8px;pointer-events:none}
.duph .rpsp{display:flex;flex-direction:column;gap:12px}
.duph .rpsp button{height:110px;border-radius:24px;border:3px solid #F9B7D2;background:#fff;box-shadow:0 6px 0 #F7C9DC;color:#2A2035;font-size:64px;display:flex;align-items:center;justify-content:center;gap:16px;font-weight:900}.duph .rpsp .rpi{width:80px;height:80px;filter:drop-shadow(0 3px 3px rgba(90,40,70,.38))}/* wk-p17b */
.duph .rpsp button span{font-size:24px}
.duph .rpsp button.on{background:#F2559A;color:#fff;border-color:#A81F5C;opacity:1!important;transform:scale(1.03)}.duph .rpsp button{transition:transform .2s,opacity .2s}.duph .rpsp.lk button:not(.on){opacity:.38}/* wk-p10b */
.duph .mcp{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.duph .mcb{display:grid;grid-template-columns:50px 1fr 50px;gap:7px;padding:12px 9px;border-radius:34px;background:linear-gradient(165deg,#D29A5C,#8A5327);border:3px solid #2A2035;box-shadow:0 5px 0 #2A2035}
.duph .mcb .st{border-radius:26px;background:radial-gradient(ellipse at 50% 30%,#40230c,#6b4120);border:3px solid var(--pc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#fff;font-weight:900;font-size:25px}
.duph .mcb .st small{font-size:10px;line-height:1;opacity:.9}
.duph .mcm{display:flex;flex-direction:column;gap:9px;min-width:0}
.duph .mcp,.duph .mcrow{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
.duph .mcp button,.duph .mcrow i{position:relative;height:128px;border-radius:26px;border:3px solid var(--pc);background:radial-gradient(ellipse at 50% 30%,#40230c,#6b4120);color:#fff;font-style:normal;font-size:23px;font-weight:900;padding:0 0 5px;display:flex;align-items:flex-end;justify-content:center}
.duph .mcrow i{height:96px;font-size:18px}
.duph .mcp button.can{box-shadow:0 0 0 3px #fff,0 0 0 6px var(--pc)}
.duph .mcp button.can.again::after{content:"Again!";position:absolute;top:-13px;left:50%;transform:translateX(-50%);font-size:10px;padding:2px 6px;border-radius:9px;background:#FFC1DA;color:#2A2D3A}
.duph .mcp button:disabled{opacity:1;filter:saturate(.55) brightness(.92)}
.duph .mcp .sd,.duph .mcrow .sd{position:absolute;left:4px;right:4px;top:7px;bottom:28px;pointer-events:none}
.duph .sd u{position:absolute;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 32% 26%,#fff,var(--sc) 55%)}
.duph .mcarr{text-align:center;color:#fff;font-weight:900;font-size:12px;letter-spacing:.02em}
.duph .mcst{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:17px}.duph .mcst .me{display:inline-flex;align-items:center;gap:8px;color:var(--pc)}.duph .mcst .me .duxo{width:34px;height:34px;margin:0}
`;
  if (!document.getElementById('ducss')) { const st = document.createElement('style'); st.id = 'ducss'; st.textContent = CSS; document.head.appendChild(st) }
  function fit(el) { const g = el.querySelector('.dutv'); if (g && g.clientWidth) g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4)) }
  addEventListener('resize', () => { const g = document.querySelector('.dutv'); g && fit(g.parentNode) });
  const TT = { tvc4: 'Connect 4', tvttt: 'Tic Tac Toe', tvuttt: 'Super Tic Tac Toe', tvrps: 'Rock Paper Scissors', tvmanc: 'Mancala' };
  // bdn-p1: X and O as pen strokes (new ones draw themselves)
  const xo = (m, nw) => m === 'X' ? `<svg class="duxo ${nw ? 'new' : ''}" viewBox="0 0 100 100"><path class="o" pathLength="1" d="M18 18L82 82"/><path class="o p2" pathLength="1" d="M82 18L18 82"/><path class="c" pathLength="1" d="M18 18L82 82"/><path class="c p2" pathLength="1" d="M82 18L18 82"/><path class="h" fill="none" d="M17 14.5L35 32.5M80 14.5L63 31.5"/></svg>`
    : m === 'O' ? `<svg class="duxo ${nw ? 'new' : ''}" viewBox="0 0 100 100"><path class="o ring" pathLength="1" d="M50 14A36 36 0 1 0 50.1 14"/><path class="c ring" pathLength="1" d="M50 14A36 36 0 1 0 50.1 14"/><path class="h" fill="none" d="M17.5 38A35 35 0 0 1 41 15.2"/></svg>` : '';
  const sfx = (k, ms) => setTimeout(() => { try { L.sfx && L.sfx(k) } catch (_) { } }, ms || 0);
  // plays a sound once per move on the TV: fn runs only when the move counter goes up in the same game
  function onMove(el, p, fn) { const id = p.gid + ':' + (p.g || 0), m = el.__bdk; if (m && m.id === id && p.k > m.k) fn(); el.__bdk = { id, k: p.k } }
  /* bc14-call: a word over the board, and a line through the winning row; drawn in a layer over the page, so a repaint can't cut it short */
  function fxLayer(ms) { let l = document.getElementById('dufx'); if (l) l.remove(); l = document.createElement('div'); l.id = 'dufx'; document.body.appendChild(l); setTimeout(() => l.remove(), ms); return l }
  function callOut(el, word, col, fy, delay, cells) {
    const bd = el.querySelector('.dubd'); if (!bd || !bd.animate) return; const b = bd.getBoundingClientRect(), k = Math.max(b.width / 1300, Math.min(innerWidth, innerHeight) / 1050) /* bc20 */, lay = fxLayer((delay || 0) + 2300);
    if (cells && cells.length > 1) { const c = cells.map(e => e.getBoundingClientRect()).map(q => [q.left + q.width / 2, q.top + q.height / 2, q.width]), A = c[0], Z = c[c.length - 1], L0 = Math.hypot(Z[0] - A[0], Z[1] - A[1]), ux = (Z[0] - A[0]) / L0, uy = (Z[1] - A[1]) / L0, o = A[2] * .32, x1 = A[0] - ux * o, y1 = A[1] - uy * o, x2 = Z[0] + ux * o, y2 = Z[1] + uy * o;
      lay.innerHTML = `<svg width="100%" height="100%">${['#fff', col].map((q, i) => `<line pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${q}" stroke-width="${A[2] * (i ? .13 : .23)}" stroke-linecap="round"/>`).join('')}</svg>`;
      lay.querySelectorAll('line').forEach(e => { e.style.strokeDasharray = '1 2'; e.animate([{ strokeDashoffset: 1.05, opacity: 0 }, { strokeDashoffset: 1, opacity: 1, offset: .02 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 480, delay, fill: 'both', easing: 'ease-in-out' }) }) }
    const w = document.createElement('div'); w.className = 'w'; w.textContent = word; w.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height * fy}px;font-size:${Math.min(118, 1500 / word.length) * k}px;--pc:${col}`; lay.appendChild(w);
    w.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(-6deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-3deg)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: .26 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1, offset: .84 }, { transform: 'translate(-50%,-70%) scale(1) rotate(-3deg)', opacity: 0 }], { duration: 1700, delay: (delay || 0) + (cells ? 380 : 0), fill: 'both' });
  }
  function side(S, p, key, sub, tok, sc, msg) {
    return `<div class="duside"><div><div class="duttl">${TT[key]}</div><div class="dusub">${sub || ''}</div></div>${p.P.map(s => `<div class="durow ${p.phase === 'play' && p.turn === s && key !== 'tvrps' ? 'on' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${nm(S, s)}</b>${tok ? `<span class="tok">${tok(s)}</span>` : ''}${sc ? `<span class="sc">${sc(s)}</span>` : ''}</div>`).join('')}${msg ? `<div class="dumsg">${msg}</div>` : ''}</div>`;
  }
  const wonMsg = (S, p, t) => p.win === 'tie' ? 'It’s a tie!' : p.win ? `${nm(S, p.win)} ${t}` : '';
  const turnMsg = (S, p) => p.phase === 'play' ? `${nm(S, p.turn)}’s turn` : '';
  function wrap(el, inner) { paint(el, `<div class="dutv"><div class="dust">${inner}</div></div>`); fit(el) }
  /* ---------- Mancala board (bdn-p1): stones keep their identity and are moved one by one ---------- */
  const MC = (() => { const SC = ['#4FC3FF', '#FF6FA5', '#FFC93C', '#5EDB8A', '#B58CFF', '#FF8A5C'], PW = 136, PH = 218;
    const at = i => i === 13 ? { x: 38, y: 60, w: 150, h: 506 } : i === 6 ? { x: 1084, y: 60, w: 150, h: 506 } : i < 6 ? { x: 206 + i * 145, y: 336, w: PW, h: PH } : { x: 206 + (12 - i) * 145, y: 72, w: PW, h: PH };
    const spot = (i, k) => { const r = at(i), st = i === 6 || i === 13; let x, y; if (st) { const c = k % 3, w = Math.floor(k / 3); x = r.x + 26 + c * 33 + (w % 2) * 6; y = r.y + 400 - (w % 13) * 27 - (k > 38 ? 13 : 0) } else { const a = k * 2.4 + i, d = k ? 16 + (k % 7) * 5.6 : 4; x = r.x + r.w / 2 - 25 + Math.cos(a) * d; y = r.y + 78 + Math.sin(a) * d * 1.25 } return `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)` };
    function build(M, b) { M.pit = Array.from({ length: 14 }, () => []); M.els.forEach(e => e.classList.remove('fly')); let k = 0; for (let i = 0; i < 14; i++) for (let n = 0; n < b[i] && k < 48; n++) { const e = M.els[k++]; M.pit[i].push(e); e.style.transform = spot(i, n) } M.nums(b) }
    function make(el, S, p) { const [a, z] = p.P, own = i => i < 7 ? a : z;
      wrap(el, `<div class="dubd" style="left:24px;width:1300px"><div class="mcw"><div class="mclab" data-s="${z}" style="--pc:${colOf(S, z)}">${L.av(z)}<span>◀ ${nm(S, z)}’s side</span></div><div class="mc">${Array.from({ length: 14 }, (_, i) => { const r = at(i), st = i === 6 || i === 13; return `<i data-i="${i}" class="${st ? 'store' : ''}" style="--pc:${colOf(S, own(i))};left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></i><span class="n ${st ? 'st' : ''}" data-n="${i}" style="--pc:${colOf(S, own(i))};left:${r.x + r.w / 2}px;top:${st ? r.y + r.h - 6 : r.y + r.h - 8}px"></span>` }).join('')}${Array.from({ length: 48 }, (_, k) => `<u style="--sc:${SC[(k * 7 + Math.floor(k / 5)) % 6]}"></u>`).join('')}</div><div class="mclab r" data-s="${a}" style="--pc:${colOf(S, a)}">${L.av(a)}<span>${nm(S, a)}’s side ▶</span></div></div></div><div class="mcside"></div>`);
      const M = el.__mc = { gid: p.gid, root: el.querySelector('.dutv'), k: p.k, b: p.b.slice(), busy: 0, q: null, els: [...el.querySelectorAll('.mc u')], cnt: [] };
      const ns = [...el.querySelectorAll('.mc .n')]; M.num = (i, v) => { if (M.cnt[i] === v) return; const first = M.cnt[i] == null; M.cnt[i] = v; ns[i].textContent = v; if (!first) { ns[i].classList.remove('bump'); void ns[i].offsetWidth; ns[i].classList.add('bump') } }; M.nums = b => b.forEach((v, i) => M.num(i, v));
      build(M, p.b); return M }
    function sideUp(el, S, p, M, moving) { const [a, z] = p.P, L1 = p.last, show = moving || p;
      const msg = moving ? `${nm(S, p.last.by)} is sowing ${p.last.n} seed${p.last.n === 1 ? '' : 's' /* uni20-seed */}` : p.phase === 'won' ? wonMsg(S, p, 'wins!') : p.phase === 'play' ? (L1 && L1.again && p.turn === L1.by ? `${nm(S, L1.by)} ended in their store. <span style="color:#FFC1DA">Go again!</span>` : L1 && L1.cap ? `${nm(S, L1.by)} captured ${L1.cap}!<br><small style="font-size:34px;opacity:.85">${turnMsg(S, p)}</small>` : turnMsg(S, p) + '<br><small style="font-size:32px;opacity:.8">Tap a pit on your phone</small>') : '';
      const h = side(S, moving ? Object.assign({}, p, { turn: L1.by, phase: 'play' }) : p, 'tvmanc', 'Most seeds in your store wins', null, s => M.cnt[s === a ? 6 : 13], msg), w = el.querySelector('.mcside'); if (w && w.__h !== h) { w.__h = h; w.innerHTML = h } void show;
      const t = moving ? L1.by : p.phase === 'play' ? p.turn : null; el.querySelectorAll('.mclab').forEach(x => x.classList.toggle('on', x.dataset.s === t));
      const base = p.turn === z ? 7 : 0; el.querySelectorAll('.mc i').forEach(x => { const i = +x.dataset.i; x.classList.toggle('can', !moving && p.phase === 'play' && i >= base && i < base + 6 && p.b[i] > 0) }) }
    function finish(el, S, p, M) { M.busy = 0; if (p.phase === 'play' && p.last && p.last.again && p.k === M.k + 1) callOut(el, 'Go again!', colOf(S, p.last.by), .5, 0); const ok = p.b.every((v, i) => M.pit[i].length === v); if (!ok) build(M, p.b); M.b = p.b.slice(); M.k = p.k; sideUp(el, S, p, M); const q = M.q; M.q = null; if (q && q.p.k !== M.k) step(el, q.S, q.p, M) }
    function step(el, S, p, M) {
      if (M.busy) { M.q = { S, p }; return }
      const L1 = p.last; if (p.k === M.k) { if (!M.busy) sideUp(el, S, p, M); return }
      const sd = L1 ? p.P.indexOf(L1.by) : 0, src = L1 ? (sd ? 7 : 0) + L1.pit : -1;
      if (p.k !== M.k + 1 || !L1 || !M.pit[src] || M.pit[src].length !== L1.n) { build(M, p.b); M.k = p.k; M.b = p.b.slice(); sideUp(el, S, p, M); return } // missed a move: show it as it is
      M.busy = 1; const hand = M.pit[src]; M.pit[src] = []; const skip = sd ? 6 : 13, own = sd ? 13 : 6, pits = [...el.querySelectorAll('.mc i')], alive = () => el.__mc === M && M.root.isConnected; let i = src;
      const r0 = at(src); hand.forEach((e, k) => { e.classList.add('fly'); e.style.transform = `translate(${r0.x + 20 + (k % 3) * 28}px,${r0.y + (src < 7 ? -10 : 30) + Math.floor(k / 3) * 14}px) scale(1.18)` });
      M.num(src, 0); pits[src].classList.add('hit'); setTimeout(() => pits[src].classList.remove('hit'), 500); sfx('pop'); sideUp(el, S, p, M, 1);
      const total = hand.length; let lastI = src;
      hand.forEach((e, k) => { do { i = (i + 1) % 14 } while (i === skip); const d = i; lastI = d; setTimeout(() => { if (!alive()) return; M.pit[d].push(e); e.style.transform = spot(d, M.pit[d].length - 1); setTimeout(() => { if (!alive()) return; e.classList.remove('fly'); M.num(d, M.pit[d].length); sfx(d === own ? 'coin' : 'tok'); if (k === total - 1) { pits[d].classList.add('hit'); setTimeout(() => pits[d].classList.remove('hit'), 900) } }, 300) }, 330 + k * 190) });
      let t = 330 + total * 190 + 260;
      const toStore = (from, st) => { const l = M.pit[from]; M.pit[from] = []; l.forEach((e, k) => { e.classList.add('fly'); M.pit[st].push(e); const n = M.pit[st].length - 1; setTimeout(() => { e.style.transform = spot(st, n); setTimeout(() => e.classList.remove('fly'), 340) }, k * 45) }); M.num(from, 0); setTimeout(() => alive() && M.num(st, M.pit[st].length), 330) };
      if (L1.cap) { setTimeout(() => { if (!alive()) return; pits[12 - lastI] && pits[12 - lastI].classList.add('hit'); setTimeout(() => pits[12 - lastI] && pits[12 - lastI].classList.remove('hit'), 900); toStore(lastI, own); toStore(12 - lastI, own); sfx('score'); callOut(el, `Captured ${L1.cap}!`, colOf(S, L1.by), .5, 0) }, t + 120); t += 760 }
      if (p.phase !== 'play') { setTimeout(() => { if (!alive()) return; for (let j = 0; j < 6; j++) { toStore(j, 6); toStore(7 + j, 13) } }, t + 100); t += 900 }
      setTimeout(() => { if (alive()) { const S2 = L.state; finish(el, S2 && S2.pub && S2.pub.gid === p.gid ? S2 : S, p, M) } }, t) }
    return { tv(el, S, p) { let M = el.__mc; if (!M || M.gid !== p.gid || !el.contains(M.root)) { el.__hk = null; el.__h = null; M = make(el, S, p) } step(el, S, p, M) } } })();
  /* ---------- TV ---------- */
  const TV = {
    tvc4(el, S, p) { const win = new Set(p.line || []), lr = p.last == null ? 0 : Math.floor(p.last / 7), dt = (.42 + lr * .07).toFixed(2);
      let go = 0; onMove(el, p, () => { go = 1; sfx('clack', dt * 620); sfx('tok', dt * 880); if (p.win && p.win !== 'tie') sfx('strike', 750) });
      const cells = p.b.map((s, i) => `<i>${s ? `<b class="${i === p.last && !win.has(i) ? 'new' : ''} ${win.has(i) ? 'win' : ''}" style="--pc:${colOf(S, s)};--r:${Math.floor(i / 7)};--dt:${dt}s"></b>${i === p.last && !p.win ? '<em></em>' : ''}` : ''}</i>`).join('');
      wrap(el, `<div class="dubd"><div class="c4 ${win.size ? 'won' : ''}"><div class="c4d">${cells}</div><div class="c4f"></div><div class="c4r"></div></div></div>${side(S, p, 'tvc4', 'Four in a row wins', () => '', null, p.phase === 'play' ? turnMsg(S, p) + '<br><small style="font-size:32px;opacity:.8">Pick a column on your phone</small>' : wonMsg(S, p, 'connects four!'))}`); if (go && win.size) callOut(el, 'Four in a row!', colOf(S, p.win), .13, +dt * 1000 + 100, [...el.querySelectorAll('.c4d>i')].filter((e, i) => win.has(i))) },
    tvttt(el, S, p) { const win = new Set(p.line || []);
      let go = 0; onMove(el, p, () => { go = 1; if (p.last != null) sfx('tap'); if (p.res && p.res !== 'tie') sfx('score', 450) });
      const cells = p.b.map((s, i) => `<i class="${win.has(i) ? 'win' : ''}" style="--pc:${s ? colOf(S, s) : '#000'}">${s ? xo(p.mark[s], i === p.last) : ''}</i>`).join('');
      const msg = p.phase === 'won' ? wonMsg(S, p, 'wins the match!') : p.res ? (p.res === 'tie' ? 'A tie this game' : `${nm(S, p.res)} wins game ${p.g}`) : turnMsg(S, p);
      wrap(el, `<div class="dubd"><div class="t3 ${win.size ? 'won' : ''}">${cells}</div></div>${side(S, p, 'tvttt', `Game ${p.g} · first to 3 wins`, s => `<svg viewBox="0 0 100 100" width="44" height="44" style="color:#fff">${xo(p.mark[s]).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/class="o[^"]*"/g, 'style="display:none"').replace(/class="c[^"]*"/g, 'style="fill:none;stroke:#fff;stroke-width:19;stroke-linecap:round"')}</svg>`, s => p.wins[s], msg)}`); if (go && win.size && p.res) callOut(el, 'Three in a row!', colOf(S, p.res), .5, 520, [...el.querySelectorAll('.t3>i')].filter((e, i) => win.has(i))) },
    tvuttt(el, S, p) { const win = new Set(p.line || []), psw = el.__usw && el.__usw.g === p.gid ? el.__usw.sw : p.sw;
      const tc = p.turn ? colOf(S, p.turn) : '#FFB21A', prevNew = el.__ulast; let moved = false;
      onMove(el, p, () => { moved = true; sfx('tap'); if (p.sw.some((w, b) => w && !psw[b] && w !== 'tie')) sfx('score', 300) });
      const boards = Array.from({ length: 9 }, (_, b) => { const w = p.sw[b], nx = p.phase === 'play' && !w && (p.nb == null || p.nb === b);
        return `<div class="ub ${nx ? 'nx' : p.phase === 'play' && !w ? 'off' : ''} ${w ? 'done' : ''} ${w && !psw[b] ? 'just' : ''} ${win.has(b) ? 'win' : ''}" style="--tc:${tc}">${Array.from({ length: 9 }, (_, c) => { const s = p.b[b * 9 + c], nw = b * 9 + c === p.last; return `<i class="${nw ? 'new' : ''}" style="--pc:${s ? colOf(S, s) : '#000'}">${s ? xo(p.mark[s], nw && moved) : ''}</i>` }).join('')}${w && w !== 'tie' ? `<div class="big" style="--pc:${colOf(S, w)}">${xo(p.mark[w])}</div>` : w === 'tie' ? '<div class="big" style="--pc:#8C8C9E">–</div>' : ''}</div>` }).join('');
      wrap(el, `<div class="dubd"><div class="u9" style="--tc:${tc}">${boards}<span class="usend"></span></div></div>${side(S, p, 'tvuttt', 'Win three boards in a row', s => `<svg viewBox="0 0 100 100" width="44" height="44">${xo(p.mark[s]).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/class="o[^"]*"/g, 'style="display:none"').replace(/class="c[^"]*"/g, 'style="fill:none;stroke:#fff;stroke-width:19;stroke-linecap:round"')}</svg>`, s => p.scores[s], p.phase === 'play' ? turnMsg(S, p) + `<br><small style="font-size:32px;opacity:.8">${p.nb == null ? 'Play on any open board' : 'Play on the glowing board'}</small>` : wonMsg(S, p, 'wins!'))}`);
      el.__usw = { g: p.gid, sw: p.sw.slice() };
      // the square you played flies out and becomes the next board, so the rule explains itself
      if (moved && p.nb != null && p.phase === 'play' && p.last != null) { const u = el.querySelector('.u9'), fly = u && u.querySelector('.usend'), ubs = u && u.querySelectorAll('.ub'); if (fly && ubs) { const a = ubs[Math.floor(p.last / 9)], c = a.querySelectorAll('i')[p.last % 9], d = ubs[p.nb];
        const x0 = a.offsetLeft + a.clientLeft + c.offsetLeft, y0 = a.offsetTop + a.clientTop + c.offsetTop;
        /* rv10-uttt: a small filled square flies over and opens up on the next board only when it gets there */ const mx = d.offsetLeft + d.offsetWidth / 2 - 44, my = d.offsetTop + d.offsetHeight / 2 - 44, T = (x, y) => `translate(${x}px,${y}px)`, sm = { width: '88px', height: '88px', background: 'color-mix(in srgb,var(--tc) 45%,transparent)' };
        fly.animate([{ opacity: 1, transform: T(x0, y0), ...sm }, { opacity: 1, transform: T(x0, y0), ...sm, offset: .25 }, { opacity: 1, transform: T(mx, my), ...sm, offset: .7 }, { opacity: 0, transform: T(d.offsetLeft, d.offsetTop), width: d.offsetWidth + 'px', height: d.offsetHeight + 'px', background: 'transparent' }], { duration: 950, easing: 'ease-in-out' }) } } },
    tvrps(el, S, p) { const H = RPSI, id = p.gid + ':' + p.rd, now = Date.now();
      // rock, paper, scissors, shoot! three shakes with the words, then both hands open
      if (p.show && el.__rp !== id) { const fresh = el.__rpw === id; el.__rp = id; el.__rt = fresh ? now : now - 9999;
        if (fresh) [0, 1, 2, 3].forEach(k => { sfx(k < 3 ? 'tok' : 'pop', k * 460); setTimeout(() => { const S2 = L.state; if (S2 && S2.key === 'tvrps' && S2.pub && el.isConnected) TV.tvrps(el, S2, S2.pub) }, k * 460 + 15) }), p.show.w && sfx('score', 1750) }
      if (!p.show) el.__rpw = id;
      const step = p.show ? Math.min(4, Math.floor((now - el.__rt) / 460)) : -1, sh = p.show && step >= 3 ? p.show : null;
      const pips = s => `<div class="pips">${[0, 1, 2].map(i => `<u class="${i < p.wins[s] - (p.show && !sh && p.show.w === s ? 1 : 0) ? 'on' : ''}"></u>`).join('')}</div>`;
      const hand = s => { const pc = colOf(S, s); if (sh) return `<div class="hd" style="--pc:${pc}"><div class="hand pop ${sh.w === s ? 'win' : sh.w ? 'lose' : ''}">${H[sh[s]]}</div><b>${nm(S, s)}</b>${pips(s)}</div>`;
        if (p.show) return `<div class="hd" style="--pc:${pc}"><div class="hand shk">${H.r}</div><b>${nm(S, s)}</b>${pips(s)}</div>`;
        return `<div class="hd" style="--pc:${pc}"><div class="hand ${p.locked[s] ? '' : 'wait'}">${p.locked[s] ? H.r : '❔'}</div><b>${nm(S, s)}</b><small>${p.locked[s] ? 'Ready!' : 'Picking…'}</small>${pips(s)}</div>` };
      const msg = sh ? (sh.w ? `${nm(S, sh.w)} wins round ${p.rd}! <small style="font-size:32px;opacity:.85">${({ r: 'Rock crushes scissors', p: 'Paper covers rock', s: 'Scissors cut paper' })[sh[sh.w]]}</small>` : 'Same hand! Go again') : p.show ? 'Here it comes…' : `Round ${p.rd}: pick on your phone`;
      const vs = sh ? '<div class="vs cnt">Shoot!</div>' : p.show ? `<div class="vs cnt">${['Rock', 'Paper', 'Scissors'][step] || ''}</div>` : '<div class="vs">VS</div>';
      wrap(el, `<div class="dubd" style="width:1920px;left:0;top:120px;height:800px"><div class="rps" style="gap:60px">${hand(p.P[0])}${vs}${hand(p.P[1])}</div></div><div style="position:absolute;left:0;right:0;top:40px;text-align:center"><div class="duttl" style="font-size:96px">Rock Paper Scissors</div><div class="dusub">First to 3 wins</div></div><div class="dumsg" style="position:absolute;left:50%;transform:translateX(-50%);bottom:40px;width:1000px">${msg}</div>`) },
    tvmanc(el, S, p) { MC.tv(el, S, p) },
  };
  /* ---------- phone ---------- */
  // the three hands stay on the page the whole round, yours lit once you picked (wk-p10b)
  const rpsRow = (p, me) => { const mine = p.locked[me] || !!p.show, k0 = p.show ? p.show[me] : p.locked[me] && RPK.id === p.gid + ':' + p.rd ? RPK.v : ''; return `<div class="rpsp ${k0 ? 'lk' : ''}">${[['r', RPSI.r, 'Rock'], ['p', RPSI.p, 'Paper'], ['s', RPSI.s, 'Scissors']].map(([k, e, t]) => `<button class="${k === k0 ? 'on' : ''}" data-a="du" data-v='{"a":"pick","v":"${k}"}' ${mine ? 'disabled' : ''}>${e}<span>${t}</span></button>`).join('')}</div>` }, RPK = { id: '', v: '' };
  const PH = {
    tvc4(S, p, me, my) { const full = c => !!p.b[c];
      return `<div class="c4c">${Array.from({ length: 7 }, (_, c) => `<button style="--pc:${colOf(S, me)}" data-a="du" data-v='{"a":"drop","c":${c}}' ${!my || full(c) ? 'disabled' : ''}>▼</button>`).join('')}</div><div class="c4p">${p.b.map((s, i) => { const c = i % 7, ok = my && !full(c); return `<button class="${ok ? 'tapc' : ''} ${i === p.last ? 'lst' : ''}" ${ok ? `data-a="du" data-v='{"a":"drop","c":${c}}'` : 'disabled'}>${s ? `<b style="--pc:${colOf(S, s)}"></b>` : ''}</button>` }).join('')}</div>${my ? '<div class="hs" style="text-align:center">Tap a column to drop your disc</div>' : ''}` },
    tvttt(S, p, me, my) { return `<div class="t3p">${p.b.map((s, i) => `<button style="--pc:${s ? colOf(S, s) : '#000'};color:${s ? colOf(S, s) : '#000'}" data-a="du" data-v='{"a":"mark","i":${i}}' ${!my || s || p.pause ? 'disabled' : ''}>${s ? xo(p.mark[s]) : ''}</button>`).join('')}</div><div class="mcst"><span class="me" style="--pc:${colOf(S, me)}">You are ${xo(p.mark[me])}</span><span>Game ${p.g} · first to 3</span></div>` },
    tvuttt(S, p, me, my) { const sm = (mini) => `<div class="u9p ${mini ? 'mini' : ''}">${Array.from({ length: 9 }, (_, b) => { const w = p.sw[b], nx = my && !w && (p.nb == null || p.nb === b);
        return `<div class="ub ${nx ? 'nx' : ''}">${Array.from({ length: 9 }, (_, c) => { const i = b * 9 + c, s = p.b[i], ok = !mini && nx && !s; return `<button class="${ok ? 'ok' : ''}" style="color:${s ? colOf(S, s) : '#000'}" ${ok ? `data-a="du" data-v='{"a":"mark","i":${i}}'` : 'disabled'}>${s ? xo(p.mark[s]) : ''}</button>` }).join('')}${w && w !== 'tie' ? `<div class="big" style="color:${colOf(S, w)}">${xo(p.mark[w])}</div>` : ''}</div>` }).join('')}</div>`;
      // sent to one board: show that board big enough to tap, with the whole table small under it
      const zoom = my && p.nb != null && !document.documentElement.classList.contains('once') ? `<div class="zoom" style="--tc:${colOf(S, me)}">${Array.from({ length: 9 }, (_, c) => { const i = p.nb * 9 + c, s = p.b[i]; return `<button style="color:${s ? colOf(S, s) : '#000'}" ${s ? 'disabled' : `data-a="du" data-v='{"a":"mark","i":${i}}'`}>${s ? xo(p.mark[s]) : ''}</button>` }).join('')}</div>` : '';
      return `${zoom}${sm(!!zoom)}<div class="mcst"><span class="me" style="--pc:${colOf(S, me)}">You are ${xo(p.mark[me])}</span><span>${!my ? '' : p.nb == null ? 'Play on any open board' : 'Play on this board'}</span></div>` },
    tvrps(S, p, me) { const mine = p.locked[me], H = [['r', RPSI.r, 'Rock'], ['p', RPSI.p, 'Paper'], ['s', RPSI.s, 'Scissors']];
      if (p.show && (p.at || 0) > L.now()) { clearTimeout(PH.__rt); PH.__rt = setTimeout(() => { try { const S2 = L.state, el = document.querySelector('.duph'); if (S2 && S2.key === 'tvrps' && el) { const h = el.parentNode; h.__hk = null; GV.tvrps.ph(h, S2) } } catch (_) { } }, Math.max(60, p.at - L.now() + 40)); return rpsRow(p, me) }
      if (p.show) return rpsRow(p, me);
      return rpsRow(p, me) },
    tvmanc(S, p, me, my) { const side = p.P.indexOf(me), b = p.b, base = side ? 7 : 0, oppBase = side ? 0 : 7, myStore = side ? 13 : 6, oStore = side ? 6 : 13;
      const op = p.P[1 - side], SC = ['#4FC3FF', '#FF6FA5', '#FFC93C', '#5EDB8A', '#B58CFF', '#FF8A5C'];
      const sd = (n, i) => `<span class="sd">${Array.from({ length: Math.min(n, 11) }, (_, k) => { const a = k * 2.4 + i, d = k ? 7 + (k % 4) * 2.4 : 0; return `<u style="left:calc(50% + ${(Math.cos(a) * d - 5.5).toFixed(1)}px);top:calc(50% + ${(Math.sin(a) * d * 1.75 - 5.5).toFixed(1)}px);--sc:${SC[(k + i) % 6]}"></u>` }).join('')}</span>`;
      return `<div class="mcb"><div class="st" style="--pc:${colOf(S, op)}">${b[oStore]}<small>${nm(S, op).slice(0, 7)}</small></div><div class="mcm"><div class="mcrow" style="--pc:${colOf(S, op)}">${[5, 4, 3, 2, 1, 0].map(k => `<i>${sd(b[oppBase + k], k)}${b[oppBase + k]}</i>`).join('')}</div><div class="mcarr">Your seeds go this way ▶</div><div class="mcp">${[0, 1, 2, 3, 4, 5].map(k => { const n = b[base + k], ok = my && n; return `<button class="${ok ? 'can' : ''} ${ok && (n % 13) === 6 - k ? 'again' : ''}" style="--pc:${colOf(S, me)}" ${ok ? `data-a="du" data-v='{"a":"sow","i":${k}}'` : 'disabled'}>${sd(n, k)}${n}</button>` }).join('')}</div></div><div class="st" style="--pc:${colOf(S, me)}">${b[myStore]}<small>You</small></div></div><div class="hs" style="text-align:center">${my ? 'Tap a pit to drop its seeds one by one. End in your store to go again.' : 'Watch the seeds on the TV'}</div>` },
  };
  // both players at a glance on the phone: face, name, disc or mark, score
  const two = (S, p, key, me) => `<div class="dutwo">${[me, p.P.find(x => x !== me)].map(s => { const i = p.P.indexOf(s), v = key === 'tvc4' ? '<u></u>' : key === 'tvttt' ? p.wins[s] : key === 'tvuttt' ? p.scores[s] : key === 'tvrps' ? p.wins[s] - (p.show && p.show.w === s && (p.at || 0) > L.now() ? 1 : 0) : p.b[i ? 13 : 6]; return `<div class="${key !== 'tvrps' && p.phase === 'play' && p.turn === s ? 'on' : ''}" style="--pc:${colOf(S, s)}">${L.av(s)}<b>${s === me ? 'You' : nm(S, s)}</b><em>${v}</em></div>` }).join('')}</div>`;
  /* wk-p81 Rock Paper Scissors on one phone held upright: the whole screen is the table. Your pick sits on your plate, theirs waits under a lid,
     three beats, the lid flies off and the winner really crushes, covers or cuts. Rules untouched, no characters on the table. Off: window.__wkOff */
  const RX = { el: null, iv: 0, id: '', run: '', done: '', tm: [], v: '' };
  const rxOK = S => { try { const p = S.pub, o = p.P.find(x => x !== L.seat); return !window.__wkOff && S.key === 'tvrps' && !!window.TV3D_CFG && !/\/tv/.test(location.pathname) && innerHeight > innerWidth * 1.15 && !!((S.seats || {})[o] || {}).bot && (p.over ? !!RX.el && Date.now() - p.over.at < 1700 : p.phase === 'play') } catch (_) { return false } };
  const rxRM = (() => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches } catch (_) { return false } })();
  const RXW = { rs: 'Rock crushes scissors', pr: 'Paper covers rock', sp: 'Scissors cut paper' }, RXN = { r: 'Rock', p: 'Paper', s: 'Scissors' };
  const RXCSS = `
html.rpqon #tvwrap,html.rpqon #gm,html.rpqon #bighint,html.rpqon #impfx{visibility:hidden!important}
#rpx{position:fixed;inset:0;z-index:45;overflow:hidden;overflow:clip;-webkit-user-select:none;user-select:none;touch-action:manipulation;font-family:"SW Display",Fredoka,system-ui,sans-serif;color:#2A2D3A;background:var(--mc);--b:clamp(148px,23vh,232px);--h:calc(68px + env(safe-area-inset-top,0px));--z:min(50vw,calc((100vh - var(--b) - var(--h))*.36))}
#rpx *{box-sizing:border-box}
.rpqs{position:absolute;left:0;right:0;overflow:hidden}.rpqs.o{top:0;height:calc(var(--h) + (100% - var(--b) - var(--h))/2 + 24px);background:radial-gradient(circle at 50% 62%,color-mix(in srgb,var(--oc) 30%,#fff),color-mix(in srgb,var(--oc) 82%,#fff) 78%);clip-path:polygon(0 0,100% 0,100% calc(100% - 48px),0 100%);z-index:1}
.rpqs.m{inset:0;background:radial-gradient(circle at 50% 58%,color-mix(in srgb,var(--mc) 30%,#fff),color-mix(in srgb,var(--mc) 82%,#fff) 62%)}
.rpqs::before{content:"";position:absolute;left:50%;top:62%;width:220vmax;height:220vmax;transform:translate(-50%,-50%);background:repeating-conic-gradient(rgba(255,255,255,.17) 0 9deg,transparent 9deg 18deg);animation:rpqray 60s linear infinite}@keyframes rpqray{to{transform:translate(-50%,-50%) rotate(360deg)}}
.rpqhud{position:absolute;left:62px;right:10px;top:calc(9px + env(safe-area-inset-top,0px));z-index:6;display:flex;gap:8px}
.rpqc{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:8px;height:48px;padding:0 10px 0 6px;border-radius:16px;background:#fff;box-shadow:inset 0 0 0 2.5px var(--pc),0 3px 8px rgba(40,20,60,.18)}
:root .rpqc .av{width:35px!important;height:35px!important;flex:none;border-radius:50%;overflow:hidden;background:#fff;border:0!important;box-shadow:0 0 0 2px var(--pc);display:grid}:root .rpqc .av>*{width:100%!important;height:100%!important;border:0!important}
.rpqc>div{min-width:0;flex:1}.rpqc b{display:block;font-weight:600;font-size:16px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rpqc p{display:flex;gap:5px;margin:4px 0 0}.rpqc p i{width:15px;height:15px;border-radius:50%;background:#E3E5EE;transition:background .3s}.rpqc p i.x{background:var(--pc);animation:rpqpip .5s cubic-bezier(.2,1.9,.4,1)}@keyframes rpqpip{0%{transform:scale(0)}}
.rpqp{position:absolute;left:50%;width:var(--z);height:var(--z);margin-left:calc(var(--z)/-2);z-index:3}.rpqp.o{top:calc(var(--h) + (100% - var(--b) - var(--h))*.255 - var(--z)/2)}.rpqp.m{top:calc(var(--h) + (100% - var(--b) - var(--h))*.755 - var(--z)/2)}
.rpqp::before{content:"";position:absolute;left:-6%;right:-6%;bottom:-3%;height:34%;border-radius:50%;background:radial-gradient(#fff 55%,#E9EBF3 57% 88%,#C9CDDC 90%);box-shadow:0 7px 0 #A9AEC4,0 15px 16px rgba(40,20,60,.28)}
.rpqi{position:absolute;inset:0;z-index:2;display:grid;grid-template:100%/100%;place-items:center}.rpqi img{width:88%;height:88%;object-fit:contain;filter:drop-shadow(0 7px 5px rgba(50,25,60,.35));pointer-events:none}.rpqi .hf{position:absolute;inset:6%}.rpqi .hf img{width:100%;height:100%}
.rpqi:empty{display:none}.rpqlid{position:absolute;left:0;right:0;bottom:9%;height:74%;z-index:3}.rpqlid svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 5px 5px rgba(50,25,60,.25))}
.rpqp.m .rpqlid.off,.rpqp .rpqlid.off{display:none}.rpqp.m .rpqslot{position:absolute;inset:12% 12% 26%;border-radius:50%;border:4px dashed rgba(42,45,58,.28);z-index:1;display:grid;place-items:center;font-weight:600;font-size:clamp(17px,4.8vw,30px);color:rgba(42,45,58,.62)}.rpqp.m.has .rpqslot{display:none}
.rpqp.o.wait .rpqlid{animation:rpqwob 1.5s ease-in-out infinite}@keyframes rpqwob{0%,70%,100%{transform:none}78%{transform:rotate(-4deg)}86%{transform:rotate(4deg)}93%{transform:rotate(-2deg)}}
.rpqmsg{position:absolute;left:0;right:0;top:calc(var(--h) + (100% - var(--b) - var(--h))*.5);transform:translateY(-50%);z-index:5;text-align:center;pointer-events:none}
.rpqmsg span{display:inline-block;padding:9px 20px;border-radius:99px;background:#2A2D3A;color:#fff;font-weight:600;font-size:clamp(18px,5vw,30px);line-height:1.15;box-shadow:0 4px 10px rgba(40,20,60,.3);max-width:calc(100vw - 24px)}
.rpqmsg span small{display:block;font-size:.72em;font-weight:500;margin-top:2px}.rpqmsg span.w2{border-radius:24px}.rpqmsg span.go{background:#D93C84}.rpqmsg:empty{display:none}
.rpqbig{position:absolute;left:0;right:0;top:calc(var(--h) + (100% - var(--b) - var(--h))*.5);z-index:7;text-align:center;pointer-events:none;font-weight:600;font-size:clamp(56px,19vw,150px);line-height:1;margin-top:-.5em;color:#fff;-webkit-text-stroke:12px #2A2D3A;paint-order:stroke fill;opacity:0}.rpqbig.w{-webkit-text-stroke-color:#D93C84;font-size:clamp(42px,13vw,110px)}
.rpqd{position:absolute;left:0;right:0;bottom:0;height:var(--b);z-index:6;padding:26px 12px calc(12px + env(safe-area-inset-bottom,0px));background:#fff;border-radius:26px 26px 0 0;box-shadow:0 -6px 18px rgba(40,20,60,.2);display:flex;gap:10px;justify-content:center}
.rpqt{position:absolute;left:18px;right:18px;top:10px;height:8px;border-radius:9px;background:#F1E3EA;overflow:hidden;transition:opacity .2s}.rpqt i{display:block;height:100%;width:100%;border-radius:9px;background:#F2559A;transform-origin:0 50%}.rpqt.hot i{background:#D81F5B}
.rpqd button{flex:1 1 0;max-width:220px;min-width:0;border:0;border-radius:22px;background:linear-gradient(#FFF5F9,#FFE3EE);box-shadow:inset 0 0 0 3px #FFC6DC,0 5px 0 #F3B2CC;font:600 clamp(18px,5vw,28px)/1 "SW Display",Fredoka,sans-serif;color:#2A2D3A;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:6px 4px;margin-bottom:5px;transition:opacity .25s,transform .15s}
.rpqd button img{height:calc(100% - 34px);max-height:120px;width:86%;min-height:0;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(90,40,70,.35));pointer-events:none}.rpqd button:active{transform:translateY(4px)}.rpqd.lk button{pointer-events:none;opacity:.35}.rpqd.lk button.on{opacity:1;background:linear-gradient(#F2559A,#D93C84);box-shadow:0 5px 0 #A82A66;color:#fff}
.rpqf{position:absolute;z-index:4;pointer-events:none}
@media (min-width:600px){.rpqhud{left:80px;right:16px}.rpqc{height:62px}.rpqc b{font-size:21px}.rpqc p i{width:18px;height:18px}:root .rpqc .av{width:46px!important;height:46px!important}#rpx{--h:calc(86px + env(safe-area-inset-top,0px))}}
@media (max-width:350px){.rpqc{padding:0 6px 0 5px;gap:6px}:root .rpqc .av{width:29px!important;height:29px!important}.rpqc b{font-size:14px}.rpqc p i{width:13px;height:13px}}
@media (prefers-reduced-motion:reduce){#rpx *,#rpx *::before{animation:none!important}}`;
  const RXLID = `<svg viewBox="0 0 200 150"><defs><linearGradient id="rpqg" x1="0" x2="1"><stop offset="0" stop-color="#AEB5CB"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".62" stop-color="#CDD3E4"/><stop offset="1" stop-color="#8F97B3"/></linearGradient></defs><circle cx="100" cy="16" r="12" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="3"/><path d="M14 132C14 66 52 26 100 26s86 40 86 106z" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="4"/><path d="M40 104c3-28 16-46 34-55" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><rect x="4" y="128" width="192" height="17" rx="8.5" fill="url(#rpqg)" stroke="#7D85A3" stroke-width="4"/><text x="104" y="104" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="56" fill="#6E7694">?</text></svg>`;
  const rxAn = (e, k, o) => { try { return e.animate(k, Object.assign({ fill: 'both' }, o)) } catch (_) { return null } };
  const rxT = (ms, f) => RX.tm.push(setTimeout(() => { if (RX.el) try { f() } catch (e) { console.error('rpx', e) } }, ms));
  function rxOff() { if (!RX.el) return; document.documentElement.classList.remove('hyxon', 'rpqon'); clearInterval(RX.iv); RX.tm.forEach(clearTimeout); RX.tm = []; try { RX.el.remove() } catch (_) { } RX.el = null; RX.id = RX.run = RX.done = '' }
  const rxQ = q => RX.el.querySelector(q);
  function rxBig(t, w, ms) { const b = rxQ('.rpqbig'); b.textContent = t; b.classList.toggle('w', !!w); rxAn(b, [{ opacity: 0, transform: 'scale(.35)' }, { opacity: 1, transform: 'scale(1.12)', offset: .18 }, { opacity: 1, transform: 'none', offset: .3 }, { opacity: 1, transform: 'none', offset: .82 }, { opacity: 0, transform: 'scale(1.04)' }], { duration: ms, easing: 'ease-out' }) }
  function rxBits(y, n, cols, far) { if (rxRM) return; const W = innerWidth; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.random() * 6.283, d = far * (.4 + Math.random() * .8), z = 7 + Math.random() * 9; e.className = 'rpqf'; e.style.cssText = `left:${W / 2}px;top:${y}px;width:${z}px;height:${z * (i % 2 ? 1 : .55)}px;border-radius:${i % 3 ? 3 : 50}px;background:${cols[i % cols.length]};z-index:8`; RX.el.appendChild(e); const q = rxAn(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 20}px) rotate(${a * 200}deg)`, opacity: 1, offset: .6, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d * 1.15}px,${Math.sin(a) * d + 90}px) rotate(${a * 320}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.1,.7,.3,1)' }); setTimeout(() => e.remove(), 1500); } }
  const rxPut = (who, v) => { const i = rxQ(`.rpqp.${who} .rpqi`); i.getAnimations().forEach(a => a.cancel()); i.style.zIndex = ''; i.innerHTML = v ? RPSI[v] : ''; rxQ('.rpqp.' + who).classList.toggle('has', !!v); return i };
  function rxClash(sh, me, op) {
    const mv = sh[me], ov = sh[op], M = rxQ('.rpqp.m .rpqi'), O = rxQ('.rpqp.o .rpqi'), a = rxQ('.rpqp.m').getBoundingClientRect(), b = rxQ('.rpqp.o').getBoundingClientRect(), D = a.top - b.top, mid = (a.top + b.top + a.height) / 2;
    if (!sh.w) { rxAn(M, [{ transform: 'none' }, { transform: `translateY(${-D * .3}px)`, offset: .4 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); rxAn(O, [{ transform: 'none' }, { transform: `translateY(${D * .3}px)`, offset: .4 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' }); rxT(200, () => { L.sfx('tok'); rxBits(mid, 8, ['#fff', '#FFC1DA'], 90) }); return }
    const iw = sh.w === me, W = iw ? M : O, Z = iw ? O : M, dy = iw ? -D : D, k = sh[sh.w], y = (iw ? b : a).top + a.height / 2, sg = iw ? 1 : -1;
    (iw ? rxQ('.rpqp.m') : rxQ('.rpqp.o')).style.zIndex = 4; (iw ? rxQ('.rpqp.o') : rxQ('.rpqp.m')).style.zIndex = 3;
    if (k === 'r') { rxAn(W, [{ transform: 'none' }, { transform: `translateY(${-dy * .12}px) scale(1.18)`, offset: .3, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: `translateY(${dy * .94}px) scale(1.12) rotate(${sg * 22}deg)`, offset: .52 }, { transform: `translateY(${dy * .72}px) scale(1.05) rotate(${sg * 10}deg)`, offset: .68 }, { transform: `translateY(${dy * .8}px) scale(1.05) rotate(${sg * 14}deg)` }], { duration: 900 });
      rxT(460, () => { L.sfx('thunk'); L.buzz && L.buzz([30, 30, 60]); rxBits(y, 18, ['#FF7DB0', '#C9CEDB', '#fff', '#8E93A8'], 170); rxAn(RX.el, [{ transform: 'none' }, { transform: 'translate(6px,-8px)' }, { transform: 'translate(-6px,5px)' }, { transform: 'none' }], { duration: 240 }); const h = Z.innerHTML; Z.innerHTML = `<div class="hf" style="clip-path:polygon(0 0,52% 0,46% 100%,0 100%)">${h}</div><div class="hf" style="clip-path:polygon(52% 0,100% 0,100% 100%,46% 100%)">${h}</div>`; const q = Z.children; rxAn(q[0], [{ transform: 'none' }, { transform: 'translate(-34%,12%) rotate(-38deg) scale(.82)' }], { duration: 420, easing: 'cubic-bezier(.1,.8,.3,1)' }); rxAn(q[1], [{ transform: 'none' }, { transform: 'translate(34%,16%) rotate(42deg) scale(.82)' }], { duration: 420, easing: 'cubic-bezier(.1,.8,.3,1)' }) }) }
    else if (k === 'p') { rxAn(W, [{ transform: 'none' }, { transform: `translateY(${dy * .6}px) scale(1.35) rotate(${sg * -16}deg)`, offset: .45, easing: 'ease-in' }, { transform: `translateY(${dy}px) scale(1.24,1.02) rotate(${sg * 5}deg)`, offset: .75 }, { transform: `translateY(${dy}px) scale(1.18,1.08)` }], { duration: 900, easing: 'ease-in-out' }); rxAn(Z, [{ transform: 'none' }, { transform: 'scale(.72)' }], { duration: 300, delay: 600 }); rxT(640, () => { L.sfx('swish'); L.buzz && L.buzz(25); rxBits(y, 12, ['#fff', '#FFC1DA', '#DCE6FF'], 150) }) }
    else { rxAn(W, [{ transform: 'none' }, { transform: `translateY(${dy * .55}px) rotate(${sg * -14}deg)`, offset: .3 }, { transform: `translateY(${dy * .62}px) rotate(${sg * 14}deg)`, offset: .45 }, { transform: `translateY(${dy * .78}px) rotate(${sg * -12}deg)`, offset: .6 }, { transform: `translateY(${dy * .92}px) rotate(${sg * 6}deg)`, offset: .8 }, { transform: `translateY(${dy * .7}px)` }], { duration: 950, easing: 'ease-in-out' });
      [250, 420, 570].forEach(t => rxT(t, () => L.sfx('tick'))); rxT(600, () => { L.sfx('swish'); L.buzz && L.buzz([15, 40, 15]); rxBits(y, 14, ['#fff', '#F4F0E6', '#FFC1DA'], 150); const h = Z.innerHTML; Z.innerHTML = `<div class="hf" style="clip-path:polygon(0 0,54% 0,48% 25%,55% 50%,47% 75%,52% 100%,0 100%)">${h}</div><div class="hf" style="clip-path:polygon(54% 0,100% 0,100% 100%,52% 100%,47% 75%,55% 50%,48% 25%)">${h}</div>`; const q = Z.children; rxAn(q[0], [{ transform: 'none' }, { transform: 'translate(-26%,8%) rotate(-17deg)' }], { duration: 480, easing: 'cubic-bezier(.1,.8,.3,1)' }); rxAn(q[1], [{ transform: 'none' }, { transform: 'translate(26%,8%) rotate(17deg)' }], { duration: 480, easing: 'cubic-bezier(.1,.8,.3,1)' }) }) }
  }
  function rxShow(S, p, id, fresh) {
    const me = L.seat, op = p.P.find(x => x !== me), sh = p.show; RX.run = id; rxPut('m', sh[me]); const lid = rxQ('.rpqp.o .rpqlid'), msg = rxQ('.rpqmsg'); rxQ('.rpqp.o').classList.remove('wait');
    const fin = () => { RX.done = id; const w = sh.w; msg.style.marginTop = w ? (w === me ? 30 : -34) + 'px' : ''; msg.innerHTML = `<span class="w2${w === me ? ' go' : ''}">${w ? (w === me ? 'You win' : nm(S, w) + ' wins') + ' this one!' + `<small>${RXW[sh[w] + sh[w === me ? op : me]]}</small>` : 'Same pick! Go again'}</span>`; rxHud(L.state) };
    if (!fresh) { rxPut('o', sh[op]); lid.classList.add('off'); return fin() }
    msg.innerHTML = ''; const M = rxQ('.rpqp.m .rpqi'), O = lid, t0 = 460;
    ['Rock', 'Paper', 'Scissors'].forEach((w, i) => rxT(i * t0, () => { rxBig(w, 0, 440); L.sfx('tok'); L.buzz && L.buzz(10); for (const [e, d] of [[M, -1], [O, 1]]) rxAn(e, [{ transform: 'none' }, { transform: `translateY(${d * 22}px) scale(1.06)`, offset: .35 }, { transform: 'none' }], { duration: 400, easing: 'ease-in-out' }) }));
    rxT(3 * t0, () => { rxBig('Shoot!', 1, 620); L.sfx('pop'); const o = rxPut('o', sh[op]); if (sh[op] === 's') o.firstElementChild.style.transform = 'rotate(180deg)'; rxAn(o, [{ transform: 'scale(.6)' }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'none' }], { duration: 380 }); const q = rxAn(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translate(70vw,-46vh) rotate(130deg)', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.3,.1,.6,1)' }); if (q) q.onfinish = () => { lid.classList.add('off'); q.cancel() }; else lid.classList.add('off') });
    rxT(3 * t0 + 620, () => { if (rxRM) return; rxClash(sh, me, op) });
    rxT(3 * t0 + 1350, () => { fin(); if (sh.w) { L.sfx(sh.w === me ? 'score' : 'tok'); if (sh.w === me) rxBits(innerHeight * .45, 26, ['#F2559A', '#fff', '#7CC8FF', '#FFC1DA', '#8EE28E'], innerWidth * .55) } });
  }
  function rxHud(S) {
    const p = S.pub, me = L.seat, op = p.P.find(x => x !== me), id = p.gid + ':' + p.rd, el = RX.el; el.style.setProperty('--mc', colOf(S, me)); el.style.setProperty('--oc', colOf(S, op));
    for (const [q, s] of [['.rpqc.a', me], ['.rpqc.b', op]]) { const c = rxQ(q), n = p.wins[s] - (p.show && p.show.w === s && RX.done !== id ? 1 : 0), k = nm(S, s) + n; if (c.__k !== k) { c.__k = k; c.style.setProperty('--pc', colOf(S, s)); c.innerHTML = `${L.av(s)}<div><b>${s === me ? 'You' : nm(S, s)}</b><p>${[0, 1, 2].map(i => `<i class="${i < n ? 'x' : ''}"></i>`).join('')}</p></div>` } }
    if (RX.id !== id) { RX.id = id; RX.v = ''; RX.tm.forEach(clearTimeout); RX.tm = []; for (const w of ['m', 'o']) { rxPut(w, ''); rxQ('.rpqp.' + w).style.zIndex = '' } const l = rxQ('.rpqp.o .rpqlid'); l.getAnimations().forEach(a => a.cancel()); l.classList.remove('off'); rxQ('.rpqp.o').classList.add('wait'); rxAn(l, [{ transform: 'translateY(-60vh)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.3,.5,1)' }); rxQ('.rpqmsg').style.marginTop = ''; rxQ('.rpqmsg').innerHTML = `<span class="go">Round ${p.rd}. Pick one!</span>`; RX.seen = p.show ? '' : id }
    const v = p.show ? p.show[me] : p.locked[me] ? RX.v || (RPK.id === id ? RPK.v : '') : ''; const d = rxQ('.rpqd'); d.classList.toggle('lk', !!(v || p.locked[me] || p.show)); d.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === v));
    if (v && !p.show && !rxQ('.rpqp.m').classList.contains('has')) rxPick(v, id);
    const t = rxQ('.rpqt'), left = Math.max(0, (p.dl - L.now()) / 20000); t.style.opacity = p.show || p.locked[me] ? 0 : 1; t.classList.toggle('hot', left < .28); t.firstElementChild.style.transform = `scaleX(${Math.min(1, left)})`;
    if (p.show && RX.run !== id) rxShow(S, p, id, RX.seen === id);
  }
  function rxPick(v, id) { RX.v = v; const i = rxPut('m', v); rxAn(i, [{ transform: `translate(${(['r', 'p', 's'].indexOf(v) - 1) * 32}vw,34vh) scale(.6)` }, { transform: 'translateY(-14%) scale(1.12)', offset: .7 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' }); rxQ('.rpqmsg').innerHTML = '' }
  function rxOn() {
    if (RX.el && RX.el.isConnected) return; rxOff();
    if (!document.getElementById('rpq-css')) { const st = document.createElement('style'); st.id = 'rpq-css'; st.textContent = RXCSS; document.head.appendChild(st) }
    const d = document.createElement('div'); d.id = 'rpx'; d.innerHTML = `<div class="rpqs m"></div><div class="rpqs o"></div><div class="rpqhud"><div class="rpqc a"></div><div class="rpqc b"></div></div><div class="rpqp o"><div class="rpqi"></div><div class="rpqlid">${RXLID}</div></div><div class="rpqp m"><div class="rpqslot">Your pick</div><div class="rpqi"></div></div><div class="rpqmsg"></div><div class="rpqbig"></div><div class="rpqd"><div class="rpqt"><i></i></div>${['r', 'p', 's'].map(k => `<button data-k="${k}">${RPSI[k]}${RXN[k]}</button>`).join('')}</div>`;
    document.body.appendChild(d); RX.el = d; document.documentElement.classList.add('hyxon', 'rpqon');
    d.querySelector('.rpqd').addEventListener('click', e => { const b = e.target.closest('button'), p = L.state && L.state.pub; if (!b || !p || p.show || p.locked[L.seat] || RX.v) return; e.stopPropagation(); const id = p.gid + ':' + p.rd; RPK.id = id; RPK.v = b.dataset.k; rxPick(b.dataset.k, id); L.sfx('pop'); L.buzz && L.buzz(15); d.querySelector('.rpqd').classList.add('lk'); b.classList.add('on'); L.g('pick', { v: b.dataset.k }) });
    RX.iv = setInterval(() => { try { const S = L.state; if (!RX.el) return; if (!S || S.key !== 'tvrps' || !rxOK(S)) rxOff(); else rxHud(S) } catch (e) { console.error('rpx', e); window.__wkOff = 1; rxOff() } }, 150);
  }
  /* end wk-p81 */
  function mk(key) {
    return {
      title: TT[key], hideHost: true, noBubble: true, noLeadBan: true,
      tv(el, S) { const p = S.pub; if (p) TV[key](el, S, p) },
      ph(el, S) { const p = S.pub, me = L.seat; if (!p) return;
        if (key === 'tvrps') { if (rxOK(S)) { rxOn(); rxHud(S); return } rxOff() }
        if (!p.P.includes(me)) return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>${TT[key]} is on</span></div>`);
        if (p.phase === 'end' || p.over) { const w = p.over && p.over.winner; return paint(el, `<div class="cxwait duend">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You win!' : w === 'tie' ? 'A tie!' : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`) }
        const my = key === 'tvrps' ? !p.locked[me] && !p.show : p.phase === 'play' && p.turn === me, op = p.P.find(x => x !== me);
        const pill = p.phase === 'won' ? (p.win === me ? 'You did it!' : p.win === 'tie' ? 'It’s a tie!' : `${nm(S, p.win)} wins this one`) : key === 'tvrps' ? (p.show ? ((p.at || 0) > L.now() ? 'Rock, paper, scissors… look at the TV!' : p.show.w === me ? 'You win this round!' : p.show.w ? `${nm(S, op)} wins this round` : 'Same hand! Go again') : p.locked[me] ? `Locked in. Waiting for ${nm(S, op)}` : `Round ${p.rd}: pick your hand`) : my ? 'Your turn' : `${nm(S, op)}’s turn`;
        paint(el, `<div class="duph"><h1 class="h" style="margin:0">${TT[key]}</h1>${pill ? `<div class="dupill ${my ? 'go' : ''}">${pill}</div>` : ''}<div class="dubox">${two(S, p, key, me)}${PH[key](S, p, me, my)}</div></div>`) },
      act(a, b) { if (a !== 'du') return; let v = null; try { v = JSON.parse(b.dataset.v) } catch (_) { } if (!v) return; const { a: x } = v; delete v.a; if (x === 'pick') { const q = L.state && L.state.pub; if (q) { RPK.id = q.gid + ':' + q.rd; RPK.v = v.v } } L.g(x, v); L.buzz && L.buzz(15) },
    };
  }
  for (const k of Object.keys(TT)) L.game(k, mk(k));
})();
