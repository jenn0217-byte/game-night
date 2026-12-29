// report(error) is the shared way to note an error (report.js). A page part that names something of its own "report"
// would catch those calls instead: in the one-phone games an error once sent the end result.
'use strict';
const { test } = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path');

const FOLDER = path.join(__dirname, '..'),
  OWN_REPORT = /\bfunction\s+report\s*\(|\b(?:const|let|var)\s+report\b|,\s*report\s*=/;

test('no file has a report of its own', () => {
  const files = ['tv3d', 'golf3d', 'tennis3d', 'island', 'c3d', 'src/js'].flatMap(folder =>
    fs
      .readdirSync(path.join(FOLDER, folder), { recursive: true })
      .filter(f => f.endsWith('.js'))
      .map(f => path.join(folder, f)),
  );
  assert.ok(files.length > 100);
  assert.deepEqual(
    files.filter(f => OWN_REPORT.test(fs.readFileSync(path.join(FOLDER, f), 'utf8'))),
    [],
  );
});
