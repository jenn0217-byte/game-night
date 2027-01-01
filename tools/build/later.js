// The menu's code goes first in the page and the games' code last, so on a slow connection the menu
// shows while the games are still arriving. A function that the menu never uses is replaced by a short
// stand-in that fetches the real one from the end of the page the first time it is called.
// Which functions and style rules can wait is listed in used-later.json, by fingerprint.
'use strict';
const crypto = require('crypto'),
  fs = require('fs'),
  path = require('path');
const acorn = require('acorn'),
  terser = require('terser');
const { fingerprint, rules } = require('./css-rules');

const SMALLEST = 300; // functions shorter than this always stay
const SMALLEST_SCOPE = 3000; // so do those in a self-calling function shorter than this
const BIG_SCRIPT = 30000; // only scripts longer than this are split
const PACKS = 24; // the later code comes in this many pieces
const BETWEEN = '\x01',
  SPLIT_TAG = '\x02'; // characters that never appear in the code itself
const PARSER = { ecmaVersion: 2025, sourceType: 'script' };

const isFunction = node => /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(node.type);
const isNode = value => value && typeof value === 'object';
const md5 = text => crypto.createHash('md5').update(text).digest('hex');
const children = node =>
  Object.keys(node)
    .filter(key => !/^(type|start|end|raw)$/.test(key) && isNode(node[key]))
    .map(key => [key, node[key]]);

/* the same function keeps its fingerprint when only its variable names change */
function functionFingerprint(fn) {
  const words = [];
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isNode(node) || !node.type) return;
    if (node.type === 'Literal') words.push('L' + (node.raw || node.value));
    else if (node.type === 'TemplateElement') words.push('T' + node.value.raw);
    else if (node.type === 'MemberExpression' && !node.computed) words.push('.' + node.property.name);
    else if (node.type === 'Property' && !node.computed && node.key.type === 'Identifier' && !node.shorthand)
      words.push(':' + node.key.name);
    children(node).forEach(([, child]) => walk(child));
  })(fn);
  return md5(words.join('\0')).slice(0, 14);
}

/* does the function use something that a stand-in cannot pass on? */
function cannotMove(fn) {
  let blocked = false,
    ownThis = false;
  (function walk(node, inner) {
    if (Array.isArray(node)) return node.forEach(child => walk(child, inner));
    if (!isNode(node) || !node.type) return;
    if (node.type === 'Super' || (node.type === 'MetaProperty' && !inner)) blocked = true;
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'eval')
      blocked = true;
    if (
      node.type === 'MemberExpression' &&
      !node.computed &&
      node.property.name === 'callee' &&
      node.object.name === 'arguments'
    )
      blocked = true;
    if (!inner && (node.type === 'ThisExpression' || (node.type === 'Identifier' && node.name === 'arguments')))
      ownThis = true;
    const deeper = inner || (node !== fn && /^Function/.test(node.type));
    children(node).forEach(([, child]) => walk(child, deeper));
  })(fn, false);
  return blocked || (fn.type === 'ArrowFunctionExpression' && ownThis);
}

const declaresBlockNames = body =>
  body.some(
    s => /^(Class|Function)Declaration$/.test(s.type) || (s.type === 'VariableDeclaration' && s.kind !== 'var'),
  );

/* places whose variables a stand-in's scope could not see */
function hidesNames(node) {
  const lexical = d => d && d.type === 'VariableDeclaration' && d.kind !== 'var';
  return (
    (node.type === 'ForStatement' && lexical(node.init)) ||
    (/^For(In|Of)Statement$/.test(node.type) && lexical(node.left)) ||
    (node.type === 'CatchClause' && node.param) ||
    /^(SwitchStatement|ClassBody|WithStatement)$/.test(node.type)
  );
}

class Splitter {
  constructor(waiting) {
    this.waiting = new Set(waiting);
    this.later = [];
    this.scopes = 0;
  }

  split(code) {
    this.code = code;
    this.edits = [];
    this.scope(acorn.parse(code, PARSER).body, 'var', true);
    this.edits.sort((a, b) => a.start - b.start || a.end - b.end);
    let out = '',
      at = 0;
    for (const { start, end, text } of this.edits) {
      out += code.slice(at, start) + text;
      at = end;
    }
    out += code.slice(at);
    acorn.parse(out, PARSER);
    return out;
  }

  /* one list of statements; `reach` is the name of its helper that runs later code inside this scope */
  scope(body, kind, wholeFile) {
    let reach = null;
    const helper = () => {
      if (reach) return reach;
      reach = '$lz' + this.scopes++;
      const directives = body.filter((s, i) => s.directive && body.slice(0, i).every(x => x.directive));
      const start = directives.length ? directives.at(-1).end : body.length ? body[0].start : 0;
      /* its own name is long on purpose: a short one can also be the name that minify.js gives to a function of the
         app, and the code that comes later would then find itself instead of that function */
      this.edits.push({
        start,
        end: start,
        text: `${directives.length ? ';' : ''}${kind} ${reach}=codeForLater=>eval(codeForLater);`,
      });
      return reach;
    };
    this.walk(body, {}, false, wholeFile, helper);
  }

  walk(node, parent, hidden, wholeFile, helper) {
    if (Array.isArray(node)) return node.forEach(child => this.walk(child, parent, hidden, wholeFile, helper));
    if (!isNode(node) || !node.type) return;
    if (isFunction(node)) return this.function(node, parent, hidden, wholeFile, helper);
    if (node.type === 'BlockStatement' && declaresBlockNames(node.body)) {
      if (!hidden && !wholeFile) return this.scope(node.body, 'const', false);
      hidden = true;
    }
    if (hidesNames(node)) hidden = true;
    children(node).forEach(([, child]) => this.walk(child, node, hidden, wholeFile, helper));
  }

  function(fn, parent, hidden, wholeFile, helper) {
    const length = fn.end - fn.start,
      callsItself = parent.type === 'CallExpression' && parent.callee === fn;
    if (callsItself && !fn.async && !fn.generator && fn.body.type === 'BlockStatement' && length > SMALLEST_SCOPE)
      return this.scope(fn.body.body, 'var', false);
    if (length < SMALLEST || hidden || wholeFile) return;
    if (/^(Method|Property)Definition$/.test(parent.type) || (parent.type === 'Property' && parent.kind !== 'init'))
      return;
    if (cannotMove(fn) || !this.waiting.has(functionFingerprint(fn))) return;
    const method = parent.type === 'Property' && parent.method;
    if (method && (fn.async || fn.generator)) return;
    const id = this.later.length,
      call = `(${helper()}[${id}]||loadLater(${id},${helper()}))`;
    const standIn = fn.type === 'ArrowFunctionExpression' ? this.arrow(fn, call) : this.plain(fn, call, method);
    this.edits.push({ start: fn.start, end: fn.end, text: standIn.stub });
    this.later.push(standIn.real);
  }

  arrow(fn, call) {
    const simple = fn.params.every(p => p.type === 'Identifier'),
      names = fn.params.map((_, i) => '$' + i).join();
    return {
      real: `(${this.code.slice(fn.start, fn.end)})`,
      stub: simple ? `(${names})=>${call}(${names})` : `(...$r)=>${call}(...$r)`,
    };
  }

  plain(fn, call, method) {
    const count = fn.params.findIndex(p => p.type !== 'Identifier'),
      names = fn.params
        .slice(0, count < 0 ? undefined : count)
        .map((_, i) => '$' + i)
        .join();
    const from = this.code.indexOf('(', fn.id ? fn.id.end : fn.start),
      ownName = fn.id && fn.type === 'FunctionExpression' ? ' ' + fn.id.name : '';
    const head = method ? '' : 'function' + (fn.id ? ' ' + fn.id.name : '');
    return {
      real: `(${fn.async ? 'async ' : ''}function${fn.generator ? '*' : ''}${ownName}${this.code.slice(from, fn.end)})`,
      stub: `${head}(${names}){return ${call}.apply(this,arguments)}`,
    };
  }
}

/* style rules the menu does not use: the full style blocks come at the end and take the same places */
function splitStyles(page, waiting) {
  const wait = new Set(waiting),
    full = [],
    menuFonts = [],
    laterFonts = [];
  const rest = page.replace(/<style([^>]*)>([^]*?)<\/style>/g, (all, attributes, css) => {
    css = css.replace(/@font-face\{[^{}]*url\(["']?data:[^{}]*\}/g, font => {
      (/font-family:"?(HU Display|HU Body|PS2P|PixSans)/.test(font) ? laterFonts : menuFonts).push(font);
      return '';
    });
    let cut = 0;
    const now = rule => {
      if (!wait.has(fingerprint(rule))) return true;
      cut++;
      return false;
    };
    const kept = rules(css)
      .map(rule => {
        if (/^@(media|supports)/.test(rule)) {
          const open = rule.indexOf('{') + 1,
            inside = rules(rule.slice(open, -1)).filter(now);
          return inside.length ? rule.slice(0, open) + inside.join('') + '}' : '';
        }
        return rule[0] === '@' || now(rule) ? rule : '';
      })
      .join('');
    if (!cut || css.length - kept.length <= 400) return `<style${attributes}>${css}</style>`;
    full.push(css);
    return `<style${attributes} data-lz="${full.length - 1}">${kept}</style>`;
  });
  return { page: rest, full, menuFonts: menuFonts.join(''), laterFonts: laterFonts.join('') };
}

/* about equal pieces, in order */
function pack(functions) {
  const size = Math.ceil(functions.reduce((sum, text) => sum + text.length, 0) / PACKS),
    packs = [];
  let current = [],
    length = 0;
  functions.forEach((text, id) => {
    current.push(`${id}:${text.replace(/<(?=!--|\/?script)/gi, '<' + SPLIT_TAG)}`);
    length += text.length;
    if (length > size) {
      packs.push(current.join(BETWEEN));
      current = [];
      length = 0;
    }
  });
  if (current.length) packs.push(current.join(BETWEEN));
  return packs;
}

async function sendGamesLater(page, waiting) {
  const splitter = new Splitter(waiting.js);
  page = page.replace(/<script>([^]*?)<\/script>/g, (all, code) =>
    code.length > BIG_SCRIPT ? `<script>${splitter.split(code)}</script>` : all,
  );
  const styles = splitStyles(page, waiting.css);
  page = styles.page.split('import((window.models3dRoot||"/")+"games/gn3d.js")').join('loadFigures()'); // 3D starts once the page is complete

  splitter.later.forEach(text => new Function('return ' + text)); // each has to work by itself
  const packs = pack(splitter.later),
    id = md5(packs.join(BETWEEN)).slice(0, 10);
  if (/[\x01\x02\r]/.test(splitter.later.join('')) || /<\/script|<!--|[\x01\r]/i.test(styles.full.join('')))
    throw new Error('a character that the page uses as a separator is in the code');

  const loader = (await terser.minify(fs.readFileSync(path.join(__dirname, 'loader.js'), 'utf8'))).code.replace(
    '__BUILD__',
    id,
  );
  /* inside a template they are not part of the page: their arrival gives the phone nothing to lay out again */
  const tail =
    `<script>menuArrived()</script><template id="gnlz"><script type="text/plain" id="gnlzs" data-b="${id}">${styles.full.join(BETWEEN)}</script>` +
    packs.map((text, i) => `<script type="text/plain" id="gnlz${i}">${text}</script>`).join('') +
    `</template><style>${styles.laterFonts}</style><script>restArrived()</script>`;
  page = page.replace('<head>', () => `<head><script>${loader}</script><style>${styles.menuFonts}</style>`);
  const end = page.lastIndexOf('</body>');
  return page.slice(0, end) + tail + page.slice(end);
}
/* every function in a script, with its fingerprint */
function functionsIn(code) {
  const found = [];
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isNode(node) || !node.type) return;
    if (isFunction(node)) found.push({ text: code.slice(node.start, node.end), print: functionFingerprint(node) });
    children(node).forEach(([, child]) => walk(child));
  })(acorn.parse(code, PARSER));
  return found;
}
module.exports = { sendGamesLater, functionsIn, SMALLEST };
