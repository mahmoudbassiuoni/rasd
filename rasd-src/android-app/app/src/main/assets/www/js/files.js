// Rasd: Home, files and categories, browsing, the file screen, file names, new/rename/import, shared-category rules
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
function archives(){const as=D.arch||[];return bar(t('arT'))+`<main class="wrap"><div class="meta" style="padding:10px 16px">${t('arSub')}</div>${as.length?as.map(a=>{const n=D.files.filter(f=>f.arch===a.id).length;return `<div class="rowi"><button class="g" data-arop="${esc(a.id)}" style="display:flex;gap:12px;align-items:center"><span class="aic ua" style="background:linear-gradient(#94a3b8,#475569)">${ic('box')}</span><div class="g"><h3>${esc(a.name)}</h3><div class="meta">${t('arFiles',{n:fmt(n)})}${a.at?' · '+when(a.at):''}</div></div></button><button class="ib xb" data-ardel="${esc(a.id)}" aria-label="${t('arDel')}">${ic('trash')}</button></div>`}).join(''):`<div class="empty">${t('arNone')}</div>`}</main>`}
function arSheet(){const ids=[...sel];if(!ids.length)return;const as=D.arch||[];
  sheet(`<h2>${ic('box')} ${t('arPick')}</h2><div class="sb">${as.map(a=>`<button class="rowi" style="border-radius:12px;width:100%" data-arto="${esc(a.id)}"><span class="aic ua" style="background:linear-gradient(#94a3b8,#475569)">${ic('box')}</span><div class="g"><h3>${esc(a.name)}</h3></div></button>`).join('')}
  <label for="arN">${t('arNew')}</label><input class="f" id="arN" dir="auto" placeholder="${t('arPh')}"><div class="acts"><button class="btn pri" id="arOk">${t('confirm')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  const put=id=>{const a=D.arch.find(x=>x.id===id);for(const f of D.files)if(sel.has(f.id))f.arch=id;selMode=false;sel.clear();save();closeSheet();render();toast(t('arDone',{n:a.name}),'ok')};
  $('#sheet').onclick=e=>{const b=e.target.closest('[data-arto]');if(b)return put(b.dataset.arto);if(e.target.closest('#arOk')){const n=$('#arN').value.trim();if(!n)return toast(t('nameEmpty'),'bad');D.arch=D.arch||[];let a=D.arch.find(x=>x.name===n);if(!a){a={id:uid(),name:n,at:Date.now()};D.arch.push(a)}put(a.id)}}}
function home(){
  const lf=LF();
  return `<div class="banner"><div class="in wrap"><span class="qrw">${QR}<i class="qscl"></i></span><div class="wm"><b>${t('app')}</b><div class="ln"></div><span>${t('tag')}</span></div><button type="button" class="aihome" data-ai="open" aria-label="${t('aiT')}">${aiAv('')}<small>${t('aiAskS')}</small></button></div></div>
  <div class="wrap hm"><div class="tiles">${TILES.map(([k,lb,a])=>`<button class="tile" ${a.startsWith('go:')?`data-go="${a.slice(3)}"`:`data-act="${a}"`}>${ART[k]}<b>${t(lb)}</b></button>`).join('')}</div>
  ${shOn()?`<button class="shrow" data-go="shared"><span class="aic ua" style="background:linear-gradient(#3fd6c3,#0f9488)">${ic('users')}</span><span class="g"><b>${t('shT')}</b></span>${ic('chev')}</button>`:''}
  ${lf?`<div class="lastbar"><div class="g"><div class="meta">${t('lastFile')}</div><b class="fnm" dir="auto">${esc(lf.name)}</b><div class="meta">${fmt(lf.records.length)} ${t('codes')} · ${t('qtyTot')} ${fmt(total(lf))}</div></div><button class="btn pri" style="flex:none;padding:0 14px" data-act="contLast">${ic('scan')} ${t('contScan')}</button></div>`:`<div class="lastbar"><div class="g meta" style="padding:6px 0">${t('welcome')}</div></div>`}
  <div class="minirow"><button class="mini" data-go="help"><span class="c" style="background:linear-gradient(#6aa8ff,#2459e8)">?</span>${t('help')}</button><button class="mini" data-act="bk"><span class="c" style="background:linear-gradient(#a98bff,#6a3df0);position:relative">${ic('cloud')}<i id="bkDot" class="bkdot ${bkDotC()}"></i></span>${t('bk')}<small id="bkSub" class="bksub${bkOld()?' old':''}">${bkSubT()}</small></button><button class="mini" data-act="shareApp"><span class="c" style="background:linear-gradient(#ffc145,#ef8a00)">${ic('share')}</span>${t('shareApp')}</button><button class="mini" data-act="lang"><span class="c" style="background:linear-gradient(#3fd6c3,#0f9488)">${L()==='en'?'ع':'EN'}</span>${t('langBtn')}</button></div><div class="pwr" dir="ltr">Rasd · Powered by <b>Mahmoud Nassar</b></div></div>`;
}
const xlIcon=`<svg class="xl" viewBox="0 0 44 50"><path d="M4 2h26l10 10v34a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="url(#gPg)" stroke="var(--pgs)"/><path d="M30 2v8a2 2 0 0 0 2 2h8" fill="var(--pg2)" stroke="var(--pgs)"/><rect x="8" y="20" width="22" height="20" rx="3" fill="url(#gGreen)"/><path d="M14 25l10 10M24 25L14 35" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>`;
const noFiles=`<div class="empty">${ART.add.replace('<svg','<svg style="width:110px"')}<h3>${t('noFiles')}</h3><div>${t('noFilesSub')}</div></div>`;
/* "new file" stays at the bottom of the two file screens, with files or without; it takes the category being shown */
const newDock=()=>`<div class="dock shdock fdock"><div class="in"><button class="btn pri" data-act="newHere">${ic('plus')} ${t('addFile')}</button></div></div>`;
const fmeta=f=>`${catTag(f)}${fmt(f.records.length)} ${t('codes')} · ${t('qty')} ${fmt(total(f))} · ${when(f.updated)}`;
const rAct=f=>`<button class="ib ra" data-fup="${esc(f.id)}" aria-label="${t('upBtn')}"><span style="background:linear-gradient(${f.up?'#3ddc84,#139a4b':'#6aa8ff,#2459e8'})">${ic(f.up?'check':'upl')}</span></button><button class="ib ra" data-fsend="${esc(f.id)}" aria-label="${t('send')}"><span style="background:linear-gradient(#a98bff,#6a3df0)">${ic('send')}</span></button>`;
function selView(fs,title){[...sel].forEach(id=>{if(!fs.some(f=>f.id===id))sel.delete(id)});const all=fs.length&&sel.size===fs.length;
    return `<div class="bar"><div class="in wrap"><button class="ib" data-act="selOff" aria-label="${t('cancel')}">${ic('x')}</button><h1>${t('selected',{n:fmt(sel.size)})}</h1>${sel.size===1?`<button class="ib" data-ren="${esc([...sel][0])}" aria-label="${t('rename')}">${ic('edit')}</button>`:''}<button class="btn" style="min-height:42px;padding:0 12px;margin-inline-end:6px" data-act="selAll">${ckc(all)} ${t('selAll')}</button></div></div>
    <main class="wrap">${grouped(fs,f=>{const rt=L()==='ar',ck=ckc(sel.has(f.id));/* the tick sits on the right in both languages */return `<button class="rowi ${sel.has(f.id)?'picked':''}" data-pick="${esc(f.id)}">${rt?ck:''}${xlIcon}<div class="g"><h3 class="fnm" dir="auto">${esc(f.name)}</h3><div class="meta">${fmeta(f)}</div></div>${f.up?`<span class="upck">${ic('check')}</span>`:''}${rt?'':ck}</button>`})}</main>
    <div class="dock"><div class="in" style="flex-wrap:wrap"><button class="btn pri" style="flex:1 1 48%;font-size:16px" data-act="upSel" ${sel.size?'':'disabled'}>${ic('upl')} ${t('upSel',{n:fmt(sel.size)})}</button><button class="btn" style="flex:1 1 48%;font-size:16px;border-color:#6a3df0;color:#6a3df0" data-act="sendSel" ${sel.size?'':'disabled'}>${ic('send')} ${t('sendN',{n:fmt(sel.size)})}</button><div class="sela"><button class="btn" style="border-color:var(--acc);color:var(--acc)" data-act="mergeSel" ${sel.size>1?'':'disabled'}>${ic('merge')}<span>${t('mergeS')}</span></button><button class="btn" style="border-color:#17864a;color:#17864a" data-act="combSel" ${sel.size?'':'disabled'}>${ic('grid')}<span>${t('combS')}</span></button><button class="btn" data-act="moveSel" ${sel.size?'':'disabled'}>${ic('tag')}<span>${t('move')}</span></button><button class="btn" data-act="${archView?'arBack':'arTo'}" ${sel.size?'':'disabled'}>${ic('box')}<span>${archView?t('arExit'):t('arTo')}</span></button><button class="btn bad" data-act="delSel" ${sel.size?'':'disabled'}>${ic('x')}<span>${t('del')}</span></button></div></div></div>`}
function cont(){const all=byDate(),fs=inCat(all,curCat);if(selMode)return selView(fs);return bar(t('contFile'))+`<main class="wrap">${catBar(all)}${all.length||D.cats.length?(all.length?`<input class="search" id="fq" placeholder="${t('fsearch')}" inputmode="search" dir="auto">`+fSortBtn():'')+pager(all,f=>`<div class="rowi" data-lp="${esc(f.id)}" data-fn="${esc(f.name.toLowerCase())}"><button class="g" data-cont="${esc(f.id)}" style="display:flex;gap:12px;align-items:center">${xlIcon}<div class="g"><h3 class="fnm" dir="auto">${esc(f.name)}</h3><div class="meta">${fmeta(f)}</div></div></button>${rAct(f)}</div>`,all.length?`<div class="meta" style="padding:8px 16px">${t('pickCont')} · ${t('lpHint')}</div>`:''):noFiles}</main>`+newDock()}
let selMode=false,sel=new Set(),gq='',curCat='all';
const CATC=['#2f6bff','#0f9488','#e8590c','#6a3df0','#d6336c','#16a34a','#b7791f','#334155'];
function dd(id,opts,val,cls=''){const cur=opts.find(o=>o[0]===val)||opts[0]||['',''];
  return `<div class="dd ${cls}" id="${id}" data-val="${esc(cur[0])}"><button type="button" class="ddb"><span>${esc(cur[1])}</span></button><div class="ddl hide">${opts.map(([v,l])=>`<button type="button" class="ddo ${v===cur[0]?'on':''}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div></div>`}
function ddClose(ex){document.querySelectorAll('.dd.open').forEach(d=>{if(d!==ex){d.classList.remove('open','up');d.querySelector('.ddl').classList.add('hide')}})}
document.addEventListener('click',e=>{const b=e.target.closest('.ddb'),o=e.target.closest('.ddo');
  if(b){const d=b.parentNode,l=d.querySelector('.ddl'),open=!d.classList.contains('open');ddClose(d);d.classList.toggle('open',open);l.classList.toggle('hide',!open);d.classList.remove('up');
    if(open){const sh=d.closest('.sheet,main')||document.body,br=b.getBoundingClientRect(),cr=sh.getBoundingClientRect(),below=Math.min(cr.bottom,innerHeight)-br.bottom;if(below<Math.min(l.scrollHeight,260)+12&&br.top-cr.top>below)d.classList.add('up');const on=l.querySelector('.on');if(on)l.scrollTop=on.offsetTop-l.clientHeight/2+on.offsetHeight/2}
    e.stopPropagation();return}
  if(o){const d=o.closest('.dd');d.dataset.val=o.dataset.v;d.querySelector('.ddb span').textContent=o.textContent;d.querySelectorAll('.ddo').forEach(x=>x.classList.toggle('on',x===o));ddClose();d.dispatchEvent(new CustomEvent('ddchange'));e.stopPropagation();return}
  if(!e.target.closest('.dd'))ddClose()},true);
const catOf=f=>f&&f.cat&&D.cats.find(c=>c.id===f.cat)||null;
/* two files are in the same category when both are in no category or both are in the same one */
const sameCat=(f,cid)=>(catOf(f)?f.cat:'')===(D.cats.some(c=>c.id===cid)?cid:'');
const inCat=(fs,c)=>c==='all'?fs:c==='none'?fs.filter(f=>!catOf(f)):fs.filter(f=>f.cat===c);
const CAT_UNI=['KNU','KFS'],CAT_ST=['emp','late','nr'],CAT_STK={emp:'fcStEmp',late:'fcStLate',nr:'fcStNr'};
function addCat(name,uni,st,who,parts){if(!isAdm()){toast(t('fcAdminOnly'),'bad');return null}name=String(name||'').trim();if(!name){toast(t('nameEmpty'),'bad');return null}if(D.cats.some(c=>c.name===name)){toast(t('catExists'),'bad');return null}
  const c={id:uid(),name,color:CATC[D.cats.length%CATC.length],uni:CAT_UNI.includes(uni)?uni:'KNU',st:CAT_ST.includes(st)?st:'emp',shared:true,who:Array.isArray(who)?who:[]};const pt=catParts(parts);if(pt)c.parts=pt;D.cats.push(c);save();fcPut(c);return c.id}
/* who can see a shared category: the owner always, and the people picked here from the Allowed users list (by email) */
function allowedEmails(viewers){const nm=LS.get('rasd_unames')||{},me=(accMe().e||'').toLowerCase(),set=new Set();
  for(const e of (uList?uList.u.map(x=>x.e||nm[x.h]):Object.values(nm)).concat(viewers?(vList||[]).map(x=>x.id):[])){const v=String(e||'').toLowerCase();if(v&&v!==me)set.add(v)}
  return [...set].sort()}
// a person is shown by their Google name (or the name they typed in the app), with the e-mail under it
function personName(e){const n=(LS.get('rasd_gnames')||{})[e];if(n)return n;const p=(pList||[]).find(x=>x.id===e);return (p&&p.ta)||''}
function peopleHtml(sel,id,viewers){const s=new Set((sel||[]).map(x=>String(x).toLowerCase())),em=allowedEmails(viewers);
  // people already picked stay listed, so saving never drops someone whose entry has not loaded yet
  for(const e of s)if(!em.includes(e))em.push(e);
  return `<div class="cwho" id="${id}">${em.length?em.map(e=>{const n=personName(e);return `<label class="swrow" style="margin:8px 0 0;padding:10px 12px"><input type="checkbox" value="${esc(e)}" ${s.has(e)?'checked':''}>${n?`<span class="g"><b dir="auto">${esc(n)}</b><small dir="ltr">${esc(e)}</small></span>`:`<span class="g" dir="ltr" style="text-align:start">${esc(e)}</span>`}</label>`}).join(''):`<div class="meta">${t('catNoPeople')}</div>`}</div>`}
function peopleOf(id){return [...document.querySelectorAll(`#${id} input[type=checkbox]:checked`)].map(x=>x.value)}
/* the Allowed users list may not be loaded yet on this screen: load it once and redraw the people box */
function peopleRefresh(id,sel,viewers){if(!isAdm()||(uList&&vList))return;(async()=>{if(!uList)uList=await uLoad()||{u:[]};if(!vList)await rvLoad();const b=document.getElementById(id);
  if(b)b.outerHTML=peopleHtml(peopleOf(id).length?peopleOf(id):sel,id,viewers)})().catch(()=>{})}
const catSplit=n=>{const m=/^(.*\S)\s+([A-Z][A-Z0-9&]+)$/.exec(String(n||'').trim());if(!m)return null;const lead=m[1].replace(/[\s,\-\u2013\u00b7\/]+$/,'').replace(/\s*,\s*/g,' \u00b7 ').trim();return lead&&/[\d,()]/.test(lead)?{lead,subj:m[2]}:null};
const CAT_PT=[['subj','catSubj'],['lvl','catLvl'],['term','catTerm'],['year','catYear']];
/* a category's parts: the subject, the level, the term and the year; all optional, only the filled ones are kept */
const catParts=p=>{p=p||{};const o={};CAT_PT.forEach(([k])=>{const v=String(p[k]||'').replace(/\s+/g,' ').trim();if(v)o[k]=v});return Object.keys(o).length?o:null};
const catLead=p=>{p=p||{};return [p.lvl&&(/^level/i.test(p.lvl)?p.lvl:'Level-'+p.lvl),p.term&&(/^term/i.test(p.term)?p.term:'Term-'+p.term),p.year].filter(Boolean).join(' · ')};
/* the name a category gets from its parts, e.g. "Level-0 · Term-2 · 2026/2027 · ENGDRAWING" */
const catBuild=p=>[catLead(p),(p&&p.subj)||''].filter(Boolean).join(' · ');
const catHasPt=c=>!!(c&&c.parts&&catLead(c.parts));
/* the two lines of a category: level, term and year on the pill, the subject under it; with no parts the name is split as before */
const catShow=c=>{if(catHasPt(c))return {lead:catLead(c.parts),subj:c.parts.subj||'',pt:true};const s=catSplit(c.name);return s?{lead:s.lead,subj:s.subj,pt:false}:null};
const catPillHtml=c=>{const s=catShow(c);if(!s)return `<span class="ctag" style="--cc:${c.color}">${esc(c.name)}</span>`;return `<span class="ctagw${s.pt?' pt':''}"><span class="ctag" style="--cc:${c.color}">${esc(s.lead)}</span>${s.subj?`<small class="ctsub" style="--cc:${c.color}">${esc(s.subj)}</small>`:''}</span>`};
const catTag=f=>{const c=catOf(f);return c?catPillHtml(c):''};
/* a filter chip or a picker chip: the split when the category has parts, else the plain name */
const catLbl=c=>{if(!catHasPt(c))return esc(c.name);const s=catShow(c);return `<span class="cclab"><span>${esc(s.lead)}</span>${s.subj?`<small>${esc(s.subj)}</small>`:''}</span>`};
/* the four optional part boxes (id = prefix + key) */
const catPkHtml=(p,pfx)=>`<div class="cpt">${CAT_PT.map(([k,l])=>`<div><label for="${pfx}${k}">${t(l)}</label><input class="f" id="${pfx}${k}" value="${esc((p&&p[k])||'')}" maxlength="40" dir="auto"></div>`).join('')}</div>`;
/* the parts read from the boxes, or null when none is filled */
const catPkRead=pfx=>catParts(Object.fromEntries(CAT_PT.map(([k])=>[k,(($('#'+pfx+k))||{}).value||''])));
/* a part box rebuilds the name box; typing in the name box clears the part boxes, so the box typed in last is what is saved */
function catPkWire(pfx,nmId){const nm=$('#'+nmId);if(!nm)return;CAT_PT.forEach(([k])=>{const i=$('#'+pfx+k);if(i)i.addEventListener('input',()=>{const p=catPkRead(pfx);if(p)nm.value=catBuild(p)})});nm.addEventListener('input',()=>CAT_PT.forEach(([k])=>{const i=$('#'+pfx+k);if(i)i.value=''}))}
function catBar(fs){if(!D.cats.length&&!isAdm())return '';if(!D.cats.length)return `<div class="cbar"><button class="cchip add" data-act="addCat">${ic('plus')} ${t('newCat')}</button></div>`;
  if(curCat!=='all'&&curCat!=='none'&&!D.cats.some(c=>c.id===curCat))curCat='all';
  const ch=(id,lab,n,col)=>`<button class="cchip ${curCat===id?'on':''}" data-cf="${esc(id)}" ${col?`style="--cc:${col}"`:''}>${col?'<i></i>':''}${lab}<b>${fmt(n)}</b></button>`;
  const none=inCat(fs,'none').length;
  return `<div class="cbar">${ch('all',t('allC'),fs.length)}${D.cats.map(c=>ch(c.id,catLbl(c),inCat(fs,c.id).length,c.color)).join('')}${none?ch('none',t('noCat'),none):''}${isAdm()?`<button class="cchip add" data-act="addCat" aria-label="${t('newCat')}">${ic('plus')}</button>`:''}<button class="cchip add" data-act="manCats" aria-label="${t('manageCats')}">${ic('gear')}</button></div>`}
function catPick(selId){return `<label>${t('catL')}</label><div class="cpk" id="cpk">${[['',t('noCat'),'']].concat(D.cats.map(c=>[c.id,catLbl(c),c.color])).map(([id,n,col])=>`<button type="button" class="cchip ${(selId||'')===id?'on':''}" data-pc="${esc(id)}" ${col?`style="--cc:${col}"`:''}>${col?'<i></i>':''}${n}</button>`).join('')}${isAdm()?`<button type="button" class="cchip add" data-pc="__new">${ic('plus')} ${t('newCat')}</button>`:''}</div>
  <div class="cnew hide" id="cnew" style="flex-wrap:wrap"><div style="flex:0 0 100%">${catPkHtml(null,'cnP')}</div><input class="f" id="cnIn" placeholder="${t('catName')}" maxlength="200"><button type="button" class="btn pri" id="cnOk" style="flex:none;min-width:64px">${ic('check')}</button><div style="flex:0 0 100%"><label>${t('catWho')}</label>${peopleHtml([],'cwho')}</div></div>`}
function wireCat(selId,onChange){const st={cat:selId||''};const box=$('#cpk');
  const mark=()=>box.querySelectorAll('[data-pc]').forEach(x=>x.classList.toggle('on',x.dataset.pc===st.cat));
  box.addEventListener('click',e=>{const b=e.target.closest('[data-pc]');if(!b)return;if(b.dataset.pc==='__new'){$('#cnew').classList.remove('hide');peopleRefresh('cwho',[]);setTimeout(()=>$('#cnIn').focus(),50);return}st.cat=b.dataset.pc;mark();onChange&&onChange()});
  const mk=()=>{const pk=catPkRead('cnP'),id=addCat(pk?catBuild(pk):$('#cnIn').value,CAT_UNI[0],CAT_ST[0],peopleOf('cwho'),pk);if(!id)return;const c=D.cats.find(x=>x.id===id);const b=document.createElement('button');b.type='button';b.className='cchip';b.dataset.pc=id;b.style.setProperty('--cc',c.color);b.innerHTML='<i></i>'+catLbl(c);box.insertBefore(b,box.querySelector('[data-pc="__new"]'));st.cat=id;mark();onChange&&onChange();$('#cnIn').value='';CAT_PT.forEach(([k])=>{$('#cnP'+k).value=''});$('#cwho').outerHTML=peopleHtml([],'cwho');$('#cnew').classList.add('hide')};
  catPkWire('cnP','cnIn');$('#cnOk').onclick=mk;$('#cnIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();mk()}};
  return ()=>st.cat||null}
function catSheet(){sheet(`<h2>${t('newCat')}</h2><div class="sb">${catPkHtml(null,'cnP2')}<label for="cnIn2">${t('catName')}</label><input class="f" id="cnIn2" maxlength="200" autofocus><label>${t('catWho')}</label>${peopleHtml([],'cwho2')}<div class="acts"><button class="btn pri" id="ok">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');peopleRefresh('cwho2',[]);
  catPkWire('cnP2','cnIn2');const go=()=>{const pk=catPkRead('cnP2'),id=addCat(pk?catBuild(pk):$('#cnIn2').value,CAT_UNI[0],CAT_ST[0],peopleOf('cwho2'),pk);if(!id)return;curCat=id;closeSheet();render()};$('#ok').onclick=go;$('#cnIn2').onkeydown=e=>{if(e.key==='Enter')go()}}
function cnFit(el){el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}
function shWord(c){const me=isAdm()?String((accMe()||{}).e||'').trim().toLowerCase():'';return (c.who||[]).some(e=>{const v=String(e||'').trim().toLowerCase();return !!v&&v!==me})}
function manCats(){sheet(`<h2>${t('manageCats')}</h2><div class="sb">${D.cats.map(c=>c.shared&&!isAdm()?`<div class="crow" data-crow="${esc(c.id)}"><i style="background:${c.color}"></i><div class="cbx">${catHasPt(c)?catPillHtml(c):''}<b class="cro" dir="auto">${esc(c.name)}</b><small class="csh">${t('fcShared')}</small></div></div>`:c.shared?`<div class="crow" data-crow="${esc(c.id)}"><i style="background:${c.color}"></i><div class="cbx">${catHasPt(c)?catPillHtml(c):''}<textarea class="f cname" rows="1" data-cn="${esc(c.id)}" maxlength="200">${esc(c.name)}</textarea>${shWord(c)?`<small class="csh">${t('fcShared')}</small>`:''}</div><button class="ib eb" data-cedit="${esc(c.id)}" aria-label="${t('catEdit')}" title="${t('catEdit')}">${ic('edit')}</button><button class="ib xb" data-cdels="${esc(c.id)}" aria-label="${t('del')}">${ic('x')}</button></div>`:`<div class="crow" data-crow="${esc(c.id)}"><i style="background:${c.color}"></i><div class="cbx">${catHasPt(c)?catPillHtml(c):''}<textarea class="f cname" rows="1" data-cn="${esc(c.id)}">${esc(c.name)}</textarea></div><span class="cph"></span><button class="ib xb" data-cdel="${esc(c.id)}" aria-label="${t('del')}">${ic('x')}</button></div>`).join('')}
  <div class="acts"><button class="btn pri" id="ok">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  document.querySelectorAll('#sheet textarea[data-cn]').forEach(cnFit);if(!$('#sheet').dataset.catClick){$('#sheet').dataset.catClick=1;$('#sheet').addEventListener('input',e=>{if(e.target.matches&&e.target.matches('textarea[data-cn]'))cnFit(e.target)});$('#sheet').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('textarea[data-cn]'))e.preventDefault()});$('#sheet').addEventListener('click',e=>{const ed=e.target.closest('[data-cedit]');if(ed)return catEdit(ed.dataset.cedit);const ds=e.target.closest('[data-cdels]');if(ds)return delShared(ds.dataset.cdels);const b=e.target.closest('[data-cdel]');if(!b)return;catDelLocal(D.cats.find(x=>x.id===b.dataset.cdel))})};
  catLongPress();
  $('#ok').onclick=()=>{const ins=[...document.querySelectorAll('[data-cn]')].map(i=>({c:D.cats.find(x=>x.id===i.dataset.cn),v:i.value.replace(/[\r\n]+/g,' ').trim()})).filter(r=>r.c);
    /* an empty shared name gets the edit window's message; a name used by another category is refused for every row (two shared names that both stay unchanged are left alone) */
    if(ins.some(r=>r.c.shared&&!r.v))return toast(t('nameEmpty'),'bad');
    if(ins.some(r=>!r.v||ins.some(q=>q!==r&&q.v===r.v&&!(r.c.shared&&q.c.shared&&r.v===r.c.name&&q.v===q.c.name))))return toast(t('catExists'),'bad');
    /* a renamed shared category is saved for everyone the same way the edit window saves it (fcPut, with the old values for a failed save) */
    const ren=[];ins.forEach(r=>{const was=r.c.name;if(r.c.shared&&was!==r.v)ren.push([r.c,{name:was,uni:r.c.uni,st:r.c.st,who:r.c.who||[],parts:r.c.parts}]);if(was!==r.v&&r.c.parts&&catBuild(r.c.parts)!==r.v)delete r.c.parts;r.c.name=r.v});
    save();ren.forEach(([c,prev])=>fcPut(c,prev));closeSheet();render()}}
/* long press on a row of the categories manager opens a small menu under the row: Edit and Delete.
   Edit presses the row's pencil (or focuses the name box for a local category); Delete presses the row's X,
   so both take the same path as a tap. The X is only on the row for an admin on a shared category, as before.
   A long press never also acts as a tap: the click that ends it is dropped. A normal tap is unchanged.
   On a phone the name box is a text box, and a long press on it starts text selection or the phone's own menu.
   So while a row is held its name box is not selectable, the row blocks selection and the context menu, and the
   box does not take focus when the hold ends. A browser cancel of the pointer during such a gesture does not stop
   the hold; a finger that moves past the slop stops it, and the release (pointer up or touch end) ends it.
   On a phone a long press may send a touch cancel (about 300 ms in) and then the context menu event (about 500 ms in).
   So a touch cancel never ends the hold, and the context menu event on a held row opens the menu too, whichever comes first.
   The menu opens once per hold; after it opens, a touch cancel does not close it, and the release does not filter. */
const CAT_LP_MS=500,CAT_LP_SLOP=24;
function catLongPress(sb=document.querySelector('#sheet .sb'),rowSel='.crow[data-crow]'){if(!sb)return;let tm=0,sx=0,sy=0,t0=0,fired=false,blockF=false,hold=null,opened=false,moved=false;
  const stop=()=>{clearTimeout(tm);tm=0};
  const unhold=()=>{if(hold){hold.classList.remove('holding');hold=null}};
  const end=()=>{if(t0&&Date.now()-t0>=CAT_LP_MS)fired=true;t0=0;stop();unhold()};
  const open=r=>{if(opened||moved)return;opened=true;fired=true;blockF=true;stop();catMenu(r)};
  const drift=()=>{if(!moved){moved=true;stop()}};
  sb.addEventListener('pointerdown',e=>{fired=false;blockF=false;opened=false;moved=false;stop();unhold();t0=0;if(!e.target.closest('.lpm'))sb.querySelectorAll('.lpm').forEach(m=>m.remove());
    if(e.button>0)return;const r=e.target.closest(rowSel);if(!r)return;sx=e.clientX;sy=e.clientY;t0=Date.now();hold=r;r.classList.add('holding');tm=setTimeout(()=>{tm=0;open(r)},CAT_LP_MS)});
  sb.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-sx,e.clientY-sy)>CAT_LP_SLOP)drift()});
  sb.addEventListener('touchmove',e=>{const q=e.touches&&e.touches[0];if(tm&&q&&Math.hypot(q.clientX-sx,q.clientY-sy)>CAT_LP_SLOP)drift()},{passive:true});
  /* the release: the pointer up or the touch end; a browser pointer cancel is a release only for a mouse or pen */
  sb.addEventListener('pointerup',end);
  sb.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')end()});
  sb.addEventListener('touchend',end,{passive:true});
  sb.addEventListener('selectstart',e=>{if(t0)e.preventDefault()});
  /* the phone's context menu event after a long press: it is blocked, and on a held row it opens our menu (once) */
  sb.addEventListener('contextmenu',e=>{const r=e.target.closest(rowSel);if(!r)return;e.preventDefault();if(t0&&hold===r)open(r)});
  /* after a menu opens, the release does not put the cursor in the name box (a new press lifts this) */
  sb.addEventListener('focusin',e=>{if(blockF&&e.target.matches&&e.target.matches('.crow[data-crow] textarea.cname'))e.target.blur()},true);
  sb.addEventListener('click',e=>{if(!fired)return;fired=false;e.preventDefault();e.stopImmediatePropagation()},true)}
function catMenu(r){sbClearMenus();const chip=!!r.dataset.cf,c=D.cats.find(x=>x.id===(chip?r.dataset.cf:r.dataset.crow));if(!c||(c.shared&&!isAdm()))return;
  const ed=r.querySelector('[data-cedit]'),dl=r.querySelector('[data-cdels],[data-cdel]');
  /* a filter chip has no X or pencil of its own: Delete is offered as the manager offers it (a local category, or a shared one to the admin) */
  const canDel=chip?(!c.shared||isAdm()):!!dl;
  const m=document.createElement('div');m.className='lpm';m.setAttribute('role','menu');
  m.innerHTML=`<button class="btn" data-lpe role="menuitem">${t('catEdit')}</button>${canDel?`<button class="btn bad" data-lpd role="menuitem">${t('del')}</button>`:''}`;
  m.querySelector('[data-lpe]').onclick=()=>{m.remove();if(chip)return catChipEdit(c);if(ed)ed.click();else{const i=r.querySelector('textarea.cname');if(i)i.focus()}};
  const dd=m.querySelector('[data-lpd]');if(dd)dd.onclick=()=>{m.remove();if(chip)return catChipDel(c);dl.click()};
  (chip?r.closest('.cbar'):r).after(m)}
function sbClearMenus(){document.querySelectorAll('.lpm').forEach(m=>m.remove())}
/* the Edit and Delete of a category that the manager and the filter chips both use */
function catDelLocal(c){if(!c)return;confirmBox(t('delCatQ',{n:esc(c.name)}),t('del'),()=>{D.cats=D.cats.filter(x=>x!==c);D.files.forEach(f=>{if(f.cat===c.id)f.cat=null});if(curCat===c.id)curCat='all';save();render();toast(t('deleted'))})}
/* a filter chip: a shared category opens its edit window (admin); a local one has no such window, so Edit opens the manager with its name box focused */
function catChipEdit(c){if(c.shared&&isAdm())return catEdit(c.id);manCats();const i=[...document.querySelectorAll('#sheet textarea[data-cn]')].find(x=>x.dataset.cn===c.id);if(i)i.focus()}
function catChipDel(c){if(c.shared)return delShared(c.id);catDelLocal(c)}
/* admin only: the category goes for everyone (the rules let only the owner delete it); its files stay on each phone and only lose the category link */
function delShared(id){const c=D.cats.find(x=>x.id===id);if(!c||!c.shared||!isAdm())return;
  confirmBox(t('delSharedQ',{n:esc(c.name)}),t('del'),async()=>{try{const fx=await fbUser();await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_fcats',c.id))}catch(e){toast(t('fcNeedNet'),'bad');return}
    D.cats=D.cats.filter(x=>x!==c);D.files.forEach(f=>{if(f.cat===c.id)f.cat=null});if(curCat===c.id)curCat='all';save();render();toast(t('deleted'),'ok');fcClearCat(c.id)})}
/* the duplicate claims of a deleted category are removed too; a claim keeps the category id in its key, so a left-over one blocks nothing */
async function fcClearCat(cid){try{const fx=await fbUser(),q=await fx.fs.getDocs(fx.fs.query(fx.fs.collection(fx.db,'rasd_fcodes'),fx.fs.where('cat','==',cid)));for(const d of q.docs)await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_fcodes',d.id))}catch(e){}}
/* admin only: the name and who can see a shared category. University and status are not shown here and are stored as they are
   (the duplicate key is built from them, so they never change from this sheet) */
function catEdit(id){const c=D.cats.find(x=>x.id===id);if(!c||!c.shared||!isAdm())return;
  const prev={name:c.name,uni:c.uni,st:c.st,who:c.who||[],parts:c.parts};
  sheet(`<h2>${catHasPt(c)?catPillHtml(c):esc(c.name)}</h2><div class="sb">${c.parts?catPkHtml(c.parts,'cnPE'):''}<label for="cnNmE">${t('catName')}</label><input class="f" id="cnNmE" value="${esc(c.name)}" maxlength="200"><label>${t('catWho')}</label><div class="meta">${t('catWhoSub')}</div>${peopleHtml(c.who,'cwhoE')}<div class="acts"><button class="btn pri" id="ok">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');peopleRefresh('cwhoE',c.who||[]);
  if(c.parts)catPkWire('cnPE','cnNmE');$('#ok').onclick=()=>{const pt=c.parts?catPkRead('cnPE'):null;const v=pt?catBuild(pt):$('#cnNmE').value.trim();if(!v)return toast(t('nameEmpty'),'bad');if(D.cats.some(x=>x!==c&&x.name===v))return toast(t('catExists'),'bad');c.name=v;c.parts=pt||undefined;c.who=peopleOf('cwhoE');save();fcPut(c,prev);closeSheet();render()}}
function moveSheet(){if(!sel.size)return toast(t('noneSel'),'bad');sheet(`<h2>${t('moveT')}</h2><div class="sb"><div class="meta" style="margin-top:10px">${fmt(sel.size)} ${t('filesL')}</div>${catPick(curCat!=='all'&&curCat!=='none'?curCat:'')}<div class="acts"><button class="btn pri" id="ok">${t('move')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  const getCat=wireCat(curCat!=='all'&&curCat!=='none'?curCat:'');$('#ok').onclick=async()=>{const c=getCat();let bad=null,done=0;for(const f of D.files){if(!sel.has(f.id))continue;const r=await fcMove(f,c,f.name);if(r){bad=r;continue}f.cat=c;f.updated=Date.now();done++}selMode=false;sel.clear();save();closeSheet();curCat=c||'none';render();if(bad)toast(fcMsg(bad),'bad');if(done||!bad)toast(t('moved',{n:fmt(done)}),'ok')}}
const ckc=on=>`<span class="ckc ${on?'on':''}">${on?ic('check'):''}</span>`;
function browse(){const all=byDate(),fs=inCat(all,curCat);
  if(selMode)return selView(fs);
  const qq=gq.trim().toLowerCase();
  const fRow=f=>`<div class="rowi" data-lp="${esc(f.id)}"><button class="g" data-open="${esc(f.id)}" style="display:flex;gap:12px;align-items:center">${xlIcon}<div class="g"><h3 class="fnm" dir="auto">${esc(f.name)}</h3><div class="meta">${fmeta(f)}</div></div></button>${rAct(f)}</div>`;
  let body;
  if(!qq)body=all.length||D.cats.length?pager(all,fRow):noFiles;
  else{const fm=all.filter(f=>f.name.toLowerCase().includes(qq));const cm=[];all.forEach(f=>f.records.forEach(r=>{if([r.code,r.serial].some(x=>String(x||'').toLowerCase().includes(qq)))cm.push([f,r])}));cm.sort((a,b)=>(b[1].code.toLowerCase()===qq)-(a[1].code.toLowerCase()===qq)||b[1].t-a[1].t);
    const ex=cm.some(([f,r])=>r.code.toLowerCase()===qq&&!r.nm);
    body=(ex?`<button class="btn reppdf" data-rep="${esc(cm.find(([f,r])=>r.code.toLowerCase()===qq)[1].code)}">${ic('file')} ${t('repPdf')}</button>`:'')+(fm.length?`<h2 class="sh">${t('filesL')} · ${fmt(fm.length)}</h2>`+fm.map(fRow).join(''):'')+(cm.length?`<h2 class="sh">${t('codesL')} · ${fmt(cm.length)}</h2>`+cm.slice(0,200).map(([f,r])=>`<button class="rowi" data-hit="${esc(f.id)}" data-hc="${esc(r.code)}"><span class="pill2" style="min-width:44px;text-align:center">${fmt(r.qty)}</span><div class="g"><h3 class="mono">${esc(r.code)}</h3><div class="meta">${esc(f.name)} · ${when(r.t)}</div></div>${ic('chev','style="width:24px;height:24px"')}</button>`).join(''):'')+
      (!cm.length&&!fm.length?`<div class="empty">${t('noRes')}</div>`:'')}
  const arc=archView&&(D.arch||[]).find(a=>a.id===archView);
  return bar(arc?esc(arc.name):t('browse'),`${arc?'':`<button class="ib" data-act="goArch" aria-label="${t('arT')}">${ic('box')}</button>`}<button class="ib" data-act="imp" aria-label="${t('imp')}">${ic('imp')}</button>`+(all.length?`<button class="btn" style="min-height:42px;padding:0 12px;margin-inline-end:6px" data-act="selOn">${ic('checks')} ${t('select')}</button>`:''))+`<main class="wrap">${arc?`<div class="arcban">${ic('box')}<span>${t('arIn',{n:esc(arc.name)})}</span><button class="btn" data-act="arExit">${t('arExit')}</button></div>`:''}${catBar(all)}${all.length?`<button class="btn pri findb" data-act="findScan">${ic('scan')} ${t('findBtn')}</button> <input class="search" id="gq" placeholder="${t('fsearch')} · ${t('gsearch')}" value="${esc(gq)}" inputmode="search" dir="auto">${fSortBtn()}`:''}${body}</main>`+(arc?'':newDock())}

function preview(){
  cur=cur||D.last;const f=F();
  if(!f)return bar(t('preview'))+`<main class="wrap">${noFiles}</main>`;
  const hasP=f.records.some(r=>r.price!=null),tv=f.records.reduce((s,r)=>s+(r.qty||0)*(r.price||0),0);
  const qq=q.trim().toLowerCase();
  const rs=f.records.filter(r=>!qq||[r.code,r.serial,r.note].some(x=>String(x||'').toLowerCase().includes(qq))).sort((a,b)=>b.t-a.t);
  const tb=(act,k,g,lb)=>`<button class="ib tint" ${act} aria-label="${lb}"><span style="background:linear-gradient(${g})">${ic(k)}</span></button>`;
  const pvo=!!LS.get('rasd_pvtools');
  return bar(`<span class="fnm" dir="auto">${esc(f.name)}</span>`,`<button class="ib pvarr${pvo?' open':''}" data-act="pvTools" aria-label="${t('pvTools')}" aria-expanded="${pvo}">${ic('chev')}</button><div class="pvtx${pvo?' open':''}" id="pvtx"><div>`+tb('data-act="scan"','scan','#3ddc84,#139a4b',t('contScan'))+tb(`data-ren="${esc(f.id)}"`,'edit','#ffc145,#ef8a00',t('rename'))+tb('data-act="xlView"','grid','#2fbf71,#17864a',t('xlView'))+tb('data-act="send"','send','#a98bff,#6a3df0',t('send'))+tb('data-act="upl"',f.up?'check':'upl',f.up?'#3ddc84,#139a4b':'#6aa8ff,#2459e8',t('upBtn'))+'</div></div>','pvbar')+
  `<div class="sum wrap"><span><b>${fmt(f.records.length)}</b> ${t('codes')}</span><span>${t('qtyTot')} <b>${fmt(total(f))}</b></span>${hasP?`<span>${t('valTot')} <b>${fmt(tv)}</b></span>`:''}</div>${fStatsHTML(f)}
  <main class="wrap">${f.records.length?`<input class="search" id="q" placeholder="${t('search')}" value="${esc(q)}" inputmode="search">`:''}
  ${rs.length?rs.map(r=>`<div class="rowi rec"><button class="g" data-rec="${esc(r.id)}"><div class="kv2">${r.nm?`<span>${t('nmName')}:</span><b dir="auto">${esc(r.code)}</b>`:`<span>${t('code')}:</span><b class="mono">${esc(r.code)}</b>`}<span>${t('qty')}:</span><b class="num">${fmt(r.qty)}</b>${r.price!=null?`<span>${t('price')}:</span><b class="num">${fmt(r.price)}</b>`:''}${r.serial?`<span>${t('serial')}:</span><b class="mono">${esc(r.serial)}</b>`:''}${r.note?`<span>${t('note')}:</span><b style="font-size:16px">${esc(r.note)}</b>`:''}</div><div class="meta" style="margin-top:2px">${when(r.t)}</div></button><button class="ib xb" data-delr="${esc(r.id)}" aria-label="${t('del')}">${ic('x','style="width:30px;height:30px"')}</button></div>`).join(''):f.records.length?`<div class="empty">${t('noRes')}</div>`:`<div class="empty">${ART.prev.replace('<svg','<svg style="width:110px"')}<h3>${t('emptyFile')}</h3><div>${t('emptyFileSub')}</div></div>`}</main>
  <div class="dock"><div class="in"><button class="btn" data-act="manual" aria-label="${t('manual')}">${ic('kb')}</button><button class="btn pri" data-act="scan">${ic('scan')} ${t('contScan')}</button></div></div>`;
}

/* files */
const CORE0={k:['CW','HW'],nMax:30,u:['KNU','KFS'],late:['Late','مش مرصود'],empty:true,sec:'Sec',sMax:40};
const core=()=>{if(D.set.tplCore&&!D.set.tplCore.v3){const o=D.set.tplCore;let l=typeof o.late==='string'?[o.late]:Array.isArray(o.late)?o.late:['Late'];if(!l.includes('مش مرصود'))l=[...l,'مش مرصود'];D.set.tplCore={...o,late:l,v3:1}}
  const c={...CORE0,...(D.set.tplCore||{})};if(!Array.isArray(c.k)||!c.k.length)c.k=CORE0.k;if(!Array.isArray(c.u)||!c.u.length)c.u=CORE0.u;if(typeof c.late==='string')c.late=[c.late];if(!Array.isArray(c.late))c.late=CORE0.late;c.empty=c.empty!==false;if(!c.late.length&&!c.empty)c.empty=true;return c};
/* the section group of a file: Late keeps its old key, any other word gets its own */
const lsuf=lw=>lw?(String(lw).toLowerCase()==='late'?'_L':'_'+lw):'';
const reEsc=x=>String(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/* reads a file name made from the template (current words + the original ones, so old files still match) */
const nmRe=()=>{const c=core(),alt=(a,b)=>[...new Set([...a,...b])].sort((x,y)=>y.length-x.length).map(reEsc).join('|');
  return new RegExp('^('+alt(CORE0.k,c.k)+')\\s*(\\d+)\\s+('+alt(CORE0.u,c.u)+')(?:\\s+('+alt(CORE0.late,c.late)+'))?\\s+(?:'+alt([CORE0.sec],[c.sec])+')\\s+(\\d+)\\s*,\\s*(\\d+)','i')};
const canon=(v,list)=>{const l=String(v).toLowerCase();return list.find(x=>x.toLowerCase()===l)||String(v).toUpperCase()};
const nmMatch=name=>{const m=String(name).match(nmRe());if(!m)return null;const c=core();return {k:canon(m[1],[...c.k,...CORE0.k]),n:+m[2],u:canon(m[3],[...c.u,...CORE0.u]),late:!!m[4],lw:m[4]?canon(m[4],[...c.late,...CORE0.late]):'',a:m[5],b:m[6]}};
const secOf=name=>{const x=nmMatch(name);if(!x)return null;const m=[0,x.k,x.n,x.u,x.lw,x.a,x.b];return {g:m[1]+m[2]+'_'+m[3]+lsuf(m[4]),s:[...new Set([+m[5],+m[6]])]}};
function secClash(name,skip,cid){const a=secOf(name);if(!a)return null;for(const f of D.files){if(f.arch||f===skip||f.id===skip||(skip instanceof Set&&skip.has(f.id))||(cid!==undefined&&f.name===name&&!sameCat(f,cid)))continue;const b=secOf(f.name);if(!b||b.g!==a.g)continue;const x=a.s.find(v=>b.s.includes(v));if(x!=null)return {s:x,f:f.name}}return null}
let secSrvMap=null,secSrvAt=0;
async function srvSecs(){if(Date.now()-secSrvAt<60000||!accMe())return;secSrvAt=Date.now();try{const fx=await fbUser(),q=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_secs'));secSrvMap=new Map(q.docs.map(d=>[d.id,d.data().fid]))}catch(e){secSrvAt=0}}
function usedSecs(p,skip){const g=p.k+p.n+'_'+p.u+lsuf(p.lw!==undefined?p.lw:(p.late?'Late':'')),u=new Set(),sk=x=>x&&(x===skip||(skip instanceof Set&&skip.has(x)));
  for(const f of D.files){if(f.arch||sk(f.id))continue;const b=secOf(f.name);if(b&&b.g===g)b.s.forEach(v=>u.add(v))}
  if(secSrvMap)for(const [id,fid] of secSrvMap){if(sk(fid)||D.files.some(f=>f.id===fid&&sk(f.id)))continue;const m=id.match(/^(.*)_S(\d+)$/);if(m&&m[1]===g&&!D.files.some(f=>f.id===fid&&sk(f.id)))u.add(+m[2])}
  return u}
const secMsg=c=>t('secDup',{s:fmt(c.s),f:c.f});
const tplRows=()=>Array.isArray(D.set.tplRows)?D.set.tplRows:[];
const tplVal=(r,p)=>r.kind==='text'?r.txt:(p.x&&r.id in p.x)?String(p.x[r.id]):(r.kind==='opts'?(r.opts[0]||''):'1');
const tplName=p=>[p.k+p.n,p.u,p.lw||'',core().sec,p.a+','+p.b,...tplRows().map(r=>tplVal(r,p))].filter(Boolean).join(' ');
/* the person's own template rows (6, 7, …): choices, a number, or fixed text */
const tplCHtml=p=>{const c=core();return `<div class="tr"><span class="lb">1</span><div class="chipg" style="flex-wrap:wrap">${c.k.map(k=>`<button data-tk="${esc(k)}" class="${p.k===k?'on':''}" dir="auto">${esc(k)}</button>`).join('')}</div><span class="npw"><button type="button" class="npick" data-np="n" data-max="${c.nMax}" id="tN">${p.n}</button></span></div>
   <div class="tr"><span class="lb">2</span><div class="chipg" style="flex-wrap:wrap">${c.u.map(k=>`<button data-tu="${esc(k)}" class="${p.u===k?'on':''}" dir="auto">${esc(k)}</button>`).join('')}</div></div>
   <div class="tr"><span class="lb">3</span><div class="chipg" style="flex-wrap:wrap">${c.empty?`<button data-tl="" class="${!p.lw?'on':''}">${t('nmLate')}</button>`:''}${c.late.map(w=>`<button data-tl="${esc(w)}" class="${p.lw===w?'on':''}" dir="auto">${esc(w)}</button>`).join('')}</div></div>
   <div class="tr"><span class="lb">4</span><span class="fixed" dir="auto">${esc(c.sec)}</span></div>
   <div class="tr"><span class="lb">5</span><span class="npw"><button type="button" class="npick" data-np="a" data-max="${c.sMax}" id="tA">${p.a}</button></span><b style="font-size:22px;color:var(--mute)">,</b><span class="npw"><button type="button" class="npick" data-np="b" data-max="${c.sMax}" id="tB">${p.b}</button></span></div>`};
/* keep the chosen values valid after the template changes */
const tplFix=p=>{const c=core();if(p.lw===undefined)p.lw=p.late?(c.late[0]||''):'';if(p.lw&&!c.late.includes(p.lw))p.lw=c.empty?'':c.late[0];if(!p.lw&&!c.empty)p.lw=c.late[0];p.late=!!p.lw;if(!c.k.includes(p.k))p.k=c.k[0];if(!c.u.includes(p.u))p.u=c.u[0];p.n=Math.min(Math.max(1,p.n|0),c.nMax);p.a=Math.min(Math.max(1,p.a|0),c.sMax);p.b=Math.min(Math.max(1,p.b|0),c.sMax);return p};
const tplXHtml=p=>tplRows().map((r,i)=>`<div class="tr"><span class="lb">${6+i}</span>${r.kind==='text'?`<span class="fixed" dir="auto">${esc(r.txt)}</span>`:r.kind==='num'?`<span class="npw"><button type="button" class="npick" data-np="x_${r.id}" data-max="${r.max||30}" id="tX_${r.id}">${esc(tplVal(r,p))}</button></span>`:`<div class="chipg" style="flex-wrap:wrap">${r.opts.map(o=>`<button data-xr="${r.id}" data-xo="${esc(o)}" class="${tplVal(r,p)===o?'on':''}" dir="auto">${esc(o)}</button>`).join('')}</div>`}</div>`).join('');
const chipEd=(key,list,emp)=>{const n=list.length+(emp===true?1:0),x=n>1;return `<div class="ced">${emp===true?`<span class="cchip"><span class="cct">${esc(t('nmLate'))}</span>${x?`<button type="button" data-tcd="empty" aria-label="${t('del')}">✕</button>`:''}</span>`:''}${list.map((v,i)=>`<span class="cchip"><button type="button" class="cct" data-tce="${key}:${i}" dir="auto">${esc(v)}</button>${x?`<button type="button" data-tcd="${key}:${i}" aria-label="${t('del')}">✕</button>`:''}</span>`).join('')}${emp===false?`<button type="button" class="cchip cnew" data-tcempty="1">${ic('plus')} ${esc(t('nmLate'))}</button>`:''}</div><div class="cadd"><input class="f" data-cin="${key}" dir="auto" maxlength="16" enterkeyhint="done" placeholder="${esc(t('tpAddPh'))}"><button type="button" class="btn pri" data-cadd="${key}" aria-label="${t('tpAddB')}">${ic('plus')}</button></div>`};
const tplEdHtml=(k,nh)=>{const c=core();return `${nh?'':`<h3 class="prh">${t('tpT')}</h3>`}
 <div class="sadd" dir="auto"><b class="sadh">${t('tpCore')}</b><div class="meta">${t('tpCoreSub')}</div>
  <div class="cblk"><label>1 · ${t('tpC1')}</label>${chipEd('k',c.k)}<label>${t('tpMaxN')}</label><input class="f nmx" data-tcn="nMax" dir="ltr" inputmode="numeric" value="${c.nMax}"></div>
  <div class="cblk"><label>2 · ${t('tpC2')}</label>${chipEd('u',c.u)}</div>
  <div class="cblk"><label>3 · ${t('tpC3')}</label><div class="meta">${t('tpC3s')}</div>${chipEd('late',c.late,c.empty)}</div>
  <div class="cblk"><div class="g2"><div><label>4 · ${t('tpC4')}</label><input class="f" data-cw="sec" dir="auto" maxlength="12" value="${esc(c.sec)}"></div><div><label>5 · ${t('tpMaxS')}</label><input class="f" data-tcn="sMax" dir="ltr" inputmode="numeric" value="${c.sMax}"></div></div></div>
  <button type="button" class="btn full" id="tcReset" style="margin-top:12px">${t('tpReset')}</button></div>
 <h3 class="prh">${t('tpExtra')}</h3><div class="meta">${t('tpSub')}</div>
 <div class="slots">${tplRows().length?tplRows().map((r,i)=>`<div class="slot"><span class="sd">${6+i}</span><div class="g"><b dir="auto">${esc(r.kind==='text'?r.txt:r.kind==='num'?'1 – '+(r.max||30):r.opts.join(' / '))}</b><small>${t('tpK_'+r.kind)}</small></div>${i?`<button type="button" class="ib" data-tup="${i}" aria-label="${t('tpUp')}">${ic('up')}</button>`:''}<button type="button" class="ib xb" data-tdel="${i}" aria-label="${t('del')}">${ic('trash')}</button></div>`).join(''):`<div class="slot empty2">${t('tpNone')}</div>`}</div>
 <div class="sadd"><b class="sadh">${ic('plus')} ${t('tpAdd')}</b><div class="dchips">${['opts','num','text'].map(x=>`<button type="button" data-tk2="${x}" class="${x===k?'on':''}">${t('tpK_'+x)}</button>`).join('')}</div>
  <input class="f" id="tpIn" dir="auto" maxlength="80" ${k==='num'?'inputmode="numeric"':''} placeholder="${esc(t('tpPh_'+k))}"><button type="button" class="btn full" id="tpAddB" style="margin-top:10px">${ic('plus')} ${t('tpAddB')}</button></div>`};
function tplEdWire(box,onChange,nh){let k='opts';const draw=()=>{box.innerHTML=tplEdHtml(k,nh)};draw();
  const w=v=>String(v).replace(/[\\/:*?"<>|,،_.]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
  const coreSet=(c,focus)=>{if(c)D.set.tplCore=c;if(D.set.tpl)tplFix(D.set.tpl);save();tplPush();draw();onChange&&onChange();if(focus){const x=box.querySelector(`[data-cin="${focus}"]`);if(x)x.focus()}};
  /* add a word, or — after tapping a chip — replace that word */
  const addWord=key=>{const inp=box.querySelector(`[data-cin="${key}"]`),v=w(inp?inp.value:''),c=core(),ei=inp&&inp.dataset.ei!==undefined&&inp.dataset.ei!==''?+inp.dataset.ei:-1;if(!v){toast(t('tpBad_text'),'bad');return}
    if(c[key].some((x,j)=>j!==ei&&x.toLowerCase()===v.toLowerCase())){toast(t('tpDup'),'bad');return}
    if(ei>-1){const old=c[key][ei];c[key]=c[key].map((x,j)=>j===ei?v:x);if(D.set.tpl&&D.set.tpl[key==='late'?'lw':key]===old)D.set.tpl[key==='late'?'lw':key]=v}
    else{if(c[key].length>=8){toast(t('tpMax8'),'bad');return}c[key]=[...c[key],v]}
    coreSet(c,key);toast(t('tpSaved'),'ok')};
  box.addEventListener('keydown',e=>{const x=e.target;if(e.key==='Enter'&&x.dataset&&x.dataset.cin){e.preventDefault();addWord(x.dataset.cin)}});
  box.addEventListener('change',e=>{const x=e.target,c=core();if(x.dataset.tcn){const n=parseInt(x.value,10),lo=x.dataset.tcn==='sMax'?2:1;if(!(n>=lo&&n<=99)){toast(t('tpCoreBad'),'bad');x.value=c[x.dataset.tcn];return}c[x.dataset.tcn]=n;coreSet(c);toast(t('tpSaved'),'ok')}
    else if(x.dataset.cw){const v=w(x.value);if(!v){x.value=c.sec;return}c.sec=v;coreSet(c);toast(t('tpSaved'),'ok')}});
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,rows=tplRows().slice(),clean=v=>String(v).replace(/[\\/:*?"<>|]/g,'').trim();
    if(d.tk2){k=d.tk2;draw();return}
    if(b.id==='tcReset'){D.set.tplCore=null;coreSet(null);return}
    if(d.tcd){const c=core();if(d.tcd==='empty'){if(!c.late.length)return;c.empty=false;coreSet(c);return}const [key,i]=d.tcd.split(':');if(c[key].length+(key==='late'&&c.empty?1:0)<2)return;c[key]=c[key].filter((_,j)=>j!==+i);coreSet(c);return}
    if(d.tcempty){const c=core();c.empty=true;coreSet(c);return}
    if(d.tce){const [key,i]=d.tce.split(':'),inp=box.querySelector(`[data-cin="${key}"]`);if(!inp)return;inp.value=core()[key][+i]||'';inp.dataset.ei=i;box.querySelectorAll('.cchip.ed').forEach(x=>x.classList.remove('ed'));b.parentNode.classList.add('ed');inp.placeholder=t('tpEditPh');inp.focus();return}
    if(d.cadd)return addWord(d.cadd);
    if(d.tdel!=null){rows.splice(+d.tdel,1)}
    else if(d.tup!=null){const i=+d.tup;[rows[i-1],rows[i]]=[rows[i],rows[i-1]]}
    else if(b.id==='tpAddB'){const v=$('#tpIn').value,id='r'+Date.now().toString(36);let r=null;
      if(k==='opts'){const o=[...new Set(v.split(/[,،]/).map(clean).filter(Boolean))].slice(0,10);if(o.length)r={id,kind:'opts',opts:o}}
      else if(k==='num'){const m=parseInt(v,10);if(m>=2&&m<=99)r={id,kind:'num',max:m}}
      else{const x=clean(v);if(x)r={id,kind:'text',txt:x.slice(0,20)}}
      if(!r){toast(t('tpBad_'+k),'bad');return}if(rows.length>=6){toast(t('tpMax'),'bad');return}rows.push(r)}
    else return;
    D.set.tplRows=rows;save();tplPush();draw();onChange&&onChange()})}
/* the admin's template is shared with everyone through the server */
let tplPT=null;function tplPush(){if(!isAdm())return;clearTimeout(tplPT);tplPT=setTimeout(async()=>{try{const fx=await fbUser();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_cfg','main'),{tplCore:D.set.tplCore||null,tplRows:D.set.tplRows||[],tplAt:Date.now()},{merge:true})}catch(e){console.warn('tplPush',e)}},700)}
function tplPull(c){if(!c||c.tplAt===undefined)return;if(isAdm()&&D.set.tplCore!==undefined&&D.set.tplCore!==null)return;
  if(JSON.stringify([D.set.tplCore||null,D.set.tplRows||[]])===JSON.stringify([c.tplCore||null,c.tplRows||[]]))return;D.set.tplCore=c.tplCore||null;D.set.tplRows=Array.isArray(c.tplRows)?c.tplRows:[];if(D.set.tpl)tplFix(D.set.tpl);save()}
function tplSheet(){if(!isAdm())return;sheet(`<h2>${ic('edit')} ${t('tpT')}</h2><div class="sb"><div id="tpEd"></div><div class="acts"><button class="btn pri" data-act="close">${t('done')}</button></div></div>`);tplEdWire($('#tpEd'),null,1)}
const opts=(n,sel)=>Array.from({length:n},(_,i)=>`<option value="${i+1}" ${sel===i+1?'selected':''}>${i+1}</option>`).join('');
function nameBox(cur,mode){const p=tplFix({...DEF.tpl,...(D.set.tpl||{})});
  return `<div class="seg nmw" style="width:100%"><button style="flex:1" data-nm="tpl" class="${mode==='tpl'?'on':''}">${t('nmTpl')}</button><button style="flex:1" data-nm="man" class="${mode==='man'?'on':''}">${t('nmMan')}</button></div>
  <div id="nmTpl" class="${mode==='tpl'?'':'hide'}" dir="ltr"><div class="tpl">
   <div id="tplC" style="display:contents">${tplCHtml(p)}</div>
   <div id="tplX" style="display:contents">${tplXHtml(p)}</div>
  </div><div class="nprev"><small>${t('nmPrev')}</small><b id="tPrev">${esc(tplName(p))}</b></div>
  ${isAdm()?`<button type="button" class="btn full tpedt" id="tpEdT">${ic('edit')} <span>${t('tpEdit')}</span></button><div id="tpEd" class="hide" dir="auto"></div>`:''}</div>
  <div id="nmMan" class="${mode==='man'?'':'hide'}"><label for="fn">${t('fileName')}</label><input class="f" dir="auto" id="fn" value="${esc(cur)}" maxlength="80"></div>`}
function wireName(skip){srvSecs();const st={mode:$('#nmTpl').classList.contains('hide')?'man':'tpl',p:tplFix({...DEF.tpl,...(D.set.tpl||{})})};
  const upd=()=>{['n','a','b'].forEach(k=>{const el=$('#t'+k.toUpperCase());if(el)el.textContent=st.p[k]});tplRows().forEach(r=>{const el=document.getElementById('tX_'+r.id);if(el)el.textContent=tplVal(r,st.p)});$('#tPrev').textContent=tplName(st.p)};
  const gv=k=>k.startsWith('x_')?+tplVal(tplRows().find(r=>'x_'+r.id===k)||{kind:'num'},st.p):st.p[k],sv=(k,v)=>{if(k.startsWith('x_'))st.p.x={...(st.p.x||{}),[k.slice(2)]:v};else st.p[k]=v};
  const ed=$('#tpEd');if(ed)tplEdWire(ed,()=>{tplFix(st.p);$('#tplC').innerHTML=tplCHtml(st.p);$('#tplX').innerHTML=tplXHtml(st.p);upd()});
  let npk=null;
  const closeDrop=()=>{document.querySelectorAll('.ndrop').forEach(x=>x.remove());document.querySelectorAll('.npick').forEach(x=>x.classList.remove('open'));npk=null};
  const openGrid=(k,max,btn)=>{const was=npk===k;closeDrop();if(was)return;npk=k;btn.classList.add('open');
    const used=(k==='n'||k.startsWith('x_'))?new Set():usedSecs(st.p,skip),oth=k==='a'?st.p.b:k==='b'?st.p.a:null;
    const dd=document.createElement('div');dd.className='ndrop';dd.innerHTML=Array.from({length:max},(_,i)=>`<button type="button" data-nv="${i+1}" class="${gv(k)===i+1?'on':''} ${used.has(i+1)?'used':''}">${i+1}</button>`).join('');
    btn.parentNode.appendChild(dd);const on=dd.querySelector('.on');if(on)dd.scrollTop=on.offsetTop-dd.clientHeight/2+on.offsetHeight/2;
    const br=btn.getBoundingClientRect(),sh=$('#sheet').getBoundingClientRect();if(sh.bottom-br.bottom<dd.offsetHeight+14&&br.top-sh.top>sh.bottom-br.bottom)dd.classList.add('up')};
  $('#sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.np&&!b.dataset.nv)if(npk&&!e.target.closest('.ndrop'))closeDrop();if(!b)return;const d=b.dataset;
    if(d.nm){st.mode=d.nm;$('#nmTpl').classList.toggle('hide',d.nm!=='tpl');$('#nmMan').classList.toggle('hide',d.nm!=='man');b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));if(d.nm==='man')setTimeout(()=>$('#fn').focus(),50);return}
    if(d.np)return openGrid(d.np,+d.max,b);
    if(d.nv){sv(npk,+d.nv);closeDrop();return upd()}
    if(b.id==='tpEdT'){const ed=$('#tpEd'),open=ed.classList.toggle('hide')===false;b.querySelector('span').textContent=t(open?'tpEditClose':'tpEdit');if(open)setTimeout(()=>ed.scrollIntoView({behavior:'smooth',block:'start'}),30);return}
    if(d.xr){const r=tplRows().find(x=>x.id===d.xr);if(!r)return;const on=tplVal(r,st.p)===d.xo;sv('x_'+d.xr,on?'':d.xo);b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',!on&&x===b));return upd()}
    if(d.tk)st.p.k=d.tk;else if(d.tu)st.p.u=d.tu;else if(d.tl!==undefined){st.p.lw=d.tl;st.p.late=!!d.tl}else return;
    b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));upd()},{signal:sheetLife.signal});
  return ()=>{if(st.mode==='tpl'){upd();D.set.tpl={...st.p};D.set.nameMode='tpl';return tplName(st.p)}D.set.nameMode='man';return $('#fn').value.trim()}}
/* the hall of a file: picked, typed, or taken automatically from your schedule (by the sections in the name) */
const profHalls=()=>[...new Set(profGet().slots.map(s=>String(s.hall||'').trim()).filter(Boolean))];
function hallPick(cur,auto){const hs=profHalls(),c=cur==null?'':String(cur);const opts=[...(auto&&hs.length?[['__auto',t('hAuto')]]:[]),...hs.map(h=>[h,t('uplHall')+' '+h]),['',t('hNone')]];
  const other=c&&c!=='__auto'&&!hs.includes(c)?c:'';
  return `<label>${t('uplHall')}</label><div class="cpk" id="hpk">${opts.map(([v,l])=>`<button type="button" class="cchip ${!other&&c===v?'on':''}" data-ph="${esc(v)}" dir="auto">${esc(l)}</button>`).join('')}<input class="f hoth" id="hOther" dir="auto" maxlength="12" inputmode="numeric" placeholder="${esc(t('hOther'))}" value="${esc(other)}"></div>`}
function wireHall(cur){const st={h:cur==null?'':String(cur)},box=$('#hpk'),inp=$('#hOther');if(inp.value)st.h=inp.value;
  box.addEventListener('click',e=>{const b=e.target.closest('[data-ph]');if(!b)return;st.h=b.dataset.ph;inp.value='';box.querySelectorAll('[data-ph]').forEach(x=>x.classList.toggle('on',x===b))});
  inp.addEventListener('input',()=>{const v=inp.value.trim();st.h=v;box.querySelectorAll('[data-ph]').forEach(x=>x.classList.toggle('on',!v&&x.dataset.ph===''))});
  return name=>{if(st.h==='__auto'){const r=slotFor({name});const sl=r&&r.i>-1?profGet().slots[r.i]:null;return sl?String(sl.hall||''):''}return String(st.h||'').replace(/[<>"]/g,'').trim()}}
/* pc: the category page the + was pressed on ('none' = no category); it is picked already */
function newFile(pc){
  fcLoad();const dc=pc==='none'?'':pc&&D.cats.some(c=>c.id===pc)?pc:curCat!=='all'&&curCat!=='none'&&D.cats.some(c=>c.id===curCat)?curCat:(D.cats.some(c=>c.id===D.set.lastCat)?D.set.lastCat:'');
  const h0=profHalls().length?'__auto':(D.set.lastHall||'');
  sheet(`<h2>${t('newTitle')}</h2><div class="sb">${nameBox(defName(),D.set.nameMode==='man'?'man':'tpl')}${hallPick(h0,true)}${catPick(dc)}<div class="meta" style="margin-top:8px">${t('modeNote',{m:t('m_'+D.set.mode)})}</div><div class="acts"><button class="btn pri" id="ok">${t('confirm')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  const getName=wireName(),getCat=wireCat(dc),getHall=wireHall(h0);
  const go=()=>{const n=getName();if(!n)return toast(t('nameEmpty'),'bad');const cc=getCat();if(D.files.some(f=>f.name===n&&sameCat(f,cc)))return toast(t('nameExists'),'bad');{const c=secClash(n,null,cc);if(c)return toast(secMsg(c),'bad')}
    const c=cc,hl=getHall(n);D.set.lastCat=c||'';if(hl)D.set.lastHall=hl;const f={id:uid(),name:n,cat:c,...(hl?{hall:hl}:{}),created:Date.now(),updated:Date.now(),records:[]};D.files.push(f);D.last=cur=f.id;save();$('#veil').classList.remove('on');view='preview';render();startScan()};
  $('#ok').onclick=go;$('#fn').onkeydown=e=>{if(e.key==='Enter')go()};
}
function renameFile(f){
  sheet(`<h2>${t('rename')}</h2><div class="sb">${nameBox(f.name,'man')}${hallPick(f.hall||'',false)}${catPick(catOf(f)?f.cat:'')}<div class="acts"><button class="btn pri" id="ok">${t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  const getName=wireName(f.id),getCat=wireCat(catOf(f)?f.cat:''),getHall=wireHall(f.hall||'');
  const go=async()=>{const n=getName();if(!n)return toast(t('nameEmpty'),'bad');const cid=getCat();if(D.files.some(x=>x!==f&&x.name===n&&sameCat(x,cid)))return toast(t('nameExists'),'bad');{const c=secClash(n,f,cid);if(c)return toast(secMsg(c),'bad')}const hl=getHall(n);const r=await fcMove(f,cid,n);if(r)return toast(fcMsg(r),'bad');f.name=n;f.cat=cid;if(hl)f.hall=hl;else delete f.hall;f.updated=Date.now();save();closeSheet();render();toast(t('renamed'),'ok')};
  $('#ok').onclick=go;$('#fn').onkeydown=e=>{if(e.key==='Enter')go()};
}
async function sendMany(ids){const fs=byDate().filter(f=>ids.includes(f.id)&&f.records.length);if(!fs.length)return toast(t('fileEmpty'),'bad');
  const tile=(k,g)=>`<span style="background:linear-gradient(${g})">${ic(k)}</span>`;
  sheet(`<h2>${t('sendManyT',{n:fmt(fs.length)})}</h2><div class="sb"><div class="meta" style="margin-top:8px">${fs.map(f=>esc(f.name)).join(' · ')}</div>
  <div class="sendg2"><button data-sm="share">${tile('send','#a98bff,#6a3df0')}${t('sendManyShare')}</button><button data-sm="save">${tile('dl','#3ddc84,#139a4b')}${t('sendManySave')}</button></div>
  <div class="acts"><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-sm]')?.dataset.sm;if(!k)return;try{await needX()}catch(err){}if(D.set.ext!=='csv'&&!window.XLSX)return toast(t('needNet'),'bad');
    const files=fs.map(f=>build(f));
    if(k==='save'){let n=0;for(const [b,nm] of files){if(window.RasdNative){if(RasdNative.saveFile(nm,await b64(b),b.type||'application/octet-stream'))n++}else{await saveFile(b,nm);n++}}closeSheet();return toast(t('savedN',{n:fmt(n)}),'ok')}
    if(window.RasdNative&&RasdNative.shareAdd){for(const [b,nm] of files)RasdNative.shareAdd(nm,await b64(b));RasdNative.shareGo(files[0][0].type||'application/octet-stream');closeSheet();return}
    try{const fl=files.map(([b,nm])=>new File([b],nm,{type:b.type}));if(navigator.canShare&&navigator.canShare({files:fl})){await navigator.share({files:fl});closeSheet();return}}catch(err){}
    for(const [b,nm] of files)await saveFile(b,nm);closeSheet()}}
function mergeFiles(ids){const fs=D.files.filter(f=>ids.has(f.id)).sort((a,b)=>a.created-b.created);if(fs.length<2)return toast(t('pick2'),'bad');
  let how='sum';
  sheet(`<h2>${t('mergeT')}</h2><div class="sb"><div class="meta" style="margin-top:10px">${fs.map(f=>esc(f.name)).join(' + ')}</div>${nameBox(t('mergedFrom')+' '+fs.map(f=>f.name).join(' + ').slice(0,60),'man')}
  <div class="acts"><button class="btn pri" id="ok">${t('confirm')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  const getName=wireName(new Set(ids));
  $('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-how]');if(!b)return;how=b.dataset.how;$('#sheet').querySelectorAll('[data-how]').forEach(x=>x.classList.toggle('on',x===b))},{signal:sheetLife.signal});
  $('#ok').onclick=()=>{const n=getName();if(!n)return toast(t('nameEmpty'),'bad');if(D.files.some(f=>f.name===n))return toast(t('nameExists'),'bad');{const c=secClash(n,new Set(sel));if(c)return toast(secMsg(c),'bad')}
    const key=r=>(r.nm?'n:'+r.code.toLowerCase():r.code)+(r.serial?'|'+r.serial:''),seen=new Map();
    for(const f of fs)for(const r of f.records){const k=key(r);(seen.get(k)||seen.set(k,[]).get(k)).push({f,r})}
    const dups=[...seen.values()].filter(a=>a.length>1);
    const doMerge=async()=>{const map=new Map();
      for(const f of fs)for(const r of [...f.records].sort((a,b)=>a.t-b.t)){const k=key(r),o=map.get(k);if(!o)map.set(k,{...r,id:uid()});else if((r.qty??-Infinity)>(o.qty??-Infinity))map.set(k,{...r,id:o.id})}
      const nf={id:uid(),name:n,cat:fs[0].cat||null,created:Date.now(),updated:Date.now(),records:[...map.values()]};
      /* a shared category: claim the merged file's codes. A code still held by one of the merged files stays theirs
         (it moves over when that file is deleted); one in someone else's file is left out */
      if(fcOn(nf.cat)&&D.set.mode!=='sn'){const r=await fcClaimAll(nf);if(r.net){fcFreeAll(nf);return toast(t('fcNeedNet'),'bad')}const ids=new Set(fs.map(f=>f.id)),bad=new Set(r.dups.filter(d=>!ids.has(d.x&&d.x.fid)).map(d=>d.c));if(bad.size){nf.records=nf.records.filter(x=>x.nm||!bad.has(x.code));toast(t('fcImpDup',{n:fmt(bad.size)}),'bad')}}
      D.files.push(nf);D.last=cur=nf.id;selMode=false;sel.clear();save();closeSheet();view='preview';render();toast(t('merged',{n:fmt(nf.records.length)}),'ok')};
    if(!dups.length)return doMerge();
    sheet(`<h2>${ic('warn')} ${t('dupMT')} <span class="rqn">${fmt(dups.length)}</span></h2><div class="sb"><div class="meta" style="margin-top:8px">${t('dupMSub')}</div>
    ${dups.map(a=>{const hi=Math.max(...a.map(x=>x.r.qty??-Infinity));return `<div class="duprow"><div class="g"><b ${a[0].r.nm?'dir="auto" style="font-family:inherit"':''}>${esc(a[0].r.code)}</b>${a.map(x=>`<small class="dupf"><span dir="ltr">${esc(x.f.name)}</span><b>${fmt(x.r.qty)}</b></small>`).join('')}</div><span class="hi">${t('keepHi',{q:fmt(hi)})}</span></div>`}).join('')}
    <div class="acts"><button class="btn pri" id="dOk">${t('dupMOk')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');$('#dOk').onclick=doMerge}}
/* imported Excel files are read in a throw-away worker (a bad file can't affect the app; 20 s limit) */
function xlRead(buf){return new Promise((ok,no)=>{let w;try{w=new Worker('lib/xlsx-read-worker.js')}catch(e){return no(e)}
  const tm=setTimeout(()=>{w.terminate();no(new Error('timeout'))},20000);
  w.onmessage=e=>{clearTimeout(tm);w.terminate();e.data&&e.data.ok?ok(e.data.rows):no(new Error('read'))};w.onerror=e=>{clearTimeout(tm);w.terminate();no(e)};w.postMessage(buf,[buf])})}
async function importFile(file,cat,many){
  try{const rows=(await xlRead(await file.arrayBuffer())).filter(r=>r.some(c=>String(c).trim()!==''));
    if(!rows.length)throw 0;
    /* the name cell an exported file carries: it stays the file's name, and is not a column to read */
    const who=rows[0].map(c=>String(c).trim()).find(c=>/^(م\.|Eng\.)\s/.test(c))||'';
    const head=rows[0].map(c=>String(c).trim()===who&&who?'':String(c).trim().toLowerCase());const find=re=>head.findIndex(h=>re.test(h));
    const isHead=head.some(h=>/كود|code|barcode|كمية|qty|quantity|سعر|price/.test(h));
    let ci=find(/الكود|^كود|code|barcode/),qi=find(/كمية|qty|quantity|amount/),pi=find(/سعر|price/),si=find(/سيريال|serial/),ni=find(/وصف|desc|note|اسم الصنف|item/);
    if(ci<0){ci=0;if(!isHead&&rows[0].length>1&&/^\d+$/.test(String(rows[0][0]))&&!/^\d+$/.test(String(rows[0][1])))ci=1}
    const map=new Map();const now=Date.now();const hi=new Map(),dup=new Set();
    rows.slice(isHead?1:0).forEach((r,i)=>{const code=String(r[ci]??'').trim();if(!code)return;const q=qi>=0?num(r[qi]):1;const pr=pi>=0?num(r[pi]):null;const sr=si>=0?String(r[si]).trim():'';const k=code+(sr?'|'+sr:'');
      const nq=qi>=0&&q!=null&&!isNaN(q)?q:null;
      const o=map.get(k);if(o){if(qi<0){o.qty=(o.qty||0)+(isNaN(q)||q==null?1:q);return}
        dup.add(k);if(nq!=null&&(!hi.has(k)||nq>hi.get(k))){hi.set(k,nq);o.qty=nq}return}
      if(nq!=null)hi.set(k,nq);
      map.set(k,{id:uid(),code,qty:isNaN(q)||q==null?1:q,price:pr==null||isNaN(pr)?null:pr,serial:sr,note:ni>=0?String(r[ni]).trim():'',t:now+i})});
    dup.forEach(k=>{if(!hi.has(k))map.get(k).qty=null});
    if(!map.size)throw 0;
    let base=file.name.replace(/\.[^.]+$/,'')||t('imp'),name=base,k=2;while(D.files.some(f=>f.name===name))name=base+' ('+(k++)+')';
    const nf={id:uid(),name,cat:cat||null,...(who?{ta:who}:{}),created:now,updated:now,records:[...map.values()]};
    /* a shared category: every code is claimed first; codes in someone else's file are left out */
    if(fcOn(nf.cat)&&D.set.mode!=='sn'){const r=await fcClaimAll(nf);if(r.net){fcFreeAll(nf);toast(t('fcNeedNet'),'bad');return 0}if(r.dups.length){const bad=new Set(r.dups.map(d=>d.c));nf.records=nf.records.filter(x=>!bad.has(x.code));toast(t('fcImpDup',{n:fmt(bad.size)}),'bad')}}
    D.files.push(nf);if(!many){D.last=cur=nf.id;save();view='preview';q='';render();scrollTo(0,0);toast(t('impOk',{n:fmt(nf.records.length)}),'ok')}return nf.records.length}
  catch(e){if(!many)toast(t('impBad'),'bad');return 0}}
let impCat=null;
async function importMany(files){files=[...files].filter(f=>/\.(xlsx|xls|csv)$/i.test(f.name));if(!files.length)return toast(t('impNone'),'bad');
  if(files.length===1)return importFile(files[0],impCat);
  toast(t('reading'));let n=0,c=0;for(const f of files){const k=await importFile(f,impCat,true);if(k){n++;c+=k}}
  save();curCat=impCat||'none';if(!D.cats.length)curCat='all';view='browse';gq='';render();scrollTo(0,0);toast(n?t('impMany',{n:fmt(n),c:fmt(c)}):t('impNone'),n?'ok':'bad')}
$('#impIn').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)importMany(fs)};
$('#dirIn').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)importMany(fs)};
document.addEventListener('change',e=>{if(!e.target||e.target.id!=='shUpIn')return;const f=e.target.files[0];e.target.value='';if(f)shUpFile(f)});
window.__folderFiles=(list)=>{if(!list)return;try{const files=list.map(o=>{const bin=atob(o.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new File([u],o.name)});if(!files.length)return toast(t('impNone'),'bad');importMany(files)}catch(e){toast(t('impBad'),'bad')}};
function impSheet(){const dc=curCat!=='all'&&curCat!=='none'&&D.cats.some(c=>c.id===curCat)?curCat:'';
  const big=(k,g)=>`<svg viewBox="0 0 72 72"><rect x="6" y="6" width="60" height="60" rx="18" fill="url(#${g})"/><svg x="20" y="20" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg></svg>`;
  sheet(`<h2>${t('impT')}</h2><div class="sb">${catPick(dc)}<div class="sendg" style="grid-template-columns:1fr 1fr"><button data-imp="files">${big('file','gGreen')}${t('impFiles')}<small class="meta" style="font-weight:400;white-space:normal">${t('impFilesSub')}</small></button><button data-imp="folder">${big('folder','gAmber')}${t('impFolder')}<small class="meta" style="font-weight:400;white-space:normal">${t('impFolderSub')}</small></button></div>
  <button class="btn full" style="margin-top:10px" data-act="close">${t('cancel')}</button></div>`);
  const getCat=wireCat(dc);
  $('#sheet').addEventListener('click',e=>{const b=e.target.closest('[data-imp]');if(!b)return;impCat=getCat();$('#veil').classList.remove('on');
    if(b.dataset.imp==='files')return $('#impIn').click();
    if(window.RasdNative&&RasdNative.pickFolder)return RasdNative.pickFolder();
    if('webkitdirectory' in document.createElement('input'))return $('#dirIn').click();toast(t('folderNA'),'bad')},{signal:sheetLife.signal})}
function delFile(f){confirmBox(t('delFileQ',{n:esc(f.name)}),t('delFile'),()=>{if(fcOn(f.cat))fcFreeAll(f);D.files=D.files.filter(x=>x!==f);if(D.last===f.id)D.last=byDate()[0]?.id||null;if(cur===f.id)cur=null;save();render();toast(t('deleted'))})}

/* shared categories for regular files: only the admin creates them, every member gets them.
   A code can sit in one file per shared category and name group: the first 3 parts of the file name
   (kind with its number like CW1, university, status). The section part doesn't count, so
   "CW1 KNU Sec 1,2" and "CW1 KNU Sec 3,4" share codes, while CW1/CW2, KNU/KFS or Late/on time don't.
   A name outside the template is its own group (the whole name, case and extra spaces ignored).
   The block is only between different people: the same person may have the code in two of his own files,
   and a code held by someone who was taken off the category's list blocks nobody (it can be taken over). */
const fcOn=cid=>{const c=cid&&D.cats.find(x=>x.id===cid);return !!(c&&c.shared)};
function fcGrp(name){const x=nmMatch(name);return x?{k:x.k+x.n,u:x.u,lw:x.lw,g:x.k+x.n+'|'+x.u+'|'+x.lw}:{k:'',u:'',lw:'',g:'~'+String(name||'').trim().replace(/\s+/g,' ').toLowerCase()}}
function fcKeyOf(cid,code,name){return shId([cid,code,fcGrp(name).g].join('|'))}
/* the key used up to 1.4.13 (CW/HW only, and the category's fixed uni and status); kept only to free old claims */
function fcKeyOld(cid,code,name){const c=D.cats.find(x=>x.id===cid)||{},p=pName(name)||{};return shId([cid,code,p.k||'',c.uni||'',c.st||''].join('|'))}
function fcCodes(f){return [...new Set(f.records.filter(r=>!r.nm).map(r=>r.code))]}
/* the claim also keeps the grade and the time of the record, for whoever scans the same code later */
function fcMeta(f,cid,name,code,qty){const g=fcGrp(name),p=pName(name)||{},me=accMe(),rec=(f.records||[]).find(r=>!r.nm&&r.code===code),q=qty!==undefined?qty:rec&&rec.qty,at=rec?rec.t:Date.now();return {cat:cid,code,k:g.k,uni:g.u,st:g.lw,fid:f.id,name,by:me.e,ta:engName(profGet().ta),hall:f.hall||'',sec:p.sec||'',...(Number.isFinite(q)?{q}:{}),...(Number.isInteger(at)?{t:at}:{})}}
/* x is held by me (any of my files) */
const fcSame=x=>String(x&&x.by||'').toLowerCase()===String((accMe()||{}).e||'').toLowerCase();
/* the holder of x still counts: he is on the category's list, or he is the admin. An unknown category counts (safe side) */
async function fcHeld(x){const c=D.cats.find(y=>y.id===x.cat),by=String(x.by||'').toLowerCase();if(!c||!Array.isArray(c.who))return true;
  if(c.who.some(e=>String(e).toLowerCase()===by))return true;return (await sha(by))===ADM}
/* does the claim x stop file fid from recording its code? */
async function fcBlocks(x,fid){return !!x&&x.fid!==fid&&!fcSame(x)&&await fcHeld(x)}
/* the claim follows my newest record of the code (so it carries that grade and time), also when an older file of mine holds it;
   an older record leaves it as it is; a removed member's claim is taken over */
async function fcTake(fx,key,meta){const ref=fx.fs.doc(fx.db,'rasd_fcodes',key);return fx.fs.runTransaction(fx.db,async tx=>{const d=await tx.get(ref);if(d.exists()&&d.data().fid!==meta.fid){const x=d.data();if(fcSame(x)){if(!((meta.t||0)>(x.t||0)))return {ok:1,mine:1}}else if(await fcHeld(x))return {dup:x}}tx.set(ref,{...meta,at:fx.fs.serverTimestamp()});return {ok:1}})}
/* claims every code of f; returns {dups:[{c,x}]} or {net:1}. A code another file holds is left out of the claims and listed */
async function fcClaimAll(f){let fx;try{fx=await fbUser()}catch(e){return {net:1}}const dups=[];
  for(const c of fcCodes(f)){let r;try{r=await fcTake(fx,fcKeyOf(f.cat,c,f.name),fcMeta(f,f.cat,f.name,c))}catch(e){return {net:1}}if(!r.ok)dups.push({c,x:r.dup})}
  return {dups}}
/* when a claim is freed, another local file of this user may hold the same code in the same group (a merged file): it takes the claim over */
async function fcHand(fx,key,fid){for(const y of D.files){if(y.id===fid||!fcOn(y.cat))continue;const c=fcCodes(y).find(c=>fcKeyOf(y.cat,c,y.name)===key);if(c!=null){try{await fcTake(fx,key,fcMeta(y,y.cat,y.name,c))}catch(e){}return}}}
/* prev is given when an admin edits a category: a failed save puts the old values back instead of removing it.
   A save is remembered until the server confirms it: if the app is closed while the net is down it is sent again (again=true) */
const fcFly={};
function fcMark(id,on){const l=(LS.get('rasd_fcpend')||[]).filter(x=>x!==id);if(on)l.push(id);LS.set('rasd_fcpend',l)}
async function fcPut(c,prev,again){fcMark(c.id,true);fcFly[c.id]=(fcFly[c.id]||0)+1;const slow=again?0:setTimeout(()=>toast(t('fcPend'),'bad'),8000);
  const done=()=>{clearTimeout(slow);return !--fcFly[c.id]};
  try{const fx=await fbUser();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_fcats',c.id),{name:c.name,uni:c.uni,st:c.st,who:c.who||[],...(c.parts?{parts:c.parts}:{}),by:accMe().e,at:fx.fs.serverTimestamp()});if(done()){fcMark(c.id,false);if((c.who||[]).length)toast(t('fcSaved'),'ok')}}
  catch(e){const last=done();if(again)return;if(last)fcMark(c.id,false);if(prev){Object.assign(c,prev);save();render();toast(t('fcNeedNet'),'bad');return}D.cats=D.cats.filter(x=>x!==c);if(curCat===c.id)curCat='all';save();render();toast(t('fcNeedNet'),'bad')}}
function fcResend(){if(!isAdm())return;for(const id of LS.get('rasd_fcpend')||[]){const c=D.cats.find(x=>x.id===id&&x.shared);if(!c)fcMark(id,false);else if(!fcFly[id])fcPut(c,null,true)}}
/* puts the server's shared categories into this phone's list; says whether anything changed.
   live = the answer came from the server, so a category missing from it was really taken away */
function fcApply(docs,live){let ch=false;const got=new Set(docs.map(d=>d.id)),mine=isAdm()?LS.get('rasd_fcpend')||[]:[];
  for(const d of docs){if(mine.includes(d.id))continue;const x=d.data(),who=Array.isArray(x.who)?x.who:[];let c=D.cats.find(y=>y.id===d.id);if(!c){c={id:d.id,name:x.name,color:CATC[D.cats.length%CATC.length]};D.cats.push(c);ch=true}
    const xp=catParts(x.parts),kp=xp&&catBuild(xp)===x.name?xp:null;if(c.name!==x.name||c.uni!==x.uni||c.st!==x.st||!c.shared||JSON.stringify(c.who||[])!==JSON.stringify(who)||JSON.stringify(c.parts||null)!==JSON.stringify(kp)){Object.assign(c,{name:x.name,uni:x.uni,st:x.st,who,shared:true});if(kp)c.parts=kp;else delete c.parts;ch=true}}
  /* a member who is no longer listed loses the category from his list; its files keep their link, so a new listing brings them back */
  if(!isAdm()&&live){const n=D.cats.length;D.cats=D.cats.filter(c=>!c.shared||got.has(c.id));if(D.cats.length!==n){ch=true;if(curCat!=='all'&&curCat!=='none'&&!D.cats.some(c=>c.id===curCat))curCat='all'}}
  return ch}
/* redraws the two file screens under the user's hands: the search text, the cursor and the scroll stay */
function fcRedraw(){if((view!=='cont'&&view!=='browse')||selMode)return;const a=document.activeElement,id=a&&(a.id==='fq'||a.id==='gq')?a.id:'',v=($('#fq')||{}).value||'',y=scrollY;render();
  const f=$('#fq');if(f&&v){f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))}const n=id&&$('#'+id);if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}scrollTo(0,y)}
const fcQuery=(fx,me)=>{const col=fx.fs.collection(fx.db,'rasd_fcats');return isAdm()?col:fx.fs.query(col,fx.fs.where('who','array-contains',me))};
/* live: a category the admin shares (or changes, or takes back) reaches an open app at once */
let fcUnsub=null,fcBusy=false,fcTimer=0;
function fcStop(){clearTimeout(fcTimer);if(fcUnsub){fcUnsub();fcUnsub=null}}
function fcRetry(ms){clearTimeout(fcTimer);fcTimer=setTimeout(fcWatch,ms)}
async function fcWatch(){if(!accMe()||!appOn||fcUnsub||fcBusy)return;fcBusy=true;clearTimeout(fcTimer);const me=String(accMe().e||'').toLowerCase();
  const fail=e=>{fcUnsub=null;fcRetry(e&&e.code==='permission-denied'?60000:15000)};
  try{const fx=await fbUser();if(!fcUnsub&&appOn&&fx.fs.onSnapshot){fcResend();fcUnsub=fx.fs.onSnapshot(fcQuery(fx,me),{includeMetadataChanges:true},sn=>{if(!accMe()||String(accMe().e||'').toLowerCase()!==me)return;if(fcApply(sn.docs,!sn.metadata.fromCache)){save();fcRedraw()}},fail)}}catch(e){fail(e)}finally{fcBusy=false}}
window.addEventListener('online',()=>fcWatch());
/* the admin reads every shared category; a member reads only the ones whose list has his email (the rules allow nothing else) */
async function fcLoad(){if(!accMe())return;try{const fx=await fbUser(),me=String(accMe().e||'').toLowerCase();
  const q=await fx.fs.getDocs(fcQuery(fx,me)),ch=fcApply(q.docs,!(q.metadata&&q.metadata.fromCache));
  const fp=LS.get('rasd_fcfree')||[];if(fp.length){const left=[];for(const p of fp){try{const ref=fx.fs.doc(fx.db,'rasd_fcodes',p.key),d=await fx.fs.getDoc(ref);if(d.exists()&&d.data().fid===p.fid){await fx.fs.deleteDoc(ref);await fcHand(fx,p.key,p.fid)}}catch(e){left.push(p)}}LS.set('rasd_fcfree',left)}
  /* once per device after 1.4.14: claim this device's shared codes under the new key. The old claims stay
     (and are freed with their codes), so members still on an older version keep their old check */
  for(const p of LS.get('rasd_fcq')||[]){const f=D.files.find(y=>y.id===p.fid);if(f&&f.records.some(r=>!r.nm&&r.code===p.code))await fcQty(f,p.code)}
  /* once per device after 1.6.5 the own claims are written again, so that each carries its grade and time */
  if(LS.get('rasd_fckv')!==4&&D.set.mode!=='sn'){let ok=true;for(const f of D.files){if(!fcOn(f.cat))continue;for(const c of fcCodes(f)){try{await fcTake(fx,fcKeyOf(f.cat,c,f.name),fcMeta(f,f.cat,f.name,c))}catch(e){ok=false}}}if(ok)LS.set('rasd_fckv',4)}
  if(ch){save();fcRedraw()}}catch(e){}}
/* a code in a shared category: the grade box does not wait for the server. A quick answer (a quarter of a second) is
   used before anything shows; a later "taken" swaps the open box for the duplicate one, and saving checks again anyway */
async function fcAsk(f,code){try{const fx=await fbUser(),d=await fx.fs.getDoc(fx.fs.doc(fx.db,'rasd_fcodes',fcKeyOf(f.cat,code,f.name)));return d.exists()&&await fcBlocks(d.data(),f.id)?{dup:d.data()}:{ok:1}}catch(e){return {net:1}}}
function fcSeen(f,code){const ask=fcAsk(f,code),auto=!fields().length;
  const answer=(a,box)=>{/* the box already saved or closed: the check made on saving speaks */
    if(box&&!(box.isConnected&&$('#veil').classList.contains('on')))return;
    if(a.ok){if(!box)scanNext(code);return}
    if(box)closeSheet();
    if(a.net){beep('err');toast(t('fcNeedNet'),'bad');return resumeSoon(1500)}
    beep(true);if(scanning){flash('dup');setLast(code,a.dup.q,'dup')}pause();fcDupBox(code,a.dup)};
  return (auto?ask:Promise.race([ask,new Promise(r=>setTimeout(r,250))])).then(a=>{if(a)return answer(a);scanNext(code);const box=$('#ec');return ask.then(b=>answer(b,box))})}
async function fcClaim(f,rec){const fail=r=>{if(!D.files.includes(f))return;f.records=f.records.filter(x=>x!==rec);save();render();updScan();beep(r&&r.dup?true:'err');if(r&&r.dup)fcDupBox(rec.code,r.dup);else toast(t('fcNeedNet'),'bad')};
  try{const fx=await fbUser(),r=await fcTake(fx,fcKeyOf(f.cat,rec.code,f.name),fcMeta(f,f.cat,f.name,rec.code));if(!r.ok)fail(r)}catch(e){fail(null)}}
/* a grade changed after its code was claimed: the claim follows; kept for later when there is no net */
async function fcQty(f,code){if(D.set.mode==='sn'||!fcOn(f.cat))return;const q=()=>(LS.get('rasd_fcq')||[]).filter(p=>!(p.fid===f.id&&p.code===code));
  try{const fx=await fbUser();await fcTake(fx,fcKeyOf(f.cat,code,f.name),fcMeta(f,f.cat,f.name,code));LS.set('rasd_fcq',q())}catch(e){LS.set('rasd_fcq',[...q(),{fid:f.id,code}])}}
function fcFreeKey(key,fid){(async()=>{try{const fx=await fbUser(),ref=fx.fs.doc(fx.db,'rasd_fcodes',key);const d=await fx.fs.getDoc(ref);if(d.exists()&&d.data().fid===fid){await fx.fs.deleteDoc(ref);await fcHand(fx,key,fid)}}catch(e){const q=LS.get('rasd_fcfree')||[];if(!q.some(p=>p.key===key&&p.fid===fid))LS.set('rasd_fcfree',[...q,{key,fid}])}})()}
function fcFree(f,code){fcFreeKey(fcKeyOf(f.cat,code,f.name),f.id);const o=fcKeyOld(f.cat,code,f.name);if(o!==fcKeyOf(f.cat,code,f.name))fcFreeKey(o,f.id)}
function fcFreeAll(f){fcCodes(f).forEach(c=>fcFree(f,c))}
async function fcMove(f,cid,name){const was=fcOn(f.cat),now=fcOn(cid),cs=fcCodes(f);
  const oldK=was?cs.map(c=>fcKeyOf(f.cat,c,f.name)):[],newK=now?cs.map(c=>fcKeyOf(cid,c,name)):[];
  if(!oldK.length&&!newK.length)return null;
  if(oldK.length===newK.length&&oldK.every((k,i)=>k===newK[i]))return null;
  let fx;try{fx=await fbUser();for(const k of newK){const d=await fx.fs.getDoc(fx.fs.doc(fx.db,'rasd_fcodes',k));if(d.exists()&&await fcBlocks(d.data(),f.id))return {dup:d.data()}}}catch(e){return {net:1}}
  for(const k of oldK)if(!newK.includes(k))fcFreeKey(k,f.id);
  if(was)for(const c of cs){const o=fcKeyOld(f.cat,c,f.name);if(!newK.includes(o))fcFreeKey(o,f.id)}
  for(let i=0;i<newK.length;i++){let r;try{r=await fcTake(fx,newK[i],fcMeta(f,cid,name,cs[i]))}catch(e){return {net:1}}if(!r.ok)return r}
  return null}
function fcDupBox(code,x){const at=x.t||(x.at&&x.at.toMillis?x.at.toMillis():0);sheet(`<h2 class="w">${ic('warn')} ${t('fcDupT')}</h2><div class="sb"><div class="dup"><div class="code mono" dir="auto">${esc(code)}</div><dl class="kv"><dt>${t('fcDupWho')}</dt><dd dir="auto">${esc(taShown(x))}</dd>${at?`<dt>${t('fcDupAt')}</dt><dd dir="auto">${esc(when(at))}</dd>`:''}<dt>${t('shGrade')}</dt><dd class="big">${x.q!=null?esc(fmt(x.q)):'—'}</dd><dt>${t('fcDupFile')}</dt><dd dir="auto">${esc(x.name||'')}</dd></dl></div><button class="btn full" style="margin-top:8px" data-act="close">${t('keep')}</button></div>`)}
const fcMsg=r=>r.net?t('fcNeedNet'):t('fcMoveBad');
Object.assign(T.ar,{delSharedQ:'هيتمسح التصنيف «{n}» عند كل الناس، والملفات اللي فيه هتفضل على تليفون كل واحد من غير تصنيف.'});Object.assign(T.en,{delSharedQ:'Category “{n}” will be deleted for everyone. Its files stay on each phone, without a category.'});
Object.assign(T.ar,{fcAdminOnly:'بس الأدمن يقدر يضيف كاتيجوري جديدة',fcNeedNet:'محتاج نت عشان نتأكد إن الكود ده مش متسجل قبل كده',fcDupT:'الكود ده اتسجل قبل كده',fcDupFile:'في الملف',fcDupWho:'اللي سجله',fcMoveBad:'الكود ده متسجل في ملف تاني في الكاتيجوري دي، فالتغيير ما اتعملش',fcUniL:'الجامعة',fcStL:'الحالة',fcStEmp:'فاضية',fcStLate:'متأخرة',fcStNr:'مش متسجلة',fcShared:'مشتركة'});
Object.assign(T.ar,{catSubj:'اسم المادة',catLvl:'الليفل',catTerm:'الترم',catYear:'السنة',catWho:'مين يشوف الكاتيجوري دي',catWhoSub:'الأدمن بيشوفها دايماً. اللي تختارهم من قايمة المسموح لهم بس هم اللي هيشوفوها كمان.',catNoPeople:'مفيش حد في قايمة المسموح لهم لسه',catEdit:'تعديل الكاتيجوري'});
Object.assign(T.en,{fcAdminOnly:'Only the admin can add a new category',fcNeedNet:'Internet is needed to check this code is not already recorded',fcDupT:'This code is already recorded',fcDupFile:'In file',fcDupWho:'Recorded by',fcMoveBad:'This code is in another file in that category, so the change was not made',fcUniL:'University',fcStL:'Status',fcStEmp:'Empty',fcStLate:'Late',fcStNr:'Not recorded',fcShared:'Shared'});
Object.assign(T.en,{catSubj:'Subject',catLvl:'Level',catTerm:'Term',catYear:'Year',catWho:'Who can see this category',catWhoSub:'The admin always sees it. Only the people you pick from the allowed list see it too.',catNoPeople:'No one is on the allowed list yet',catEdit:'Edit category'});
