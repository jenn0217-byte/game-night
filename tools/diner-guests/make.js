/*
 * Takes the pictures of the guests of Diner Rush: node tools/diner-guests/make.js [kind ...]
 * Writes one PNG per kind to the folder in OUT (default: the temporary folder). pack.py turns them into gi/diner/*.webp.
 */
const fs = require('fs'),
  path = require('path'),
  { start } = require('../../tests/helpers/app');
(async () => {
  const out = process.env.OUT || require('os').tmpdir(),
    kinds = process.argv.slice(2),
    app = await start(),
    page = await app.open({ paint: true });
  page.setDefaultTimeout(0);
  for (const file of ['dressed.js', 'sheet.js', '../diner-art/stage.js', '../diner-art/furniture.js'])
    await page.evaluate(fs.readFileSync(path.join(__dirname, file), 'utf8'));
  for (const kind of kinds.length
    ? kinds
    : [
        'lady',
        'teen',
        'senior',
        'biz',
        'lady-2',
        'teen-2',
        'senior-2',
        'biz-2',
        'book',
        'phone',
        'big',
        'vip',
        'critic',
        'book-2',
        'phone-2',
        'big-2',
        'vip-2',
      ]) {
    const url = await page.evaluate(kind => dinerGuestSheet(kind), kind);
    fs.writeFileSync(path.join(out, 'guests-' + kind + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    if (['lady', 'teen', 'senior'].includes(kind))
      fs.writeFileSync(
        path.join(out, `heads-${kind}.json`),
        JSON.stringify(await page.evaluate(() => dinerGuestHeads)),
      );
    console.log(kind);
  }
  await app.close();
  process.exit();
})();
