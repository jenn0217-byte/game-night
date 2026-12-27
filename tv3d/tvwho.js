/* Made by tools/one-phone-screens.js from public/games/tvwho.js. Do not edit here. */
/*
 * Guess Who? on the TV. TV: both boards from the back, only how many faces each player still has up,
 * the question and the answer. Phones: your own 24 faces and your secret person, ask (list or your
 * own words), answer YES/NO.
 */
(function () {
  const { esc } = L;
  const CAST = [
      [50, 'Leo'],
      [51, 'Maya'],
      [52, 'Walt'],
      [53, 'Zuri'],
      [54, 'Rory'],
      [55, 'Mei'],
      [56, 'Gloria'],
      [57, 'Jack'],
      [58, 'Ruby'],
      [59, 'Marcus'],
      [60, 'Skye'],
      [61, 'Frank'],
      [62, 'Lily'],
      [63, 'Andre'],
      [64, 'Rosa'],
      [65, 'Tyler'],
      [66, 'Imani'],
      [67, 'Hank'],
      [68, 'Grace'],
      [69, 'Mateo'],
      [70, 'Nia'],
      [71, 'Abe'],
      [72, 'Jasmine'],
      [73, 'Charlie'],
    ],
    QS = [
      'Is your person a woman?',
      'Is your person a man?',
      'Do they wear glasses?',
      'Do they wear a hat?',
      'Do they have a beard?',
      'Are they bald?',
      'Do they wear earrings?',
      'Do they have blue eyes?',
      'Do they have black hair?',
      'Do they have brown hair?',
      'Do they have blond hair?',
      'Do they have red hair?',
      'Do they have white hair?',
      'Is their hair long?',
      'Is their hair curly?',
      'Do they wear their hair in a bun?',
    ],
    SQ = [
      'Woman?',
      'Man?',
      'Glasses?',
      'Hat?',
      'Beard?',
      'Bald?',
      'Earrings?',
      'Blue eyes?',
      'Black hair?',
      'Brown hair?',
      'Blond hair?',
      'Red hair?',
      'White hair?',
      'Long hair?',
      'Curly hair?',
      'Hair in a bun?',
    ],
    SHEET = [
      [
        'Person',
        [
          [0, 'Woman?'],
          [1, 'Man?'],
        ],
      ],
      [
        'Face',
        [
          [2, 'Glasses?'],
          [3, 'Hat?'],
          [4, 'Beard?'],
          [6, 'Earrings?'],
          [7, 'Blue eyes?'],
        ],
      ],
      [
        'Hair',
        [
          [8, 'Black?'],
          [9, 'Brown?'],
          [10, 'Blond?'],
          [11, 'Red?'],
          [12, 'White?'],
          [5, 'Bald?'],
          [13, 'Long?'],
          [14, 'Curly?'],
          [15, 'Bun?'],
        ],
      ],
    ];
  const img = ci => `./art/who/${CAST[ci][0]}.webp`,
    nmC = ci => esc(CAST[ci][1]);
  const colOf = (S, s) => (S.chars && S.chars.cols && S.chars.cols[s]) || (L.pcol && L.pcol[s]) || '#4FA3FF';
  const nm = (S, s) => esc((S.names || {})[s] || s);
  const qL = x => (x && x.t ? esc(x.t) : esc(QS[x.q] || '')),
    qS = x => (x && x.t ? esc(x.t) : esc(SQ[x.q] || ''));
  const paint = (el, h) => {
    if (el.__hk === h && el.firstChild) return false;
    el.__hk = h;
    return L.paint(el, h);
  };
  const CSS = `
html.ingame:has(.gwtv) #stage{top:0;padding:0}
html.ingame:has(.gwtv) .tvtop,html.ingame:has(.gwtv) #host,html.ingame:has(.gwtv) #bubble{display:none!important}
.gwtv{position:absolute;inset:0;overflow:hidden;font-family:"Lavi Text",ui-rounded,system-ui,sans-serif;color:#fff;background:url(./art/mm/wood_mid.webp) center/cover,#8A5530}
.gwtv .gwst{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform:translate(-50%,-50%) scale(var(--gs,.6667))}
.gwtv::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(255,220,170,.16),rgba(40,20,5,.6) 78%)}
.gwtv .gwtitle{position:absolute;left:0;right:0;top:18px;text-align:center;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:76px;color:#FFC1DA;text-shadow:0 6px 0 #2A2035}
.gwtv .gwturn{position:absolute;left:0;right:0;top:114px;text-align:center;font-size:38px;font-weight:900;color:#FFF3DA;text-shadow:0 3px 0 rgba(0,0,0,.4)}
.gwtv .gwb{position:absolute;top:170px;width:780px;display:flex;flex-direction:column;align-items:center;gap:16px;transition:transform .4s}
.gwtv .gwb.l{left:60px;align-items:flex-start}.gwtv .gwb.r{right:60px;align-items:flex-end}
.gwtv .gwb.on{transform:translateY(-6px)}
.gwtv .gwfr{position:relative;width:100%;padding:26px 24px 34px;border-radius:34px;background:linear-gradient(170deg,color-mix(in srgb,var(--pc) 92%,#fff),color-mix(in srgb,var(--pc) 70%,#000));border:6px solid #2A2035;box-shadow:0 12px 0 #2A2035,0 30px 50px rgba(0,0,0,.45)}
.gwtv .gwb.on .gwfr{box-shadow:0 12px 0 #2A2035,0 0 0 10px #F2559A,0 30px 50px rgba(0,0,0,.45)}
.gwtv .gwgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:14px 14px}
.gwtv .gwt{position:relative;height:118px;perspective:500px}
.gwtv .gwt i{position:absolute;inset:0;border-radius:12px;background:linear-gradient(180deg,#FDFBF5,#E6DFD0);border:4px solid #2A2035;box-shadow:inset 0 -10px 0 rgba(0,0,0,.08);transform-origin:50% 100%;transition:transform .45s cubic-bezier(.4,1.5,.5,1),opacity .45s;display:grid;place-items:center;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:48px;color:color-mix(in srgb,var(--pc) 70%,#2A2035)}
.gwtv .gwt.dn i{transform:rotateX(-78deg);opacity:.75;background:#CFC6B4}
.gwtv .gwt.dn i::after{content:"";}
.gwtv .gwt::after{content:"";position:absolute;left:-4px;right:-4px;bottom:-8px;height:10px;border-radius:5px;background:rgba(42,32,53,.55)}
.gwtv .gwwho{display:flex;align-items:center;gap:18px;padding:12px 26px 12px 14px;border-radius:999px;background:rgba(30,20,10,.7);border:4px solid var(--pc)}
:root .gwtv .gwwho .av{width:96px!important;height:96px!important;border:4px solid var(--pc)!important;border-radius:50%;background:#fff}
.gwtv .gwwho b{font-family:"Lavi Display",ui-rounded,sans-serif;font-size:52px}
.gwtv .gwwho span{font-size:44px;font-weight:900;color:#FFC1DA;margin-left:14px}
.gwtv .gwmid{position:absolute;left:870px;right:870px;top:240px;display:flex;flex-direction:column;align-items:center;gap:16px}
.gwtv .gwq{position:absolute;left:50%;transform:translateX(-50%);bottom:34px;width:750px;box-sizing:border-box;padding:22px 34px;border-radius:30px;background:linear-gradient(180deg,#2A2035,#1d1626);border-bottom:8px solid #F2559A;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,.4)}
.gwtv .gwq small{display:block;font-size:28px;font-weight:900;color:#CFC3FF}
.gwtv .gwq b{display:block;font-family:"Lavi Display",ui-rounded,sans-serif;font-size:50px;line-height:1.1;margin-top:6px}
.gwtv .gwq .ans{display:inline-block;margin-left:16px;padding:4px 26px;border-radius:18px;font-size:54px;color:#fff;animation:gwpop .5s cubic-bezier(.2,1.6,.4,1)}
.gwtv .gwq .ans.y{background:#22A45D}.gwtv .gwq .ans.n{background:#E5484D}
@keyframes gwpop{0%{transform:scale(.3)}}
.gwtv .gwstamp{position:absolute;left:845px;top:640px;width:230px;height:230px;border-radius:50%;display:grid;place-items:center;font-family:Fredoka,"Lavi Display",ui-rounded,sans-serif;font-weight:700;font-size:92px;color:#fff;border:10px solid #fff;box-shadow:0 14px 34px rgba(0,0,0,.45);transform:rotate(-8deg);z-index:3}
.gwtv .gwstamp.y{background:#22A45D}.gwtv .gwstamp.n{background:#E5484D}.gwtv .gwstamp.q{background:#2A2D3A;font-size:140px;transform:none;animation:gwthink .8s ease-in-out infinite alternate}.gwtv .gwstamp.new{animation:gwst .55s cubic-bezier(.2,1.5,.4,1)}
@keyframes gwst{0%{transform:scale(2.4) rotate(14deg);opacity:0}60%{opacity:1;transform:scale(.92) rotate(-10deg)}100%{transform:rotate(-8deg)}}@keyframes gwthink{to{transform:translateY(-10px)}}
.gwtv .gwhist{position:absolute;left:845px;width:230px;top:190px;display:flex;flex-direction:column;gap:10px;align-items:center}
.gwtv .gwhist span{text-align:center;font-size:27px;font-weight:900;padding:8px 16px;border-radius:16px;background:rgba(30,20,10,.72);border:3px solid var(--pc)}
.gwtv .gwhist em{font-style:normal;margin-left:8px;color:#9BF0B5}.gwtv .gwhist em.n{color:#FFA3A6}
.gwtv .gwend{position:absolute;left:50%;top:160px;transform:translateX(-50%);display:flex;gap:60px;align-items:flex-end}
.gwtv .gwend div{text-align:center}
.gwtv .gwend img{width:300px;height:330px;object-fit:cover;border-radius:24px;border:8px solid var(--pc);background:#fff;box-shadow:0 14px 0 #2A2035}
.gwtv .gwend b{display:block;font-size:36px;margin-top:14px}
.gwtv .gwend small{display:block;font-size:26px;font-weight:800;color:#CFC3FF}

.gwph{display:flex;flex-direction:column;gap:10px;padding-bottom:96px}
.gwph .gwtop{display:flex;align-items:center;gap:12px}
.gwph .gwme{display:flex;align-items:center;gap:10px;flex:1}
.gwph .gwme img{width:58px;height:64px;object-fit:cover;border-radius:10px;border:3px solid #2A2035;background:#fff}
.gwph .gwme small{display:block;font-size:12px;font-weight:800;opacity:.7}.gwph .gwme b{font-size:20px}
.gwph .gwopp{text-align:right;font-weight:800;font-size:14px}
.gwph .gwpill{padding:10px 14px;border-radius:16px;background:#F4F0FA;font-weight:800;text-align:center}
.gwph .gwpill.go{background:#FFE1EE;color:#A81E5E}.gwph .gwpill b{display:block;font-size:17px}.gwph .gwpill small{display:block;font-size:13px;opacity:.8;margin-top:2px}
.gwph .gwlog{display:flex;flex-wrap:wrap;gap:6px}.gwph .gwlog span{font-size:12px;font-weight:800;padding:4px 8px;border-radius:10px;background:#F4F0FA}.gwph .gwlog em{font-style:normal;margin-left:4px;color:#1E8E4E}.gwph .gwlog em.n{color:#C9262C}
.gwph .gwfaces{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
.gwph .gwf{position:relative;border:3px solid #2A2035;border-radius:12px;background:#fff;padding:0;overflow:hidden;aspect-ratio:.82;font:inherit}
.gwph .gwf img{width:100%;height:84%;object-fit:cover;display:block}
.gwph .gwf span{display:block;font-size:11px;font-weight:900;line-height:16%;height:16%;display:grid;place-items:center;background:#2A2035;color:#fff}
.gwph .gwf.dn{opacity:.25;filter:grayscale(1)}
.gwph .gwf.pick{outline:4px solid #E5484D;outline-offset:1px}
.gwph .gwdock{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.96);box-shadow:0 -6px 20px rgba(0,0,0,.12);z-index:20}
.gwph .gwdock .btn{flex:1;margin:0}
.gwsh{position:fixed;inset:0;z-index:40;background:rgba(20,16,40,.45);display:flex;align-items:flex-end}
.gwsh .gwdim{position:absolute;inset:0;border:0;background:transparent;padding:0}.gwsh .gwin{position:relative;width:100%;max-height:86vh;overflow:auto;background:#fff;border-radius:22px 22px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px))}
.gwsh h3{margin:0 0 6px;font-size:20px}.gwsh p{margin:0 0 10px;font-size:13px;font-weight:700;opacity:.7}
.gwsh .gwsec i{display:block;font-style:normal;font-weight:900;font-size:12px;opacity:.6;margin:8px 0 4px}
.gwsh .gwqs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.gwsh .gwqs button{font:inherit;font-weight:800;font-size:14px;padding:10px 4px;border-radius:12px;border:2px solid #d9d2f0;background:#F7F4FF;color:#2A2035}
.gwsh .gwqs button:disabled{opacity:.6}.gwsh .gwqs em{display:block;font-style:normal;font-size:11px;color:#1E8E4E}.gwsh .gwqs em.n{color:#C9262C}
.gwsh .gwown .gwaskb{margin:0;flex:none;width:auto;padding:0 20px}.gwsh .gwown{display:flex;gap:8px;margin-top:12px}.gwsh .gwown input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:2px solid #d9d2f0}
.gwsh .gwask{font-size:22px;font-weight:900;text-align:center;margin:6px 0 12px}
.gwsh .gwcard{display:flex;align-items:center;gap:12px;justify-content:center;margin-bottom:14px}.gwsh .gwcard img{width:70px;height:78px;object-fit:cover;border-radius:12px;border:3px solid #2A2035}
.gwsh .gwyn{display:flex;gap:10px}.gwsh .gwyn .btn{flex:1;margin:0;font-size:20px}.gwsh .gwyn .yes{background:#22A45D;color:#fff}.gwsh .gwyn .no{background:#E5484D;color:#fff}
`;
  if (!document.getElementById('gwcss')) {
    const st = document.createElement('style');
    st.id = 'gwcss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function fit(el) {
    const g = el.querySelector('.gwtv');
    if (g && g.clientWidth)
      g.style.setProperty('--gs', Math.min(g.clientWidth / 1920, g.clientHeight / 1080).toFixed(4));
  }
  addEventListener('resize', () => {
    const g = document.querySelector('.gwtv');
    g && fit(g.parentNode);
  });
  function tv(el, S) {
    const p = S.pub;
    if (!p) return;
    const [a, b] = p.P;
    /* every tap redraws the table: the NO stamp slammed down again each time and the tiles jumped flat. Now the stamp lands once and each tile falls once */ const now =
        performance.now(),
      dt = (el.__dt = (el.__gid === p.gid && el.__dt) || {}),
      first = el.__gid !== p.gid;
    el.__gid = p.gid;
    let fell = 0;
    const board = (s, side) => {
      const dn = new Set((p.downAt || {})[s] || []),
        fl = i => {
          const k = s + i;
          if (!dn.has(i)) {
            delete dt[k];
            return '';
          }
          if (dt[k] == null) {
            dt[k] = first ? -9e9 : now;
            if (!first) fell++;
          }
          const a = now - dt[k];
          return a < 520 ? ` fl" style="--fd:-${Math.round(a)}ms` : '';
        };
      return `<div class="gwb ${side} ${p.phase === 'play' && p.turn === s ? 'on' : ''}" style="--pc:${colOf(S, s)}"><div class="gwfr"><div class="gwgrid">${Array.from({ length: 24 }, (_, i) => `<div class="gwt ${dn.has(i) ? 'dn' : ''}${fl(i)}"><i>?</i></div>`).join('')}</div></div><div class="gwwho">${L.av(s)}<b>${nm(S, s)}</b><span>${p.up[s]} left</span></div></div>`;
    };
    if (p.phase === 'end') {
      const sec = p.secrets || {},
        w = p.over && p.over.winner;
      const slip = (p.slips || []).length
        ? `<div class="gwq" style="bottom:56px"><small>Oops</small><b style="font-size:36px">${p.slips.map(x => `${nm(S, x.by)} said ${x.a ? 'Yes' : 'No'} to “${esc(QS[x.q])}”`).join('<br>')}</b></div>`
        : `<div class="gwq"><small>${p.guess ? `${nm(S, p.guess.by)} guessed ${nmC(p.cast[p.guess.i])}` : ''}</small><b>${w ? nm(S, w) + ' wins!' : 'Game over'}</b></div>`;
      return fit(
        el,
        paint(
          el,
          `<div class="gwtv"><div class="gwst"><div class="gwtitle">Guess Who?</div><div class="gwend">${p.P.map(s => `<div style="--pc:${colOf(S, s)}"><img src="${img(p.cast[sec[s]])}" alt=""><b>${nmC(p.cast[sec[s]])}</b><small>${nm(S, s)}’s person</small></div>`).join('')}</div>${slip}</div></div>`,
        ),
      );
    }
    let q = '';
    if (p.pend)
      q = `<div class="gwq"><small>${nm(S, p.pend.by)} asks ${nm(
        S,
        p.P.find(x => x !== p.pend.by),
      )}</small><b>${qL(p.pend)}</b></div>`;
    else if (p.last)
      q = `<div class="gwq"><small>${nm(S, p.last.by)} asked “${qL(p.last)}”</small><b>${nm(
        S,
        p.P.find(x => x !== p.last.by),
      )} says<span class="ans ${p.last.a ? 'y' : 'n'}"${now - (el.__ak !== 'a' + p.k ? now : el.__akT || 0) < 510 ? '' : ' style="animation:none"'}>${p.last.a ? 'Yes' : 'No'}</span></b></div>`;
    else
      q = `<div class="gwq"><small>Ask yes or no questions on your phone</small><b>Who is ${nm(S, p.turn === a ? b : a)}’s person?</b></div>`;
    const ak = p.last ? 'a' + p.k : 0;
    if (el.__ak !== ak) el.__akT = now;
    const akE = now - (el.__akT || 0),
      stamp = p.pend
        ? '<div class="gwstamp q">?</div>'
        : p.last
          ? `<div class="gwstamp ${p.last.a ? 'y' : 'n'}${akE < 560 ? ` new" style="animation-delay:-${Math.round(akE)}ms` : ''}" data-k="${ak}">${p.last.a ? 'Yes' : 'No'}</div>`
          : '';
    if (el.__ak !== undefined && ak && el.__ak !== ak) {
      try {
        L.sfx(p.last.a ? 'right' : 'wrong');
      } catch (error) {
        report(error);
      }
    }
    el.__ak = ak;
    const H = (p.asked || [])
      .filter(x => x.a != null)
      .slice(-7)
      .map(
        x =>
          `<span style="--pc:${colOf(S, x.by)}">${qS(x)}<em class="${x.a ? '' : 'n'}">${x.a ? 'Yes' : 'No'}</em></span>`,
      )
      .join('');
    const turn = p.pend
      ? `${nm(
          S,
          p.P.find(x => x !== p.pend.by),
        )} is answering on their phone`
      : `${nm(S, p.turn)}’s turn: ask a question or guess`;
    paint(
      el,
      `<div class="gwtv"><div class="gwst"><div class="gwtitle">Guess Who?</div><div class="gwturn">${turn}</div>${board(a, 'l')}${board(b, 'r')}<div class="gwhist">${H}</div>${stamp}${q}</div></div>`,
    );
    fit(el);
    if (fell)
      try {
        L.sfx('pop');
      } catch (error) {
        report(error);
      }
  }
  const U = { guess: false, pick: null, sheet: false, own: '' };
  function ph(el, S) {
    const p = S.pub,
      me = L.seat,
      pv = S.priv || {};
    if (!p.P.includes(me))
      return paint(el, `<div class="cxwait"><b>Watch the TV</b><span>Guess Who? is on</span></div>`);
    const op = p.P.find(x => x !== me),
      dn = new Set(pv.down || []),
      mine = pv.secret;
    if (p.phase === 'end') {
      const w = p.over && p.over.winner;
      return paint(
        el,
        `<div class="cxwait">${L.fig(me, w === me ? 'cheer' : 'happy')}<b>${w === me ? 'You win!' : 'Good game'}</b><span>${esc((p.over && p.over.summary) || '')}</span></div>`,
      );
    }
    if (mine == null) return paint(el, `<div class="cxwait"><b>Getting your person…</b></div>`);
    const my = p.turn === me && !p.pend,
      mustAns = p.pend && p.pend.by === op && p.turn === me;
    if (!my) {
      U.guess = false;
      U.pick = null;
      U.sheet = false;
    }
    const mq = (p.asked || []).filter(x => x.by === me && x.a != null);
    let pb,
      ps,
      pc = '';
    if (mustAns) {
      pc = 'go';
      pb = `${nm(S, op)} asks you`;
      ps = qL(p.pend);
    } else if (p.pend) {
      pb = `Waiting for ${nm(S, op)} to answer`;
      ps = `You asked “${qL(p.pend)}”`;
    } else if (my) {
      pc = 'go';
      pb = U.guess ? (U.pick != null ? `Guess ${nmC(p.cast[U.pick])}?` : 'Tap who you think it is') : 'Your turn';
      ps = U.guess
        ? 'A wrong guess loses'
        : p.last && p.last.by === me
          ? `${nm(S, op)} said ${p.last.a ? 'Yes' : 'No'} · flip down faces that don’t fit`
          : 'Ask a question or guess';
    } else {
      pb = `${nm(S, op)}’s turn`;
      ps =
        p.last && p.last.by === me
          ? `${nm(S, op)} said ${p.last.a ? 'Yes' : 'No'} to “${qL(p.last)}” · flip down faces that don’t fit`
          : 'Flip faces while you wait';
    }
    const faces = p.cast
      .map(
        (ci, i) =>
          `<button class="gwf ${dn.has(i) ? 'dn' : ''} ${U.pick === i ? 'pick' : ''}" data-a="gw" data-v='${JSON.stringify({ a: U.guess ? 'pick' : 'flip', i })}'><img src="${img(ci)}" alt="" draggable="false"><span>${nmC(ci)}</span></button>`,
      )
      .join('');
    const log = mq.length
      ? `<div class="gwlog">${mq
          .slice()
          .reverse()
          .map(x => `<span>${qS(x)}<em class="${x.a ? '' : 'n'}">${x.a ? 'Yes' : 'No'}</em></span>`)
          .join('')}</div>`
      : '';
    let dock = '';
    if (my && U.guess)
      dock = `<div class="gwdock"><button class="btn ghost" data-a="gw" data-v='{"a":"guessx"}'>Back</button>${U.pick != null ? `<button class="btn pink" data-a="gw" data-v='{"a":"guess","i":${U.pick}}'>Guess ${nmC(p.cast[U.pick])}</button>` : '<button class="btn" disabled>Tap a face</button>'}</div>`;
    else if (my)
      dock = `<div class="gwdock"><button class="btn ghost" data-a="gw" data-v='{"a":"guessmode"}'>Guess</button><button class="btn pink" data-a="gw" data-v='{"a":"sheet"}'>Ask a question</button></div>`;
    let sh = '';
    if (mustAns)
      sh = `<div class="gwsh"><div class="gwin"><h3>${nm(S, op)} asks</h3><div class="gwask">${qL(p.pend)}</div><div class="gwcard"><img src="${img(p.cast[mine])}" alt=""><div><small>Your person</small><br><b>${nmC(p.cast[mine])}</b></div></div><div class="gwyn"><button class="btn yes" data-a="gw" data-v='{"a":"ans","v":1}'>Yes</button><button class="btn no" data-a="gw" data-v='{"a":"ans","v":0}'>No</button></div></div></div>`;
    else if (my && U.sheet) {
      const done = new Map(mq.filter(x => x.q >= 0).map(x => [x.q, x.a]));
      sh = `<div class="gwsh"><button class="gwdim" data-a="gw" data-v='{"a":"sheetx"}' aria-label="Close"></button><div class="gwin"><h3>Ask ${nm(S, op)}</h3><p>${nm(S, op)} answers yes or no on their phone.</p>${SHEET.map(
        ([lab, qs]) =>
          `<div class="gwsec"><i>${lab}</i><div class="gwqs">${qs
            .map(([q, t]) => {
              const d = done.has(q);
              return `<button data-a="gw" data-v='{"a":"ask","q":${q}}' ${d ? 'disabled' : ''}>${t}${d ? `<em class="${done.get(q) ? '' : 'n'}">${done.get(q) ? 'Yes' : 'No'}</em>` : ''}</button>`;
            })
            .join('')}</div></div>`,
      ).join(
        '',
      )}<div class="gwown"><input id="gwown" maxlength="60" autocomplete="off" placeholder="Or type your own question"><button class="btn gwaskb" data-a="gw" data-v='{"a":"askt"}'>Ask</button></div></div></div>`;
    }
    const inp = document.getElementById('gwown'),
      keep = inp ? inp.value : U.own,
      foc = inp && document.activeElement === inp;
    paint(
      el,
      `<div class="gwph"><div class="gwtop"><div class="gwme"><img src="${img(p.cast[mine])}" alt=""><div><small>Your person</small><b>${nmC(p.cast[mine])}</b></div></div><div class="gwopp">${nm(S, op)}<br>${p.up[op]} left</div></div><div class="gwpill ${pc}"><b>${pb}</b><small>${ps}</small></div>${log}<div class="gwfaces">${faces}</div>${dock}${sh}</div>`,
    );
    const i2 = document.getElementById('gwown');
    if (i2 && keep && !i2.value) {
      i2.value = keep;
      if (foc) i2.focus();
    }
  }
  function act(a, b) {
    if (a !== 'gw') return;
    let v = null;
    try {
      v = JSON.parse(b.dataset.v);
    } catch (error) {
      report(error);
    }
    if (!v) return;
    const S = L.state,
      el = document.querySelector('.gwph');
    const re = () => {
      const host = el && el.parentNode;
      if (host && S) {
        host.__hk = null;
        ph(host, S);
      }
    };
    if (v.a === 'sheet') {
      U.sheet = true;
      return re();
    }
    if (v.a === 'sheetx') {
      U.sheet = false;
      return re();
    }
    if (v.a === 'guessmode') {
      U.guess = true;
      U.pick = null;
      return re();
    }
    if (v.a === 'guessx') {
      U.guess = false;
      U.pick = null;
      return re();
    }
    if (v.a === 'pick') {
      U.pick = U.pick === v.i ? null : v.i;
      return re();
    }
    if (v.a === 'askt') {
      const i = document.getElementById('gwown'),
        t = ((i && i.value) || '').trim();
      if (t.length < 3) return;
      U.sheet = false;
      U.own = '';
      L.g('ask', { txt: t });
      L.buzz && L.buzz(15);
      return;
    }
    if (v.a === 'ask') {
      U.sheet = false;
      L.g('ask', { q: v.q });
      L.buzz && L.buzz(15);
      return;
    }
    if (v.a === 'guess') {
      U.guess = false;
      L.g('guess', { i: v.i });
      return;
    }
    if (v.a === 'flip') {
      b.classList.toggle('dn');
      L.g('flip', { i: v.i });
      L.buzz && L.buzz(8);
      return;
    }
    if (v.a === 'ans') {
      L.g('ans', { v: v.v });
      L.buzz && L.buzz(20);
      return;
    }
  }
  L.game('tvwho', { title: 'Guess Who?', hideHost: true, noBubble: true, noLeadBan: true, tv, ph, act });
})();
