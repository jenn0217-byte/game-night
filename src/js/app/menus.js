(function () {
  const V = () => document.getElementById('view');
  let last = null,
    first = true;
  function foc(r) {
    const R = r.getBoundingClientRect(),
      c = R.left + R.width / 2;
    let best = null,
      bd = 1e9;
    const boxes = [...r.children].map(t => [t, t.getBoundingClientRect()]);
    for (const [t, b] of boxes) {
      const d = Math.abs(b.left + b.width / 2 - c);
      const k = Math.min(d / (b.width || 1), 1.2);
      t.style.setProperty('--home-s', (1.05 - k * 0.13).toFixed(3));
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    for (const t of r.children) t.classList.toggle('home-f', t === best);
  }
  function shelf(v) {
    const st = v.querySelector(':scope>.gss');
    if (!st || st.classList.contains('gss-gp') || v.querySelector('.home-shelf')) return; // not on one game's own page
    const as = [...v.querySelectorAll('.gnw-a')];
    const ok = as.filter(a => a.classList.contains('ok'));
    const cups = [];
    ok.slice(0, 8).forEach(a =>
      cups.push(
        `<span class="home-cup ok" title="${(a.querySelector('b') || {}).textContent || ''}">${(a.querySelector('i') || {}).textContent || '🏆'}</span>`,
      ),
    );
    while (cups.length < 8) cups.push('<span class="home-cup lk">🏆</span>');
    let fig = '';
    attempt(() => {
      const id = Saved.get('gn2-me');
      fig = window.GNCH && id ? GNCH.full(id, 'happy') : '';
    });
    const d = document.createElement('section');
    d.className = 'home-shelf';
    d.setAttribute('role', 'button');
    d.setAttribute('aria-label', 'Trophies, see all');
    d.innerHTML = `<div class="home-me">${fig}</div><div class="home-sh"><h3>Trophies<small>${ok.length} of ${as.length || 38}</small></h3><div class="home-row">${cups.slice(0, 4).join('')}</div><div class="home-row">${cups.slice(4, 8).join('')}</div></div>`;
    if (window.TrophyRoom && window.Wallet && Wallet.S && TrophyRoom.cardIn(d, fig));
    else
      d.addEventListener('click', () => {
        const h = [...v.querySelectorAll('h2.gnw-ah')].find(e => /Achievements/.test(e.textContent));
        if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    {
      const q = window.TrophyRoom && st.querySelector(':scope>.gss-week');
      (q || st).after(d);
    }
    v.querySelectorAll('.gnw-d').forEach(r => {
      const i = r.querySelector(':scope>i');
      if (!i || i.classList.contains('home-ring')) return;
      const sp = r.querySelector('.gnw-pb>span');
      const p = sp ? parseFloat(sp.style.width) || 0 : r.classList.contains('ok') ? 100 : 0;
      i.classList.add('home-ring');
      i.style.setProperty('--p', p + '%');
    });
  }
  let AC = null,
    NB = null;
  function whoosh() {
    try {
      if (SoundState.muted) return;
      if (!AC) {
        AC = sharedAudio();
        const n = (AC.sampleRate * 0.3) | 0;
        NB = AC.createBuffer(1, n, AC.sampleRate);
        const d = NB.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      }
      if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime + 0.01,
        s = AC.createBufferSource(),
        f = AC.createBiquadFilter(),
        g = AC.createGain();
      s.buffer = NB;
      f.type = 'bandpass';
      f.Q.value = 1.3;
      f.frequency.setValueAtTime(450, t);
      f.frequency.exponentialRampToValueAtTime(2000, t + 0.2);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      s.connect(f);
      f.connect(g);
      g.connect(AC.destination);
      s.start(t);
      s.stop(t + 0.3);
    } catch (e) {
      report(e);
    }
  }
  function wave(v) {
    const f = v.querySelector('.chprompt .chpf');
    if (!f) return;
    f.classList.remove('home-wave');
    void f.offsetWidth;
    f.classList.add('home-wave');
  }
  function deco() {
    pend = false;
    const v = V();
    if (!v) return;
    const list = !!v.querySelector(':scope>.cats');
    const eb = v.querySelector('[data-act=home-edit]');
    const ed = !!(eb && eb.textContent.trim() === 'Done');
    v.classList.toggle('home-sw', list && !ed);
    if (list && !ed)
      v.querySelectorAll(':scope>.tiles3').forEach(r => {
        if (!r.tapsBound) {
          r.tapsBound = 1;
          let q = 0;
          r.addEventListener(
            'scroll',
            () => {
              if (!q) {
                q = 1;
                requestAnimationFrame(() => {
                  q = 0;
                  foc(r);
                });
              }
            },
            { passive: true },
          );
        }
        requestAnimationFrame(() => foc(r));
      });
    const home = !!v.querySelector(':scope>.hc');
    if (home) {
      const seen = new Set();
      v.querySelectorAll(':scope>.tiles3').forEach(r => {
        const ts = [...r.querySelectorAll(':scope>.t3[data-k]')];
        ts.forEach(t => {
          if (seen.has(t.dataset.k)) t.classList.add('home-dup');
          else seen.add(t.dataset.k);
        });
        const left = ts.filter(t => !t.classList.contains('home-dup'));
        if (ts.length && !left.length) {
          r.classList.add('home-dup');
          const h = r.previousElementSibling;
          if (h && h.classList.contains('qph')) h.classList.add('home-dup');
        }
      });
      if (v.querySelector('.home-new')) v.querySelectorAll('.gnfirst').forEach(e => e.classList.add('home-dup'));
    }
    if (v.querySelector(':scope>.gss')) shelf(v);
    const key = home
      ? 'home'
      : list
        ? 'list'
        : v.querySelector(':scope>.gss')
          ? 'stats'
          : ((v.firstElementChild && v.firstElementChild.className) || 'x').toString().split(' ')[0];
    if (!first && key !== last) {
      requestAnimationFrame(() => setTimeout(whoosh)); // the page first, then its sound
      if (home) setTimeout(() => wave(v), 260);
    }
    first = false;
    last = key;
  }
  function arm() {
    const v = V();
    if (!v) {
      setTimeout(arm, 300);
      return;
    }
    /* at once, before the new page is measured and painted, so that the phone works its styles out only once */
    const watch = new MutationObserver(() => {
      deco();
      watch.takeRecords();
    });
    watch.observe(v, { childList: true });
    deco();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
})();
