// Rasd: Scanning: codes, grades, the camera and the barcode reader, battery saver, typing a code by hand
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
/* records */
function handleCode(code,fromScan){
  if(shMode){code=String(code||'').trim();if(!code)return;return shEntry(code,fromScan)}
  if(findMode){code=String(code||'').trim();if(!code)return;beep(false);if(scanning)flash('hit');return setTimeout(()=>finishFind(code),250)}
  const f=F();code=String(code||'').trim();if(!f||!code)return;
  if(fromScan)showLast(code);
  if(D.set.mode!=='sn'){const ex=f.records.find(r=>r.code===code&&!r.nm);if(ex){beep(true);if(scanning){flash('dup');setLast(code,ex.qty,'dup')}return dupBox(ex)}}
  if(fcOn(f.cat)&&D.set.mode!=='sn')return fcSeen(f,code);
  scanNext(code)
}
function scanNext(code){beep(false);if(scanning)flash('hit');
  if(!fields().length){addRec({code,qty:1});showLast(code,1);toast(t('savedOk'),'ok');return resumeSoon(D.set.delay*1000)}
  entryForm(code);
}
function addRec(o){const f=F(),rec={id:uid(),...(o.nm?{nm:1}:{}),code:o.code,qty:o.qty??1,price:o.price??null,serial:o.serial||'',note:o.note||'',t:Date.now()};f.records.push(rec);f.updated=Date.now();D.last=f.id;save();updScan();if(!scanning)render();if(!o.nm&&D.set.mode!=='sn'&&fcOn(f.cat))fcClaim(f,rec)}
function entryForm(code,rec){
  const f=F(),editing=!!rec;
  const fl=editing?[...new Set(['qty',...fields(),...(rec.price!=null?['price']:[]),...(rec.serial?['serial']:[]),...(rec.note?['note']:[])])]:fields();
  const isN=!!(rec&&rec.nm);sheet(`<h2>${editing?t('editRec'):t('scanCode')}</h2><div class="sb"><label for="ec">${isN?t('nmName'):t('code')}</label><input class="f ${isN?'':'mono'}" id="ec" ${isN?'dir="auto"':''} value="${esc(code)}" ${editing?'':'readonly'}>
  ${fl.map((k,i)=>`<label for="e_${k}">${t(k)}${k==='qty'?`<button type="button" class="qdef" id="qDef">${t('qDef')}</button>`:''}</label><input class="f ${k==='serial'?'mono':''}" id="e_${k}" ${k==='qty'||k==='price'?'inputmode="decimal"':''} value="${esc(rec?rec[k]??'':k==='qty'?(D.set.defQty??'1'):'')}" ${i===0&&!(k==='qty'&&!editing)?'autofocus':''}>${k==='qty'?qChips(rec?rec.qty:null):''}`).join('')}
  <div class="acts"><button class="btn pri" id="eSave">${t('save')}</button>${editing?`<button class="btn bad" id="eDel">${t('del')}</button>`:`<button class="btn" data-act="close">${t('cancel')}</button>`}</div></div>`);
  $('#veil').classList.add('top');
  const go=async()=>{
    const o={code:$('#ec').value.trim()};if(!o.code)return toast(t('emptyCode'),'bad');
    for(const k of fl){const v=$('#e_'+k).value;if(k==='qty'||k==='price'){const n=num(v);if(v.trim()!==''&&(n==null||isNaN(n)))return toast(t('mustNum',{f:t(k)}),'bad');o[k]=n}else o[k]=v.trim()}
    if(fl.includes('qty')&&o.qty==null)return toast(t('enterQty'),'bad');
    if(D.set.mode==='sn'&&!editing&&!o.serial)return toast(t('enterSerial'),'bad');
    const clash=f.records.find(r=>r!==rec&&!r.nm===!isN&&(isN?r.code.toLowerCase()===o.code.toLowerCase():r.code===o.code&&(D.set.mode!=='sn'||r.serial===o.serial)));
    if(clash){beep(true);return dupBox(clash)}
    if(editing){const was=rec.code,wasQ=rec.qty,fc=!isN&&o.code!==was&&D.set.mode!=='sn'&&fcOn(f.cat);
      /* a changed code in a shared category is checked and claimed first, then the old one is freed */
      if(fc){let r;try{const fx=await fbUser();r=await fcTake(fx,fcKeyOf(f.cat,o.code,f.name),fcMeta(f,f.cat,f.name,o.code,'qty' in o?o.qty:rec.qty))}catch(e){return toast(t('fcNeedNet'),'bad')}if(!r.ok){beep(true);return fcDupBox(o.code,r.dup)}}
      Object.assign(rec,o);f.updated=Date.now();save();if(!isN&&(rec.qty!==wasQ||fc))fcQty(f,rec.code);if(fc&&!f.records.some(r=>!r.nm&&r.code===was))fcFree(f,was);closeSheet();render();updScan();toast(t('edited'),'ok');cheer(o.qty)}
    else{addRec(o);showLast(o.code,o.qty);closeSheet();toast(t('savedOk'),'ok');cheer(o.qty)}
  };
  $('#eSave').onclick=go;
  $('#sheet').onkeydown=e=>{if(e.key==='Enter'){const ins=[...$('#sheet').querySelectorAll('input:not([readonly])')],i=ins.indexOf(e.target);if(i>-1&&i<ins.length-1)ins[i+1].focus();else go()}};
  if(editing)$('#eDel').onclick=()=>delRec(rec);
  wireQ(go);
}
const QV=Array.from({length:19},(_,i)=>1+i*.5);
/* grade colours: 10 is gold with a star, then green → yellow → orange → red down to 1 */
const qHue=v=>Math.round(Math.max(0,Math.min(1,(v-1)/8.5))*125);
const qChips=cur=>`<div class="qchips">${QV.map(v=>v>=10?`<button type="button" data-qv="${v}" class="qgold ${cur===v?'on':''}">★ ${fmt(v)}</button>`:`<button type="button" data-qv="${v}" class="${cur===v?'on':''}" style="--qh:${qHue(v)}">${fmt(v)}</button>`).join('')}</div>`;
let qGo=null;
function wireQ(go){qGo=go}
document.addEventListener('click',e=>{const b=e.target.closest('#sheet [data-qv],#sheet #qDef');if(!b)return;const q=$('#e_qty')||$('#mq');if(!q)return;e.stopPropagation();
  if(b.dataset.qv){q.value=b.dataset.qv;const g=qGo;if(g)g();return}
  const v=q.value.trim(),n=num(v);if(v===''||n==null||isNaN(n))return toast(t('mustNum',{f:t('qty')}),'bad');D.set.defQty=v;save();toast(t('qDefOk',{q:fmt(n)}),'ok')},true);
function delRec(rec){const f=F();confirmBox(t('delRecQ',{c:`<b class="mono">${esc(rec.code)}</b>`,q:fmt(rec.qty)}),t('del'),()=>{const ix=f.records.indexOf(rec);f.records=f.records.filter(r=>r!==rec);f.updated=Date.now();save();const freed=!rec.nm&&fcOn(f.cat)&&!f.records.some(r=>!r.nm&&r.code===rec.code);if(freed)fcFree(f,rec.code);render();updScan();
  undoShow(t('undoDel',{c:rec.code}),()=>{if(!D.files.includes(f)||f.records.includes(rec))return;f.records.splice(Math.max(0,Math.min(ix,f.records.length)),0,rec);f.updated=Date.now();save();if(freed&&D.set.mode!=='sn')fcClaim(f,rec);if(view==='preview'||scanning)render();updScan();toast(t('undone'),'ok')})})}
/* "already scanned": a one-line title, the code, then the grade beside when (and who) */
const dupHead=title=>`<h2 class="dupH"><i>${ic('warn')}</i><span>${title}</span></h2>`;
const dupCard=(code,mono,q,rows)=>`<div class="dup"><div class="code${mono?' mono':''}" dir="auto">${esc(code)}</div><div class="dupG"><div class="dupQ"><b dir="ltr">${q}</b><small>${t('shGrade')}</small></div><dl class="kv">${rows}</dl></div></div>`;
function dupBox(ex){
  const rows=`<dt>${t('scannedAt')}</dt><dd dir="auto">${esc(when(ex.t))}</dd>${ex.price!=null?`<dt>${t('price')}</dt><dd>${fmt(ex.price)}</dd>`:''}${ex.serial?`<dt>${t('serial')}</dt><dd class="mono">${esc(ex.serial)}</dd>`:''}${ex.note?`<dt>${t('note')}</dt><dd dir="auto">${esc(ex.note)}</dd>`:''}`;
  sheet(`${dupHead(ex.nm?t('nameDupT'):t('dupTitle'))}<div class="sb">${dupCard(ex.code,!ex.nm,ex.qty==null?'—':fmt(ex.qty),rows)}
  <div class="dupA"><button class="btn warn" id="xEdit">${ic('edit')} ${t('dupGEdit')}</button><button class="btn bad" id="xDel">${ic('x')} ${t('delIt')}</button></div>
  <button class="btn full" data-act="close">${t('keep')}</button></div>`);
  $('#xEdit').onclick=()=>entryForm(ex.code,ex);$('#xDel').onclick=()=>delRec(ex);
}

/* export / send */
function rows(f){const s=f.records.slice().sort((a,b)=>a.t-b.t),c=s.filter(r=>!r.nm),n=s.filter(r=>r.nm);
  const h=[t('code'),t('qty')];if(n.length)h.push(t('nmName'),t('qty'));const who=engName(f.ta||profGet().ta);if(who)h.push(who);const a=[h];
  for(let i=0;i<Math.max(c.length,n.length);i++){const row=[c[i]?c[i].code:'',c[i]?c[i].qty??'':''];if(n.length)row.push(n[i]?n[i].code:'',n[i]?n[i].qty??'':'');a.push(row)}
  return a}
function build(f){const ext=D.set.ext,name=f.name.replace(/[\\/:*?"<>|]/g,'_')+'.'+ext;
  if(ext==='csv'){const r=rows(f);return[new Blob(['﻿'+r.map(a=>a.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n')],{type:'text/csv'}),name]}
  if(!window.XLSX)throw new Error(t('needNet'));
  const ws=XLSX.utils.aoa_to_sheet(rows(f));ws['!cols']=[{wch:24},{wch:12},{wch:24},{wch:12},{wch:24}];const wb=XLSX.utils.book_new();if(L()==='ar')wb.Workbook={Views:[{RTL:true}]};XLSX.utils.book_append_sheet(wb,ws,L()==='ar'?'رصد':'Rasd');
  return[new Blob([XLSX.write(wb,{type:'array',bookType:ext})],{type:ext==='xls'?'application/vnd.ms-excel':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name]}
const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]||'');r.onerror=no;r.readAsDataURL(blob)});
async function saveFile(blob,name){
  if(window.RasdNative){const p=RasdNative.saveFile(name,await b64(blob),blob.type||'application/octet-stream');return p?toast(t('savedTo',{p}),'ok'):toast(t('saveNA'),'bad')}
  if(window.claude&&claude.use){const dl=await claude.use('downloads');if(dl){try{await dl.save({filename:name,data:blob});toast(t('savedDl'),'ok')}catch(e){if(e.code==='rejected_extension')toast(t('extNA'),'bad');else if(e.code!=='declined')toast(t('saveNA'),'bad')}return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);toast(t('savedDl'),'ok');
}
async function shareFile(blob,name,email){
  if(window.RasdNative){const d=await b64(blob),m=blob.type||'application/octet-stream';if(email&&RasdNative.emailFile)RasdNative.emailFile(name,d,m);else RasdNative.shareFile(name,d,m);return}
  try{const file=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return}}catch(e){if(e.name==='AbortError')return}
  toast(t('shareNA'));saveFile(blob,name);
}
function sendBox(){
  const fs=byDate();if(!fs.length)return toast(t('noFiles'),'bad');
  const sel=(cur&&F())?cur:D.last||fs[0].id;
  const big=(k,g)=>`<svg viewBox="0 0 72 72"><rect x="6" y="6" width="60" height="60" rx="18" fill="url(#${g})"/><svg x="20" y="20" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg></svg>`;
  sheet(`<h2>${t('send')}</h2><div class="sb"><label for="sf">${t('file')}</label>${dd('sf',fs.map(f=>[f.id,`${f.name} (${fmt(f.records.length)})`]),sel)}
  <div class="sumg" id="sumBox"></div>
  <div class="meta" style="margin-top:6px">${t('extLbl')}: <span class="mono">.${D.set.ext}</span></div>
  <div class="sendg"><button data-s="save">${big('dl','gGreen')}${t('saveIn')}</button><button data-s="share">${big('mail','gBlue')}${t('sendMail')}</button><button data-s="cloud">${big('send','gViolet')}${t('cloud')}</button></div>
  <button class="btn full" style="margin-top:10px" data-s="copy">${ic('copy')} ${t('copyCodes')}</button></div>`);
  const sum=()=>{const f=D.files.find(x=>x.id===$('#sf').dataset.val);if(!f)return;const hasP=f.records.some(r=>r.price!=null),tv=f.records.reduce((a,r)=>a+(r.qty||0)*(r.price||0),0),lt=f.records.reduce((a,r)=>Math.max(a,r.t),0);
    $('#sumBox').innerHTML=`<div><b>${fmt(f.records.length)}</b><span>${t('codes')}</span></div><div><b>${fmt(total(f))}</b><span>${t('qtyTot')}</span></div>`+(hasP?`<div><b>${fmt(tv)}</b><span>${t('sumVal')}</span></div>`:`<div><b style="font-size:14px">${lt?when(lt):'—'}</b><span>${t('sumLast')}</span></div>`)};
  sum();$('#sf').addEventListener('ddchange',sum);
  $('#sheet').onclick=async e=>{const k=e.target.closest('[data-s]')?.dataset.s;if(!k)return;const f=D.files.find(x=>x.id===$('#sf').dataset.val);
    if(!f.records.length)return toast(t('fileEmpty'),'bad');
    if(k==='copy'){try{const txt=f.records.filter(r=>!r.nm).map(r=>r.code).join('\n');if(window.RasdNative){RasdNative.copy(txt);return toast(t('copied'),'ok')}await navigator.clipboard.writeText(txt);toast(t('copied'),'ok')}catch(err){toast(t('copyNA'),'bad')}return}
    try{await needX()}catch(err){}
    let b;try{b=build(f)}catch(err){return toast(err.message,'bad')}
    closeSheet();k==='save'?saveFile(...b):shareFile(...b,k==='share')};
}

/* scanner: phone's own barcode reader (BarcodeDetector) or ZXing (WASM), HD camera + autofocus */
const BD={QR_CODE:'qr_code',DATA_MATRIX:'data_matrix',EAN_13:'ean_13',EAN_8:'ean_8',UPC_A:'upc_a',UPC_E:'upc_e',CODE_128:'code_128',CODE_39:'code_39',CODE_93:'code_93',ITF:'itf',CODABAR:'codabar',PDF_417:'pdf417'};
const ZX={QR_CODE:'QRCode',DATA_MATRIX:'DataMatrix',EAN_13:'EAN13',EAN_8:'EAN8',UPC_A:'UPCA',UPC_E:'UPCE',CODE_128:'Code128',CODE_39:'Code39',CODE_93:'Code93',ITF:'ITF',CODABAR:'Codabar',PDF_417:'PDF417'};
let keepT=0,findMode=false,det=null,decInit=false,zxReady=false,stream=null,track=null,caps={},scanning=false,paused=false,lastC='',lastT=0,torchOn=false,rt,loopT,busy=false,frameN=0,zoomI=0,zooms=[1];
const vid=$('#vid'),cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
async function initDec(){if(decInit)return;decInit=true;det=null;try{await needZ()}catch(e){}
  if(window.ZXingWASM&&!zxReady){try{ZXingWASM.prepareZXingModule({overrides:{locateFile:(p,pre)=>p.endsWith('.wasm')?'lib/'+p:pre+p},fireImmediately:true});zxReady=true}catch(e){}}
  if('BarcodeDetector' in window){try{const sup=await BarcodeDetector.getSupportedFormats();const f=D.set.formats.map(k=>BD[k]).filter(x=>sup.includes(x));if(f.length)det=new BarcodeDetector({formats:f})}catch(e){det=null}}}
const zxOpts=()=>({formats:D.set.formats.map(k=>ZX[k]).filter(Boolean),tryHarder:true,tryRotate:true,maxNumberOfSymbols:1});
async function zxRead(src){if(!zxReady)return null;const r=await ZXingWASM.readBarcodes(src,zxOpts());const g=r.find(x=>x.isValid&&x.text);return g?g.text:null}
function grab(full){const vw=vid.videoWidth,vh=vid.videoHeight;if(!vw)return null;
  let sx=0,sy=0,sw=vw,sh=vh;if(!full){sw=Math.round(vw*.9);sh=Math.round(Math.min(vh,vw*.6));sx=Math.round((vw-sw)/2);sy=Math.round((vh-sh)*.42)}
  const k=Math.min(1,1400/Math.max(sw,sh));cv.width=Math.round(sw*k);cv.height=Math.round(sh*k);cx.drawImage(vid,sx,sy,sw,sh,0,0,cv.width,cv.height);return cx.getImageData(0,0,cv.width,cv.height)}
let wk=null,wkBusy=false,wkId=0,wkCb={};
function worker(){if(wk!==null)return wk;try{if(!window.Worker||!window.createImageBitmap||!window.OffscreenCanvas)throw 0;wk=new Worker('lib/scan-worker.js');wk.onmessage=e=>{const f=wkCb[e.data.id];delete wkCb[e.data.id];f&&f(e.data.text)};wk.onerror=()=>{wk=false}}catch(e){wk=false}return wk}
async function wkRead(full){const w=worker();if(!w)return undefined;const vw=vid.videoWidth,vh=vid.videoHeight;if(!vw)return null;
  let sx=0,sy=0,sw=vw,sh=vh;if(!full){sw=Math.round(vw*.9);sh=Math.round(Math.min(vh,vw*.6));sx=Math.round((vw-sw)/2);sy=Math.round((vh-sh)*.42)}
  const k=Math.min(1,1100/Math.max(sw,sh));const bmp=await createImageBitmap(vid,sx,sy,sw,sh,{resizeWidth:Math.round(sw*k),resizeHeight:Math.round(sh*k),resizeQuality:'low'});
  const id=++wkId;return new Promise(ok=>{wkCb[id]=ok;w.postMessage({id,bmp,opts:zxOpts()},[bmp]);setTimeout(()=>{if(wkCb[id]){delete wkCb[id];ok(null)}},1500)})}
async function decode(){frameN++;
  if(det){try{const r=await det.detect(vid);if(r.length){const best=r.sort((a,b)=>Math.abs(a.boundingBox.y+a.boundingBox.height/2-vid.videoHeight*.42)-Math.abs(b.boundingBox.y+b.boundingBox.height/2-vid.videoHeight*.42))[0];if(best.rawValue)return best.rawValue}}catch(e){det=null}
    if(frameN%4)return null;
    if(worker()){if(!wkBusy){wkBusy=true;wkRead(frameN%12===0).then(c=>{wkBusy=false;if(c&&scanning&&!paused){wake();onScan(c)}},()=>{wkBusy=false})}return null}}
  try{const r=await wkRead(frameN%3===0);if(r!==undefined)return r}catch(e){}
  const img=grab(frameN%3===0);return img?zxRead(img):null}
let mCv=null,mPrev=null,lastAct=0,scanResume=false;
function motion(){try{if(!mCv){mCv=document.createElement('canvas');mCv.width=32;mCv.height=18}const c=mCv.getContext('2d',{willReadFrequently:true});c.drawImage(vid,0,0,32,18);const d=c.getImageData(0,0,32,18).data;let s=0,n=0;if(mPrev)for(let i=0;i<d.length;i+=8){s+=Math.abs(d[i+1]-mPrev[i+1]);n++}mPrev=d;return n?s/n:99}catch(e){return 99}}
const wake=()=>{lastAct=Date.now()};
async function tick(){if(!scanning)return;if(!paused&&$('#veil').classList.contains('on'))paused=true;
  if(!D.set.eco){if(!paused&&!busy&&vid.readyState>=2){busy=true;try{const c=await decode();if(c&&scanning&&!paused)onScan(c)}catch(e){}busy=false}
    loopT=setTimeout(tick,paused?120:det?40:30);return}
  const base=det?80:60;let next=base;
  if(paused)next=220;
  else if(vid.readyState>=2){if(motion()>4.5)wake();const idle=Date.now()-lastAct;next=idle<5000?base:idle<20000?170:300;
    if(!busy&&(idle<5000||frameN%2===0)){busy=true;try{const c=await decode();if(c&&scanning&&!paused){wake();onScan(c)}}catch(e){}busy=false}else frameN++}
  loopT=setTimeout(tick,next)}
let camSleeping=false,lastMove=Date.now(),accPrev=null;
const sleepOn=()=>!!D.set.sleep&&(+D.set.sleepMin>0);
const moved=()=>{lastMove=Date.now();if(camSleeping)camWake()};
window.addEventListener('devicemotion',e=>{if(!scanning)return;const a=e.accelerationIncludingGravity||e.acceleration;if(!a||a.x==null)return;
  if(accPrev){const d=Math.abs(a.x-accPrev.x)+Math.abs(a.y-accPrev.y)+Math.abs(a.z-accPrev.z);if(d>0.9)moved()}accPrev={x:a.x,y:a.y,z:a.z}},{passive:true});
$('#scan').addEventListener('pointerdown',()=>moved(),{passive:true});
setInterval(()=>{if(!scanning||camSleeping||!sleepOn()||paused||document.hidden)return;
  if(!accPrev&&vid.readyState>=2&&motion()>4.5)lastMove=Date.now();
  if(Date.now()-lastMove>(+D.set.sleepMin)*60000)camSleep()},1000);
function camSleep(){if(!stream)return;camSleeping=true;clearTimeout(loopT);try{if(torchOn&&track)track.applyConstraints({advanced:[{torch:false}]}).catch(()=>{})}catch(e){}torchOn=false;$('#torchBtn').classList.remove('on');
  try{stream.getTracks().forEach(x=>x.stop())}catch(e){}stream=null;track=null;vid.srcObject=null;vid.classList.remove('live');$('#sleepOv').classList.remove('hide');$('#scan').classList.add('slept')}
async function camWake(){if(!camSleeping)return;camSleeping=false;lastMove=Date.now();$('#sleepOv').classList.add('hide');$('#scan').classList.remove('slept');
  if(!scanning)return;const lc=$('#lastScan').innerHTML;scanning=false;await startScan(findMode);$('#lastScan').innerHTML=lc}
function ecoSync(){const b=$('#ecoBtn');if(b)b.classList.toggle('on',!!D.set.eco)}
function ecoToggle(){D.set.eco=!D.set.eco;save();ecoSync();wake();toast(D.set.eco?t('ecoOn'):t('ecoOff'),D.set.eco?'ok':'')}
$('#scan').addEventListener('pointerdown',wake,{passive:true});
function setLast(c,qv,state){const el=$('#lastScan');
  el.innerHTML=c?`<span class="ok ${state==='dup'?'':'' }" style="${state==='dup'?'background:#f5a524':''}"><svg class="i" viewBox="0 0 24 24" style="width:20px;height:20px;stroke-width:3">${state==='dup'?'<path d="M12 7v6M12 17h.01"/>':'<path d="M5 12l5 5 9-10"/>'}</svg></span><div class="g"><small>${t('lastCode')}</small><b class="mono">${esc(c)}</b></div>${qv!=null?`<span class="pill">${fmt(qv)}</span>`:''}`
   :`<span class="ok idle"><svg class="i" viewBox="0 0 24 24" style="width:20px;height:20px">${P.scan}</svg></span><div class="g"><small>${t('lastCode')}</small><b style="opacity:.6;font-weight:500">—</b></div>`}
const showLast=(c,qv)=>setLast(c,qv);
function flash(k){const b=$('#box');b.classList.remove('hit','dup');void b.offsetWidth;b.classList.add(k);setTimeout(()=>b.classList.remove(k),650)}
function updScan(){const f=F();if(f){$('#scanName').textContent=f.name;$('#scanCount').textContent=fmt(f.records.length)+' '+t('codes')}}
async function startScan(find){
  findMode=!!find;
  if(!findMode&&!shMode){cur=cur||D.last;if(!F())return toast(t('openFirst'),'bad')}
  ecoSync();lastMove=Date.now();applyLang();if(findMode){$('#scanName').textContent=t('findT');$('#scanCount').textContent=''}else if(shMode)shScanHead();else updScan();setLast(null);
  document.documentElement.style.setProperty('--scanH',window.innerHeight+'px');$('#scan').classList.add('on');$('#nocam').classList.remove('on');scanning=true;paused=false;torchOn=false;$('#torchBtn').classList.add('hide');$('#zoomBtn').classList.add('hide');
  initDec();if(!findMode&&!shMode&&fcOn(F().cat))fbUser().catch(()=>{});
  if(stream&&stream.active&&track&&track.readyState==='live'){clearTimeout(keepT);vid.classList.remove('live');vid.onplaying=()=>vid.classList.add('live');await vid.play().catch(()=>{});vid.classList.add('live');
    if(caps.torch)$('#torchBtn').classList.remove('hide');if(zooms.length>1)$('#zoomBtn').classList.remove('hide');clearTimeout(loopT);wake();loopT=setTimeout(tick,120);return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return noCam(t('camPhoto'));
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}});
    if(!scanning){stream.getTracks().forEach(x=>x.stop());return}
    track=stream.getVideoTracks()[0];caps={};try{caps=track.getCapabilities?track.getCapabilities():{}}catch(e){}
    {const adv=[];if(caps.focusMode&&caps.focusMode.includes('continuous'))adv.push({focusMode:'continuous'});if(caps.exposureMode&&caps.exposureMode.includes('continuous'))adv.push({exposureMode:'continuous'});if(adv.length)track.applyConstraints({advanced:adv}).catch(()=>{})}
    if(caps.torch)$('#torchBtn').classList.remove('hide');
    zooms=[1];zoomI=0;if(caps.zoom&&caps.zoom.max>1){zooms=[caps.zoom.min||1,2,3].filter((z,i,a)=>z<=caps.zoom.max&&a.indexOf(z)===i);if(zooms.length>1){$('#zoomBtn').classList.remove('hide');$('#zoomBtn').textContent=fmtZ(zooms[0])}}
    vid.classList.remove('live');vid.onplaying=()=>vid.classList.add('live');vid.srcObject=stream;await vid.play().catch(()=>{});
    clearTimeout(loopT);wake();loopT=setTimeout(tick,300);
  }catch(e){scanning=false;noCam(/Permission|NotAllowed/i.test(String(e&&e.name||e))?t('camDenied'):t('camPhoto'))}
}
const fmtZ=z=>(Math.round(z*10)/10)+'×';
function noCam(m){$('#nocamMsg').textContent=m;$('#nocam').classList.add('on')}
function onScan(x){const n=Date.now();if(x===lastC&&n-lastT<D.set.delay*1000)return;lastC=x;lastT=n;pause();handleCode(x,true)}
function pause(){paused=true}
function resumeSoon(ms=350){clearTimeout(rt);if(!scanning||!paused)return;rt=setTimeout(()=>{if($('#veil').classList.contains('on'))return;paused=false;lastT=Date.now();wake()},ms)}
async function finishFind(code){await stopScan(true);gq=code;view='browse';render();scrollTo(0,0);const any=D.files.some(f=>f.records.some(r=>r.code===code||r.serial===code));if(!any)toast(t('notFound'),'bad')}
async function stopScan(keepView){clearTimeout(rt);clearTimeout(loopT);scanning=false;paused=false;camSleeping=false;$('#sleepOv').classList.add('hide');$('#scan').classList.remove('slept');
  try{if(torchOn&&track)await track.applyConstraints({advanced:[{torch:false}]})}catch(e){}
  try{vid.pause()}catch(e){}vid.classList.remove('live');torchOn=false;$('#torchBtn').classList.remove('on');
  clearTimeout(keepT);const s0=stream;keepT=setTimeout(()=>{if(stream===s0&&!scanning){try{s0&&s0.getTracks().forEach(x=>x.stop())}catch(e){}stream=null;track=null;vid.srcObject=null}},12000);
  const wasFind=findMode;findMode=false;$('#scan').classList.remove('on');if(keepView===true)return;if(wasFind){view='browse';return render()}if(shMode){view='shsheet';return render()}view='preview';render()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&stream){if(scanning){scanResume=true;clearTimeout(loopT);try{if(torchOn&&track)track.applyConstraints({advanced:[{torch:false}]})}catch(e){}torchOn=false;$('#torchBtn').classList.remove('on')}
    clearTimeout(keepT);try{stream.getTracks().forEach(x=>x.stop())}catch(e){}stream=null;track=null;vid.srcObject=null}
  else if(!document.hidden&&scanResume){scanResume=false;if(scanning){scanning=false;const lc=$('#lastScan').innerHTML,sh=()=>$('#veil').classList.contains('on');startScan(findMode).then(()=>{$('#lastScan').innerHTML=lc;if(sh())paused=true});if(sh())paused=true}}});
async function toggleTorch(){if(!track)return;try{torchOn=!torchOn;await track.applyConstraints({advanced:[{torch:torchOn}]});$('#torchBtn').classList.toggle('on',torchOn)}catch(e){torchOn=false;toast(t('torchNA'),'bad')}}
async function cycleZoom(){if(!track||zooms.length<2)return;zoomI=(zoomI+1)%zooms.length;try{await track.applyConstraints({advanced:[{zoom:zooms[zoomI]}]});$('#zoomBtn').textContent=fmtZ(zooms[zoomI])}catch(e){}}
let mMode=null;
function manualBox(){pause();if(mMode==null)mMode=LS.get('rasd_mmode')||'c';const nm=mMode==='n';
  sheet(`<h2>${t('manualTitle')}</h2><div class="sb"><div class="seg mseg" style="margin-top:12px"><button data-mm="c" class="${nm?'':'on'}">${ic('scan')} ${t('byCode')}</button><button data-mm="n" class="${nm?'on':''}">${ic('user')} ${t('byName')}</button></div>
  <div class="meta" style="margin-top:10px">${nm?t('nmSub'):t('manualSub')}</div>
  ${nm?`<label for="mc">${t('nmName')}</label><input class="f" id="mc" dir="auto" autocomplete="off"><label for="mq">${t('qty')}<button type="button" class="qdef" id="qDef">${t('qDef')}</button></label><input class="f" id="mq" inputmode="decimal" value="${esc(D.set.defQty??'')}">${qChips(null)}`:`<label for="mc">${t('code')}</label><input class="f mono" id="mc">`}
  <div class="acts"><button class="btn pri" id="mOk">${nm?t('save'):t('ok')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  $('#sheet').querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{mMode=b.dataset.mm;LS.set('rasd_mmode',mMode);manualBox()});
  setTimeout(()=>{const x=$('#mc');x&&x.focus()},80);
  const go=()=>{const v=$('#mc').value.trim();
    if(!nm){if(!v)return;$('#veil').classList.remove('on');return handleCode(v,false)}
    if(!v)return toast(t('enterName'),'bad');const f=F();if(!f)return toast(t('openFirst'),'bad');
    const qv=$('#mq').value,qn=num(qv);if(qv.trim()===''||qn==null||isNaN(qn))return toast(qv.trim()===''?t('enterQty'):t('mustNum',{f:t('qty')}),'bad');
    const ex=f.records.find(r=>r.nm&&r.code.toLowerCase()===v.toLowerCase());if(ex){beep(true);return dupBox(ex)}
    beep(false);addRec({code:v,qty:qn,nm:1});closeSheet();toast(t('savedOk'),'ok');cheer(qn);setTimeout(manualBox,1100)};
  $('#mOk').onclick=go;if(nm)wireQ(go);$('#mc').onkeydown=e=>{if(e.key==='Enter'){if(nm)$('#mq').focus();else go()}};if(nm)$('#mq').onkeydown=e=>{if(e.key==='Enter')go()}}
$('#galIn').onchange=e=>$('#photoIn').onchange(e);
$('#photoIn').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;decInit=false;await initDec();
  let x=null;try{x=await zxRead(file)}catch(err){}
  if(!x&&det){try{const bmp=await createImageBitmap(file);const r=await det.detect(bmp);if(r[0])x=r[0].rawValue}catch(err){}}
  if(x)handleCode(x,true);else{beep('err');toast(t('noBc'),'bad');resumeSoon()}};

/* backup */
const bkData=()=>JSON.stringify({files:D.files,cats:D.cats,last:D.last,set:D.set,app:'rasd',v:1,savedAt:Date.now()});
const bkName=()=>'rasd-backup-'+today()+'.json';
