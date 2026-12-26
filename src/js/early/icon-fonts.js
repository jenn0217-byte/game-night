try {
  for (const f of ['Fredoka', 'HU Body'])
    document.fonts.add(
      new FontFace(f, 'url(gl/lavipic.woff2?v=1)', {
        weight: '300 700',
        display: 'swap',
        unicodeRange: 'U+200D,U+FE0F,U+2190-21FF,U+2300-23FF,U+25A0-27BF,U+2B00-2BFF,U+1F000-1FAFF',
      }),
    );
  document.fonts.add(
    new FontFace('HU Display', 'url(gl/lavipic.woff2?v=1)', {
      display: 'swap',
      unicodeRange: 'U+200D,U+FE0F,U+2190-21FF,U+2300-23FF,U+25A0-27BF,U+2B00-2BFF,U+1F000-1FAFF',
    }),
  );
} catch (e) {
  report(e);
}
