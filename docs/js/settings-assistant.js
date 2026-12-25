// Rasd: Settings, undo, file summary, first-run tour, the assistant, help — and the line that starts the app (gate)
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
gate();
{const bt=$('#boot');$('#bootName').textContent=t('app');$('#bootSub').textContent=t('bootSub');/* 1.5.3: the splash leaves as soon as the first screen is drawn, and the scanner and Excel libraries load when the phone is idle */
const idle=(f,ms)=>window.requestIdleCallback?requestIdleCallback(f,{timeout:ms}):setTimeout(f,ms/3);
requestAnimationFrame(()=>setTimeout(()=>{bt.classList.add('gone');setTimeout(()=>{bt.remove();idle(()=>{needZ().then(()=>{try{worker()}catch(e){}initDec()}).catch(()=>{});idle(()=>needX().catch(()=>{}),12000)},3000)},260)},180))}

/* ---------- text size (native WebView text zoom; CSS zoom on the web version) ---------- */
var fsNow=null;
function applyFs(){const n=+((view==='settings'&&draft&&draft.fs)||D.set.fs)||100;if(n===fsNow)return;fsNow=n;
  try{if(window.RasdNative&&RasdNative.textZoom){RasdNative.textZoom(n);document.documentElement.style.zoom=''}else document.documentElement.style.zoom=n===100?'':String(n/100)}catch(e){}}

/* ---------- settings: sections, every change saved at once ---------- */
var setSec=null;
const SETK=['look','md','fs','mode','note','dayGroups','cheer','eco','sleep','sleepMin','defQty','formats','delay','sound','snd','dsnd','vib','ext','lang'];
const SECS=[['look','pal','#6aa8ff,#2459e8'],['scan','scan','#3ddc84,#139a4b'],['cam','cam','#ffc145,#ef8a00'],['files','file','#3fd6c3,#0f9488'],['ai','spark','#a98bff,#6a3df0']];
const secT={look:'sLook',scan:'sScan',cam:'sCam',files:'sFiles',ai:'sAi'};
function setCommit(){if(view!=='settings'||!draft)return;syncDraft();
  if(!draft.formats||!draft.formats.length){draft.formats=[...D.set.formats];toast(t('pickFmt'),'bad');const y=scrollY;render();scrollTo(0,y);return}
  const old=D.set,nw={...old};SETK.forEach(k=>{if(draft[k]!==undefined)nw[k]=JSON.parse(JSON.stringify(draft[k]))});
  if(JSON.stringify(old)===JSON.stringify(nw))return;
  const fm=JSON.stringify(old.formats)!==JSON.stringify(nw.formats),lg=old.lang!==nw.lang;
  D.set=nw;if(fm)decInit=false;save();applyFs();if(lg){const y=scrollY;render();scrollTo(0,y)}}
const icBox=(k,g)=>`<span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(${g});flex:none">${ic(k)}</span>`;
function setSecBody(k,s){
  if(k==='look')return `<div class="grp"><div class="swatches">${LOOKS.map(([lk,c])=>`<button class="sw ${s.look===lk?'on':''}" data-look="${lk}"><span style="background:${c}">${s.look===lk?ic('check'):''}</span>${t('c_'+lk)}</button>`).join('')}</div>
  <div class="step col"><b>${t('modeL')}</b><div class="seg full">${['auto','light','dark'].map(m=>`<button data-md="${m}" class="${s.md===m?'on':''}">${t('md_'+m)}</button>`).join('')}</div></div>
  <div class="step col"><b>${t('fsL')}</b><small class="meta">${t('fsSub')}</small><div class="seg full">${[90,100,115,130].map(n=>`<button data-fs="${n}" class="${(+s.fs||100)===n?'on':''}" style="font-size:${Math.round(13*n/100)}px">${t('fs'+n)}</button>`).join('')}</div></div></div>`;
  if(k==='scan')return `<div class="grp">${MODES.map(m=>`<button class="opt ${s.mode===m?'on':''}" data-mode="${m}"><i></i>${t('m_'+m)}</button>`).join('')}
  <label class="ck" style="color:var(--txt);margin:4px 0 0"><input type="checkbox" id="sNote" ${s.note?'checked':''}> ${t('addNote')}</label>
  <label class="swrow" style="margin:10px 0 0;border-radius:14px"><span class="g"><b>🎉 ${t('chT')}</b><small>${t('chSub')}</small></span><input type="checkbox" class="sw2" id="sCheer" ${s.cheer!==false?'checked':''}></label>
  <div class="step col" style="border-top:1px solid var(--line);margin-top:8px;padding-top:12px"><b>${t('defQ')}</b><small class="meta">${t('defQSub')}</small><input class="f" id="sDefQ" inputmode="decimal" value="${esc(s.defQty??'1')}" style="max-width:160px"></div></div>`;
  if(k==='cam')return `<h2 class="sh">${t('scanOnly')}</h2><div class="grp"><div class="fmts">${FMTS.map(([fk,lb])=>`<label class="ck" style="color:var(--txt);margin:0"><input type="checkbox" data-fmt="${fk}" ${s.formats.includes(fk)?'checked':''}><span class="mono">${lb}</span></label>`).join('')}</div></div>
  <h2 class="sh">${t('delay')}</h2><div class="grp"><div class="step"><span class="meta">${t('secs')}</span><div class="ctl"><button data-dl="-0.5" aria-label="-">−</button><output id="dlv">${fmt(s.delay)}</output><button data-dl="0.5" aria-label="+">+</button></div></div>
  <label class="ck" style="color:var(--txt);margin:0"><input type="checkbox" id="sSound" ${s.sound?'checked':''}> ${t('sound')}</label>
  ${[['snd','sndT',SND,'tick'],['dsnd','dsndT',DSND,'fall']].map(([k2,lb,set,def])=>`<div class="sndl"><b>${t(lb)}</b><div class="sndg">${Object.keys(set).map(n=>`<button type="button" data-snd="${k2}" data-v="${n}" class="${(set[s[k2]]?s[k2]:def)===n?'on':''}">${ic(n==='none'?'x':'play')}<span>${t('sn_'+n)}</span></button>`).join('')}</div></div>`).join('')}<label class="ck" style="color:var(--txt);margin:0"><input type="checkbox" id="sVib" ${s.vib?'checked':''}> ${t('vib')}</label>
  <label class="swrow" style="margin:10px 0 0;border-radius:14px"><span class="g"><b>🔋 ${t('ecoT')}</b><small>${t('ecoSub')}</small></span><input type="checkbox" class="sw2" id="sEco" ${s.eco?'checked':''}></label>
  <label class="swrow" style="margin:10px 0 0;border-radius:14px"><span class="g"><b>😴 ${t('slpSet')}</b><small>${t('slpSetSub')}</small></span><input type="checkbox" class="sw2" id="sSleep" ${s.sleep?'checked':''}></label>
  <div class="slpmin ${s.sleep?'':'off'}" id="sSleepRow"><span>${t('slpAfter')}</span><input class="f" id="sSleepMin" inputmode="decimal" value="${esc(s.sleepMin??1)}"><span>${t('slpMinU')}</span></div></div>`;
  if(k==='files')return `<div class="grp"><div class="step"><b>${t('ext')}</b>${dd('sExt',['xls','xlsx','csv'].map(x=>[x,'.'+x]),s.ext,'sm mono')}</div>
  <div class="step"><b>${t('language')}</b><div class="seg"><button data-lg="ar" class="${s.lang==='ar'?'on':''}">عربي</button><button data-lg="en" class="${s.lang==='en'?'on':''}">English</button></div></div>
  <label class="swrow" style="margin:10px 0 0;border-radius:14px"><span class="g"><b>📅 ${t('dgT')}</b><small>${t('dgSub')}</small></span><input type="checkbox" class="sw2" id="sDayG" ${s.dayGroups!==false?'checked':''}></label></div>
  ${isAdm()?`<h2 class="sh">${t('shT')}</h2><div class="grp" style="padding:0"><label class="swrow" style="margin:0;border-radius:0"><span class="g"><b>${t('shOnL')}</b><small>${t('shOnSub')}</small></span><input type="checkbox" class="sw2" id="shT" ${shOn()?'checked':''}></label></div>`:''}`;
  if(k==='ai'){const has=!!aiKey();return `<div class="grp aiset"><button class="rowi" data-ai="open" style="border:0;padding-inline:0">${aiAv('')}<div class="g"><h3>${t('aiT')}</h3><div class="meta">${has?t('aiSubOn'):t('aiSubOff')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button></div>
  <h2 class="sh">${t('aiKeyT')}</h2><div class="grp"><p class="meta" style="margin:10px 0 6px;font-size:14px">${t('aiKeyWhy')}</p>
  <ol class="meta aisteps"><li>${t('aiKeyS1',{l:`<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>${t('aiKeyLink')}</b></a>`})}</li><li>${t('aiKeyS2')}</li><li>${t('aiKeyS3')}</li></ol>
  ${has?`<div class="aihave">${ic('check')} ${t('aiKeyHave')}</div>`:''}
  <input class="f" id="aiKIn" type="password" dir="ltr" autocomplete="off" spellcheck="false" placeholder="${t('aiKeyPh')}">
  <div class="aikerr hide" id="aiKErr"></div>
  <div class="btns2"><button class="btn pri" data-ai="keySave">${t('aiKeySave')}</button>${has?`<button class="btn bad" data-ai="keyDel">${ic('trash')} ${t('aiKeyDel')}</button>`:''}</div>
  <p class="meta" style="margin:12px 0 4px;font-size:13px">${t('aiKeyPriv')}</p></div>`}
  return ''}
function settings(){
  draft=draft||JSON.parse(JSON.stringify(D.set));const s=draft;
  if(setSec&&secT[setSec])return bar(t(secT[setSec]))+`<main class="wrap setw">${setSecBody(setSec,s)}<div class="autos">${ic('check')} ${t('autoSave')}</div></main>`;
  return bar(t('settings'))+`<main class="wrap setw"><div class="grp" style="padding:0">${SECS.map(([k,i,g],n)=>`<button class="rowi" data-sec="${k}" style="border:0;${n?'border-top:1px solid var(--line)':''}">${icBox(i,g)}<div class="g"><h3>${t(secT[k])}</h3><div class="meta">${t(secT[k]+'Sub')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button>`).join('')}</div>
  <h2 class="sh">${t('backup')}</h2><div class="grp" style="padding:0"><button class="rowi" data-act="bk" style="border:0">${bkBadge()}<div class="g"><h3>${t('bk')}</h3><div class="meta" id="bkLine">${bkStatus().t} · ${bkStatus().s}</div></div>${ic('chev','style="width:26px;height:26px"')}</button></div>
  ${accMe()?`<h2 class="sh">${t('acc')}</h2><div class="grp" style="padding:0"><div class="rowi" style="border:0"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#6aa8ff,#2459e8);flex:none">${ic('user')}</span><div class="g"><h3 dir="ltr" style="text-align:start">${esc(accMe().e)}</h3><div class="meta">${isAdm()?t('accAdm'):t('accUser')}</div></div></div>
  <button class="rowi" data-act="preSheet" style="border:0;border-top:1px solid var(--line)"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#ffc145,#ef8a00);flex:none">${ic('cal')}</span><div class="g"><h3>${t('prT')}</h3><div class="meta">${t('prSub')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button>
  <button class="rowi" data-act="accOut" style="border:0;border-top:1px solid var(--line)"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#94a3b8,#475569);flex:none">${ic('logout')}</span><div class="g"><h3>${t('accOut')}</h3></div></button></div>
  ${isAdm()?`<h2 class="sh">${t('admSec')} <small>${t('admSecSub')}</small></h2><div class="grp" style="padding:0"><button class="rowi" data-act="tplEd" style="border:0"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#7c8cff,#4f5fe0);flex:none">${ic('edit')}</span><div class="g"><h3>${t('tpT')}</h3><div class="meta">${t('tpSub')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button>
  <button class="rowi" data-act="goUpl" style="border:0;border-top:1px solid var(--line)"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#3fd6c3,#0f9488);flex:none">${ic('cloud')}</span><div class="g"><h3>${t('upls')}</h3><div class="meta">${t('uplsSub')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button>
  <button class="rowi" data-act="goUsers" style="border:0;border-top:1px solid var(--line)"><span class="aic" style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#fff;background:linear-gradient(#a98bff,#6a3df0);flex:none">${ic('users')}</span><div class="g"><h3>${t('users')}${reqN?` <span class="rqn">${fmt(reqN)}</span>`:''}</h3><div class="meta">${reqN?t('rqNew',{n:fmt(reqN)}):t('usersSub')}</div></div>${ic('chev','style="width:26px;height:26px"')}</button></div>`:''}`:''}
  <div class="autos">${ic('check')} ${t('autoSave')}</div></main>`;
}
/* the page's own controls save the moment they change */
document.addEventListener('click',e=>{if(view!=='settings')return;const sc=e.target.closest('[data-sec]');if(sc){setCommit();setSec=sc.dataset.sec;render();scrollTo(0,0);return}
  const fz=e.target.closest('[data-fs]');if(fz&&draft){draft.fs=+fz.dataset.fs;setCommit();const y=scrollY;render();scrollTo(0,y);return}
  if(draft&&e.target.closest('#app'))setTimeout(setCommit,0)});
document.addEventListener('change',e=>{if(view==='settings'&&draft&&e.target.closest('#app')&&e.target.id!=='shT'&&e.target.id!=='aiKIn')setCommit()});

/* ---------- undo after deleting a code ---------- */
var undoT=null;
function undoShow(msg,fn){let u=$('#undoBar');if(!u){u=document.createElement('div');u.id='undoBar';u.className='undob';u.setAttribute('role','status');document.body.appendChild(u)}
  u.innerHTML=`<span></span><button type="button">${ic('restore')} ${t('undo')}</button>`;u.firstChild.textContent=msg;u.style.cssText='';u.classList.add('on');clearTimeout(undoT);
  u.querySelector('button').onclick=()=>{clearTimeout(undoT);u.classList.remove('on');fn()};undoT=setTimeout(()=>u.classList.remove('on'),6000)}
function undoHide(){clearTimeout(undoT);const u=$('#undoBar');if(u)u.classList.remove('on')}

/* ---------- file summary: average, highest, lowest and how the grades spread ---------- */
function fStats(f){if(!f||D.set.mode==='sn'||D.set.mode==='q1')return null;const qs=f.records.map(r=>r.qty).filter(v=>v!==''&&v!=null&&!isNaN(+v)).map(Number);if(qs.length<2||Math.max(...qs)===Math.min(...qs))return null;
  const sum=qs.reduce((a,b)=>a+b,0),mx=Math.max(...qs),mn=Math.min(...qs),res={n:qs.length,avg:sum/qs.length,max:mx,min:mn,bins:null};
  if(mx<=10&&mn>=0){const b=[0,0,0,0,0];qs.forEach(q=>{b[q>=10?0:q>=9?1:q>=8?2:q>=5?3:4]++});res.bins=b}return res}
function fStatsHTML(f){const s=fStats(f);if(!s)return '';const r2=n=>fmt(Math.round(n*100)/100);
  const cols=['#16a34a','#22c55e','#84cc16','#f5a524','#e5484d'],lbs=[fmt(10),fmt(9)+' – '+fmt(9.5),fmt(8)+' – '+fmt(8.5),fmt(5)+' – '+fmt(7.5),t('stLt5')];
  return `<div class="fst wrap"><div class="fsr"><span><small>${t('stAvg')}</small><b>${r2(s.avg)}</b></span><span><small>${t('stMax')}</small><b>${fmt(s.max)}</b></span><span><small>${t('stMin')}</small><b>${fmt(s.min)}</b></span></div>
  ${s.bins?`<div class="fsb" aria-hidden="true">${s.bins.map((n,i)=>n?`<i style="flex:${n};background:${cols[i]}"></i>`:'').join('')}</div><div class="fsl">${s.bins.map((n,i)=>n?`<span><i style="background:${cols[i]}"></i>${lbs[i]} <b>${fmt(n)}</b></span>`:'').join('')}</div>`:''}</div>`}

/* ---------- first-run tour ---------- */
var tourI=0;
const TOUR=[['logo','tour1T','tour1'],['add','tour2T','tour2'],['send','tour3T','tour3'],['ai','tour4T','tour4']];
function tourOpen(){return !!$('#tourOv')}
function tourShow(i){tourI=i;let o=$('#tourOv');if(!o){o=document.createElement('div');o.id='tourOv';o.className='tour';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');document.body.appendChild(o)}
  const [a,h,p]=TOUR[i],last=i===TOUR.length-1,art=a==='ai'?`<div class="tav">${aiAv('lg')}</div>`:a==='logo'?appIcon.replace('width="84" height="84"','width="104" height="104"'):ART[a];
  o.innerHTML=`<div class="tc"><button type="button" class="tskip" data-tour="skip">${t('tourSkip')}</button><div class="tart">${art}</div><h2>${t(h)}</h2><p>${t(p)}</p>
  <div class="tdots">${TOUR.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div><button type="button" class="btn pri full" data-tour="${last?'done':'next'}">${last?t('tourGo'):t('tourNext')}</button></div>`}
function tourClose(){LS.set('rasd_tour',1);const o=$('#tourOv');if(o)o.remove()}
function tourMaybe(){if(LS.get('rasd_tour'))return;if(D.files.length){LS.set('rasd_tour',1);return}if($('#gate')||$('#veil').classList.contains('on')||view!=='home')return;tourShow(0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const k=b.dataset.tour;if(k==='next')return tourShow(Math.min(TOUR.length-1,tourI+1));tourClose();if(k==='again')tourShow(0)});

/* ---------- Rasd assistant: built-in help (offline), Gemini only with the user's own key ---------- */
const AIK='rasd_aikey',AI_MODELS=['gemini-flash-latest','gemini-2.5-flash'];
function aiKey(){try{return localStorage.getItem('rasd_aikey')||''}catch(e){return ''}}
function aiAv(sz){return `<span class="aiav ${sz}">${ic('aiSpark')}</span>`}
/* w: words people use (Arabic + English), q: the question shown as a suggestion, a: the answer, go: where "take me there" goes */
const AIKB=[
 {id:'new',w:'ملف جديد انشاء انشئ اعمل ابدا ابتدي افتح جديد بدايه اول مره new file create start begin',q:['إزاي أعمل ملف جديد؟','How do I make a new file?'],a:['دوس «ملف جديد» في الصفحة الرئيسية، اختار اسم الملف من الخانات (التكليف، الجامعة، النوع، السكاشن) أو اكتبه بإيدك، ودوس «إنشاء». الكاميرا هتفتح على طول وتبدأ ترصد.','Tap “Add file” on the home page, pick the file name from the slots (assignment, university, type, sections) or type it, and tap create. The camera opens right away so you can start scanning.'],go:'newFile'},
 {id:'scan',w:'امسح مسح اسكان كود باركود الكاميرا كاميرا ارصد رصد درجه درجات طالب طلبه اسجل تسجيل scan barcode camera grade record student',q:['إزاي أرصد درجة طالب؟','How do I record a student’s grade?'],a:['افتح الملف (جديد أو من «كمّل على ملف»)، ووجّه الكاميرا على باركود الطالب. أول ما يتقري هيظهرلك مربع تكتب فيه الدرجة وتحفظ، وبعدها الكاميرا ترجع للطالب اللي بعده. لو التطبيق بيقول «تمام» على 10 و9 و8 دي احتفالات تقدر تقفلها من الإعدادات.','Open the file (new, or from “Continue file”) and point the camera at the student’s barcode. Once it reads, a box opens for the grade; save it and the camera moves on to the next student.'],go:'scanGo'},
 {id:'cont',w:'كمل كمّل اكمل اكمّل ملف قديم ارجع لملف continue old file resume',q:['إزاي أكمّل على ملف قديم؟','How do I continue an old file?'],a:['دوس «كمّل على ملف» في الصفحة الرئيسية واختار الملف، والكاميرا هتفتح على طول. ولو هو آخر ملف اشتغلت عليه، هتلاقي زرار «كمّل رصد» في الصفحة الرئيسية تحت المربعات.','Tap “Continue file” on the home page and pick the file; the camera opens right away. If it is the last file you used, the home page has a “Continue scanning” button under the tiles.'],go:'cont'},
 {id:'manual',w:'يدوي يدويا بايدي اكتب الكود الكيبورد كيبورد مش بيقرا مش بيتقري مقروء ممسوح manual type keyboard unreadable',q:['الكود مش بيتقري، أكتبه إزاي؟','The code won’t read — how do I type it?'],a:['في «عرض البيانات» تحت فيه زرار الكيبورد «يدوي»، وفي شاشة الكاميرا كمان. دوس عليه واكتب الكود والدرجة بإيدك.','“Data preview” has a keyboard button (“Manual”) at the bottom, and so does the camera screen. Tap it and type the code and grade.'],go:'preview'},
 {id:'photo',w:'صوره صور الصور جاليري معرض استوديو photo picture gallery image',q:['أقدر أرصد من صورة؟','Can I scan from a photo?'],a:['أيوه. في شاشة الكاميرا فيه «صورة» تصوّر بيها الباركود، و«من الصور» تختار صورة محفوظة على الموبايل وهو يقرا الكود منها.','Yes. The camera screen has “Photo” to take a picture of the barcode, and “From photos” to pick a saved picture; the code is read from it.'],go:'scanGo'},
 {id:'torch',w:'فلاش نور ضلمه ضلمة زوم قرب تقريب بعيد صغير torch flash light dark zoom',q:['إزاي أشغّل الفلاش أو الزووم؟','How do I use the flash or zoom?'],a:['في شاشة الكاميرا فيه زرار للفلاش لو المكان ضلمة، وزرار للزووم يقرّب الكود لو صغير أو بعيد.','The camera screen has a flash button for dark places and a zoom button for small or far codes.'],go:'scanGo'},
 {id:'edit',w:'عدل اعدل تعديل غير اغير امسح احذف حذف مسح درجه غلط كود غلط اترصد غلط تراجع رجع edit change delete remove wrong undo',q:['إزاي أعدّل أو أمسح درجة؟','How do I edit or delete a grade?'],a:['افتح «عرض البيانات»: دوس على أي كود عشان تعدّل درجته، أو ✕ جنبه عشان تمسحه. ولو مسحت بالغلط، هيظهر تحت زرار «تراجع» لثواني يرجّعه.','Open “Data preview”: tap a code to edit its grade, or ✕ next to it to delete it. If you delete by mistake, an “Undo” button shows at the bottom for a few seconds.'],go:'preview'},
 {id:'dup',w:'متكرر مكرر اتكرر تكرار مرتين تاني اترصد قبل كده موجود قبل duplicate twice already again repeated',q:['ليه الكود مش بيترصد مرتين؟','Why won’t a code be recorded twice?'],a:['رصد بيمنع إن نفس الكود يتسجل مرتين في نفس الملف: لو مسحته تاني هيقولك درجته، وتختار تعدّلها أو تمسحها أو تسيبها. ولو الملف في تصنيف مشترك، الكود مش بيترصد لو معيد تاني رصده في ملف بنفس أول 3 خانات من الاسم.','Rasd won’t record the same code twice in one file: scanning it again shows its grade so you can edit, delete or keep it. In a shared category, a code isn’t recorded if another TA already has it in a file with the same first 3 name slots.'],go:'help'},
 {id:'send',w:'ابعت ابعته ارسل ارسال واتس واتساب ايميل بريد احفظ حفظ اكسل excel شير مشاركه send share whatsapp email mail save export',q:['إزاي أبعت الملف واتساب أو أحفظه Excel؟','How do I send the file or save it as Excel?'],a:['دوس «إرسال ملف» في الصفحة الرئيسية (أو زرار الإرسال في عرض البيانات): تقدر تحفظ الملف على الموبايل، أو تبعته واتساب أو إيميل، أو ترفعه على Drive. امتداد الملف (xlsx أو xls أو csv) بتختاره من الإعدادات.','Tap “Send file” on the home page (or the send button in Data preview): save the file on the phone, send it by WhatsApp or e-mail, or upload it to Drive. Pick the extension (xlsx, xls, csv) in Settings.'],go:'send'},
 {id:'upload',w:'ارفع رفع السيرفر سيرفر الدكتور للدكتور تسليم سلم upload submit server',q:['إزاي أرفع الملف للسيرفر؟','How do I upload a file to the server?'],a:['افتح الملف في «عرض البيانات» ودوس «ارفع» فوق، واختار بياناتك (اسمك والسكشن). ولو عاوز ترفع كذا ملف، دوسة طويلة في التصفح وحددهم ودوس «ارفع». اسمك والسكاشن بتظبطهم من الإعدادات ← «بياناتي للرفع».','Open the file in “Data preview”, tap “Upload” at the top and pick your details (name and section). For several files, long-press in Browse, select them and tap “Upload”. Set your name and sections in Settings → “My upload details”.'],go:'preview'},
 {id:'prof',w:'بياناتي اسمي اسم السكاشن السكشن سكشن مواعيد ميعاد profile name section sections times',q:['أظبط اسمي والسكاشن فين؟','Where do I set my name and sections?'],a:['من الإعدادات ← «بياناتي للرفع»: تكتب اسمك والسكاشن اللي معاك ومواعيدها، وبتختار منها وقت الرفع.','Settings → “My upload details”: your name, your sections and their times; you pick from them when uploading.'],go:'preSheet'},
 {id:'browse',w:'تصفح غير اسم اسم الملف اغير اسم امسح ملف احذف ملف ملفاتي كل الملفات دور ابحث بحث rename delete file browse files search',q:['إزاي أغيّر اسم ملف أو أمسحه؟','How do I rename or delete a file?'],a:['من «تصفح الملفات»: تقدر تدوّر على أي ملف بالاسم، وتغيّر اسمه أو تمسحه من الزراير اللي جنبه.','In “Browse files” you can search files by name and rename or delete them with the buttons next to each one.'],go:'browse'},
 {id:'sel',w:'حدد تحديد اكتر من ملف كذا ملف كله مره واحده دوسه طويله ضغطه طويله select multiple many long press',q:['إزاي أحدد أكتر من ملف؟','How do I select several files?'],a:['دوسة طويلة على أي ملف في التصفح، وبعدها دوس على الباقي. تحت هتلاقي: ارفع، ابعت، دمج، شيت مجمّع، نقل لتصنيف، أرشفة، ومسح.','Long-press any file in Browse, then tap the others. At the bottom you get: upload, send, merge, combined sheet, move to category, archive and delete.'],go:'browse'},
 {id:'merge',w:'دمج ادمج ملفين ملف واحد اجمع merge join',q:['إزاي أدمج ملفين في ملف واحد؟','How do I merge two files?'],a:['في التصفح حدد الملفات بدوسة طويلة، ودوس «دمج». الأكواد بتتجمع في ملف واحد.','In Browse, long-press to select the files and tap “Merge”; their codes go into one file.'],go:'browse'},
 {id:'comb',w:'شيت مجمع مجمّع تجميع جمع كل الدرجات مجموع اجمالي جدول تكليفات كلها combine combined sheet total table',q:['إزاي أعمل شيت فيه كل التكليفات والمجموع؟','How do I make one sheet with all assignments and the total?'],a:['حدد ملفات التكليفات في التصفح ودوس «شيت مجمّع»: بيطلع جدول فيه كل طالب، ودرجته في كل تكليف، والمجموع. تقدر ترتّبه وتغيّر اسمه وتحفظه أو تبعته Excel.','Select the assignment files in Browse and tap “Combined sheet”: a table with every student, their grade in each assignment and the total. You can sort it, rename it and save or send it as Excel.'],go:'browse'},
 {id:'roster',w:'كشف الاسماء كشف اسماء الطلبه اسامي اسم الطالب الاسم جنب الرقم roster names list',q:['إزاي أخلي اسم الطالب يظهر جنب رقمه؟','How do I show student names next to numbers?'],a:['افتح شيت مجمّع، ودوس أيقونة الشخص فوق «كشف الأسماء»، وارفع ملف Excel فيه رقم كل طالب واسمه. أي ترتيب أعمدة ينفع، والتطبيق بيعرف عمود الرقم والاسم لوحده.','Open a combined sheet, tap the person icon (“Names list”) and load an Excel file with each student’s number and name. Any column order works.'],go:'browse'},
 {id:'cat',w:'تصنيف تصنيفات قسم اقسام فولدر فولدرات مجلد تقسيم category categories folder tag shared مشترك',q:['إزاي أعمل تصنيفات للملفات؟','How do I make categories?'],a:['في «تصفح» أو «كمّل على ملف» فيه شريط التصنيفات فوق: + تعمل تصنيف جديد، ودوسة طويلة عليه تعدّله أو تخليه مشترك. ولو عاوز تنقل ملفات، حددها ودوس «نقل».','“Browse” and “Continue file” have a category bar: + makes a new category, a long press edits it or makes it shared. To move files, select them and tap “Move”.'],go:'browse'},
 {id:'arch',w:'ارشيف ارشفه أرشفة ترم خلص قديمه اخبي archive old term hide',q:['إزاي أأرشف ملفات الترم اللي خلص؟','How do I archive last term’s files?'],a:['حدد الملفات في التصفح ودوس «أرشفة». بتختفي من القايمة وتفضل محفوظة، وتلاقيها من أيقونة الصندوق فوق في التصفح («الأرشيف»).','Select the files in Browse and tap “Archive”. They leave the list and stay saved; find them from the box icon at the top of Browse (“Archive”).'],go:'archives'},
 {id:'find',w:'الكود موجود فين فين الكود دور على كود ابحث عن كود بحث بالكود طالب موجود في انهي ملف find where code search which file',q:['إزاي أعرف كود طالب موجود في أنهي ملف؟','How do I find which files have a code?'],a:['في «تصفح الملفات» دوس «امسح كود وشوف هو موجود فين» وامسح كود الطالب، وهيقولك هو في أنهي ملفات ودرجته في كل واحد.','In “Browse files” tap “Scan a code to see where it is” and scan the student’s code: you see every file that holds it and the grade in each.'],go:'findScan'},
 {id:'imp',w:'استيراد استورد ملف من برا ملفات قديمه اكسل موجود import existing excel',q:['أقدر أدخّل ملف Excel عندي؟','Can I import an Excel file I have?'],a:['أيوه. في «تصفح الملفات» دوس أيقونة الاستيراد فوق واختار ملفات Excel أو CSV، وهتتحول لملفات رصد.','Yes. In “Browse files” tap the import icon at the top and pick Excel or CSV files; they become Rasd files.'],go:'browse'},
 {id:'bk',w:'نسخه احتياطيه نسخ احتياطي باك اب درايف جوجل درايف استرجاع استرجع رجع البيانات ضاعت اتمسحت موبايل جديد backup drive restore lost new phone',q:['إزاي أعمل نسخة احتياطية على Drive؟','How do I back up to Google Drive?'],a:['دوس «النسخ الاحتياطي» في الصفحة الرئيسية: شغّل النسخ التلقائي على Google Drive وكل تعديل بيترفع لوحده، أو احفظ نسخة دلوقتي. ولو غيّرت الموبايل، من نفس المكان تسترجع بياناتك.','Tap “Backup” on the home page: turn on automatic Google Drive backup so every change uploads by itself, or back up now. On a new phone you restore from the same place.'],go:'bk'},
 {id:'sh',w:'شيت مشترك المشترك ليفل ليفلات كل المعيدين ملف السيرفر ناقصين احصائيات shared sheet level missing statistics',q:['إيه هو الشيت المشترك؟','What is the shared sheet?'],a:['لو مفعّل، فيه ملف واحد على السيرفر لكل ليفل، بيرصد فيه المعيدين اللي الأدمن اختارهم ويشوفوا نفس الدرجات، وتقدر تنزّله Excel. بيظهر كصف في الصفحة الرئيسية، والأدمن بس اللي يشغّله أو يقفله من الإعدادات، وهو بس اللي يعمل شيت أو يرفعه ويختار مين يشوفه (من زرار النقط ← «مين يشوف الشيت»). كل شيت اسمه بالليفل والترم والسنة، وجواه إحصائيات وزرار «الناقصين». ولما الشيت يخلص، الأدمن يأرشفه من زرار النقط، ويرجّعه من «الأرشيف» تحت القايمة.','When on, there is one server file per level, scanned into and seen by the TAs the admin picks, and it downloads as Excel. It shows as a row on the home page; only the admin turns it on or off in Settings, creates or uploads a sheet and picks who sees it (dots button → “Who sees this sheet”). Each sheet is named by level, term and year and shows statistics with a “Missing” filter. When a sheet is finished, the admin archives it from the dots button and can bring it back from “Archive” under the list.'],go:'shared'},
 {id:'set',w:'الاعدادات اعدادات ضبط ظبط اظبط settings options',q:['فين الإعدادات؟','Where are the settings?'],a:['دوس «الإعدادات» في الصفحة الرئيسية. بقت أقسام: الشكل والخط، الرصد، الكاميرا والأكواد، الملفات واللغة، والمساعد. وأي تعديل بيتحفظ لوحده.','Tap “Settings” on the home page. It has sections: look and text, scanning, camera and codes, files and language, and the assistant. Every change saves by itself.'],go:'settings'},
 {id:'look',w:'لون الوان اللون شكل الشكل ليلي دارك غامق فاتح ثيم مود dark light theme colour color mode',q:['إزاي أغيّر اللون أو أشغّل الوضع الليلي؟','How do I change colours or use dark mode?'],a:['من الإعدادات ← «الشكل والخط»: تختار لون التطبيق، والوضع (تلقائي أو فاتح أو غامق).','Settings → “Look and text”: pick the app colour and the mode (auto, light or dark).'],go:'set:look'},
 {id:'fs',w:'الخط خط كبر اكبر صغر اصغر حجم الكلام الكلام صغير مش شايف عيني font text size bigger smaller small read',q:['إزاي أكبّر الخط؟','How do I make the text bigger?'],a:['من الإعدادات ← «الشكل والخط» ← «حجم الخط»: صغير أو عادي أو كبير أو أكبر، وبيتغيّر على طول في التطبيق كله.','Settings → “Look and text” → “Text size”: small, normal, large or larger; it changes the whole app at once.'],go:'set:look'},
 {id:'mode',w:'نوع الرصد كميه الكميه سعر سيريال رقم سيريال ملاحظه ملاحظات الكميه الافتراضيه mode quantity amount price serial note default',q:['إزاي أغيّر نوع الرصد أو أضيف ملاحظة؟','How do I change the scanning type or add a note?'],a:['من الإعدادات ← «الرصد»: تختار نوع الرصد (كود بس، كود وكمية، كود وكمية وسعر، كود وسيريال)، وتشغّل خانة الملاحظة، وتحدد الرقم اللي بيظهر في خانة الكمية.','Settings → “Scanning”: pick the type (code only, code and amount, code, amount and price, code and serial), turn on the note box and set the default amount.'],go:'set:scan'},
 {id:'cheer',w:'نجوم احتفال صوت 10 تسعه عشره زعلان حزن cheer stars celebration sad',q:['إزاي أقفل النجوم والاحتفال بالدرجات؟','How do I turn off the grade celebration?'],a:['من الإعدادات ← «الرصد» ← «الاحتفال بالدرجات»: قفله لو مش عاوز نجوم وصوت للـ 10 و9 و8.','Settings → “Scanning” → grade celebration: turn it off if you don’t want stars and sounds for 10, 9 and 8.'],go:'set:scan'},
 {id:'cam',w:'انواع الاكواد نوع الكود كيو ار qr صوت الصوت اهتزاز هزاز وقت بين كل مسح سرعه بطئ تاخير delay sound vibration formats code types speed',q:['إزاي أغيّر الصوت أو الوقت بين كل مسح؟','How do I change the sound or time between scans?'],a:['من الإعدادات ← «الكاميرا والأكواد»: تختار أنواع الأكواد اللي يقراها، والثواني بين كل مسح والتاني، والصوت والاهتزاز.','Settings → “Camera and codes”: choose which code types are read, the seconds between scans, and sound and vibration.'],go:'set:cam'},
 {id:'bat',w:'بطاريه البطاريه توفير الكاميرا بتقفل بتهدى سخن تسخين battery eco sleep saver hot',q:['الكاميرا بتقفل لوحدها، ليه؟','Why does the camera turn off by itself?'],a:['ده توفير البطارية: لو الموبايل ثابت الكاميرا بتهدى، ولو سايبه خالص بتقفل وترجع أول ما تمسكه. تقدر تقفل الاتنين أو تغيّر الوقت من الإعدادات ← «الكاميرا والأكواد».','That’s battery saving: when the phone is still the camera slows down, and when you leave it, it turns off and comes back when you pick the phone up. Change both in Settings → “Camera and codes”.'],go:'set:cam'},
 {id:'lang',w:'لغه اللغه انجليزي انجلش عربي english arabic language',q:['إزاي أغيّر اللغة؟','How do I change the language?'],a:['دوس زرار «EN» أو «ع» تحت في الصفحة الرئيسية، أو من الإعدادات ← «الملفات واللغة».','Tap the “EN” / “ع” button at the bottom of the home page, or Settings → “Files and language”.'],go:'set:files'},
 {id:'ext',w:'امتداد xls xlsx csv نوع الملف اكسل قديم extension file type',q:['إزاي أغيّر امتداد الملف؟','How do I change the file extension?'],a:['من الإعدادات ← «الملفات واللغة» ← «امتداد الملف»: xlsx أو xls أو csv.','Settings → “Files and language” → file extension: xlsx, xls or csv.'],go:'set:files'},
 {id:'tpl',w:'قالب اسم الملف خانات الخانات خانه زياده template name slots',q:['إزاي أعدّل خانات اسم الملف؟','How do I change the file name slots?'],a:['الأدمن بس اللي يعدّل قالب اسم الملف، من الإعدادات ← «قالب اسم الملف»: يعدّل اختيارات الخانات الأساسية ويضيف خانات زيادة.','Only the admin edits the file name template, in Settings → “File name template”: change the main slot choices and add extra slots.'],go:'tplEd'},
 {id:'users',w:'مستخدمين المستخدمين ايميلات ايميل دخول طلب دخول طلبات صلاحيه اضيف معيد users access request email allow',q:['إزاي أضيف معيد يقدر يدخل؟','How do I let a TA sign in?'],a:['الأدمن بس: من الإعدادات ← «المستخدمين» تضيف أو تشيل الإيميلات اللي تقدر تدخل، وتوافق على طلبات الدخول الجديدة.','Admin only: Settings → “Users” adds or removes the e-mails that can sign in and approves new access requests.'],go:'goUsers'},
 {id:'upd',w:'تحديث حدث اخر اصدار نسخه جديده update version latest new',q:['إزاي أتأكد إني على آخر إصدار؟','How do I check for updates?'],a:['التطبيق بيقولك لوحده لما يكون فيه تحديث. وتقدر تتأكد بنفسك من صفحة «المساعدة» تحت: «دوّر على تحديث».','The app tells you when there is an update. You can also check yourself at the bottom of the “Help” page.'],go:'help'},
 {id:'share',w:'شارك التطبيق ابعت التطبيق لزميلي زميلي حمل نزل التطبيق share app download colleague',q:['إزاي أبعت التطبيق لزميلي؟','How do I share the app with a colleague?'],a:['دوس «شارك التطبيق» تحت في الصفحة الرئيسية، وهيتبعت لينك تحميل رصد.','Tap “Share app” at the bottom of the home page to send Rasd’s download link.'],go:'shareApp'},
 {id:'acc',w:'خروج اطلع سجل خروج حساب تاني غير الحساب logout sign out account',q:['إزاي أخرج من الحساب؟','How do I sign out?'],a:['من الإعدادات تحت «الحساب» ← «تسجيل الخروج».','Settings, under “Account” → sign out.'],go:'settings'},
 {id:'tour',w:'جوله الجوله شرح سريع البدايه اتعلم ابدا منين tour intro guide learn',q:['ورّيني الجولة السريعة','Show me the quick tour'],a:['حاضر، هفتحلك الجولة السريعة تاني.','Sure, opening the quick tour again.'],go:'tour'},
 {id:'key',w:'مفتاح جيميناي جيمناي gemini ذكي ذكاء اصطناعي key api ai',q:['إزاي أشغّل Gemini في المساعد؟','How do I turn on Gemini in the assistant?'],a:['من الإعدادات ← «المساعد الذكي»: اعمل مفتاح مجاني من Google AI Studio والصقه هناك. المفتاح بيفضل على موبايلك بس. من غيره المساعد بيرد من شرح التطبيق بس، ومش هيعرف يرد على أي سؤال بكلامك.','Settings → “Smart assistant”: make a free key in Google AI Studio and paste it there. The key stays on your phone. Without it the assistant only answers from the app’s help, not any question in your own words.'],go:'set:ai'}
];
const AI_STOP=new Set('ازاي ازاى اعمل ايه اية عايز عاوز عاوزه عايزه ممكن في فى من على عن انا انت يعني ده دي دا لو هو هي ازي كيف ليه لي اللي الي ايش طيب بس هل اقدر يا باشا معلش لما بعد قبل مع كده عشان علشان the a an to do i how can what is my of in on it for me where why does'.split(' '));
function aiNorm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function aiToks(s){const out=[];for(const w of aiNorm(s).split(' ')){if(!w||AI_STOP.has(w))continue;out.push(w);
  let x=w;for(const p of ['وال','بال','فال','كال','لل','ال'])if(x.startsWith(p)&&x.length-p.length>=2){x=x.slice(p.length);break}if(x!==w&&!AI_STOP.has(x))out.push(x);
  if(/^[وفب]/.test(w)&&w.length>3)out.push(w.slice(1))}return [...new Set(out)]}
var aiIdx=null;
function aiIndex(){if(!aiIdx)aiIdx=AIKB.map(e=>({e,w:new Set(aiToks(e.w+' '+e.q[0]+' '+e.q[1]))}));return aiIdx}
function aiMatch(text){const q=aiToks(text);if(!q.length)return [];
  return aiIndex().map(({e,w})=>{let s=0;for(const tk of q){if(w.has(tk)){s+=tk.length>2?3:1.5;continue}if(tk.length>=3){for(const k of w)if(k.length>=3&&(k.startsWith(tk)||tk.startsWith(k))){s+=1.5;break}}}return {e,s}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s)}
const aiLi=()=>L()==='en'?1:0;
/* 1.5.8: each message follows its own language: an Arabic message sits on the right and gets an Arabic reply on the left,
   an English one sits on the left and gets an English reply on the right, whatever language the app is in */
function aiLangOf(s){s=String(s||'');const a=(s.match(/[\u0600-\u06FF]/g)||[]).length,e=(s.match(/[A-Za-z]/g)||[]).length;return a>e?'ar':e>a?'en':L()}
const tl=(k,lg,v)=>{const s=(T[lg]||T[L()])[k]??k;return v&&s.indexOf('{')>=0?s.replace(/\{(\w+)\}/g,(_,x)=>v[x]??''):s};
function aiMLang(i,msgs){msgs=msgs||aiMsgs;const m=msgs[i];if(m&&m.lg)return m.lg;if(m&&m.r==='u')return aiLangOf(m.t);for(let k=i-1;k>=0;k--)if(msgs[k].r==='u')return msgs[k].lg||aiLangOf(msgs[k].t);return L()}
const aiLastLang=msgs=>{msgs=msgs||aiMsgs;for(let k=msgs.length-1;k>=0;k--)if(msgs[k].r==='u')return msgs[k].lg||aiLangOf(msgs[k].t);return L()};
/* ---------- Rasd assistant (1.5.4): built like Daftari's assistant. Instant answers from the app's own help (offline),
   and with the user's own Gemini key (kept on this phone only): streaming replies with stop, Markdown, several chats,
   copy / answer again / retry / follow-up questions, auto-retry and a fallback model when Google is busy, and attachments.
   Only the help text, the user's own question and the files the user attaches go to Google — never student codes or grades
   from the app. ---------- */
Object.assign(T.ar,{aiHist:'المحادثات',aiHistSub:'محفوظة على الموبايل ده',aiChatN:'محادثة جديدة',aiNoChats:'لسه مفيش محادثات. ابدأ واحدة جديدة.',aiMsgsN:'{n} رسالة',aiNowR:'بيرد دلوقتي…',aiRen:'غيّر الاسم',aiDelQ:'امسح؟',aiKeyB:'مفتاح Gemini',aiThink:'بيفكّر…',aiLong:'بياخد وقت أطول من العادي، لسه شغّال…',aiBusyR:'سيرفر جوجل مشغول، بحاول تاني…',aiOtherM:'بجرّب موديل تاني…',aiSec:'{s} ث',aiCopied:'اتنسخ',aiCopyNo:'مقدرتش أنسخ',aiCopyB:'نسخ',aiRegen:'رد تاني',aiRetry:'حاول تاني',aiStop:'وقّف',aiStopped:'وقفت الرد',aiReplied:'مساعد رصد رد عليك',aiAtt:'إرفاق',aiCamB:'الكاميرا',aiGalB:'الصور',aiFileB:'ملف (PDF، Excel، Word، نص، صوت)',aiBig:'الملف ده كبير (أقصى حاجة 8 ميجا)',aiType:'نوع الملف ده مش مدعوم',aiMaxAtt:'أقصى حاجة 6 مرفقات',aiReadErr:'مقدرتش أقرا الملف',aiNeedKey:'المرفقات محتاجة مفتاح Gemini. حطه من الإعدادات ← المساعد.',aiInstant:'من شرح رصد · فوري',aiEmpty:'المساعد مردّش المرة دي. جرّب تاني أو اسأل بطريقة تانية.',aiE_net:'مفيش نت دلوقتي، أو جوجل مش بيرد. جرّب تاني لما النت يرجع.',aiE_key:'جوجل رفضت المفتاح. حط مفتاح جديد من الإعدادات ← المساعد.',aiE_quota:'شكلك وصلت للحد المجاني بتاع جوجل للنهارده أو للدقيقة دي. استنى شوية وجرّب تاني.',aiE_busy:'سيرفر جوجل مشغول جدًا دلوقتي، حاولت كذا مرة وبكذا موديل. جرّب كمان دقيقة.',aiE_model:'مقدرتش ألاقي موديل Gemini شغّال بالمفتاح ده.',aiE_region:'جوجل بتقول إن Gemini مش متاح من مكانك دلوقتي.',aiE_http:'حصلت مشكلة وأنا بكلم جوجل.',aiAttQ:'اقرا المرفق ده',aiMicB:'اتكلم بالصوت',aiMicLB:'لغة الكلام: دوس عشان تبدّل عربي وإنجليزي',aiMicLAr:'الكلام بالعربي',aiMicLEn:'الكلام بالإنجليزي',aiMicStopB:'وقّف التسجيل',aiMicPh:'بسمعك',aiMicBlocked:'إذن المايك مقفول. افتحه من إعدادات التطبيق ← الأذونات ← الميكروفون.',aiMicPerm:'محتاج إذن المايك عشان أسمعك. دوس على المايك تاني واختار «سماح».',aiMicSet:'افتح الإعدادات',aiMicNa:'الكلام بالصوت محتاج تطبيق Google على الموبايل',aiMicNet:'التعرّف على الصوت محتاج نت',aiMicErr:'حصلت مشكلة في المايك، جرّب تاني',aiMicNo:'الكلام بالصوت مش متاح على الجهاز ده',aiMicFail:'مقدرتش أشغّل المايك',aiReB:'رياكشن',aiReDel:'شيل الرياكشن',aiRasdB:'ملف من رصد (درجات)',aiRasdT:'اختار ملف من رصد',aiRasdWhy:'الأكواد والدرجات والملاحظات اللي في الملف ده هتتبعت لجوجل عشان المساعد يقراها، وده بس في المحادثة دي. أي تعديل بيستنى موافقتك بزرار.',aiRasdNo:'لسه مفيش ملفات في رصد.',aiRasdGone:'الملف ده اتمسح',aiKeyNeedT:'الملفات والصور محتاجة مفتاح Gemini مجاني.',aiKeyAdd:'حط المفتاح',aiActs:'جهزتلك التعديلات دي، ومستني موافقتك:',aiDo:'نفّذ',aiDoAll:'نفّذ الكل',aiNoB:'لأ',aiDone:'✓ اتعمل',aiNoDone:'اتلغى',aiActG:'تعديل درجة {n} كود في «{f}»',aiActN:'تعديل ملاحظة {n} كود في «{f}»',aiActD:'مسح {n} كود من «{f}»',aiActMore:'و{n} كمان',aiActOk:'اتعدل الملف',aiActNoF:'الملف ده مبقاش موجود',aiSlowM:'الموديل ده بطيء، بجرّب موديل أسرع…',aiE_slow:'جوجل بيرد ببطء شديد دلوقتي، فوقفت بدل ما تستنى كتير. جرّب تاني كمان شوية.',aiSwipe:'اسحب لتحت عشان تقفل'});
Object.assign(T.en,{aiHist:'Chats',aiHistSub:'Saved on this phone',aiChatN:'New chat',aiNoChats:'No chats yet. Start a new one.',aiMsgsN:'{n} messages',aiNowR:'Replying now…',aiRen:'Rename',aiDelQ:'Delete?',aiKeyB:'Gemini key',aiThink:'Thinking…',aiLong:'Taking longer than usual, still working…',aiBusyR:'Google’s server is busy, trying again…',aiOtherM:'Trying another model…',aiSec:'{s} s',aiCopied:'Copied',aiCopyNo:'Couldn’t copy',aiCopyB:'Copy',aiRegen:'Answer again',aiRetry:'Try again',aiStop:'Stop',aiStopped:'Stopped',aiReplied:'The Rasd assistant replied',aiAtt:'Attach',aiCamB:'Camera',aiGalB:'Photos',aiFileB:'File (PDF, Excel, Word, text, audio)',aiBig:'That file is too big (8 MB at most)',aiType:'That file type isn’t supported',aiMaxAtt:'6 attachments at most',aiReadErr:'Couldn’t read the file',aiNeedKey:'Attachments need a Gemini key. Add it in Settings → Assistant.',aiInstant:'From Rasd’s help · instant',aiEmpty:'The assistant didn’t reply this time. Try again or ask another way.',aiE_net:'No internet right now, or Google isn’t answering. Try again when you’re back online.',aiE_key:'Google rejected the key. Add a new one in Settings → Assistant.',aiE_quota:'You seem to have reached Google’s free limit for today or this minute. Wait a bit and try again.',aiE_busy:'Google’s server is very busy; I tried several times and models. Try again in a minute.',aiE_model:'Couldn’t find a working Gemini model for this key.',aiE_region:'Google says Gemini isn’t available where you are right now.',aiE_http:'Something went wrong talking to Google.',aiAttQ:'Read this attachment',aiMicB:'Speak',aiMicLB:'Speaking language: tap to switch Arabic / English',aiMicLAr:'Speaking Arabic',aiMicLEn:'Speaking English',aiMicStopB:'Stop recording',aiMicPh:'Listening',aiMicBlocked:'Microphone permission is off. Turn it on in the app’s settings → Permissions → Microphone.',aiMicPerm:'I need microphone permission to hear you. Tap the mic again and choose “Allow”.',aiMicSet:'Open settings',aiMicNa:'Voice typing needs the Google app on this phone',aiMicNet:'Voice typing needs the internet',aiMicErr:'Something went wrong with the mic, try again',aiMicNo:'Voice typing isn’t available on this device',aiMicFail:'Couldn’t start the mic',aiReB:'React',aiReDel:'Remove reaction',aiRasdB:'A Rasd file (grades)',aiRasdT:'Pick a Rasd file',aiRasdWhy:'The codes, grades and notes in this file will be sent to Google so the assistant can read them, in this chat only. Any change waits for your OK on a button.',aiRasdNo:'No files in Rasd yet.',aiRasdGone:'This file was deleted',aiKeyNeedT:'Files and photos need a free Gemini key.',aiKeyAdd:'Add the key',aiActs:'I prepared these changes; they wait for your OK:',aiDo:'Apply',aiDoAll:'Apply all',aiNoB:'No',aiDone:'✓ Done',aiNoDone:'Cancelled',aiActG:'Change the grade of {n} code(s) in “{f}”',aiActN:'Change the note of {n} code(s) in “{f}”',aiActD:'Delete {n} code(s) from “{f}”',aiActMore:'and {n} more',aiActOk:'File updated',aiActNoF:'That file no longer exists',aiSlowM:'That model is slow, trying a faster one…',aiE_slow:'Google is answering very slowly right now, so I stopped instead of making you wait. Try again in a bit.',aiSwipe:'Swipe down to close'});
const AI_START=['new','scan','send','bk','comb','fs'];
const aiTitle=m=>{const u=(m||[]).find(x=>x.r==='u');return u?String(u.t||(u.att&&u.att[0]&&u.att[0].n)||'').replace(/\s+/g,' ').slice(0,42)||t('aiChatN'):t('aiChatN')};
var aiChats=(()=>{const c=LS.get('rasd_aichats');return Array.isArray(c)?c.filter(x=>x&&x.id&&Array.isArray(x.m)):[]})();
var aiCur=(()=>{const c=LS.get('rasd_aicur');return aiChats.some(x=>x.id===c)?c:(aiChats[0]?aiChats[0].id:'')})();
var aiMsgs=(aiChats.find(x=>x.id===aiCur)||{m:[]}).m,aiJobs={},aiPend=[],aiUnread=false,aiTick=null,aiHistOn=false,aiRenId=null,aiDelId=null;
const aiJob=()=>aiJobs[aiCur]||null;
function aiEnsure(){let c=aiChats.find(x=>x.id===aiCur);if(!c){c={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:'',at:Date.now(),m:aiMsgs};aiChats.unshift(c);aiCur=c.id}return c}
function aiStore(){const strip=c=>({...c,m:c.m.map(m=>m.att?{...m,att:m.att.map(a=>({n:a.n,mime:a.mime,th:a.th,k:a.k,fid:a.fid}))}:m)});try{LS.set('rasd_aichats',aiChats.slice(0,40).map(strip))}catch(e){}LS.set('rasd_aicur',aiCur)}
function aiSave(chat){const c=chat||(aiMsgs.length?aiEnsure():null);if(c){if(c.m.length>80)c.m.splice(0,c.m.length-80);if(!c.named)c.t=aiTitle(c.m);c.at=Date.now();aiChats.sort((a,b)=>b.at-a.at)}aiChats=aiChats.slice(0,40);aiStore()}
const aiNewChat=()=>{aiCur='';aiMsgs=[];aiPend=[];LS.set('rasd_aicur','')};
const aiOpenChat=id=>{const c=aiChats.find(x=>x.id===id);if(!c)return;aiCur=id;aiMsgs=c.m;aiPend=[];LS.set('rasd_aicur',id)};
function aiOpenNow(){return !!($('#aiP')&&$('#aiP').classList.contains('on'))}
function aiGoOk(k){if(k==='shared')return shOn();if(k==='tplEd'||k==='goUsers')return isAdm();if(k==='preview'||k==='scanGo')return !!LF()||!!D.files.length;return !!k}
function aiGo(k){aiClose();if(scanning&&k!=='scanGo')stopScan();if($('#veil').classList.contains('on'))closeSheet();
  if(k.startsWith('set:')){setSec=k.slice(4);view='settings';draft=null;render();return scrollTo(0,0)}
  switch(k){case 'newFile':go('home');return newFile();case 'scanGo':if(LF()){cur=D.last;view='preview';render();return startScan()}go('home');return newFile();
    case 'findScan':go('browse');return startScan(true);case 'preview':if(!LF())return go('cont');return go('preview');
    case 'bk':return bkSheet();case 'preSheet':return profSheet();case 'tplEd':go('settings');return tplSheet();case 'goUsers':uList=null;rList=null;vList=null;return go('users');
    case 'shareApp':{const b=document.createElement('button');b.dataset.act='shareApp';b.hidden=true;document.body.appendChild(b);b.click();b.remove();return}
    case 'tour':go('home');return tourShow(0);
    default:if(['cont','browse','archives','help','settings','shared'].includes(k)){if(k==='settings')setSec=null;return go(k)}}}
const aiSugQ=(ids,li)=>{li=li==null?aiLi():li;return ids.map(id=>{const e=AIKB.find(x=>x.id===id);return e?{q:e.q[li],id}:null}).filter(Boolean)};
/* without a key (or without internet) the answer comes from the app's own help: a greeting is answered, a question about
   Rasd gets the closest explanation, and anything else is told plainly that Rasd and grades are all it helps with */
const AI_HI=/^(السلام عليكم|سلام|اهلا|هاي|هلا|مرحبا|صباح|مساء|ازيك|عامل ايه|hi|hello|hey|good (morning|evening))( |$)/;
const AI_THX=/(^| )(شكرا|متشكر|تسلم|ميرسي|thanks|thank you|thx)( |$)/;
const AI_ABOUT=/رصد|درج|طالب|طلب[هت]|ملف|شيت|كود|باركود|تطبيق|برنامج|سكشن|تكليف|امتحان|كويز|مساعد|مفتاح|نسخ|درايف|اكسل|كاميرا|مسح|اسكان|ارفع|رفع|تصنيف|معيد|حساب|تسجيل|اعدادات|الخط|اللون|اللغه|تحديث|فلاش|زوم|صوت|اهتزاز|الوان|دارك|ليلي|بطاري|ارشيف|دمج|كشف|امتداد|قالب|خروج|جوله|استيراد|مستخدم|ايميل|واتس|صور|يدوي|flash|zoom|sound|theme|dark|battery|archive|merge|names|extension|template|sign|tour|import|user|e ?mail|whatsapp|photo|manual|font|language|colou?r|rasd|grade|student|file|sheet|code|scan|camera|backup|drive|excel|upload|setting|update|categor|log ?in|account|assistant|key|\bapp\b/;
function aiAnswerLocal(text,why){const lg=aiLangOf(text),li=lg==='en'?1:0,m=aiMatch(text),top=m[0],n=aiNorm(text),few=n.split(' ').length<=5;
  if(!why&&aiKey()&&navigator.onLine===false)why='aiE_net';
  const out=(t,x)=>({r:'a',lg,t,note:why?tl(why,lg):'',local:1,sug:aiSugQ(AI_START.slice(0,4),li),...x});
  if(top&&top.s>=3&&(AI_ABOUT.test(n)||top.s>=8)){const rel=m.slice(1,4).filter(x=>x.s>=3).map(x=>x.e.id);return out(top.e.a[li],{go:top.e.go,sug:aiSugQ(rel,li),ok:1})}
  if(few&&AI_HI.test(n))return out(tl('aiHello',lg),{ok:1});
  if(few&&AI_THX.test(n))return out(tl('aiWelcome',lg),{ok:1});
  const key=aiKey()?'':tl('aiKeyFree',lg),go=aiKey()?undefined:'set:ai';
  if(!AI_ABOUT.test(n))return out(tl('aiOnly',lg)+(key?'\n\n'+tl('aiOffKey',lg):''),{go});
  if(top)return out(tl('aiNear',lg,{q:top.e.q[li]})+'\n\n'+top.e.a[li]+(key?'\n\n'+key:''),{go:top.e.go,sug:aiSugQ(m.slice(1,4).map(x=>x.e.id),li)});
  return out(tl('aiNoHelp',lg)+(key?'\n\n'+key:''),{go})}
function aiHelpText(li){li=li==null?aiLi():li;return AIKB.map(e=>`[${e.id}] ${e.q[li]}\n${e.a[li]}`).join('\n\n')}
function aiSys(lg){const ids=AIKB.map(e=>e.id).filter(aiGoOk).join(', '),en=(lg||aiLastLang())==='en';
  return (en?'You are the “Rasd assistant” inside the Rasd app (TAs record students’ grades by scanning barcodes). Reply in short, friendly, plain English.':'إنت «مساعد رصد» جوه تطبيق رصد (المعيدين بيرصدوا بيه درجات الطلبة بمسح الباركود). رد بالعامية المصرية، ودود ومختصر.')+
  '\n- Explain how to use Rasd using ONLY the help below. Never invent buttons or features; if the help does not cover it, say plainly that you have no explanation for that and name the closest feature.'+
  '\n- Always answer what the user actually wrote, including a complaint or a remark about the app or about you. Never reply that you did not understand or ask them to rephrase; if it is unclear, say what you took it to mean, or ask one short question about it.'+
  '\n- Always reply in the language of the user’s latest message (Arabic → Egyptian Arabic, English → English), even if earlier messages were in another language.'+
  '\n- Answer straight away: the steps first, short. Do not repeat the question.'+
  '\n- You ONLY help with Rasd: using the app, students’ codes and grades, Rasd files and grade sheets (reading, analysing or fixing them). For anything else (general knowledge, other apps, coding, homework, news, translation, chat) do not answer it, even if it is easy: say politely in one line, in the user’s language, that you only help with Rasd and grades, and suggest one Rasd question.'+
  '\n- If the user attaches a file (a photo, PDF, Excel sheet, Word file, text or audio), use it only for Rasd work such as grade sheets, student lists, attendance or a Rasd/Excel file to analyse or fix. If it has nothing to do with grades or Rasd, say so in one line.'+
  '\n- Use simple Markdown: **bold** for key words, short lists with -, a small table only when comparing.'+
  '\n- At the very end, on its own line: '+(en?'Suggestions: short question | short question | short question':'اقتراحات: سؤال قصير | سؤال قصير | سؤال قصير')+
  '\n\nHELP:\n'+aiHelpText(en?1:0)+
  '\n\n- Optionally, on its own line before the suggestions: GO:<id> with the one help topic the user should open, chosen from: '+ids+
  (aiHasRasd()?'\n- The user attached a Rasd file (CSV lines: code,grade,note; grade is the student’s mark). Analyse it when asked (averages, highest/lowest, missing or repeated codes, grade counts). To change it, call set_grades, set_notes or delete_codes with the file_id shown in the file header and only codes that are in that file. Those tools only PREPARE the change: the user applies it with a button, so never say it is done.':'')}
const aiE=(st,j)=>{const m=String((j&&j.error&&j.error.message)||'');const e=new Error(/location|region|country/i.test(m)?'region':st===429?(/quota|exceed|limit/i.test(m)?'quota':'busy'):(st===401||st===403||(st===400&&/api.?key/i.test(m)))?'key':st>=500?'busy':st===404?'model':'http');e.st=st;e.why=(st?'HTTP '+st+(m?': ':''):'')+m.slice(0,260);return e};
const AI_BAD=/image|tts|audio|live|embed|robotics|computer|aqa|learnlm|gemma|veo|imagen|native|thinking|nano|banana/;
/* 1.5.5 speed (like Daftari): the light Flash model ("Flash Lite") first, then the newest Flash, picked once and kept on
   the phone; the model that last answered goes first; a model that is slow to start is skipped for 6 hours; no long
   thinking; a request that hangs is cut and the next model is tried instead of waiting. */
function aiRank(names){const L2=names.filter(n=>/^gemini/.test(n)&&/flash/.test(n)&&!AI_BAD.test(n));
  const ver=n=>parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/)||[])[1]||0),pre=n=>/preview|exp/.test(n),lite=n=>/lite/.test(n);
  const sc=n=>ver(n)*10-(pre(n)?400:0)-(/latest/.test(n)?1:0)-(/-\d{3,}$/.test(n)?2:0);
  const main=L2.filter(n=>!lite(n)).sort((a,b)=>sc(b)-sc(a)),li=L2.filter(lite).sort((a,b)=>sc(b)-sc(a));
  const top=[];if(li[0])top.push(li[0]);if(main[0])top.push(main[0]);for(const n of [...main.slice(1),...li.slice(1)])if(top.length<3&&!top.includes(n))top.push(n);
  return top}
const AIM='rasd_aimodels2';
function aiLink(J){if(typeof AbortController==='undefined')return null;const c=new AbortController();if(J&&J.ctl){if(J.ctl.signal.aborted)c.abort();else J.ctl.signal.addEventListener('abort',()=>c.abort(),{once:true})}return c}
async function aiFetchT(url,opt,ms,J){const c=aiLink(J);let tmo=false;const tm=setTimeout(()=>{tmo=true;try{c&&c.abort()}catch(x){}},ms);
  try{return await fetch(url,{...opt,signal:c?c.signal:undefined})}catch(e){if(tmo){const x=new Error('slow');x.name='AbortError';x.tmo=1;throw x}throw e}finally{clearTimeout(tm)}}
var aiModP=null;
async function aiModels(force){const c=LS.get(AIM);if(!force&&Array.isArray(c)&&c.length)return c;if(aiModP&&!force)return aiModP;
  aiModP=(async()=>{let r;
    try{r=await aiFetchT('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',{headers:{'x-goog-api-key':aiKey()}},12000)}catch(e){throw new Error('net')}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw aiE(r.status,j);
    const top=aiRank((j.models||[]).filter(x=>(x.supportedGenerationMethods||[]).includes('generateContent')).map(x=>String(x.name||'').replace(/^models\//,'')));
    if(!top.length)throw new Error('model');LS.set(AIM,top);LS.set('rasd_aimodel',top[0]);return top})();
  try{return await aiModP}finally{aiModP=null}}
function aiOrder(models){const good=LS.get('rasd_aimodel'),sl=LS.get('rasd_aislow')||{},now=Date.now(),isSlow=m=>sl[m]&&now-sl[m]<6*3600e3;
  const L2=models.slice();L2.sort((a,b)=>(a===good?-2:0)+(isSlow(a)?3:0)-((b===good?-2:0)+(isSlow(b)?3:0)));return L2}
const aiMarkSlow=m=>{const sl=LS.get('rasd_aislow')||{};sl[m]=Date.now();LS.set('rasd_aislow',sl)};
const aiResetModels=()=>{LS.set(AIM,null);LS.set('rasd_aimodels',null);LS.set('rasd_aimodel',null);LS.set('rasd_aislow',null)};
// fast replies: thinking off, or the lowest level the model takes (lv goes up only if Google refuses a level)
const aiThink=(m,lv)=>/gemini-2\.5-flash/.test(m)?(lv?null:{thinkingBudget:0}):/gemini-[3-9]/.test(m)?(!lv?{thinkingLevel:'minimal'}:lv===1?{thinkingLevel:'low'}:null):null;
const aiMName=m=>String(m||'').replace(/^gemini-/,'').replace(/-preview.*$/,'').replace(/-(\d{2,})$/,'').replace(/-/g,' ').replace(/\b(\w)/g,c=>c.toUpperCase());
// warm up the line to Google while the user is still typing, so the first reply does not pay for it
var aiWarmAt=0;
function aiWarm(){if(!aiKey()||navigator.onLine===false||Date.now()-aiWarmAt<90000)return;aiWarmAt=Date.now();const c=LS.get(AIM);
  if(Array.isArray(c)&&c.length)aiFetchT('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',{headers:{'x-goog-api-key':aiKey()}},8000).catch(()=>{});else aiModels(false).catch(()=>{})}
function aiSSE(raw,onPart){for(const line of String(raw).split('\n')){const l=line.trim();if(!l.startsWith('data:'))continue;let o;try{o=JSON.parse(l.slice(5))}catch(e){continue}
  if(o.error)throw aiE(o.error.code||500,{error:o.error});for(const p of ((o.candidates&&o.candidates[0]&&o.candidates[0].content&&o.candidates[0].content.parts)||[]))if(!p.thought)onPart(p)}}
const aiWait=(ms,J)=>new Promise((res,rej)=>{const tm=setTimeout(res,ms);if(J&&J.ctl)J.ctl.signal.addEventListener('abort',()=>{clearTimeout(tm);const e=new Error('stop');e.name='AbortError';rej(e)},{once:true})});
// head: time to get Google's answer started, first: time to the first words, gap: longest pause inside a reply
const AI_T={head:7000,first:9000,head2:14000,first2:18000,gap:15000,all:45000};
async function aiStream(body,onText,J){const key=aiKey(),T0=Date.now();let text='',calls=[],last=null,all429=true;
  const onPart=p=>{if(p.text){if(!text&&J)J.ttft=Date.now()-T0;text+=p.text;onText(text)}if(p.functionCall)calls.push(p.functionCall)};
  let models=aiOrder(await aiModels(false)),fresh=false;
  for(let mi=0;mi<models.length;mi++){const mdl=models[mi],last1=mi===models.length-1;let lv=0;
    for(let tries=0;tries<2;tries++){if(Date.now()-T0>AI_T.all){last=last||new Error('slow');break}
      const b={...body,generationConfig:{...body.generationConfig}};const th=aiThink(mdl,lv);if(th)b.generationConfig.thinkingConfig=th;else delete b.generationConfig.thinkingConfig;
      const c=aiLink(J);let tmo='',timer=null;const arm=ms=>{clearTimeout(timer);timer=setTimeout(()=>{tmo=1;try{c&&c.abort()}catch(x){}},ms)};
      arm(last1?AI_T.head2:AI_T.head);let r;
      try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+mdl+':streamGenerateContent?alt=sse',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(b),signal:c?c.signal:undefined})}
      catch(e){clearTimeout(timer);if(tmo){aiMarkSlow(mdl);last=new Error('slow');all429=false;if(J)J.note=t('aiSlowM');break}
        if(e&&e.name==='AbortError')throw e;last=new Error('net');all429=false;if(tries<1){await aiWait(800,J);continue}break}
      if(r.status===404){clearTimeout(timer);if(!fresh){fresh=true;LS.set(AIM,null);models=aiOrder(await aiModels(true));mi=-1;break}last=aiE(404,{});all429=false;break}
      if(!r.ok){clearTimeout(timer);const j=await r.json().catch(()=>({}));const e=aiE(r.status,j);
        if(r.status===400&&th&&/think/i.test(e.why)){lv++;tries--;continue}
        if(r.status===429||r.status>=500){last=e;if(r.status!==429)all429=false;if(J)J.note=tries<1?t('aiBusyR'):t('aiOtherM');if(tries<1){await aiWait(r.status===429?1500:700,J);continue}break}
        throw e}
      if(J)J.note='';
      try{arm(last1?AI_T.first2:AI_T.first);
        if(r.body&&r.body.getReader){const rd=r.body.getReader(),dec=new TextDecoder();let buf='';
          for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const k=buf.lastIndexOf('\n');if(k>=0){aiSSE(buf.slice(0,k),onPart);buf=buf.slice(k+1)}if(text||calls.length)arm(AI_T.gap)}
          aiSSE(buf,onPart)}
        else aiSSE(await r.text(),onPart)}
      catch(e){clearTimeout(timer);if(tmo){aiMarkSlow(mdl);if(text||calls.length){LS.set('rasd_aimodel',mdl);return {text,calls,model:mdl,cut:1}}last=new Error('slow');all429=false;if(J)J.note=t('aiSlowM');break}throw e}
      clearTimeout(timer);LS.set('rasd_aimodel',mdl);return {text,calls,model:mdl}}}
  if(last&&last.st===429&&all429)last.message='quota';throw last||new Error('model')}
// splits the reply from its "Suggestions:" line and its GO:<id> line
function aiClean(raw){let s=String(raw||'');let go=null;
  const m=s.match(/\n?[ \t]*\**(?:اقتراحات|أسئلة مقترحة|Suggestions|Suggested questions)\**\s*[:：]([\s\S]*)$/i);let sug=[];
  if(m){sug=m[1].split(/[|\n]/).map(x=>x.replace(/^[\s\-•*\d.)]+/,'').trim()).filter(x=>x.length>1&&x.length<90).slice(0,3).map(q=>({q}));s=s.slice(0,m.index)}
  s=s.replace(/\n?[ \t]*(?:ا|اق|اقت|اقتر|اقترا|اقتراح|اقتراحا|اقتراحات|S|Su|Sug|Sugg|Sugge|Sugges|Suggest|Suggesti|Suggestio|Suggestion|Suggestions)$/,'');
  s=s.replace(/\n?[ \t]*GO:\s*([a-zA-Z]+)\s*(?=\n|$)/g,(_,g)=>{go=go||g;return ''});s=s.replace(/\n?[ \t]*G(?:O(?::\s*[a-zA-Z]*)?)?$/,'');
  const e=go&&AIKB.find(x=>x.id===go);return {text:s.trim(),sug,go:e&&aiGoOk(e.go)?e.go:null}}
function aiMd(src){const lines=esc(String(src||'')).split('\n'),out=[];let list=null,tbl=null,para=[];
  const inl=s=>s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,،!؟?]|$)/g,'$1<i>$2</i>').replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,،!؟?]|$)/g,'$1<i>$2</i>');
  const fp=()=>{if(para.length){out.push('<p>'+para.map(inl).join('<br>')+'</p>');para=[]}},fl=()=>{if(list){out.push('<'+list.t+'>'+list.i.map(x=>'<li>'+inl(x)+'</li>').join('')+'</'+list.t+'>');list=null}},
    ft=()=>{if(tbl){const rows=tbl.filter(r=>!r.every(c=>/^\s*:?-+:?\s*$/.test(c)));if(rows.length)out.push('<div class="aitw"><table><thead><tr>'+rows[0].map(c=>'<th>'+inl(c.trim())+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+inl(c.trim())+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');tbl=null}};
  for(const raw of lines){const l=raw.trimEnd();let m;
    if(/^\s*\|.*\|\s*$/.test(l)){fp();fl();(tbl=tbl||[]).push(l.trim().replace(/^\||\|$/g,'').split('|'));continue}ft();
    if((m=l.match(/^\s*[-*•]\s+(.*)$/))){fp();if(!list||list.t!=='ul'){fl();list={t:'ul',i:[]}}list.i.push(m[1]);continue}
    if((m=l.match(/^\s*(?:\d+|[٠-٩]+)[.)]\s+(.*)$/))){fp();if(!list||list.t!=='ol'){fl();list={t:'ol',i:[]}}list.i.push(m[1]);continue}
    fl();if((m=l.match(/^\s*#{1,4}\s+(.*)$/))){fp();out.push('<h4>'+inl(m[1])+'</h4>');continue}
    if(!l.trim()){fp();continue}para.push(l)}
  fp();fl();ft();return out.join('')}
const aiSecF=ms=>ifm('s1',l=>new Intl.NumberFormat(l,{minimumFractionDigits:1,maximumFractionDigits:1})).format(Math.round(ms/100)/10);
const aiAttIc=k=>ic(k==='pdf'?'pdf':k==='audio'?'mic':k==='xl'||k==='rasd'?'grid':k==='img'?'img':'file');
const aiAttHTML=att=>(att||[]).length?`<div class="aiatts">${att.map(a=>a.th?`<img src="${esc(a.th)}" alt="${esc(a.n)}">`:`<span class="aifile">${aiAttIc(a.k)}<span dir="auto">${esc(a.n)}</span></span>`).join('')}</div>`:'';
/* 1.6.0 lighter: a message's HTML is made once and reused until something in it changes */
const aiHC=new WeakMap();
function aiMsgHTML(m,i){const last=i===aiMsgs.length-1&&!aiJob(),k=[i,last?1:0,L(),m.lg||'',m.re||'',(m.acts||[]).map(a=>a.done).join(','),m.t||''].join('|'),h=aiHC.get(m);if(h&&h.k===k)return h.h;const out=aiMsgHTML0(m,i,last);aiHC.set(m,{k,h:out});return out}
function aiMsgHTML0(m,i,last){
  const re=m.re?`<button type="button" class="aire" data-ai="re" data-i="${i}" aria-label="${t('aiReDel')}">${esc(m.re)}</button>`:'';
  const lg=aiMLang(i);
  if(m.r==='u')return `<div class="aim u ${lg}" data-i="${i}"><div class="aiwrap"><div class="aib u" dir="auto">${aiAttHTML(m.att)}${m.t?`<div>${esc(m.t)}</div>`:''}</div>${re}</div></div>`;
  if(m.err)return `<div class="aim a ${lg}">${aiAv('sm')}<div class="aib a aierr" dir="auto"><div>${esc(m.t)}</div>${m.why?`<small dir="ltr">${esc(m.why)}</small>`:''}${last?`<button type="button" class="aigo" data-ai="retry">${ic('retry','style="width:17px;height:17px"')} ${t('aiRetry')}</button>`:''}</div></div>`;
  return `<div class="aim a ${lg}" data-i="${i}">${aiAv('sm')}<div class="aiwrap"><div class="aib a aimd" dir="auto">${m.local?esc(m.t).replace(/\n/g,'<br>'):aiMd(m.t)}${(m.acts||[]).map((a,j)=>aiActHTML(a,i,j)).join('')}${(m.acts||[]).filter(a=>!a.done).length>1?`<button type="button" class="btn pri aiall" data-ai="doall" data-i="${i}">${t('aiDoAll')}</button>`:''}${m.note?`<small class="ainote">${esc(m.note)}</small>`:''}${m.go&&aiGoOk(m.go)?`<button type="button" class="aigo" data-ai="go" data-k="${esc(m.go)}">${t('aiGoB')} ${ic('chev','style="width:18px;height:18px"')}</button>`:''}</div>${re}
  <div class="aitools">${m.local&&m.ok?`<span class="aims fast">${ic('aiSpark')}${t('aiInstant')}</span>`:m.ms?`<span class="aims${m.ms>15000?' slow':''}">${ic('aiClock')}<span dir="auto">${t('aiSec',{s:aiSecF(m.ms)})}${m.mdl?` · <bdi dir="ltr">${esc(aiMName(m.mdl))}</bdi>`:''}</span></span>`:''}<button type="button" class="aitb" data-ai="reb" data-i="${i}" aria-label="${t('aiReB')}">${ic('aiSmile')}</button><button type="button" class="aitb" data-ai="copy" data-i="${i}" aria-label="${t('aiCopyB')}">${ic('aiCopy')}</button>${last&&!m.local?`<button type="button" class="aitb" data-ai="regen" aria-label="${t('aiRegen')}">${ic('retry')}</button>`:''}</div>
  ${last&&(m.sug||[]).length?`<div class="aisug in">${m.sug.map(s=>`<button type="button" data-ai="q" data-q="${esc(s.q)}"${s.id?` data-id="${esc(s.id)}"`:''}>${esc(s.q)}</button>`).join('')}</div>`:''}</div></div>`}
function aiLiveHTML(){const J=aiJob();if(!J)return '';const el=Date.now()-J.t0;
  if(J.live)return `${aiAv('sm')}<div class="aib a aimd" dir="auto">${aiMd(J.live)}<span class="aicaret"></span></div>`;
  return `${aiAv('sm')}<div class="aib a aithink"><span class="aiorb">${ic('aiSpark')}</span><div><b class="aishim">${esc(J.note||(el>9000?t('aiLong'):t('aiThink')))}</b><small>${t('aiSec',{s:aiSecF(el)})}</small></div></div>`}
function aiLogHTML(){const li=aiLi();if(!aiMsgs.length)return `<div class="aiwel">${aiAv('lg')}<b>${t('aiHi')}</b><p>${t('aiHiSub')}</p><div class="aisug aistart">${AI_START.map(id=>{const e=AIKB.find(x=>x.id===id);return `<button type="button" data-ai="q" data-id="${e.id}" data-q="${esc(e.q[li])}">${ic('aiSpark')}<span>${esc(e.q[li])}</span></button>`}).join('')}</div></div>`;
  return aiMsgs.map(aiMsgHTML).join('')+(aiJob()?`<div class="aim a ${aiLastLang()}" id="aiLive">${aiLiveHTML()}</div>`:'')}
function aiHistHTML(){const fe=n=>{const d=new Date(n);return d.toDateString()===new Date().toDateString()?ifm('hm',l=>new Intl.DateTimeFormat(l,{hour:'numeric',minute:'2-digit'})).format(d):ifm('dm',l=>new Intl.DateTimeFormat(l,{day:'numeric',month:'short'})).format(d)};
  return `<div class="aihl">${aiChats.length?aiChats.map(x=>aiRenId===x.id?`<form class="aici on" id="aiRenF"><input class="f" id="aiRenN" dir="auto" maxlength="60" value="${esc(x.t)}"><button class="btn pri">${t('save')}</button></form>`:`<div class="aici${x.id===aiCur?' on':''}"><button type="button" class="aicio" data-ai="openc" data-id="${esc(x.id)}"><b dir="auto">${aiJobs[x.id]?'<i class="ailivedot"></i>':''}${esc(x.t||t('aiChatN'))}</b><small>${aiJobs[x.id]?t('aiNowR'):fe(x.at)+' · '+t('aiMsgsN',{n:fmt(x.m.length)})}</small></button><button type="button" class="ib" data-ai="ren" data-id="${esc(x.id)}" aria-label="${t('aiRen')}">${ic('aiEdit')}</button><button type="button" class="ib${aiDelId===x.id?' aisure':''}" data-ai="del" data-id="${esc(x.id)}" aria-label="${t('del')}">${aiDelId===x.id?t('aiDelQ'):ic('aiTrash')}</button></div>`).join(''):`<div class="empty">${t('aiNoChats')}</div>`}</div>
  <div class="aihf"><button type="button" class="btn" data-ai="key">${ic('aiKey')} ${t('aiKeyB')}</button></div>`}
function aiFab(){document.querySelectorAll('.aihome').forEach(f=>{f.classList.toggle('busy',Object.keys(aiJobs).length>0);f.classList.toggle('has',aiUnread)})}
function aiSendBtn(){const b=$('#aiSend');if(!b)return;const busy=!!aiJob();b.innerHTML=ic(busy?'aiStop':'aiSend');b.setAttribute('aria-label',busy?t('aiStop'):t('aiSend'));b.classList.toggle('aistop',busy)}
function aiPendDraw(){const P=$('#aiPend');if(!P)return;P.hidden=!aiPend.length;P.innerHTML=aiPend.map((a,k)=>`<span class="aipc2">${a.th?`<img src="${esc(a.th)}" alt="">`:`<span class="aipi">${aiAttIc(a.k)}</span>`}<span class="aipn" dir="auto">${esc(a.n)}</span><button type="button" data-ai="rmatt" data-k="${k}" aria-label="${t('del')}">×</button></span>`).join('')}
/* the chat stays on its last message: set again as the browser lays the bubbles out and while the keyboard moves */
let aiPinT=[];
function aiUnpin(){aiPinT.forEach(clearTimeout);aiPinT=[]}
function aiPin(){aiUnpin();const go=()=>{const lg=$('#aiP .ailog');if(lg&&!aiHistOn)lg.scrollTop=lg.scrollHeight};go();requestAnimationFrame(go);aiPinT=[60,200,450].map(ms=>setTimeout(go,ms))}
// only the bubbles that changed are replaced: emptying the whole chat threw it back to its first message
function aiPatch(lg,html){const tp=document.createElement('template');tp.innerHTML=html;const nw=[...tp.content.childNodes];
  nw.forEach((n,i)=>{const o=lg.childNodes[i];if(!o)lg.appendChild(n);else if(!o.isEqualNode(n))lg.replaceChild(n,o)});
  while(lg.childNodes.length>nw.length)lg.lastChild.remove()}
function aiDraw(st){aiFab();const p=$('#aiP');if(!p||!p.classList.contains('on'))return;const lg=p.querySelector('.ailog');
  p.classList.toggle('hist',aiHistOn);p.querySelector('.aihd b').textContent=aiHistOn?t('aiHist'):t('aiT');p.querySelector('.aihd small').textContent=aiHistOn?t('aiHistSub'):aiKey()?t('aiSubOn'):t('aiSubOff');
  const html=aiHistOn?aiHistHTML():aiLogHTML();const sw=lg.__hist!==aiHistOn;lg.__hist=aiHistOn;if(lg.__h!==html){aiPatch(lg,html);lg.__h=html}
  if(aiHistOn){aiUnpin();if(sw)lg.scrollTop=0}else if(typeof st==='number'){aiUnpin();lg.scrollTop=st}else aiPin();aiSendBtn();aiPendDraw();
  const rf=$('#aiRenF');if(rf){const i=$('#aiRenN');i.focus();i.select();rf.onsubmit=e=>{e.preventDefault();const c=aiChats.find(x=>x.id===aiRenId);const v=i.value.replace(/\s+/g,' ').trim();if(c&&v){c.t=v.slice(0,60);c.named=1;aiStore()}aiRenId=null;aiDraw()}}}
function aiDrawLive(){const el=$('#aiLive'),lg=$('#aiP .ailog');if(!el||!lg||aiHistOn)return aiDraw();const near=lg.scrollHeight-lg.scrollTop-lg.clientHeight<160;el.innerHTML=aiLiveHTML();if(near)lg.scrollTop=lg.scrollHeight}
// swipe the header down to close
function aiDrag(card){if(card.dataset.dg)return;card.dataset.dg=1;let y0=null,dy=0;
  card.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const tg=e.target;if(!tg.closest('.aihd,.aigrab')||tg.closest('button,input'))return;y0=e.touches[0].clientY;dy=0;card.style.transition='none'},{passive:true});
  card.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);card.style.transform='translateY('+dy+'px)'},{passive:true});
  const end=()=>{if(y0==null)return;y0=null;card.style.transition='transform .2s ease';if(dy>90){card.style.transform='translateY(110%)';setTimeout(()=>{card.style.transform='';card.style.transition='';aiClose()},190)}else{card.style.transform='';setTimeout(()=>{card.style.transition=''},230)}};
  card.addEventListener('touchend',end);card.addEventListener('touchcancel',end)}
function aiOpen(){if(scanning)stopScan();if($('#veil').classList.contains('on'))closeSheet();undoHide();let p=$('#aiP');
  if(!p){p=document.createElement('div');p.id='aiP';p.className='aip';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');document.body.appendChild(p)}
  // the panel is built once and kept (closing only hides it), so opening again is instant; it is rebuilt only for another language
  const pk=L()+'|'+(aiMicOk()?1:0);if(p.dataset.k===pk&&p.firstChild){aiHistOn=false;aiRenId=null;aiDelId=null;aiUnread=false;const M=$('#aiMenu');if(M)M.hidden=true;p.classList.add('on');aiDraw();aiWarm();return}
  p.dataset.k=pk;
  p.innerHTML=`<div class="aipc"><div class="aigrab" aria-hidden="true"><i></i></div><div class="aihd"><button type="button" class="ib aihb" data-ai="hist" aria-label="${t('aiHist')}">${ic('aiHist')}</button>${aiAv('')}<div class="g"><b></b><small></small></div><button type="button" class="ib aihb" data-ai="new" aria-label="${t('aiNew')}" title="${t('aiNew')}">${ic('aiNewc')}</button><button type="button" class="ib aihb" data-ai="close" aria-label="${t('cancel')}">${ic('aiDn')}</button></div>
  <div class="ailog"></div><div class="aipend" id="aiPend" hidden></div><div class="aimenu" id="aiMenu" hidden></div>
  <form class="aiin" autocomplete="off"><div id="aiMicN" class="aimicn" hidden></div><div class="aibox"><button type="button" class="aiplus" data-ai="plus" aria-label="${t('aiAtt')}">${ic('plus')}</button><textarea class="f" id="aiQ" rows="1" dir="auto" maxlength="2000" placeholder="${t('aiPh')}" enterkeyhint="send"></textarea><canvas id="aiWave" class="aiwave" aria-hidden="true" hidden></canvas>${aiMicOk()?`<button type="button" class="aiml" id="aiMicL" data-ai="micl" aria-label="${t('aiMicLB')}">${aiMicLang()==='en'?'EN':'ع'}</button><button type="button" class="aiplus aimic" id="aiMicB" data-ai="mic" aria-label="${t('aiMicB')}">${ic('mic')}</button>`:''}<button type="submit" class="btn pri" id="aiSend" aria-label="${t('aiSend')}">${ic('aiSend')}</button></div></form>
  <input type="file" id="aiCam" accept="image/*" capture="environment" hidden><input type="file" id="aiGal" accept="image/*" multiple hidden><input type="file" id="aiDoc" accept=".pdf,.txt,.csv,.md,.json,.xlsx,.xls,.docx,audio/*,text/*,application/pdf" multiple hidden></div>`;
  p.querySelector('form').onsubmit=e=>{e.preventDefault();if(aiMic)aiMicCancel();if(aiJob()){const J=aiJob();if(J.ctl)J.ctl.abort();return}const i=$('#aiQ'),v=i.value.trim();if(!v&&!aiPend.length)return;i.value='';aiGrow();aiAsk(v)};
  $('#aiQ').addEventListener('input',aiMicEdited);$('#aiQ').addEventListener('input',aiGrow);
  {const go=e=>{e.preventDefault();p.querySelector('form').requestSubmit()};$('#aiQ').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing)go(e)});$('#aiQ').addEventListener('beforeinput',e=>{if(e.inputType==='insertLineBreak')go(e)})}
  for(const id of ['aiCam','aiGal','aiDoc'])$('#'+id).onchange=e=>{const fs=[...e.target.files];e.target.value='';aiAddFiles(fs)};
  p.onclick=e=>{if(e.target===p)aiClose();if(!e.target.closest('#aiMenu,[data-ai="plus"]'))$('#aiMenu').hidden=true};
  aiDrag(p.querySelector('.aipc'));aiLP(p.querySelector('.ailog'));
  {const lg=p.querySelector('.ailog');lg.addEventListener('touchstart',aiUnpin,{passive:true});
    // the keyboard opening (or closing) changes the chat's height: show the last message again
    if(window.ResizeObserver){let h=0;new ResizeObserver(()=>{const n=lg.clientHeight;if(n&&n!==h){h=n;if(aiOpenNow())aiPin()}}).observe(lg)}}aiHistOn=false;aiRenId=null;aiDelId=null;aiUnread=false;p.classList.add('on');aiDraw();aiWarm()}
function aiClose(){if(aiMic)aiMicCancel();aiReClose();const p=$('#aiP');if(p)p.classList.remove('on');try{document.activeElement&&document.activeElement.blur()}catch(e){}}
function aiBack(){if(aiHistOn){aiHistOn=false;aiRenId=null;aiDelId=null;return aiDraw()}aiClose()}
function aiMenuDraw(mode){const M=$('#aiMenu');if(!M)return;const nk=!aiKey()?`<div class="aimnote"><span>${t('aiKeyNeedT')}</span><button type="button" class="btn" data-ai="key">${ic('aiKey')} ${t('aiKeyAdd')}</button></div>`:'';
  if(mode==='rasd'){const fs=D.files.slice().sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,40);
    M.innerHTML=`<div class="aimh">${ic('grid')}<b>${t('aiRasdT')}</b></div>${nk}<p class="aimwhy">${t('aiRasdWhy')}</p><div class="aimlist">${fs.length?fs.map(f=>`<button type="button" data-ai="rasdPick" data-id="${esc(f.id)}"${aiKey()?'':' disabled'}>${ic('file')}<span><b dir="auto">${esc(f.name)}</b><small>${fmt(f.records.filter(r=>!r.nm).length)} ${t('codes')}</small></span></button>`).join(''):`<div class="muted" style="padding:8px 12px">${t('aiRasdNo')}</div>`}</div>`;return}
  M.innerHTML=nk+`<button type="button" data-ai="att" data-k="cam">${ic('cam')} ${t('aiCamB')}</button><button type="button" data-ai="att" data-k="gal">${ic('img')} ${t('aiGalB')}</button><button type="button" data-ai="att" data-k="doc">${ic('file')} ${t('aiFileB')}</button><button type="button" data-ai="rasdList">${ic('grid')} ${t('aiRasdB')}</button>`}
/* reactions on messages (like Daftari): the smile button or a long press on a bubble */
const AI_RE=['👍','❤️','😂','😮','😢','👎'];
function aiReClose(){const o=$('#aiReO');if(o)o.remove()}
function aiReOpen(i,el){aiReClose();const m=aiMsgs[i];if(!m||m.err||!el)return;const r=el.getBoundingClientRect(),o=document.createElement('div');o.id='aiReO';o.className='aireo';
  o.innerHTML=`<div class="airebar" role="menu" style="top:${Math.round(Math.max(12,r.top-62))}px">${AI_RE.map(e=>`<button type="button" data-e="${e}"${m.re===e?' class="on"':''}>${e}</button>`).join('')}</div>`;
  o.addEventListener('click',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-e]');if(b)aiReSet(i,b.dataset.e);aiReClose()});document.body.appendChild(o);try{window.RasdNative&&RasdNative.vibrate&&RasdNative.vibrate('12')}catch(e){}}
function aiReSet(i,e){const m=aiMsgs[i];if(!m)return;if(m.re===e)delete m.re;else m.re=e;aiStore();const lg=$('#aiP .ailog');aiDraw(lg?lg.scrollTop:0)}
function aiLP(lg){if(!lg||lg.dataset.lp)return;lg.dataset.lp=1;let tm=null,x0=0,y0=0;const bub=e=>{const b=e.target.closest('.aib');if(!b||e.target.closest('button,a,input'))return null;const m=b.closest('[data-i]');return m?[+m.dataset.i,b]:null};
  lg.addEventListener('touchstart',e=>{const h=bub(e);if(!h||e.touches.length!==1)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;clearTimeout(tm);tm=setTimeout(()=>{tm=null;aiReOpen(h[0],h[1])},450)},{passive:true});
  lg.addEventListener('touchmove',e=>{if(tm&&(Math.abs(e.touches[0].clientX-x0)>8||Math.abs(e.touches[0].clientY-y0)>8)){clearTimeout(tm);tm=null}},{passive:true});
  const c=()=>{clearTimeout(tm);tm=null};lg.addEventListener('touchend',c);lg.addEventListener('touchcancel',c);
  lg.addEventListener('contextmenu',e=>{const h=bub(e);if(h){e.preventDefault();aiReOpen(h[0],h[1])}})}
/* voice typing (like Daftari): the phone's own speech recognition writes into the box until you tap the mic again */
var aiMic=null;
const aiMicN=()=>!!(window.RasdNative&&typeof RasdNative.micStart==='function'),aiMicOk=()=>aiMicN()||!!(window.SpeechRecognition||window.webkitSpeechRecognition);
const aiJoin=(a,b)=>[String(a||'').trim(),String(b||'').trim()].filter(Boolean).join(' ');
function aiMicUI(){const b=$('#aiMicB');if(b){b.classList.toggle('on',!!aiMic);b.innerHTML=ic(aiMic?'aiStop':'mic');b.setAttribute('aria-label',aiMic?t('aiMicStopB'):t('aiMicB'))}
  const Q=$('#aiQ');if(Q)Q.placeholder=aiMic?t('aiMicPh'):t('aiPh');const B=Q&&Q.closest('.aibox');if(B)B.classList.toggle('rec',!!aiMic);const W=$('#aiWave');if(W)W.hidden=!aiMic;aiGrow();
  if(!aiMic)aiWaveStop();else if(!aiWaveT)aiWaveStart()}
/* the box grows upwards with the words: one row while they fit, then the text on top and the buttons under it */
function aiGrow(){const Q=$('#aiQ'),B=Q&&Q.closest('.aibox');if(!B)return;const was=B.offsetHeight,done=()=>{if(B.offsetHeight!==was)aiPin()};
  // the mic just opened and nothing is said yet: the box keeps its normal height, with the wave in it
  const bare=!!aiMic&&!Q.value&&document.activeElement!==Q;B.classList.toggle('bare',bare);if(bare){B.classList.remove('tall');return done()}
  if(!Q.clientWidth)return;
  if(aiMic)B.classList.add('tall');else if(!Q.value)B.classList.remove('tall');
  // measured from the line itself, so a bigger text size does not make the empty box look like two lines
  const lh=parseFloat(getComputedStyle(Q).lineHeight)||22,tall=()=>B.classList.contains('tall');
  const fit=()=>{const pad=tall()?5:Math.max(4,(40-lh)/2);Q.style.paddingTop=Q.style.paddingBottom=pad+'px';Q.style.height='0px';return {pad,h:Q.scrollHeight}};
  let m=fit();if(!tall()&&Q.value&&m.h>lh*1.6+m.pad*2){B.classList.add('tall');m=fit()}
  const h=Math.max(tall()?32:40,m.h),max=154;Q.style.height=Math.min(h,max)+'px';Q.style.overflowY=h>max?'auto':'hidden';done()}
/* the voice wave: a line of dots that rises with the voice and moves along */
let aiWaveT=0;
function aiWaveStop(){clearInterval(aiWaveT);aiWaveT=0}
function aiWaveStart(){const c=$('#aiWave');if(!c)return;let bars=[];
  aiWaveT=setInterval(()=>{if(!aiMic||!c.isConnected)return aiWaveStop();const w=c.clientWidth,h=c.clientHeight,dp=devicePixelRatio||1,step=5;if(!w)return;
    if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
    const n=Math.floor(w/step);while(bars.length<n)bars.unshift(0);bars.push(aiMic.lvl||0);bars=bars.slice(-n);aiMic.lvl=(aiMic.lvl||0)*.65;
    const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);g.fillStyle=getComputedStyle(c).color;
    for(let i=0;i<n;i++){const a=Math.max(3,bars[i]*(h-8));g.globalAlpha=bars[i]>.05?1:.4;g.beginPath();g.roundRect?g.roundRect(i*step+1,(h-a)/2,3,a,1.5):g.rect(i*step+1,(h-a)/2,3,a);g.fill()}},80)}
const MIC_UP=[[660,0,.09,'sine',.6],[990,.08,.13,'sine',.6]],MIC_DOWN=[[990,0,.09,'sine',.6],[660,.08,.13,'sine',.6]];
function aiChime(l){try{if(window.RasdNative){if(RasdNative.chime)RasdNative.chime(JSON.stringify(l))}else tone(l)}catch(e){}}
function aiMicNote(k){const n=$('#aiMicN');if(!n)return;n.hidden=!k;n.innerHTML=k==='blocked'?`<span>${t('aiMicBlocked')}</span><button type="button" class="btn" data-ai="micSet">${t('aiMicSet')}</button>`:k==='perm'?`<span>${t('aiMicPerm')}</span>`:''}
/* voice language: Arabic or English as picked on the small chip next to the mic (newer phones also switch by themselves) */
const aiMicLang=()=>LS.get('rasd_miclang')==='en'?'en':'ar';
// words he deletes or types while the mic is on stay as he left them: the words already heard in this sentence are not added again
const aiWords=s=>String(s||'').trim().split(/\s+/).filter(Boolean);
function aiMicEdited(){if(!aiMic)return;const Q=$('#aiQ');if(aiMic.live)aiMic.dropN=(aiMic.dropN||0)+aiWords(aiMic.live).length;aiMic.live='';aiMic.base=Q?Q.value.trim():''}
const aiMicCut=(m,tx)=>{const w=aiWords(tx);return m.dropN?w.slice(m.dropN).join(' '):w.join(' ')};
function aiMicShow(){const Q=$('#aiQ');if(!Q||!aiMic)return;Q.value=aiJoin(aiMic.base,aiMic.live);aiGrow();Q.scrollTop=Q.scrollHeight}
function aiMicEnd(){if(!aiMic)return;if(aiMic.live){aiMic.base=aiJoin(aiMic.base,aiMic.live);aiMic.live='';aiMicShow()}clearTimeout(aiMic.to);if(aiMic.ready&&!aiMic.bye)aiChime(MIC_DOWN);aiMic=null;aiMicUI()}
function aiMicCancel(){if(!aiMic)return;try{if(aiMicN())RasdNative.micCancel();else if(aiMic.r){aiMic.stopping=1;aiMic.r.abort()}}catch(e){}aiMicEnd()}
function aiWebStart(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition,M=aiMic;if(!SR||!M)return false;const r=new SR();r.lang=aiMicLang()==='en'?'en-US':'ar-EG';r.interimResults=true;r.continuous=true;M.r=r;let done=0;
  r.onresult=e=>{let fin='',live='';for(let k=e.resultIndex;k<e.results.length;k++){const x=e.results[k];if(x.isFinal)fin=aiJoin(fin,x[0].transcript);else live=aiJoin(live,x[0].transcript)}if(fin)window.__mic('seg',fin);window.__mic('part',live)};
  r.onerror=e=>{if(e.error==='no-speech'||e.error==='aborted')return;done=1;window.__mic('err',e.error==='not-allowed'||e.error==='service-not-allowed'?'9':e.error==='network'?'2':'0')};
  r.onend=()=>{if(aiMic!==M||done)return;if(M.stopping){window.__mic('final','');return}try{r.start()}catch(x){window.__mic('final','')}};r.start();return true}
function aiMicStart(){if(aiMic)return aiMicStop();if(aiJob())return;const Q=$('#aiQ');if(Q&&!Q.value)Q.blur();const M=aiMic={t0:Date.now(),base:Q?Q.value.trim():'',live:''};aiMicNote('');aiMicUI();aiChime(MIC_UP);M.to=setTimeout(()=>aiMicStop(),5*60000);
  if(aiMicN()){setTimeout(()=>{if(aiMic!==M||M.stopping)return;try{RasdNative.micStart(aiMicLang())}catch(e){aiMicEnd();toast(t('aiMicFail'),'bad')}},260);return}
  try{if(!aiWebStart()){aiMicEnd();toast(t('aiMicNo'),'bad')}}catch(e){aiMicEnd();toast(t('aiMicFail'),'bad')}}
function aiMicStop(){if(!aiMic)return;aiMic.stopping=1;if(!aiMic.bye){aiMic.bye=1;aiChime(MIC_DOWN)}try{if(aiMicN())RasdNative.micStop();else if(aiMic.r)aiMic.r.stop()}catch(e){}clearTimeout(aiMic.to);aiMic.to=setTimeout(()=>aiMicEnd(),2500)}
window.__mic=(ev,tx)=>{if(ev==='perm'||ev==='blocked'){aiMicEnd();return aiMicNote(ev)}if(ev==='na'){aiMicEnd();return toast(t('aiMicNa'),'bad')}
  if(!aiMic)return;if(!$('#aiQ')){aiMicCancel();return}
  if(ev==='ready'){aiMic.ready=1;aiMicNote('');return}
  if(ev==='rms'){const x=Math.max(0,Math.min(1,(+tx+2)/12));aiMic.rms=1;aiMic.lvl=Math.max(aiMic.lvl||0,Math.pow(x,1.4));return}
  if(!aiMic.rms&&tx&&(ev==='part'||ev==='seg'))aiMic.lvl=.45+Math.random()*.4;
  if(ev==='part'){aiMic.live=aiMicCut(aiMic,tx);aiMicShow();return}
  if(ev==='seg'){aiMic.base=aiJoin(aiMic.base,aiMicCut(aiMic,tx));aiMic.live='';aiMic.dropN=0;aiMicShow();return}
  if(ev==='final'){aiMic.base=aiJoin(aiMic.base,tx?aiMicCut(aiMic,tx):aiMic.live);aiMic.live='';aiMic.dropN=0;aiMicShow();aiMicEnd();return}
  if(ev==='err'){const c=String(tx);aiMicEnd();if(c==='9')return aiMicNote('perm');toast(t(c==='2'||c==='1'?'aiMicNet':'aiMicErr'),'bad')}};
/* the keyboard: the chat sits right above it and keeps the last message in view */
{const kb0=window.__kb;window.__kb=h=>{if(kb0)kb0(h);if(aiOpenNow())aiPin()}}
// attachments: photos are made smaller first; Excel becomes CSV text and Word its plain text, so Gemini can read them
const AI_TXT=/\.(txt|csv|md|json|log)$/i,AI_XL=/\.(xlsx|xls)$/i,AI_DOCX=/\.docx$/i;
function aiKind(f){const n=f.name||'',ty=f.type||'';if(/^image\//.test(ty))return 'img';if(ty==='application/pdf'||/\.pdf$/i.test(n))return 'pdf';if(/^audio\//.test(ty))return 'audio';if(AI_XL.test(n))return 'xl';if(AI_DOCX.test(n))return 'docx';if(/^text\//.test(ty)||AI_TXT.test(n))return 'txt';return ''}
const aiB64=buf=>{let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
async function aiReadFile(f){const k=aiKind(f),n=f.name||(k==='img'?'image.jpg':'file');if(!k)throw new Error('type');if(k!=='img'&&f.size>8e6)throw new Error('big');
  if(k==='img')return await new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=()=>rej(new Error('read'));fr.onload=()=>{const url=String(fr.result),im=new Image();
    im.onerror=()=>res({n,k,mime:f.type||'image/jpeg',_d:url.split(',')[1]||'',th:''});im.onload=()=>{const fit=(mx,q)=>{const s=Math.min(1,mx/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);return cv.toDataURL('image/jpeg',q)};
      res({n,k,mime:'image/jpeg',_d:fit(1600,.85).split(',')[1],th:fit(320,.7)})};im.src=url};fr.readAsDataURL(f)});
  const buf=await f.arrayBuffer();
  if(k==='pdf'||k==='audio')return {n,k,mime:k==='pdf'?'application/pdf':(f.type||'audio/mpeg'),_d:aiB64(buf)};
  if(k==='txt')return {n,k,mime:'text/plain',_t:new TextDecoder().decode(buf).slice(0,60000)};
  await needX();
  if(k==='xl'){const wb=XLSX.read(buf,{type:'array'});const tx=wb.SheetNames.map(s=>'# '+s+'\n'+XLSX.utils.sheet_to_csv(wb.Sheets[s])).join('\n\n');return {n,k,mime:'text/csv',_t:tx.slice(0,60000)}}
  const z=XLSX.CFB.read(new Uint8Array(buf),{type:'array'}),e=XLSX.CFB.find(z,'/word/document.xml')||XLSX.CFB.find(z,'word/document.xml');if(!e)throw new Error('read');
  const xml=typeof e.content==='string'?e.content:new TextDecoder().decode(e.content);
  const tx=xml.replace(/<w:tab\/>/g,'\t').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
  return {n,k,mime:'text/plain',_t:tx.slice(0,60000)}}
async function aiAddFiles(fs){if(!fs.length)return;if(!aiKey()){toast(t('aiNeedKey'),'bad');return}
  for(const f of fs){if(aiPend.length>=6){toast(t('aiMaxAtt'),'bad');break}try{aiPend.push(await aiReadFile(f))}catch(e){toast(t(e.message==='big'?'aiBig':e.message==='type'?'aiType':'aiReadErr'),'bad')}}aiPendDraw();const i=$('#aiQ');if(i)i.focus()}
/* 1.5.6: a Rasd file the user picks is read fresh from the phone every time (so it shows changes already applied);
   only files the user picked for this chat go to Google. */
const aiRasdF=fid=>D.files.find(f=>f.id===fid)||null;
function aiRasdText(a){const f=aiRasdF(a.fid);if(!f)return '['+a.n+'] ('+t('aiRasdGone')+')';
  const q=v=>{const x=String(v??'');return /[",\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
  const rows=f.records.filter(r=>!r.nm).map(r=>[q(r.code),q(r.qty),q(r.note||'')].join(','));
  return ('[Rasd file “'+f.name+'” file_id='+f.id+', '+rows.length+' codes]\ncode,grade,note\n'+rows.join('\n')).slice(0,60000)}
const aiHasRasd=()=>aiMsgs.some(m=>(m.att||[]).some(a=>a.k==='rasd'));
const AI_TOOLS=[{functionDeclarations:[
  {name:'set_grades',description:'Prepare new grades for codes in an attached Rasd file. The user applies them with a button.',parameters:{type:'OBJECT',properties:{file_id:{type:'STRING'},changes:{type:'ARRAY',items:{type:'OBJECT',properties:{code:{type:'STRING'},grade:{type:'NUMBER'}},required:['code','grade']}}},required:['file_id','changes']}},
  {name:'set_notes',description:'Prepare new notes for codes in an attached Rasd file. The user applies them with a button.',parameters:{type:'OBJECT',properties:{file_id:{type:'STRING'},changes:{type:'ARRAY',items:{type:'OBJECT',properties:{code:{type:'STRING'},note:{type:'STRING'}},required:['code','note']}}},required:['file_id','changes']}},
  {name:'delete_codes',description:'Prepare deleting codes from an attached Rasd file. The user applies it with a button.',parameters:{type:'OBJECT',properties:{file_id:{type:'STRING'},codes:{type:'ARRAY',items:{type:'STRING'}}},required:['file_id','codes']}}]}];
// a tool call becomes a prepared change; codes that are not in the file are dropped
function aiFromCall(fc){const a=(fc&&fc.args)||{},f=aiRasdF(String(a.file_id||''));if(!f)return null;const has=new Set(f.records.filter(r=>!r.nm).map(r=>String(r.code))),old=(c,k)=>{const r=f.records.find(x=>!x.nm&&String(x.code)===c);return r?r[k]:null};
  if(fc.name==='set_grades'){const ch=(Array.isArray(a.changes)?a.changes:[]).map(x=>({c:String(x&&x.code||''),v:+(x&&x.grade)})).filter(x=>has.has(x.c)&&isFinite(x.v)).slice(0,500).map(x=>({...x,o:old(x.c,'qty')}));return ch.length?{type:'g',fid:f.id,ch,done:0}:null}
  if(fc.name==='set_notes'){const ch=(Array.isArray(a.changes)?a.changes:[]).map(x=>({c:String(x&&x.code||''),v:String(x&&x.note||'').slice(0,300)})).filter(x=>has.has(x.c)).slice(0,500).map(x=>({...x,o:old(x.c,'note')||''}));return ch.length?{type:'n',fid:f.id,ch,done:0}:null}
  if(fc.name==='delete_codes'){const ch=[...new Set((Array.isArray(a.codes)?a.codes:[]).map(String))].filter(c=>has.has(c)).slice(0,500).map(c=>({c}));return ch.length?{type:'d',fid:f.id,ch,done:0}:null}
  return null}
function aiActTitle(a){const f=aiRasdF(a.fid);return t(a.type==='g'?'aiActG':a.type==='n'?'aiActN':'aiActD',{n:fmt(a.ch.length),f:f?f.name:'—'})}
function aiActHTML(a,i,j){const ar=L()!=='en',val=v=>a.type==='g'?(v==null||v===''?'—':fmt(v)):(String(v||'')||'—');
  const show=a.ch.slice(0,6).map(x=>`<li><bdi class="mono">${esc(x.c)}</bdi>${a.type==='d'?'':`: <bdi>${esc(val(x.o))}</bdi> ${ar?'←':'→'} <bdi>${esc(val(x.v))}</bdi>`}</li>`).join('');
  return `<div class="aiact"><div class="aiact-t">${ic('aiEdit')}<span dir="auto">${esc(aiActTitle(a))}</span></div><ul>${show}${a.ch.length>6?`<li class="muted">${t('aiActMore',{n:fmt(a.ch.length-6)})}</li>`:''}</ul>
  ${a.done===1?`<div class="aiact-ok">${t('aiDone')}</div>`:a.done===-1?`<div class="aiact-no">${t('aiNoDone')}</div>`:`<div class="aiact-b"><button type="button" class="btn pri" data-ai="do" data-i="${i}" data-j="${j}">${t('aiDo')}</button><button type="button" class="btn" data-ai="dont" data-i="${i}" data-j="${j}">${t('aiNoB')}</button></div>`}</div>`}
function aiActDesc(a){return '['+aiActTitle(a)+(a.done===1?' — applied':a.done===-1?' — cancelled':' — waiting for the user')+']'}
// applies a prepared change to the file on this phone (same as editing it by hand)
function aiApply(a){const f=aiRasdF(a.fid);if(!f){toast(t('aiActNoF'),'bad');return false}
  if(a.type==='d'){const gone=new Set(a.ch.map(x=>x.c));f.records=f.records.filter(r=>r.nm||!gone.has(String(r.code)));if(fcOn(f.cat)&&D.set.mode!=='sn')for(const c of gone)fcFree(f,c)}
  else{const m=new Map(a.ch.map(x=>[x.c,x.v]));for(const r of f.records)if(!r.nm&&m.has(String(r.code))){if(a.type==='g'){r.qty=m.get(String(r.code));fcQty(f,r.code)}else r.note=m.get(String(r.code))}}
  f.updated=Date.now();save();a.done=1;if(view==='preview'||view==='browse'||view==='home')render();updScan();return true}
function aiParts(m){const parts=[];for(const a of m.att||[]){if(a.k==='rasd'){parts.push({text:aiRasdText(a)});continue}if(a._d)parts.push({inlineData:{mimeType:a.mime,data:a._d}});else if(a._t)parts.push({text:'['+a.n+']\n'+a._t});else parts.push({text:'['+a.n+']'})}parts.push({text:m.t||t('aiAttQ')});return parts}
async function aiRunGemini(){const chat=aiEnsure(),msgs=chat.m,J={t0:Date.now(),live:'',note:'',ctl:typeof AbortController!=='undefined'?new AbortController():null};aiJobs[chat.id]=J;aiSave(chat);aiDraw();
  clearInterval(aiTick);aiTick=setInterval(()=>{if(!Object.keys(aiJobs).length){clearInterval(aiTick);aiTick=null;return}const J2=aiJob();if(J2&&!J2.live&&aiOpenNow())aiDrawLive()},250);
  const C=[];for(const m of msgs){if(m.err)continue;const role=m.r==='u'?'user':'model';const mt=m.r==='u'?'':[m.t||'',...(m.acts||[]).map(aiActDesc)].join('\n').trim();const parts=m.r==='u'?aiParts(m):mt?[{text:mt}]:[];if(!parts.length)continue;
    const pv=C[C.length-1];if(pv&&pv.role===role)pv.parts.push(...parts);else C.push({role,parts})}
  while(C.length&&C[0].role!=='user')C.shift();
  const LG=aiLastLang(msgs);const body={systemInstruction:{parts:[{text:aiSys(LG)}]},contents:C.slice(-12),generationConfig:{temperature:.35,maxOutputTokens:1500}};if(aiHasRasd())body.tools=AI_TOOLS;
  const here=()=>aiOpenNow()&&!aiHistOn&&aiCur===chat.id;
  try{const R=await aiStream(body,tx=>{J.live=aiClean(tx).text;if(here())aiDrawLive()},J);const c=aiClean(R.text);const acts=(R.calls||[]).map(aiFromCall).filter(Boolean).slice(0,8);if(!c.text&&!acts.length)throw new Error('empty');
    msgs.push({r:'a',lg:LG,t:c.text||tl('aiActs',LG),acts:acts.length?acts:undefined,go:c.go,sug:c.sug,ms:Date.now()-J.t0,mdl:R.model})}
  catch(e){if(e&&e.name==='AbortError'){if(J.live)msgs.push({r:'a',lg:LG,t:J.live+'\n\n_'+tl('aiStopped',LG)+'_',ms:Date.now()-J.t0})}
    else{const why=e&&e.message,last=msgs.filter(m=>m.r==='u').pop(),loc=last&&!(last.att||[]).length?aiAnswerLocal(last.t||'',why==='net'||why==='busy'||why==='quota'||why==='slow'?'aiE_'+why:''):null;
      if(loc&&loc.ok)msgs.push(loc);else msgs.push({r:'a',t:why==='empty'?t('aiEmpty'):t('aiE_'+(['net','key','quota','busy','model','region','slow'].includes(why)?why:'http')),why:(e&&e.why)||'',err:1})}}
  for(const m of msgs)if(m.att)for(const a of m.att){delete a._d;delete a._t}
  delete aiJobs[chat.id];if(!here()){aiUnread=true;try{toast(t('aiReplied'))}catch(x){}}aiSave(chat);aiDraw()}
// instant answers from the help when the question clearly matches a topic, or when there is no key / no internet
async function aiAsk(q,id){q=String(q||'').trim();const att=aiPend.splice(0);if(!q&&!att.length)return;if(aiJob())return;aiEnsure();
  const lg=q?aiLangOf(q):L();aiMsgs.push(att.length?{r:'u',lg,t:q.slice(0,2000),att}:{r:'u',lg,t:q.slice(0,2000)});
  const e=id&&AIKB.find(x=>x.id===id);
  if(e){const li=lg==='en'?1:0;aiMsgs.push({r:'a',lg,t:e.a[li],go:e.go,local:1,ok:1,sug:aiSugQ(aiMatch(e.q[li]).slice(1,4).filter(x=>x.s>=3).map(x=>x.e.id),li)});aiSave();aiDraw();if(e.go==='tour')setTimeout(()=>aiGo('tour'),700);return}
  if(!att.length){const m=aiMatch(q),strong=m[0]&&m[0].s>=4.5&&(!m[1]||m[0].s-m[1].s>=1.5)&&(!aiKey()||aiToks(q).length<=6);
    if(!aiKey()||strong||navigator.onLine===false){const a=aiAnswerLocal(q);aiMsgs.push(a);aiSave();aiDraw();if(a.go==='tour'&&strong)setTimeout(()=>aiGo('tour'),900);return}}
  else if(!aiKey()){aiMsgs.push({r:'a',t:t('aiNeedKey'),err:1});aiSave();return aiDraw()}
  return aiRunGemini()}
function aiCopyT(tx){const done=()=>toast(t('aiCopied'),'ok');try{if(window.RasdNative&&RasdNative.copy){RasdNative.copy(tx);return done()}}catch(e){}
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tx).then(done,fb);return}}catch(e){}fb();
  function fb(){const x=document.createElement('textarea');x.value=tx;x.style.position='fixed';x.style.opacity='0';document.body.appendChild(x);x.select();try{document.execCommand('copy');done()}catch(e){toast(t('aiCopyNo'),'bad')}x.remove()}}
function aiRedo(){if(aiJob())return;while(aiMsgs.length&&aiMsgs[aiMsgs.length-1].r==='a')aiMsgs.pop();const u=aiMsgs[aiMsgs.length-1];if(!u)return aiDraw();
  if(!aiKey()||navigator.onLine===false){aiMsgs.push(aiAnswerLocal(u.t||''));aiSave();return aiDraw()}return aiRunGemini()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ai]');if(!b)return;const k=b.dataset.ai;
  if(k==='open')return aiOpen();if(k==='close')return aiClose();
  if(k==='new'){aiHistOn=false;aiNewChat();return aiDraw()}
  if(k==='hist'){aiHistOn=!aiHistOn;aiRenId=null;aiDelId=null;return aiDraw()}
  if(k==='openc'){aiOpenChat(b.dataset.id);aiHistOn=false;return aiDraw()}
  if(k==='ren'){aiRenId=b.dataset.id;aiDelId=null;return aiDraw()}
  if(k==='del'){const id=b.dataset.id;if(aiDelId!==id){aiDelId=id;return aiDraw()}const J=aiJobs[id];if(J&&J.ctl)J.ctl.abort();aiChats=aiChats.filter(x=>x.id!==id);if(aiCur===id){aiCur=aiChats[0]?aiChats[0].id:'';aiMsgs=aiCur?aiChats[0].m:[]}aiDelId=null;aiStore();return aiDraw()}
  if(k==='key'){aiClose();return aiGo('set:ai')}
  if(k==='q'){if(aiJob())return;return aiAsk(b.dataset.q||'',b.dataset.id||null)}
  if(k==='go')return aiGo(b.dataset.k);
  if(k==='copy'){const m=aiMsgs[+b.dataset.i];if(m)aiCopyT(String(m.t||'').replace(/\*\*/g,''));return}
  if(k==='regen'||k==='retry')return aiRedo();
  if(k==='plus'){const m=$('#aiMenu');if(!m)return;if(m.hidden)aiMenuDraw('');m.hidden=!m.hidden;return}
  if(k==='rasdList')return aiMenuDraw('rasd');
  if(k==='rasdPick'){const f=aiRasdF(b.dataset.id);$('#aiMenu').hidden=true;if(!f)return;if(aiPend.length>=6)return toast(t('aiMaxAtt'),'bad');if(!aiPend.some(a=>a.k==='rasd'&&a.fid===f.id))aiPend.push({n:f.name,k:'rasd',fid:f.id,mime:'text/csv'});aiPendDraw();const q=$('#aiQ');if(q)q.focus();return}
  if(k==='mic')return aiMicStart();
  if(k==='micl'){const n=aiMicLang()==='en'?'ar':'en';LS.set('rasd_miclang',n);b.textContent=n==='en'?'EN':'ع';toast(t(n==='en'?'aiMicLEn':'aiMicLAr'));if(aiMic){aiMic.bye=1;aiMicCancel();aiMicStart()}return}
  if(k==='micSet'){try{RasdNative.openAppInfo()}catch(x){}return}
  if(k==='reb'){const i=+b.dataset.i;return aiReOpen(i,document.querySelector('#aiP .aim[data-i="'+i+'"] .aib'))}
  if(k==='re')return aiReSet(+b.dataset.i,aiMsgs[+b.dataset.i]&&aiMsgs[+b.dataset.i].re);
  if(k==='do'||k==='dont'||k==='doall'){const m=aiMsgs[+b.dataset.i];if(!m||!m.acts)return;const L2=k==='doall'?m.acts.filter(a=>!a.done):[m.acts[+b.dataset.j]].filter(a=>a&&!a.done);
    let ok=0;for(const a of L2){if(k==='dont')a.done=-1;else if(aiApply(a))ok++}if(ok)toast(t('aiActOk'),'ok');aiSave();const lg=$('#aiP .ailog');aiDraw(lg?lg.scrollTop:0);return}
  if(k==='att'){if(!aiKey()){aiMenuDraw('');return toast(t('aiNeedKey'),'bad')}$('#aiMenu').hidden=true;const i=$({cam:'#aiCam',gal:'#aiGal',doc:'#aiDoc'}[b.dataset.k]);if(i)i.click();return}
  if(k==='rmatt'){aiPend.splice(+b.dataset.k,1);return aiPendDraw()}
  if(k==='keyDel'){try{localStorage.removeItem(AIK)}catch(x){}aiResetModels();toast(t('aiKeyGone'),'ok');return render()}
  if(k==='keySave')return aiKeySave(b)});
async function aiKeySave(b){const i=$('#aiKIn'),v=(i&&i.value||'').replace(/\s+/g,'');const er=$('#aiKErr');if(er)er.classList.add('hide');if(!v)return i&&i.focus();
  b.disabled=true;let ok=null;try{const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',{headers:{'x-goog-api-key':v}});ok=r.ok?true:(r.status===400||r.status===401||r.status===403)?false:null}catch(x){ok=null}
  b.disabled=false;if(ok===false){if(er){er.textContent=t('aiKeyBad');er.classList.remove('hide')}return}
  try{localStorage.setItem(AIK,v)}catch(x){}aiResetModels();toast(ok?t('aiKeyOk'):t('aiKeyNet'),ok?'ok':'');render()}

/* ---------- home-screen shortcuts (long-press the app icon) ---------- */
var scPend=null;
window.__shortcut=k=>{if(!/^(new|cont|find|ask)$/.test(String(k)))return;scPend=k;scRun()};
function scRun(){if(!scPend||!appOn||$('#gate'))return;const k=scPend;scPend=null;tourClose();
  if(scanning)stopScan();if($('#veil').classList.contains('on'))closeSheet();aiClose();
  if(k==='new'){go('home');return newFile()}if(k==='cont'){if(LF()){cur=D.last;view='preview';render();return startScan()}return go('cont')}
  if(k==='find'){go('browse');return startScan(true)}if(k==='ask'){go('home');return aiOpen()}}
function appStarted(){setTimeout(()=>{try{const k=window.RasdNative&&RasdNative.takeShortcut&&RasdNative.takeShortcut();if(k)scPend=k}catch(e){}if(scPend){LS.set('rasd_tour',1);return scRun()}tourMaybe()},700)}

/* ---------- back button and the browser's back go to the assistant / tour first ---------- */
{const b0=window.__back;window.__back=()=>{if(tourOpen()){tourClose();return true}if(aiOpenNow()){aiBack();return true}if(view==='settings'&&setSec&&!$('#veil').classList.contains('on')){setCommit();setSec=null;render();scrollTo(0,0);return true}return b0()}}
window.addEventListener('popstate',e=>{if(tourOpen()||aiOpenNow()||(view==='settings'&&setSec&&!$('#veil').classList.contains('on'))){e.stopImmediatePropagation();window.__back();try{history.pushState(null,'')}catch(x){}}},true);
applyFs();
/* help: every part of the app, the assistant and the tour on top */
function help(){
  const H=[['add','addFile','h_add'],['cont','contFile','h_cont'],['prev','preview','h_prev'],['browse','browse','h_browse'],['send','send','h_send'],['set','settings','h_set']];
  const rIc=(k,g)=>`<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="24" fill="url(#${g})"/><svg x="13" y="13" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg></svg>`;
  const X=[['tag','gViolet','hCatT','h_cat',1],['checks','gBlue','hSelT','h_sel',1],['grid','gGreen','hCombT','h_comb',1],['search','gTeal','hFindT','h_find',1],['upl','gBlue','upT','h_up',1],['box','gSlate','arT','h_arch',1],['cloud','gViolet','bk','h_bk',1],['users','gTeal','shT','h_shT',shOn()],['warn','gAmber','dupH','h_dup',1]];
  return bar(t('help'),`<button class="ib" data-ai="open" aria-label="${t('aiT')}">${ic('aiSpark')}</button>`)+`<main class="wrap help"><div class="hask"><button type="button" class="hab" data-ai="open">${aiAv('')}<span class="g"><b>${t('aiT')}</b><small>${t('hAsk')}</small></span>${ic('chev','style="width:24px;height:24px"')}</button><button type="button" class="btn htour" data-tour="again">${ic('play')} ${t('tourAgain')}</button></div>
  ${H.map(([k,a,b])=>`<div class="it">${ART[k]}<div><h3>${t(a)}</h3><p>${t(b)}</p></div></div>`).join('')}${X.filter(x=>x[4]).map(([k,g,a,b])=>`<div class="it">${rIc(k,g)}<div><h3>${t(a)}</h3><p>${t(b)}</p></div></div>`).join('')}${window.RasdNative&&RasdNative.version?`<div style="padding:18px 16px 40px;text-align:center"><div class="meta">${t('ver',{v:esc(RasdNative.version())})}</div><button class="btn" style="margin-top:10px" data-act="chkUpd">${t('chkUpd')}</button></div>`:''}<div class="pwr" dir="ltr" style="padding-top:20px">Rasd · Powered by <b>Mahmoud Nassar</b></div></main>`;
}
