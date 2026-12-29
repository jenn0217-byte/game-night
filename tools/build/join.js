// Reads src/ and joins the files of a list into one script
'use strict';
const fs = require('fs'),
  path = require('path');
const SRC = path.join(__dirname, '../../src');
const read = file => fs.readFileSync(path.join(SRC, file), 'utf8');
const listed = file => read(file).split('\n').filter(Boolean);

/* A list names files in the order they run. Files between ( and ) are one part that keeps its names to itself;
   NAME = ( also hands what that part returns to the files after it. { and } do the same inside a part. */
const SCOPES = { '(': '(() => {', ')': '})();', '{': '{', '}': '}' };
const textOf = line => SCOPES[line] || (line.endsWith(' = (') ? `const ${line}() => {` : read(`js/${line}.js`));
const joinFiles = lines => lines.map(textOf).join('\n');

/* The files of the app share one scope. Files under before/ run before that scope opens. */
const isEarly = line => line.startsWith('before/');
function appScript() {
  const lines = listed('app-files.txt');
  return `${joinFiles(lines.filter(isEarly))}(function(){${joinFiles(lines.filter(line => !isEarly(line)))}})();\n`;
}

module.exports = { read, listed, textOf, joinFiles, isEarly, appScript };
