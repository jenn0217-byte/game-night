window.islandCardStyle = `
    /* Lavi Island menus + buttons in the Lavi Games look. One font (Fredoka), Lavi Ink text, white cards on Blush, pink accents (follow the Colours setting), no purple/cream. Injected by the app into the island page. */
    .ihud,
    .ihud *,
    .ipanel,
    .ipanel *,
    .menu button {
      font-family: Fredoka, system-ui, sans-serif !important;
    }
    .ihud
      :is(.ipill b, .itoast b, .inew, .itag b, i, .iheart, .icard b, .ibigc b, .ihelp h3, .itour b, .ihelp .ia, .ihelp .ib),
    .ipanel :is(.ih h2, .ix, .ic .pr, .ic .own, .ibtn, .ibig button, .idet h3, .ish) {
      font-weight: 700 !important;
    }
    .ihud {
      color: #2a2d3a !important;
    }
    .ihud :is(.ipill, .itoast, .itour, .ivbub, .itag b) {
      background: #fff !important;
      color: #2a2d3a !important;
    }
    .ihud .ipill {
      box-shadow: 0 0.5vmin 1.4vmin rgba(42, 45, 58, 0.16) !important;
    }
    .ihud .ipill.ievt {
      border-color: #f2559a !important;
    }
    .ihud .itour {
      border-color: #f2559a !important;
    }
    .ihud .itour b {
      color: #e8478c !important;
    }
    .ihud .ihelp {
      background: #fff4f8 !important;
      color: #2a2d3a !important;
      box-shadow: 0 10px 30px rgba(42, 45, 58, 0.22) !important;
    }
    .ihud .ihelp h3,
    .ihud .icard b,
    .ihud .ibigc b {
      color: #2a2d3a !important;
    }
    .ihud .ihelp .ihg div {
      background: #fff !important;
      box-shadow: 0 2px 6px rgba(42, 45, 58, 0.06) !important;
    }
    .ihud .ibigc {
      background: #fff !important;
      border-color: #f2559a !important;
    }
    .ihud :is(.ibigc span, .icard span) {
      color: #2a2d3a !important;
    }
    .ihud .icard small {
      color: #e8478c !important;
    }
    .ipanel {
      background: #fff4f8 !important;
      color: #2a2d3a !important;
    }
    .ipanel .ih h2 {
      color: #2a2d3a !important;
    }
    .ipanel .ix {
      background: #fff !important;
      color: #2a2d3a !important;
      box-shadow: 0 2px 6px rgba(42, 45, 58, 0.12) !important;
    }
    .ipanel .itabs button {
      background: #fff !important;
      color: #2a2d3a !important;
    }
    .ipanel .itabs button.on {
      background: #2a2d3a !important;
      color: #fff !important;
    }
    .ipanel :is(.ic, .irow, .ibig button, .itr button, .idet) {
      color: #2a2d3a !important;
    }
    .ipanel .ic {
      box-shadow: 0 2px 8px rgba(42, 45, 58, 0.08) !important;
    }
    .ipanel .ic.sel {
      box-shadow: 0 0 0 4px #f2559a inset !important;
    }
    .ipanel :is(.ic img, .ic .iv) {
      background: #ffe9f1 !important;
    }
    .ipanel .ic .pr {
      color: #c2337a !important;
    }
    .ipanel .ish {
      color: #e8478c !important;
    }
    .ipanel .ifoot {
      background: #fff !important;
      border-top-color: #ffe3ee !important;
    }
    .ipanel .ibtn {
      background: #f2559a !important;
      box-shadow: 0 4px 0 #c2337a !important;
    }
    .ipanel .ibtn.p {
      background: #2a2d3a !important;
      box-shadow: 0 4px 0 #111318 !important;
    }
    .ipanel .ibtn.quiet {
      background: #fff !important;
      color: #b02a6b !important;
      box-shadow: inset 0 0 0 2px #f3c3da !important;
    }
    .ipanel .ibtn:disabled {
      background: #f3d3e1 !important;
      box-shadow: none !important;
    }
    .ipanel .ibig button {
      box-shadow: 0 2px 8px rgba(42, 45, 58, 0.08) !important;
    }
    .ipanel .itr button {
      box-shadow: 0 2px 8px rgba(42, 45, 58, 0.08) !important;
    }
    .ipanel .itr .idots b {
      background: #ffe3ee !important;
    }
    .ipanel .itr .idots b.on {
      background: #f2559a !important;
    }
    .ipanel .itr button small {
      color: #6b6e7e !important;
    }
    .menu button {
      background: #fff !important;
      color: #2a2d3a !important;
      box-shadow: 0 3px 10px rgba(42, 45, 58, 0.16) !important;
    }
    .ihud :is(.ipill.itut, .ipill.ievt, .itoast) {
      border-color: #f2559a !important;
    }
    /* #8: Lavi Island help shows one tip at a time */
    .ihud .ihelp.one-tip {
      width: min(80%, 520px) !important;
      padding: 22px 26px 16px !important;
      text-align: center;
    }
    .ihud .ihelp.one-tip .ihg {
      display: block !important;
      min-height: 7.2em;
    }
    .ihud .ihelp.one-tip .ihg > div {
      display: none !important;
      flex-direction: column !important;
      gap: 12px !important;
      background: none !important;
      box-shadow: none !important;
      font-size: clamp(17px, 3.2cqh, 26px) !important;
      padding: 4px 6px !important;
      align-items: center !important;
      text-align: center !important;
    }
    .ihud .ihelp.one-tip .ihg > div.on {
      display: flex !important;
      animation: tip-in 0.3s ease-out;
    }
    .ihud .ihelp.one-tip .ihg > div > b:first-child {
      font-size: 2.4em !important;
      width: auto !important;
      height: auto !important;
      min-width: 0 !important;
    }
    .ihud .ihelp.one-tip .ihg > div > b.ia,
    .ihud .ihelp.one-tip .ihg > div > b.ib {
      width: 1.9em !important;
      height: 1.9em !important;
      font-size: 1.5em !important;
    }
    .ihud .ihelp .tip-dots {
      display: flex;
      justify-content: center;
      gap: 8px;
      margin: 12px 0 4px;
    }
    .ihud .ihelp .tip-dots i {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #ffd0e3;
      margin: 0 !important;
      display: block;
    }
    .ihud .ihelp .tip-dots i.on {
      background: #f2559a;
      width: 22px;
      border-radius: 5px;
    }
    @keyframes tip-in {
      from {
        opacity: 0;
        transform: translateX(18px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    /* stick knob in Lavi Ink, A pink, B soft green kept */
    .joy b {
      background: #2a2d3a !important;
      box-shadow: 0 5px 0 #111318 !important;
    }
    #ba {
      background: #f2559a !important;
    }
    /* #6: the Lavi Island tip is a small bubble at the bottom, the island stays in view */
    .ihud .ihelp.one-tip {
      top: auto !important;
      bottom: 12px !important;
      transform: translateX(-50%) !important;
      width: min(54%, 540px) !important;
      padding: 10px 18px 8px !important;
      border-radius: 22px !important;
      box-shadow:
        0 6px 18px rgba(42, 45, 58, 0.18),
        0 0 0 4px #fff !important;
      animation: tip-up 0.35s ease-out;
    }
    .ihud .ihelp.one-tip h3 {
      display: none !important;
    }
    .ihud .ihelp.one-tip .ihg {
      min-height: 0 !important;
    }
    .ihud .ihelp.one-tip .ihg > div {
      flex-direction: row !important;
      justify-content: center !important;
      gap: 12px !important;
      font-size: clamp(14px, 2.7cqh, 21px) !important;
      text-align: left !important;
    }
    .ihud .ihelp.one-tip .ihg > div > b:first-child {
      font-size: 1.6em !important;
    }
    .ihud .ihelp.one-tip .ihg > div > b.ia,
    .ihud .ihelp.one-tip .ihg > div > b.ib {
      width: 1.6em !important;
      height: 1.6em !important;
      font-size: 1.1em !important;
    }
    .ihud .ihelp.one-tip .tip-dots {
      margin: 6px 0 2px !important;
    }
    .ihud .ihelp.one-tip p {
      margin: 4px 0 0 !important;
      font-size: clamp(12px, 2.1cqh, 16px) !important;
      opacity: 0.8;
    }
    @keyframes tip-up {
      from {
        opacity: 0;
        transform: translate(-50%, 24px);
      }
      to {
        opacity: 1;
        transform: translateX(-50%);
      }
    }
    /* island: one Menu button, the 7 buttons open as a panel under it */
    .island-menu-button {
      position: absolute;
      right: 12px;
      top: calc(12px + 6.5cqh);
      z-index: 21;
      border: 0;
      border-radius: 20px;
      background: #f2559a;
      color: #fff;
      font:
        600 14px Fredoka,
        sans-serif;
      padding: 8px 14px 8px 12px;
      display: flex;
      align-items: center;
      gap: 3px;
      flex-wrap: wrap;
      width: auto;
      box-shadow:
        0 4px 0 #c2337a,
        0 6px 14px rgba(42, 45, 58, 0.2);
      cursor: pointer;
    }
    .island-menu-button i {
      display: block;
      width: 18px;
      height: 3px;
      border-radius: 2px;
      background: #fff;
      flex-basis: 100%;
      max-width: 18px;
    }
    .island-menu-button {
      display: grid;
      grid-template-columns: 18px auto;
      grid-template-rows: 3px 3px 3px;
      row-gap: 4px;
      column-gap: 8px;
      align-items: center;
    }
    .island-menu-button i {
      grid-column: 1;
    }
    .island-menu-button span {
      grid-column: 2;
      grid-row: 1/4;
      font-size: 15px;
      line-height: 1;
    }
    .island-menu-button:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #c2337a;
    }
    html .menu {
      display: none !important;
    }
    html.island-menu-open .menu {
      display: grid !important;
      grid-template-columns: repeat(4, 64px);
      gap: 8px;
      position: absolute;
      left: auto !important;
      right: 12px !important;
      transform: none !important;
      top: calc(58px + 6.5cqh) !important;
      z-index: 21;
      background: #fff;
      border-radius: 22px;
      padding: 10px;
      box-shadow: 0 10px 28px rgba(42, 45, 58, 0.22);
      animation: island-menu-open 0.2s ease-out;
    }
    html.island-menu-open .menu button {
      min-width: 0 !important;
      width: 64px;
      padding: 6px 2px !important;
      box-shadow: none !important;
      background: #fff1f7 !important;
      border-radius: 16px !important;
    }
    @keyframes island-menu-open {
      from {
        opacity: 0;
        transform: translateY(-8px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    /* island: lighter, smaller controls; the tip bubble sits at the left side, off the middle of the island */
    html .joy {
      width: min(118px, 32cqh) !important;
      height: min(118px, 32cqh) !important;
      background: rgba(255, 255, 255, 0.26) !important;
      box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.75) !important;
      backdrop-filter: none !important;
    }
    html .joy b {
      background: #fff !important;
      box-shadow:
        0 0 0 4px #f2559a,
        0 4px 8px rgba(42, 45, 58, 0.18) !important;
      border: 0 !important;
    }
    html .turn {
      bottom: calc(30px + min(118px, 32cqh)) !important;
    }
    html .turn button {
      width: 36px !important;
      height: 36px !important;
      font-size: 18px !important;
      background: rgba(255, 255, 255, 0.82) !important;
      box-shadow: 0 2px 6px rgba(42, 45, 58, 0.15) !important;
    }
    html .btns {
      transform: scale(0.74) !important;
      transform-origin: bottom right !important;
    }
    html .btns button {
      box-shadow: 0 4px 10px rgba(42, 45, 58, 0.2) !important;
    }
    html .ihud .ihelp.one-tip {
      left: calc(12px + env(safe-area-inset-left)) !important;
      right: auto !important;
      top: calc(62px + 2cqh) !important;
      bottom: auto !important;
      transform: none !important;
      width: min(36%, 360px) !important;
      animation: tip-side 0.35s ease-out !important;
    }
    html .ihud .ihelp.one-tip .ihg > div {
      justify-content: flex-start !important;
    }
    @keyframes tip-side {
      from {
        opacity: 0;
        transform: translateX(-24px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    /* island: a smaller tip that fades away */
    html .ihud .ihelp.one-tip {
      width: min(30%, 300px) !important;
      padding: 8px 12px 6px !important;
      transition:
        opacity 0.6s ease,
        transform 0.6s ease;
    }
    html .ihud .ihelp.one-tip .ihg > div {
      font-size: clamp(12px, 2.3cqh, 16px) !important;
    }
    html .ihud .ihelp.one-tip p {
      font-size: clamp(10px, 1.8cqh, 13px) !important;
    }
    html .ihud .ihelp.one-tip.tip-gone {
      opacity: 0 !important;
      transform: translateX(-20px) !important;
      pointer-events: none !important;
    }
    /* island: clock clearly apart from the close button; B button in the pink family (A filled pink, B white with pink) */
    .ihud .itime {
      left: calc(2.4vmin + 66px) !important;
    }
    .ihud .ipill.itut.mini {
      left: calc(2.4vmin + 66px) !important;
      top: max(44px, 7.8vmin) !important;
    }
    .ihud .ipill.ievt.calm {
      left: calc(2.4vmin + 66px) !important;
      top: max(44px, 7.8vmin) !important;
    }
    .ihud .ipill.ievt.calm.low {
      top: max(74px, 14.6vmin) !important;
    }
    #bb {
      background: #fff !important;
      color: #c2337a !important;
      border: 3px solid #f2559a !important;
      box-shadow: 0 4px 10px rgba(120, 40, 90, 0.25) !important;
    }
    #bb * {
      color: #c2337a !important;
    }
    b.ia {
      background: #f2559a !important;
      color: #fff !important;
    }
  `;
