/* Simon Says on a show stage: both characters dance the pattern, four spotlights and the bulbs light with the pads. */
(() => {
  const simon = G.simon;
  if (!simon) return;
  const NAMES = ['green', 'red', 'yellow', 'blue'];
  const style = document.createElement('style');
  style.textContent = `
    #view .tsc.smsc.wks {
      background: linear-gradient(#2a1460, #4a1f86 38%, #6a2789 56%, #2b1257 74%, #1b0b3e) !important;
      position: relative;
      overflow: hidden;
      padding-left: 0 !important;
      padding-right: 0 !important;
    }
    .wks > * {
      position: relative;
      z-index: 2;
    }
    /* the curtain hangs behind the names */
    .wks > .wkst {
      z-index: 0;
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
      /* a velvet curtain: light from the stage at its foot, dark at the sides, soft folds */
      background:
        radial-gradient(70% 46% at 50% 100%, rgba(255, 150, 214, 0.5), transparent),
        linear-gradient(90deg, rgba(20, 6, 52, 0.62), transparent 26% 74%, rgba(20, 6, 52, 0.62)),
        repeating-linear-gradient(
          90deg,
          rgba(24, 6, 60, 0.5) 0,
          rgba(255, 170, 235, 0.13) 13px,
          rgba(255, 170, 235, 0.05) 21px,
          rgba(24, 6, 60, 0.5) 34px
        );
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
      background:
        radial-gradient(26% 60% at 32% 34%, rgba(255, 255, 255, 0.85), transparent),
        radial-gradient(26% 60% at 68% 34%, rgba(255, 255, 255, 0.85), transparent),
        linear-gradient(#ffd9ec, #e07fb8);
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
      bottom: calc(var(--wb, 300px) * 0.33 + 8px);
      padding: 0 !important;
      margin: 0 !important;
      display: flex;
      justify-content: center;
    }
    .wks .tfoot [data-act="simon-watch"] {
      width: calc(var(--wb, 300px) * 0.34) !important;
      height: calc(var(--wb, 300px) * 0.34);
      flex: none !important;
      padding: 0 !important;
      min-height: 0;
      border-radius: 50% !important;
      font-size: max(16px, calc(var(--wb, 300px) * 0.066)) !important;
      line-height: 1.15;
      white-space: normal;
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
      font-size: max(11px, calc(var(--wb, 300px) * 0.036)) !important;
    }
    .wks .smhub::before {
      font-size: max(11px, calc(var(--wb, 300px) * 0.034)) !important;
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
  document.head.appendChild(style);

  addStep(simon, 'view', (next, game) => {
    let h = next(game);
    try {
      const opponent = other(me),
        dn = game.status === 'done',
        mood = p => (dn ? (game.winner === p ? 'cheer' : 'pout') : 'happy'),
        s = ui.g.sm && ui.g.sm.id === game.id && ui.g.sm.n === game.seq.length ? ui.g.sm : null,
        act = dn ? game.winner : s && s.ph === 'watch' ? opponent : game.turn,
        f = p =>
          `<div class="wksmd${dn && game.winner === p ? ' win' : ''}${act !== p ? ' off' : ''}" data-p="${p}"><div class="in">${CH.full(p, mood(p))}</div></div>`;
      h = h
        .replace('class="tsc smsc"', 'class="tsc smsc wks"')
        .replace(
          '<div class="smw">',
          `<div class="wkst" aria-hidden="true"><div class="bk">${SIMON_COLORS.map(c => `<u style="--c:${c}"></u>`).join('')}</div><div class="fl"></div><div class="bl">${'<i></i>'.repeat(13)}</div>${f(me)}${f(opponent)}</div><div class="smw">`,
        );
      if (dn && game.slip) {
        let i = -1;
        h = h
          .replace(/(<small class="tnote">[^<]*)(<\/small>)/, `$1. It was ${NAMES[game.seq[game.slip.at]]}$2`)
          .replace(/<div class="smdots"[\s\S]*?<\/div>/, m =>
            m.replace(/<i class="/g, q => (++i === game.slip.at ? q + 'ans ' : q)),
          );
      }
    } catch (error) {
      report(error);
    }
    return h;
  });

  addStep(simon, 'after', (next, game) => {
    next(game);
    const element = document.querySelector('#view .smsc.wks');
    if (!element) return;
    const b = element.querySelector('.smb'),
      s = element.querySelector('.wkst'),
      w = element.querySelector('.smw');
    if (!b || !s) return;
    const used = [...element.children]
        .filter(child => child !== s && child !== w && !child.querySelector('[data-act=simon-watch]'))
        .reduce((n, e) => n + e.offsetHeight, 0),
      style = getComputedStyle(element),
      room = element.clientHeight - used - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 44,
      width = element.clientWidth;
    // the wheel keeps its size while the button under it comes and goes
    const full =
      element.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom) -
      44 -
      (element.querySelector('.thud') || element).offsetHeight -
      92;
    const k = heldSideways()
      ? element.clientHeight - 24
      : Math.floor(
          Math.max(170, Math.min(width - 24, innerWidth > 600 ? 600 : 400, full * (full < 360 ? 0.8 : 0.6), room - 56)),
        );
    b.style.width = b.style.height = k + 'px';
    element.style.setProperty('--wb', k + 'px');
    s.style.visibility = room - k < 60 ? 'hidden' : '';
  });

  simon.flash = function (k, ms) {
    simon.glowPad(k, ms);
    const element = document.querySelector('#view .smsc.wks');
    if (!element) return;
    element.dataset.l = k;
    const box = element.querySelector('.wksmd:not(.off)');
    if (box) {
      box.classList.remove('d0', 'd1', 'd2', 'd3');
      box.classList.add('d' + k);
    }
    clearTimeout(element._wl);
    element._wl = setTimeout(
      () => {
        delete element.dataset.l;
        if (box) box.classList.remove('d' + k);
      },
      Math.max(180, ms || 280),
    );
  };
})();
/* js */
