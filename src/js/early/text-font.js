/* 140 labels ask for Nunito, which was never loaded (Arial showed). Same name, app font. */ (() => {
  try {
    let t = '';
    for (const s of document.styleSheets) {
      let R;
      try {
        R = s.cssRules;
      } catch (_) {
        continue;
      }
      for (const r of R)
        if (r.type === 5 && /Fredoka/.test(r.style.getPropertyValue('font-family')))
          t += r.cssText.replace(/font-family:\s*[^;]+;/, 'font-family:Nunito;');
    }
    if (t) {
      const e = document.createElement('style');
      e.id = 'wk4font';
      e.textContent = t;
      document.head.appendChild(e);
      ['800 12px Nunito', '600 12px Nunito'].forEach(f => document.fonts.load(f));
    }
  } catch (e) {
    report(e);
  }
})();
