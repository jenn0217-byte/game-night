/* shell::has classes, vpKey cache, faithful slide clone, tab bar host, idle warm-ups */
(() => {
  const P = () => performance.now(),
    R = document.documentElement;
  const H86 = (window.GNH86 = {});
  /* 1. classes on <html> that stand in for `#view:has(X)` */
  const HV = [
    ['.fsc', 'hv-fsc'],
    ['#sea-main', 'hv-seamain'],
    ['.cpstage', 'hv-cpstage'],
    ['.tsc', 'hv-tsc'],
    ['.c4scene', 'hv-c4scene'],
    ['.dots-sc', 'hv-dotssc'],
    ['.wgw.wd', 'hv-wgwwd'],
    ['.wgw.hang', 'hv-wgwhang'],
    ['.rhscene', 'hv-rhscene'],
    ['.gp-clue', 'hv-gpclue'],
    ['.who-grid', 'hv-whogrid'],
    ['.slwrap', 'hv-slwrap'],
    ['.raceb', 'hv-raceb'],
  ];
  const HVALL = HV.map(x => x[0]).join(',');
  let hvWas = '';
  function hvSync() {
    try {
      const v = document.getElementById('view');
      let k = '';
      if (v && HVALL && v.querySelector(HVALL)) for (const x of HV) if (v.querySelector(x[0])) k += x[1] + ' ';
      if (k === hvWas) return;
      const a = new Set(k.split(' ')),
        b = new Set(hvWas.split(' '));
      hvWas = k;
      for (const c of b) if (c && !a.has(c)) R.classList.remove(c);
      for (const c of a) if (c && !b.has(c)) R.classList.add(c);
    } catch (e) {
      report(e);
    }
  }
  H86.hvSync = hvSync;
  if (HV.length) {
    around(layoutGame, (next, ...args) => {
      hvSync();
      return next(...args);
    });
    try {
      const v = document.getElementById('view');
      const hit = n => n && n.nodeType === 1 && (n.matches(HVALL) || !!n.querySelector(HVALL));
      new MutationObserver(ms => {
        try {
          for (const m of ms) {
            for (const n of m.addedNodes)
              if (hit(n)) {
                hvSync();
                return;
              }
            for (const n of m.removedNodes)
              if (hit(n)) {
                hvSync();
                return;
              }
          }
        } catch (_) {
          hvSync();
        }
      }).observe(v, { childList: true, subtree: true });
    } catch (e) {
      report(e);
    }
  }
  /* 2. vpKey: read the viewport once, then only after it changed */
  try {
    let vpC = null;
    around(vpKey, next => {
      if (vpC == null) vpC = next();
      return vpC;
    });
    const vpX = () => {
      vpC = null;
    };
    for (const ty of ['resize', 'orientationchange', 'pageshow']) addEventListener(ty, vpX, true);
    document.addEventListener('visibilitychange', vpX, true);
    if (window.visualViewport) {
      visualViewport.addEventListener('resize', vpX);
      visualViewport.addEventListener('scroll', vpX);
    }
    H86.vpX = vpX;
  } catch (e) {
    report(e);
  }
  /* 3. the slide clone keeps the look of the screen it was copied from */
  const OWN = [
    'display',
    'flexDirection',
    'flexWrap',
    'alignItems',
    'justifyContent',
    'rowGap',
    'columnGap',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'boxSizing',
    'fontFamily',
    'fontSize',
    'fontWeight',
    'color',
    'textAlign',
    'userSelect',
  ];
  try {
    around(navSnap, (next, ...args) => {
      const v = document.getElementById('view');
      let inG = false,
        bg = '';
      try {
        inG = document.body.classList.contains('ingame');
      } catch (e) {
        report(e);
      }
      const w = next(...args);
      try {
        const c = w && w.firstElementChild;
        if (c && v) {
          const cs = getComputedStyle(v),
            r = v.getBoundingClientRect();
          for (const p of OWN) c.style[p] = cs[p];
          c.style.height = r.height + 'px';
          c.style.minHeight = '0';
          for (let i = 0; i < v.style.length; i++) {
            const p = v.style[i];
            if (p.indexOf('--') === 0) c.style.setProperty(p, v.style.getPropertyValue(p));
          }
          /* animations: the clone would replay every CSS animation from its start; each running one is copied at its current
       time and held there (CSS animations, transitions and script-made ones alike) */
          try {
            const as = v.getAnimations ? v.getAnimations({ subtree: true }) : [];
            for (const an of as) {
              const ef = an.effect,
                t = ef && ef.target;
              if (!t || !v.contains(t) || an.playState === 'idle') continue;
              const path = [];
              let n = t;
              while (n && n !== v) {
                let i = 0,
                  p = n;
                while ((p = p.previousElementSibling)) i++;
                path.push(i);
                n = n.parentElement;
              }
              let t2 = c;
              for (let i = path.length - 1; i >= 0 && t2; i--) t2 = t2.children[path[i]];
              if (!t2 || !t2.animate) continue;
              try {
                const tm = ef.getTiming(),
                  o = {
                    duration: tm.duration,
                    delay: tm.delay,
                    endDelay: tm.endDelay,
                    iterations: tm.iterations,
                    iterationStart: tm.iterationStart,
                    direction: tm.direction,
                    easing: tm.easing,
                    fill: 'both',
                  };
                if (ef.pseudoElement) o.pseudoElement = ef.pseudoElement;
                const kf = ef.getKeyframes().map(k => {
                  const x = {};
                  for (const q in k) if (q !== 'computedOffset') x[q] = k[q];
                  return x;
                });
                const b = t2.animate(kf, o);
                b.pause();
                b.currentTime = an.currentTime;
              } catch (e) {
                report(e);
              }
            }
          } catch (e) {
            report(e);
          }
          if (inG) c.classList.add('nvg');
          for (const x of HV) if (R.classList.contains(x[1])) c.classList.add(x[1]);
          /* the page colour the screen stood on (a game tints the page; Home is on the plain page) */
          const bb = getComputedStyle(document.body),
            bh = getComputedStyle(R);
          bg = /rgba\(0, 0, 0, 0\)|transparent/.test(bb.backgroundColor) ? bh.backgroundColor : bb.backgroundColor;
          if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) w.style.background = bg;
        }
      } catch (e) {
        report(e);
      }
      return w;
    });
  } catch (e) {
    report(e);
  }
  /* 4. the tab bar lives outside #view */
  function tabHost(mk) {
    let h = document.getElementById('gntab');
    if (!h && mk) {
      h = document.createElement('div');
      h.id = 'gntab';
      document.body.appendChild(h);
    }
    return h;
  }
  function tabSync() {
    try {
      const v = document.getElementById('view');
      if (!v) return;
      const t = v.querySelector('.tabbar');
      if (t) {
        const host = tabHost(1),
          h = t.outerHTML;
        if (host.__h === h && host.firstChild) t.remove();
        else {
          host.__h = h;
          host.textContent = '';
          host.appendChild(t);
        }
      } else {
        const host = tabHost(0);
        if (host && host.firstChild && !document.body.classList.contains('ingame')) {
          host.textContent = '';
          host.__h = null;
        }
      }
    } catch (e) {
      report(e);
    }
  }
  H86.tabSync = tabSync;
  let tabT = 0;

  around(render, (next, ...args) => {
    let dir = 0;
    try {
      dir = ui.navDir || 0;
    } catch (e) {
      report(e);
    }
    const out = next(...args);
    hvSync();
    tabSync();
    try {
      if (route.screen === 'home' && homeTab === 'new') {
        const v = document.getElementById('view');
        if (v) {
          cvApply(v);
          cvLater();
        }
      }
    } catch (e) {
      report(e);
    }
    try {
      const k = route.screen + '|' + (route.id || '');
      if (window.GNPRE && k !== GNPRE.rk) {
        GNPRE.rk = k;
        if (GNPRE.kick) GNPRE.kick();
      }
    } catch (e) {
      report(e);
    }
    try {
      if (dir) {
        const s = document.getElementById('navsnap'),
          host = tabHost(0);
        if (host) {
          host.classList.remove('under', 'fwd');
          clearTimeout(tabT);
          if (s && s.isConnected) {
            host.classList.add(dir < 0 ? 'under' : 'fwd');
            tabT = setTimeout(() => host.classList.remove('under', 'fwd'), 470);
          }
        }
      }
    } catch (e) {
      report(e);
    }
    return out;
  });
  /* 5. idle work after launch: sound samples, the New game tab */
  let touchT = 0;
  for (const ty of ['pointerdown', 'pointerup', 'keydown', 'click', 'touchstart'])
    addEventListener(
      ty,
      () => {
        touchT = P();
      },
      true,
    );
  const idle = () => {
    try {
      return (
        route.screen === 'home' &&
        !!me &&
        !ui.modal &&
        !ui.tour &&
        !ui.prof &&
        !drag &&
        !document.hidden &&
        P() - touchT > 300 &&
        !document.getElementById('splash') &&
        !(window.GNSTG && (GNSTG.run || GNSTG.wait || GNSTG.pre || GNSTG.warmOn))
      );
    } catch (_) {
      return false;
    }
  };
  H86.idle = idle;
  const jobs = [];
  let tries = 0;
  function pump() {
    if (!jobs.length) return;
    if (!idle()) {
      if (++tries < 600) setTimeout(pump, 250);
      return;
    }
    const j = jobs.shift();
    try {
      j();
    } catch (e) {
      report(e);
    }
    if (jobs.length) setTimeout(() => requestAnimationFrame(pump), 60);
  }
  H86.job = f => {
    jobs.push(f);
    if (jobs.length === 1) setTimeout(pump, 60);
  };
  /* sound: one sample per idle slice */
  jobs.push(() => {
    try {
      if (window.__gnSndWarm) window.__gnSndWarm(() => P() - touchT > 250 && !drag && !document.hidden);
    } catch (e) {
      report(e);
    }
  });
  /*
   * font faces of the families in use that have not been asked for yet (basic Latin only). A face
   * that starts loading in the
   *    middle of a game flips document.fonts.status and re-lays the page out when it arrives:
   *    'Bricolage Grotesque 700' did so on
   *    the first result screen of every session (Word Search: its fit was measured again twice, 22-25
   *    ms each at 4x).
   *    Loading is off the main thread, so it starts as soon as the first faces are in, and once more a
   *    little later
   */
  const fontWarm = () => {
    try {
      const used = new Set();
      for (const f of document.fonts) if (f.status === 'loaded') used.add(String(f.family).replace(/["']/g, ''));
      let n = 0;
      for (const f of document.fonts) {
        if (
          f.status !== 'unloaded' ||
          !used.has(String(f.family).replace(/["']/g, '')) ||
          !/^U\+0+-0*FF(?![0-9A-F])/i.test(String(f.unicodeRange || ''))
        )
          continue;
        if (n++ < 8) f.load().catch(() => {});
      }
    } catch (e) {
      report(e);
    }
  };

  /* the New game tab, built once at 1 % opacity (first-use costs: its pictures, fonts, the script that builds it) */
  jobs.push(() => {
    try {
      if (typeof homeTab === 'undefined' || homeTab === 'new' || H86.newWarm) return;
      H86.newWarm = 1;
      const keep = homeTab;
      let h = '';
      try {
        homeTab = 'new';
        h = viewHome();
      } finally {
        homeTab = keep;
      }
      if (!h) return;
      const d = document.createElement('div');
      d.id = 'gnwarmt';
      d.setAttribute('aria-hidden', 'true');
      d.innerHTML = h;
      d.querySelectorAll('.tabbar').forEach(e => e.remove());
      d.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'));
      d.querySelectorAll('[id]').forEach(e => {
        if (!(e.closest && e.closest('svg'))) e.removeAttribute('id');
      });
      document.body.appendChild(d);
      const off = () => {
        try {
          d.remove();
        } catch (e) {
          report(e);
        }
      };
      requestAnimationFrame(() =>
        setTimeout(() => {
          try {
            if (d.isConnected) cvMeasure(d);
          } catch (e) {
            report(e);
          }
        }, 0),
      );
      for (const ty of ['pointerdown', 'keydown']) addEventListener(ty, off, { capture: true, once: true });
      setTimeout(off, 420);
    } catch (e) {
      report(e);
    }
  });
  /* 6. the result card: each of its two characters is about 100 SVG shapes. They are laid out in frames of their own (the
   card's own frame carries the card), on the unseen copy q53 lays out first and on the card itself */
  H86.figs = function (n) {
    try {
      const svgs = [...n.querySelectorAll('.chrespair svg')];
      if (!svgs.length) return;
      for (const sv of svgs)
        for (const k of sv.children) {
          k.wasCached = 1;
          k.style.display = 'none';
        }
      let i = 0,
        tries = 0;
      const step = () => {
        if (!n.isConnected) {
          if (++tries < 40) requestAnimationFrame(step);
          return;
        }
        const sv = svgs[i++];
        if (sv)
          for (const k of sv.children)
            if (k.wasCached) {
              k.wasCached = 0;
              k.style.display = '';
              if (!k.getAttribute('style')) k.removeAttribute('style');
            }
        if (i < svgs.length) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } catch (e) {
      report(e);
    }
  };
  /*
   * 7. prebuilt sheets (opt-in: G[key].presheet for a start sheet, G[key].prerules for the help sheet
   * in that game): the sheet
   *    is kept built, laid out and painted in #modal while #modal is closed (hidden attribute on,
   *    display kept, moved
   *    just below the screen: one transform on one element, nothing inherited). Opening it with the
   *    same content only shows it: no parse, no first layout, no first paint in the tap frame.
   */
  const PRE = (window.GNPRE = { n: 0, hits: 0 });
  PRE.show = function (m, html) {
    try {
      if (PRE.building) {
        m.innerHTML = html;
        m.__preH = html;
        return true;
      }
      const hit = m.__preH === html && m.classList.contains('gnprem') && !!m.firstChild && !m.querySelector('.gnpre0');
      m.removeAttribute('aria-hidden');
      m.__preH = null;
      if (!hit) {
        m.classList.remove('gnprem');
        return false;
      }
      /* the tap's own frame carries the tap (hit test, pressed look, the click); the sheet starts in the next one */
      PRE.hits++;
      m.__preShow = 1;
      const go = () => {
        if (!m.__preShow) return;
        m.__preShow = 0;
        m.classList.remove('gnprem');
      };
      requestAnimationFrame(go);
      setTimeout(go, 120);
      return true;
    } catch (_) {
      return false;
    }
  };
  let preT = 0;
  PRE.closed = function (m) {
    try {
      m.__preShow = 0;
      m.classList.remove('gnprem');
      m.removeAttribute('aria-hidden');
      m.__preH = null;
    } catch (e) {
      report(e);
    }
    clearTimeout(preT);
    preT = setTimeout(preTry, 500);
  };
  function preKind() {
    try {
      if (!me || ui.modal || ui.tour || ui.prof || drag || document.hidden) return null;
      if (route.screen === 'home') {
        for (const k in G) if (G[k] && G[k].presheet && G[k].modal) return 'new-' + k;
        return null;
      }
      if (route.screen === 'game') {
        const g = cur();
        if (g && G[g.type] && G[g.type].prerules && rulesOf(g.type)) return 'rules-' + g.type;
      }
    } catch (e) {
      report(e);
    }
    return null;
  }
  function preQuiet() {
    try {
      if (
        P() - touchT < 450 ||
        (window.GNSTG && (GNSTG.run || GNSTG.wait || GNSTG.pre || GNSTG.warmOn)) ||
        document.getElementById('splash') ||
        document.querySelector('body>.chres')
      )
        return false;
      if (route.screen === 'game') {
        const g = cur(),
          T = g && G[g.type];
        if (T && T.preQuiet && !T.preQuiet(g)) return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }
  function preTry() {
    clearTimeout(preT);
    const m = document.getElementById('modal');
    if (!m) return;
    const kind = preKind();
    if (!kind) {
      preT = setTimeout(preTry, 1500);
      return;
    }
    if (m.classList.contains('gnprem') && m.__preKind === kind) return;
    if (!preQuiet()) {
      preT = setTimeout(preTry, 350);
      return;
    }
    /* frame 1: the markup, its blocks not displayed; then one block per frame; a touch stops it (it starts again later) */
    let ok = false;
    PRE.building = 1;
    const keep = ui.modal;
    try {
      ui.modal = kind;
      renderModal();
      ok = true;
    } catch (_) {
    } finally {
      PRE.building = 0;
      ui.modal = keep;
    }
    m.hidden = true;
    if (!ok || !m.firstChild) {
      try {
        m.innerHTML = '';
      } catch (e) {
        report(e);
      }
      m.__preH = null;
      return;
    }
    m.classList.add('gnprem');
    m.setAttribute('aria-hidden', 'true');
    m.__preKind = kind;
    PRE.n++;
    const sh = m.querySelector('.sheet'),
      parts = [];
    if (sh) {
      const walk = el => {
        for (const c of el.children) {
          if (c.tagName === 'OL' || c.tagName === 'UL' || (c.children.length > 2 && c.classList.contains('rules')))
            walk(c);
          else parts.push(c);
        }
      };
      walk(sh);
      for (const c of parts) c.classList.add('gnpre0');
    }
    const t0 = touchT,
      step = () => {
        if (!m.classList.contains('gnprem') || m.__preKind !== kind) return;
        if (touchT !== t0 || ui.modal) {
          /* interrupted: finish at once so the sheet is whole if it is the one being opened */ for (const c of parts)
            c.classList.remove('gnpre0');
          return;
        }
        let n = 0;
        while (parts.length && n < (kind.indexOf('rules-') === 0 ? 1 : 3)) {
          parts.shift().classList.remove('gnpre0');
          n++;
        }
        if (parts.length) requestAnimationFrame(step);
      };
    requestAnimationFrame(step);
  }
  PRE.kick = () => {
    clearTimeout(preT);
    preT = setTimeout(preTry, 300);
  };
  try {
    const m = document.getElementById('modal');
    /* another writer opened #modal (a sheet that sets its own markup): never leave the prebuilt state on it */
    new MutationObserver(() => {
      try {
        if (!m.hidden && !m.__preShow && m.classList.contains('gnprem')) {
          m.classList.remove('gnprem');
          m.removeAttribute('aria-hidden');
          m.__preH = null;
          m.querySelectorAll('.gnpre0').forEach(c => c.classList.remove('gnpre0'));
        }
      } catch (e) {
        report(e);
      }
    }).observe(m, { attributes: true, attributeFilter: ['hidden'] });
  } catch (e) {
    report(e);
  }
  /* 8. New game tab: 57 tiles, 2400 elements, 3600 px tall. Tile sections that are off screen are skipped by the browser
   (content-visibility:auto) once their real height is known, so the tab opens, repaints and commits a screenful, not the
   whole list. Heights are measured (never guessed): from the unseen copy built at idle, and again whenever the tab sits
   still; they are kept per screen width. A section whose height is not known is left alone. */
  const CVK = 'gn-cvh1';
  let CVH = null;
  const cvOn = () => {
    try {
      return !!(window.CSS && CSS.supports && CSS.supports('content-visibility', 'auto')) && true;
    } catch (_) {
      return false;
    }
  };
  const cvLoad = () => {
    if (CVH) return CVH;
    try {
      CVH = JSON.parse(localStorage.getItem(CVK) || '{}') || {};
    } catch (_) {
      CVH = {};
    }
    return CVH;
  };
  const cvW = () => String(ui.vpKey || '').split('x')[0] || '0';
  const cvKey = (sec, w) =>
    w +
    '|' +
    sec.children.length +
    '|' +
    String((sec.previousElementSibling && sec.previousElementSibling.textContent) || '').slice(0, 24) +
    '|' +
    ((sec.firstElementChild && sec.firstElementChild.dataset && sec.firstElementChild.dataset.k) || '');
  function cvApply(root) {
    try {
      if (!cvOn()) return;
      const H = cvLoad(),
        w = cvW();
      for (const sec of root.querySelectorAll(':scope>.tiles3')) {
        const h = H[cvKey(sec, w)];
        if (h > 0) {
          sec.style.contentVisibility = 'auto';
          sec.style.containIntrinsicSize = 'auto ' + h + 'px';
        }
      }
    } catch (e) {
      report(e);
    }
  }
  function cvMeasure(root) {
    try {
      if (!cvOn()) return;
      const H = cvLoad(),
        w = cvW();
      let ch = false,
        n = 0;
      for (const sec of root.querySelectorAll(':scope>.tiles3')) {
        const r = sec.getBoundingClientRect();
        /* a skipped section reports the height it was told: only a section that is really laid out is a measurement */
        if (sec.style.contentVisibility && !(r.bottom > -200 && r.top < innerHeight + 200)) continue;
        const h = Math.round(r.height * 100) / 100,
          k = cvKey(sec, w);
        if (h > 0 && H[k] !== h) {
          H[k] = h;
          ch = true;
        }
        n++;
      }
      if (ch) {
        let keys = Object.keys(H);
        if (keys.length > 400) {
          for (const k of keys.slice(0, 200)) delete H[k];
        }
        try {
          localStorage.setItem(CVK, JSON.stringify(H));
        } catch (e) {
          report(e);
        }
      }
      return n;
    } catch (_) {
      return 0;
    }
  }
  H86.cvApply = cvApply;
  H86.cvMeasure = cvMeasure;
  let cvT = 0;
  const cvLater = () => {
    clearTimeout(cvT);
    cvT = setTimeout(() => {
      try {
        if (route.screen === 'home' && homeTab === 'new' && !ui.modal && !document.hidden) {
          if (P() - touchT < 400) {
            cvLater();
            return;
          }
          const v = document.getElementById('view');
          if (v) cvMeasure(v);
        }
      } catch (e) {
        report(e);
      }
    }, 700);
  };
  const boot = () => {
    fontWarm();
    setTimeout(fontWarm, 1500);
    setTimeout(pump, 900);
    setTimeout(preTry, 2600);
  };
  try {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot, boot);
    else boot();
  } catch (_) {
    boot();
  }
})();
