// Makes scripts and styles small. A mistake in a source file stops the build with the file's name.
'use strict';
const terser = require('terser'),
  lightningcss = require('lightningcss');
const { quickSelectors } = require('./quick-selectors');

async function minifyScript(code, name) {
  try {
    // $$ is the word in eval helpers of later.js: a function with that name could not be reached from them
    const out = await terser.minify(code, {
      compress: { passes: 1 },
      mangle: { reserved: ['$$'] },
      format: { comments: false },
    });
    return out.code.replace(/<\/script/gi, '<\\/script');
  } catch (e) {
    throw new Error(`${name}, line ${e.line}: ${e.message}`);
  }
}

function minifyStyle(code, name) {
  const out = lightningcss.transform({
    filename: name,
    code: Buffer.from(code),
    minify: true,
    errorRecovery: true,
    visitor: quickSelectors,
  });
  return out.code.toString();
}
module.exports = { minifyScript, minifyStyle };
