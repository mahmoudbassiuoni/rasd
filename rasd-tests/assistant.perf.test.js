// How heavy the app feels (Mahmoud, Dec 2026, 1.6.0): times opening and closing the assistant with a long
// chat, drawing it, scrolling it and drawing the home page, in Chrome at phone size with the CPU slowed
// down 6 times (closer to a mid-range Android phone). Prints the numbers; checks only generous limits.
// Needs Google Chrome (present on GitHub's runners); without it the test is skipped locally.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const WWW = path.join(__dirname, '..', 'rasd-src', 'android-app', 'app', 'src', 'main', 'assets', 'www');
const TMP = path.join(WWW, '__perf_test.html');

function testPage() {
  let s = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
  const last = s.lastIndexOf('<script src="js/');
  const end = s.indexOf('</script>', last) + '</script>'.length;
  const hook = `<script>window.__rasdP={
home(){try{const b=document.getElementById('boot');b&&b.remove();const g=document.getElementById('gate');g&&g.remove()}catch(e){}view='home';render();return true},
med(a){a=a.slice().sort((x,y)=>x-y);return Math.round(a[a.length>>1]*10)/10},
frame(){return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},
async run(){const R={open:[],reopen:[],close:[],draw:[],home:[],scroll:0,msgs:aiMsgs.length};
 for(let k=0;k<5;k++){view='home';let t=performance.now();render();document.body.offsetHeight;await this.frame();R.home.push(performance.now()-t)}
 let t=performance.now();aiOpen();document.querySelector('#aiP .ailog').scrollHeight;await this.frame();R.open.push(performance.now()-t);
 for(let k=0;k<5;k++){t=performance.now();aiClose();await this.frame();R.close.push(performance.now()-t);t=performance.now();aiOpen();document.querySelector('#aiP .ailog').scrollHeight;await this.frame();R.reopen.push(performance.now()-t)}
 for(let k=0;k<5;k++){t=performance.now();aiDraw();document.querySelector('#aiP .ailog').scrollHeight;await this.frame();R.draw.push(performance.now()-t)}
 const lg=document.querySelector('#aiP .ailog');let n=0,slow=0,prev=performance.now();lg.scrollTop=lg.scrollHeight;
 await new Promise(res=>{const step=()=>{const now=performance.now();if(now-prev>34)slow++;prev=now;lg.scrollTop-=120;n++;if(n<40)requestAnimationFrame(step);else res()};requestAnimationFrame(step)});R.scroll=slow;
 return {msgs:R.msgs,homeMs:this.med(R.home),openMs:this.med(R.open),reopenMs:this.med(R.reopen),closeMs:this.med(R.close),drawMs:this.med(R.draw),scrollSlowFrames:R.scroll+'/40'}}};</script>\n`;
  s = s.slice(0, end) + '\n' + hook + s.slice(end);
  fs.writeFileSync(TMP, s);
}

function chat() {
  const m = [];
  for (let i = 0; i < 40; i++) {
    m.push({ r: 'u', lg: i % 3 ? 'ar' : 'en', t: i % 3 ? 'إزاي أعمل ملف جديد وأرصد درجات الطلبة فيه؟' : 'How do I share the file on WhatsApp?' });
    m.push({ r: 'a', lg: i % 3 ? 'ar' : 'en', ms: 1200, mdl: 'gemini-2.5-flash-lite', t: '**الخطوات:**\n- افتح الصفحة الرئيسية ودوس «ملف جديد».\n- اكتب اسم الملف.\n- ابدأ امسح الأكواد.\n\n| الخطوة | المكان |\n|---|---|\n| إنشاء | الرئيسية |\n| رصد | الكاميرا |\n\nلو عندك سؤال تاني قولي.' });
  }
  return [{ id: 'cperf', t: 'perf', at: Date.now(), m }];
}

async function browser() {
  let pw;
  try { pw = require('playwright-core'); } catch (e) { return null; }
  try { return await pw.chromium.launch({ channel: 'chrome' }); } catch (e) { return null; }
}

test('assistant and home timings (CPU slowed 6x)', async (t) => {
  const b = await browser();
  if (!b) {
    if (process.env.CI) assert.fail('Google Chrome is needed for this test in CI');
    t.skip('no Google Chrome here');
    return;
  }
  testPage();
  try {
    const ctx = await b.newContext({ viewport: { width: 393, height: 780 }, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
    const c = chat();
    await ctx.addInitScript((x) => { localStorage.setItem('rasd_aichats', JSON.stringify(x)); localStorage.setItem('rasd_aicur', JSON.stringify('cperf')); }, c);
    await ctx.route('**/*', (r) => (r.request().url().startsWith('file:') ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(TMP).href);
    await page.waitForFunction(() => window.__rasdP, null, { timeout: 15000 });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.evaluate(() => window.__rasdP.home());
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    const r = await page.evaluate(() => window.__rasdP.run());
    console.log('PERF', JSON.stringify(r));
    assert.equal(r.msgs, 80);
    assert.ok(r.reopenMs < 2000 && r.drawMs < 2000, 'nothing takes seconds');
    await ctx.close();
  } finally {
    await b.close();
    fs.rmSync(TMP, { force: true });
  }
});
