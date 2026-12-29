// Puts src/ together into the one page that players download: node tools/build.js [out file]
'use strict';
const fs = require('fs'),
  path = require('path');
const { read, listed, joinFiles, appScript } = require('./build/join');
const { minifyScript, minifyStyle } = require('./build/minify');
const { sendGamesLater } = require('./build/later');

const ROOT = path.join(__dirname, '..');

const script = file => (file.endsWith('.txt') ? joinFiles(listed('js/' + file)) : read('js/' + file));

/* <!-- css x.css -->, <!-- js x.js --> and <!-- app --> in src/index.html become the files they name; x.txt is a list of files */
async function assemble() {
  const parts = read('index.html').split(/<!-- (css|js|app)(?: (\S+))? -->\n/);
  let page = parts[0];
  for (let i = 1; i < parts.length; i += 3) {
    const [kind, file, after] = [parts[i], parts[i + 1], parts[i + 2]];
    if (kind === 'css') page += `<style data-css="${file}">${minifyStyle(read('css/' + file), file)}</style>`;
    else page += `<script>${await minifyScript(kind === 'app' ? appScript() : script(file), file || 'app')}</script>`;
    page += after;
  }
  return page;
}

async function build({ split = true } = {}) {
  const version = read('version.txt').trim();
  // phones and the health page look for GN_VER='number' to notice an update; the squeezed code has shorter names, so it is said again
  const page =
    (await assemble()).replaceAll('"__VERSION__"', `'${version}'`).trimEnd() + `\n<!-- GN_VER='${version}' -->\n`;
  if (/<!-- (css|js|app)\b|__VERSION__/.test(page))
    throw new Error('src/index.html names something that was not filled in');
  if (!split) return page;
  return sendGamesLater(page, JSON.parse(fs.readFileSync(path.join(__dirname, 'build/used-later.json'), 'utf8')));
}

/* Games that open in a page of their own (tv3d/) draw bought bags, darts, pawns and mallets with the shop's own drawing code */
const shopLooks = async () =>
  '/* Made by tools/build.js from src/js/app/shop-items-in-games.js. Do not edit here. */\n' +
  (await minifyScript(read('js/app/shop-items-in-games.js'), 'shop-items-in-games.js'));

module.exports = { build, shopLooks };
if (require.main === module)
  Promise.all([build(), shopLooks()]).then(([page, looks]) => {
    const out = process.argv[2] || path.join(ROOT, 'index.html');
    fs.writeFileSync(out, page);
    if (!process.argv[2]) fs.writeFileSync(path.join(ROOT, 'tv3d/shop-looks.js'), looks);
    console.log(`${out}: ${(page.length / 1e6).toFixed(1)} MB`);
  });
