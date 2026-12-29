// A small file server for the app. `npm start` uses it for playing locally, the tests start one of their own.
'use strict';
const http = require('http'),
  fs = require('fs'),
  path = require('path');

const ROOT = path.join(__dirname, '../..');
const TYPES = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  webmanifest: 'application/json',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  wasm: 'application/wasm',
};

function serve(port = 0) {
  const server = http.createServer((req, res) => {
    let file;
    try {
      file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/one-phone\//, '/tv3d/'));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (file.endsWith(path.sep)) file += 'index.html';
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(done => server.listen(port, '127.0.0.1', () => done(server)));
}
module.exports = { serve };

if (require.main === module)
  serve(+process.argv[2] || 8080).then(s => console.log(`Lavi Games: http://127.0.0.1:${s.address().port}/`));
