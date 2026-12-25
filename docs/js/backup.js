// Rasd: Backup (file and Google Drive), dates, sorting, paging, the home page fitting the screen, navigation
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
function backup(){LS.set('rasd_lastbk',Date.now());saveFile(new Blob([bkData()],{type:'application/json'}),bkName());bkIcon()}
async function bkShareF(){LS.set('rasd_lastbk',Date.now());await shareFile(new Blob([bkData()],{type:'application/json'}),bkName());bkIcon()}
$('#restoreIn').onchange=e=>{const file=e.target.files[0];e.target.value='';if(!file)return;file.text().then(x=>{const d=JSON.parse(x);if(!bkOK(d))throw 0;askRestore(d)}).catch(()=>toast(t('badBackup'),'bad'))};

/* ---------- backup: Google Drive (same way as دفتري) ---------- */
/* versions 1.0.22 to 1.1.4 kept a GitHub token on the admin phone; it is not used any more, so wipe it */
try{localStorage.removeItem('rasd_ghpat')}catch(e){}
const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
/* 1.6.1: Rasd moved to its own Google project; a Drive token cached from the old one is dropped once */
if(LS.get('rasd_gproj')!=='rasd-deab9'){LS.set('rasd_gtok',null);LS.set('rasd_gerr',null);LS.set('rasd_gproj','rasd-deab9')}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const NAT=window.RasdNative||null,isNative=!!NAT;
const inArtifact=/claude|anthropic/i.test(location.hostname)||location.protocol==='file:';
const GSC='https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.email',GSCN=GSC+' https://www.googleapis.com/auth/userinfo.profile',GAPI='https://www.googleapis.com';
const GCID='200208659666-t8vtegttgh9pge9vc25ik7fa5qv3vqnb.apps.googleusercontent.com';
const gOK=()=>isNative||(location.protocol==='https:'&&!inArtifact);
const gtok=()=>{const x=LS.get('rasd_gtok');return x&&x.exp>Date.now()+60000?x.at:null};
const gAuto=()=>gOK()&&!!LS.get('rasd_gauto');
let gBusy=false,gAgain=false,gTimer=0,gRetry=0;
window.__nativeTok=(at,sec)=>{LS.set('rasd_gtok',{at,exp:Date.now()+(+sec||3600)*1000});LS.set('rasd_gauto',true);const f=window.__tokWait;window.__tokWait=null;if(f)f(true);else{toast(t('gLinked'),'ok');driveBackup(false)}};
window.__nativeTokErr=(m)=>{const f=window.__tokWait;window.__tokWait=null;if(f)f(false);if(m&&m!=='silent')toast(m==='cancel'?t('gCancel'):m,'bad');bkIcon()};
function natToken(interactive){return new Promise(res=>{window.__tokWait=res;try{NAT.authorize(!!interactive)}catch(e){window.__tokWait=null;res(false)}setTimeout(()=>{if(window.__tokWait===res){window.__tokWait=null;res(false)}},interactive?120000:20000)})}
function gAuth(silent){if(!gOK())return toast(t('gNA'),'bad');
  if(isNative){natToken(!silent).then(ok=>{if(ok){toast(t('gLinked'),'ok');driveBackup(false)}});return}
  const st=uid();LS.set('rasd_gstate',{st,silent:!!silent,view});
  location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:GCID,redirect_uri:location.origin+location.pathname,response_type:'token',scope:silent?GSC:GSCN,include_granted_scopes:'true',state:st,prompt:silent?'none':'consent'})}
async function gfetch(u,o={}){const tk=gtok();if(!tk)throw new Error('auth');const r=await fetch(u,{...o,headers:{...(o.headers||{}),Authorization:'Bearer '+tk}});if(r.status===401){LS.set('rasd_gtok',null);throw new Error('auth')}
  if(!r.ok){let why='';try{const j=(await r.json()).error||{};why=[((j.errors||[])[0]||{}).reason,((j.details||[]).find(d=>d.reason)||{}).reason,j.message].filter(Boolean).join(' ')}catch(e){}
    const x=new Error('http '+r.status);x.status=r.status;x.why=why;throw x}return r}
// why Drive refused: the permission was not ticked, the service is off, the space is full ... or really no internet
function driveWhy(e){const w=String((e&&e.why)||'');if(!e||!e.status)return e instanceof TypeError||navigator.onLine===false?'net':'other';
  if(/insufficient|SCOPE_INSUFFICIENT/i.test(w))return 'scope';if(/accessNotConfigured|SERVICE_DISABLED|has not been used|is disabled/i.test(w))return 'off';
  if(/storageQuotaExceeded|storage quota/i.test(w))return 'full';if(e.status===429||/rateLimit/i.test(w))return 'busy';return 'other'}
const driveTxt=(k,c)=>k==='net'?t('gFail'):t('gErr_'+k,{c:c||'?'});
const driveMsg=e=>driveTxt(driveWhy(e),e&&e.status);
async function gList(){const r=await gfetch(GAPI+'/drive/v3/files?spaces=appDataFolder&pageSize=100&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime,size)');return ((await r.json()).files||[]).filter(f=>/^rasd-/.test(f.name))}
async function gPut(name,data,id){if(id)return gfetch(GAPI+'/upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:data});
  const b='rasd'+uid(),body='--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify({name,parents:['appDataFolder']})+'\r\n--'+b+'\r\nContent-Type: application/json\r\n\r\n'+data+'\r\n--'+b+'--';
  return gfetch(GAPI+'/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body})}
async function driveBackup(manual){
  if(!gOK()){if(manual)toast(t('gNA'),'bad');return}
  if(!gtok()){if(isNative){const ok=await natToken(!!manual);if(!ok)return bkIcon()}else{if(manual)gAuth(false);return bkIcon()}}
  if(gBusy){gAgain=true;return}gBusy=true;gAgain=false;bkIcon();if(manual)toast(t('gSaving'));
  try{const files=await gList(),data=bkData(),dn='rasd-'+today()+'.json';
    await gPut('rasd-backup.json',data,(files.find(f=>f.name==='rasd-backup.json')||{}).id);
    await gPut(dn,data,(files.find(f=>f.name===dn)||{}).id);
    const old=files.filter(f=>/^rasd-\d{4}-\d\d-\d\d\.json$/.test(f.name)&&f.name!==dn).sort((a,b)=>b.name.localeCompare(a.name)).slice(6);
    for(const f of old){try{await gfetch(GAPI+'/drive/v3/files/'+f.id,{method:'DELETE'})}catch(e){}}
    LS.set('rasd_gbk',Date.now());LS.set('rasd_lastbk',Date.now());LS.set('rasd_gdirty',0);LS.set('rasd_gerr',null);LS.set('rasd_gwhy',null);gRetry=0;if(manual)toast(t('gSaved'),'ok')}
  catch(e){if(e.message==='auth'){if(manual)gAuth(false)}else{const k=driveWhy(e);LS.set('rasd_gerr',Date.now());LS.set('rasd_gwhy',{k,c:e.status||''});if(manual)toast(driveMsg(e),'bad');
    // no Drive permission: trying again changes nothing. When he pressed the button, Google's permission screen opens again
    if(k==='scope'){if(manual){LS.set('rasd_gtok',null);setTimeout(()=>gAuth(false),1500)}}else if(gRetry<6){const w=[30,60,120,300,600,900][gRetry++]*1000;setTimeout(()=>{if(LS.get('rasd_gdirty'))driveBackup(false)},w)}}}
  finally{gBusy=false;bkIcon();if($('#bkBox'))bkSheet();if(gAgain){gAgain=false;gSchedule(1500)}}}
/* while the camera is open the upload waits (a minute at most), so it does not slow the scanning */
function gSchedule(ms,since=Date.now()){if(!gAuto())return;clearTimeout(gTimer);gTimer=setTimeout(()=>{if(scanning&&Date.now()-since<60000)return gSchedule(5000,since);driveBackup(false)},ms||4000)}
function gTouch(){LS.set('rasd_gdirty',1);bkIcon();gSchedule()}
window.addEventListener('online',()=>{if(LS.get('rasd_gdirty'))gSchedule(1500)});
function ago(x){const s=(Date.now()-x)/1000,rtf=new Intl.RelativeTimeFormat(loc(),{numeric:'auto'});if(s<60)return rtf.format(0,'second');if(s<3600)return rtf.format(-Math.round(s/60),'minute');if(s<86400)return rtf.format(-Math.round(s/3600),'hour');return rtf.format(-Math.round(s/86400),'day')}
function bkStatus(){const lb=LS.get('rasd_lastbk'),gb=LS.get('rasd_gbk'),dt=!!LS.get('rasd_gdirty');
  if(gAuto()){const w=LS.get('rasd_gwhy');if(w&&w.k!=='net')return{c:'r',t:t('bkOnDrive'),s:driveTxt(w.k,w.c)};if(!gb)return{c:'r',t:t('bkOnDrive'),s:t('bkNever')};return{c:gBusy?'b':dt?'r':'g',t:t('bkOnDrive'),s:dt?t('bkDirty')+' · '+t('bkLast',{a:ago(gb)}):t('bkLast',{a:ago(gb)})}}
  return{c:lb?(Date.now()-lb<7*864e5?'g':'r'):'',t:t('bkOff'),s:lb?t('bkLast',{a:ago(lb)}):t('bkNever')}}
const bkBadge=()=>`<span class="fic" style="width:44px;height:44px;flex:none;border-radius:14px;background:linear-gradient(#a98bff,#6a3df0);color:#fff;display:grid;place-items:center;position:relative">${ic('cloud')}<i class="bkdot ${bkStatus().c}"></i></span>`;
/* 1.5.7: how long since the last backup, under the home button (red after a week), and a reminder once a day */
const bkLastT=()=>Math.max(LS.get('rasd_lastbk')||0,LS.get('rasd_gbk')||0);
const bkDays=()=>{const l=bkLastT();return l?Math.floor((Date.now()-l)/864e5):null};
const daysTxt=n=>L()==='en'?(n===1?'1 day':fmt(n)+' days'):(n===1?'يوم':n===2?'يومين':n<=10?fmt(n)+' أيام':fmt(n)+' يوم');
const bkDotC=()=>{try{return gBusy?'b':bkStatus().c}catch(e){return ''}};
const bkOld=()=>{const n=bkDays();return n==null||n>=7};
const bkSubT=()=>{const n=bkDays();return n==null?t('bkNo'):n<1?t('bkToday'):t('bkAgoD',{n:daysTxt(n)})};
function bkNag(){try{const has=D.files.some(f=>f.records&&f.records.length);if(!has)return;const today=new Date().toDateString();if(LS.get('rasd_bknag')===today)return;const n=bkDays();
  if(n==null){const old=Math.min(...D.files.map(f=>f.created||Date.now()));if(Date.now()-old<7*864e5)return;LS.set('rasd_bknag',today);return badToast(t('bkNagNo'))}
  if(n<7)return;LS.set('rasd_bknag',today);badToast(t('bkNag',{n:daysTxt(n)}))}catch(e){}}
function bkIcon(){const d=$('#bkDot');if(d)d.className='bkdot '+(gBusy?'b':bkStatus().c);const sb=$('#bkSub');if(sb){sb.textContent=bkSubT();sb.classList.toggle('old',bkOld())}const l=$('#bkLine');if(l){const s=bkStatus();l.textContent=s.t+' · '+s.s}}
function bkSheet(){const st=bkStatus(),can=gOK(),on=gAuto(),tk=!!gtok()||isNative,pre=!!LS.get('rasd_pre');
  const row=(a,k,g,b,sm)=>`<button class="arow" data-act="${a}"><span class="aic" style="background:linear-gradient(${g})">${ic(k)}</span><span class="g"><b>${b}</b><small>${sm}</small></span><span class="chev">${ic('chev')}</span></button>`;
  sheet(`<h2>${t('bk')}</h2><div class="sb" id="bkBox">
  <div class="bkst">${bkBadge()}<div class="g"><b>${st.t}</b><div class="meta">${st.s}</div></div></div>
  ${can?`<label class="swrow"><span class="g"><b>${t('bkAuto')}</b><small>${t('bkAutoSub')}</small></span><input type="checkbox" class="sw2" role="switch" data-act="gAutoT" ${on?'checked':''}></label>`:`<div class="meta" style="margin-top:12px">${t('gNA')}</div>`}
  <div class="alist">${can?(tk||on?row('gNow','up','#3ddc84,#139a4b',t('gNow'),t('gNowSub')):row('gLink','cloud','#6aa8ff,#2459e8',t('gLink'),t('gLinkSub')))+row('gRestore','restore','#ffc145,#ef8a00',t('gRestore'),t('gRestoreSub')):''}
  ${row('backup','dl','#3fd6c3,#0f9488',t('devSave'),t('devSaveSub'))}${row('bkShare','share','#6aa8ff,#2459e8',t('bkShare'),t('bkShareSub'))}${row('restore','imp','#a98bff,#6a3df0',t('fileRestore'),t('fileRestoreSub'))}
  ${pre?row('undoRs','restore','#94a3b8,#475569',t('undoRs'),''):''}</div>
  <button class="btn full" style="margin-top:14px" data-act="close">${t('ok')}</button></div>`)}
async function gRestoreList(){if(!gtok()&&!isNative)return gAuth(false);if(!gtok()&&isNative&&!(await natToken(true)))return;
  sheet(`<h2>${t('gFiles')}</h2><div class="sb"><div class="empty" style="padding:30px">${t('loading')}</div></div>`);
  try{const fs=(await gList()).filter(f=>f.name==='rasd-backup.json'||/^rasd-\d{4}-\d\d-\d\d\.json$/.test(f.name));
    $('#sheet .sb').innerHTML=fs.length?fs.map(f=>`<button class="rowi" style="border-radius:12px" data-gf="${esc(f.id)}" data-gn="${esc(f.name)}">${xlIcon.replace('url(#gGreen)','url(#gViolet)')}<div class="g"><h3>${f.name==='rasd-backup.json'?t('latestCopy'):t('dayCopy',{d:esc(f.name.slice(5,15))})}</h3><div class="meta">${when(Date.parse(f.modifiedTime))} · ${fmt(Math.ceil((+f.size||0)/1024))} KB</div></div>${ic('chev')}</button>`).join('')+`<button class="btn full" style="margin-top:10px" data-act="bk">${t('cancel')}</button>`:`<div class="empty" style="padding:30px">${t('gEmpty')}</div><button class="btn full" data-act="bk">${t('cancel')}</button>`}
  catch(e){if(e.message==='auth'||driveWhy(e)==='scope'){LS.set('rasd_gtok',null);if(e.message!=='auth')toast(driveMsg(e),'bad');return gAuth(false)}toast(driveMsg(e),'bad');bkSheet()}}
async function gPick(id){try{const r=await gfetch(GAPI+'/drive/v3/files/'+id+'?alt=media');const d=await r.json();if(!bkOK(d))throw 0;askRestore(d)}catch(e){toast(t('gGetFail'),'bad')}}
const bkOK=d=>d&&typeof d==='object'&&Array.isArray(d.files)&&d.files.every(f=>f&&f.id&&typeof f.name==='string'&&Array.isArray(f.records));
function askRestore(d){const n=d.files.length,c=d.files.reduce((s,f)=>s+f.records.length,0);
  confirmBox(`${t('rsQ')}<br><br><b>${fmt(n)}</b> ${L()==='en'?'files':'ملف'} · <b>${fmt(c)}</b> ${t('codes')}${d.savedAt?' · '+when(d.savedAt):''}`,t('rsDo'),()=>{LS.set('rasd_pre',{t:Date.now(),d:JSON.parse(JSON.stringify(D))});D={files:d.files,cats:Array.isArray(d.cats)?d.cats:[],last:d.last||null,set:{...DEF,...(d.set||{})}};cur=null;save();view='home';render();toast(t('rsOk'),'ok')})}
function undoRestore(){const p=LS.get('rasd_pre');if(!p)return;const now=JSON.parse(JSON.stringify(D));D={...p.d,cats:Array.isArray(p.d.cats)?p.d.cats:[],set:{...DEF,...p.d.set}};LS.set('rasd_pre',{t:Date.now(),d:now});cur=null;save();closeSheet();view='home';render();toast(t('rsUndone'),'ok')}
(function gReturn(){const h=location.hash;if(!/access_token=|error=/.test(h))return;const q2=new URLSearchParams(h.slice(1)),st=LS.get('rasd_gstate')||{};
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(!st.st||q2.get('state')!==st.st)return;LS.set('rasd_gstate',null);
  if(q2.get('access_token')){LS.set('rasd_gtok',{at:q2.get('access_token'),exp:Date.now()+(+q2.get('expires_in')||3600)*1000});LS.set('rasd_gauto',true);setTimeout(()=>{toast(t('gLinked'),'ok');driveBackup(false)},900)}
  else if(st.silent)LS.set('rasd_gsilfail',Date.now());
  else setTimeout(()=>toast(t('gCancel'),'bad'),900)})();
function gStartup(){if(!gAuto()||!LS.get('rasd_gdirty'))return;if(gtok())return gSchedule(2500);if(isNative)return natToken(false).then(ok=>ok&&driveBackup(false));
  const now=Date.now();if(navigator.onLine!==false&&now-(+LS.get('rasd_gsilfail')||0)>6*36e5&&now-(+LS.get('rasd_gsil')||0)>12*36e5){LS.set('rasd_gsil',now);gAuth(true)}}

/* events */
function syncDraft(){if(!draft)return;const g=id=>document.getElementById(id);if(g('sEco'))draft.eco=g('sEco').checked;if(g('sCheer'))draft.cheer=g('sCheer').checked;if(g('sDayG'))draft.dayGroups=g('sDayG').checked;if(g('sSleep'))draft.sleep=g('sSleep').checked;if(g('sSleepMin')){const n=num(g('sSleepMin').value);draft.sleepMin=n&&n>0?n:1}if(g('sDefQ')){const v=g('sDefQ').value.trim(),n=num(v);draft.defQty=v===''||n==null||isNaN(n)?'1':v}if(g('sNote'))draft.note=g('sNote').checked;if(g('sSound'))draft.sound=g('sSound').checked;if(g('sVib'))draft.vib=g('sVib').checked;if(g('sExt'))draft.ext=g('sExt').dataset.val;if(document.querySelector('#app [data-fmt]'))draft.formats=[...document.querySelectorAll('#app [data-fmt]')].filter(c=>c.checked).map(c=>c.dataset.fmt)}
let pvFrom=null,swX=null;
/* category pager: all category lists side by side; the finger drags them, then they glide into place */
const catIds=()=>{if(!D.cats.length){curCat='all';return ['all']}const ids=['all',...D.cats.map(c=>c.id)];if(inCat(byDate(),'none').length)ids.push('none');return ids};
const pgSign=()=>document.documentElement.dir==='rtl'?1:-1;
/* files grouped by the day they were made, then by hall */
const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function dayLabel(ts){const k=dayKey(ts),now=Date.now();if(k===dayKey(now))return t('today');if(k===dayKey(now-864e5))return t('yesterday');const d=new Date(ts),y=d.getFullYear()!==new Date().getFullYear();try{return ifm(y?'dly':'dl',l=>new Intl.DateTimeFormat(l,y?{weekday:'long',day:'numeric',month:'long',year:'numeric'}:{weekday:'long',day:'numeric',month:'long'})).format(d)}catch(e){return k}}
function hallMig(){if(D.set.hallMig1)return;const c=D.cats.find(x=>String(x.name).trim().toLowerCase()==='level 0');if(c)D.files.forEach(f=>{if(f.cat===c.id&&!f.hall)f.hall='113'});D.set.hallMig1=1;save()}
/* how the file lists are ordered: newest / oldest added, last edited, name, or assignment (CW1 HW1 CW2 HW2 …) */
const FSORTS=['new','old','edit','name','asg'];const fSortK=()=>FSORTS.includes(D.set.fSort)?D.set.fSort:'new';
const fSortBtn=()=>`<button type="button" class="fsort" data-act="fSort">${ic('sort')}<span>${t('sortT')}: <b>${t('fs_'+fSortK()).replace(/\s*\(.*\)/,'')}</b></span></button>`;
function asgOf(name){const x=pName(name);if(x)return x;const c=core(),ks=[...new Set([...c.k,...CORE0.k])].sort((a,b)=>b.length-a.length).map(reEsc).join('|');
  const m=String(name).trim().match(new RegExp('^('+ks+')\\s*(\\d+)','i'));return m?{k:canon(m[1],[...c.k,...CORE0.k]),n:+m[2],u:'',late:false,lw:'',sec:''}:null}
function asgKey(f){const x=asgOf(f.name);if(!x)return [1e9,0,0,0];const c=core(),ki=c.k.indexOf(x.k);return [x.n,ki<0?50:ki,x.lw?1:0,+String(x.sec).split(',')[0]||0]}
function fSorted(fs){const k=fSortK(),L2=L()==='ar'?'ar':'en',ts=f=>f.created||f.updated||0,a=fs.slice();
  if(k==='old')a.sort((x,y)=>ts(x)-ts(y));else if(k==='edit')a.sort((x,y)=>(y.updated||0)-(x.updated||0));
  else if(k==='name')a.sort((x,y)=>x.name.localeCompare(y.name,L2,{numeric:true}));
  else if(k==='asg')a.sort((x,y)=>{const p=asgKey(x),q=asgKey(y);for(let i=0;i<4;i++)if(p[i]!==q[i])return p[i]-q[i];return x.name.localeCompare(y.name,L2,{numeric:true})});
  else a.sort((x,y)=>ts(y)-ts(x));return a}
function fSortSheet(){const k=fSortK();sheet(`<h2>${ic('sort')} ${t('sortT')}</h2><div class="sb"><div class="slots">${FSORTS.map(x=>`<button type="button" class="srt full ${x===k?'on':''}" data-fs="${x}" style="width:100%;margin-top:8px;text-align:start">${t('fs_'+x)}</button>`).join('')}</div><div class="acts"><button class="btn" data-act="close">${t('done')}</button></div></div>`);
  $('#sheet').querySelectorAll('[data-fs]').forEach(b=>b.onclick=()=>{D.set.fSort=b.dataset.fs;save();closeSheet();render()})}
function grouped(fs,row){try{hallMig()}catch(e){}const sk=fSortK();if(D.set.dayGroups===false||(sk!=='new'&&sk!=='old'))return fSorted(fs).map(row).join('');const ts=f=>f.created||f.updated||0;const list=fSorted(fs);let out='',last=null;
  for(const f of list){const g=dayKey(ts(f))+'|'+(f.hall||'');if(g!==last){last=g;const n=list.filter(x=>dayKey(ts(x))+'|'+(x.hall||'')===g).length;
    out+=`<div class="dayh" data-dh="1"><span class="dd">${ic('cal')}<b>${esc(dayLabel(ts(f)))}</b></span>${f.hall?`<span class="dhall">${t('uplHall')} ${esc(f.hall)}</span>`:''}<small>${fmt(n)}</small></div>`}
    out+=row(f)}return out}
function pager(all,row,hint=''){const ids=catIds(),i=Math.max(0,ids.indexOf(curCat));
  return `<div id="fpager"><div id="ftrack" style="transform:translateX(${pgSign()*i*100}%)">${ids.map(id=>{const fs=inCat(all,id);return `<div class="fpage" data-pg="${esc(id)}">${hint}${fs.length?grouped(fs,row):`<div class="empty">${t('noFiles')}</div>`}</div>`}).join('')}</div></div>`}
function pgFit(anim){const pg=$('#fpager');if(!pg)return;const ids=catIds(),i=Math.max(0,ids.indexOf(curCat)),pages=pg.querySelectorAll('.fpage');const h=pages[i]?pages[i].offsetHeight:0;pg.style.transition=anim?'height .34s cubic-bezier(.22,.8,.2,1)':'none';pg.style.height=h+'px'}
function pgTo(idx,dragPx){const pg=$('#fpager'),tr=$('#ftrack');if(!pg||!tr)return;const ids=catIds();idx=Math.max(0,Math.min(ids.length-1,idx));const W=pg.clientWidth,from=dragPx??0;
  tr.style.transition='transform .36s cubic-bezier(.22,.8,.2,1)';tr.style.transform=`translateX(${pgSign()*idx*W}px)`;
  const changed=ids[idx]!==curCat;curCat=ids[idx];pgFit(true);
  document.querySelectorAll('.cchip[data-cf]').forEach(c=>c.classList.toggle('on',c.dataset.cf===curCat));const on=document.querySelector('.cchip.on');if(on)on.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});
  if(changed)try{RasdNative.vibrate(10)}catch(x){}
  clearTimeout(pgTo.t);pgTo.t=setTimeout(()=>{tr.style.transition='none';tr.style.transform=`translateX(${pgSign()*idx*100}%)`},400)}
document.addEventListener('touchstart',e=>{const pg=$('#fpager');swX=pg&&(view==='browse'||view==='cont')&&!selMode&&!$('#veil').classList.contains('on')&&catIds().length>1&&!e.target.closest('.cbar,input,.ndrop,.undob,.tbox')?[e.touches[0].clientX,e.touches[0].clientY,Date.now(),null,pg.clientWidth,Math.max(0,catIds().indexOf(curCat))]:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!swX)return;const dx=e.touches[0].clientX-swX[0],dy=e.touches[0].clientY-swX[1];if(swX[3]==null){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;swX[3]=Math.abs(dx)>Math.abs(dy)*1.2}if(!swX[3])return;
  const tr=$('#ftrack');if(!tr)return;const n=catIds().length,i=swX[5],s=pgSign(),nx=i+(s>0?(dx>0?1:-1):(dx<0?1:-1));let d=dx;if(nx<0||nx>=n)d=dx*.3;
  tr.style.transition='none';tr.style.transform=`translateX(${s*i*swX[4]+d}px)`},{passive:true});
const pgEnd=(e,cancel)=>{if(!swX)return;const x=swX;swX=null;if(!x[3])return;const t2=e&&e.changedTouches&&e.changedTouches[0],dx=t2?t2.clientX-x[0]:0,v=dx/Math.max(1,Date.now()-x[2]),s=pgSign();
  let idx=x[5];if(!cancel&&(Math.abs(dx)>x[4]*.22||Math.abs(v)>.45))idx+=s>0?(dx>0?1:-1):(dx<0?1:-1);pgTo(idx)};
document.addEventListener('touchend',e=>pgEnd(e,false),{passive:true});document.addEventListener('touchcancel',e=>pgEnd(e,true),{passive:true});
window.addEventListener('resize',()=>{pgFit(false);homeFit()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(homeFit);
/* the home page fits the screen with no scrolling: if it is taller than the screen (shared-sheet row on,
   short phone), trim the empty space, then shrink the tile pictures (not below 56px), then the banner too (tiles down to 52px) */
function homeFit(){if(view!=='home')return;const w=document.querySelector('#app .hm'),ts=w&&w.querySelector('.tiles');if(!ts)return;
  w.classList.remove('hfit','hfit2');ts.style.removeProperty('--ti');
  const se=document.scrollingElement||document.documentElement,over=()=>se.scrollHeight-innerHeight,rows=Math.max(1,Math.ceil(ts.children.length/3));
  const shrink=mn=>{ts.style.removeProperty('--ti');for(let i=0;i<4&&over()>0;i++){const s=ts.querySelector('.tile svg');if(!s)break;const cur=s.getBoundingClientRect().width,nx=Math.max(mn,Math.floor(cur-over()/rows)-1);if(nx>=cur)break;ts.style.setProperty('--ti',nx+'px')}};
  if(over()<=0)return;w.classList.add('hfit');shrink(56);if(over()<=0)return;w.classList.add('hfit2');shrink(52)}
catLongPress(document.getElementById('app'),'.cchip[data-cf]:not([data-cf="all"]):not([data-cf="none"])');
function go(v){if(view==='settings'&&draft)setCommit();setSec=null;if(v!=='shsheet'){shMode=false;if(shUnsub){shUnsub();shUnsub=null}}if(v==='home'||v==='cont')archView=null;if(v==='browse'||v==='cont')setTimeout(upSync,300);if(v!=='preview')pvFrom=v==='browse'||v==='cont'?pvFrom:null;if(v==='shared'&&!isAdm())shList=null;view=v;q='';gq='';selMode=false;sel.clear();if(v==='preview')cur=D.last;if(v!=='settings')draft=null;render();scrollTo(0,0)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-open]');if(!b)return;const d=b.dataset;
  if(d.back)return navBack();if(d.go)return go(d.go);
  if(d.cf){if($('#fpager'))return pgTo(catIds().indexOf(d.cf));curCat=d.cf;gq='';return render()}
  if(d.hit){D.last=cur=d.hit;save();view='preview';q=d.hc;render();return scrollTo(0,0)}
  if(d.pick){sel.has(d.pick)?sel.delete(d.pick):sel.add(d.pick);return render()}
  if(d.gf)return gPick(d.gf,d.gn);
  if(d.open){D.last=cur=d.open;save();pvFrom='browse';view='preview';q='';render();return scrollTo(0,0)}
  if(d.cont){D.last=cur=d.cont;save();pvFrom='cont';view='preview';q='';render();return startScan()}
  if(d.rep)return codeReport(d.rep);
  if(d.arop){archView=d.arop;curCat='all';return go('browse')}
  if(d.ardel){const a=(D.arch||[]).find(x=>x.id===d.ardel);return confirmBox(t('arDelQ',{n:esc(a.name)}),t('arDel'),()=>{for(const f of D.files)if(f.arch===a.id)delete f.arch;D.arch=D.arch.filter(x=>x!==a);save();render()})}
  if(d.fup){cur=d.fup;upQ=null;return uplSheet()}
  if(d.fsend){D.last=cur=d.fsend;save();return sendBox()}
  if(d.ren)return renameFile(D.files.find(f=>f.id===d.ren));
  if(d.delf)return delFile(D.files.find(f=>f.id===d.delf));
  if(d.rec){const r=F().records.find(x=>x.id===d.rec);return entryForm(r.code,r)}
  if(d.delr)return delRec(F().records.find(x=>x.id===d.delr));
  if(d.snd){draft[d.snd]=d.v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));try{tone((d.snd==='dsnd'?DSND:SND)[d.v])}catch(x){}return}
  if(d.mode){draft.mode=d.mode;document.querySelectorAll('.opt').forEach(o=>o.classList.toggle('on',o===b));return}
  if(d.look||d.md){syncDraft();if(d.look)draft.look=d.look;else draft.md=d.md;const y=scrollY;render();scrollTo(0,y);return}
  if(d.lg){draft.lang=d.lg;document.querySelectorAll('[data-lg]').forEach(o=>o.classList.toggle('on',o===b));return}
  if(d.dl){draft.delay=Math.min(10,Math.max(.5,draft.delay+Number(d.dl)));$('#dlv').textContent=fmt(draft.delay);return}
  switch(d.act){
    case 'close':return closeSheet();
    case 'pvTools':{const w=$('#pvtx'),o=!w.classList.contains('open');w.classList.toggle('open',o);b.classList.toggle('open',o);b.setAttribute('aria-expanded',o);LS.set('rasd_pvtools',o?1:0);return}
    case 'newFile':return newFile();
    case 'newHere':return newFile(curCat==='none'?'none':'');
    case 'contLast':cur=D.last;view='preview';render();return startScan();
    case 'send':return sendBox();
    case 'xlView':{const f=F();if(!f)return;xlSrc={title:f.name,aoa:rows(f)};return go('xlview')}
    case 'scan':return startScan();
    case 'findScan':return startScan(true);
    case 'manual':return manualBox();
    case 'photo':pause();return $('#photoIn').click();
    case 'gal':pause();return $('#galIn').click();
    case 'scanClose':return stopScan();
    case 'lang':D.set.lang=L()==='en'?'ar':'en';save();return render();
    case 'torch':return toggleTorch();
    case 'eco':return ecoToggle();
    case 'zoom':return cycleZoom();
    case 'backup':return backup();
    case 'restore':return $('#restoreIn').click();
    case 'bk':return bkSheet();
    case 'upl':upQ=null;return uplSheet();
    case 'preSheet':return profSheet();
    case 'tplEd':return tplSheet();
    case 'vAdd':return vAdd();
    case 'lnkCopy':try{if(window.RasdNative)RasdNative.copy(FILES_URL);else navigator.clipboard.writeText(FILES_URL);toast(t('copied'),'ok')}catch(e){toast(t('copyNA'),'bad')}return;
    case 'lnkShare':try{if(window.RasdNative&&RasdNative.shareText)return RasdNative.shareText(FILES_URL);if(navigator.share)return navigator.share({url:FILES_URL})}catch(e){}return;
    case 'goUpl':upl=null;uplSel=null;return go('uploads');
    case 'uplSelT':uplSel=uplSel?null:new Set();return render();
    case 'uplSelAll':uplSel=new Set((upl||[]).map(x=>x.id));return render();
    case 'uplDelSel':{const ids=[...(uplSel||[])];if(!ids.length)return;return confirmBox(t('uplDelNQ',{n:fmt(ids.length)}),t('del'),async()=>{try{await uplDelIds(ids);uplSel=null;toast(t('deleted'),'ok')}catch(err){toast(fsErr(err),'bad')}render()})}
    case 'uplRef':upl=null;return render();
    case 'goUsers':uList=null;rList=null;vList=null;return go('users');
    case 'accOut':return accOut();
    case 'accOutY':return accOutY();
    case 'uAdd':return uAdd();
    case 'uAddY':return uAddY();
    case 'shareApp':{const url='https://mahmoudbassiuoni.github.io/rasd/download.html',txt=t('shareTxt');
      if(window.RasdNative&&RasdNative.shareText){RasdNative.shareText(txt+'\n'+url);return}
      if(navigator.share&&!inArtifact){navigator.share({title:t('app'),text:txt,url}).catch(()=>{});return}
      (async()=>{try{await navigator.clipboard.writeText(txt+' '+url);toast(t('linkCopied'),'ok')}catch(x){toast(url)}})();return}
    case 'chkUpd':try{RasdNative.checkUpdate();toast(t('updChk'))}catch(x){toast(t('updNet'),'bad')}return;
    case 'bkShare':return bkShareF();
    case 'gNow':return driveBackup(true);
    case 'gLink':return gAuth(false);
    case 'gRestore':return gRestoreList();
    case 'gAutoT':{const on=!gAuto();if(on){LS.set('rasd_gauto',true);if(!gtok())return gAuth(false);gTouch();driveBackup(true)}else LS.set('rasd_gauto',false);return bkSheet()}
    case 'undoRs':return undoRestore();
    case 'selOn':selMode=true;sel=new Set();return render();
    case 'upSel':{if(!sel.size)return toast(t('noneSel'),'bad');const ids=byDate().filter(f=>sel.has(f.id)&&f.records.length).map(f=>f.id);if(!ids.length)return toast(t('fileEmpty'),'bad');upQ={ids,i:0,done:0};cur=ids[0];return uplSheet()}
    case 'mergeSel':return mergeFiles(sel);
    case 'combSel':return combineFiles([...sel]);
    case 'roster':return rosterSheet();
    case 'xlName':return xlNameSheet();
    case 'xlOutL':return sheet(`<h2>${t('rOutT')}</h2><div class="sb"><div class="meta">${t('rOutSub')}</div><div class="slots" dir="ltr">${(xlSrc.out||[]).map(x=>`<div class="slot"><b class="mono">${esc(x)}</b></div>`).join('')}</div><div class="acts"><button class="btn" data-act="close">${t('done')}</button></div></div>`);
    case 'sortS':return sortSheet();
    case 'fSort':return fSortSheet();
    case 'xlSave':return xlOut(false);
    case 'xlShare':return xlOut(true);
    case 'sendSel':return sendMany([...sel]);
    case 'arTo':return arSheet();
    case 'shScan':if(shCur&&shCur.arch)return toast(t('shArcRO'),'bad');if(shLocked(shColName()))return toast(t('shLocked',{c:shColName()}),'bad');return shPickPage(()=>{shMode=true;return startScan(false)});
    case 'shXl':return shXl();
    case 'shUp':return isAdm()&&$('#shUpIn').click();
    case 'shNew':return shNewSheet();
    case 'shArcT':shArcOpen=!shArcOpen;return render();
    case 'shAbs':return shAbsSheet();
    case 'shMissPdf':return shMissPdf();
    case 'arBack':{for(const f of D.files)if(sel.has(f.id))delete f.arch;selMode=false;sel.clear();save();render();return toast(t('arBackOk'),'ok')}
    case 'goArch':archView=null;return go('archives');
    case 'arExit':archView=null;return go('archives');
    case 'imp':return impSheet();
    case 'moveSel':return moveSheet();
    case 'addCat':return catSheet();
    case 'manCats':return manCats();
    case 'selOff':selMode=false;sel.clear();return render();
    case 'selAll':{const fs=byDate();sel=sel.size===fs.length?new Set():new Set(fs.map(f=>f.id));return render()}
    case 'delSel':{if(!sel.size)return toast(t('noneSel'),'bad');const n=sel.size;return confirmBox(t('delFilesQ',{n:fmt(n)}),t('delSel',{n:fmt(n)}),()=>{D.files=D.files.filter(f=>!sel.has(f.id));if(sel.has(D.last))D.last=byDate()[0]?.id||null;if(sel.has(cur))cur=null;sel.clear();selMode=false;save();render();toast(t('deleted'))})}
    case 'saveSet':{
      syncDraft();
      if(!draft.formats.length)return toast(t('pickFmt'),'bad');
      D.set=draft;save();decInit=false;draft=null;toast(t('setSaved'),'ok');return go('home')}
  }
});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.act==='gAutoT'){const on=e.target.checked;LS.set('rasd_gauto',on);if(on){if(!gtok()&&!isNative)return gAuth(false);gTouch();driveBackup(true)}bkSheet()}});
document.addEventListener('input',e=>{if(e.target.id==='shq'){shQ=e.target.value;const p=e.target.selectionStart;render();const i=$('#shq');i.focus();i.setSelectionRange(p,p);return}
  if(e.target.id==='fq'){const v=e.target.value.trim().toLowerCase();document.querySelectorAll('[data-fn]').forEach(r=>r.classList.toggle('hide',!!v&&!r.dataset.fn.includes(v)));document.querySelectorAll('[data-dh]').forEach(h=>{let n=h.nextElementSibling,any=false;while(n&&!n.dataset.dh){if(n.dataset.fn!==undefined&&!n.classList.contains('hide'))any=true;n=n.nextElementSibling}h.classList.toggle('hide',!any)});pgFit(false);return}
  if(e.target.id==='gq'){gq=e.target.value;const p=e.target.selectionStart;render();const i=$('#gq');i.focus();i.setSelectionRange(p,p);return}if(e.target.id==='q'){q=e.target.value;const p=e.target.selectionStart;render();const i=$('#q');i.focus();i.setSelectionRange(p,p)}});
window.addEventListener('popstate',()=>{if($('#veil').classList.contains('on'))closeSheet();else if($('#scan').classList.contains('on'))stopScan();else if(view!=='home')go('home');try{history.pushState(null,'')}catch(e){}});
const appIcon=`<svg viewBox="0 0 108 108" width="84" height="84"><defs><linearGradient id="bgU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b7bff"/><stop offset="1" stop-color="#13235b"/></linearGradient></defs><circle cx="54" cy="54" r="54" fill="url(#bgU)"/><g fill="#fff"><rect x="28" y="28" width="15" height="4" rx="2"/><rect x="28" y="28" width="4" height="15" rx="2"/><rect x="65" y="28" width="15" height="4" rx="2"/><rect x="76" y="28" width="4" height="15" rx="2"/><rect x="28" y="76" width="15" height="4" rx="2"/><rect x="28" y="65" width="4" height="15" rx="2"/><rect x="65" y="76" width="15" height="4" rx="2"/><rect x="76" y="65" width="4" height="15" rx="2"/><rect x="38" y="41" width="3" height="26"/><rect x="43" y="41" width="2" height="26"/><rect x="47" y="41" width="5" height="26"/><rect x="54" y="41" width="2" height="26"/><rect x="58" y="41" width="4" height="26"/><rect x="64" y="41" width="2" height="26"/><rect x="68" y="41" width="3" height="26"/></g><rect x="33" y="52.5" width="42" height="3" rx="1.5" fill="#ff3b4b"/></svg>`;
window.__upd=(o)=>{try{if(scanning)stopScan();updOpen=true;const notes=String(o.notes||'').split('\n').map(x=>x.replace(/^•\s*/,'').trim()).filter(Boolean);
  sheet(`<div class="upd"><div class="ui">${appIcon}</div><h2 style="border:0;justify-content:center;padding:6px 20px 0">${t('updT')}</h2>
  <div class="uv"><span class="pill2">${esc(o.name)}</span><span class="meta">${t('updYou',{v:esc(o.cur||'')})}</span></div>
  ${notes.length?`<ul class="un">${notes.map(x=>`<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul>`:''}
  <div class="sb"><div id="uBox"><button class="btn pri full" id="uGo">${ic('dl')} ${t('updNow')}</button></div></div></div>`);
  $('#uGo').onclick=()=>{try{RasdNative.startUpdate()}catch(e){}};return true}catch(e){return false}};
/* the download runs on its own: the sheet can be hidden and the app used meanwhile */
window.__updProg=(pc)=>{const b=$('#uBox');if(!b)return;if(!$('#uPb')){b.innerHTML=`<div class="ubar"><i id="uPb"></i></div><div class="meta" id="uPt" style="text-align:center;margin-top:8px"></div><div id="uBgW"><button class="btn full" id="uBg" style="margin-top:12px">${t('updBg')}</button><div class="meta" style="text-align:center;margin-top:6px">${t('updBgSub')}</div></div>`;
  $('#uBg').onclick=()=>{updOpen=false;closeSheet();try{RasdNative.updHidden()}catch(e){}toast(t('updBgOk'))}}
  $('#uPb').style.width=Math.max(3,pc)+'%';$('#uPt').textContent=pc>=100?t('updInst'):t('updDl')+' '+fmt(pc)+'%';if(pc>=100){const w=$('#uBgW');if(w)w.remove()}};
window.__updFail=()=>{const b=$('#uBox');if(!b)return false;b.innerHTML=`<div class="meta" style="text-align:center;color:var(--bad);margin-bottom:8px">${t('updFail')}</div><button class="btn pri full" id="uGo">${t('retry')}</button>`;$('#uGo').onclick=()=>{try{RasdNative.startUpdate()}catch(e){}};return true};
window.__kb=(h)=>{document.documentElement.classList.toggle('kbon',h>0);document.documentElement.style.setProperty('--kb',(h>0?h:0)+'px');if(h>0){const a=document.activeElement;if(a&&a.closest&&a.closest('#sheet'))setTimeout(()=>a.scrollIntoView({block:'center',behavior:'smooth'}),60)}};
document.addEventListener('focusin',e=>{const a=e.target;if(a&&a.closest&&a.closest('#sheet')&&parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))>0)setTimeout(()=>a.scrollIntoView({block:'center',behavior:'smooth'}),60)});
window.__back=()=>{if($('#nameg'))return false;if(updOpen&&$('#veil').classList.contains('on'))return false;if($('#veil').classList.contains('on')){closeSheet();return true}if($('#scan').classList.contains('on')){stopScan();return true}if(selMode){selMode=false;sel.clear();render();return true}if(view!=='home'){navBack();return true}return false};
try{history.pushState(null,'')}catch(e){}
/* ---------- access: only allowed Google accounts can open Rasd ---------- */
const ADM='53b44663b528d413d23614e2eeeb28460a6e87219770c31b15b382e5a2eb1cf6',AREPO='mahmoudbassiuoni/rasd',APATH='rasd-access.json';
Object.assign(P,{box:'<rect x="3.5" y="4" width="17" height="5" rx="1.5"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',upl:'<path d="M12 15V4"/><path d="M7.5 8.5 12 4l4.5 4.5"/><path d="M4 14v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.8 2.9-6 6.5-6s6.5 2.2 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.3.6 3.5 2.6 3.5 6"/>',logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h10"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>'});
Object.assign(T.ar,{acc:'الحساب',accAdm:'صاحب التطبيق (أدمن)',accUser:'حساب مسموح له',accOut:'تسجيل خروج',accOutQ:'هتحتاج تسجل دخول تاني عشان تفتح التطبيق. ملفاتك مش هتتمسح.',
 gTitle:'أهلاً بيك في رصد',gSub:'سجّل دخول بحساب جوجل المسموح له يستخدم التطبيق',gBtn:'الدخول بحساب جوجل',gWait:'بنتأكد من حسابك…',
 gNo:'الحساب ده مش مسموح له',gNoSub:'ابعت إيميلك لصاحب التطبيق عشان يضيفك، وبعدين ادخل تاني.',gOther:'جرّب حساب تاني',gRetry:'حاول تاني',
 gKick:'الحساب ده مربوط بموبايل تاني',gKickSub:'كل حساب بيتربط بأول موبايل يدخل عليه. لو عاوز تستخدمه على الموبايل ده، كلّم صاحب التطبيق يسمح لك بموبايل جديد.',
 uReset:'سماح بموبايل جديد',uResetQ:'{e} هيقدر يدخل من موبايل جديد مرة واحدة، وبعدها يتربط بيه والموبايل القديم يتقفل.',uResetOk:'اتسمح له بموبايل جديد ✓',
 gNet:'محتاجين إنترنت عشان نتأكد من حسابك أول مرة',gErr:'معرفناش نجيب إيميل الحساب، حاول تاني',
 users:'المستخدمين المسموح لهم',usersSub:'ضيف أو شيل الإيميلات اللي تقدر تدخل',uAdd:'ضيف إيميل',uPh:'name@gmail.com',uBad:'اكتب إيميل صحيح',uHave:'الإيميل ده موجود بالفعل',
 uAdded:'اتضاف ✓',uDel:'اتشال ✓',uDelQ:'{e} مش هيقدر يفتح التطبيق تاني.',uNone:'لسه مفيش حد غيرك',uYou:'إنت (الأدمن)',uLoad:'بنحمّل القائمة…',uFail:'معرفناش نحفظ، اتأكد من النت'});
Object.assign(T.ar,{gErr_scope:'رصد مش واخد إذن Google Drive. علّم على مربع Drive في شاشة جوجل ووافق',gErr_off:'خدمة Drive مش مفعّلة لرصد، بلّغ صاحب التطبيق',gErr_full:'مساحة Google Drive مليانة، فضّي مكان وجرّب تاني',gErr_busy:'Drive مشغول دلوقتي، جرّب كمان شوية',gErr_other:'Drive رفض الطلب (خطأ {c})',gDriveSub:'محتاج توافق على إذن Google Drive (علّم على المربع) علشان تدخل',gNameAsk:'جوجل هتطلب إذن تعرض اسمك، علشان الأدمن يعرفك بالاسم',
  shWhoL:'مين يشوف الشيت',shWhoSub:'إنت بتشوف كل الشيتات. علّم على الناس اللي تشوف ده كمان.',shSeen:'بيشوفه: {p}',shSeenMe:'محدش بيشوفه غيرك',shNoneMe:'لسه مفيش شيتات متشاركة معاك'});
Object.assign(T.en,{gErr_scope:'Rasd does not have the Google Drive permission. Tick the Drive box on Google’s screen and allow it',gErr_off:'Drive is not turned on for Rasd, tell the app owner',gErr_full:'Your Google Drive is full, free some space and try again',gErr_busy:'Drive is busy, try again in a while',gErr_other:'Drive refused the request (error {c})',gDriveSub:'Allow the Google Drive permission (tick the box) to sign in',gNameAsk:'Google will ask to share your name, so the admin knows you by name',
  shWhoL:'Who sees this sheet',shWhoSub:'You see every sheet. Tick the people who see this one too.',shSeen:'Seen by: {p}',shSeenMe:'Only you see it',shNoneMe:'No sheets are shared with you yet'});
Object.assign(T.en,{acc:'Account',accAdm:'App owner (admin)',accUser:'Allowed account',accOut:'Sign out',accOutQ:'You will need to sign in again to open the app. Your files stay.',
 gTitle:'Welcome to Rasd',gSub:'Sign in with a Google account that is allowed to use the app',gBtn:'Sign in with Google',gWait:'Checking your account…',
 gNo:'This account isn’t allowed',gNoSub:'Send your e-mail to the app owner to get added, then sign in again.',gOther:'Try another account',gRetry:'Try again',
 gKick:'This account is tied to another phone',gKickSub:'Each account is tied to the first phone that signs in. To use it on this phone, ask the app owner to allow a new phone.',
 uReset:'Allow a new phone',uResetQ:'{e} will be able to sign in from one new phone; it then gets tied to it and the old phone is locked.',uResetOk:'New phone allowed ✓',
 gNet:'Internet is needed to check your account the first time',gErr:'Couldn’t get the account e-mail, try again',
 users:'Allowed users',usersSub:'Add or remove the e-mails that can sign in',uAdd:'Add e-mail',uPh:'name@gmail.com',uBad:'Enter a valid e-mail',uHave:'This e-mail is already there',
 uAdded:'Added ✓',uDel:'Removed ✓',uDelQ:'{e} won’t be able to open the app anymore.',uNone:'Nobody else yet',uYou:'You (admin)',uLoad:'Loading the list…',uFail:'Couldn’t save — check your internet'});
