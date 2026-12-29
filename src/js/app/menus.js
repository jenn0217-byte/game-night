(function () {
  const V = () => document.getElementById('view');
  let last = null,
    first = true;
  function keepFocus(element) {
    const rect = element.getBoundingClientRect(),
      c = rect.left + rect.width / 2;
    let best = null,
      nearest = 1e9;
    const boxes = [...element.children].map(child => [child, child.getBoundingClientRect()]);
    for (const [element, b] of boxes) {
      const d = Math.abs(b.left + b.width / 2 - c);
      const k = Math.min(d / (b.width || 1), 1.2);
      element.style.setProperty('--home-s', (1.05 - k * 0.13).toFixed(3));
      if (d < nearest) {
        nearest = d;
        best = element;
      }
    }
    for (const child of element.children) child.classList.toggle('home-f', child === best);
  }
  function shelf(element) {
    const box = element.querySelector(':scope>.gss');
    if (!box || box.classList.contains('gss-gp') || element.querySelector('.home-shelf')) return; // not on one game's own page
    const as = [...element.querySelectorAll('.gnw-a')];
    const ok = as.filter(element => element.classList.contains('ok'));
    const cups = [];
    ok.slice(0, 8).forEach(element =>
      cups.push(
        `<span class="home-cup ok" title="${(element.querySelector('b') || {}).textContent || ''}">${(element.querySelector('i') || {}).textContent || '🏆'}</span>`,
      ),
    );
    while (cups.length < 8) cups.push('<span class="home-cup lk">🏆</span>');
    let fig = '';
    attempt(() => {
      const id = Saved.get('gn2-me');
      fig = window.GNCH && id ? GNCH.full(id, 'happy') : '';
    });
    const sheet = document.createElement('section');
    sheet.className = 'home-shelf';
    sheet.setAttribute('role', 'button');
    sheet.setAttribute('aria-label', 'Trophies, see all');
    sheet.innerHTML = `<div class="home-me">${fig}</div><div class="home-sh"><h3>Trophies<small>${ok.length} of ${as.length || 38}</small></h3><div class="home-row">${cups.slice(0, 4).join('')}</div><div class="home-row">${cups.slice(4, 8).join('')}</div></div>`;
    if (window.TrophyRoom && window.Wallet && Wallet.S && TrophyRoom.cardIn(sheet, fig));
    else
      sheet.addEventListener('click', () => {
        const h = [...element.querySelectorAll('h2.gnw-ah')].find(element => /Achievements/.test(element.textContent));
        if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    {
      const element = window.TrophyRoom && box.querySelector(':scope>.gss-week');
      (element || box).after(sheet);
    }
    element.querySelectorAll('.gnw-d').forEach(element => {
      const box = element.querySelector(':scope>i');
      if (!box || box.classList.contains('home-ring')) return;
      const sp = element.querySelector('.gnw-pb>span');
      const p = sp ? parseFloat(sp.style.width) || 0 : element.classList.contains('ok') ? 100 : 0;
      box.classList.add('home-ring');
      box.style.setProperty('--p', p + '%');
    });
  }
  let audio = null,
    noiseBuffer = null;
  function whoosh() {
    try {
      if (SoundState.muted) return;
      if (!audio) {
        audio = sharedAudio();
        const n = (audio.sampleRate * 0.3) | 0;
        noiseBuffer = audio.createBuffer(1, n, audio.sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let i = 0; i < n; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (audio.state !== 'running') audio.resume();
      const t = audio.currentTime + 0.01,
        source = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        gain = audio.createGain();
      source.buffer = noiseBuffer;
      filter.type = 'bandpass';
      filter.Q.value = 1.3;
      filter.frequency.setValueAtTime(450, t);
      filter.frequency.exponentialRampToValueAtTime(2000, t + 0.2);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.09, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      source.start(t);
      source.stop(t + 0.3);
    } catch (error) {
      report(error);
    }
  }
  function wave(element) {
    const box = element.querySelector('.chprompt .chpf');
    if (!box) return;
    box.classList.remove('home-wave');
    void box.offsetWidth;
    box.classList.add('home-wave');
  }
  function deco() {
    const element = V();
    if (!element) return;
    const list = !!element.querySelector(':scope>.cats');
    const box = element.querySelector('[data-act=home-edit]');
    const ed = !!(box && box.textContent.trim() === 'Done');
    element.classList.toggle('home-sw', list && !ed);
    if (list && !ed)
      element.querySelectorAll(':scope>.tiles3').forEach(element => {
        if (!element.tapsBound) {
          element.tapsBound = 1;
          let q = 0;
          element.addEventListener(
            'scroll',
            () => {
              if (!q) {
                q = 1;
                requestAnimationFrame(() => {
                  q = 0;
                  keepFocus(element);
                });
              }
            },
            { passive: true },
          );
        }
        requestAnimationFrame(() => keepFocus(element));
      });
    const home = !!element.querySelector(':scope>.hc');
    if (home) {
      const seen = new Set();
      element.querySelectorAll(':scope>.tiles3').forEach(element => {
        const ts = [...element.querySelectorAll(':scope>.t3[data-k]')];
        ts.forEach(element => {
          if (seen.has(element.dataset.k)) element.classList.add('home-dup');
          else seen.add(element.dataset.k);
        });
        const left = ts.filter(element => !element.classList.contains('home-dup'));
        if (ts.length && !left.length) {
          element.classList.add('home-dup');
          const sibling = element.previousElementSibling;
          if (sibling && sibling.classList.contains('qph')) sibling.classList.add('home-dup');
        }
      });
      if (element.querySelector('.home-new'))
        element.querySelectorAll('.gnfirst').forEach(element => element.classList.add('home-dup'));
    }
    if (element.querySelector(':scope>.gss')) shelf(element);
    const key = home
      ? 'home'
      : list
        ? 'list'
        : element.querySelector(':scope>.gss')
          ? 'stats'
          : ((element.firstElementChild && element.firstElementChild.className) || 'x').toString().split(' ')[0];
    if (!first && key !== last) {
      requestAnimationFrame(() => setTimeout(whoosh)); // the page first, then its sound
      if (home) setTimeout(() => wave(element), 260);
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
