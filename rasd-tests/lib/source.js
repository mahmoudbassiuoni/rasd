// The app's page as one text: index.html with css/app.css and the js/*.js files put back inline,
// in the order index.html loads them. Tests that read the app's code use this, so they keep
// working now that the code lives in several files (Rasd 1.5.8).
'use strict';
const fs = require('fs');
const path = require('path');

const WWW = path.join(__dirname, '../../rasd-src/android-app/app/src/main/assets/www');

function appSource() {
  let s = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  s = s.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, f) => '<style>\n' + fs.readFileSync(path.join(WWW, f), 'utf8') + '</style>');
  s = s.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => '<script>\n' + fs.readFileSync(path.join(WWW, f), 'utf8') + '</script>');
  return s;
}

// the script tags of the app's own files, in load order
function appScripts() {
  const s = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  return [...s.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map((m) => m[1]);
}

module.exports = { WWW, appSource, appScripts };
