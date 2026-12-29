/* Made by tools/one-phone-screens.js from public/ui/big-moment.js. Do not edit here. */
/*
 * One big sign for the moments that matter in the quieter games: a solved phrase, a right guess, Gin.
 *
 * L.moment({ key, seat, word, note, tone, x, y, ms })
 *   key   the moment's own id: the same id never shows twice
 *   seat  whose face stands on the sign (leave it out for nobody)
 *   tone  'good' (pink, with confetti), 'bad' (dark) or 'plain' (white)
 *   x, y  the middle of the sign, in percent of the screen (on one phone: of the picture)
 *   spot  a part of the page (selector or element) the sign lies on and fits in, so the rest stays in view
 */
(function () {
  let sign = null,
    timer = 0,
    lastKey = '';
  const clear = () => {
    clearTimeout(timer);
    if (sign) sign.remove();
    sign = null;
  };
  // on one phone the big screen's picture is only part of the page
  const picture = () => {
    const box = L.onePhone && document.getElementById('tvwrap'),
      r = box && getComputedStyle(box).visibility !== 'hidden' && box.getBoundingClientRect();
    return r && r.width > 50 && r.height > 50 ? r : { left: 0, top: 0, width: innerWidth, height: innerHeight };
  };
  L.moment = function ({ key, seat, word, note, tone = 'good', x = 50, y = 50, spot = null, ms = 2200 }) {
    if (key && key === lastKey) return;
    lastKey = key || '';
    addStyles(
      `
    #big-moment {
      position: fixed;
      left: var(--x);
      top: var(--y);
      z-index: 33;
      pointer-events: none;
      display: flex;
      align-items: center;
      gap: 0.32em;
      max-width: 92vw;
      box-sizing: border-box;
      padding: 0.2em 0.55em 0.24em 0.3em;
      border-radius: 0.62em;
      border: 0.07em solid #fff;
      font:
        600 var(--fs)/1 "Lavi Display",
        Fredoka,
        ui-rounded,
        sans-serif;
      color: #fff;
      background: linear-gradient(#f2559a, #c2337a);
      box-shadow:
        0 0.1em 0 rgba(42, 45, 58, 0.28),
        0 0.3em 0.7em rgba(42, 45, 58, 0.35);
      transform: translate(-50%, -50%) rotate(-2deg);
    }
    html.tv3d #big-moment {
      z-index: 46;
    }
    #big-moment.bad {
      background: linear-gradient(#3d4152, #2a2d3a);
    }
    #big-moment.plain {
      background: #fff;
      color: #2a2d3a;
      border-color: #f2559a;
    }
    #big-moment.noface {
      padding-left: 0.55em;
    }
    #big-moment .face {
      flex: none;
      width: 1.5em;
      height: 1.5em;
      border-radius: 50%;
      background: #fff;
      overflow: hidden;
      box-shadow: 0 0 0 0.06em #fff;
    }
    #big-moment .face .av {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      border: 0 !important;
      margin: 0 !important;
    }
    #big-moment b {
      display: block;
      font-weight: 600;
      white-space: nowrap;
    }
    #big-moment small {
      display: block;
      margin-top: 0.24em;
      font-size: 0.44em;
      line-height: 1.15;
      font-weight: 600;
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: no-preference) {
      #big-moment {
        animation: moment-in 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
      }
      #big-moment.leaving {
        animation: moment-out 0.28s ease-in both;
      }
    }
    @keyframes moment-in {
      from {
        opacity: 0;
        transform: translate(-50%, -50%) rotate(5deg) scale(0.3);
      }
    }
    @keyframes moment-out {
      to {
        opacity: 0;
        transform: translate(-50%, -60%) rotate(-2deg) scale(0.8);
      }
    }
  `,
      'look-big-moment',
    );
    clear();
    sign = document.createElement('div');
    sign.id = 'big-moment';
    sign.className = tone + (seat ? '' : ' noface');
    sign.setAttribute('role', 'status');
    sign.innerHTML = `${seat ? `<div class="face">${L.av(seat)}</div>` : ''}<div><b></b>${note ? '<small></small>' : ''}</div>`;
    sign.querySelector('b').textContent = word;
    if (note) sign.querySelector('small').textContent = note;
    const area = picture(),
      place = typeof spot === 'string' ? document.querySelector(spot) : spot,
      box = place && place.isConnected && place.getBoundingClientRect(),
      held = box && box.width > 60 ? box : null,
      middle = held ? held.left + held.width / 2 : area.left + (area.width * x) / 100,
      height = held ? held.top + held.height / 2 : area.top + (area.height * y) / 100,
      size = Math.max(20, Math.min(area.height * 0.084, area.width * 0.1));
    sign.style.setProperty('--x', middle + 'px');
    sign.style.setProperty('--y', height + 'px');
    sign.style.setProperty('--fs', size + 'px');
    document.body.appendChild(sign);
    // a long name shrinks the sign, and it never hangs over the edge of the screen
    const room = held ? held.width * 1.04 : innerWidth * 0.92 - 8;
    const wide = Math.max(sign.scrollWidth, sign.offsetWidth);
    if (wide > room) sign.style.setProperty('--fs', (size * room) / wide + 'px');
    const half = sign.offsetWidth / 2 + 14;
    sign.style.setProperty('--x', Math.min(Math.max(middle, half), innerWidth - half) + 'px');
    if (tone === 'good' && window.ImpactFx && ImpactFx.burst) {
      // from behind both top corners, so nothing flies over the words
      const tall = sign.offsetHeight,
        side = sign.offsetWidth / 2 + tall * 0.5,
        centre = parseFloat(sign.style.getPropertyValue('--x'));
      ImpactFx.burst(centre - side, height - tall * 0.45, 1);
      ImpactFx.burst(centre + side, height - tall * 0.45, 1);
    }
    timer = setTimeout(() => {
      if (sign) sign.className += ' leaving';
      timer = setTimeout(clear, 280);
    }, ms);
  };
  // the game ended or the menu came back: nothing may stay behind
  setInterval(() => {
    const S = L.state;
    if (sign && (!S || !S.pub || S.screen !== 'game')) clear();
  }, 400);
})();
