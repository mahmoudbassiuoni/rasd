// Rasd: The shared sheet on the server: list, columns, statistics, scanning into it, Excel and uploads
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
function shColGet(){if(!shCol)shCol=LS.get('rasd_shcol')||{k:'CW',n:1};return shCol}
const shColName=()=>{const c=shColGet();return c.k+c.n};
/* who sees a sheet: the admin, and the e-mails in the sheet's "who" list. The server only returns a member his own
   sheets, so his list query must say so. */
async function shLoad(){shErr='';try{const fx=await fbUser(),col=fx.fs.collection(fx.db,'rasd_sheets'),q=await fx.fs.getDocs(isAdm()?col:fx.fs.query(col,fx.fs.where('who','array-contains',accMe().e)));shList=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.at||0)-(b.at||0))}catch(e){console.error(e);shList=[];shErr=fsErr(e)}if(view==='shared')render();if(!shErr)setTimeout(shSumFetch,400)}
function shared(){if(!shList)shLoad();
  const live=(shList||[]).filter(x=>!x.arch).sort(shCmp),arc=(shList||[]).filter(x=>x.arch).sort(shCmp);let lastY=null;
  const rowsH=live.map(x=>{const y=x.yr||t('shOld'),h=y!==lastY&&(live.some(z=>z.yr)||lastY!==null)?`<div class="dayh" dir="ltr">${esc(y)}</div>`:'';lastY=y;return h+shRowH(x)}).join('');
  const body=!shList?`<div class="empty">${t('uLoad')}</div>`:shErr?`<div class="empty">${esc(shErr)}</div>`:!live.length&&!arc.length?`<div class="empty">${t(isAdm()?'shNone':'shNoneMe')}</div>`:rowsH+(arc.length?`<button class="sharct" data-act="shArcT">${ic('box')} <span>${shArcOpen?t('shArcHide'):t('shArcL',{n:fmt(arc.length)})}</span>${ic(shArcOpen?'x':'chev')}</button>${shArcOpen?`<div class="meta" style="padding:4px 16px 8px">${t('shArcSub')}</div>`+arc.map(shRowH).join(''):''}`:'');
  // only the admin creates or uploads a sheet: nobody else sees either button
  return bar(t('shT'))+`<main class="wrap" style="padding-bottom:${isAdm()?96:24}px"><div class="meta" style="padding:10px 16px">${t('shOnSub')}</div>${body}</main>`+(isAdm()?`<div class="dock shdock"><div class="in"><button class="btn pri" data-act="shNew">${ic('plus')} ${t('shNew')}</button><button class="btn" data-act="shUp">${ic('file')} ${t('shUpBtn')}</button></div></div><input type="file" id="shUpIn" accept=".xlsx,.xls,.csv" class="hide">`:'')}
// the people picker of a sheet: the allowed users and the viewers, by their Google name
const shWhoBox=sel=>`<label>${t('shWhoL')}</label><div class="meta">${t('shWhoSub')}</div>${peopleHtml(sel,'shWho',true)}`;
async function shOpen(id){shCur=(shList||[]).find(x=>x.id===id);if(!shCur)return;shRows=null;shQ='';shF='all';view='shsheet';render();
  try{const fx=await fbUser();if(shUnsub)shUnsub();shUnsub=fx.fs.onSnapshot(fx.fs.collection(fx.db,'rasd_sheets',id,'rows'),sn=>{shRows=sn.docs.map(d=>({id:d.id,...d.data()}));shSumRows();if(view==='shsheet'&&!$('#veil').classList.contains('on'))render();if(shMode)shScanHead()},e=>{console.error(e);toast(fsErr(e),'bad')})}catch(e){toast(fsErr(e),'bad')}}
const shCols=()=>{const set=new Set([shColName()]);for(const r of shRows||[])for(const k in (r.v||{}))if(colOk(k))set.add(k);return [...set].sort((a,b)=>colOrd(a)-colOrd(b))};
function shsheet(){if(!shCur)return shared();const c=shColGet(),cn=shColName(),cols=shCols(),q=shQ.trim().toLowerCase(),hasNm=(shRows||[]).some(r=>r.nm),ro=!!shCur.arch;
  const rows=(shRows||[]).filter(r=>!q||String(r.c).toLowerCase().includes(q)||String(r.nm||'').toLowerCase().includes(q)).filter(r=>shF==='all'||(shF==='miss'?!(r.v&&r.v[cn]):!!(r.v&&r.v[cn]))).sort((a,b)=>String(a.c).localeCompare(String(b.c),undefined,{numeric:true}));
  const st=shRows?shStats(cn):null,used=shUsed();
  return bar(`<span dir="auto">${esc(shNmS(shCur))}</span>${shCur.yr?`<small>${esc(shCur.yr)}</small>`:''}`,`${isAdm()?`<button class="ib" data-shop="${esc(shCur.id)}" aria-label="${t('shOpts')}">${ic('dots')}</button>`:''}<button class="ib" data-act="shXl" aria-label="${t('shXl')}">${ic('dl')}</button>`)+`<main class="wrap">
  ${ro?`<div class="shcard shro">${ic('box')}<div class="g">${t('shArcRO')}${isAdm()?`<div><button class="btn" style="margin-top:10px;flex:none;width:auto" data-shun="${esc(shCur.id)}">${t('shUnarc')}</button></div>`:''}</div></div>`:`<div class="shcard"><div class="meta">${t('shCol')}</div><div class="shpick"><div class="seg">${['CW','HW'].map(k=>`<button data-shk="${k}" class="${c.k===k?'on':''}">${k}</button>`).join('')}</div><div class="step2"><button data-shn="-1">−</button><b>${c.n}</b><button data-shn="1">+</button></div></div>
   ${shLocked(cn)?`<div class="shlockm">${ic('lock')} ${t('shLocked',{c:cn})}</div>`:`<button class="btn pri full" data-act="shScan" style="margin-top:12px">${ic('scan')} ${t('shGo',{c:cn})}</button>`}</div>`}
  ${shRows?shStatsH(cn,cols):`<div class="meta" style="padding:12px 16px">${t('uLoad')}</div>`}
  <input class="search" id="shq" placeholder="${t('shSearch2')}" value="${esc(shQ)}" inputmode="search" dir="auto">
  ${st?`<div class="seg shflt">${[['all',t('shAll'),st.tot],['miss',t('shMissF'),st.miss],['done',t('shDoneF'),st.done]].map(([k,l,n])=>`<button data-shf="${k}" class="${shF===k?'on':''}">${l} <small>${fmt(n)}</small></button>`).join('')}</div>`:''}
  ${q&&rows.length&&rows.length<=6?rows.map(r=>`<div class="shres"><div class="shrh"><b dir="auto">${esc(r.c)}</b><button class="btn" data-shrep="${esc(r.id)}">${ic('file')} PDF</button></div><div class="shrg">${cols.map(k=>`<div class="${r.v&&r.v[k]?'':'no'}"><small dir="ltr">${esc(k)}</small><b>${r.v&&r.v[k]?esc(fmt(r.v[k].q)):'—'}</b></div>`).join('')}</div></div>`).join(''):''}
  ${q&&!rows.length?`<div class="empty">${t('notFound')}</div>`:''}
  ${!q&&shRows&&!rows.length&&shF!=='all'?`<div class="empty">${shF==='miss'?t('shNoMiss',{c:cn}):t('shNoDone',{c:cn})}</div>`:''}
  ${rows.length?`<div class="shtw"><table class="sht"><thead><tr><th>${t('shCode')}</th>${hasNm?`<th>${t('nmName')}</th>`:''}${cols.map(k=>`<th dir="ltr" class="${k===cn?'on':''}">${shLocked(k)?ic('lock'):''}${esc(k)}</th>`).join('')}<th class="shtot">${t('shTot')}</th></tr></thead><tbody>${rows.slice(0,300).map(r=>`<tr data-shr="${esc(r.id)}"><td class="mono">${esc(r.c)}</td>${hasNm?`<td dir="auto">${esc(r.nm||'')}</td>`:''}${cols.map(k=>`<td class="${k===cn?'on':''}" ${r.v&&r.v[k]?`data-shc="${esc(r.id)}|${esc(k)}"`:''}>${r.v&&r.v[k]?esc(fmt(r.v[k].q)):''}</td>`).join('')}${(x=>`<td class="shtot">${x.n?esc(fmt(x.s)):''}${x.n?`<small>${fmt(x.n)}/${fmt(used.length)}</small>`:''}</td>`)(shSum(r))}</tr>`).join('')}</tbody></table></div>`:'<div style="height:90px"></div>'}
  ${rows.length>300?`<div class="meta" style="padding:8px 16px">${t('shMore',{n:fmt(300)})}</div>`:''}</main>`}
function shScanHead(){$('#scanName').textContent=(shCur?shNm(shCur):'')+' · '+shColName()+(shPick?' · '+t('uplHall')+' '+shPick.h:'');$('#scanCount').textContent=fmt((shRows||[]).filter(r=>r.v&&r.v[shColName()]).length)+' '+t('codes')}
function shKeepCol(sl){const w=document.querySelector('#app .shtw');if(!w)return;if(sl!=null){w.scrollLeft=sl;return}requestAnimationFrame(()=>{const c=w.querySelector('th.on'),f=w.querySelector('th');if(!c||!f)return;const wr=w.getBoundingClientRect(),cr=c.getBoundingClientRect(),fr=f.getBoundingClientRect(),lo=wr.left+8,hi=fr.left-8;if(cr.left<lo)w.scrollLeft-=lo-cr.left;else if(cr.right>hi)w.scrollLeft+=cr.right-hi})}
const recWhen=x=>{if(!x||!x.t)return '';const d=new Date(x.t);return d.toLocaleDateString(loc())+' · '+d.toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})};
const recTxt=x=>{if(!x)return '';return [taShown(x),recWhen(x),x.hall?t('uplHall')+' '+x.hall:'',x.sec?t('shSec')+' '+x.sec:''].filter(Boolean).join(' · ')};
const recPairs=()=>{const out=[],seen=new Set();for(const s of profGet().slots){const hl=String(s.hall||'').trim();if(!hl)continue;const key=hl+'|'+secNums(s.secs).join(',')+'|'+String(s.from||'')+'|'+String(s.to||'');if(seen.has(key))continue;seen.add(key);out.push({h:hl,s:String(s.secs||''),f:String(s.from||''),o:String(s.to||'')})}return out};
let shPick=null;
/* 1.5.2: a sheet is named by level + term + academic year (+ an optional label), can be archived (kept, hidden from
   the list, restorable) and shows statistics for the column being scanned. All of it lives on the sheet's own document,
   which only the owner writes, so the Firestore rules don't change. */
Object.assign(T.ar,{shLvl:'ليفل',shTermL:'الترم',shT1:'ترم 1',shT2:'ترم 2',shTS:'صيفي',shYr:'السنة الدراسية',shNote:'اسم إضافي (اختياري)',shNotePh:'مثلاً اسم المادة',shNameIs:'الاسم هيبقى',shEdit:'تعديل الاسم',shOpts:'خيارات الشيت',shArc:'أرشفة',shArcDone:'اتأرشف «{n}» ✓ تقدر ترجّعه من الأرشيف تحت',shUnarc:'رجّعه للقايمة',shUnarcDone:'رجع للقايمة ✓',shArcL:'الأرشيف ({n})',shArcHide:'اخفي الأرشيف',shArcB:'متأرشف',shArcRO:'الشيت ده متأرشف: تقدر تشوفه وتنزّله Excel، بس مش هينفع ترصد فيه غير لما يرجع للقايمة.',shArcSub:'شيتات خلصت واتأرشفت، محفوظة زي ما هي',shOld:'من غير سنة',shSt:'إحصائيات {c}',shOf:'{a} من {b} اترصدوا',shMissN:'{n} ناقص',shAvg:'المتوسط',shHi:'الأعلى',shLo:'الأقل',shAll:'الكل',shMissF:'الناقصين',shDoneF:'اترصدوا',shNoMiss:'كله اترصد في {c} 🎉',shNoDone:'لسه محدش اترصد في {c}',shEach:'كل تكليف (دوس عليه عشان ترصد فيه)',shSaved2:'اتحفظ ✓'});
Object.assign(T.en,{shLvl:'Level',shTermL:'Term',shT1:'Term 1',shT2:'Term 2',shTS:'Summer',shYr:'Academic year',shNote:'Extra label (optional)',shNotePh:'e.g. the course name',shNameIs:'The name will be',shEdit:'Edit name',shOpts:'Sheet options',shArc:'Archive',shArcDone:'“{n}” archived ✓ You can bring it back from the archive below',shUnarc:'Back to the list',shUnarcDone:'Back in the list ✓',shArcL:'Archive ({n})',shArcHide:'Hide the archive',shArcB:'Archived',shArcRO:'This sheet is archived: you can view it and download it as Excel, but scanning works again only after it goes back to the list.',shArcSub:'Finished sheets, kept exactly as they were',shOld:'No year',shSt:'{c} statistics',shOf:'{a} of {b} scanned',shMissN:'{n} missing',shAvg:'Average',shHi:'Highest',shLo:'Lowest',shAll:'All',shMissF:'Missing',shDoneF:'Scanned',shNoMiss:'Everyone is scanned in {c} 🎉',shNoDone:'Nobody is scanned in {c} yet',shEach:'Each assignment (tap one to scan into it)',shSaved2:'Saved ✓'});
let shArcOpen=false,shF='all';
const SH_LV=[0,1,2,3,4,5],SH_TM=['1','2','S'];
const shAcYr=()=>{const d=new Date(),y=d.getFullYear();return d.getMonth()>=7?y+'/'+(y+1):(y-1)+'/'+y};
const shYrs=cur=>{const y=+shAcYr().slice(0,4),out=[];for(let i=y+1;i>=y-3;i--)out.push(i+'/'+(i+1));if(cur&&!out.includes(cur))out.push(cur);return out};
const shTmL=(k,lang)=>{const tt=lang?T[lang]:null;const g=x=>tt?tt[x]:t(x);return k==='S'?g('shTS'):k==='2'?g('shT2'):g('shT1')};
// the name from the fields, in the app's language (or in English for the stored name used by older app versions)
function shNmF(f,lang){if(!f||f.lvl==null||f.lvl==='')return '';const g=x=>lang?T[lang][x]:t(x);return [g('shLvl')+' '+f.lvl,shTmL(f.term,lang),f.yr,f.note].filter(Boolean).join(' · ')}
const shNm=x=>x?(shNmF(x)||x.name||''):'';
// the short title where the year already shows beside it (list under its year heading, sheet bar with the year under it)
const shNmS=x=>x&&x.lvl!=null&&x.lvl!==''?[t('shLvl')+' '+x.lvl,shTmL(x.term),x.note].filter(Boolean).join(' · '):shNm(x);
const shSortK=x=>[-(parseInt(x.yr)||0),SH_TM.indexOf(x.term||'1'),x.lvl==null?99:+x.lvl,x.at||0];
const shCmp=(a,b)=>{const p=shSortK(a),q=shSortK(b);for(let i=0;i<p.length;i++)if(p[i]!==q[i])return p[i]-q[i];return 0};
// level / term / year / label pickers, shared by "New sheet", "Edit name" and "Upload a sheet"
function shNameForm(x){x=x||{};const lv=x.lvl!=null&&x.lvl!==''?+x.lvl:(m=>m?+m[1]:1)(/(\d+)/.exec(x.name||'')),tm=x.term||'1',yr=x.yr||shAcYr();
  return `<div class="shnf"><label for="shLv">${t('shLvl')}</label><div class="seg shseg" id="shLv">${SH_LV.map(v=>`<button type="button" data-v="${v}" class="${v===lv?'on':''}">${v}</button>`).join('')}</div>
  <label for="shTm">${t('shTermL')}</label><div class="seg shseg" id="shTm">${SH_TM.map(v=>`<button type="button" data-v="${v}" class="${v===tm?'on':''}">${shTmL(v)}</button>`).join('')}</div>
  <label for="shYr">${t('shYr')}</label><select class="f" id="shYr" dir="ltr">${shYrs(yr).map(v=>`<option${v===yr?' selected':''}>${v}</option>`).join('')}</select>
  <label for="shNt">${t('shNote')}</label><input class="f" id="shNt" dir="auto" maxlength="40" placeholder="${t('shNotePh')}" value="${esc(x.lvl!=null?(x.note||''):'')}">
  <div class="shnp"><small>${t('shNameIs')}</small><b dir="auto" id="shNp"></b></div></div>`}
function shNameRead(){const on=id=>{const b=document.querySelector('#'+id+' button.on');return b?b.dataset.v:null};
  const f={lvl:+on('shLv'),term:on('shTm')||'1',yr:$('#shYr').value,note:$('#shNt').value.replace(/\s+/g,' ').trim().slice(0,40)};f.name=shNmF(f,'en');return f}
function shNameWire(){const box=$('#sheet .shnf');if(!box)return;const upd=()=>{$('#shNp').textContent=shNmF(shNameRead())};
  box.onclick=e=>{const b=e.target.closest('.shseg button');if(!b)return;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));upd()};
  box.oninput=upd;box.onchange=upd;upd()}
async function shCreate(f,who){const fx=await fbUser(),id=uid();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_sheets',id),{...f,who:who||[],by:accMe().e,at:Date.now()});return id}
async function shPatch(x,ch){const fx=await fbUser();await fx.fs.updateDoc(fx.fs.doc(fx.db,'rasd_sheets',x.id),ch);Object.assign(x,ch);if(shCur&&shCur.id===x.id)Object.assign(shCur,ch)}
function shNewSheet(){if(!isAdm())return;sheet(`<h2>${ic('plus')} ${t('shNew')}</h2><div class="sb">${shNameForm({})}${shWhoBox([])}<div class="acts"><button class="btn pri" id="shOk">${t('create')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');shNameWire();peopleRefresh('shWho',[],true);
  let busy=false;$('#shOk').onclick=async()=>{if(busy)return;busy=true;try{const id=await shCreate(shNameRead(),peopleOf('shWho'));closeSheet();shList=null;await shLoad();shOpen(id)}catch(err){busy=false;toast(fsErr(err),'bad')}}}
function shEditName(x){sheet(`<h2>${ic('edit')} ${t('shEdit')}</h2><div class="sb">${shNameForm(x)}<div class="acts"><button class="btn pri" id="shOk">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');shNameWire();
  $('#shOk').onclick=async()=>{try{await shPatch(x,shNameRead());closeSheet();toast(t('shSaved2'),'ok');render()}catch(err){toast(fsErr(err),'bad')}}}
async function shArchive(x,on){try{await shPatch(x,on?{arch:true,archAt:Date.now()}:{arch:false});toast(on?t('shArcDone',{n:shNm(x)}):t('shUnarcDone'),'ok');if(on&&view==='shsheet'){view='shared';if(shUnsub){shUnsub();shUnsub=null}}render()}catch(err){toast(fsErr(err),'bad')}}
function shOptsSheet(id){const x=(shList||[]).find(y=>y.id===id)||(shCur&&shCur.id===id?shCur:null);if(!x||!isAdm())return;
  sheet(`<h2 dir="auto">${ic('file')} ${esc(shNm(x))}</h2><div class="sb shops"><button class="rowi" data-sho2="edit"><span class="aic ua" style="background:linear-gradient(#6aa8ff,#2459e8)">${ic('edit')}</span><div class="g"><h3>${t('shEdit')}</h3></div></button>
  <button class="rowi" data-sho2="who"><span class="aic ua" style="background:linear-gradient(#a98bff,#6a3df0)">${ic('users')}</span><div class="g"><h3>${t('shWhoL')}</h3><div class="meta" dir="auto">${esc(shWhoTxt(x))}</div></div></button>
  <button class="rowi" data-sho2="copy"><span class="aic ua" style="background:linear-gradient(#3fd6c3,#0f9488)">${ic('copy')}</span><div class="g"><h3>${t('shCopy')}</h3></div></button>
  <button class="rowi" data-sho2="arc"><span class="aic ua" style="background:linear-gradient(#94a3b8,#475569)">${ic('box')}</span><div class="g"><h3>${x.arch?t('shUnarc'):t('shArc')}</h3></div></button>
  <button class="rowi" data-sho2="del"><span class="aic ua" style="background:linear-gradient(#ff7a85,#e63946)">${ic('trash')}</span><div class="g"><h3>${t('del')}</h3></div></button>
  <div class="acts"><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  $('#sheet').onclick=e=>{const b=e.target.closest('[data-sho2]');if(!b)return;const k=b.dataset.sho2;
    if(k==='edit')return shEditName(x);if(k==='who')return shShare(x);if(k==='copy')return shCopySheet(x);if(k==='arc'){closeSheet();return shArchive(x,!x.arch)}
    if(k==='del')return shDelete(x)}}
function shDelete(x){confirmBox(t('shDelQ',{n:esc(shNm(x))}),t('del'),async()=>{try{const fx=await fbUser();const q=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_sheets',x.id,'rows'));for(const r of q.docs)await fx.fs.deleteDoc(r.ref);await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_sheets',x.id));shList=(shList||[]).filter(y=>y.id!==x.id);if(view==='shsheet'){view='shared';if(shUnsub){shUnsub();shUnsub=null}}toast(t('deleted'),'ok');render()}catch(err){toast(fsErr(err),'bad')}})}
const shWhoTxt=x=>(x.who||[]).length?t('shSeen',{p:x.who.map(e=>personName(e)||e).join(L()==='en'?', ':'، ')}):t('shSeenMe');
function shShare(x){if(!isAdm())return;sheet(`<h2 dir="auto">${ic('users')} ${esc(shNm(x))}</h2><div class="sb">${shWhoBox(x.who)}<div class="acts"><button class="btn pri" id="shOk">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');peopleRefresh('shWho',x.who,true);
  $('#shOk').onclick=async()=>{try{await shPatch(x,{who:peopleOf('shWho')});closeSheet();toast(t('shSaved2'),'ok');render()}catch(err){toast(fsErr(err),'bad')}}}
const shBadge=x=>x.lvl!=null&&x.lvl!==''?`<span class="aic ua shlv">L${esc(String(x.lvl))}</span>`:`<span class="aic ua" style="background:linear-gradient(#3fd6c3,#0f9488)">${ic('file')}</span>`;
/* 1.5.7: under each sheet in the list, how many students were scanned in its latest column. Saved when the sheet is
   open, and refreshed on the list with Firestore count queries (one read per 1000 rows, the rows are not downloaded) */
const shSumAll=()=>LS.get('rasd_shsum')||{};
function shSumSet(id,o){const a=shSumAll();a[id]={...o,at:Date.now()};LS.set('rasd_shsum',a)}
function shProgH(id){const m=shSumAll()[id];if(!m||!m.n||!colOk(m.c))return '';const p=Math.round(m.d*100/m.n),lo=p<50;
  return `<div class="meta shpg">${t('shProg',{d:fmt(m.d),n:fmt(m.n),c:m.c})} · <b class="${lo?'lo':''}">${fmt(p)}٪</b></div><div class="shpb"><i class="${lo?'lo':''}" style="width:${Math.min(100,p)}%"></i></div>`}
function shSumRows(){if(!shCur||!shRows)return;const used=shCols().filter(k=>shRows.some(r=>r.v&&r.v[k]));if(!used.length)return;const c=used.sort((a,b)=>colOrd(a)-colOrd(b)).pop();shSumSet(shCur.id,{c,d:shRows.filter(r=>r.v&&r.v[c]).length,n:shRows.length})}
let shSumBusy=false;
async function shSumFetch(){if(shSumBusy||!shList)return;shSumBusy=true;try{const fx=await fbUser(),F_=fx.fs;if(!F_.getCountFromServer)return;let ch=false;
  for(const x of shList.filter(z=>!z.arch)){const old=shSumAll()[x.id];let c=old&&colOk(old.c)?old.c:shColName();const col=F_.collection(fx.db,'rasd_sheets',x.id,'rows');
    const cnt=async k=>(await F_.getCountFromServer(F_.query(col,F_.where(`v.${k}.t`,'>',0)))).data().count;
    const n=(await F_.getCountFromServer(col)).data().count;if(!n)continue;let d=await cnt(c);
    for(let i=0;i<3;i++){const m=/^(CW|HW)(\d+)$/.exec(c),nx=m&&m[1]+(+m[2]+1);if(!nx||!colOk(nx))break;const dn=await cnt(nx);if(!dn)break;c=nx;d=dn}
    if(!old||old.c!==c||old.d!==d||old.n!==n){shSumSet(x.id,{c,d,n});ch=true}}
  if(ch&&view==='shared')render()}catch(e){console.error(e)}finally{shSumBusy=false}}
function shRowH(x){const sub=x.by||'';
  return `<div class="rowi${x.arch?' sharc':''}"><button class="g" data-sho="${esc(x.id)}" style="display:flex;gap:12px;align-items:center">${shBadge(x)}<div class="g"><h3 dir="auto">${esc(x.arch?shNm(x):shNmS(x))}</h3><div class="meta" dir="auto">${x.arch?`<em class="shab">${t('shArcB')}</em> `:''}${esc(isAdm()?shWhoTxt(x):sub)}</div>${x.arch?'':shProgH(x.id)}</div></button>${isAdm()?(x.arch?`<button class="btn shrest" data-shun="${esc(x.id)}">${t('shUnarc')}</button>`:`<button class="ib" data-shop="${esc(x.id)}" aria-label="${t('shOpts')}">${ic('dots')}</button>`):''}</div>`}
/* 1.5.3: totals, repeated absence, who scanned how many, locked columns, a copy for the next term,
   a PDF of who is missing, the spread of grades and a statistics page in the Excel file */
Object.assign(T.ar,{shTot:'المجموع',shCnt:'سلّم',shAbsT:'غياب متكرر',shAbsB:'{n} طالب فاتهم تكليفين ورا بعض أو أكتر',shAbsSub:'الطلبة اللي مالهمش درجة في تكليفين متتاليين أو أكتر (من التكليفات اللي فيها رصد)',shAbsMiss:'فاته {c}',shAbsNone:'مفيش حد فاته تكليفين ورا بعض 👏',shWho:'مين رصد كام في {c}',shLockB:'اقفل {c}',shUnlockB:'افتح {c}',shLocked:'{c} مقفول، محدش يقدر يرصد فيه',shLockOk:'اتقفل {c} 🔒',shUnlockOk:'اتفتح {c}',shCopy:'نسخة لترم جديد',shCopySub:'شيت جديد بنفس الأكواد والأسماء، من غير درجات',shCopyOk:'اتعمل الشيت الجديد ✓ {n} كود',shMissPdf:'PDF للناقصين',shMissPdfT:'الناقصين في {c}',shDist:'توزيع الدرجات في {c}',shStSheet:'إحصائيات',shStCol:'التكليف',shStAvg:'المتوسط',shStHi:'الأعلى',shStLo:'الأقل',shStPct:'النسبة'});
Object.assign(T.en,{shTot:'Total',shCnt:'Done',shAbsT:'Repeated absence',shAbsB:'{n} students missed two assignments in a row or more',shAbsSub:'Students with no grade in two or more assignments in a row (counting assignments that have grades)',shAbsMiss:'Missed {c}',shAbsNone:'Nobody missed two in a row 👏',shWho:'Who scanned how many in {c}',shLockB:'Lock {c}',shUnlockB:'Unlock {c}',shLocked:'{c} is locked; nobody can scan into it',shLockOk:'{c} locked 🔒',shUnlockOk:'{c} unlocked',shCopy:'Copy for a new term',shCopySub:'A new sheet with the same codes and names, without grades',shCopyOk:'New sheet made ✓ {n} codes',shMissPdf:'PDF of who is missing',shMissPdfT:'Missing in {c}',shDist:'Spread of grades in {c}',shStSheet:'Statistics',shStCol:'Assignment',shStAvg:'Average',shStHi:'Highest',shStLo:'Lowest',shStPct:'Percent'});
const shLocked=k=>!!(shCur&&(shCur.lock||[]).includes(k));
const shUsed=()=>shCols().filter(k=>(shRows||[]).some(r=>r.v&&r.v[k]));
const shSum=r=>{let s=0,n=0;for(const k in (r.v||{}))if(colOk(k)){const q=+r.v[k].q;if(!isNaN(q)){s+=q;n++}}return {s,n}};
// students with no grade in 2+ assignments in a row, in CW1 HW1 CW2 … order, over assignments that have grades
function shAbs(){const cols=shUsed(),out=[];if(cols.length<2)return out;
  for(const r of shRows||[]){let run=[],best=[];for(const k of cols){if(r.v&&r.v[k]){if(run.length>best.length)best=run;run=[]}else run=[...run,k]}if(run.length>best.length)best=run;if(best.length>=2)out.push({r,miss:best})}
  return out.sort((a,b)=>b.miss.length-a.miss.length||String(a.r.c).localeCompare(String(b.r.c),undefined,{numeric:true}))}
function shWhoH(cn){const m=new Map();for(const r of shRows||[]){const x=r.v&&r.v[cn];if(!x)continue;const k=taShown(x);m.set(k,(m.get(k)||0)+1)}
  if(!m.size)return '';const a=[...m].sort((x,y)=>y[1]-x[1]),mx=a[0][1];
  return `<div class="meta" style="margin-top:12px" dir="auto">${t('shWho',{c:`<span dir="ltr">${esc(cn)}</span>`})}</div><div class="shwho">${a.slice(0,8).map(([k,n])=>`<div><span dir="auto">${esc(k)}</span><i><u style="width:${Math.round(n*100/mx)}%"></u></i><b>${fmt(n)}</b></div>`).join('')}</div>`}
function shDistH(cn){const qs=(shRows||[]).map(r=>r.v&&r.v[cn]?+r.v[cn].q:NaN).filter(v=>!isNaN(v));if(qs.length<2)return '';
  const vals=[...new Set(qs.map(v=>Math.round(v)))].sort((a,b)=>a-b);let bins;
  if(vals.length<=12)bins=vals.map(v=>({l:fmt(v),n:qs.filter(q=>Math.round(q)===v).length}));
  else{const lo=Math.min(...qs),hi=Math.max(...qs),w=(hi-lo)/8||1;bins=[];for(let i=0;i<8;i++){const a=lo+i*w,b=i===7?hi+1e-9:a+w;bins.push({l:fmt(Math.round(a)),n:qs.filter(q=>q>=a&&q<b).length})}}
  const mx=Math.max(...bins.map(b=>b.n));
  return `<div class="meta" style="margin-top:12px" dir="auto">${t('shDist',{c:`<span dir="ltr">${esc(cn)}</span>`})}</div><div class="shdist" dir="ltr">${bins.map(b=>`<div><em>${b.n?fmt(b.n):''}</em><i style="height:${Math.max(3,Math.round(b.n*100/mx))}%"></i><small>${b.l}</small></div>`).join('')}</div>`}
function shAbsSheet(){const a=shAbs();
  sheet(`<h2>${ic('warn')} ${t('shAbsT')}</h2><div class="sb"><div class="meta">${t('shAbsSub')}</div>${a.length?a.map(x=>`<button class="rowi shabs" data-shr="${esc(x.r.id)}"><span class="aic ua" style="background:linear-gradient(#ffb27a,#e8590c)">${fmt(x.miss.length)}</span><div class="g"><h3 dir="auto">${esc(x.r.c)}${x.r.nm?' · '+esc(x.r.nm):''}</h3><div class="meta" dir="auto">${t('shAbsMiss',{c:`<span dir="ltr">${x.miss.map(esc).join(' · ')}</span>`})}</div></div></button>`).join(''):`<div class="empty">${t('shAbsNone')}</div>`}<div class="acts"><button class="btn" data-act="close">${t('ok')}</button></div></div>`)}
async function shLockT(k){if(!isAdm()||!shCur)return;const l=new Set(shCur.lock||[]),on=!l.has(k);on?l.add(k):l.delete(k);
  try{await shPatch(shCur,{lock:[...l].sort((a,b)=>colOrd(a)-colOrd(b))});toast(t(on?'shLockOk':'shUnlockOk',{c:k}),'ok');render()}catch(e){toast(fsErr(e),'bad')}}
function shCopySheet(x){const nx=x.term==='1'?{term:'2',yr:x.yr}:x.term==='2'?{term:'S',yr:x.yr}:{term:'1',yr:(y=>y?(y+1)+'/'+(y+2):shAcYr())(parseInt(x.yr))};
  const pre={lvl:x.lvl!=null&&x.lvl!==''?x.lvl:null,name:x.name,note:x.note||'',...nx};
  sheet(`<h2>${ic('copy')} ${t('shCopy')}</h2><div class="sb"><div class="meta">${t('shCopySub')}</div>${shNameForm(pre)}<div class="acts"><button class="btn pri" id="shOk">${t('create')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');shNameWire();
  let busy=false;$('#shOk').onclick=async()=>{if(busy)return;busy=true;try{const f=shNameRead(),fx=await fbUser();
    const src=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_sheets',x.id,'rows'));const id=await shCreate(f,x.who||[]);const ds=src.docs.map(d=>d.data()).filter(d=>d.c);
    for(let i=0;i<ds.length;i+=400){if(fx.fs.writeBatch){const b=fx.fs.writeBatch(fx.db);for(const d of ds.slice(i,i+400))b.set(fx.fs.doc(fx.db,'rasd_sheets',id,'rows',shId(d.c)),d.nm?{c:d.c,nm:d.nm,v:{}}:{c:d.c,v:{}});await b.commit()}
      else await Promise.all(ds.slice(i,i+400).map(d=>fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_sheets',id,'rows',shId(d.c)),d.nm?{c:d.c,nm:d.nm,v:{}}:{c:d.c,v:{}})))}
    closeSheet();shList=null;await shLoad();toast(t('shCopyOk',{n:fmt(ds.length)}),'ok');shOpen(id)}catch(e){busy=false;toast(fsErr(e),'bad')}}}
// a PDF list of the students who have no grade in the current assignment, to send to the group
async function shMissPdf(){const cn=shColName(),rows=(shRows||[]).filter(r=>!(r.v&&r.v[cn])).sort((a,b)=>String(a.c).localeCompare(String(b.c),undefined,{numeric:true}));if(!rows.length)return toast(t('shNoMiss',{c:cn}),'ok');
  toast(t('repGen'));try{await Promise.all([loadLib('lib/html2canvas.min.js'),loadLib('lib/jspdf.umd.min.js')])}catch(e){return toast(t('needNet'),'bad')}
  const hn=rows.some(r=>r.nm),el=document.createElement('div');el.dir=L()==='ar'?'rtl':'ltr';
  el.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;color:#13235b;padding:48px 56px;font-family:"IBM Plex Sans Arabic",Outfit,sans-serif;box-sizing:border-box';
  const td='padding:10px 14px;border-bottom:1px solid #e6e9f0';
  el.innerHTML=`<div style="display:flex;align-items:center;gap:16px;border-bottom:4px solid #e63946;padding-bottom:18px"><div style="width:64px;height:64px;flex:none">${(GLOGO||'').replace(/width="\d+" height="\d+"/,'width="64" height="64"')}</div><div style="flex:1"><div style="font:800 28px Outfit,'IBM Plex Sans Arabic',sans-serif">${esc(t('shMissPdfT',{c:cn}))}</div><div style="font-size:16px;color:#6b7486">${esc(shNm(shCur))} · ${esc(new Date().toLocaleDateString(loc()))}</div></div><div style="font:800 30px Outfit,sans-serif;background:#fdecee;color:#e63946;border-radius:14px;padding:10px 18px">${fmt(rows.length)}</div></div>
  <table style="width:100%;border-collapse:collapse;margin-top:22px;font-size:18px"><thead><tr style="background:#13235b;color:#fff"><th style="${td};width:56px">#</th><th style="${td};text-align:start">${t('shCode')}</th>${hn?`<th style="${td};text-align:start">${t('nmName')}</th>`:''}</tr></thead><tbody>
  ${rows.map((r,i)=>`<tr style="background:${i%2?'#f6f7fb':'#fff'}"><td style="${td};text-align:center;color:#6b7486">${i+1}</td><td style="${td};font-family:'IBM Plex Mono',monospace" dir="ltr">${esc(r.c)}</td>${hn?`<td style="${td}" dir="auto">${esc(r.nm||'')}</td>`:''}</tr>`).join('')}</tbody></table>
  <div style="margin-top:30px;color:#6b7486;font-size:13px;text-align:center" dir="ltr">Rasd · Powered by Mahmoud Nassar</div>`;
  document.body.appendChild(el);let blob;try{const cv=await html2canvas(el,{scale:2,backgroundColor:'#fff'});const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'pt',format:'a4'});const W=pdf.internal.pageSize.getWidth(),H=pdf.internal.pageSize.getHeight(),h=cv.height*W/cv.width;
    let y=0;const img=cv.toDataURL('image/jpeg',.92);while(y<h){pdf.addImage(img,'JPEG',0,-y,W,h);y+=H;if(y<h)pdf.addPage()}blob=pdf.output('blob')}catch(e){console.error(e);el.remove();return toast(t('saveNA'),'bad')}el.remove();
  const nm=(shNm(shCur)+' - '+cn+' - '+t('shMissF')+'.pdf').replace(/[\\/:*?"<>|]/g,'_');
  sheet(`<h2>${ic('file')} ${esc(t('shMissPdfT',{c:cn}))}</h2><div class="sb"><div class="sendg2"><button data-rp="share"><span style="background:linear-gradient(#a98bff,#6a3df0)">${ic('send')}</span>${t('repShare')}</button><button data-rp="save"><span style="background:linear-gradient(#3ddc84,#139a4b)">${ic('dl')}</span>${t('repSave')}</button></div><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-rp]')?.dataset.rp;if(!k)return;closeSheet();if(k==='save')return saveFile(blob,nm);return shareFile(blob,nm)}}
// statistics of the column being scanned, worked out from the rows already on the phone (no extra reads)
function shStats(cn){const rows=shRows||[],tot=rows.length,got=rows.filter(r=>r.v&&r.v[cn]),qs=got.map(r=>+r.v[cn].q).filter(v=>!isNaN(v));
  return {tot,done:got.length,miss:tot-got.length,pct:tot?Math.round(got.length*100/tot):0,avg:qs.length?qs.reduce((a,b)=>a+b,0)/qs.length:null,hi:qs.length?Math.max(...qs):null,lo:qs.length?Math.min(...qs):null}}
function shStatsH(cn,cols){if(!shRows)return '';const s=shStats(cn),f1=v=>v==null?'—':fmt(Math.round(v*10)/10);
  return `<div class="shcard shst"><div class="shsth"><div class="shring" style="--p:${s.pct}"><b>${fmt(s.pct)}%</b></div><div class="g"><div class="meta" dir="auto">${t('shSt',{c:`<span dir="ltr">${cn}</span>`})}</div><b class="shbig">${t('shOf',{a:fmt(s.done),b:fmt(s.tot)})}</b>${s.miss?`<div class="shmiss">${t('shMissN',{n:fmt(s.miss)})}</div>`:''}</div></div>
  <div class="shnums"><div><small>${t('shAvg')}</small><b>${f1(s.avg)}</b></div><div><small>${t('shHi')}</small><b>${f1(s.hi)}</b></div><div><small>${t('shLo')}</small><b>${f1(s.lo)}</b></div></div>
  ${cols.length>1?`<div class="meta" style="margin-top:12px">${t('shEach')}</div><div class="shbars">${cols.map(k=>{const n=(shRows||[]).filter(r=>r.v&&r.v[k]).length,p=s.tot?Math.round(n*100/s.tot):0;return `<button class="${k===cn?'on':''}" data-shcol="${esc(k)}"><small dir="ltr">${shLocked(k)?ic('lock'):''}${esc(k)}</small><i><u style="width:${p}%"></u></i><b>${fmt(n)}</b></button>`}).join('')}</div>`:''}
  ${shDistH(cn)}${shWhoH(cn)}
  <div class="shacts">${(a=>a.length?`<button class="btn" data-act="shAbs">${ic('warn')} ${t('shAbsT')} <b class="shabn">${fmt(a.length)}</b></button>`:'')(shAbs())}${s.miss?`<button class="btn" data-act="shMissPdf">${ic('file')} ${t('shMissPdf')}</button>`:''}${isAdm()&&!shCur.arch?`<button class="btn" data-shlock="${esc(cn)}">${ic(shLocked(cn)?'unlock':'lock')} ${t(shLocked(cn)?'shUnlockB':'shLockB',{c:cn})}</button>`:''}</div></div>`}
function shPickPage(after){const pairs=recPairs();if(!pairs.length){toast(t('shNoPair'),'bad');return profSheet(()=>shPickPage(after))}
  const last=LS.get('rasd_lastpair'),li=Math.max(0,pairs.findIndex(p=>p.h+'|'+p.s===last));
  sheet(`<h2>${ic('cal')} ${t('shPair')}</h2><div class="sb"><div class="meta" style="margin-top:6px">${t('shPickSub')}</div>
  <div class="slots">${pairs.map((p,i)=>`<button type="button" class="slot pk ${i===li?'on':''}" data-pk="${i}" dir="auto"><div class="g"><b>${esc(t('uplHall'))} ${esc(p.h)}${p.s?' · '+esc(t('shSec'))+' '+esc(p.s):''}</b><small>${p.f&&p.o?esc(tm(p.f))+' – '+esc(tm(p.o)):''}</small></div></button>`).join('')}</div>
  <div class="acts"><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  $('#sheet').onclick=ev=>{const b=ev.target.closest('button[data-pk]');if(!b)return;const p=pairs[+b.dataset.pk];if(!p)return;shPick=p;LS.set('rasd_lastpair',p.h+'|'+p.s);closeSheet();after()}}
function shEntry(code,fromScan){const cn=shColName(),ex=(shRows||[]).find(r=>r.c===code);
  if(ex&&ex.v&&ex.v[cn]){beep(true);try{RasdNative.vibrate(200)}catch(e){}if(fromScan)setLast(code,ex.v[cn].q,'dup');return shDupBox(code,cn,ex)}
  if(!shPick)return shPickPage(()=>shEntry(code,fromScan));
  const p=shPick;
  pause();sheet(`<h2>${ic('scan')} <span dir="ltr">${cn}</span></h2><div class="sb"><label>${t('code')}</label><input class="f mono" id="ec" value="${esc(code)}" readonly>
  <div class="meta" dir="auto" style="margin-top:8px">${esc(t('uplHall'))} ${esc(p.h)}${p.s?' · '+esc(t('shSec'))+' '+esc(p.s):''}${p.f&&p.o?' · '+esc(tm(p.f))+' – '+esc(tm(p.o)):''}</div>
  <label for="e_qty">${t('qty')}<button type="button" class="qdef" id="qDef">${t('qDef')}</button></label><input class="f" id="e_qty" inputmode="decimal" value="${esc(D.set.defQty??'')}">${qChips(null)}
  <div class="acts"><button class="btn pri" id="eSave">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  const go=async()=>{const v=$('#e_qty').value,n=num(v);if(v.trim()===''||n==null||isNaN(n))return toast(t('enterQty'),'bad');LS.set('rasd_lastpair',p.h+'|'+p.s);closeSheet();await shWrite(code,n,fromScan,p)};
  $('#eSave').onclick=go;wireQ(go);setTimeout(()=>{const x=$('#e_qty');x&&x.focus()},80)}
async function shWrite(code,q,fromScan,pair){const cn=shColName(),me=accMe(),pr=pair||{h:'',s:''};try{const fx=await fbUser(),ref=fx.fs.doc(fx.db,'rasd_sheets',shCur.id,'rows',shId(code)),val={q,by:me.e,t:Date.now(),ta:engName(profGet().ta),hall:pr.h,sec:pr.s};
    const chk=d=>{if(d.exists()&&d.data().v&&d.data().v[cn]){const x=d.data().v[cn];const e=new Error('dup');e.msg=t('shDup',{c:cn,q:fmt(x.q),b:recTxt(x)});e.dupEx={v:{[cn]:x}};throw e}};
    if(fx.fs.runTransaction)await fx.fs.runTransaction(fx.db,async tr=>{chk(await tr.get(ref));tr.set(ref,{c:code,v:{[cn]:val},lk:cn},{merge:true})});
    else{chk(await fx.fs.getDoc(ref));await fx.fs.setDoc(ref,{c:code,v:{[cn]:val},lk:cn},{merge:true})}
    beep(false);if(fromScan)setLast(code,q);toast(t('shSaved',{c:cn}),'ok')}
  catch(e){console.error(e);beep(e.dupEx?true:'err');if(e.dupEx)shDupBox(code,cn,e.dupEx);else toast(fsErr(e),'bad')}resumeSoon()}
/* duplicate grade dialog, edit and delete of one's own grade */
const canMod=x=>!!x&&(isAdm()||x.by===(accMe()||{}).e);
function badToast(m){let w=$('#toastBad');if(!w){w=document.createElement('div');w.id='toastBad';document.body.appendChild(w)}const b=document.createElement('div');b.className='tbox';b.setAttribute('role','alert');const s=document.createElement('span');s.textContent=m;const x=document.createElement('button');x.type='button';x.className='tclose';x.setAttribute('aria-label',t('tClose'));x.textContent='×';x.onclick=()=>b.remove();b.append(s,x);w.appendChild(b)}
function shDupBox(code,cn,ex){const x=ex.v[cn],ok=canMod(x);pause();
  sheet(`<h2>${ic('scan')} <span dir="ltr">${esc(code)}</span></h2><div class="sb"><p class="dupT" dir="auto">${esc(t('dupQ',{c:cn}))}</p><div class="meta" dir="auto" style="margin-top:6px">${esc(recTxt(x))} · ${esc(t('qty'))}: <b>${esc(fmt(x.q))}</b></div>
  ${ok?'':`<div class="meta" dir="auto" style="margin-top:8px">${esc(t('dupNotMine'))}</div>`}
  <div class="acts dupacts" style="margin-top:16px"><button class="btn pri" id="dupEdit" ${ok?'':'disabled'}>${esc(t('dupEdit'))}</button><button class="btn bad" id="dupDel" ${ok?'':'disabled'}>${esc(t('dupDel'))}</button><button class="btn" data-act="close">${esc(t('dupKeep'))}</button></div></div>`);
  $('#dupEdit').onclick=()=>shEditSheet(code,cn,ex);
  $('#dupDel').onclick=()=>shDelAsk(code,cn,ex)}
function shEditSheet(code,cn,ex){const x=ex.v[cn],opts=[];for(let i=1;i<=40;i++)opts.push('CW'+i,'HW'+i);
  pause();sheet(`<h2>${ic('scan')} <span dir="ltr">${esc(code)}</span></h2><div class="sb"><div class="meta" dir="auto">${esc(recTxt(x))}</div>
  <label for="e_col">${esc(t('edWork'))}</label><select class="f" id="e_col" dir="ltr">${opts.map(o=>`<option value="${o}" ${o===cn?'selected':''}>${o}</option>`).join('')}</select>
  <label for="e_qty">${esc(t('qty'))}</label><input class="f" id="e_qty" inputmode="decimal" value="${esc(String(x.q))}">${qChips(x.q)}
  <div class="acts"><button class="btn pri" id="eSave">${esc(t('edSave'))}</button><button class="btn" data-act="close">${esc(t('cancel'))}</button></div></div>`);
  $('#veil').classList.add('top');
  const go=async()=>{const v=$('#e_qty').value,n=num(v),nc=$('#e_col').value;if(v.trim()===''||n==null||isNaN(n))return toast(t('enterQty'),'bad');closeSheet();await shEditSave(code,cn,nc,n,x)};
  $('#eSave').onclick=go;wireQ(go);setTimeout(()=>{const q=$('#e_qty');q&&q.focus()},80)}
async function shEditSave(code,cn,nc,q,x){
  try{const fx=await fbUser(),ref=fx.fs.doc(fx.db,'rasd_sheets',shCur.id,'rows',shId(code));
    const val={q,by:x.by,t:Date.now(),ta:x.ta||'',hall:x.hall||'',sec:x.sec||''};
    const gone=()=>{const e=new Error('gone');e.msg=t('edGone');throw e};
    if(nc===cn){await fx.fs.runTransaction(fx.db,async tr=>{const d=await tr.get(ref);if(!(d.exists()&&d.data().v&&d.data().v[cn]))gone();tr.set(ref,{c:code,v:{[cn]:val},lk:cn},{merge:true})})}
    else{await fx.fs.runTransaction(fx.db,async tr=>{const d=await tr.get(ref);if(!(d.exists()&&d.data().v&&d.data().v[cn]))gone();const tg=d.data().v[nc];
        if(tg){const e=new Error('dup');e.msg=t('shDup',{c:nc,q:fmt(tg.q),b:recTxt(tg)});throw e}
        tr.set(ref,{c:code,v:{[nc]:val},lk:nc},{merge:true})});
      await fx.fs.updateDoc(ref,{[`v.${cn}`]:fx.fs.deleteField(),lk:cn})}
    beep(false);toast(t('edSaved'),'ok')}
  catch(e){console.error(e);beep('err');toast(fsErr(e),'bad')}resumeSoon()}
function shDelAsk(code,cn,ex){const x=ex.v[cn];return confirmBox(esc(t('delQ',{c:cn,q:fmt(x.q)})),t('dupDel'),async()=>{
  try{const fx=await fbUser(),ref=fx.fs.doc(fx.db,'rasd_sheets',shCur.id,'rows',shId(code));const d=await fx.fs.getDoc(ref);const keys=d.exists()&&d.data().v?Object.keys(d.data().v):[];
    if(!keys.includes(cn)){toast(t('edGone'),'bad');return}
    if(keys.length<=1)await fx.fs.deleteDoc(ref);else await fx.fs.updateDoc(ref,{[`v.${cn}`]:fx.fs.deleteField(),lk:cn});
    toast(t('delOk'),'ok')}
  catch(e){console.error(e);toast(fsErr(e),'bad')}})}
Object.assign(T.ar,{tClose:'اقفل',dupQ:'الكود ده اترصد قبل كده في {c}. تعمل إيه؟',dupEdit:'تعديل',dupDel:'حذف',dupKeep:'سيبها زي ما هي',dupNotMine:'الدرجة دي لحد تاني، تقدر تشوفها بس',edWork:'نوع الشغل',edSave:'احفظ التعديل',edSaved:'اتعدّلت ✓',edGone:'الدرجة دي مبقتش موجودة',delQ:'تمسح الدرجة {q} في {c}؟',delOk:'اتمسحت ✓'});
Object.assign(T.en,{tClose:'Close',dupQ:'This code was already recorded in {c}. What do you want to do?',dupEdit:'Edit',dupDel:'Delete',dupKeep:'Leave as is',dupNotMine:'This grade belongs to someone else, you can only view it',edWork:'Work type',edSave:'Save changes',edSaved:'Changed ✓',edGone:'This grade is no longer there',delQ:'Delete grade {q} in {c}?',delOk:'Deleted ✓'});
async function shXl(){try{await needX()}catch(e){return toast(t('needNet'),'bad')}const cols=shCols(),used=shUsed(),rows=(shRows||[]).slice().sort((a,b)=>String(a.c).localeCompare(String(b.c),undefined,{numeric:true})),hn=rows.some(r=>r.nm);
  const ws=XLSX.utils.aoa_to_sheet([[t('shCode'),...(hn?[t('nmName')]:[]),...cols,t('shTot'),t('shCnt')],...rows.map(r=>{const x=shSum(r);return [r.c,...(hn?[r.nm||'']:[]),...cols.map(k=>r.v&&r.v[k]?r.v[k].q:''),x.n?x.s:'',x.n]})]);ws['!cols']=[{wch:22},...(hn?[{wch:24}]:[]),...cols.map(()=>({wch:9})),{wch:10},{wch:8}];
  const wb=XLSX.utils.book_new();if(L()==='ar')wb.Workbook={Views:[{RTL:true}]};XLSX.utils.book_append_sheet(wb,ws,String(shNm(shCur)).replace(/[\\\/?*\[\]:]/g,' ').slice(0,31)||'Sheet');
  // second page: one line per assignment
  const r1=v=>v==null?'':Math.round(v*100)/100;const st=[[t('shStCol'),t('shDoneF'),t('shMissF'),t('shStPct'),t('shStAvg'),t('shStHi'),t('shStLo')],...used.map(k=>{const s=shStats(k);return [k,s.done,s.miss,s.pct/100,r1(s.avg),r1(s.hi),r1(s.lo)]})];
  const ws2=XLSX.utils.aoa_to_sheet(st);for(let i=1;i<st.length;i++){const c=ws2[XLSX.utils.encode_cell({r:i,c:3})];if(c)c.z='0%'}ws2['!cols']=[{wch:12},{wch:10},{wch:10},{wch:9},{wch:10},{wch:9},{wch:9}];XLSX.utils.book_append_sheet(wb,ws2,t('shStSheet'));
  saveFile(new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),(shNm(shCur)+' - '+isoD(Date.now())).replace(/[\\/:*?"<>|]/g,'_')+'.xlsx')}
/* upload an existing sheet (Excel or CSV) into a shared sheet: column 1 = code, column 2 = name,
   then the work columns in pairs (Class work N | Home work N). Headers decide which column is which;
   a column without a readable header keeps its place in the file. A grade already in the sheet is never lowered. */
Object.assign(T.ar,{shUpBtn:'ارفع شيت',shUpT:'رفع شيت',shUpTo:'ارفعه على',shUpNew:'شيت جديد',shUpInfo:'{n} كود · {c} عمود شغل',shUpNone:'مفيش أكواد في الملف ده',shUpDone:'اترفع ✓ · {n} كود · {g} درجة جديدة · {k} درجة كانت موجودة ما اتغيرتش',shUpFail:'{f} كود ما اتحفظش — اتأكد من النت أو الصلاحية',shUpSkip:'عمود زيادة ما اتاخدش (الحد 40 شغل)'});
Object.assign(T.en,{shUpBtn:'Upload a sheet',shUpT:'Upload a sheet',shUpTo:'Upload into',shUpNew:'New sheet',shUpInfo:'{n} codes · {c} work columns',shUpNone:'No codes found in this file',shUpDone:'Uploaded ✓ · {n} codes · {g} new grades · {k} grades were already in the sheet and kept',shUpFail:'{f} codes couldn’t be saved — check the internet or your access',shUpSkip:'Extra columns were skipped (the limit is 40 work pairs)'});
const shUpKw=/class|home|cw|hw|work|code|barcode|name|كلاس|فصل|بيت|منزل|كود|باركود|اسم|رقم/i;
const shUpArDigits=s=>String(s??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
function shUpParse(rows){
  rows=(rows||[]).filter(r=>r.some(c=>String(c).trim()!==''));if(!rows.length)return null;
  const hdr=shUpKw.test(rows[0].map(c=>String(c)).join(' '));
  const head=(hdr?rows[0]:[]).map(c=>shUpArDigits(c).toLowerCase());
  const body=hdr?rows.slice(1):rows;
  const W=Math.max(2,...rows.map(r=>r.length));
  const kind=h=>/class|كلاس|فصل|cw/.test(h)?'CW':/home|hw|بيت|منزل/.test(h)?'HW':null;
  const map=new Array(W).fill(null),known=new Array(W).fill(false),taken=new Set();
  for(let i=2;i<W;i++){const h=head[i]||'',ty=kind(h),n=/(\d+)\s*$/.exec(h);
    if(ty&&n){known[i]=true;const k=ty+(+n[1]);if(colOk(k)&&!taken.has(k)){map[i]=k;taken.add(k)}}}
  for(let i=2;i<W;i++){if(map[i]||known[i])continue;const rel=i-2,k=(rel%2?'HW':'CW')+(Math.floor(rel/2)+1);if(colOk(k)&&!taken.has(k)){map[i]=k;taken.add(k)}}
  const items=new Map();
  for(const r of body){const code=String(r[0]??'').trim();if(!code)continue;
    let it=items.get(code);if(!it){it={c:code,nm:'',v:{}};items.set(code,it)}
    const nm=String(r[1]??'').trim();if(!it.nm&&nm)it.nm=nm.slice(0,200);
    for(let i=2;i<W;i++){const k=map[i];if(!k)continue;const q=num(r[i]);if(q==null||isNaN(q))continue;if(it.v[k]==null||q>it.v[k])it.v[k]=q}}
  const cols=[...taken].sort((a,b)=>colOrd(a)-colOrd(b));
  let skip=0;for(let i=2;i<W;i++)if(!map[i]&&(String(head[i]||'').trim()!==''||body.some(r=>String(r[i]??'').trim()!=='')))skip++;
  return {items:[...items.values()],cols,skip};
}
// writes the parsed codes into a shared sheet: new codes are added, a new name is set once, a grade already in the sheet is kept
// (the admin may raise a grade to a higher one; a TA can only add an empty cell, as the rules allow)
async function shUpRun(sid,items){
  const fx=await fbUser(),me=accMe(),ta=engName(profGet().ta),own=isAdm(),now=Date.now(),lockS=new Set(own?[]:((shList||[]).find(x=>x.id===sid)||{}).lock||[]);
  const snap=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_sheets',sid,'rows'));
  const ex=new Map();for(const d of snap.docs)ex.set(d.id,d.data());
  const st={rows:0,grades:0,kept:0,fail:0};
  const one=async it=>{
    const id=shId(it.c),ref=fx.fs.doc(fx.db,'rasd_sheets',sid,'rows',id),o=ex.get(id)||null,ch={};
    for(const k of Object.keys(it.v)){const cur=o&&o.v&&o.v[k];if(lockS.has(k)){st.kept++;continue}
      if(!cur||(own&&it.v[k]>cur.q)){ch[k]=it.v[k];continue}
      st.kept++}
    const ks=Object.keys(ch),nmNew=it.nm&&!(o&&o.nm)?it.nm:'';
    if(!ks.length&&!(own&&nmNew))return;
    const cell=k=>({q:ch[k],by:me.e,t:now,ta,hall:'',sec:''});
    if(own){const d={c:it.c};if(ks.length){d.v={};for(const k of ks)d.v[k]=cell(k);d.lk=ks[0]}if(nmNew)d.nm=nmNew;await fx.fs.setDoc(ref,d,{merge:true})}
    else{for(let j=0;j<ks.length;j++){const d={c:it.c,v:{[ks[j]]:cell(ks[j])},lk:ks[j]};if(j===0&&nmNew)d.nm=nmNew;await fx.fs.setDoc(ref,d,{merge:true})}}
    st.rows++;st.grades+=ks.length};
  for(let i=0;i<items.length;i+=12)await Promise.all(items.slice(i,i+12).map(it=>one(it).catch(e=>{console.error(e);st.fail++})));
  return st;
}
function shUpPick(name,p){
  const opts=(isAdm()?`<option value="__new">${esc(t('shUpNew'))}</option>`:'')+(shList||[]).filter(x=>!x.arch).sort(shCmp).map(x=>`<option value="${esc(x.id)}">${esc(shNm(x))}</option>`).join('');
  if(!opts)return toast(t('shNone'),'bad');
  sheet(`<h2>${ic('file')} ${t('shUpT')}</h2><div class="sb"><div class="meta" style="margin-top:6px">${esc(t('shUpInfo',{n:fmt(p.items.length),c:fmt(p.cols.length)}))}</div>
  <label for="shUpTo">${t('shUpTo')}</label><select class="f" id="shUpTo">${opts}</select>
  <div id="shUpName">${shNameForm({name})}${shWhoBox([])}</div>
  <div class="acts"><button class="btn pri" id="shUpGo">${t('upGo')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  $('#veil').classList.add('top');
  const sel=$('#shUpTo'),nm=$('#shUpName');const sync=()=>{nm.style.display=sel.value==='__new'?'':'none'};sync();sel.onchange=sync;shNameWire();peopleRefresh('shWho',[],true);
  let busy=false;
  $('#shUpGo').onclick=async()=>{if(busy)return;busy=true;
    try{let sid=sel.value;
      if(sid==='__new')sid=await shCreate(shNameRead(),peopleOf('shWho'));
      toast(t('upIng'));
      const st=await shUpRun(sid,p.items);
      closeSheet();shList=null;await shLoad();await shOpen(sid);
      if(st.fail)toast(t('shUpFail',{f:fmt(st.fail)}),'bad');
      else toast(t('shUpDone',{n:fmt(st.rows),g:fmt(st.grades),k:fmt(st.kept)}),'ok');
      if(p.skip)setTimeout(()=>toast(t('shUpSkip'),'bad'),2000);
    }catch(e){busy=false;toast(fsErr(e),'bad')}};
}
async function shUpFile(f){
  if(!isAdm())return;
  if(!/\.(xlsx|xls|csv)$/i.test(f.name))return toast(t('impNone'),'bad');
  toast(t('reading'));
  let rows;try{rows=await xlRead(await f.arrayBuffer())}catch(e){return toast(t('impBad'),'bad')}
  const p=shUpParse(rows);if(!p||!p.items.length)return toast(t('shUpNone'),'bad');
  try{if(!shList)await shLoad()}catch(e){}
  shUpPick(f.name.replace(/\.[^.]+$/,''),p);
}
function shCellOpen(id){const [rid,k]=String(id).split('|');const r=(shRows||[]).find(x=>x.id===rid);if(!r||!r.v||!r.v[k])return;const x=r.v[k];
  sheet(`<h2 dir="ltr" class="mono" style="text-align:start">${esc(r.c)} · ${esc(k)}</h2><div class="sb"><dl class="kv"><dt>${t('shGrade')}</dt><dd><b>${esc(fmt(x.q))}</b></dd><dt>${t('shRec')}</dt><dd>${esc(taShown(x))}</dd><dt>${t('shWhen')}</dt><dd>${esc(recWhen(x)||'—')}</dd><dt>${t('uplHall')}</dt><dd>${esc(x.hall||'—')}</dd><dt>${t('shSec')}</dt><dd>${esc(x.sec||'—')}</dd></dl><div class="acts"><button class="btn" data-act="close">${t('ok')}</button></div></div>`)}
function shRowOpen(id){const r=(shRows||[]).find(x=>x.id===id);if(!r)return;const cols=shCols().filter(k=>r.v&&r.v[k]);
  sheet(`<h2 dir="ltr" class="mono" style="text-align:start">${esc(r.c)}</h2><div class="sb">${r.nm?`<div class="meta" dir="auto" style="margin-bottom:8px">${esc(r.nm)}</div>`:''}<dl class="kv">${cols.map(k=>`<dt dir="ltr">${esc(k)}</dt><dd><b>${esc(fmt(r.v[k].q))}</b> <small class="meta">${esc(recTxt(r.v[k]))}</small></dd>`).join('')}${(x=>x.n?`<dt>${t('shTot')}</dt><dd><b>${esc(fmt(x.s))}</b> <small class="meta">${t('shCnt')} ${fmt(x.n)}/${fmt(shUsed().length)}</small></dd>`:'')(shSum(r))}</dl>
  <button class="btn pri full" style="margin-top:14px" data-shrep="${esc(id)}">${ic('file')} ${t('repPdf')}</button><div class="acts"><button class="btn" data-act="close">${t('ok')}</button></div></div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sho],[data-shdel],[data-shk],[data-shn],[data-shc],[data-shr],[data-shrep],[data-shop],[data-shun],[data-shf],[data-shcol],[data-shlock]');if(!b)return;e.stopPropagation();const d=b.dataset;
  if(d.shlock)return shLockT(d.shlock);
  if(d.sho)return shOpen(d.sho);
  if(d.shop)return shOptsSheet(d.shop);
  if(d.shun){const x=(shList||[]).find(y=>y.id===d.shun)||shCur;return x&&shArchive(x,false)}
  if(d.shf){shF=d.shf;return render()}
  if(d.shcol){const m=/^(CW|HW)(\d+)$/.exec(d.shcol);if(m){shColGet().k=m[1];shCol.n=+m[2];LS.set('rasd_shcol',shCol)}return render()}
  if(d.shdel){const x=shList.find(y=>y.id===d.shdel);return x&&shDelete(x)}
  if(d.shk){shColGet().k=d.shk;LS.set('rasd_shcol',shCol);return render()}
  if(d.shn){const c=shColGet();c.n=Math.max(1,Math.min(30,c.n+(+d.shn)));LS.set('rasd_shcol',c);return render()}
  if(d.shc)return shCellOpen(d.shc);
  if(d.shr)return shRowOpen(d.shr);
  if(d.shrep){const r=shRows.find(x=>x.id===d.shrep);closeSheet();return codeReport(r.c,shCols().filter(k=>r.v&&r.v[k]).map(k=>[k,r.v[k].q]))}},true);
