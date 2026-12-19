// Home page height: the home page must fit the phone's screen with no vertical scrolling,
// also with the shared-sheet row switched on and a "last file" bar showing (Mahmoud's ask,
// Dec 2026). Runs the real index.html in Chrome at common Android screen sizes (the WebView's
// area after the status and navigation bars). Needs Google Chrome (present on GitHub's
// ubuntu runners); without it the test is skipped locally and fails in CI.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const WWW = path.join(__dirname, '..', 'rasd-src', 'android-app', 'app', 'src', 'main', 'assets', 'www');
const TMP = path.join(WWW, '__layout_test.html');

// screens (CSS px) where the page has to fit; 360x568 is an old 16:9 phone where it may not
function sizes() {
  return [[360, 640], [360, 700], [360, 730], [384, 760], [393, 780], [412, 840], [412, 900]];
}

function testPage() {
  let s = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  // the app's code is in js/*.js files that share one global scope: the hook goes in its own
  // script right after the last of them, where D, render() and the rest are already declared
  const last = s.lastIndexOf('<script src="js/');
  assert.ok(last > 0, 'app scripts not found in index.html');
  const end = s.indexOf('</script>', last) + '</script>'.length;
  const hook = `window.__rasdT={home(o){try{const b=document.getElementById('boot');b&&b.remove();const g=document.getElementById('gate');g&&g.remove()}catch(e){}
localStorage.setItem('rasd_cfg',JSON.stringify({shared:!!o.shared}));
D.files=D.files.filter(f=>f.id!=='lt');if(o.last){D.files.push({id:'lt',name:'CW3 KNU Late Sec 1,2 - Level 1 long file name for testing',records:[],created:Date.now(),updated:Date.now()});D.last='lt'}else D.last=null;
view='home';render();const ts=document.querySelector('#app .tiles');
return {sh:document.scrollingElement.scrollHeight,ih:innerHeight,fit:!!document.querySelector('#app .hm.hfit'),ti:ts?ts.style.getPropertyValue('--ti'):'',row:!!document.querySelector('#app .shrow')}}};\n`;
  s = s.slice(0, end) + '\n<script>' + hook + '</script>' + s.slice(end);
  fs.writeFileSync(TMP, s);
}

async function browser() {
  let pw;
  try { pw = require('playwright-core'); } catch (e) { return null; }
  try { return await pw.chromium.launch({ channel: 'chrome' }); } catch (e) { return null; }
}

test('home page fits the screen with no vertical scroll', async (t) => {
  const b = await browser();
  if (!b) {
    if (process.env.CI) assert.fail('Google Chrome is needed for this test in CI');
    t.skip('no Google Chrome here');
    return;
  }
  testPage();
  const bad = [];
  try {
    for (const [w, h] of sizes()) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      // nothing leaves the machine: only the local files load
      await ctx.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
      const page = await ctx.newPage();
      const errs = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.goto(pathToFileURL(TMP).href);
      await page.waitForFunction(() => window.__rasdT, null, { timeout: 15000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      for (const o of [{ shared: true, last: true }, { shared: true, last: false }, { shared: false, last: true }]) {
        const r = await page.evaluate((x) => window.__rasdT.home(x), o);
        const label = `${w}x${h} shared=${o.shared} last=${o.last}`;
        console.log(label, JSON.stringify(r));
        if (o.shared && !r.row) bad.push(`${label}: shared-sheet row missing`);
        if (r.sh > r.ih) bad.push(`${label}: page is ${r.sh}px on a ${r.ih}px screen (scrolls ${r.sh - r.ih}px)`);
      }
      // a roomy screen without the shared row keeps the full-size home page
      if (h >= 840) {
        const r = await page.evaluate(() => window.__rasdT.home({ shared: false, last: false }));
        if (r.fit || r.ti) bad.push(`${w}x${h}: home page was squeezed though it already fit`);
      }
      assert.deepEqual(errs.filter((e) => !/fetch|network|Failed to load|import|firebase/i.test(e)), [], `${w}x${h}: page errors`);
      await ctx.close();
    }
    // a small old phone: no crash, and report what is left to scroll
    const ctx = await b.newContext({ viewport: { width: 360, height: 568 }, isMobile: true });
    await ctx.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(TMP).href);
    await page.waitForFunction(() => window.__rasdT, null, { timeout: 15000 });
    console.log('360x568 (may scroll)', JSON.stringify(await page.evaluate(() => window.__rasdT.home({ shared: true, last: true }))));
    await ctx.close();
    assert.deepEqual(bad, [], 'home page scrolls or changed where it should not');
  } finally {
    await b.close();
    fs.rmSync(TMP, { force: true });
  }
});
