/* Made by tools/one-phone-screens.js from public/theme.js. Do not edit here. */
/* One Colours setting: Pink, Green, Blue, Red or Gray. Turns every pink of the Lavi Games look (the look/ sheets) into the
   chosen family. Never touches game art, player colours or characters. The phones follow the big screen, where the host
   picks it in the settings; the phone app keeps its own. */
(function () {
  if (window.LaviColors) return;
  const H = document.documentElement;
  const TH = {
    pink: null,
    green: { h: 146, s: 0.8, l: 0.7 },
    blue: { h: 213, s: 0.92, l: 0.86 },
    red: { h: 357, s: 1.08, l: 0.92 },
    grey: { h: 228, s: 0.1, l: 0.78 },
  };
  const NAMES = [
    ['pink', 'Pink', '#F2559A'],
    ['green', 'Green', null],
    ['blue', 'Blue', null],
    ['red', 'Red', null],
    ['grey', 'Gray', null],
  ];
  const BASE = 335;
  const DEEP = { green: '#17774A', blue: '#1D4FB0', red: '#B3202A', grey: '#3B3E4C' }; // headings
  const T = (window.LaviColors = { cur: 'pink', list: NAMES.map(n => n[0]) });
  /* colour maths */
  function rgb2hsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const mx = Math.max(r, g, b),
      mn = Math.min(r, g, b);
    let h = 0,
      s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function hsl2rgb(h, s, l) {
    h = (((h % 360) + 360) % 360) / 360;
    if (!s) {
      const v = Math.round(l * 255);
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s,
      p = 2 * l - q;
    const f = t => {
      t = (t + 1) % 1;
      return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
    };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255));
  }
  function shift(r, g, b, t) {
    const [h, s, l] = rgb2hsl(r, g, b);
    if (!((h >= 280 || h <= 22) && s >= 0.12)) return null; // only the pinks / roses / berries / plums
    let dh = h - BASE;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    return hsl2rgb(t.h + dh * (t.s < 0.3 ? 0 : 0.6), Math.min(1, s * t.s), l < 0.8 ? l * t.l : 1 - (1 - l) * 1.7); // light grounds/tints a bit deeper
  }
  T.color = function (str, name) {
    /* '#F2559A' -> theme colour string (or the same) */
    const t = TH[name || T.cur];
    if (!t) return str;
    return String(str).replace(/#([0-9a-f]{3,8})\b|rgba?\(([^)]*)\)/gi, (m0, hx, fn) => {
      let r,
        g,
        b,
        a = null;
      if (hx) {
        if (hx.length === 3 || hx.length === 4) {
          r = parseInt(hx[0] + hx[0], 16);
          g = parseInt(hx[1] + hx[1], 16);
          b = parseInt(hx[2] + hx[2], 16);
        } else if (hx.length === 6 || hx.length === 8) {
          r = parseInt(hx.slice(0, 2), 16);
          g = parseInt(hx.slice(2, 4), 16);
          b = parseInt(hx.slice(4, 6), 16);
          if (hx.length === 8) a = parseInt(hx.slice(6, 8), 16) / 255;
        } else return m0;
      } else {
        const v = fn
          .split(/[ ,/]+/)
          .filter(Boolean)
          .map(parseFloat);
        if (v.length < 3 || v.slice(0, 3).some(isNaN)) return m0;
        [r, g, b] = v;
        if (v.length > 3) a = v[3];
      }
      const n = shift(r, g, b, t);
      if (!n) return m0;
      return a == null ? `rgb(${n[0]},${n[1]},${n[2]})` : `rgba(${n[0]},${n[1]},${n[2]},${a})`;
    });
  };
  /* which style sheets are the Lavi Games look */
  const mine = sh => {
    const o = sh.ownerNode;
    if (!o || o.id === 'lthemecss') return false;
    if (o.href && /\/look\/(?!winning-moment|moving-lavi|scoreboard|leave-button|player-page)/.test(o.href))
      return true;
    if (/^look-/.test(o.id || '')) return true;
    if (o.href && /\/(polish|play)\.css/.test(o.href)) return SOME;
    if (o.href && /\/games\.css/.test(o.href)) return /\.sled|\.xsnow/; // the buttons of the Sled Race and Snowman Stack phones
    if (o.href && /\/rx\.css/.test(o.href)) return /\.rx/;
    if (o.tagName === 'STYLE' && /jf-puz/.test(o.textContent || '')) return /\.pztv \.(pzmsg|pzsub|wsw|xwc)/;
    return false;
  };
  const SOME = /\.btn\.pink|\.chtile\.on|\.chsw\.on|\.chsl\b/; // Lavi pink controls in the shared phone sheets, never game colours
  function walk(rules, out, only) {
    for (const r of rules) {
      if (r.cssRules && r.conditionText !== undefined) {
        const sub = [];
        walk(r.cssRules, sub, only);
        if (sub.length) out.push('@media ' + r.conditionText + '{' + sub.join('') + '}');
        continue;
      }
      if (!r.style || !r.selectorText) continue;
      if (only && !only.test(r.selectorText)) continue;
      const decl = [];
      for (let i = 0; i < r.style.length; i++) {
        const p = r.style[i],
          v = r.style.getPropertyValue(p);
        if (!v || !/#|rgb|art\/logo\//i.test(v)) continue;
        const nv = T.color(v).replace(/(art\/logo\/)(?=[\w-]+\.svg)/g, '$1' + T.cur + '/');
        if (nv !== v) decl.push(p + ':' + nv + (r.style.getPropertyPriority(p) ? ' !important' : '')); // as strong as the rule it re-colours, so white words stay white
      }
      if (decl.length) out.push(r.selectorText + '{' + decl.join(';') + '}');
    }
  }
  let css = null,
    busy = 0;
  function build() {
    busy = 0;
    if (!css) {
      css = document.createElement('style');
      css.id = 'lthemecss';
    }
    const out = [];
    if (TH[T.cur])
      for (const sh of document.styleSheets) {
        const mm = mine(sh);
        if (!mm) continue;
        try {
          walk(sh.cssRules, out, mm === true ? null : mm);
        } catch (error) {
          report(error);
        }
      }
    if (DEEP[T.cur]) {
      const d = DEEP[T.cur];
      const X = 'html:root:root:root ';
      out.push(
        ['.mrh', '.htx .h1', '.gcat', 'h1.gnhi', '#view h2.hs', 'h3.sethd', '#view>h1', '.tut .h', '.sheet h2.h']
          .map(q => X + q)
          .join(',') +
          '{color:' +
          d +
          ' !important}',
      );
      out.push('h3.sethd,.gcat{opacity:1 !important}');
      out.push('html.ph .btn.pink[disabled]{background:' + T.color('#F2559A') + ' !important}');
    }
    if (TH[T.cur]) out.push(`html.tv .brand::before{background-image:url(./art/logo-${T.cur}.webp?v=1) !important}`);
    css.textContent = out.join('\n');
    const host = document.body || H;
    if (host.lastElementChild !== css) host.appendChild(css);
    logos();
  }
  const soon = () => {
    if (!busy) busy = setTimeout(build, 120);
  };
  /* logos: art/logo/<key>.svg -> art/logo/<theme>/<key>.svg (phone: gl/<theme>/) */
  function logos() {
    for (const e of document.querySelectorAll('[style*="--sign-picture"]')) {
      const v = e.style.getPropertyValue('--sign-picture');
      const m = v.match(
        /^url\((["']?)(.*?(?:\/art\/logo\/|gl\/))(?:(?:green|blue|red|grey)\/)?([\w-]+\.svg[^)"']*)\1\)$/,
      );
      if (!m) continue;
      const nv = 'url(' + m[2] + (TH[T.cur] ? T.cur + '/' : '') + m[3] + ')';
      if (nv !== v) e.style.setProperty('--sign-picture', nv);
    }
    /* the Lavi Games logo pill (art/logo-pink.webp) in the chosen colour */
    for (const e of document.querySelectorAll('img[src*="./art/logo-"]')) {
      const s = e.getAttribute('src'),
        n = s.replace(/\/art\/logo-(pink|green|blue|red|grey)\.webp/, './art/logo-' + T.cur + '.webp');
      if (n !== s) e.setAttribute('src', n);
    }
  }
  T.set = function (name) {
    if (!(name in TH) || name === T.cur) return;
    T.cur = name;
    H.dataset.ltheme = name;
    build();
  };
  /* keep up with new look sheets and logos */
  const mo = new MutationObserver(ms => {
    for (const m of ms)
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (n.tagName === 'STYLE' || n.tagName === 'LINK') {
          if (n.id !== 'lthemecss') soon();
        } else if (
          TH[T.cur] &&
          (n.matches('[style*="--sign-picture"],img[src*="./art/logo-"]') ||
            (n.querySelector && n.querySelector('[style*="--sign-picture"],img[src*="./art/logo-"]')))
        )
          logos();
      }
    if (TH[T.cur])
      for (const m of ms)
        if (m.type === 'attributes') {
          logos();
          break;
        }
  });
  const start = () => {
    mo.observe(H, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'src'] });
    addEventListener('load', soon);
  };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
  /* swatch buttons (same look on every settings screen) */
  const sw = (cur, attr) =>
    '<span class="lthsw">' +
    NAMES.map(
      ([k, n]) =>
        `<button type="button" ${attr}="${k}" aria-pressed="${cur === k}" title="${n}" style="--c:${T.color('#F2559A', k)}"><i></i><b>${n}</b></button>`,
    ).join('') +
    '</span>';
  const st = document.createElement('style');
  st.id = 'ltheme-ui';
  st.textContent = `
      .lthsw {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .lthsw button {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        background: none;
        border: 0;
        padding: 2px;
        font:
          600 11px/1.1 Fredoka,
          system-ui,
          sans-serif;
        color: #2a2d3a;
        cursor: pointer;
      }
      .lthsw i {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--c);
        box-shadow:
          0 0 0 2px #fff,
          0 0 0 3px rgba(42, 45, 58, 0.15);
      }
      .lthsw button[aria-pressed="true"] i {
        box-shadow:
          0 0 0 3px #fff,
          0 0 0 5px #2a2d3a;
      }
      .lthrow {
        margin: 6px 0 10px;
      }
      .lthrow p {
        margin: 0 0 6px;
      }
    `;
  (document.head || H).appendChild(st);
  /* where the setting lives */
  const tvSide = () => !!(window.L && (L.role === 'tv' || /\/p\b|play\.html|\/tv/.test(location.pathname)));
  setInterval(() => {
    if (window.L && L.state && L.state.settings && tvSide() && !L.onePhone) {
      T.set(L.state.settings.theme || 'pink');
    } else if (!window.L || L.onePhone) {
      let v = Saved.get('lavi-theme') || 'pink';
      T.set(v);
    }
    /* phone app: Settings > Sound and look */
    const hd = [...document.querySelectorAll('h3.sethd')].find(h => /Sound and look/.test(h.textContent));
    if (hd && !document.getElementById('lthapp')) {
      const card = hd.nextElementSibling;
      if (card)
        card.insertAdjacentHTML(
          'afterbegin',
          `<div class="setrow" id="lthapp"><div><b>Colors</b><small>The color of Lavi Games on this phone</small></div></div><div class="setrow lthrow" style="padding-top:0">${sw(T.cur, 'data-lth')}</div>`,
        );
    }
    /* TV phone: ⚙ sheet, host only (next to Timers) */
    const tm = [...document.querySelectorAll('.sheet p.hs')].find(p => /^Timers/.test(p.textContent));
    if (tm && !document.getElementById('lthtv'))
      tm.insertAdjacentHTML(
        'beforebegin',
        `<div id="lthtv" class="lthrow"><p class="hs">Colors on the TV and phones</p>${sw(T.cur, 'data-lthtv')}</div>`,
      );
  }, 400);
  document.addEventListener(
    'click',
    e => {
      const a = e.target.closest('[data-lth]');
      if (a) {
        Saved.set('lavi-theme', a.dataset.lth);
        T.set(a.dataset.lth);
        for (const b of document.querySelectorAll('[data-lth]')) b.setAttribute('aria-pressed', b === a);
        return;
      }
      const t = e.target.closest('[data-lthtv]');
      if (t && window.L) {
        L.send({ t: 'settings', theme: t.dataset.lthtv });
        for (const b of document.querySelectorAll('[data-lthtv]')) b.setAttribute('aria-pressed', b === t);
      }
    },
    true,
  );
})();
/* the lettering is ready before the first game */
try {
  ['600 20px Fredoka', '600 20px "Lavi Text"', '400 20px "Lavi Display"', '400 20px "Lilita One"'].forEach(
    function (f) {
      document.fonts.load(f).catch(function () {});
    },
  );
} catch (error) {
  report(error);
}
