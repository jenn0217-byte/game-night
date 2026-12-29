/* shell::has classes, viewportKey cache, faithful slide clone, tab bar host, idle warm-ups */
(() => {
  const clock = () => performance.now(),
    root = document.documentElement;
  const headClasses = (window.HeadExtras = {});
  /* 1. classes on <html> that stand in for `#view:has(X)` */
  const VIEW_CLASSES = [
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
  const VIEW_CLASS_LIST = VIEW_CLASSES.map(x => x[0]).join(',');
  let lastViewClass = '';
  function syncViewClass() {
    try {
      const view = document.getElementById('view');
      let k = '';
      if (view && VIEW_CLASS_LIST && view.querySelector(VIEW_CLASS_LIST))
        for (const x of VIEW_CLASSES) if (view.querySelector(x[0])) k += x[1] + ' ';
      if (k === lastViewClass) return;
      const a = new Set(k.split(' ')),
        b = new Set(lastViewClass.split(' '));
      lastViewClass = k;
      for (const c of b) if (c && !a.has(c)) root.classList.remove(c);
      for (const c of a) if (c && !b.has(c)) root.classList.add(c);
    } catch (error) {
      report(error);
    }
  }
  headClasses.hvSync = syncViewClass;
  if (VIEW_CLASSES.length) {
    around(layoutGame, (next, ...args) => {
      syncViewClass();
      return next(...args);
    });
    attempt(() => {
      const view = document.getElementById('view');
      const hit = element =>
        element &&
        element.nodeType === 1 &&
        (element.matches(VIEW_CLASS_LIST) || !!element.querySelector(VIEW_CLASS_LIST));
      new MutationObserver(ms => {
        try {
          for (const m of ms) {
            for (const node of m.addedNodes)
              if (hit(node)) {
                syncViewClass();
                return;
              }
            for (const removedNode of m.removedNodes)
              if (hit(removedNode)) {
                syncViewClass();
                return;
              }
          }
        } catch (_) {
          syncViewClass();
        }
      }).observe(view, { childList: true, subtree: true });
    });
  }
  /* 2. viewportKey: read the viewport once, then only after it changed */
  attempt(() => {
    let vpC = null;
    around(viewportKey, next => {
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
    headClasses.vpX = vpX;
  });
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
  around(snapshotPage, (next, ...args) => {
    const view = document.getElementById('view');
    let inG = false,
      bg = '';
    inG = document.body.classList.contains('ingame');
    const element = next(...args);
    attempt(() => {
      const child = element && element.firstElementChild;
      if (child && view) {
        const style = getComputedStyle(view),
          rect = view.getBoundingClientRect();
        for (const p of OWN) child.style[p] = style[p];
        child.style.height = rect.height + 'px';
        child.style.minHeight = '0';
        for (let i = 0; i < view.style.length; i++) {
          const p = view.style[i];
          if (p.indexOf('--') === 0) child.style.setProperty(p, view.style.getPropertyValue(p));
        }
        /* animations: the clone would replay every CSS animation from its start; each running one is copied at its current
       time and held there (CSS animations, transitions and script-made ones alike) */
        attempt(() => {
          const as = view.getAnimations ? view.getAnimations({ subtree: true }) : [];
          for (const an of as) {
            const effect = an.effect,
              target = effect && effect.target;
            if (!target || !view.contains(target) || an.playState === 'idle') continue;
            const path = [];
            let n = target;
            while (n && n !== view) {
              let i = 0,
                p = n;
              while ((p = p.previousElementSibling)) i++;
              path.push(i);
              n = n.parentElement;
            }
            let t2 = child;
            for (let i = path.length - 1; i >= 0 && t2; i--) t2 = t2.children[path[i]];
            if (!t2 || !t2.animate) continue;
            attempt(() => {
              const timing = effect.getTiming(),
                o = {
                  duration: timing.duration,
                  delay: timing.delay,
                  endDelay: timing.endDelay,
                  iterations: timing.iterations,
                  iterationStart: timing.iterationStart,
                  direction: timing.direction,
                  easing: timing.easing,
                  fill: 'both',
                };
              if (effect.pseudoElement) o.pseudoElement = effect.pseudoElement;
              const kf = effect.getKeyframes().map(k => {
                const x = {};
                for (const q in k) if (q !== 'computedOffset') x[q] = k[q];
                return x;
              });
              const b = t2.animate(kf, o);
              b.pause();
              b.currentTime = an.currentTime;
            });
          }
        });
        if (inG) child.classList.add('nvg');
        for (const x of VIEW_CLASSES) if (root.classList.contains(x[1])) child.classList.add(x[1]);
        /* the page colour the screen stood on (a game tints the page; Home is on the plain page) */
        const bb = getComputedStyle(document.body),
          bh = getComputedStyle(root);
        bg = /rgba\(0, 0, 0, 0\)|transparent/.test(bb.backgroundColor) ? bh.backgroundColor : bb.backgroundColor;
        if (bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) element.style.background = bg;
      }
    });
    return element;
  });
  /* 4. the tab bar lives outside #view */
  function tabHost(mk) {
    let element = document.querySelector('body > #gntab');
    if (!element && mk) {
      element = document.createElement('div');
      element.id = 'gntab';
      document.body.appendChild(element);
    }
    return element;
  }
  function tabSync() {
    try {
      const view = document.getElementById('view');
      if (!view) return;
      const element = view.querySelector('.tabbar');
      if (element) {
        const host = tabHost(1),
          html = element.outerHTML;
        if (host.drawnHtml === html && host.firstChild) element.remove();
        else {
          host.drawnHtml = html;
          host.textContent = '';
          host.appendChild(element);
        }
      } else {
        const host = tabHost(0);
        if (host && host.firstChild && !document.body.classList.contains('ingame')) {
          host.textContent = '';
          host.drawnHtml = null;
        }
      }
    } catch (error) {
      report(error);
    }
  }
  headClasses.tabSync = tabSync;
  let tabTimer = 0;

  around(render, (next, ...args) => {
    let dir = ui.navDir || 0;
    const out = next(...args);
    syncViewClass();
    tabSync();
    attempt(() => {
      if (route.screen === 'home' && homeTab === 'new') {
        const view = document.getElementById('view');
        if (view) {
          applyHeights(view);
          measureLater();
        }
      }
    });
    attempt(() => {
      const k = route.screen + '|' + (route.id || '');
      if (window.GamePreload && k !== GamePreload.rk) {
        GamePreload.rk = k;
        if (GamePreload.kick) GamePreload.kick();
      }
    });
    attempt(() => {
      if (dir) {
        const element = document.getElementById('navsnap'),
          host = tabHost(0);
        if (host) {
          host.classList.remove('under', 'fwd');
          clearTimeout(tabTimer);
          if (element && element.isConnected) {
            host.classList.add(dir < 0 ? 'under' : 'fwd');
            tabTimer = setTimeout(() => host.classList.remove('under', 'fwd'), 470);
          }
        }
      }
    });
    return out;
  });
  /* 5. idle work after launch: sound samples, the New game tab */
  let lastTouch = 0;
  for (const ty of ['pointerdown', 'pointerup', 'keydown', 'click', 'touchstart'])
    addEventListener(
      ty,
      () => {
        lastTouch = clock();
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
        clock() - lastTouch > 300 &&
        !document.getElementById('splash') &&
        !(window.StagedOpen && (StagedOpen.run || StagedOpen.wait || StagedOpen.pre || StagedOpen.warmOn))
      );
    } catch (_) {
      return false;
    }
  };
  headClasses.idle = idle;
  const jobs = [];
  let tries = 0;
  function pump() {
    if (!jobs.length) return;
    if (!idle()) {
      if (++tries < 600) setTimeout(pump, 250);
      return;
    }
    const job = jobs.shift();
    attempt(() => job());
    if (jobs.length) setTimeout(() => requestAnimationFrame(pump), 60);
  }
  headClasses.job = f => {
    jobs.push(f);
    if (jobs.length === 1) setTimeout(pump, 60);
  };
  /*
   * font faces of the families in use that have not been asked for yet (basic Latin only). A face
   * that starts loading in the
   *    middle of a game flips document.fonts.status and re-lays the page out when it arrives:
   *    'Bricolage Grotesque 700' did so on
   *    the first result screen of every session (Word Search: its fit was measured again twice, 22-25
   *    ms each).
   *    Loading is off the main thread, so it starts as soon as the first faces are in, and once more a
   *    little later
   */
  const fontWarm = () => {
    attempt(() => {
      const used = new Set();
      for (const font of document.fonts)
        if (font.status === 'loaded') used.add(String(font.family).replace(/["']/g, ''));
      let n = 0;
      for (const font of document.fonts) {
        if (
          font.status !== 'unloaded' ||
          !used.has(String(font.family).replace(/["']/g, '')) ||
          !/^U\+0+-0*FF(?![0-9A-F])/i.test(String(font.unicodeRange || ''))
        )
          continue;
        if (n++ < 8) font.load().catch(() => {});
      }
    });
  };

  /* the New game tab, built once at 1 % opacity (first-use costs: its pictures, fonts, the script that builds it) */
  jobs.push(() => {
    try {
      if (typeof homeTab === 'undefined' || homeTab === 'new' || headClasses.newWarm) return;
      headClasses.newWarm = 1;
      const keep = homeTab;
      let h = '';
      try {
        homeTab = 'new';
        h = viewHome();
      } finally {
        homeTab = keep;
      }
      if (!h) return;
      const element = document.createElement('div');
      element.id = 'gnwarmt';
      element.setAttribute('aria-hidden', 'true');
      element.innerHTML = h;
      element.querySelectorAll('.tabbar').forEach(element => element.remove());
      element.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act'));
      element.querySelectorAll('[id]').forEach(element => {
        if (!(element.closest && element.closest('svg'))) element.removeAttribute('id');
      });
      document.body.appendChild(element);
      const off = () => {
        attempt(() => element.remove());
      };
      requestAnimationFrame(() =>
        setTimeout(() => {
          if (element.isConnected) measureHeights(element);
        }, 0),
      );
      for (const ty of ['pointerdown', 'keydown']) addEventListener(ty, off, { capture: true, once: true });
      setTimeout(off, 420);
    } catch (error) {
      report(error);
    }
  });
  /* 6. the result card: each of its two characters is about 100 SVG shapes. They are laid out in frames of their own (the
   card's own frame carries the card), on the unseen copy q53 lays out first and on the card itself */
  headClasses.figs = function (element) {
    try {
      const svgs = [...element.querySelectorAll('.chrespair svg')];
      if (!svgs.length) return;
      for (const svg of svgs)
        for (const child of svg.children) {
          child.wasCached = 1;
          child.style.display = 'none';
        }
      let i = 0,
        tries = 0;
      const step = () => {
        if (!element.isConnected) {
          if (++tries < 40) requestAnimationFrame(step);
          return;
        }
        const svg = svgs[i++];
        if (svg)
          for (const child of svg.children)
            if (child.wasCached) {
              child.wasCached = 0;
              child.style.display = '';
              if (!child.getAttribute('style')) child.removeAttribute('style');
            }
        if (i < svgs.length) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    } catch (error) {
      report(error);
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
  const PRE = (window.GamePreload = { n: 0, hits: 0 });
  PRE.show = function (element, html) {
    try {
      if (PRE.building) {
        element.innerHTML = html;
        element.previewHtml = html;
        return true;
      }
      const hit =
        element.previewHtml === html &&
        element.classList.contains('gnprem') &&
        !!element.firstChild &&
        !element.querySelector('.gnpre0');
      element.removeAttribute('aria-hidden');
      element.previewHtml = null;
      if (!hit) {
        element.classList.remove('gnprem');
        return false;
      }
      /* the tap's own frame carries the tap (hit test, pressed look, the click); the sheet starts in the next one */
      PRE.hits++;
      element.previewShown = 1;
      const go = () => {
        if (!element.previewShown) return;
        element.previewShown = 0;
        element.classList.remove('gnprem');
      };
      requestAnimationFrame(go);
      setTimeout(go, 120);
      return true;
    } catch (_) {
      return false;
    }
  };
  let prefetchTimer = 0;
  PRE.closed = function (element) {
    attempt(() => {
      element.previewShown = 0;
      element.classList.remove('gnprem');
      element.removeAttribute('aria-hidden');
      element.previewHtml = null;
    });
    clearTimeout(prefetchTimer);
    prefetchTimer = setTimeout(preTry, 500);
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
    } catch (error) {
      report(error);
    }
    return null;
  }
  function preQuiet() {
    try {
      if (
        clock() - lastTouch < 450 ||
        (window.StagedOpen && (StagedOpen.run || StagedOpen.wait || StagedOpen.pre || StagedOpen.warmOn)) ||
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
    clearTimeout(prefetchTimer);
    const modal = document.getElementById('modal');
    if (!modal) return;
    const kind = preKind();
    if (!kind) {
      prefetchTimer = setTimeout(preTry, 1500);
      return;
    }
    if (modal.classList.contains('gnprem') && modal.previewKind === kind) return;
    if (!preQuiet()) {
      prefetchTimer = setTimeout(preTry, 350);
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
    modal.hidden = true;
    if (!ok || !modal.firstChild) {
      modal.innerHTML = '';
      modal.previewHtml = null;
      return;
    }
    modal.classList.add('gnprem');
    modal.setAttribute('aria-hidden', 'true');
    modal.previewKind = kind;
    PRE.n++;
    const sheet = modal.querySelector('.sheet'),
      parts = [];
    if (sheet) {
      const walk = el => {
        for (const child of el.children) {
          if (
            child.tagName === 'OL' ||
            child.tagName === 'UL' ||
            (child.children.length > 2 && child.classList.contains('rules'))
          )
            walk(child);
          else parts.push(child);
        }
      };
      walk(sheet);
      for (const part of parts) part.classList.add('gnpre0');
    }
    const startTime = lastTouch,
      step = () => {
        if (!modal.classList.contains('gnprem') || modal.previewKind !== kind) return;
        if (lastTouch !== startTime || ui.modal) {
          // interrupted: finish at once so the sheet is whole if it is the one being opened
          for (const part of parts) part.classList.remove('gnpre0');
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
    clearTimeout(prefetchTimer);
    prefetchTimer = setTimeout(preTry, 300);
  };
  attempt(() => {
    const modal = document.getElementById('modal');
    /* another writer opened #modal (a sheet that sets its own markup): never leave the prebuilt state on it */
    new MutationObserver(() => {
      if (!modal.hidden && !modal.previewShown && modal.classList.contains('gnprem')) {
        modal.classList.remove('gnprem');
        modal.removeAttribute('aria-hidden');
        modal.previewHtml = null;
        modal.querySelectorAll('.gnpre0').forEach(element => element.classList.remove('gnpre0'));
      }
    }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
  });
  /* 8. New game tab: 57 tiles, 2400 elements, 3600 px tall. Tile sections that are off screen are skipped by the browser
   (content-visibility:auto) once their real height is known, so the tab opens, repaints and commits a screenful, not the
   whole list. Heights are measured (never guessed): from the unseen copy built at idle, and again whenever the tab sits
   still; they are kept per screen width. A section whose height is not known is left alone. */
  const HEIGHTS_KEY = 'gn-cvh1';
  let savedHeights = null;
  const canSkipHidden = () => {
    try {
      return !!(window.CSS && CSS.supports && CSS.supports('content-visibility', 'auto')) && true;
    } catch (_) {
      return false;
    }
  };
  const loadHeights = () => {
    if (savedHeights) return savedHeights;
    savedHeights = Saved.json(HEIGHTS_KEY, {});
    return savedHeights;
  };
  const screenWidthKey = () => String(ui.vpKey || '').split('x')[0] || '0';
  const heightKey = (sec, w) =>
    w +
    '|' +
    sec.children.length +
    '|' +
    String((sec.previousElementSibling && sec.previousElementSibling.textContent) || '').slice(0, 24) +
    '|' +
    ((sec.firstElementChild && sec.firstElementChild.dataset && sec.firstElementChild.dataset.k) || '');
  function applyHeights(root) {
    try {
      if (!canSkipHidden()) return;
      const H = loadHeights(),
        w = screenWidthKey();
      for (const sec of root.querySelectorAll(':scope>.tiles3')) {
        const h = H[heightKey(sec, w)];
        if (h > 0) {
          sec.style.contentVisibility = 'auto';
          sec.style.containIntrinsicSize = 'auto ' + h + 'px';
        }
      }
    } catch (error) {
      report(error);
    }
  }
  function measureHeights(root) {
    try {
      if (!canSkipHidden()) return;
      const H = loadHeights(),
        w = screenWidthKey();
      let ch = false,
        n = 0;
      for (const sec of root.querySelectorAll(':scope>.tiles3')) {
        const rect = sec.getBoundingClientRect();
        /* a skipped section reports the height it was told: only a section that is really laid out is a measurement */
        if (sec.style.contentVisibility && !(rect.bottom > -200 && rect.top < innerHeight + 200)) continue;
        /* the row's own room around it (for shadows) is not part of the height the browser asks for */
        const style = getComputedStyle(sec),
          h = Math.round((rect.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) * 100) / 100,
          k = heightKey(sec, w);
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
        Saved.set(HEIGHTS_KEY, JSON.stringify(H));
      }
      return n;
    } catch (_) {
      return 0;
    }
  }
  headClasses.cvApply = applyHeights;
  headClasses.cvMeasure = measureHeights;
  let measureTimer = 0;
  const measureLater = () => {
    clearTimeout(measureTimer);
    measureTimer = setTimeout(() => {
      if (route.screen === 'home' && homeTab === 'new' && !ui.modal && !document.hidden) {
        if (clock() - lastTouch < 400) {
          measureLater();
          return;
        }
        const view = document.getElementById('view');
        if (view) measureHeights(view);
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
