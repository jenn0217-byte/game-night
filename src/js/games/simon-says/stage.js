/* Simon Says on a show stage: both characters dance the pattern, four spotlights and the bulbs light with the pads. */
(() => {
  const M = G.simon;
  if (!M) return;
  const NAMES = ['green', 'red', 'yellow', 'blue'];
  const st = document.createElement('style');
  st.textContent = `
    #view .tsc.smsc.wks {
      background: linear-gradient(#2a1460, #4a1f86 38%, #7a2c93 62%, #2b1257 62.2%, #1b0b3e) !important;
      position: relative;
      overflow: hidden;
      padding-left: 0 !important;
      padding-right: 0 !important;
    }
    .wks > * {
      position: relative;
      z-index: 2;
    }
    .wks .thud {
      padding-left: 12px;
      padding-right: 12px;
    }
    .wks .smdots {
      padding: 0 14px;
    }
    .wkst {
      flex: 1 1 0;
      min-height: 0;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 14%;
      padding: 6px 4% 0;
    }
    .wkst .bk {
      position: absolute;
      inset: -140px -24px 0;
      overflow: hidden;
      pointer-events: none;
      -webkit-mask: linear-gradient(transparent, #000 150px);
      mask: linear-gradient(transparent, #000 150px);
    }
    .wkst .bk u {
      position: absolute;
      top: -8%;
      width: 30%;
      height: 118%;
      clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%);
      background: linear-gradient(var(--c), transparent 96%);
      opacity: 0.2;
      transition: opacity 0.25s;
    }
    .wkst .bk u:nth-child(1) {
      left: -2%;
      transform: rotate(-9deg);
    }
    .wkst .bk u:nth-child(2) {
      left: 23%;
      transform: rotate(-2deg);
    }
    .wkst .bk u:nth-child(3) {
      left: 47%;
      transform: rotate(2deg);
    }
    .wkst .bk u:nth-child(4) {
      right: -2%;
      transform: rotate(9deg);
    }
    .wks[data-l="0"] .bk u:nth-child(1),
    .wks[data-l="1"] .bk u:nth-child(2),
    .wks[data-l="2"] .bk u:nth-child(3),
    .wks[data-l="3"] .bk u:nth-child(4) {
      opacity: 0.95;
      transition: none;
    }
    .wkst .fl {
      position: absolute;
      left: -10%;
      right: -10%;
      bottom: -16px;
      height: 34px;
      border-radius: 50%;
      background: linear-gradient(#ffd9ec, #e58cc0);
      box-shadow:
        0 9px 0 #8e2f78,
        0 22px 34px rgba(0, 0, 0, 0.45);
    }
    .wkst .bl {
      position: absolute;
      left: 3%;
      right: 3%;
      bottom: -23px;
      display: flex;
      justify-content: space-between;
      pointer-events: none;
    }
    .wkst .bl i {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ffe9f4;
      box-shadow: 0 0 7px 2px rgba(255, 190, 225, 0.8);
    }
    .wks.gl .wkst .bl i {
      background: #fff;
      box-shadow: 0 0 12px 5px var(--glow);
    }
    .wksmd {
      position: relative;
      height: calc(100% - 4px);
      aspect-ratio: 0.5;
      max-width: 36%;
      max-height: 330px;
      margin-bottom: 4px;
      transform-origin: 50% 100%;
      transition:
        transform 0.16s cubic-bezier(0.3, 1.5, 0.5, 1),
        filter 0.25s;
    }
    .wksmd .in {
      position: absolute;
      height: 172%;
      aspect-ratio: 200/348;
      left: 50%;
      bottom: -37.5%;
      transform: translateX(-50%);
      display: grid;
      place-items: end center;
      pointer-events: none;
    }
    .wksmd .in :is(img, svg, canvas) {
      width: 100% !important;
      height: 100% !important;
      object-fit: contain;
      object-position: 50% 100%;
      max-width: none !important;
    }
    .wksmd::before {
      content: "";
      position: absolute;
      left: 12%;
      right: 12%;
      bottom: -3px;
      height: 8%;
      border-radius: 50%;
      background: rgba(70, 10, 60, 0.35);
    }
    .wksmd.off {
      filter: brightness(0.66) saturate(0.85);
      transform: scale(0.86);
    }
    .wksmd.d0 {
      transform: translate(-9%, -8%) rotate(-11deg);
    }
    .wksmd.d1 {
      transform: translate(9%, -8%) rotate(11deg);
    }
    .wksmd.d2 {
      transform: translateX(-7%) scale(1.1, 0.86) rotate(-5deg);
    }
    .wksmd.d3 {
      transform: translateX(7%) scale(1.1, 0.86) rotate(5deg);
    }
    .wksmd.win {
      animation: wksmj 0.42s ease-in-out infinite alternate;
    }
    @keyframes wksmj {
      to {
        transform: translateY(-9%);
      }
    }
    .wks .smw {
      flex: 0 0 auto !important;
      padding: 34px 0 6px !important;
    }
    #view .wks .smb {
      box-shadow:
        0 16px 30px rgba(0, 0, 0, 0.45),
        0 0 60px color-mix(in srgb, var(--glow, transparent) var(--gk, 0%), transparent) !important;
    }
    .wks .smdots i.ans {
      outline: 3px solid #fff;
      outline-offset: 2px;
      opacity: 1 !important;
    }
    .wks .tfoot {
      padding: 0 14px;
    }
    .wks .tfoot:has([data-act="simon-watch"]) {
      position: absolute !important;
      z-index: 5;
      left: 0;
      right: 0;
      bottom: calc(var(--wb, 300px) / 2 - 20px);
      padding: 0 !important;
      margin: 0 !important;
      display: flex;
      justify-content: center;
    }
    .wks .tfoot [data-act="simon-watch"] {
      width: auto !important;
      flex: none !important;
      padding: 0 26px !important;
      min-height: 56px;
      font-size: 1.1rem;
      box-shadow:
        0 0 0 5px #fff,
        0 10px 24px rgba(0, 0, 0, 0.5) !important;
      animation: wkpl 1.1s ease-in-out infinite alternate;
    }
    @keyframes wkpl {
      to {
        transform: scale(1.05);
      }
    }
    .wks .smhub b {
      font-size: calc(var(--wb, 300px) * 0.1) !important;
    }
    .wks .smhub small {
      font-size: calc(var(--wb, 300px) * 0.036) !important;
    }
    .wks .smhub::before {
      font-size: calc(var(--wb, 300px) * 0.034) !important;
    }
    @media (min-width: 600px) {
      #view .wks .wkst {
        width: 100% !important;
        max-width: none !important;
        align-self: stretch !important;
        margin: 0 !important;
        gap: 7%;
      }
      #view .tsc.smsc.wks {
        overflow: visible;
      }
      .wkst .bk,
      .wkst .fl,
      .wkst .bl {
        left: calc(50% - 50vw);
        right: calc(50% - 50vw);
      }
      .wkst .fl {
        border-radius: 46%/50%;
        height: 44px;
      }
      .wkst .bl {
        padding: 0 16px;
      }
      .wkst .bl i {
        width: 12px;
        height: 12px;
      }
      .wks .smb,
      .wks .smw {
        max-width: none !important;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .wksmd {
        transition: none !important;
        animation: none !important;
      }
    }
  `;
  document.head.appendChild(st);
  const v0 = M.view;
  M.view = function (g) {
    let h = v0.call(this, g);
    try {
      const o = other(me),
        dn = g.status === 'done',
        mood = p => (dn ? (g.winner === p ? 'cheer' : 'pout') : 'happy'),
        s = ui.g.sm && ui.g.sm.id === g.id && ui.g.sm.n === g.seq.length ? ui.g.sm : null,
        act = dn ? g.winner : s && s.ph === 'watch' ? o : g.turn,
        f = p =>
          `<div class="wksmd${dn && g.winner === p ? ' win' : ''}${act !== p ? ' off' : ''}" data-p="${p}"><div class="in">${CH.full(p, mood(p))}</div></div>`;
      h = h
        .replace('class="tsc smsc"', 'class="tsc smsc wks"')
        .replace(
          '<div class="smw">',
          `<div class="wkst" aria-hidden="true"><div class="bk">${SM_C.map(c => `<u style="--c:${c}"></u>`).join('')}</div><div class="fl"></div><div class="bl">${'<i></i>'.repeat(13)}</div>${f(me)}${f(o)}</div><div class="smw">`,
        );
      if (dn && g.slip) {
        let i = -1;
        h = h
          .replace(/(<small class="tnote">[^<]*)(<\/small>)/, `$1. It was ${NAMES[g.seq[g.slip.at]]}$2`)
          .replace(/<div class="smdots"[\s\S]*?<\/div>/, m =>
            m.replace(/<i class="/g, q => (++i === g.slip.at ? q + 'ans ' : q)),
          );
      }
    } catch (e) {
      console.warn('wk74', e);
    }
    return h;
  };
  const a0 = M.after;
  M.after = function (g) {
    a0.call(this, g);
    const sc = document.querySelector('#view .smsc.wks');
    if (!sc) return;
    const b = sc.querySelector('.smb'),
      s = sc.querySelector('.wkst'),
      w = sc.querySelector('.smw');
    if (!b || !s) return;
    const used = [...sc.children]
        .filter(e => e !== s && e !== w && !e.querySelector('[data-act=simon-watch]'))
        .reduce((n, e) => n + e.offsetHeight, 0),
      cs = getComputedStyle(sc),
      room = sc.clientHeight - used - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 44,
      W = sc.clientWidth;
    // the wheel keeps its size while the button under it comes and goes
    const full =
      sc.clientHeight -
      parseFloat(cs.paddingTop) -
      parseFloat(cs.paddingBottom) -
      44 -
      (sc.querySelector('.thud') || sc).offsetHeight -
      92;
    const k = heldSideways()
      ? sc.clientHeight - 24
      : Math.floor(
          Math.max(170, Math.min(W - 24, innerWidth > 600 ? 600 : 400, full * (full < 360 ? 0.8 : 0.6), room - 56)),
        );
    b.style.width = b.style.height = k + 'px';
    sc.style.setProperty('--wb', k + 'px');
    s.style.visibility = room - k < 60 ? 'hidden' : '';
  };

  M.flash = function (k, ms) {
    M.glowPad(k, ms);
    const s = document.querySelector('#view .smsc.wks');
    if (!s) return;
    s.dataset.l = k;
    const d = s.querySelector('.wksmd:not(.off)');
    if (d) {
      d.classList.remove('d0', 'd1', 'd2', 'd3');
      d.classList.add('d' + k);
    }
    clearTimeout(s._wl);
    s._wl = setTimeout(
      () => {
        delete s.dataset.l;
        if (d) d.classList.remove('d' + k);
      },
      Math.max(180, ms || 280),
    );
  };
})();
/* js */
