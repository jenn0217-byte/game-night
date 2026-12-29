// Looks for mistakes with ESLint: npm run lint
// The files in src/ share one scope, so they are checked joined together and each problem is traced back to its file.
'use strict';
const fs = require('fs'),
  path = require('path');
const { ESLint } = require('eslint'),
  { parse } = require('acorn'),
  globals = require('globals');
const { read, listed, textOf, isEarly } = require('./build/join');

const RULES = {
  'no-undef': 'error',
  'no-const-assign': 'error',
  'no-dupe-keys': 'error',
  'no-dupe-else-if': 'error',
  'no-duplicate-case': 'error',
  'no-func-assign': 'error',
  'no-redeclare': ['error', { builtinGlobals: false }],
  'no-self-assign': 'error',
  'no-self-compare': 'error',
  'no-unreachable': 'error',
  'no-unsafe-finally': 'error',
  'no-unused-vars': ['error', { vars: 'local', args: 'none', caughtErrors: 'none' }],
  'use-isnan': 'error',
  'valid-typeof': 'error',
};

/* Names made by files from elsewhere. */
const OUTSIDE = ['firebase', 'qrcode', 'planck', 'LaviJoin', 'LaviAcct', 'LaviFind', 'module', 'TV3D_V'];

/* Names that only the big screen has. Scripts that run on both look for them first. */
const BIG_SCREEN = ['CH', 'L', 'PP', 'BallMaker', 'ScreenCode', 'CrowdMoments', 'PhoneMotion', 'arcadePartyScreen'];

/* Folders whose scripts are used as they are. tv3d/srv/ is left out: a tool writes it. */
const FOLDERS = ['app', 'join', 'c3d/games', 'golf3d', 'tennis3d', 'island', 'tv3d', 'tv3d/ui'];
const ROOT = path.join(__dirname, '..');
const isModule = code => /(^|;|\})\s*(import|export)[\s{*]/m.test(code);
/* A script that a tool of the big screen wrote, made small. It is checked over there, where it is written. */
const isSmallCopy = ({ code }) => code.split('\n').some(line => line.length > 5000);

/* One script and, for each of its lines, the file and line that it came from */
function join(lines, open = '', close = '') {
  const code = [],
    from = [];
  const add = (text, file) =>
    text.split('\n').forEach((line, i) => (code.push(line), from.push([`src/js/${file}.js`, i + 1])));
  if (open) add(open, 'open');
  for (const line of lines) add(textOf(line), line);
  if (close) add(close, 'close');
  return { code: code.join('\n'), from };
}

function plainFile(file) {
  const code = fs.readFileSync(path.join(ROOT, file), 'utf8');
  return { code, from: code.split('\n').map((line, i) => [file, i + 1]) };
}
const plainFiles = () =>
  FOLDERS.flatMap(folder =>
    fs
      .readdirSync(path.join(ROOT, folder))
      .filter(f => f.endsWith('.js'))
      .map(f => plainFile(`${folder}/${f}`)),
  );

/* Every script may use the names that another script makes: window.Name = ..., or a name at the top of the script */
function sharedNames(codes) {
  const names = Object.fromEntries([...OUTSIDE, ...BIG_SCREEN].map(name => [name, 'readonly']));
  const add = pattern => {
    if (pattern?.type === 'Identifier') names[pattern.name] = 'writable';
    else if (pattern?.type === 'ObjectPattern') pattern.properties.forEach(p => add(p.value));
  };
  for (const code of codes) {
    for (const [, name] of code.matchAll(/\b(?:window|W)\.([\w$]+)\s*=[^=]/g)) names[name] = 'writable';
    for (const node of parse(code, { ecmaVersion: 'latest', sourceType: isModule(code) ? 'module' : 'script' }).body)
      (node.declarations || [node]).forEach(d => add(d.id));
  }
  return names;
}

async function lint() {
  const app = listed('app-files.txt').filter(line => !line.startsWith('vendor/'));
  const single = [...read('index.html').matchAll(/<!-- js (\S+) -->/g)]
    .map(([, file]) => file)
    .filter(file => !file.startsWith('vendor/'));
  const scripts = [
    ...app.filter(isEarly).map(line => join([line])),
    join(
      app.filter(line => !isEarly(line)),
      '(function () {',
      '})();',
    ),
    ...single.map(file => join(file.endsWith('.txt') ? listed('js/' + file) : [file.replace(/\.js$/, '')])),
    ...plainFiles(),
  ];
  const names = { ...globals.browser, ...sharedNames(scripts.map(s => s.code)) };
  const checker = sourceType =>
    new ESLint({
      overrideConfigFile: true,
      overrideConfig: {
        languageOptions: { sourceType, globals: names },
        linterOptions: { reportUnusedDisableDirectives: 'off' },
        rules: RULES,
      },
    });
  const script = checker('script'),
    module = checker('module');
  const problems = [];
  for (const { code, from } of scripts.filter(s => !isSmallCopy(s)))
    for (const { messages } of await (isModule(code) ? module : script).lintText(code))
      for (const m of messages) {
        const [file, line] = from[m.line - 1];
        problems.push(`${file}:${line}  ${m.message}  (${m.ruleId})`);
      }
  return problems;
}

lint().then(problems => {
  problems.forEach(line => console.log(line));
  console.log(problems.length ? `${problems.length} problems` : 'No problems');
  process.exitCode = problems.length ? 1 : 0;
});
