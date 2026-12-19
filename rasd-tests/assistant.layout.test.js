// Rasd assistant in a real phone-sized Chrome (Mahmoud's ask, Dec 2026, 1.5.5):
// - message sides follow the app language: Arabic = his messages on the right and replies on the left,
//   English = his messages on the left and replies on the right;
// - the assistant uses Daftari's assistant icons (history, new chat, close, send, copy, time);
// - a reply streams in fast, and a model that hangs is dropped for the next one instead of waiting.
// Google is never called: its answers are made up here. Needs Google Chrome (present on GitHub's
// ubuntu runners); without it the test is skipped locally and fails in CI.
// With SHOTS=<folder> it also saves screenshots there.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const WWW = path.join(__dirname, '..', 'rasd-src', 'android-app', 'app', 'src', 'main', 'assets', 'www');
const TMP = path.join(WWW, '__ai_test.html');
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : '';
// SHOTS_LOG=1 also prints each screenshot into the log (small JPEG, base64) for a quick look without the artifact
async function shot(page, name) {
  if (!SHOTS) return;
  await page.screenshot({ path: path.join(SHOTS, name + '.png') });
  if (process.env.SHOTS_LOG) console.log('SHOT ' + name + ' ' + (await page.screenshot({ type: 'jpeg', quality: 55, scale: 'css' })).toString('base64'));
}

// Daftari's assistant icons (the start of each path is enough to tell them apart)
const ICON = { hist: 'M3.5 12a8.5 8.5 0 1 0 2.6-6.1', newc: 'M12 4.5H6.5a2 2 0 0 0-2 2v11', close: 'M6 9l6 6 6-6', send: 'M21 3L3 10.5l7.2 2.3L12.5 20z', copy: 'M16 8V5a1 1 0 0 0-1-1H5', clock: 'M12 7v5l3 2' };

function testPage() {
  let s = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  // the app's code is in js/*.js files that share one global scope: the hook goes in its own
  // script right after the last of them, where D, render() and the rest are already declared
  const last = s.lastIndexOf('<script src="js/');
  assert.ok(last > 0, 'app scripts not found in index.html');
  const end = s.indexOf('</script>', last) + '</script>'.length;
  const hook = `window.__rasdT={ai(lang){try{const b=document.getElementById('boot');b&&b.remove();const g=document.getElementById('gate');g&&g.remove()}catch(e){}
D.set.lang=lang;applyLang();view='home';render();aiNewChat();aiOpen();return true},
ask(q){aiAsk(q);return true},
sides(){const r=s=>{const e=[...document.querySelectorAll(s)].pop();if(!e)return null;const b=e.getBoundingClientRect();return {l:b.left,r:b.right}};
const pc=document.querySelector('#aiP .aipc').getBoundingClientRect();return {mid:(pc.left+pc.right)/2,u:r('#aiP .aim.u .aib'),a:r('#aiP .aim.a:not(#aiLive) .aib.a'),dir:document.documentElement.dir}},
icons(){const h=s=>{const e=document.querySelector(s);return e?e.innerHTML:''};return {hist:h('#aiP [data-ai=hist]'),newc:h('#aiP [data-ai=new]'),close:h('#aiP [data-ai=close]'),send:h('#aiSend'),tools:h('#aiP .aim.a:not(#aiLive) .aitools')}},
done(){return !aiJob()&&aiMsgs.length>=2},
last(){const m=aiMsgs[aiMsgs.length-1];return m?{t:m.t,ms:m.ms,mdl:m.mdl,err:m.err,acts:(m.acts||[]).length}:null},
seed(){D.files.push({id:'tf1',name:'Quiz 1',created:Date.now(),updated:Date.now(),records:[{id:'r1',code:'1001',qty:7,note:'',t:1},{id:'r2',code:'1002',qty:9,note:'',t:2}]});save(true);return true},
click(sel){const e=document.querySelector(sel);if(!e)return false;e.click();return true},
menu(){const m=document.querySelector('#aiMenu');return {shown:!!m&&!m.hidden&&m.getBoundingClientRect().height>0,items:m?[...m.querySelectorAll('button[data-ai]')].map(b=>b.dataset.ai+':'+(b.dataset.k||'')):[]}},
pend(){return aiPend.map(a=>a.k+':'+(a.fid||''))},
qty(code){const f=D.files.find(x=>x.id==='tf1');const r=f&&f.records.find(x=>x.code===code);return r?r.qty:null},
reacts(){return [...document.querySelectorAll('#aiP .aire')].map(e=>e.textContent)},
kb(h){window.__kb(h);return new Promise(res=>setTimeout(()=>{const box=document.querySelector('#aiP .aibox').getBoundingClientRect(),lg=document.querySelector('#aiP .ailog'),lr=lg.getBoundingClientRect(),ms=[...lg.querySelectorAll('.aim')].pop(),mr=ms?ms.getBoundingClientRect():null;res({boxBottom:box.bottom,ih:innerHeight,logBottom:lr.bottom,lastBottom:mr?mr.bottom:0,atEnd:lg.scrollHeight-lg.scrollTop-lg.clientHeight<4})},250))}};\n`;
  s = s.slice(0, end) + '\n<script>' + hook + '</script>' + s.slice(end);
  fs.writeFileSync(TMP, s);
}

async function browser() {
  let pw;
  try { pw = require('playwright-core'); } catch (e) { return null; }
  try { return await pw.chromium.launch({ channel: 'chrome' }); } catch (e) { return null; }
}

// a made-up streamed Gemini answer, in a few parts
function sse(text) {
  const parts = text.match(/.{1,18}/gs) || [text];
  return parts.map((p) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: p }] } }] }) + '\n\n').join('');
}

async function phone(b, { lang, hang }) {
  const ctx = await b.newContext({ viewport: { width: 393, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    localStorage.setItem('rasd_aikey', 'test-key-not-real');
    localStorage.setItem('rasd_aimodels2', JSON.stringify(['gemini-2.5-flash-lite', 'gemini-2.5-flash']));
  });
  const calls = [];
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (u.startsWith('file:')) return r.continue();
    if (u.startsWith('https://generativelanguage.googleapis.com/')) {
      if (/models\?pageSize/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' });
      const m = (u.match(/models\/([^:]+):streamGenerateContent/) || [])[1];
      calls.push(m);
      if (hang && m === hang) return new Promise(() => {}); // never answers
      const sent = r.request().postData() || '';
      if (sent.includes('file_id=tf1')) {
        const fc = 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: 'رفعت درجة الكود 1001.' }, { functionCall: { name: 'set_grades', args: { file_id: 'tf1', changes: [{ code: '1001', grade: 10 }, { code: '7777', grade: 5 }] } } }] } }] }) + '\n\n';
        return r.fulfill({ status: 200, contentType: 'text/event-stream', body: fc });
      }
      const body = !sent.includes('رد بالعامية المصرية')
        ? 'Open **Settings → Scanning** and pick the scanning type.\n- Tap Save.\nSuggestions: How do I share a file? | How do I back up?'
        : 'افتح **الإعدادات ← الرصد** واختار نوع الرصد.\n- دوس حفظ.\nاقتراحات: إزاي أبعت الملف؟ | إزاي أعمل نسخة احتياطية؟';
      return r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse(body) });
    }
    return r.abort();
  });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(pathToFileURL(TMP).href);
  await page.waitForFunction(() => window.__rasdT, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.evaluate((l) => window.__rasdT.ai(l), lang);
  return { ctx, page, calls, errs };
}

test('assistant: sides follow the language, Daftari icons, fast streamed reply', async (t) => {
  const b = await browser();
  if (!b) {
    if (process.env.CI) assert.fail('Google Chrome is needed for this test in CI');
    t.skip('no Google Chrome here');
    return;
  }
  testPage();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  try {
    for (const lang of ['ar', 'en']) {
      const { ctx, page, calls, errs } = await phone(b, { lang });
      await shot(page, `ai-${lang}-welcome`);
      const t0 = Date.now();
      await page.evaluate((q) => window.__rasdT.ask(q), lang === 'en' ? 'zqxw?' : 'ققق ظظظ؟');
      await page.waitForFunction(() => window.__rasdT.done(), null, { timeout: 10000 });
      const took = Date.now() - t0;
      const last = await page.evaluate(() => window.__rasdT.last());
      const s = await page.evaluate(() => window.__rasdT.sides());
      const ic = await page.evaluate(() => window.__rasdT.icons());
      console.log(lang, 'reply in', took, 'ms', JSON.stringify(last), JSON.stringify(s));
      await shot(page, `ai-${lang}-chat`);
      assert.ok(!last.err, `${lang}: reply is an error: ${last.t}`);
      assert.equal(calls[0], 'gemini-2.5-flash-lite', 'the light Flash model is asked first');
      assert.ok(took < 3000, `${lang}: reply took ${took} ms`);
      assert.equal(s.dir, lang === 'en' ? 'ltr' : 'rtl');
      // the outer edge of each bubble sits at its own side of the chat
      if (lang === 'ar') {
        assert.ok(s.u.r > s.mid + 100 && s.u.l > s.a.l, `ar: his message should be on the right (${JSON.stringify(s)})`);
        assert.ok(s.a.l < s.mid - 100 && s.a.r < s.u.r, `ar: the reply should be on the left (${JSON.stringify(s)})`);
      } else {
        assert.ok(s.u.l < s.mid - 100 && s.u.r < s.a.r, `en: his message should be on the left (${JSON.stringify(s)})`);
        assert.ok(s.a.r > s.mid + 100 && s.a.l > s.u.l, `en: the reply should be on the right (${JSON.stringify(s)})`);
      }
      assert.ok(ic.hist.includes(ICON.hist) && ic.newc.includes(ICON.newc) && ic.close.includes(ICON.close), `${lang}: header icons`);
      assert.ok(ic.send.includes(ICON.send), `${lang}: send icon`);
      assert.ok(ic.tools.includes(ICON.copy) && ic.tools.includes(ICON.clock), `${lang}: reply tools icons`);
      assert.deepEqual(errs.filter((e) => !/fetch|network|Failed to load|import|firebase/i.test(e)), [], `${lang}: page errors`);
      await ctx.close();
    }
    // each message follows its own language: Arabic typed in the English app, English typed in the Arabic app
    for (const [app, q, ml] of [['en', 'ققق ظظظ؟', 'ar'], ['ar', 'zqxw?', 'en']]) {
      const { ctx, page } = await phone(b, { lang: app });
      await page.evaluate((x) => window.__rasdT.ask(x), q);
      await page.waitForFunction(() => window.__rasdT.done(), null, { timeout: 10000 });
      const s = await page.evaluate(() => window.__rasdT.sides());
      const last = await page.evaluate(() => window.__rasdT.last());
      const home = await page.evaluate(() => { const e = document.querySelector('.aihome svg'); return e ? e.innerHTML : ''; });
      console.log('app', app, 'message', ml, JSON.stringify(s), JSON.stringify(last.t));
      await shot(page, `ai-${app}-app-${ml}-message`);
      assert.ok(home.includes('M12 3l1.9 5.1'), 'the home "Ask Rasd" button shows the assistant logo');
      if (ml === 'ar') {
        assert.ok(s.u.r > s.mid + 100 && s.a.l < s.mid - 100, `${app} app, Arabic message: his right, reply left (${JSON.stringify(s)})`);
        assert.ok(/[\u0600-\u06FF]/.test(last.t), 'Arabic message gets an Arabic reply');
      } else {
        assert.ok(s.u.l < s.mid - 100 && s.a.r > s.mid + 100, `${app} app, English message: his left, reply right (${JSON.stringify(s)})`);
        assert.ok(/^[^\u0600-\u06FF]*$/.test(last.t), 'English message gets an English reply');
      }
      await ctx.close();
    }
    // + menu, a Rasd grades file, a prepared change applied only on "Apply", reactions, the keyboard
    {
      const { ctx, page, errs } = await phone(b, { lang: 'ar' });
      await page.evaluate(() => window.__rasdT.seed());
      await page.evaluate(() => window.__rasdT.click('#aiP [data-ai=plus]'));
      const m = await page.evaluate(() => window.__rasdT.menu());
      console.log('menu', JSON.stringify(m));
      assert.ok(m.shown, 'the + menu shows');
      for (const it of ['att:cam', 'att:gal', 'att:doc', 'rasdList:']) assert.ok(m.items.includes(it), 'menu has ' + it);
      await page.evaluate(() => window.__rasdT.click('#aiMenu [data-ai=rasdList]'));
      await shot(page, 'ai-ar-rasdfile');
      assert.ok(await page.evaluate(() => window.__rasdT.click('#aiMenu [data-ai=rasdPick][data-id=tf1]')), 'the Rasd file can be picked');
      assert.deepEqual(await page.evaluate(() => window.__rasdT.pend()), ['rasd:tf1']);
      await page.evaluate(() => window.__rasdT.ask('ارفع درجة 1001'));
      await page.waitForFunction(() => window.__rasdT.done(), null, { timeout: 10000 });
      const last = await page.evaluate(() => window.__rasdT.last());
      assert.equal(last.acts, 1, 'one prepared change');
      assert.equal(await page.evaluate(() => window.__rasdT.qty('1001')), 7, 'nothing changes before Apply');
      await shot(page, 'ai-ar-change');
      assert.ok(await page.evaluate(() => window.__rasdT.click('#aiP [data-ai=do]')));
      assert.equal(await page.evaluate(() => window.__rasdT.qty('1001')), 10, 'Apply changes the grade');
      // reactions: the smile button opens the bar, a tap adds the reaction
      assert.ok(await page.evaluate(() => window.__rasdT.click('#aiP [data-ai=reb]')));
      assert.ok(await page.evaluate(() => window.__rasdT.click('#aiReO [data-e="👍"]')));
      assert.deepEqual(await page.evaluate(() => window.__rasdT.reacts()), ['👍']);
      // mic button is there
      assert.ok(await page.evaluate(() => !!document.querySelector('#aiMicB')), 'mic button');
      // voice: the language chip switches Arabic / English, and words deleted while recording stay deleted
      const chip0 = await page.evaluate(() => document.querySelector('#aiMicL').textContent);
      await page.evaluate(() => window.__rasdT.click('#aiMicL'));
      const chip1 = await page.evaluate(() => document.querySelector('#aiMicL').textContent);
      assert.notEqual(chip0, chip1, 'the voice language chip switches');
      const typed = await page.evaluate(() => {
        const Q = document.querySelector('#aiQ'); Q.value = '';
        aiMic = { t0: Date.now(), base: '', live: '', tick: 0, to: 0 };
        window.__mic('part', 'hello world');
        Q.value = 'hello'; Q.dispatchEvent(new Event('input'));
        window.__mic('part', 'hello world again');
        const a = Q.value;
        window.__mic('seg', 'hello world again please');
        const b = Q.value; aiMicEnd(); Q.value = '';
        return [a, b];
      });
      console.log('voice edit', JSON.stringify(typed));
      assert.deepEqual(typed, ['hello again', 'hello again please']);
      // the keyboard: the box sits above it and the last message stays in view
      const k = await page.evaluate(() => window.__rasdT.kb(300));
      console.log('keyboard', JSON.stringify(k));
      await shot(page, 'ai-ar-keyboard');
      assert.ok(k.boxBottom <= k.ih - 300 + 1, 'the input box is above the keyboard');
      assert.ok(k.atEnd && k.lastBottom <= k.logBottom + 1, 'the last message is in view');
      assert.deepEqual(errs.filter((e) => !/fetch|network|Failed to load|import|firebase/i.test(e)), [], 'page errors');
      await ctx.close();
    }
    // the first model never answers: after a few seconds the next model answers instead of waiting forever
    {
      const { ctx, page, calls } = await phone(b, { lang: 'ar', hang: 'gemini-2.5-flash-lite' });
      const t0 = Date.now();
      await page.evaluate(() => window.__rasdT.ask('zqxw another question'));
      await page.waitForFunction(() => window.__rasdT.done(), null, { timeout: 20000 });
      const took = Date.now() - t0;
      const last = await page.evaluate(() => window.__rasdT.last());
      console.log('hung model: reply in', took, 'ms', JSON.stringify(calls), JSON.stringify(last));
      assert.ok(!last.err, 'reply after a hung model is an error: ' + last.t);
      assert.equal(last.mdl, 'gemini-2.5-flash');
      assert.ok(took < 12000, `took ${took} ms after a hung model`);
      const slow = await page.evaluate(() => JSON.parse(localStorage.getItem('rasd_aislow') || '{}'));
      assert.ok(slow['gemini-2.5-flash-lite'], 'the hung model is remembered as slow');
      await ctx.close();
    }
  } finally {
    await b.close();
    fs.rmSync(TMP, { force: true });
  }
});
