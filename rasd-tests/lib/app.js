// Loads chosen functions straight out of the app's own index.html, so the tests always run
// the code that ships (no copy that could drift). The app's main script is one big block
// { ... }; its top-level declarations are found with acorn and only the requested ones run,
// in a small sandbox where D (the app's data) and a few helpers are stubs set by the test.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const acorn = require('acorn');

const HTML = path.join(__dirname, '../../rasd-src/android-app/app/src/main/assets/www/index.html');

function decls() {
  const s = fs.readFileSync(HTML, 'utf8');
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g;
  const out = new Map();
  let m;
  while ((m = re.exec(s))) {
    const code = m[2];
    let ast;
    try { ast = acorn.parse(code, { ecmaVersion: 'latest' }); } catch (e) { continue; }
    const body = [];
    for (const st of ast.body) body.push(...(st.type === 'BlockStatement' ? st.body : [st]));
    for (const st of body) {
      if (st.type === 'FunctionDeclaration') out.set(st.id.name, code.slice(st.start, st.end));
      else if (st.type === 'VariableDeclaration') {
        for (const d of st.declarations) {
          if (d.id.type === 'Identifier' && d.init) out.set(d.id.name, 'const ' + code.slice(d.start, d.end) + ';');
        }
      }
    }
  }
  return out;
}

// names: the app functions/constants to load. env: values the code reads (D, accMe, profGet ...).
function load(names, env = {}) {
  const all = decls();
  const missing = names.filter(n => !all.has(n));
  if (missing.length) throw new Error('not found in index.html: ' + missing.join(', '));
  const src = names.map(n => all.get(n)).join('\n') + '\n({' + names.join(',') + '})';
  const ctx = vm.createContext({ ...env });
  return vm.runInContext(src, ctx, { filename: 'index.html (extracted)' });
}

module.exports = { load, decls };
