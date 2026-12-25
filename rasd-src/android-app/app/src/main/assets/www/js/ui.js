// Rasd: Toasts, sheets, dialogs, combining and sorting files, the Excel view and the screen router (render)
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
function loadLib(src){if(!libs[src])libs[src]=new Promise((ok,no)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{delete libs[src];no()};document.body.appendChild(e)});return libs[src]}
Object.assign(T.ar,{xsT:'اتحفظ الشيت',xsWhere:'مكانه على الموبايل',xsHint:'افتح «الملفات» على الموبايل ← Download ← Rasd',xsOpen:'افتح الملف',xsNoApp:'مفيش تطبيق على الموبايل يفتح ملفات Excel',xnT:'اسم الشيت',xnL:'اسم الملف',xnHint:'بيتحفظ بالاسم ده لما تحفظه أو تبعته',rOut:'{n} كود مش في الكشف',rOutT:'أكواد مش في كشف الأسماء',rOutSub:'الأكواد دي اترصدت في الملفات بس رقمها مش في كشف الأسماء، فاتشالت من الشيت. جنب كل كود الملفات اللي هو فيها، لو عاوز تمسحه منها',fs_new:'الأحدث إضافة',fs_old:'الأقدم إضافة',fs_edit:'آخر تعديل',fs_name:'الاسم',fs_asg:'التكليف (CW1، HW1، CW2، HW2 …)',sortT:'ترتيب حسب',sUp:'تصاعدي',sDown:'تنازلي',sAZ:'أ ← ي',sZA:'ي ← أ',sLow:'الأقل الأول',sHigh:'الأعلى الأول',rT:'كشف الأسماء',rSub:'ملف Excel فيه رقم كل طالب (اللي معمول بيه الباركود) واسمه. بيتحفظ عندك، وأي شيت مجمّع بعد كده بيطلع فيه الاسم قصاد كل رقم',rHave:'محفوظ {n} اسم',rNone:'مفيش كشف أسماء لسه',rHow:'أي ترتيب للأعمدة، التطبيق بيعرف عمود الرقم وعمود الاسم لوحده',rLoad:'حمّل كشف الأسماء',rReplace:'كشف جديد',rClear:'امسح الكشف',rBad:'مش لاقي عمود أرقام وعمود أسماء في الملف ده',rDone:'اتحمّل {n} اسم',rCleared:'اتمسح كشف الأسماء',rNum:'الرقم',rName:'الاسم',combS:'جمّع',combT:'شيت مجمّع ({n} ملفات)',combTot:'المجموع',xlView:'عرض الشيت',xlRows:'صف',chT:'احتفال الدرجات',today:'النهارده',yesterday:'امبارح',dgT:'افصل الملفات بالأيام والصالة',dgSub:'عناوين بيوم الملف وتاريخه والصالة في قوايم الملفات',hAuto:'تلقائي من جدولك',hNone:'من غير صالة',hOther:'صالة تانية…',chSub:'نجوم وصوت للـ 10 والـ 9 والـ 8، وعلامة حزن للأقل من 5'});Object.assign(T.en,{xsT:'Sheet saved',xsWhere:'Where it is on the phone',xsHint:'Open Files on the phone → Download → Rasd',xsOpen:'Open the file',xsNoApp:'No app on the phone can open Excel files',xnT:'Sheet name',xnL:'File name',xnHint:'Saved and sent with this name',rOut:'{n} codes not on the list',rOutT:'Codes not on the name list',rOutSub:'These codes were recorded in the files but aren\'t on the name list, so they were left out of the sheet. Next to each are the files it is in, if you want to delete it there',fs_new:'Newest added',fs_old:'Oldest added',fs_edit:'Last edited',fs_name:'Name',fs_asg:'Assignment (CW1, HW1, CW2, HW2 …)',sortT:'Sort by',sUp:'Ascending',sDown:'Descending',sAZ:'A → Z',sZA:'Z → A',sLow:'Lowest first',sHigh:'Highest first',rT:'Name list',rSub:'An Excel file with each student\'s number (the one in the barcode) and name. It stays saved, and every combined sheet shows the name next to each number',rHave:'{n} names saved',rNone:'No name list yet',rHow:'Any column order — the app finds the number and name columns itself',rLoad:'Load name list',rReplace:'New list',rClear:'Clear list',rBad:'Couldn\'t find a number column and a name column in this file',rDone:'{n} names loaded',rCleared:'Name list cleared',rNum:'Number',rName:'Name',combS:'Combine',combT:'Combined sheet ({n} files)',combTot:'Total',xlView:'View sheet',xlRows:'rows',chT:'Grade celebrations',today:'Today',yesterday:'Yesterday',dgT:'Group files by day and hall',dgSub:'Headers with the file\'s day, date and hall in the file lists',hAuto:'Auto from your schedule',hNone:'No hall',hOther:'Other hall…',chSub:'Stars and a sound for 10, 9 and 8, a sad sign under 5'});
Object.assign(T.ar,{tpT:'قالب اسم الملف',tpSub:'ضيف خانات زيادة بعد السكاشن (6، 7، …) وحط فيها اللي إنت عاوزه',tpCore:'الخانات الأساسية (1 – 5)',tpCoreSub:'اضغط على أي اختيار عشان تعدّله، و ✕ عشان تمسحه. أي تعديل بيتحفظ على طول',tpEditPh:'عدّل الكلمة واضغط +',tpAddPh:'اكتب كلمة واضغط +',tpC3s:'الاختيارات اللي بتظهر في الخانة 3',tpDup:'الكلمة دي موجودة',tpMax8:'أقصى حاجة 8 اختيارات',tpEditClose:'اقفل التعديل',tpC1:'التكليف',tpMaxN:'أكبر رقم للتكليف',tpC2:'الجامعة',tpC3:'Type',tpC4:'الكلمة قبل السكاشن',tpMaxS:'أكبر رقم سكشن',tpReset:'رجّعها زي الأول',tpExtra:'خانات زيادة',tpCoreBad:'لازم كل خانة يبقى فيها حاجة، والأرقام من 1 لـ 99',tpSaved:'اتحفظ القالب',tpEdit:'عدّل القالب',tpAdd:'خانة جديدة',tpAddB:'ضيف الخانة',tpNone:'مفيش خانات زيادة لسه',tpK_opts:'اختيارات',tpK_num:'رقم',tpK_text:'كلمة ثابتة',tpPh_opts:'مثلاً: A, B',tpPh_num:'أكبر رقم، مثلاً 10',tpPh_text:'مثلاً: Lab',tpBad_opts:'اكتب اختيار واحد على الأقل، وافصل بينهم بفاصلة',tpBad_num:'اكتب أكبر رقم من 2 لـ 99',tpBad_text:'اكتب الكلمة',tpMax:'أقصى حاجة 6 خانات زيادة',tpUp:'لفوق'});
Object.assign(T.en,{tpT:'File name template',tpSub:'Add extra slots after the sections (6, 7, …) with whatever you want',tpCore:'Main slots (1 – 5)',tpCoreSub:'Tap a choice to edit it, ✕ to remove it. Every change saves right away',tpEditPh:'Edit the word and tap +',tpAddPh:'Type a word and tap +',tpC3s:'The choices shown in slot 3',tpDup:'That word is already there',tpMax8:'Up to 8 choices',tpEditClose:'Close editing',tpC1:'Assignment',tpMaxN:'Largest assignment number',tpC2:'University',tpC3:'Type',tpC4:'Word before sections',tpMaxS:'Largest section number',tpReset:'Reset',tpExtra:'Extra slots',tpCoreBad:'Every slot needs a value, numbers 1 to 99',tpSaved:'Template saved',tpEdit:'Edit template',tpAdd:'New slot',tpAddB:'Add slot',tpNone:'No extra slots yet',tpK_opts:'Choices',tpK_num:'Number',tpK_text:'Fixed word',tpPh_opts:'e.g. A, B',tpPh_num:'Largest number, e.g. 10',tpPh_text:'e.g. Lab',tpBad_opts:'Type at least one choice, separated by commas',tpBad_num:'Type a largest number from 2 to 99',tpBad_text:'Type the word',tpMax:'Up to 6 extra slots',tpUp:'Move up'});
window.__updNone=w=>toast(w==='net'?t('updNet'):w==='wait'?t('updWait'):t('updLatest',{v:(()=>{try{return RasdNative.version()}catch(e){return ''}})()}),w==='net'?'bad':'ok');
Object.assign(T.ar,{updChk:'بندوّر على تحديث…',updLatest:'إنت على آخر إصدار ✓ (v{v})',updNet:'مش قادرين نتأكد، اتأكد من النت',updWait:'فيه تحديث بيتجهّز، جرّب كمان دقيقة'});
Object.assign(T.en,{updChk:'Checking for updates…',updLatest:'You have the latest version ✓ (v{v})',updNet:'Couldn’t check — check the internet',updWait:'An update is being prepared, try again in a minute'});
const needX=()=>window.XLSX?Promise.resolve():loadLib('lib/xlsx.full.min.js');
const needZ=()=>window.ZXingWASM?Promise.resolve():loadLib('lib/zxing-reader.js');
const save=(quiet)=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){toast(t('storeErr'),'bad')}if(window.RasdNative&&RasdNative.persist){clearTimeout(pT);pT=setTimeout(()=>{try{RasdNative.persist(JSON.stringify(D))}catch(e){}},300)}if(!quiet&&typeof gTouch==='function')gTouch()};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{v=String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g,'.').trim();return v===''?null:Number(v)};
/* number and date formatters are made once per language: building one is slow, and lists format hundreds of values */
const IF={};const ifm=(k,mk)=>{const c=loc()+k;return IF[c]||(IF[c]=mk(loc()))};
const fmt=n=>n==null||isNaN(n)?'—':ifm('n',l=>new Intl.NumberFormat(l,{maximumFractionDigits:3})).format(Number(n));
const when=x=>ifm('w',l=>new Intl.DateTimeFormat(l,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})).format(new Date(x));
const p2=n=>String(n).padStart(2,'0');
const defName=()=>{const d=new Date();return `${t('defName')} ${p2(d.getDate())}.${p2(d.getMonth()+1)}.${d.getFullYear()} ${p2(d.getHours())}.${p2(d.getMinutes())}`};
let view='home',cur=null,q='',draft=null;
const F=()=>D.files.find(f=>f.id===cur);
const LF=()=>D.files.find(f=>f.id===D.last);
let archView=null;
const byDate=()=>D.files.filter(f=>archView?f.arch===archView:!f.arch).sort((a,b)=>b.updated-a.updated);
const fields=()=>[...MF[D.set.mode],...(D.set.note?['note']:[])];
const total=f=>f.records.reduce((s,r)=>s+(r.qty||0),0);
const LOOKS=[['classic','#2f6bff'],['ocean','#0f9488'],['royal','#6a3df0'],['sunset','#e8590c'],['rose','#d6336c'],['graphite','#334155']];
let probe;function applyLook(){applyFs();const s=(view==='settings'&&draft)?draft:D.set,h=document.documentElement;
  if(s.look&&s.look!=='classic')h.dataset.c=s.look;else delete h.dataset.c;
  if(s.md==='light'||s.md==='dark')h.dataset.theme=s.md;else delete h.dataset.theme;
  try{if(!probe){probe=document.createElement('i');probe.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;background:var(--card)';document.body.appendChild(probe)}
    const m=getComputedStyle(probe).backgroundColor.match(/\d+/g).map(Number),hex='#'+m.slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join(''),light=(m[0]*299+m[1]*587+m[2]*114)/1000>140;
    document.querySelector('meta[name=theme-color]').content=hex;if(window.RasdNative&&RasdNative.setBars)RasdNative.setBars(hex,light)}catch(e){}}
function applyLang(){applyLook();const h=document.documentElement;h.lang=L();h.dir=L()==='en'?'ltr':'rtl';document.title=L()==='en'?'Rasd — Barcode Scanner':'رصد — ماسح الباركود';document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))}

/* a TA's name as it is shown and written in files: "م. name" (Eng. for a Latin name); an e-mail is never a name */
const NM_PRE=/^(?:(?:ال)?مهندس(?:ة)?\s+|م\s*[\/.\\-]\s*|م\s+|eng(?:ineer)?[.\/]\s*|eng(?:ineer)?\s+)/i;
const bareName=n=>String(n||'').replace(/\s+/g,' ').trim().replace(NM_PRE,'').trim();
function engName(n){n=bareName(n);if(!n||n.includes('@'))return '';return (/[\u0600-\u06FF]/.test(n)?'م. ':'Eng. ')+n}
const nameOk=n=>{n=bareName(n);return n.length>=3&&!n.includes('@')&&/\p{L}{2}/u.test(n)};
/* who recorded something: the name saved with it, else the name known for that account */
const taShown=x=>engName(x&&x.ta)||engName(personName(String(x&&x.by||'').toLowerCase()))||t('otherTa');
let tt;function toast(m,k=''){if(k==='bad')return badToast(m);const e=$('#toast');e.textContent=m;e.className='toast on '+k;clearTimeout(tt);tt=setTimeout(()=>e.className='toast',1900)}
let ac;/* a grade gets a reaction: 10 big star party, 9–9.5 smaller, 8–8.5 small; under 5 a little sad rain + tone */
function cheer(q){if(D.set.cheer===false)return;q=+q;if(!(q>0))return;const lv=q>=10?3:q>=9?2:q>=8?1:q<5?-1:0;if(!lv)return;
  const box=document.createElement('div');box.className='cheer'+(lv<0?' sad':'');document.body.appendChild(box);
  const W=innerWidth,H=innerHeight,n=lv<0?18:[0,14,26,48][lv],stars=['★','✦','✧','⭐'],cols=['#ffd23f','#ffb800','#fff1a8','#3ddc84','#6aa8ff','#ff7eb6'];
  for(let i=0;i<n;i++){const e=document.createElement('i');
    if(lv<0){e.textContent='💧';e.style.cssText=`left:${Math.random()*W}px;top:-30px;font-size:${14+Math.random()*12}px;animation:cDrop ${1.2+Math.random()*.8}s ${Math.random()*.6}s ease-in forwards`}
    else{const a=Math.random()*Math.PI*2,d=(lv===3?.55:lv===2?.42:.32)*Math.min(W,H)*(.45+Math.random()*.7);e.textContent=stars[i%stars.length];
      e.style.cssText=`left:${W/2}px;top:${H*.42}px;color:${lv===3?cols[i%2]:cols[i%cols.length]};font-size:${(lv===3?20:15)+Math.random()*(lv===3?22:12)}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px;--r:${Math.random()*540-270}deg;animation:cBurst ${.9+Math.random()*.7}s ${Math.random()*.15}s cubic-bezier(.15,.7,.3,1) forwards`}
    box.appendChild(e)}
  const big=document.createElement('b');big.className='cbig';big.textContent=lv<0?'😢':lv===3?'🌟':'⭐';if(lv!==1)box.appendChild(big);
  try{RasdNative.vibrate(lv===3?60:lv<0?120:30)}catch(x){try{navigator.vibrate(lv<0?120:40)}catch(y){}}
  if(D.set.sound)try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const pl=(fr,at,len,type,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(fr,ac.currentTime+at);if(lv<0)o.frequency.exponentialRampToValueAtTime(fr*.8,ac.currentTime+at+len);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.0001,ac.currentTime+at);g.gain.exponentialRampToValueAtTime(vol||.18,ac.currentTime+at+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+at+len);o.start(ac.currentTime+at);o.stop(ac.currentTime+at+len+.05)};
    if(lv<0){pl(392,0,.28,'triangle',.16);pl(330,.26,.28,'triangle',.16);pl(262,.52,.55,'triangle',.16)}
    else{const nt=lv===3?[523,659,784,1047,1319]:lv===2?[659,784,1047]:[784,1047];nt.forEach((f,i)=>pl(f,i*.09,.32,'sine',.16));if(lv===3)pl(1568,.5,.6,'sine',.1)}}catch(e){}
  setTimeout(()=>box.remove(),lv<0?2600:2000)}
/* sounds are made here (no files). Each note: [pitch, start, length, wave, loudness, end pitch] */
const SND={none:[],tick:[[1500,0,.15,'sine',.25]],wood:[[880,0,.07,'triangle',.7],[1760,0,.04,'sine',.25]],bell:[[1318.5,0,.4,'sine',.35],[2637,0,.22,'sine',.12]],
  duo:[[987.8,0,.09,'sine',.35],[1318.5,.08,.18,'sine',.35]],glass:[[2093,0,.25,'sine',.25],[3136,0,.12,'sine',.1]],drop:[[520,0,.11,'sine',.6,1300]],
  click:[[1000,0,.045,'triangle',.7],[2000,0,.025,'sine',.3]],double:[[1500,0,.05,'sine',.5],[1500,.085,.06,'sine',.5]],chord:[[1046.5,0,.09,'sine',.4],[1318.5,.06,.09,'sine',.4],[1568,.12,.22,'sine',.4]],
  coin:[[988,0,.07,'triangle',.5],[1318.5,.07,.26,'triangle',.5]],ping:[[1760,0,.34,'sine',.4]],scanner:[[2350,0,.11,'square',.3]],bubble:[[320,0,.13,'sine',.7,950]],
  harp:[[523.25,0,.24,'sine',.4],[659.25,.045,.24,'sine',.4],[784,.09,.3,'sine',.4]],wood2:[[640,0,.09,'triangle',.8],[1280,0,.05,'sine',.2]],chirp:[[1400,0,.09,'sine',.5,2400]]};
const DSND={none:[],fall:[[784,0,.17,'triangle',.7],[523.25,.18,.3,'triangle',.7]],twice:[[622,0,.13,'triangle',.7],[622,.19,.13,'triangle',.7]],gong:[[466,0,.6,'sine',.6],[932,0,.4,'sine',.2],[1397,0,.2,'sine',.08]],
  marimba:[[392,0,.2,'sine',.8],[1568,0,.06,'sine',.15],[311,.2,.34,'sine',.8],[1244,.2,.06,'sine',.12]],knock:[[440,0,.08,'triangle',.85],[440,.13,.08,'triangle',.85],[440,.26,.08,'triangle',.85]],slide:[[880,0,.4,'triangle',.6,330]],
  steps:[[880,0,.13,'triangle',.7],[698.5,.14,.13,'triangle',.7],[523.25,.28,.3,'triangle',.7]],siren:[[600,0,.2,'sine',.7,950],[950,.2,.22,'sine',.7,600]],low:[[262,0,.18,'triangle',.9],[262,.24,.22,'triangle',.9]],
  uhoh:[[494,0,.16,'triangle',.7],[370,.21,.32,'triangle',.7]],horn:[[349,0,.34,'square',.3],[440,0,.34,'square',.2]],dingdong:[[659.25,0,.32,'sine',.6],[523.25,.3,.5,'sine',.6]],
  four:[[700,0,.07,'square',.3],[700,.11,.07,'square',.3],[700,.22,.07,'square',.3],[700,.33,.09,'square',.3]],drum:[[220,0,.16,'sine',.9,90],[220,.22,.2,'sine',.9,90]]};
function tone(list){if(!list||!list.length)return;if(window.RasdNative&&RasdNative.tone){RasdNative.tone(JSON.stringify(list));return}
  ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
  for(const [f,at,len,w,v,f2] of list){const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+at;o.type=w;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+len);
    g.gain.setValueAtTime(.001,t0);g.gain.exponentialRampToValueAtTime(v,t0+.006);g.gain.exponentialRampToValueAtTime(.001,t0+len);o.connect(g);g.connect(ac.destination);o.start(t0);o.stop(t0+len+.02)}}
/* dup=true: already recorded; 'err': something went wrong; else a normal scan */
function beep(dup){if(D.set.sound)try{tone(dup==='err'?[[330,0,.15,'sine',.25],[250,.2,.15,'sine',.25]]:dup?DSND[D.set.dsnd]||DSND.fall:SND[D.set.snd]||SND.tick)}catch(e){}
 if(D.set.vib)try{if(window.RasdNative&&RasdNative.vibrate)RasdNative.vibrate(dup?'120,120':'80');else navigator.vibrate&&navigator.vibrate(dup?[120,80,120]:80)}catch(e){}}

/* dialog */
let onClose=null,updOpen=false;
/* listeners a window adds to the sheet itself end with that window; without this they pile up, so that the
   second "Edit template" tap ran twice (opened and closed at once) */
let sheetLife=new AbortController();
function sheet(html){sheetLife.abort();sheetLife=new AbortController();$('#veil').classList.remove('top');const s=$('#sheet');s.onclick=null;s.onkeydown=null;s.innerHTML=html;$('#veil').classList.add('on');onClose=null;const a=s.querySelector('[autofocus]');if(a)setTimeout(()=>{a.focus();a.select&&a.select()},120)}
function closeSheet(){qGo=null;try{document.activeElement&&document.activeElement.blur()}catch(e){}$('#veil').classList.remove('on');const c=onClose;onClose=null;c&&c();resumeSoon()}
$('#veil').addEventListener('click',e=>{if(e.target.id==='veil'&&!updOpen)closeSheet()});
function confirmBox(msg,ok,fn){sheet(`<h2>${t('sure')}</h2><div class="sb"><p>${msg}</p><div class="acts"><button class="btn" data-act="close">${t('no')}</button><button class="btn bad" id="cOk">${ok}</button></div></div>`);$('#cOk').onclick=()=>{$('#veil').classList.remove('on');fn();resumeSoon()}}

/* views */
let xlSrc=null,xlZ=1;
function combineFiles(ids){const fs=ids.map(id=>D.files.find(f=>f.id===id)).filter(Boolean);if(!fs.length)return;const c=core(),ros=D.set.roster||{},hasR=Object.keys(ros).length>0;
  const colOf=f=>{const x=asgOf(f.name);return x?{lb:x.k+x.n+(x.lw?' '+x.lw:''),o:[(c.k.indexOf(x.k)+1||99),x.n,x.lw?1:0]}:{lb:f.name,o:[999,0,0]}};
  const cols=new Map();for(const f of fs){const k=colOf(f);if(!cols.has(k.lb))cols.set(k.lb,{o:k.o,m:new Map()});const m=cols.get(k.lb).m;
    for(const r of f.records){const code=String(r.code).trim();if(!code)continue;const q=+r.qty;const old=m.get(code);m.set(code,old==null?(isNaN(q)?r.qty:q):Math.max(+old||0,isNaN(q)?0:q))}}
  const labs=[...cols.keys()].sort((a,b)=>{const x=cols.get(a).o,y=cols.get(b).o;return x[1]-y[1]||x[0]-y[0]||x[2]-y[2]||a.localeCompare(b)});
  const codes=new Set(),out=new Map(),inR=k=>ros[k]!=null||ros[String(+k)]!=null;if(hasR)Object.keys(ros).forEach(k=>codes.add(k));labs.forEach(l=>cols.get(l).m.forEach((_,k)=>{if(!hasR||inR(k))codes.add(k);else out.set(k,(out.get(k)||new Set()).add(l))}));
  const isNum=v=>/^\d+$/.test(v),list=[...codes].sort((a,b)=>isNum(a)!==isNum(b)?(isNum(a)?-1:1):a.localeCompare(b,undefined,{numeric:true}));
  const num=v=>{const n=+v;return v!==''&&!isNaN(n)?n:v};
  const aoa=[[hasR?t('rNum'):t('shCode'),...(hasR?[t('rName')]:[]),...labs,t('combTot')],...list.map(code=>{const vs=labs.map(l=>{const v=cols.get(l).m.get(code);return v==null?'':v});return [String(code),...(hasR?[ros[code]||ros[String(+code)]||'']:[]),...vs,vs.some(v=>v!=='')?vs.reduce((s,v)=>s+(+v||0),0):'']})];
  /* sort: number, name, total or any assignment column, up or down */
  const so=D.set.combSort||{k:'num',d:1},head=aoa[0],body=aoa.slice(1),ci=so.k==='num'?0:so.k==='name'?(hasR?1:-1):so.k==='tot'?head.length-1:head.indexOf(so.k);
  if(ci>-1){const v=r=>r[ci],isN=x=>x!==''&&!isNaN(+x);body.sort((a,b)=>{const x=v(a),y=v(b);if(x===''&&y!=='')return 1;if(y===''&&x!=='')return -1;
    return (isN(x)&&isN(y)?(+x)-(+y):String(x).localeCompare(String(y),L()==='ar'?'ar':'en',{numeric:true}))*so.d||String(a[0]).localeCompare(String(b[0]),undefined,{numeric:true})})}
  aoa.splice(1,body.length,...body);
  const again=view==='xlview';sel.clear();selMode=false;const keepN=again&&xlSrc&&xlSrc.name?xlSrc.name:null;xlSrc={title:keepN||t('combT',{n:fmt(fs.length)}),...(keepN?{name:keepN}:{}),aoa,dl:true,comb:ids,out:[...out].map(([k,ls])=>k+' ('+[...ls].join('، ')+')'),widths:[hasR?9:16,...(hasR?[20]:[]),...labs.map(()=>9),10]};if(again)render();else go('xlview')}
/* a list of names: number (the barcode) → name, used to put each student's name next to their number */
function sortSheet(){if(!xlSrc||!xlSrc.comb)return;const so=D.set.combSort||{k:'num',d:1},head=xlSrc.aoa[0],hasR=Object.keys(D.set.roster||{}).length>0;
  const labs=head.slice(hasR?2:1,-1),opt=(k,d,lb)=>`<button type="button" class="srt ${so.k===k&&so.d===d?'on':''}" data-sk="${esc(k)}" data-sd="${d}" dir="auto">${lb}</button>`;
  const grp=(title,k,up,down)=>`<div class="srg"><b dir="auto">${title}</b><div class="srb">${opt(k,1,up)}${opt(k,-1,down)}</div></div>`;
  sheet(`<h2>${ic('sort')} ${t('sortT')}</h2><div class="sb">${grp(t('rNum'),'num',t('sUp'),t('sDown'))}${hasR?grp(t('rName'),'name',t('sAZ'),t('sZA')):''}${grp(t('combTot'),'tot',t('sLow'),t('sHigh'))}${labs.map(l=>grp(esc(l),l,t('sLow'),t('sHigh'))).join('')}<div class="acts"><button class="btn" data-act="close">${t('done')}</button></div></div>`);
  $('#sheet').querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{D.set.combSort={k:b.dataset.sk,d:+b.dataset.sd};save();closeSheet();combineFiles(xlSrc.comb)})}
function rosterSheet(){const n=Object.keys(D.set.roster||{}).length;
  sheet(`<h2>${ic('user')} ${t('rT')}</h2><div class="sb"><div class="meta">${t('rSub')}</div><div class="slot" style="margin-top:12px"><span class="sd">${fmt(n)}</span><div class="g"><b>${n?t('rHave',{n:fmt(n)}):t('rNone')}</b><small>${t('rHow')}</small></div></div>
   <div class="acts" style="flex-direction:column"><button class="btn pri full" id="rLoad">${ic('upl')} ${n?t('rReplace'):t('rLoad')}</button>${n?`<button class="btn full" style="border-color:var(--bad,#e5484d);color:var(--bad,#e5484d)" id="rClear">${ic('trash')} ${t('rClear')}</button>`:''}<button class="btn full" data-act="close">${t('done')}</button></div></div>`);
  $('#rLoad').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';
    i.onchange=async()=>{const f=i.files[0];if(!f)return;let rows;try{rows=await xlRead(await f.arrayBuffer())}catch(e){return toast(t('impBad'),'bad')}
      const body=rows.filter(r=>r.some(c=>String(c).trim()));const W=Math.max(0,...body.map(r=>r.length));if(!W)return toast(t('rBad'),'bad');
      const sc=j=>{let d=0,a=0;body.slice(0,60).forEach(r=>{const v=String(r[j]||'').trim();if(/^\d{2,}$/.test(v))d++;else if(/[A-Za-z\u0600-\u06FF]/.test(v))a++});return {d,a}};
      const st=[...Array(W).keys()].map(sc);let nc=st.reduce((b,x,j)=>x.d>st[b].d?j:b,0),mc=st.reduce((b,x,j)=>j!==nc&&(b<0||x.a>st[b].a)?j:b,-1);
      if(mc<0||!st[nc].d||!st[mc].a)return toast(t('rBad'),'bad');
      const m={};body.forEach(r=>{const k=String(r[nc]||'').trim(),v=String(r[mc]||'').trim();if(/^\d+$/.test(k)&&v)m[k]=v.slice(0,80)});
      if(!Object.keys(m).length)return toast(t('rBad'),'bad');D.set.roster=m;save();closeSheet();toast(t('rDone',{n:fmt(Object.keys(m).length)}),'ok');if(xlSrc&&xlSrc.comb)combineFiles(xlSrc.comb)};i.click()};
  const c=$('#rClear');if(c)c.onclick=()=>{D.set.roster={};save();closeSheet();toast(t('rCleared'),'ok');if(xlSrc&&xlSrc.comb)combineFiles(xlSrc.comb)}}
async function xlOut(share){if(!xlSrc)return;try{await needX()}catch(e){return toast(t('needNet'),'bad')}
  const ws=XLSX.utils.aoa_to_sheet(xlSrc.aoa);ws['!cols']=(xlSrc.widths||[]).map(w=>({wch:w}));const wb=XLSX.utils.book_new();if(L()==='ar')wb.Workbook={Views:[{RTL:true}]};XLSX.utils.book_append_sheet(wb,ws,L()==='ar'?'رصد':'Rasd');
  const blob=new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name=((xlSrc.name||(xlSrc.title+' - '+isoD(Date.now())))).replace(/[\\/:*?"<>|]/g,'_')+'.xlsx';
  if(share)return shareFile(blob,name);
  if(!window.RasdNative)return saveFile(blob,name);
  const at=RasdNative.saveFile(name,await b64(blob),blob.type);if(!at)return toast(t('saveNA'),'bad');let canOpen=false;try{canOpen=typeof RasdNative.openSaved==='function'}catch(e){}
  sheet(`<h2>${ic('check')} ${t('xsT')}</h2><div class="sb"><label>${t('xsWhere')}</label><div class="xpath" dir="ltr">${ic('file')}<span>${esc(at)}</span></div><div class="meta">${t('xsHint')}</div>
   <div class="acts" style="flex-direction:column">${canOpen?`<button class="btn pri full" id="xsOpen">${ic('file')} ${t('xsOpen')}</button>`:''}<button class="btn full" data-act="xlShare">${ic('send')} ${t('send')}</button><button class="btn full" data-act="close">${t('done')}</button></div></div>`);
  const o=$('#xsOpen');if(o)o.onclick=()=>{let ok=false;try{ok=RasdNative.openSaved()}catch(e){}if(!ok)toast(t('xsNoApp'),'bad')}}
function xlNameSheet(){if(!xlSrc)return;sheet(`<h2>${ic('edit')} ${t('xnT')}</h2><div class="sb"><label for="xnIn">${t('xnL')}</label><input class="f" id="xnIn" dir="auto" maxlength="80" value="${esc(xlSrc.name||xlSrc.title)}"><div class="meta">${t('xnHint')}</div><div class="acts"><button class="btn pri" id="xnOk">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  const ok=()=>{const v=$('#xnIn').value.replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim();if(!v)return toast(t('nameEmpty'),'bad');xlSrc.name=v;xlSrc.title=v;D.set.combName=v;save();closeSheet();render()};$('#xnOk').onclick=ok;$('#xnIn').onkeydown=e=>{if(e.key==='Enter')ok()};setTimeout(()=>{const i=$('#xnIn');i.focus();i.select()},80)}
const colL=i=>{let s='';i++;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s};
/* read-only view of a file exactly as its Excel sheet comes out */
function xlview(){if(!xlSrc){view='home';return home()}const a=xlSrc.aoa,nc=Math.max(6,...a.map(r=>r.length)),W=xlSrc.widths?xlSrc.widths.map(w=>w*7.5):[160,80,160,80];
  return bar(`<span dir="auto">${esc(xlSrc.title)}</span>`,`<div class="xlacts">${xlSrc.comb?`<button class="ib" data-act="xlName" aria-label="${t('xnT')}">${ic('edit')}</button><button class="ib" data-act="sortS" aria-label="${t('sortT')}">${ic('sort')}</button><button class="ib" data-act="roster" aria-label="${t('rT')}">${ic('user')}</button>`:''}${xlSrc.dl?`<button class="ib" data-act="xlSave" aria-label="${t('save')}">${ic('dl')}</button><button class="ib" data-act="xlShare" aria-label="${t('send')}">${ic('send')}</button>`:''}<button class="ib xzb" data-xz="-1" aria-label="-">−</button><button class="ib xzb" data-xz="1" aria-label="+">+</button></div>`,xlSrc.comb?'xlbar':'')+
  `<div class="xlw" dir="${L()==='ar'?'rtl':'ltr'}"><div class="xls" style="font-size:${Math.round(14*xlZ)}px"><table class="xlt"><thead><tr><th class="xc0"></th>${Array.from({length:nc},(_,j)=>`<th style="min-width:${Math.round((W[j]||100)*xlZ)}px">${colL(j)}</th>`).join('')}</tr></thead>
  <tbody>${a.map((r,i)=>`<tr${i===0?' class="xh"':''}><th class="xc0">${i+1}</th>${Array.from({length:nc},(_,j)=>{const v=r[j]??'';return `<td class="${typeof v==='number'||/^-?\d+(\.\d+)?$/.test(String(v))&&(xlSrc.dl?j>0:j%2===1)?'num':''}" dir="auto">${esc(String(v))}</td>`}).join('')}</tr>`).join('')}
  ${Array.from({length:Math.max(0,25-a.length)},(_,i)=>`<tr><th class="xc0">${a.length+i+1}</th>${'<td></td>'.repeat(nc)}</tr>`).join('')}</tbody></table></div>
  <div class="xlf"><span class="xtab">${esc(L()==='ar'?'رصد':'Rasd')}</span><small>${fmt(Math.max(0,a.length-1))} ${t('xlRows')}</small>${xlSrc.out&&xlSrc.out.length?`<button type="button" class="xout" data-act="xlOutL">${t('rOut',{n:fmt(xlSrc.out.length)})}</button>`:''}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-xz]');if(!b||view!=='xlview')return;xlZ=Math.min(1.8,Math.max(.6,+(xlZ+(+b.dataset.xz)*.15).toFixed(2)));const sc=$('.xls'),x=sc?sc.scrollLeft:0,y=scrollY;render();const s2=$('.xls');if(s2)s2.scrollLeft=x;scrollTo(0,y)});
const bar=(title,extra='',cls='')=>`<div class="bar ${cls}"><div class="in wrap"><button class="ib" data-back="1" aria-label="back">${ic('back')}</button><h1>${title}</h1>${extra}</div></div>`;
const TILES=[['add','addFile','newFile'],['cont','contFile','go:cont'],['prev','preview','go:preview'],['browse','browse','go:browse'],['send','send','send'],['set','settings','go:settings']];
let navStack=[],navCur='home',navBk=false,navY=null;
function navNote(){if(view===navCur)return;if(navBk)navBk=false;else navStack.push({v:navCur,y:scrollY});if(view==='home')navStack=[];navCur=view;if(navStack.length>40)navStack.shift()}
function navBack(){if(view==='settings'&&setSec){setCommit();setSec=null;render();scrollTo(0,0);return}let e=navStack.pop();while(e&&e.v===view)e=navStack.pop();if(view==='browse')archView=null;navBk=true;navY=e?e.y:0;go(e?e.v:'home')}
function render(){navNote();applyLang();const oldW=document.querySelector('#app .shtw'),keepSl=oldW?oldW.scrollLeft:null;$('#app').innerHTML=({home,cont,preview,browse,settings,help,users,uploads,archives,shared,shsheet,xlview}[view]||home)();if(view==='shsheet')shKeepCol(keepSl);if($('#fpager'))requestAnimationFrame(()=>pgFit(false));if(view==='home')homeFit();if(navY!=null){const y=navY;navY=null;requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo(0,y)))}}
async function codeReport(code,list){const hits=[];if(list)for(const [n,q] of list)hits.push({f:{name:n},r:{qty:q}});else for(const f of D.files)for(const r of f.records)if(!r.nm&&r.code===code)hits.push({f,r});if(!hits.length)return toast(t('notFound'),'bad');
  const ord=f=>{const p=pName(f.name);return p?[p.n,p.k==='CW'?0:1,p.late?1:0]:[999,9,9]};hits.sort((a,b)=>{const x=ord(a.f),y=ord(b.f);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]||a.f.name.localeCompare(b.f.name)});
  toast(t('repGen'));try{await Promise.all([loadLib('lib/html2canvas.min.js'),loadLib('lib/jspdf.umd.min.js')])}catch(e){return toast(t('needNet'),'bad')}
  const tot=hits.reduce((s,h)=>s+(+h.r.qty||0),0),el=document.createElement('div');el.dir=L()==='ar'?'rtl':'ltr';
  el.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#13235b;padding:48px 56px;font-family:"IBM Plex Sans Arabic",Outfit,sans-serif;box-sizing:border-box';
  el.innerHTML=`<div style="display:flex;align-items:center;gap:16px;border-bottom:4px solid #2f6bff;padding-bottom:18px"><div style="width:64px;height:64px;flex:none">${(GLOGO||'').replace(/width="\d+" height="\d+"/,'width="64" height="64"')}</div><div style="flex:1"><div style="font:800 30px Outfit,'IBM Plex Sans Arabic',sans-serif">${t('repT')}</div><div style="font-size:15px;color:#6b7486">${esc(new Date().toLocaleString(loc()))}</div></div><div dir="ltr" style="font:700 30px 'IBM Plex Mono',monospace;background:#eaf0ff;border-radius:14px;padding:10px 18px">${esc(code)}</div></div>
  <table style="width:100%;border-collapse:collapse;margin-top:26px;font-size:19px"><thead><tr style="background:#13235b;color:#fff"><th style="padding:12px 16px;text-align:start">${t('repFile')}</th><th style="padding:12px 16px;text-align:end;width:160px">${t('qty')}</th></tr></thead><tbody>
  ${hits.map((h,i)=>`<tr style="background:${i%2?'#f6f7fb':'#fff'}"><td style="padding:12px 16px;border-bottom:1px solid #e6e9f0" dir="ltr">${esc(h.f.name)}</td><td style="padding:12px 16px;border-bottom:1px solid #e6e9f0;text-align:end;font:800 21px Outfit,sans-serif">${esc(h.r.qty??'')}</td></tr>`).join('')}
  <tr style="background:#eaf0ff"><td style="padding:14px 16px;font-weight:800">${t('repTot')}</td><td style="padding:14px 16px;text-align:end;font:800 23px Outfit,sans-serif;color:#2f6bff">${fmt(tot)}</td></tr></tbody></table>
  <div style="margin-top:30px;color:#6b7486;font-size:13px;text-align:center" dir="ltr">Rasd · Powered by Mahmoud Nassar</div>`;
  document.body.appendChild(el);let blob;try{const cv=await html2canvas(el,{scale:2,backgroundColor:'#fff'});const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'pt',format:'a4'});const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight(),h=cv.height*W/cv.width;
    let y=0;const img=cv.toDataURL('image/jpeg',.92);while(y<h){pdf.addImage(img,'JPEG',0,-y,W,h);y+=H;if(y<h)pdf.addPage()}blob=pdf.output('blob')}catch(e){console.error(e);el.remove();return toast(t('saveNA'),'bad')}el.remove();
  const nm='Rasd '+code.replace(/[\\/:*?"<>|]/g,'_')+'.pdf';
  sheet(`<h2>${ic('file')} ${t('repT')}</h2><div class="sb"><div class="upinfo"><div class="g"><b dir="ltr">${esc(code)}</b><span>${fmt(hits.length)} ${t('filesL')} · ${t('repTot')} ${fmt(tot)}</span></div></div><div class="sendg2"><button data-rp="share"><span style="background:linear-gradient(#a98bff,#6a3df0)">${ic('send')}</span>${t('repShare')}</button><button data-rp="save"><span style="background:linear-gradient(#3ddc84,#139a4b)">${ic('dl')}</span>${t('repSave')}</button></div><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-rp]')?.dataset.rp;if(!k)return;closeSheet();if(k==='save')return saveFile(blob,nm);return shareFile(blob,nm)}}
/* ---------- shared sheet (beta): one server file per level, columns CW1 HW1 CW2 HW2 … ---------- */
const shOn=()=>!!(LS.get('rasd_cfg')||{}).shared;
async function cfgLoad(){try{const fx=await fbUser(),d=await fx.fs.getDoc(fx.fs.doc(fx.db,'rasd_cfg','main'));const c=d.exists()?d.data():{};const was=shOn();LS.set('rasd_cfg',c);try{tplPull(c)}catch(e){}if(was!==shOn()&&view==='home')render()}catch(e){}}
let shMode=false,shList=null,shErr='',shCur=null,shRows=null,shUnsub=null,shQ='',shCol=null;
const colOk=k=>/^(CW|HW)([1-9]|[1-3]\d|40)$/.test(k);const colOrd=c=>{const m=/^(CW|HW)(\d+)$/.exec(c);return m?(+m[2])*2+(m[1]==='HW'?1:0):999};
const shId=c=>encodeURIComponent(c).replace(/\./g,'%2E').slice(0,700);

/* 1.6.4: the passing messages go away with a swipe: the undo bar down or to a side, the ones on top up or to a side */
(()=>{let s=null,moved=0;
  const base=el=>el.classList.contains('undob')?'translate(-50%,0) ':'';
  const off=(el,dx,dy)=>{const up=el.classList.contains('tbox'),y=up?Math.min(0,dy):Math.max(0,dy);return Math.abs(dx)>Math.abs(y)?[dx,0]:[0,y]};
  document.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('.undob.on,.tbox');s=el?{el,x:e.clientX,y:e.clientY,d:false}:null});
  document.addEventListener('pointermove',e=>{if(!s)return;const [x,y]=off(s.el,e.clientX-s.x,e.clientY-s.y);if(!s.d){if(Math.abs(x)<9&&Math.abs(y)<9)return;s.d=true;s.el.style.transition='none';try{s.el.setPointerCapture(e.pointerId)}catch(_){}}
    s.el.style.transform=base(s.el)+`translate(${x}px,${y}px)`;s.el.style.opacity=Math.max(.25,1-Math.hypot(x,y)/220)});
  const end=cancel=>e=>{if(!s)return;const {el,d}=s,[x,y]=off(el,e.clientX-s.x,e.clientY-s.y);s=null;if(!d)return;moved=Date.now();el.style.transition='transform .18s ease-out,opacity .18s ease-out';
    if(!cancel&&Math.hypot(x,y)>46){el.style.transform=base(el)+`translate(${x*5}px,${y*5}px)`;el.style.opacity=0;setTimeout(()=>{if(el.classList.contains('tbox'))el.remove();else undoHide();el.style.cssText=''},180)}
    else{el.style.transform='';el.style.opacity='';setTimeout(()=>el.style.transition='',200)}};
  document.addEventListener('pointerup',end(false));document.addEventListener('pointercancel',end(true));
  /* the finger lifting after a swipe is not a tap on the button under it */
  document.addEventListener('click',e=>{if(Date.now()-moved<350&&e.target.closest&&e.target.closest('.undob,.tbox')){e.stopPropagation();e.preventDefault()}},true)})();
