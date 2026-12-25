// Rasd: Sign-in, users, Firebase, uploads, schedules and access requests
// One of the app's script files, loaded in order by index.html. They share one global scope, so
// what one file declares the others can use. Function declarations are hoisted only inside their own
// file: code that runs while a file loads may call functions from that file or earlier files only.
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(s).trim().toLowerCase()));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const accMe=()=>LS.get('rasd_me'),isAdm=()=>(accMe()||{}).h===ADM;
const aOK=(h,l)=>h===ADM||!!(l&&(l.u||[]).some(x=>x.h===h));
async function accList(){
  const api='https://api.github.com/repos/'+AREPO+'/contents/'+APATH+'?ref=main&t='+Date.now(),raw='https://raw.githubusercontent.com/'+AREPO+'/main/'+APATH+'?t='+Date.now();
  for(const [u,h] of [[api,{Accept:'application/vnd.github.raw+json'}],[raw,{}]]){try{const r=await fetch(u,{cache:'no-store',headers:h});if(r.ok){const j=await r.json();if(j&&Array.isArray(j.u)){LS.set('rasd_acl',j);return j}}}catch(e){}}
  return null}
let appOn=false;
function appStart(fresh){if(appOn)return;appOn=true;if(isAdm()){setTimeout(reqWatch,3000);try{RasdNative.adminTopic(true)}catch(e){}}setTimeout(cfgLoad,2500);setTimeout(()=>presPing(true),3000);setTimeout(upSync,5000);if(isAdm())setTimeout(async()=>{await rvLoad();if(reqN)toast(t('rqNew',{n:fmt(reqN)}))},3500);if(!fresh)setTimeout(()=>sVerify(true),2500);setTimeout(accWatch,1200);setTimeout(fcWatch,1400);setTimeout(fcLoad,2800);const g=$('#gate');if(!nameOk(profGet().ta))nameGate();else if(g){g.classList.add('gone');setTimeout(()=>g.remove(),350)}render();bkIcon();setTimeout(gStartup,1500);setTimeout(nameSync,7000);setTimeout(bkNag,6000);appStarted()}
function gateShow(st,email){let g=$('#gate');if(g&&g.classList.contains('gone')){g.remove();g=null}if(!g){g=document.createElement('div');g.id='gate';document.body.appendChild(g)}
  const logo=GLOGO,busy=st==='wait';
  const msg={wait:[t('gTitle'),t('gWait')],in:[t('gTitle'),t('gSub')],no:[t('gNo'),t('gNoSub')],kick:[t('gKick'),t('gKickSub')],net:[t('gTitle'),t('gNet')],scope:[t('gTitle'),t('gDriveSub')],err:[t('gTitle'),t('gErr')]}[st]||[t('gTitle'),t('gSub')];
  g.innerHTML=`<div class="gw"><div class="glogo">${logo}</div><h1>${msg[0]}</h1><p>${msg[1]}</p>
  ${email?`<div class="gmail" dir="ltr">${esc(email)}</div>`:''}
  ${busy?'<div class="bbar"><i></i></div>':st==='no'?`<button class="gbtn" data-gate="other">${GG}${t('gOther')}</button>`:`<button class="gbtn" data-gate="in">${GG}${t('gBtn')}</button>`}
  ${st==='no'?`<button class="gbtn rq" data-gate="req" style="margin-top:10px">${ic('send')} ${t('rqSend')}</button><div class="gnote" id="gNote"></div><button class="glink" data-gate="retry">${t('gRetry')}</button>`:''}</div><div class="bpw" dir="ltr">Powered by <b>Mahmoud Nassar</b></div>`;
  g.onclick=e=>{const b=e.target.closest('[data-gate]');if(!b)return;const a=b.dataset.gate;if(a==='in')gateLogin(true,false);else if(a==='other')gateLogin(true,true);else if(a==='retry')gateCheck();else if(a==='req')reqSend('app')}}
const GG='<svg viewBox="0 0 48 48" width="24" height="24"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
let GLOGO='';
/* nobody goes further without a name: it is what the others see and what goes into their files. Back only leaves the app */
function nameGate(){let g=$('#gate');if(g&&g.classList.contains('gone')){g.remove();g=null}if(!g){g=document.createElement('div');g.id='gate';document.body.appendChild(g)}
  const G=LS.get('rasd_gname'),pre=profGet().ta||(G&&G.e===(accMe()||{}).e?G.n:'');g.onclick=null;
  g.innerHTML=`<div class="gw" id="nameg"><div class="glogo">${GLOGO}</div><h1>${t('meT')}</h1><p>${t('meSub')}</p><input class="f" id="nmIn" dir="auto" maxlength="60" autocomplete="name" placeholder="${t('mePh')}" value="${esc(pre)}"><div class="gnote" id="nmErr"></div><button class="gbtn pri" id="nmOk">${t('meGo')}</button></div>`;
  const go=()=>{const n=bareName($('#nmIn').value);if(!nameOk(n)){$('#nmErr').textContent=t('meBad');return}
    const p=profGet();p.ta=n;LS.set('rasd_prof',p);LS.set('rasd_ta',n);$('#nmIn').blur();g.classList.add('gone');setTimeout(()=>{if(g.classList.contains('gone'))g.remove()},350);presPing(true);setTimeout(appStarted,400)};
  $('#nmOk').onclick=go;$('#nmIn').onkeydown=e=>{if(e.key==='Enter')go()}}
async function userEmail(){const tk=gtok();if(!tk)return null;try{const r=await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+tk}});if(r.status===401||r.status===403){LS.set('rasd_gtok',null);return null}if(!r.ok)return null;const j=await r.json(),em=(j.email||'').toLowerCase();if(em&&j.name)LS.set('rasd_gname',{e:em,n:String(j.name).slice(0,100)});return em||null}catch(e){return null}}
// a user's Google name is kept on the server so the admin picks people by name, not by e-mail
async function nameSync(){const me=accMe();if(!me||!appOn||isAdm())return;
  const mine=()=>{const g=LS.get('rasd_gname');return g&&g.e===me.e?g:null};
  if(!mine()){if(gtok())await userEmail();
    // signed in before names were asked for: Google asks once for the permission to read the name
    if(!mine()&&isNative&&LS.get('rasd_nameask')!==me.e&&!window.__tokWait){LS.set('rasd_nameask',me.e);toast(t('gNameAsk'));
      if(await natToken(true)){const em=await userEmail();if(em&&em!==me.e)LS.set('rasd_gtok',null)}}}
  const g=mine();if(!g||LS.get('rasd_namesent')===me.e+'|'+g.n)return;
  try{const fx=await fbUser();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_names',me.e),{e:me.e,nm:g.n,at:Date.now()});LS.set('rasd_namesent',me.e+'|'+g.n)}catch(e){console.warn('name',e)}}
async function gateLogin(interactive,other){
  if(!gOK()){gateShow('err');return}
  if(other){LS.set('rasd_gtok',null)}
  if(!gtok()){
    if(isNative){gateShow('wait');let ok;if(other&&NAT.chooseAccount){ok=await new Promise(res=>{window.__tokWait=res;try{NAT.chooseAccount()}catch(e){window.__tokWait=null;res(false)}})}else ok=await natToken(interactive);if(!ok){gateShow('in');return}}
    else{if(!interactive){gateShow('in');return}const st=uid();LS.set('rasd_gstate',{st,silent:false,view:'home'});
      location.href='https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:GCID,redirect_uri:location.origin+location.pathname,response_type:'token',scope:GSCN,include_granted_scopes:'true',state:st,prompt:other?'select_account consent':'consent'});return}}
  gateShow('wait');let em=await userEmail();
  if(!em&&isNative&&interactive){if(await natToken(true))em=await userEmail()}
  if(!em){gateShow(navigator.onLine===false?'net':'err');return}
  const h=await sha(em);LS.set('rasd_me',{e:em,h});gateCheck(true)}
async function gateCheck(fresh){const me=accMe();if(!me){gateShow('in');return}
  gateShow('wait',me.e);
  if(me.h!==ADM){const s=await accServer(me);
    if(s==='no'){accForget(me);gateShow('no',me.e);return}
    // the server could not be asked: only someone who was let in before and not removed since gets in
    if(s==='unknown'){const l=await accList();if(LS.get('rasd_off')===me.h||!aOK(me.h,l||LS.get('rasd_acl'))){gateShow(l&&navigator.onLine!==false?'no':'net',me.e);return}}}
  if(fresh===true){const r=await sCheck(true);if(r==='scope'){LS.set('rasd_gtok',null);gateShow('scope',me.e);return}if(r==='bound'){LS.set('rasd_me',null);LS.set('rasd_gtok',null);gateShow('kick',me.e);return}if(r==='err'){gateShow(navigator.onLine===false?'net':'err',me.e);return}}
  return appStart(!!fresh)}
/* ----- who may use the app: the server's own record (rasd_users), asked live. The published list can be hours old, so a
   removed person is locked out as soon as their phone hears from the server, even with the app open ----- */
async function accServer(me){try{const fx=await fbUser(),ref=fx.fs.doc(fx.db,'rasd_users',me.e),d=await (fx.fs.getDocFromServer||fx.fs.getDoc)(ref);if(!d.exists())return 'no';
  const r=d.data().r||0;LS.set('rasd_off',null);LS.set('rasd_fsok',{h:me.h,r,t:Date.now()});const l=LS.get('rasd_acl')||{u:[]};l.u=(l.u||[]).filter(x=>x.h!==me.h).concat([{h:me.h,r}]);LS.set('rasd_acl',l);return 'yes'}catch(e){return 'unknown'}}
// what the phone remembers about being allowed is dropped; nothing of theirs on the phone is deleted
function accForget(me){LS.set('rasd_off',me.h);LS.set('rasd_fsok',null);const l=LS.get('rasd_acl');if(l&&l.u){l.u=l.u.filter(x=>x.h!==me.h);LS.set('rasd_acl',l)}}
let accUnsub=null;
function accStop(){if(accUnsub){accUnsub();accUnsub=null}fcStop()}
function accLock(){const me=accMe();if(!me||me.h===ADM)return;accForget(me);accStop();appOn=false;try{stopScan()}catch(e){}try{aiClose();tourClose()}catch(e){}
  if(shUnsub){shUnsub();shUnsub=null}shList=null;closeSheet();$('#app').innerHTML='';view='home';gateShow('no',me.e)}
async function accWatch(){const me=accMe();if(!me||!appOn||me.h===ADM||accUnsub)return;try{const fx=await fbUser();if(accUnsub||!fx.fs.onSnapshot)return;
  accUnsub=fx.fs.onSnapshot(fx.fs.doc(fx.db,'rasd_users',me.e),{includeMetadataChanges:true},sn=>{if(!sn.metadata.fromCache&&!sn.exists()&&appOn&&accMe()&&accMe().e===me.e)accLock()},()=>{accUnsub=null})}catch(e){}}
async function accCheck(){const me=accMe();if(!me||!appOn||me.h===ADM)return;const s=await accServer(me);if(!appOn||!accMe()||accMe().h!==me.h)return;
  if(s==='no')return accLock();
  if(s==='unknown'){const l=await accList();if(l&&appOn&&!aOK(me.h,l))return accLock()}
  accWatch()}
window.addEventListener('online',()=>accCheck());
function gate(){if(LS.get('rasd_ghpat'))LS.set('rasd_ghpat',null);GLOGO=(document.querySelector('#boot .blogo')||{}).innerHTML||'';
  const me=accMe();
  if(me&&LS.get('rasd_off')!==me.h&&aOK(me.h,LS.get('rasd_acl'))){appStart();accCheck();return}
  if(me)return gateCheck();
  if(gtok())return gateLogin(false,false);
  gateShow('in')}
/* ----- one phone per account: tied to the first phone that signs in, until the admin allows a new one (lock kept in the user's own Drive app folder) ----- */
// the phone is known by Android's own id, which stays when the app is removed and installed again; OLDDEV is the
// random id older versions made at each install (and still the only id on the web)
const OLDDEV=LS.get('rasd_dev');
const DEV=(()=>{try{const n=RasdNative.deviceId();if(n)return 'a-'+n}catch(e){}let d=OLDDEV;if(!d){d=uid()+uid();LS.set('rasd_dev',d)}return d})(),SFN='session-lock.json';
async function sTok(){if(gtok())return true;if(isNative)return natToken(false);return false}
async function sGet(){const r=await gfetch(GAPI+'/drive/v3/files?spaces=appDataFolder&q='+encodeURIComponent("name='"+SFN+"'")+'&fields=files(id)');const f=((await r.json()).files||[])[0];if(!f)return {};let j={};try{j=await (await gfetch(GAPI+'/drive/v3/files/'+f.id+'?alt=media')).json()}catch(e){}return {id:f.id,j}}
// "allow a new phone" raises this number; the published list can lag behind the server, so take the higher one
const myR=()=>{const me=accMe(),l=LS.get('rasd_acl'),f=LS.get('rasd_fsok');const x=me&&l&&(l.u||[]).find(y=>y.h===me.h);return Math.max((x&&x.r)||0,(me&&f&&f.h===me.h&&f.r)||0)};
async function sCheck(fresh){if(isAdm())return 'ok';try{if(!await sTok())return 'err';const s=await sGet(),r=myR(),lr=(s.j&&s.j.r)||0;
  const bind=async()=>{await gPut(SFN,JSON.stringify({d:DEV,r:Math.max(r,lr),t:Date.now()}),s.id);return 'ok'};
  if(!s.id||!s.j||!s.j.d||(fresh&&lr<r))return bind();
  if(lr<r)return 'bound';
  if(s.j.d===DEV)return 'ok';
  // a lock written by an older version holds that install's random id: the same phone, so it moves to the new id
  if(OLDDEV&&s.j.d===OLDDEV)return bind();
  return 'bound'}catch(e){return driveWhy(e)==='scope'?'scope':'err'}}
let sLast=0;
async function sVerify(force){const me=accMe();if(isAdm()||!me||!appOn)return;if(!force&&Date.now()-sLast<60000)return;sLast=Date.now();
  await accCheck();if(!appOn)return;if(await sCheck(false)==='bound'&&accMe()&&accMe().h===me.h)sKick()}
function sKick(){accStop();const e=(accMe()||{}).e;LS.set('rasd_me',null);LS.set('rasd_gtok',null);appOn=false;try{stopScan()}catch(e){}closeSheet();$('#app').innerHTML='';view='home';gateShow('kick',e)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sVerify()});setInterval(()=>{if(!document.hidden)sVerify()},120000);
function accOut(){sheet(`<h2>${t('accOut')}</h2><div class="sb"><p>${t('accOutQ')}</p><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn bad" data-act="accOutY">${t('accOut')}</button></div></div>`)}
function accOutY(){accStop();closeSheet();LS.set('rasd_me',null);LS.set('rasd_gtok',null);appOn=false;$('#app').innerHTML='';view='home';gateShow('in')}
/* ----- admin: manage the list (writes rasd-access.json through the GitHub API) ----- */
let uList=null,uBusy=false;
const mask=e=>{const [a,d]=String(e).split('@');return (a.length<=2?a[0]+'*':a.slice(0,2)+'***'+a.slice(-1))+'@'+(d||'')};
function users(){if(!isAdm())return home();if(!uList&&!uBusy){uBusy=true;uLoad().then(l=>{uBusy=false;uList=l||{u:[]};if(view==='users')render()})}
  const names=LS.get('rasd_unames')||{};
  const rows=uList?(uList.u.length?uList.u.map(x=>`<div class="rowi"><span class="aic ua">${ic('user')}</span><div class="g">${(n=>n?`<h3 dir="auto">${esc(n)}</h3><div class="meta" dir="ltr">${esc(names[x.h])}</div>`:`<h3 dir="ltr" style="text-align:start">${esc(names[x.h]||x.n||'')}</h3>`)(names[x.h]&&personName(names[x.h]))}</div><button class="ib eb" data-ures="${x.h}" aria-label="${t('uReset')}" title="${t('uReset')}">${ic('restore')}</button><button class="ib xb" data-udel="${x.h}" aria-label="${t('del')}">${ic('trash')}</button></div>`).join(''):`<div class="empty" style="padding:28px">${t('uNone')}</div>`):`<div class="empty" style="padding:28px">${t('uLoad')}</div>`;
  return bar(t('users')).replace('data-go="home"','data-go="settings"')+`<main class="wrap">
  <h2 class="sh">${t('acc')}</h2><div class="grp" style="padding:0"><div class="rowi" style="border:0"><span class="aic ua" style="background:linear-gradient(#a98bff,#6a3df0)">${ic('user')}</span><div class="g"><h3 dir="ltr" style="text-align:start">${esc(accMe().e)}</h3><div class="meta">${t('uYou')}</div></div></div></div>
  ${rvHtml()}
  <h2 class="sh">${t('users')}</h2><div class="grp" style="padding:0">${rows}</div>
  </main><div class="dock"><div class="in"><button class="btn pri" data-act="uAdd">${ic('plus')} ${t('uAdd')}</button></div></div>`}
function uAdd(){
  sheet(`<h2>${t('uAdd')}</h2><div class="sb"><input class="f" id="uIn" type="email" dir="ltr" autocomplete="off" placeholder="${t('uPh')}"><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn pri" data-act="uAddY">${t('confirm')}</button></div></div>`);$('#veil').classList.add('top');setTimeout(()=>$('#uIn').focus(),120)}
/* the list lives in Firestore (rasd_users); a GitHub workflow copies it to rasd-access.json every few minutes, so no token is kept on the phone */
async function uWrite(fn,okMsg){
  try{const fx=await fbUser(),F=fx.fs,nm=LS.get('rasd_unames')||{};const cur=JSON.parse(JSON.stringify(uList||await uLoad()||{u:[]}));if(!Array.isArray(cur.u))cur.u=[];
    const before=new Map(cur.u.map(x=>[x.h,x])),nx=fn(JSON.parse(JSON.stringify(cur)));if(!nx)return false;const after=new Map(nx.u.map(x=>[x.h,x]));
    const acl=F.doc(fx.db,'rasd_cfg','acl');
    for(const [h,x] of after){const e=x.e||nm[h],o=before.get(h);
      if(!o){if(!e)continue;await F.setDoc(F.doc(fx.db,'rasd_users',e),{e,at:Date.now(),r:x.r||0},{merge:true});await F.setDoc(acl,{rm:F.arrayRemove(h)},{merge:true})}
      else if((x.r||0)!==(o.r||0)){if(e)await F.setDoc(F.doc(fx.db,'rasd_users',e),{e,r:x.r||0},{merge:true});await F.setDoc(acl,{rr:{[h]:x.r||0}},{merge:true})}}
    for(const [h,o] of before)if(!after.has(h)){const e=o.e||nm[h];if(e)await F.deleteDoc(F.doc(fx.db,'rasd_users',e));await F.setDoc(acl,{rm:F.arrayUnion(h)},{merge:true})}
    uList=nx;toast(okMsg,'ok');render();return true}catch(e){console.error(e);toast(t('uFail'),'bad');return false}}
/* admin list = the published file + anything added in Firestore that isn't copied yet */
async function uLoad(){const l=await accList()||{u:[]};const u=(l.u||[]).map(x=>({...x}));
  try{const fx=await fbUser(),sn=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_users')),nm=LS.get('rasd_unames')||{};
    try{const ac=await fx.fs.getDoc(fx.fs.doc(fx.db,'rasd_cfg','acl'));const rm=(ac.exists()&&ac.data().rm)||[];for(let i=u.length-1;i>=0;i--)if(rm.includes(u[i].h))u.splice(i,1)}catch(e){}
    for(const d of sn.docs){const e=(d.data().e||d.id).toLowerCase(),h=await sha(e);nm[h]=e;const x=u.find(y=>y.h===h);if(x){x.e=e;x.r=Math.max(x.r||0,d.data().r||0)}else if(h!==ADM)u.push({h,n:mask(e),e,r:d.data().r||0})}
    LS.set('rasd_unames',nm)}catch(e){console.warn('uLoad',e)}
  return {u}}
async function uAddY(){const e=($('#uIn').value||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return toast(t('uBad'),'bad');
  const h=await sha(e);if(h===ADM||(uList&&uList.u.some(x=>x.h===h)))return toast(t('uHave'),'bad');
  closeSheet();const nm=LS.get('rasd_unames')||{};nm[h]=e;LS.set('rasd_unames',nm);
  await uWrite(c=>{if(c.u.some(x=>x.h===h))return c;c.u.push({h,n:mask(e),e});return c},t('uAdded'))}
function uDel(h){const nm=(LS.get('rasd_unames')||{})[h]||((uList&&uList.u.find(x=>x.h===h))||{}).n||'';
  sheet(`<h2>${t('sure')}</h2><div class="sb"><p>${t('uDelQ',{e:'<b dir="ltr">'+esc(nm)+'</b>'})}</p><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn bad" data-udely="${h}">${t('del')}</button></div></div>`)}
function uRes(h){const nm=(LS.get('rasd_unames')||{})[h]||((uList&&uList.u.find(x=>x.h===h))||{}).n||'';
  sheet(`<h2>${t('uReset')}</h2><div class="sb"><p>${t('uResetQ',{e:'<b dir="ltr">'+esc(nm)+'</b>'})}</p><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn pri" data-uresy="${h}">${t('confirm')}</button></div></div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ures],[data-uresy]');if(!b)return;e.stopPropagation();if(b.dataset.ures)return uRes(b.dataset.ures);closeSheet();const h=b.dataset.uresy;uWrite(c=>{const x=c.u.find(y=>y.h===h);if(x)x.r=(x.r||0)+1;return c},t('uResetOk'))},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-udel],[data-udely]');if(!b)return;e.stopPropagation();if(b.dataset.udel)return uDel(b.dataset.udel);closeSheet();const h=b.dataset.udely;uWrite(c=>{c.u=c.u.filter(x=>x.h!==h);return c},t('uDel'))},true);
/* ---------- shared uploads (Firestore in the Firebase project, separate rasd_* collections) ---------- */
const FBC={apiKey:'AIzaSyBHsp1Ni04GqbmjhRESGpWjVJ0AcGh1NiQ',authDomain:'rasd-deab9.firebaseapp.com',projectId:'rasd-deab9',storageBucket:'rasd-deab9.firebasestorage.app',messagingSenderId:'200208659666',appId:'1:200208659666:web:91348003593ef4f6f2690b'},FBV='11.0.2';
Object.assign(T.ar,{upBtn:'ارفع',upT:'رفع الملف',upTa:'المعيد',upDate:'التاريخ',upHall:'الصالة رقم',upFrom:'من الساعة',upTo:'لحد الساعة',upNeed:'كمّل البيانات: {f}',upGo:'ارفع دلوقتي',upIng:'بنرفع…',upOk:'اترفع ✓',upAgain:'اترفع قبل كده {d} — لو رفعته تاني هيتحدّث',upFail:'الرفع ما نجحش، اتأكد من النت',upRules:'قاعدة البيانات لسه مش متظبطة',upSign:'سجّل دخول بجوجل الأول',
 upls:'الملفات المرفوعة',uplsSub:'كل اللي اترفع من كل الموبايلات',uplNone:'لسه محدش رفع حاجة',uplLoad:'بنحمّل…',uplAll:'حمّل الكل Excel',uplXl:'حمّل Excel',uplDel:'امسحه',uplDelQ:'هيتمسح «{n}» من الملفات المرفوعة.',uplBy:'رفعه',uplAt:'اترفع',uplHall:'صالة',uplCnt:'{c} كود · {n} اسم',other:'ملفات تانية',uplRef:'تحديث'});
Object.assign(T.en,{upBtn:'Upload',upT:'Upload file',upTa:'Teaching assistant',upDate:'Date',upHall:'Hall no.',upFrom:'From',upTo:'To',upNeed:'Fill in: {f}',upGo:'Upload now',upIng:'Uploading…',upOk:'Uploaded ✓',upAgain:'Uploaded before {d} — uploading again updates it',upFail:'Upload failed — check the internet',upRules:'The database isn’t set up yet',upSign:'Sign in with Google first',
 upls:'Uploaded files',uplsSub:'Everything uploaded from all phones',uplNone:'Nothing uploaded yet',uplLoad:'Loading…',uplAll:'Download all (Excel)',uplXl:'Download Excel',uplDel:'Delete',uplDelQ:'“{n}” will be deleted from the uploaded files.',uplBy:'Uploaded by',uplAt:'Uploaded',uplHall:'Hall',uplCnt:'{c} codes · {n} names',other:'Other files',uplRef:'Refresh'});
let fb=null;
async function fbLoad(){if(fb)return fb;const u=n=>`https://www.gstatic.com/firebasejs/${FBV}/firebase-${n}.js`;const [a,au,fs]=await Promise.all([import(u('app')),import(u('auth')),import(u('firestore'))]);const app=a.initializeApp(FBC,'rasd');fb={au,fs,auth:au.getAuth(app),db:fs.getFirestore(app)};return fb}
async function fbUser(){const f=await fbLoad(),me=accMe();if(!me)throw new Error('sign');
  if(!f.auth.currentUser)await new Promise(r=>{const un=f.au.onAuthStateChanged(f.auth,()=>{un();r()});setTimeout(r,3000)});
  const cu=f.auth.currentUser;if(cu&&(cu.email||'').toLowerCase()===me.e)return f;
  if(cu)await f.au.signOut(f.auth);
  for(let i=0;i<2;i++){if(!await sTok())throw new Error('sign');try{await f.au.signInWithCredential(f.auth,f.au.GoogleAuthProvider.credential(null,gtok()));return f}catch(e){LS.set('rasd_gtok',null);if(i)throw e}}}
const fsErr=e=>e&&e.msg?e.msg:String(e&&(e.code||e.message)||e).includes('permission')?t('upRules'):String(e&&e.message)==='sign'?t('upSign'):t('upFail');
const pName=n=>{const x=nmMatch(n);return x?{k:x.k,n:x.n,u:x.u,late:x.late,lw:x.lw,sec:x.a+','+x.b}:null};
const isoD=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const dayN=s=>{try{return new Date(s+'T12:00').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(e){return s}};
const tm=s=>{if(!s)return '';const [h,m]=s.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'})};
let presOpen=false;
async function presPing(open){const me=accMe();if(!me||!appOn||document.hidden&&!open)return;try{const fx=await fbUser(),now=Date.now(),o=!presOpen;presOpen=true;
  await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_presence',me.e),{e:me.e,ta:profGet().ta||'',last:now,off:false,ver:(()=>{try{return RasdNative.version()}catch(e){return 'web'}})(),...(o?{lastOpen:now,dev:devModel()}:{})},{merge:true})}catch(e){}}
function devModel(){try{const n=RasdNative.model();if(n)return n}catch(e){}const m=/Android [\d.]+;\s*([^;)]+?)(?:\s+Build\/[^;)]*)?[;)]/.exec(navigator.userAgent);return m?m[1].trim():(/iPhone|iPad/.test(navigator.userAgent)?'iPhone':'Web')}
async function presOff(){const me=accMe();if(!me||!fb||!fb.auth.currentUser)return;try{await fb.fs.setDoc(fb.fs.doc(fb.db,'rasd_presence',me.e),{last:Date.now(),off:true},{merge:true})}catch(e){}}
setInterval(()=>presPing(),60000);document.addEventListener('visibilitychange',()=>{if(document.hidden)presOff();else{presOpen=false;presPing(true);cfgLoad();fcLoad();fcStop();fcWatch()}});
let upQ=null,upSyncAt=0;
async function upSync(force){const me=accMe();if(!me||!D.files.some(f=>f.up))return;if(!force&&Date.now()-upSyncAt<60000)return;upSyncAt=Date.now();
  try{const fx=await fbUser(),c=fx.fs.collection(fx.db,'rasd_uploads'),q=await fx.fs.getDocs(isAdm()?c:fx.fs.query(c,fx.fs.where('by','==',me.e))),have=new Set(q.docs.map(d=>d.id));let ch=false;
    for(const f of D.files)if(f.up&&!have.has(f.id)){delete f.up;delete f.secIds;ch=true}if(ch){save();if(['browse','cont','preview'].includes(view))render()}}catch(e){upSyncAt=0}}
const TIMES=Array.from({length:30},(_,i)=>String(7+Math.floor(i/2)).padStart(2,'0')+':'+(i%2?'30':'00'));
const tpk=(id,v='')=>`<span class="npw" style="display:block"><button type="button" class="f tpk ${v?'':'ph'}" data-tpk="${id}">${v?esc(tm(v)):t('tpPick')}<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></button><input type="hidden" id="${id}" value="${esc(v)}"></span>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-tpk],[data-tv]');const open=document.querySelector('.tdrop');
  if(!b){if(open&&!e.target.closest('.tdrop'))open.remove();return}e.stopPropagation();
  if(b.dataset.tv){const w=b.closest('.npw'),btn=w.querySelector('[data-tpk]'),inp=w.querySelector('input');inp.value=b.dataset.tv;btn.childNodes[0].textContent=tm(b.dataset.tv);btn.classList.remove('ph');b.closest('.tdrop').remove();
    if(inp.id==='sFrom'){const to=$('#sTo');if(to&&!to.value){const i=TIMES.indexOf(inp.value);if(i>-1&&TIMES[i+4]){to.value=TIMES[i+4];const tb=to.parentNode.querySelector('[data-tpk]');tb.childNodes[0].textContent=tm(to.value);tb.classList.remove('ph')}}}return}
  const was=open&&open.parentNode===b.parentNode;if(open)open.remove();if(was)return;
  const cur=b.parentNode.querySelector('input').value,dd=document.createElement('div');dd.className='ndrop tdrop';dd.innerHTML=TIMES.map(x=>`<button type="button" data-tv="${x}" class="${x===cur?'on':''}">${tm(x)}</button>`).join('');b.parentNode.appendChild(dd);
  const on=dd.querySelector('.on')||dd.querySelector('[data-tv="09:00"]');if(on)dd.scrollTop=on.offsetTop-dd.clientHeight/2;
  const br=b.getBoundingClientRect(),sh=$('#sheet').getBoundingClientRect();if(sh.bottom-br.bottom<dd.offsetHeight+14&&br.top-sh.top>sh.bottom-br.bottom)dd.classList.add('up')},true);
const DAYS=()=>L()==='ar'?['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DORDER=[6,0,1,2,3,4,5];
const profGet=()=>{const p=LS.get('rasd_prof')||{};return {ta:p.ta||LS.get('rasd_ta')||'',slots:Array.isArray(p.slots)?p.slots:[]}};
const profOk=()=>{const p=profGet();return !!(p.ta&&p.slots.length)};
const secNums=s=>String(s||'').split(/[^0-9]+/).filter(Boolean).map(Number);
function slotFor(f,dateStr){const p=profGet(),a=secOf(f.name);
  if(a){const i=p.slots.findIndex(s=>secNums(s.secs).some(x=>a.s.includes(x)));if(i>-1)return {i,why:'sec'}}
  const wd=new Date((dateStr||isoD(Date.now()))+'T12:00').getDay();const xs=p.slots.map((s,i)=>[s,i]).filter(([s])=>+s.d===wd);
  if(xs.length===1)return {i:xs[0][1],why:'day'};return {i:p.slots.length===1?0:-1,why:''}}
function profSheet(after){const p=profGet();let addD=new Date().getDay();
  const keep=()=>{const x=$('#pTa');if(x)p.ta=x.value.trim()};
  let draw=()=>{sheet(`<h2>${ic('cal')} ${t('prT')}</h2><div class="sb"><div class="meta" style="margin-top:6px">${after?t('prFirst'):t('prSub')}</div>
  <label for="pTa">${t('upTa')}</label><input class="f" id="pTa" dir="auto" value="${esc(p.ta)}" placeholder="${esc(t('prTaPh'))}">
  <h3 class="prh">${t('prSlots')}</h3>
  <div class="slots">${p.slots.length?p.slots.map((s,i)=>`<div class="slot"><span class="sd">${esc(DAYS()[s.d]||'—')}</span><div class="g"><b>${s.secs?`<span dir="ltr">Sec ${esc(s.secs)}</span>`:`${t('uplHall')} ${esc(s.hall)}`}</b><small>${s.secs?`${t('uplHall')} ${esc(s.hall)} · `:''}${esc(tm(s.from))} – ${esc(tm(s.to))}</small></div><button type="button" class="ib xb" data-sd="${i}" aria-label="${t('del')}">${ic('trash')}</button></div>`).join(''):`<div class="slot empty2">${t('prNoSlots')}</div>`}</div>
  <div class="sadd"><b class="sadh">${ic('plus')} ${t('prAddSlot')}</b><div class="dchips">${DORDER.map(d=>`<button type="button" data-dd="${d}" class="${d===addD?'on':''}">${DAYS()[d]}</button>`).join('')}</div>
   <div class="g2"><div><label for="sHall">${t('upHall')}</label><input class="f" id="sHall" inputmode="numeric" dir="auto" placeholder="113"></div><div><label for="sSecs">${t('prSecs')}</label><input class="f" id="sSecs" inputmode="numeric" dir="ltr" placeholder="11,12"></div></div>
   <div class="g2"><div><label>${t('upFrom')}</label>${tpk('sFrom')}</div><div><label>${t('upTo')}</label>${tpk('sTo')}</div></div>
   <button type="button" class="btn full" id="sAdd" style="margin-top:12px">${ic('plus')} ${t('prAddBtn')}</button></div>
  <div class="acts"><button class="btn pri" id="pSave">${after?t('prNext'):t('save')}</button><button class="btn" data-act="close">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top')};
  const addSlot=quiet=>{const s={d:addD,hall:$('#sHall').value.trim(),secs:$('#sSecs').value.trim().replace(/\s+/g,''),from:$('#sFrom').value,to:$('#sTo').value};
    if(!s.hall&&!s.from&&!s.to)return quiet?true:toast(t('upNeed',{f:t('upHall')}),'bad');
    const miss=[['hall','upHall'],['from','upFrom'],['to','upTo']].filter(([k])=>!s[k]).map(([,l])=>t(l));if(miss.length){toast(t('upNeed',{f:miss.join('، ')}),'bad');return false}
    p.slots.push(s);p.slots.sort((a,b)=>DORDER.indexOf(+a.d)-DORDER.indexOf(+b.d)||String(a.from).localeCompare(String(b.from)));return true};
  const onC=e=>{const d=e.target.closest('[data-dd]');if(d){addD=+d.dataset.dd;$('#sheet').querySelectorAll('[data-dd]').forEach(x=>x.classList.toggle('on',x===d));return}
    const x=e.target.closest('[data-sd]');if(x){keep();p.slots.splice(+x.dataset.sd,1);return draw()}
    if(e.target.closest('#sAdd')){keep();if(addSlot(false))draw();return}
    if(e.target.closest('#pSave')){keep();if(!addSlot(true))return;if(!nameOk(p.ta))return toast(t('upNeed',{f:t('upTa')}),'bad');p.ta=bareName(p.ta);if(!p.slots.length)return toast(t('prNoSlots'),'bad');
      LS.set('rasd_prof',p);LS.set('rasd_ta',p.ta);toast(t('prSaved'),'ok');if(after)return after();closeSheet()}};
  const draw0=draw;draw=()=>{draw0();$('#sheet').onclick=onC};draw()}
function upNext(ok){if(!upQ)return;if(ok)upQ.done++;upQ.i++;
  if(upQ.i<upQ.ids.length){cur=upQ.ids[upQ.i];const f=F();if(upQ.auto){const p=profGet(),r=slotFor(f,upQ.date);if(r.i>-1){const s=p.slots[r.i],v={ta:p.ta,date:upQ.date,hall:s.hall,from:s.from,to:s.to};f.meta=v;return uplDo(f,v,null)}}return uplSheet()}
  const n=upQ.done;upQ=null;selMode=false;sel.clear();closeSheet();render();if(n)toast(t('upAllOk',{n:fmt(n)}),'ok')}
async function secClaim(fx,f,me){const a=secOf(f.name),ids=a?a.s.map(x=>a.g+'_S'+x):[];
  for(const id of ids){const d=await fx.fs.getDoc(fx.fs.doc(fx.db,'rasd_secs',id));if(d.exists()&&d.data().fid!==f.id){const x=d.data();const e=new Error('secdup');e.msg=t('secDupUp',{s:fmt(+id.split('_S').pop()),f:x.name||'',b:taShown(x)});throw e}}
  for(const id of (f.secIds||[]))if(!ids.includes(id)){try{await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_secs',id))}catch(e){}}
  for(const id of ids)await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_secs',id),{fid:f.id,name:f.name,by:me.e});f.secIds=ids}
async function uplDo(f,v,b){try{const fx=await fbUser(),p=pName(f.name)||{},me=accMe(),s=f.records.slice().sort((a,b)=>a.t-b.t);await secClaim(fx,f,me);
      await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_uploads',f.id),{fid:f.id,name:f.name,k:p.k||'',n:p.n||0,u:p.u||'',late:!!p.late,lw:p.lw||'',sec:p.sec||'',...v,ta:engName(v.ta),by:me.e,at:fx.fs.serverTimestamp(),
        codes:s.filter(r=>!r.nm).map(r=>({c:r.code,q:r.qty??null})),names:s.filter(r=>r.nm).map(r=>({n:r.code,q:r.qty??null}))});
      f.up=Date.now();save();if(upQ)return upNext(true);closeSheet();toast(t('upOk'),'ok');render()}
    catch(e){console.error(e);if(b){b.disabled=false;b.innerHTML=ic('upl')+' '+t('upGo')}toast(fsErr(e),'bad');if(upQ&&!b){upQ.auto=false;upQ.i--;upNext(false)}}}
function uplSheet(){const f=F();if(!f)return toast(t('openFirst'),'bad');if(!f.records.length)return toast(t('fileEmpty'),'bad');
  if(!profOk())return profSheet(uplSheet);
  const p=profGet(),m=f.meta||{},nc=f.records.filter(r=>!r.nm).length,nn=f.records.length-nc,qn=upQ?upQ.ids.length:0;
  let date=m.date||(upQ&&upQ.date)||isoD(Date.now());
  let mi=p.slots.findIndex(s=>s.hall===m.hall&&s.from===m.from&&s.to===m.to),r=mi>-1?{i:mi,why:''}:slotFor(f,date),si=r.i;
  const cards=()=>p.slots.map((s,i)=>`<button type="button" class="scard ${i===si?'on':''}" data-si="${i}"><span class="sd">${esc(DAYS()[s.d]||'—')}</span><span class="g"><b>${s.secs?`<span dir="ltr">Sec ${esc(s.secs)}</span>`:`${t('uplHall')} ${esc(s.hall)}`}</b><small>${s.secs?`${t('uplHall')} ${esc(s.hall)} · `:''}${esc(tm(s.from))} – ${esc(tm(s.to))}</small></span>${i===r.i&&r.why==='sec'?`<em>${t('upMatch')}</em>`:''}<i class="rd">${ic('check')}</i></button>`).join('');
  sheet(`<h2>${ic('upl')} ${t('upT')}${qn>1?` <small class="upof">${t('upOf',{i:fmt(upQ.i+1),n:fmt(qn)})}</small>`:''}</h2><div class="sb">
  <div class="upinfo">${xlIcon}<div class="g"><b dir="ltr">${esc(f.name)}</b><span>${t('uplCnt',{c:fmt(nc),n:fmt(nn)})}${f.up?` · <span class="upd">${ic('check')} ${t('upDone')}</span>`:''}</span></div></div>
  <div class="tarow"><span class="aic ua">${ic('user')}</span><div class="g"><small>${t('upTa')}</small><b dir="auto">${esc(p.ta)}</b></div><button type="button" class="btn sm2" id="uProf">${ic('edit')} ${t('prEdit')}</button></div>
  <label for="uDate">${t('upDate')}</label><input class="f" type="date" id="uDate" value="${esc(date)}">
  <label>${t('upPick')}</label><div class="scards" id="uCards">${cards()}</div>
  ${qn>1&&upQ.i<qn-1?`<label class="swrow" style="margin-top:12px"><span class="g"><b style="font-size:15px">${t('upAuto')}</b><small>${t('upAutoSub')}</small></span><input type="checkbox" class="sw2" id="uAuto"></label>`:''}
  <div class="acts"><button class="btn pri" id="uGo">${ic('upl')} ${t('upGo')}</button><button class="btn" data-act="close" id="uCancel">${t('cancel')}</button></div></div>`);$('#veil').classList.add('top');
  if(upQ)$('#uCancel').addEventListener('click',()=>{upQ=null},{once:true});
  $('#uProf').onclick=()=>profSheet(uplSheet);
  $('#uDate').onchange=e=>{date=e.target.value;if(r.why!=='sec'&&mi<0){r=slotFor(f,date);si=r.i;$('#uCards').innerHTML=cards()}};
  $('#uCards').onclick=e=>{const c=e.target.closest('[data-si]');if(!c)return;si=+c.dataset.si;$('#uCards').querySelectorAll('.scard').forEach(x=>x.classList.toggle('on',x===c))};
  $('#uGo').onclick=()=>{if(!date)return toast(t('upNeed',{f:t('upDate')}),'bad');if(si<0||!p.slots[si])return toast(t('upPickNeed'),'bad');
    const s=p.slots[si],v={ta:p.ta,date,hall:s.hall,from:s.from,to:s.to};f.meta=v;save();const b=$('#uGo');b.disabled=true;b.innerHTML=t('upIng');
    if(upQ){upQ.date=date;if($('#uAuto')&&$('#uAuto').checked)upQ.auto=true}
    uplDo(f,v,b)}}
/* admin: mirror the allow list so the database lets those e-mails upload */
async function fsAllow(email,on){try{const fx=await fbUser(),r=fx.fs.doc(fx.db,'rasd_users',email.toLowerCase());if(on)await fx.fs.setDoc(r,{e:email.toLowerCase(),at:Date.now()},{merge:true});else await fx.fs.deleteDoc(r)}catch(e){console.warn('fsAllow',e)}}
async function fsSyncAllow(){if(!isAdm()||!uList)return;const nm=LS.get('rasd_unames')||{};for(const x of uList.u){if(nm[x.h])await fsAllow(nm[x.h],true)}}
let upl=null,uplBusy=false,uplErrMsg='';
async function uplLoad(){uplBusy=true;uplErrMsg='';try{const fx=await fbUser(),q=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_uploads'));upl=q.docs.map(d=>({id:d.id,...d.data()}))}catch(e){console.error(e);upl=[];uplErrMsg=fsErr(e)}uplBusy=false;if(view==='uploads')render()}
const uplTs=x=>x.at&&x.at.toMillis?x.at.toMillis():0,secLbl=x=>x.k?['Sec '+x.sec,x.u,x.late?(x.lw||'Late'):''].filter(Boolean).join(' · '):x.name;
function uplGroups(){const g={};for(const x of upl||[]){const key=x.k?x.k+' '+x.n:'~';(g[key]=g[key]||[]).push(x)}
  return Object.keys(g).sort((a,b)=>a==='~'?1:b==='~'?-1:a.slice(0,2).localeCompare(b.slice(0,2))||(+a.slice(3))-(+b.slice(3))).map(k=>[k,g[k].sort((a,b)=>String(a.sec).localeCompare(String(b.sec),undefined,{numeric:true})||(a.late-b.late)||a.u.localeCompare(b.u))])}
function uploads(){if(!isAdm())return home();if(!upl&&!uplBusy)uplLoad();
  const body=!upl?`<div class="empty" style="padding:28px">${t('uplLoad')}</div>`:uplErrMsg?`<div class="empty" style="padding:28px">${esc(uplErrMsg)}</div>`:!upl.length?`<div class="empty" style="padding:28px">${t('uplNone')}</div>`:
   uplGroups().map(([k,xs])=>`<div class="uph"><h2 class="sh" dir="ltr">${k==='~'?t('other'):esc(k)} · ${fmt(xs.length)}</h2><button class="btn" data-upg="${esc(k)}">${ic('dl')} ${t('uplAll')}</button></div><div class="grp" style="padding:0">${xs.map(x=>`<button class="rowi upr ${uplSel&&uplSel.has(x.id)?'pk':''}" ${uplSel?`data-ups="${esc(x.id)}"`:`data-upo="${esc(x.id)}"`}>${uplSel?ckc(uplSel.has(x.id)):''}<span class="aic ua" style="background:linear-gradient(${x.k==='HW'?'#a98bff,#6a3df0':'#3fd6c3,#0f9488'})">${ic('file')}</span><div class="g"><h3 dir="ltr" style="text-align:start">${esc(secLbl(x))}</h3>
     <div class="meta">${esc(x.ta||'')} · ${esc(dayN(x.date||''))}</div><div class="meta">${t('uplHall')} ${esc(x.hall||'')} · ${esc(tm(x.from))} – ${esc(tm(x.to))} · ${t('uplCnt',{c:fmt((x.codes||[]).length),n:fmt((x.names||[]).length)})}</div></div>${ic('chev','style="width:22px;height:22px"')}</button>`).join('')}</div>`).join('');
  return bar(uplSel?t('selected',{n:fmt(uplSel.size)}):t('upls'),`<button class="ib" data-act="uplRef" aria-label="${t('uplRef')}">${ic('restore')}</button>${upl&&upl.length?`<button class="btn" style="min-height:42px;padding:0 12px;margin-inline-end:6px" data-act="uplSelT">${ic(uplSel?'x':'checks')} ${uplSel?t('cancel'):t('selDel')}</button>`:''}`).replace('data-go="home"','data-go="settings"')+`<main class="wrap">${body}</main>`+(uplSel?`<div class="dock"><div class="in"><button class="btn" data-act="uplSelAll">${t('selAll')}</button><button class="btn bad" data-act="uplDelSel" ${uplSel.size?'':'disabled'}>${ic('trash')} ${t('uplDelN',{n:fmt(uplSel.size)})}</button></div></div>`:'')}
let uplSel=null;
async function uplDelIds(ids){const fx=await fbUser();for(const id of ids){try{const q=await fx.fs.getDocs(fx.fs.query(fx.fs.collection(fx.db,'rasd_secs'),fx.fs.where('fid','==',id)));for(const x of q.docs)await fx.fs.deleteDoc(x.ref)}catch(err){console.warn(err)}
  await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_uploads',id));const lf=D.files.find(f=>f.id===id);if(lf){delete lf.up;delete lf.secIds}}
  upl=upl.filter(y=>!ids.includes(y.id));save()}
const aoaOf=x=>{const c=x.codes||[],n=x.names||[],h=[t('code'),t('qty')];if(n.length)h.push(t('nmName'),t('qty'));const a=[h];for(let i=0;i<Math.max(c.length,n.length);i++){const r=[c[i]?c[i].c:'',c[i]?c[i].q??'':''];if(n.length)r.push(n[i]?n[i].n:'',n[i]?n[i].q??'':'');a.push(r)}return a};
const infoAoa=x=>[[t('upTa'),x.ta||''],[t('upDate'),dayN(x.date||'')],[t('upHall'),x.hall||''],[t('upFrom'),tm(x.from)],[t('upTo'),tm(x.to)],[t('uplBy'),x.by||''],[]];
async function uplXlsx(xs,fname){try{await needX()}catch(e){return toast(t('needNet'),'bad')}const wb=XLSX.utils.book_new();if(L()==='ar')wb.Workbook={Views:[{RTL:true}]};const used=new Set();
  for(const x of xs){const ws=XLSX.utils.aoa_to_sheet(aoaOf(x));ws['!cols']=[{wch:24},{wch:14},{wch:24},{wch:12}];let sn=(x.k?secLbl(x).replace(/ · /g,' '):x.name).replace(/[\\\/?*\[\]:]/g,' ').slice(0,31)||'Sheet';let i=2;while(used.has(sn))sn=sn.slice(0,28)+' '+i++;used.add(sn);XLSX.utils.book_append_sheet(wb,ws,sn)}
  saveFile(new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),fname.replace(/[\\/:*?"<>|]/g,'_')+'.xlsx')}
function uplOpen(id){const x=(upl||[]).find(y=>y.id===id);if(!x)return;
  sheet(`<h2 dir="ltr" style="text-align:start">${esc(x.name)}</h2><div class="sb"><dl class="kv"><dt>${t('upTa')}</dt><dd>${esc(x.ta||'')}</dd><dt>${t('upDate')}</dt><dd>${esc(dayN(x.date||''))}</dd><dt>${t('upHall')}</dt><dd>${esc(x.hall||'')}</dd><dt>${t('upFrom')}</dt><dd>${esc(tm(x.from))}</dd><dt>${t('upTo')}</dt><dd>${esc(tm(x.to))}</dd><dt>${t('uplBy')}</dt><dd dir="ltr" style="text-align:start">${esc(x.by||'')}</dd><dt>${t('uplAt')}</dt><dd>${uplTs(x)?when(uplTs(x)):''}</dd><dt>${t('codes')}</dt><dd>${t('uplCnt',{c:fmt((x.codes||[]).length),n:fmt((x.names||[]).length)})}</dd></dl>
  <div class="g2" style="margin-top:14px"><button class="btn" data-upv="${esc(id)}">${ic('grid')} ${t('xlView')}</button><button class="btn pri" data-upx="${esc(id)}">${ic('dl')} ${t('uplXl')}</button></div><div class="acts"><button class="btn bad" data-upd="${esc(id)}">${ic('trash')} ${t('uplDel')}</button><button class="btn" data-act="close">${t('ok')}</button></div></div>`)}
let lpT=null,lpFired=false,lpXY=null;
document.addEventListener('pointerdown',e=>{lpFired=false;const r=e.target.closest('[data-lp]');if(!r||selMode||e.target.closest('.ra,.eb,.xb'))return;lpFired=false;lpXY=[e.clientX,e.clientY];clearTimeout(lpT);
  lpT=setTimeout(()=>{lpFired=true;setTimeout(()=>{lpFired=false},700);selMode=true;sel=new Set([r.dataset.lp]);try{RasdNative.vibrate(30)}catch(x){try{navigator.vibrate(30)}catch(y){}}render()},480)});
['pointerup','pointercancel','pointerleave'].forEach(n=>document.addEventListener(n,()=>clearTimeout(lpT)));
document.addEventListener('pointermove',e=>{if(lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>10)clearTimeout(lpT)});
document.addEventListener('click',e=>{if(lpFired){lpFired=false;e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-lp]'))e.preventDefault()});
document.addEventListener('change',e=>{if(e.target.id==='sSleep'){const r=$('#sSleepRow');if(r)r.classList.toggle('off',!e.target.checked)}});
document.addEventListener('change',async e=>{if(e.target.id!=='shT'||!isAdm())return;const on=e.target.checked;e.target.disabled=true;
  try{const fx=await fbUser();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_cfg','main'),{shared:on,at:Date.now()},{merge:true});LS.set('rasd_cfg',{...(LS.get('rasd_cfg')||{}),shared:on});toast(on?t('shOnAll'):t('shOffAll'),'ok')}
  catch(err){e.target.checked=!on;toast(fsErr(err),'bad')}e.target.disabled=false});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ups],[data-upo],[data-upx],[data-upv],[data-upd],[data-updy],[data-upg]');if(!b)return;e.stopPropagation();const d=b.dataset;
  if(d.ups){uplSel.has(d.ups)?uplSel.delete(d.ups):uplSel.add(d.ups);return render()}
  if(d.upo)return uplOpen(d.upo);
  if(d.upx){const x=upl.find(y=>y.id===d.upx);return uplXlsx([x],x.name)}
  if(d.upv){const x=upl.find(y=>y.id===d.upv);if(!x)return;closeSheet();xlSrc={title:x.name,aoa:aoaOf(x)};return go('xlview')}
  if(d.upg){const g=uplGroups().find(([k])=>k===d.upg);return g&&uplXlsx(g[1],(d.upg==='~'?'Rasd':d.upg)+' - '+isoD(Date.now()))}
  if(d.upd){const x=upl.find(y=>y.id===d.upd);return sheet(`<h2>${t('sure')}</h2><div class="sb"><p>${t('uplDelQ',{n:'<b dir="ltr">'+esc(x.name)+'</b>'})}</p><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn bad" data-updy="${esc(x.id)}">${t('del')}</button></div></div>`)}
  if(d.updy){closeSheet();try{await uplDelIds([d.updy]);toast(t('deleted'),'ok');render()}catch(err){toast(fsErr(err),'bad')}}},true);
const FILES_URL='https://mahmoudbassiuoni.github.io/rasd/files/';
async function reqSend(k){const n=$('#gNote'),b=document.querySelector('[data-gate=req]');if(b)b.disabled=true;
  try{const fx=await fbUser(),me=accMe();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_reqs',k+'_'+me.e),{e:me.e,k,at:Date.now()});if(n)n.textContent=t('rqSent');if(b)b.classList.add('hide')}
  catch(e){console.error(e);if(b)b.disabled=false;toast(fsErr(e),'bad')}}
let rList=null,vList=null,pList=null,rvBusy=false,reqN=0;
async function rvLoad(){if(!isAdm())return;rvBusy=true;try{const fx=await fbUser();const [r,v,pr]=await Promise.all([fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_reqs')),fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_viewers')),fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_presence')).catch(()=>({docs:[]}))]);pList=pr.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.last||0)-(a.last||0));
  rList=r.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0));vList=v.docs.map(d=>({id:d.id,...d.data()}));reqN=rList.length;
  try{const sn=await fx.fs.getDocs(fx.fs.collection(fx.db,'rasd_names')),gn={};for(const d of sn.docs){const x=d.data();if(x.nm)gn[d.id]=x.nm}LS.set('rasd_gnames',gn)}catch(e){console.warn('names',e)}}catch(e){console.warn(e);rList=rList||[];vList=vList||[]}rvBusy=false;if(view==='users'||view==='settings')render()}
async function reqDecide(id,ok){const r=(rList||[]).find(x=>x.id===id);if(!r)return;
  try{const fx=await fbUser();
    if(ok){if(r.k==='app'){const h=await sha(r.e);if(!uList)uList=await uLoad()||{u:[]};const nm=LS.get('rasd_unames')||{};nm[h]=r.e;LS.set('rasd_unames',nm);
        if(!uList.u.some(x=>x.h===h)){const done=await uWrite(c=>{if(!c.u.some(x=>x.h===h))c.u.push({h,n:mask(r.e),e:r.e});return c},t('rqOk'));if(!done)return}
        await fsAllow(r.e,true)}
      else await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_viewers',r.e),{e:r.e,at:Date.now()})}
    await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_reqs',id));rList=rList.filter(x=>x.id!==id);reqN=rList.length;
    if(ok&&r.k==='web')vList=[...(vList||[]).filter(x=>x.id!==r.e),{id:r.e,e:r.e}];toast(ok?t('rqOk'):t('rqNo'),ok?'ok':'');render()}
  catch(e){console.error(e);toast(fsErr(e),'bad')}}
function vAdd(){sheet(`<h2>${t('vAdd')}</h2><div class="sb"><input class="f" id="vIn" type="email" dir="ltr" autocomplete="off" placeholder="${t('uPh')}"><div class="acts"><button class="btn" data-act="close">${t('cancel')}</button><button class="btn pri" id="vOk">${t('confirm')}</button></div></div>`);$('#veil').classList.add('top');setTimeout(()=>$('#vIn').focus(),120);
  $('#vOk').onclick=async()=>{const e=($('#vIn').value||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))return toast(t('uBad'),'bad');
    try{const fx=await fbUser();await fx.fs.setDoc(fx.fs.doc(fx.db,'rasd_viewers',e),{e,at:Date.now()});vList=[...(vList||[]).filter(x=>x.id!==e),{id:e,e}];closeSheet();toast(t('vAdded'),'ok');render()}catch(err){toast(fsErr(err),'bad')}}}
async function vDel(id){try{const fx=await fbUser();await fx.fs.deleteDoc(fx.fs.doc(fx.db,'rasd_viewers',id));vList=vList.filter(x=>x.id!==id);toast(t('uDel'),'ok');render()}catch(e){toast(fsErr(e),'bad')}}
let reqUnsub=null;const reqSeen=new Set(LS.get('rasd_rqseen')||[]);
async function reqWatch(){if(!isAdm()||reqUnsub)return;try{const fx=await fbUser();reqUnsub=fx.fs.onSnapshot(fx.fs.collection(fx.db,'rasd_reqs'),sn=>{
  rList=sn.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0));reqN=rList.length;
  reqCheck();
  if(view==='users'||view==='settings')render()},()=>{reqUnsub=null})}catch(e){}}
// how to show one access request the moment it arrives: 'pop' = the sheet (the app is in front and free),
// 'note' = a phone notification (the app is in the background, or a sheet or the camera is open), '' = nothing
// (already shown on this phone, or already announced by the push while the app was away: it pops when the app comes back)
function reqHow(r,seen,hidden,busy){if(seen.has(r.id+'|'+(r.at||0)))return '';if(hidden&&r.notified===true)return '';return hidden||busy?'note':'pop'}
// every request shown here is marked "notified", so the alert job on GitHub does not send it again hours later
// in front, one sheet at a time: the others wait for the next change, as before (the requests list shows them all)
function reqCheck(){if(!rList||!isAdm())return;const busy=$('#veil').classList.contains('on')||scanning;let popped=false,ch=false;
  for(const r of rList){const h=reqHow(r,reqSeen,document.hidden,busy);if(!h||(h==='pop'&&popped))continue;
    if(h==='pop'){reqPop(r);popped=true}else{reqSeen.add(r.id+'|'+(r.at||0));ch=true;try{RasdNative.reqNotify(r.e||'',r.k==='web')}catch(e){}}
    if(r.notified!==true)reqMark(r)}
  if(ch)LS.set('rasd_rqseen',[...reqSeen].slice(-200))}
async function reqMark(r){r.notified=true;try{const fx=await fbUser();await fx.fs.updateDoc(fx.fs.doc(fx.db,'rasd_reqs',r.id),{notified:true})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!appOn||!isAdm())return;if(!reqUnsub)reqWatch();else reqCheck()});
function reqPop(r){reqSeen.add(r.id+'|'+(r.at||0));LS.set('rasd_rqseen',[...reqSeen].slice(-200));try{RasdNative.vibrate(40)}catch(e){}
  sheet(`<h2>🔔 ${t('rqPopT')}</h2><div class="sb"><div class="rowi" style="padding:12px 0;border:0"><span class="aic ua" style="background:linear-gradient(${r.k==='web'?'#3fd6c3,#0f9488':'#ffc145,#ef8a00'})">${ic(r.k==='web'?'cloud':'user')}</span><div class="g"><h3 dir="ltr" style="text-align:start;word-break:break-all">${esc(r.e)}</h3><div class="meta">${r.k==='web'?t('rqWeb'):t('rqApp')}</div></div></div>
  <div class="acts"><button class="btn pri" data-rqy="${esc(r.id)}">${ic('check')} ${t('rqOkB')}</button><button class="btn bad" data-rqn="${esc(r.id)}">${ic('x')} ${t('rqNoB')}</button></div><button class="btn full" style="margin-top:8px" data-act="close">${t('rqLater')}</button></div>`)}
window.__openReqs=()=>{if(!isAdm())return;uList=null;vList=null;go('users')};
function rvHtml(){if(!rList&&!rvBusy)rvLoad();
  const rq=!rList?`<div class="empty" style="padding:20px">${t('uLoad')}</div>`:!rList.length?`<div class="empty" style="padding:20px">${t('rqNone')}</div>`:rList.map(r=>`<div class="rowi"><span class="aic ua" style="background:linear-gradient(${r.k==='web'?'#3fd6c3,#0f9488':'#ffc145,#ef8a00'})">${ic(r.k==='web'?'cloud':'user')}</span><div class="g"><h3 dir="ltr" style="text-align:start">${esc(r.e)}</h3><div class="meta">${r.k==='web'?t('rqWeb'):t('rqApp')}${r.at?' · '+when(r.at.toMillis?r.at.toMillis():r.at):''}</div></div><button class="ib rqb ok" data-rqy="${esc(r.id)}" aria-label="ok">${ic('check')}</button><button class="ib rqb" data-rqn="${esc(r.id)}" aria-label="no">${ic('x')}</button></div>`).join('');
  const vw=!vList?`<div class="empty" style="padding:20px">${t('uLoad')}</div>`:!vList.length?`<div class="empty" style="padding:20px">${t('vNone')}</div>`:vList.map(v=>`<div class="rowi"><span class="aic ua" style="background:linear-gradient(#3fd6c3,#0f9488)">${ic('user')}</span><div class="g"><h3 dir="ltr" style="text-align:start">${esc(v.e||v.id)}</h3></div><button class="ib xb" data-vdel="${esc(v.id)}" aria-label="${t('del')}">${ic('trash')}</button></div>`).join('');
  const on=x=>!x.off&&Date.now()-(x.last||0)<150000,onN=(pList||[]).filter(on).length;
  const pr=!pList?`<div class="empty" style="padding:20px">${t('uLoad')}</div>`:!pList.length?`<div class="empty" style="padding:20px">${t('prsNone')}</div>`:pList.map(x=>`<div class="rowi"><span class="aic ua prs ${on(x)?'on':''}" style="background:linear-gradient(${on(x)?'#3ddc84,#139a4b':'#94a3b8,#64748b'})">${ic('user')}</span><div class="g"><h3 dir="auto" style="text-align:start">${esc(x.ta||x.e||x.id)}</h3><div class="meta" dir="ltr" style="text-align:start">${esc(x.e||x.id)}</div><div class="meta">${on(x)?`<b style="color:var(--ok)">● ${t('prsOn')}</b>`:t('prsLast',{d:x.last?when(x.last):'—'})} ${x.dev?' · 📱 '+esc(x.dev):''}${x.ver?' · v'+esc(x.ver):''}</div>${x.lastOpen?`<div class="meta">${t('prsOpen',{d:when(x.lastOpen)})}</div>`:''}</div></div>`).join('');
  return `<h2 class="sh">${t('prsT')}${onN?` <span class="rqn" style="background:var(--ok)">${fmt(onN)}</span>`:''}</h2><div class="grp" style="padding:0">${pr}</div>
  <h2 class="sh">${t('rqT')}${rList&&rList.length?` <span class="rqn">${fmt(rList.length)}</span>`:''}</h2><div class="grp" style="padding:0">${rq}</div>
  <h2 class="sh">${t('lnkT')}</h2><div class="grp" style="padding:0"><div class="rowi" style="border:0"><span class="aic ua" style="background:linear-gradient(#3fd6c3,#0f9488)">${ic('cloud')}</span><div class="g"><h3 dir="ltr" style="text-align:start;font-size:14px;word-break:break-all">${FILES_URL}</h3><div class="meta">${t('lnkSub')}</div></div></div><div class="acts" style="padding:0 14px 14px;margin:0"><button class="btn" data-act="lnkCopy">${ic('copy')} ${t('lnkCopy')}</button><button class="btn pri" data-act="lnkShare">${ic('share')} ${t('lnkShare')}</button></div></div>
  <h2 class="sh">${t('vT')}</h2><div class="grp" style="padding:0">${vw}<button class="rowi" data-act="vAdd" style="border-top:1px solid var(--line);color:var(--acc)"><span class="aic ua" style="background:var(--acc2);color:var(--acc)">${ic('plus')}</span><div class="g"><h3 style="color:var(--acc)">${t('vAdd')}</h3></div></button></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rqy],[data-rqn],[data-vdel]');if(!b)return;e.stopPropagation();const d=b.dataset;if(b.closest('#sheet'))closeSheet();if(d.rqy)return reqDecide(d.rqy,true);if(d.rqn)return reqDecide(d.rqn,false);if(d.vdel)return vDel(d.vdel)},true);
