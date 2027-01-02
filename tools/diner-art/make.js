/*
 * Takes the pictures of the room and everything in it for Diner Rush: node tools/diner-art/make.js [set ...]
 * A set is `common`, `icons`, a restaurant (0 to 4) or the look of a room (room-0 to room-4, room-mint ...).
 * Writes one folder of PNGs per set to OUT (default: the temporary folder). pack.py puts them into gi/diner/.
 */
const fs = require('fs'),
  path = require('path'),
  { start } = require('../../tests/helpers/app');
(async () => {
  const out = process.env.OUT || require('os').tmpdir(),
    looks = ['0', '1', '2', '3', '4', 'mint', 'berry', 'sunny', 'night'],
    sets = process.argv.slice(2),
    app = await start(),
    page = await app.open({ paint: true });
  page.setDefaultTimeout(0);
  page.on('pageerror', error => console.log(String(error)));
  for (const file of ['stage.js', 'furniture.js', 'objects.js', 'room.js', 'icons.js'])
    await page.evaluate(fs.readFileSync(path.join(__dirname, file), 'utf8'));
  for (const set of sets.length
    ? sets
    : ['common', 'icons', '0', '1', '2', '3', '4', ...looks.map(name => 'room-' + name)]) {
    if (set === 'icons') {
      const icons = await page.evaluate(() => dinerIconPictures()),
        folder = path.join(out, 'art-icons');
      fs.mkdirSync(folder, { recursive: true });
      for (const [name, url] of Object.entries(icons))
        fs.writeFileSync(path.join(folder, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
      console.log(set);
      continue;
    }
    const room = /^room-(.+)$/.exec(set),
      pictures = await page.evaluate(
        ([set, room]) => (room ? dinerRoomPictures(room) : dinerPictures(set)),
        [set, room && room[1]],
      ),
      folder = path.join(out, 'art-' + set),
      places = {};
    fs.mkdirSync(folder, { recursive: true });
    for (const [name, { url, left, top }] of Object.entries(pictures)) {
      fs.writeFileSync(path.join(folder, name + '.png'), Buffer.from(url.split(',')[1], 'base64'));
      places[name] = [left, top];
    }
    fs.writeFileSync(path.join(folder, 'places.json'), JSON.stringify(places));
    console.log(set);
  }
  await app.close();
  process.exit();
})();
