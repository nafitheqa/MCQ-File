/* ===== addons.js — ভিজিটর অ্যাকাউন্ট (রেজিস্টার / লগইন / ফলাফল জমা) ===== */
(function(){'use strict';
/* Admin-এর username+password-এর সুরক্ষিত রূপ (username আলাদা করে লেখা নেই, তাই কেউ দেখতে পায় না)। admin-hash-maker.html দিয়ে বানিয়ে এই লাইনটা বদলান। সাইট থেকে নতুন Admin বানানো যায় না। */
/* Admin-এর সুরক্ষিত কোড এখন আলাদা ফাইল admin-config.js-এ থাকে। addons.js যতবারই বদলান, লগইনে হাত পড়ে না। */
const ADMIN=new Proxy({},{get:(_,k)=>(window.ADMIN_CFG||{})[k]});
{const sc=document.createElement('script');sc.src='admin-config.js';document.head.appendChild(sc)}
const USER_API='https://script.google.com/macros/s/AKfycbwqVrsFQgtYz3R3QTBtLKxM75YAygMtQxJWpnkAvFg-wCklc2ECewbF7d4hXLUtT64Y/exec';   /* ← এখানে Apps Script Web app URL (…/exec) বসান */
const K='bcs_user';
const ld=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
const sv=u=>{try{u?localStorage.setItem(K,JSON.stringify(u)):localStorage.removeItem(K)}catch(e){}};
const api=async o=>(await fetch(USER_API,{method:'POST',body:JSON.stringify(o)})).json();
function refresh(){let b=document.getElementById('acct');
  if(!b){b=document.createElement('button');b.id='acct';b.className='btn sec';b.style.cssText='width:100%;order:4;margin:0 0 14px';b.onclick=open;const s=document.querySelector('.side');if(s)s.appendChild(b)}
  const me=ld();b.textContent=me?'👤 '+me.n:'👤 লগইন / নতুন অ্যাকাউন্ট'}
function open(){const me=ld(),d=document.createElement('div'),close=()=>d.remove();
  d.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px';d.onclick=e=>{if(e.target===d)close()};
  const box=document.createElement('div');box.className='card';box.style.cssText='width:100%;max-width:400px;margin:0;max-height:90vh;overflow:auto';d.appendChild(box);document.body.appendChild(d);
  if(!USER_API){box.innerHTML='<h2>অ্যাকাউন্ট ব্যবস্থা চালু হয়নি</h2><p class="mute">Admin সেটআপ শেষ করলে এখানে লগইন করা যাবে।</p><button class="btn" onclick="this.closest(\'.card\').parentNode.remove()">ঠিক আছে</button>';return}
  me?mine(box,me,close):form(box,'login',close)}
function form(box,mode,close){const reg=mode==='register',q=s=>box.querySelector(s);
  box.innerHTML=`<h2>${reg?'নতুন অ্যাকাউন্ট':'লগইন'}</h2>${reg?'<label>আপনার নাম</label><input type="text" id="ux_n">':''}<label>Username (ইংরেজি ছোট হাতের, ৩+ অক্ষর)</label><input type="text" id="ux_u" autocapitalize="none" autocomplete="username"><label>Password (৬+ অক্ষর)</label><input type="password" id="ux_p" autocomplete="${reg?'new-password':'current-password'}">${reg?'<p class="mute" style="font-size:12.5px;margin:10px 0 0;line-height:1.6">🔒 আপনার নাম, username ও পরীক্ষার ফলাফল শুধু আপনার অ্যাকাউন্টের জন্য সংরক্ষিত হয়। আসল password জমা থাকে না, শুধু তার সুরক্ষিত রূপ (hash)। তথ্য মুছতে চাইলে অ্যাডমিনকে জানান।</p>':''}<p id="ux_e" style="color:#b42318;min-height:20px;margin:8px 0"></p><div class="row"><button class="btn" id="ux_go">${reg?'অ্যাকাউন্ট খুলুন':'লগইন'}</button><button class="btn sec" id="ux_sw">${reg?'আগে থেকেই আছে? লগইন':'নতুন অ্যাকাউন্ট'}</button></div>`;
  q('#ux_sw').onclick=()=>form(box,reg?'login':'register',close);
  q('#ux_go').onclick=async()=>{const u=q('#ux_u').value.trim().toLowerCase(),p=q('#ux_p').value,n=reg?q('#ux_n').value.trim():'';q('#ux_e').textContent='';
    try{const r=await api({act:reg?'register':'login',u,p,n});if(!r.ok)throw new Error(r.error);sv({u,t:r.token,n:r.name});setTimeout(pullMerge,200);close();refresh();try{render()}catch(x){}toast('স্বাগতম, '+r.name)}catch(e){q('#ux_e').textContent=String(e.message||e)}}}
async function mine(box,me,close){
  box.innerHTML=`<h2>${esc(me.n)}<span class="bn">@${esc(me.u)}</span></h2><h3>আমার সাম্প্রতিক ফলাফল</h3><div id="ux_l" class="mute">লোড হচ্ছে…</div><div class="row" style="margin-top:12px"><button class="btn sec" id="ux_pw">Password বদলান</button><button class="btn sec" id="ux_lo">লগআউট</button><button class="btn" id="ux_cl">বন্ধ করুন</button></div>`;
  box.querySelector('#ux_pw').onclick=async()=>{const p=prompt('নতুন password (৬+ অক্ষর):');if(!p)return;try{const r=await api({act:'chpw',u:me.u,t:me.t,p});if(!r.ok)throw new Error(r.error);toast('Password বদলেছে')}catch(e){toast(String(e.message||e))}};
  box.querySelector('#ux_cl').onclick=close;box.querySelector('#ux_lo').onclick=async()=>{await pushNow2();['bcs_wrong','bcs_star','bcs_days','bcs_today','bcs_mt','bcs_link'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});sv(null);close();refresh();try{render()}catch(x){}};
  try{const r=await api({act:'mine',u:me.u,t:me.t});if(!r.ok)throw new Error(r.error);
    box.querySelector('#ux_l').innerHTML=r.rows.length?r.rows.reverse().map(x=>`<div class="row sp qi"><span>${esc(String(x.d).slice(0,10))} · ${esc(x.c)}</span><b>${+x.s}/${+x.t}</b></div>`).join(''):'এখনো কোনো ফলাফল জমা নেই। একটা পরীক্ষা দিন!'}
  catch(e){if(/লগইন/.test(e.message)){sv(null);close();refresh();try{render()}catch(x){}}else box.querySelector('#ux_l').textContent=String(e.message||e)}}
/* পরীক্ষা শেষ হলে লগইন থাকলে ফলাফল নিজে থেকে জমা */
if(typeof finish==='function'){const f=finish;window.finish=function(){const r=f.apply(this,arguments);
  try{const me=ld(),h=db.history[0];if(me&&USER_API&&S&&S.done&&h)api({act:'save',u:me.u,t:me.t,c:Object.keys(S.cm).join(', '),s:+(+h.score).toFixed(2),tt:h.total,pct:h.total?Math.round(h.c/h.total*100):0}).catch(()=>{})}catch(e){}return r}}
/* Admin প্যানেলে: ব্যবহারকারীর তালিকা, password reset, মোছা */
if(typeof vUp==='function'){const v0=window.vUp;window.vUp=function(){v0.apply(this,arguments);try{if(isAdm)admUsers()}catch(e){}}}
function admUsers(){const app=document.getElementById('app');if(!app||!USER_API)return;
  const acode=()=>{let c=null;try{c=localStorage.getItem('bcs_adm_code')}catch(e){}if(!c){c=prompt('ব্যবহারকারী-script-এর secret code দিন:');if(c)try{localStorage.setItem('bcs_adm_code',c.trim())}catch(e){}}return c&&c.trim()};
  const d=document.createElement('details');d.className='adbox';d.innerHTML='<summary>ব্যবহারকারী ও password reset</summary><div id="uxl" class="mute" style="padding-bottom:12px">খুলুন…</div>';app.appendChild(d);
  const L=d.querySelector('#uxl'),call=async(o,ok)=>{try{const r=await api(Object.assign({token:acode()},o));if(!r.ok)throw new Error(r.error);toast(ok);return r}catch(e){if(/secret/.test(String(e.message)))try{localStorage.removeItem('bcs_adm_code')}catch(_){}toast(String(e.message||e))}};
  async function load(){L.textContent='লোড হচ্ছে…';const r=await call({act:'adm_users'},'তালিকা এসেছে');if(!r)return;
    L.innerHTML=r.users.length?r.users.map(x=>`<div class="row sp qi"><span><b>${esc(x.n)}</b> @${esc(x.u)}</span><span class="row"><button class="btn sec" data-r="${esc(x.u)}">Password reset</button><button class="btn bad" data-d="${esc(x.u)}">মুছুন</button></span></div>`).join(''):'এখনো কোনো ব্যবহারকারী নেই';
    L.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{const p=prompt('@'+b.dataset.r+' এর নতুন অস্থায়ী password (৬+ অক্ষর):');if(p)await call({act:'adm_reset',u:b.dataset.r,p},'Password বদলানো হয়েছে — ব্যবহারকারীকে জানান')});
    L.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(confirm('@'+b.dataset.d+' অ্যাকাউন্ট মুছবেন?')&&await call({act:'adm_del',u:b.dataset.d},'মুছে গেছে'))load()})}
  d.addEventListener('toggle',()=>{if(d.open)load()})}
/* ===== Admin: নতুন লগইন যাত্রা + ড্যাশবোর্ড ===== */
const _in=window.admIn;window.admIn=function(){try{localStorage.setItem('bcs_admdev','1')}catch(e){}_in();try{toast('স্বাগতম 👋')}catch(e){}};
window.admSet=function(){toast('এই সাইট থেকে নতুন Admin বানানো যায় না')};
window.admLogin=async function(){try{
  let f=JSON.parse(localStorage.getItem('qa_adm_f')||'{"n":0,"t":0}');if(Date.now()<f.t){toast('অনেকবার ভুল হয়েছে। '+Math.ceil((f.t-Date.now())/60000)+' মিনিট পরে চেষ্টা করুন');return}
  const u=document.getElementById('au').value.trim(),p=document.getElementById('ap').value;
  const ok=!!ADMIN.h&&(await kdf(u+'|'+p,new Uint8Array(ADMIN.s.match(/../g).map(x=>parseInt(x,16)))))===ADMIN.h;
  if(ok){localStorage.removeItem('qa_adm_f');try{sessionStorage.setItem('bcs_admname',u)}catch(e){}admIn()}else{f.n++;f.t=f.n>=3?Date.now()+Math.min(2**(f.n-3),60)*60000:0;localStorage.setItem('qa_adm_f',JSON.stringify(f));toast('Username বা password ভুল')}
}catch(e){toast('Login করা যায়নি')}};
window.vAdm=function(){
  if(isAdm){vUp();return}
  let a=null,f={t:0};try{a=localStorage.getItem('qa_adm');f=JSON.parse(localStorage.getItem('qa_adm_f')||'{"t":0}')}catch(e){}
  const first=false;if(!ADMIN.h){$('#app').innerHTML='<div class="card gate"><div class="lock">🔐</div><h2 style="margin:0">Admin লগইন চালু নেই</h2><p class="mute">অ্যাডমিন এখনো সেট করা হয়নি।</p></div>';return}
  $('#app').innerHTML=`<div class="card gate"><div class="lock">🔐</div><h2 style="margin:0">${first?'Admin সেটআপ':'Admin লগইন'}</h2><p class="mute" style="margin:4px 0 12px">${first?'একবারের কাজ: নিজের username ও password ঠিক করুন':'শুধু অ্যাডমিনের জন্য'}</p><label>Username</label><input type="text" id="au" autocapitalize="none" autocomplete="username"><label>Password</label><div class="pw"><input type="password" id="ap" autocomplete="${first?'new-password':'current-password'}"><button type="button" id="eye" aria-label="দেখান">👁</button></div>${first?'<div class="meter"><b id="mt"></b></div><small class="mute" id="mtx">৮+ অক্ষর; অক্ষর, সংখ্যা ও চিহ্ন মেশালে শক্ত হয়</small><label>Password আবার দিন</label><input type="password" id="ap2" autocomplete="new-password">':''}<p id="age" style="color:#b42318;min-height:22px;margin:10px 0">${f.t>Date.now()?'⏳ অনেকবার ভুল হয়েছে। '+Math.ceil((f.t-Date.now())/60000)+' মিনিট পরে চেষ্টা করুন':''}</p><button class="btn" style="width:100%" id="ago">${first?'সেটআপ শেষ করে ঢুকুন':'লগইন করুন'}</button></div>`;
  const q=s=>document.querySelector(s),p1=q('#ap'),p2=q('#ap2');
  q('#eye').onclick=()=>{const t=p1.type==='password'?'text':'password';p1.type=t;if(p2)p2.type=t};
  if(first)p1.oninput=()=>{const v=p1.value,sc=(v.length>=8)+(v.length>=12)+/[0-9]/.test(v)+/[a-zA-Z]/.test(v)+/[^a-zA-Z0-9]/.test(v);q('#mt').style.width=sc*20+'%';q('#mt').style.background=sc<3?'#d92d20':sc<5?'#f79009':'#12b76a';q('#mtx').textContent=sc<3?'দুর্বল':sc<5?'মোটামুটি':'শক্ত ✓'};
  q('#ago').onclick=()=>{if(first&&p1.value!==p2.value){q('#age').textContent='দুই password মেলেনি';return}q('#age').textContent='';first?admSet():admLogin()};
  document.querySelectorAll('.gate input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')q('#ago').click()})};
const _d=window.vUp;window.vUp=function(){_d.apply(this,arguments);try{if(isAdm)dash()}catch(e){console.warn(e)}};
function dash(){const app=document.getElementById('app'),$$=s=>[...app.children].find(c=>s.test(c.textContent));
  const old=[...app.children].find(c=>c.matches('.card')&&/Admin প্যানেল/.test(c.textContent));if(old)old.remove();
  const add=[...app.children].find(c=>c.matches('.card')&&/Add a question/.test(c.textContent));
  const ds=[...app.querySelectorAll('details.adbox')];ds.forEach(d=>{const t=d.querySelector('summary').textContent;d.id=/Sheet সংযোগ/.test(t)?'sec-sheet':/আপলোড/.test(t)?'sec-up':'sec-users'});
  if(add){const d=document.createElement('details');d.className='adbox';d.id='sec-add';d.innerHTML='<summary>➕ প্রশ্ন যোগ করুন</summary>';d.appendChild(add);ds[0]?ds[0].before(d):app.appendChild(d)}
  let u='Admin';try{u=sessionStorage.getItem('bcs_admname')||'Admin'}catch(e){}
  const T=(i,t,s,x,c)=>`<button class="tile ${c||''}" ${x}><span class="i">${i}</span><b>${t}</b><small>${s}</small></button>`;
  app.insertAdjacentHTML('afterbegin',`<div class="dash-h"><div class="row sp"><div><div style="opacity:.75;font-size:13px">স্বাগতম</div><div style="font-size:22px;font-weight:800">${esc(u)} 👋</div></div><button class="btn sec" onclick="admOut()">Logout</button></div><div class="m"><div><b>${db.questions.length}</b>প্রশ্ন</div><div><b>${Object.keys(cats()).length}</b>বিষয়</div><div><b>৩০ মি</b>অলস থাকলে লগআউট</div></div></div><div class="tiles">${T('⟳','Sheet sync','নতুন প্রশ্ন আনুন','onclick="quickSync()"')}${T('➕','প্রশ্ন যোগ','একটি প্রশ্ন লিখুন','data-o="sec-add"')}${T('📤','আপলোড','CSV / JSON / TXT','data-o="sec-up"')}${document.getElementById('sec-users')?T('👥','ব্যবহারকারী','তালিকা ও password reset','data-o="sec-users"'):''}${T('🔗','Sheet সংযোগ','Apps Script সেটআপ','data-o="sec-sheet"')}${T('🕘','ইতিহাস','কী যোগ/মোছা/বদলানো হলো','data-o="sec-log"')}${T('💾','Backup','CSV নামান','onclick="backup()"')}${T('🗑','সব মুছুন','আগে CSV নামবে','onclick="admClear()"','bad')}</div>`);
  app.appendChild(logBox());
  app.querySelectorAll('.tile[data-o]').forEach(b=>b.onclick=()=>{const d=document.getElementById(b.dataset.o);if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}})}
/* Admin ট্যাব লুকানো। ঢোকার একমাত্র উপায়: সাইটের ঠিকানার শেষে ?admin বা #admin যোগ করে খোলা */
function openAdmin(){try{location.hash='#admin';render();go('up')}catch(e){}}
if(/(^|[?&])admin(=|&|$)/.test(location.search)&&!location.hash)setTimeout(openAdmin,300);
const _o=window.admOut;window.admOut=function(){history.replaceState(null,'',location.pathname+location.search);_o()};
/* ===== পরিবর্তনের ইতিহাস — আলাদা storage (bcs_log), প্রশ্নের ডেটা ছোঁয় না ===== */
const LK='bcs_log',rdL=()=>{try{return JSON.parse(localStorage.getItem(LK))||[]}catch(e){return[]}},wrL=l=>{try{localStorage.setItem(LK,JSON.stringify(l.slice(-300)))}catch(e){}};
const sig=q=>(q.opts||[]).join('|')+'#'+q.ans+'#'+(q.exp||''),snap=()=>{const m=new Map();(db.questions||[]).forEach(q=>m.set(norm(q.cat+'|'+q.q),{c:q.cat,q:q.q,s:sig(q)}));return m};
let prev=snap(),act=null,actT=0,actD=60000;const setAct=(l,d)=>{act=l;actT=Date.now();actD=d||60000};
function logDiff(){const cur=snap(),ex=[];let ad=0,de=0,ch=0;
  try{if(!localStorage.getItem('bcs_admdev')){prev=cur;return}}catch(e){prev=cur;return}  /* যে ডিভাইসে Admin সেটআপ হয়নি (সাধারণ ভিজিটর), সেখানে কিছু জমে না */
  cur.forEach((v,k)=>{const p=prev.get(k);if(!p){ad++;if(ex.length<6)ex.push(['+',v.c,v.q])}else if(p.s!==v.s){ch++;if(ex.length<6)ex.push(['~',v.c,v.q])}});
  prev.forEach((v,k)=>{if(!cur.has(k)){de++;if(ex.length<6)ex.push(['-',v.c,v.q])}});
  if(ad||de||ch){const l=rdL();l.push({t:Date.now(),a:act&&Date.now()-actT<actD?act:'স্বয়ংক্রিয় (sync বা অন্য)',ad,de,ch,n:cur.size,ex:ex.map(x=>[x[0],x[1],String(x[2]).slice(0,60)])});wrL(l)}
  prev=cur}
{const s0=window.save;window.save=function(){const r=s0.apply(this,arguments);try{logDiff()}catch(e){}return r}}
[['delQ','প্রশ্ন মোছা'],['delCat','category মোছা'],['saveEdit','প্রশ্ন সম্পাদনা'],['addOne','প্রশ্ন যোগ (Admin)'],['doImport','ফাইল আপলোড'],['admClear','সব মুছুন (Admin)'],['admReset','মুছে নতুন করে sync'],['wipe','সব মুছুন (Library)'],['restore','Backup restore'],['autoFixAll','auto ঠিক করা'],['syncNow','Sheet sync']].forEach(([n,l])=>{const f=window[n];if(typeof f==='function')window[n]=function(){setAct(l,n==='syncNow'?120000:60000);return f.apply(this,arguments)}});
function logBox(){if(!isAdm)return document.createElement('span');const L=rdL().slice().reverse(),d=document.createElement('details');d.className='adbox';d.id='sec-log';
  const fm=t=>new Date(t).toLocaleString('bn-BD',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  d.innerHTML='<summary>🕘 পরিবর্তনের ইতিহাস ('+L.length+')</summary><div style="padding-bottom:12px"><div class="row" style="margin-bottom:10px"><button class="btn sec" id="lgx">CSV নামান</button><button class="btn sec" id="lgc">ইতিহাস মুছুন</button></div>'+(L.length?L.map(e=>`<details class="lg"><summary><b>${esc(e.a)}</b> <span class="mute">${fm(e.t)}</span><br><span><i style="color:#12775b">+${e.ad}</i> <i style="color:#b42318">−${e.de}</i> <i style="color:#b26a00">~${e.ch}</i> <span class="mute">· মোট ${e.n}</span></span></summary>${e.ex.map(x=>`<div class="mute" style="padding:3px 0">${x[0]==='+'?'➕':x[0]==='-'?'➖':'✏️'} ${esc(x[1])}: ${esc(x[2])}</div>`).join('')}</details>`).join(''):'<p class="mute">এখনো কিছু নথিভুক্ত হয়নি। এখন থেকে প্রতিটি যোগ, মোছা ও সম্পাদনা এখানে জমবে।</p>')+'</div>';
  d.querySelector('#lgc').onclick=()=>{if(confirm('ইতিহাস মুছবেন? (প্রশ্ন মুছবে না)')){wrL([]);render()}};
  d.querySelector('#lgx').onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"';dl('history-'+new Date().toISOString().slice(0,10)+'.csv','\ufeffসময়,কাজ,যোগ,মোছা,সম্পাদনা,মোট\n'+rdL().map(e=>[new Date(e.t).toISOString(),e.a,e.ad,e.de,e.ch,e.n].map(q).join(',')).join('\n'),'text/csv')};
  return d}
/* ===== দ্রুত sync: Google-এর "publish" বিলম্ব এড়িয়ে Sheet থেকে সরাসরি (লাইভ) পড়া; না পারলে আগের পথে ফিরে যায় ===== */
let LIVE=false;
if(USER_API){const f0=window.fetch.bind(window);
  window.fetch=function(u,o){
    if(typeof u==='string'&&/docs\.google\.com\/spreadsheets/.test(u)){
      return f0(USER_API+'?csv=1&t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{if(!t||t.length<8||/^\s*</.test(t))throw 0;LIVE=true;return new Response(t,{status:200,headers:{'Content-Type':'text/csv'}})}).catch(()=>{LIVE=false;return f0(u,o)})}
    return f0(u,o)}}
{const sn=window.syncNow;if(typeof sn==='function')window.syncNow=function(){if(LIVE&&db.sync)db.sync.holdUntil=0;return sn.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&db.sync.url&&Date.now()-db.sync.last>45000)syncNow(true)});
setInterval(()=>{if(!document.hidden&&db.sync.url&&Date.now()-db.sync.last>110000)syncNow(true)},30000);
/* ===== লগইন থাকলে মূল History ট্যাবেও প্রাইভেট Sheet-এর ফলাফল দেখানো ===== */
if(typeof vHist==='function'){
  const _vh=vHist;
  window.vHist=async function(){
    const me=ld();
    if(!USER_API){_vh();return}
    if(!me){$('#app').innerHTML=`<div class="card gate"><div class="lock">🔒</div><h2 style="margin:0">ইতিহাস দেখতে লগইন করুন</h2><p class="mute">আপনার পরীক্ষার ফলাফল শুধু লগইন করলেই দেখা যাবে।</p><button class="btn" style="width:100%" id="hl">লগইন / নতুন অ্যাকাউন্ট</button></div>`;document.getElementById('hl').onclick=open;return}
    $('#app').innerHTML=`<div class="card"><h2>${esc(me.n)}-এর পরীক্ষার ইতিহাস<span class="bn">@${esc(me.u)} · প্রাইভেট Sheet থেকে লোড হচ্ছে...</span></h2><p class="mute">লোড হচ্ছে…</p></div>`;
    try{
      const r=await api({act:'mine',u:me.u,t:me.t});
      if(!r.ok)throw new Error(r.error);
      const rows=(r.rows||[]).slice().reverse();
      $('#app').innerHTML=`<div class="card"><div class="row sp"><h2 style="margin:0">${esc(me.n)}-এর ফলাফল<span class="bn">মোট ${rows.length}টি পরীক্ষা (সর্বশেষ আগে)</span></h2><button class="btn sec" onclick="vHist()">রিফ্রেশ</button></div>`+
      (rows.length?rows.map(x=>`<div class="qi"><div class="row sp"><b>${+x.s} / ${+x.t}</b><span class="pill">${x.p!=null?x.p+'%':'Exam'}</span></div><div class="mute">${esc(String(x.d).slice(0,10))} · ${esc(x.c||'সব বিষয়')}</div></div>`).join(''):'<p class="mute" style="margin-top:12px">এখনো কোনো পরীক্ষার ফলাফল জমা হয়নি।</p>')+`</div>`;
    }catch(e){
      if(/লগইন/.test(String(e.message))){sv(null);refresh();vHist()}
      else{$('#app').innerHTML=`<div class="card"><div class="msg er">ডেটা আনা যায়নি: ${esc(e.message||e)}</div></div>`}
    }
  };
}
/* ===== শেখার সহায়ক ফিচার: ভুলের খাতা, ⭐ চিহ্নিত, দৈনিক লক্ষ্য ও streak, বিষয়ের রং-আইকন, ডার্ক মোড, "ভুলগুলো আবার করুন" ===== */
const GOAL=10,J=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KEY=q=>norm(q.cat+'|'+q.q),ds=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
const inSet=(k,key)=>J(k,[]).includes(key),flip=(k,key)=>{let a=J(k,[]);a.includes(key)?a=a.filter(x=>x!==key):a.push(key);W(k,a);touch();return a.includes(key)};
function bump(key){const d=ds(new Date()),t=J('bcs_today',{d:'',k:[]});if(t.d!==d){t.d=d;t.k=[]}if(!t.k.includes(key)){t.k.push(key);W('bcs_today',t);const m=J('bcs_days',{});m[d]=t.k.length;const o={};Object.keys(m).sort().slice(-60).forEach(k=>o[k]=m[k]);W('bcs_days',o);touch()}}
function streak(){const m=J('bcs_days',{});const d=new Date();let n=0;if(!m[ds(d)])d.setDate(d.getDate()-1);while(m[ds(d)]){n++;d.setDate(d.getDate()-1)}return n}
function mark(q,ok){const key=KEY(q);let a=J('bcs_wrong',[]);const h=a.includes(key);if(ok&&h){a=a.filter(x=>x!==key);W('bcs_wrong',a);touch()}else if(!ok&&!h){a.push(key);W('bcs_wrong',a);touch()}}
{const p0=window.pick;window.pick=function(i){try{const q=S.qs[S.i];bump(KEY(q));if(!S.exam)mark(q,i===q.ans)}catch(e){}return p0.apply(this,arguments)}}
{const f1=window.finish;window.finish=function(){const r=f1.apply(this,arguments);try{if(S&&S.done&&S.exam)S.qs.forEach((q,i)=>{if(S.pick[i]>=0)mark(q,S.pick[i]===q.ans)})}catch(e){}return r}}
function custom(list,msg){if(!list.length){toast(msg);return}setupSel={cats:new Set(),mode:'practice',shuf:true,sopt:false,n:'',min:'',neg:'0.25'};tab='exam';startExam(list)}
const pool=k=>{const a=J(k,[]);return db.questions.filter(q=>a.includes(KEY(q)))};
window.bcsWrong=()=>custom(pool('bcs_wrong'),'ভুলের খাতা এখন ফাঁকা 🎉');window.bcsStar=()=>custom(pool('bcs_star'),'কোনো ⭐ চিহ্নিত প্রশ্ন নেই');
{const q0=window.qItem;window.qItem=function(q){const h=q0.apply(this,arguments);return h.replace('<div class="qi">','<div class="qi" data-k="'+esc(KEY(q))+'">')}}
const IC=[['গণিত','🧮'],['বাংলাদেশ','🇧🇩'],['আন্তর্জাতিক','🌍'],['বাংলা','📖'],['English','🔤'],['ইংরেজি','🔤'],['বিজ্ঞান','🔬'],['ভূগোল','🗺️'],['ICT','💻'],['কম্পিউটার','💻'],['জ্ঞান','💡'],['GK','💡']];
const star=key=>{const b=document.createElement('button');b.className='star';b.type='button';b.setAttribute('aria-label','চিহ্নিত করুন');b.textContent=inSet('bcs_star',key)?'⭐':'☆';b.onclick=()=>{b.textContent=flip('bcs_star',key)?'⭐':'☆'};return b};
function premium(app){
  let f=document.getElementById('fab');if(!f){f=document.createElement('button');f.id='fab';f.type='button';f.setAttribute('aria-label','অনুশীলন শুরু');f.innerHTML='🎯<small>শুরু</small>';f.onclick=()=>quick('practice');document.body.appendChild(f)}
  if(!isAdm)[...app.querySelectorAll('.card')].filter(c=>/^Google Sheet sync/.test(c.innerText.trim())).forEach(c=>{c.style.display='none'});
  f.style.visibility=(app.classList.contains('run')||tab==='up'||!db.questions.length)?'hidden':'visible';
  if(tab==='lib'&&!document.getElementById('cats')&&/এখনই শুরু করুন/.test(app.textContent)){
    const sel=[...app.querySelectorAll('select')].find(s=>s.options[0]&&/সব/.test(s.options[0].text));
    if(sel){const bar=document.createElement('div');bar.id='cats';bar.className='cats';
      const mk=(l,v)=>{const b=document.createElement('button');b.type='button';b.textContent=l;if((libCat||'')===v)b.className='on';b.onclick=()=>{libCat=v;render()};return b};
      bar.appendChild(mk('🗂 সব',''));Object.keys(cats()).forEach(c=>bar.appendChild(mk(((IC.find(x=>c.includes(x[0]))||[0,'🏷'])[1])+' '+c,c)));
      const card=sel.closest('.card')||sel.parentElement;card.parentElement.insertBefore(bar,card);sel.style.display='none'}}}
function deco(){const app=document.getElementById('app');if(!app)return;try{premium(app)}catch(e){console.warn(e)}
  app.querySelectorAll('.pill:not([data-h])').forEach(p=>{const t=p.textContent;let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))%360;p.dataset.h='1';p.style.setProperty('--ph',h);p.textContent=((IC.find(x=>t.includes(x[0]))||[0,'🏷'])[1])+' '+t});
  app.querySelectorAll('.qi[data-k]:not([data-s])').forEach(el=>{el.dataset.s='1';const row=el.querySelector('.row.sp');if(row)row.appendChild(star(el.dataset.k))});
  if(app.classList.contains('run')&&S&&S.qs&&!app.querySelector('.card .star')){const q=S.qs[S.i],row=app.querySelector('.card .row.sp');if(q&&row)row.appendChild(star(KEY(q)))}
  if(/এখনই শুরু করুন/.test(app.textContent)&&!document.getElementById('bx')){const first=app.querySelector('.card'),t=J('bcs_today',{d:'',k:[]}),c=t.d===ds(new Date())?t.k.length:0;
    if(first)first.insertAdjacentHTML('afterend',`<div class="card" id="bx"><div class="row sp"><b>🎯 আজকের লক্ষ্য: ${c}/${GOAL}</b><span>🔥 ${streak()} দিন</span></div><div class="meter" style="margin:10px 0 14px"><b style="width:${Math.min(100,Math.round(c/GOAL*100))}%;background:var(--blue)"></b></div><div class="row"><button class="btn sec" onclick="bcsWrong()">📓 ভুলের খাতা (${J('bcs_wrong',[]).length})</button><button class="btn sec" onclick="bcsStar()">⭐ চিহ্নিত (${J('bcs_star',[]).length})</button></div></div>`)}
  if(S&&S.done&&!document.getElementById('rw')&&/Result/.test(app.textContent)){const bad=S.qs.filter((q,i)=>S.pick[i]!==q.ans),c=app.querySelector('.card');
    if(bad.length&&c){c.insertAdjacentHTML('beforeend',`<div class="row" style="margin-top:14px"><button class="btn" id="rw">📓 ভুলগুলো আবার করুন (${bad.length})</button></div>`);document.getElementById('rw').onclick=()=>custom(bad,'')}}}
{const app=document.getElementById('app');let busy=false;if(app)new MutationObserver(()=>{if(busy)return;busy=true;setTimeout(()=>{busy=false;try{deco()}catch(e){console.warn(e)}},30)}).observe(app,{childList:true,subtree:true})}
function dk(on){document.body.classList.toggle('dark',on);const b=document.getElementById('dk');if(b)b.textContent=on?'☀️ লাইট মোড':'🌙 ডার্ক মোড'}
{const pf=J('bcs_dark',null),on=pf===null?true:pf,s=document.querySelector('.side');
  if(s){const b=document.createElement('button');b.id='dk';b.className='btn sec';b.style.cssText='width:100%;order:5;margin:0 0 14px';b.onclick=()=>{const n=!document.body.classList.contains('dark');W('bcs_dark',n);dk(n)};s.appendChild(b)}dk(on)}
try{deco()}catch(e){}
            /* ===== অ্যাকাউন্টের সাথে খাতা/তারকা/streak সংরক্ষণ: লগইন করলে যেকোনো ডিভাইসে ফিরে আসে ===== */
const loc=()=>({w:J('bcs_wrong',[]),s:J('bcs_star',[]),d:J('bcs_days',{}),t:J('bcs_mt',0)});
let _pt=null;
function touch(){W('bcs_mt',Date.now());if(ld()&&USER_API){clearTimeout(_pt);_pt=setTimeout(pushNow2,3000)}}
async function pushNow2(){const me=ld();if(!me||!USER_API)return;const s=JSON.stringify(loc());if(s.length>45000)return;try{const r=await api({act:'psave',u:me.u,t:me.t,data:s});if(!r.ok&&/লগইন/.test(String(r.error))){sv(null);refresh();toast('আবার লগইন করুন')}}catch(e){}}
async function pullMerge(){const me=ld();if(!me||!USER_API)return;
  try{const r=await api({act:'pload',u:me.u,t:me.t});if(!r.ok){if(/লগইন/.test(String(r.error))){sv(null);refresh();try{render()}catch(e){}toast('আবার লগইন করুন')}return}let rem=null;try{rem=r.data?JSON.parse(r.data):null}catch(e){}
    const l=loc(),first=J('bcs_link','')!==me.u;let changed=false;
    if(!rem){W('bcs_link',me.u);if(l.w.length||l.s.length||Object.keys(l.d).length){W('bcs_mt',Date.now());await pushNow2()}return}
    const mergeDays=(a,c)=>{const d={...a};Object.keys(c||{}).forEach(k=>d[k]=Math.max(d[k]||0,c[k]));return d};
    if(first){W('bcs_wrong',[...new Set([...l.w,...(rem.w||[])])]);W('bcs_star',[...new Set([...l.s,...(rem.s||[])])]);W('bcs_days',mergeDays(l.d,rem.d));W('bcs_mt',Date.now());W('bcs_link',me.u);changed=true;await pushNow2()}
    else if((rem.t||0)>l.t){W('bcs_wrong',rem.w||[]);W('bcs_star',rem.s||[]);W('bcs_days',mergeDays(l.d,rem.d));W('bcs_mt',rem.t);changed=true}
    else if(l.t>(rem.t||0))await pushNow2();
    if(changed&&(!S||!S.live))try{render()}catch(e){}
  }catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pullMerge()});
setTimeout(pullMerge,1500);
try{refresh()}catch(e){console.warn('addons.js',e)}
})();
