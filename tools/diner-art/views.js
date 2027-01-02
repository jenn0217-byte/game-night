/*
 * Small pictures of the five restaurants and the four styles for the menus of Diner Rush, drawn by the game itself:
 * node tools/diner-art/views.js, after the rooms are packed. Writes OUT/art-views, pack.py makes them one sheet.
 */
const fs = require('fs'),
  path = require('path'),
  { start } = require('../../tests/helpers/app'),
  LOOKS = ['0', '1', '2', '3', '4', 'mint', 'berry', 'sunny', 'night'];
(async () => {
  const folder = path.join(process.env.OUT || require('os').tmpdir(), 'art-views'),
    app = await start(),
    page = await app.open({ paint: true });
  fs.mkdirSync(folder, { recursive: true });
  await page.evaluate(() => {
    const button = document.createElement('button');
    Object.assign(button.dataset, { act: 'new', k: 'diner' });
    document.body.append(button);
    button.click();
    button.remove();
  });
  await page.waitForSelector('canvas.diner-scene', { state: 'attached' });
  await page.evaluate(() => Object.defineProperty(window, 'devicePixelRatio', { value: 3 }));
  /* the first time round every room is asked for, the second time they are there */
  for (const look of [...LOOKS, ...LOOKS]) {
    await page.evaluate(look => {
      document.querySelectorAll('canvas.diner-scene').forEach(canvas => canvas.remove());
      const canvas = document.createElement('canvas');
      canvas.className = 'diner-scene';
      canvas.style.cssText = 'position:fixed;left:0;top:0;width:240px;height:160px;z-index:99;display:block';
      canvas.dataset.restaurant = look;
      if (isNaN(look)) canvas.dataset.style = look;
      document.body.append(canvas);
    }, look);
    await page.waitForTimeout(1200);
    const url = await page.evaluate(() => {
      const canvas = document.querySelector('canvas.diner-scene'),
        small = Object.assign(document.createElement('canvas'), { width: 252, height: 168 }),
        ctx = small.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      /* the counter and a table, large enough to know the place on a small button */
      ctx.drawImage(
        canvas,
        canvas.width * 0.27,
        canvas.height * 0.27,
        canvas.width * 0.73,
        canvas.height * 0.73,
        0,
        0,
        252,
        168,
      );
      return small.toDataURL('image/png');
    });
    fs.writeFileSync(path.join(folder, look + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('views');
  await app.close();
  process.exit();
})();
