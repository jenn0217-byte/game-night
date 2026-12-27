// Puts src/ together into the one page that players download: node tools/build.js [out file]
'use strict';
const fs = require('fs'), path = require('path');
const { minifyScript, minifyStyle } = require('./build/minify');
const { sendGamesLater } = require('./build/later');

const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');
const read = file => fs.readFileSync(path.join(SRC, file), 'utf8');

/* The files of the app share one scope: src/app-files.txt lists them in the order they run.
   Files under before/ run before that scope opens. */
function appScript() {
  const files = read('app-files.txt').split('\n').filter(Boolean);
  const join = list => list.map(name => read(`js/${name}.js`)).join('');
  const early = files.filter(name => name.startsWith('before/')), app = files.filter(name => !name.startsWith('before/'));
  return `${join(early)}(function(){${join(app)}})();\n`;
}

/* <!-- css x.css -->, <!-- js x.js --> and <!-- app --> in src/index.html become the files they name */
async function assemble() {
  const parts = read('index.html').split(/<!-- (css|js|app)(?: (\S+))? -->\n/);
  let page = parts[0];
  for (let i = 1; i < parts.length; i += 3) {
    const [kind, file, after] = [parts[i], parts[i + 1], parts[i + 2]];
    if (kind === 'css') page += `<style data-css="${file}">${minifyStyle(read('css/' + file), file)}</style>`;
    else page += `<script>${await minifyScript(kind === 'app' ? appScript() : read('js/' + file), file || 'app')}</script>`;
    page += after;
  }
  return page;
}

async function build({ split = true } = {}) {
  const version = read('version.txt').trim();
  // phones and the health page look for GN_VER='number' to notice an update; the squeezed code has shorter names, so it is said again
  const page = (await assemble()).replace('"__VERSION__"', `'${version}'`).trimEnd() + `\n<!-- GN_VER='${version}' -->\n`;
  if (/<!-- (css|js|app)\b|__VERSION__/.test(page)) throw new Error('src/index.html names something that was not filled in');
  if (!split) return page;
  return sendGamesLater(page, JSON.parse(fs.readFileSync(path.join(__dirname, 'build/used-later.json'), 'utf8')));
}

module.exports = { build };
if (require.main === module) build().then(page => {
  const out = process.argv[2] || path.join(ROOT, 'index.html');
  fs.writeFileSync(out, page);
  console.log(`${out}: ${(page.length / 1e6).toFixed(1)} MB`);
});
