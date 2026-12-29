// 140 labels ask for Nunito, which was never loaded (Arial showed). Same name, app font.
(() => {
  attempt(() => {
    let t = '';
    for (const styleSheet of document.styleSheets) {
      let R;
      try {
        R = styleSheet.cssRules;
      } catch (_) {
        continue;
      }
      for (const element of R)
        if (element.type === 5 && /Fredoka/.test(element.style.getPropertyValue('font-family')))
          t += element.cssText.replace(/font-family:\s*[^;]+;/, 'font-family:Nunito;');
    }
    if (t) {
      const style = document.createElement('style');
      style.id = 'wk4font';
      style.textContent = t;
      document.head.appendChild(style);
      ['800 12px Nunito', '600 12px Nunito'].forEach(f => document.fonts.load(f));
    }
  });
})();
