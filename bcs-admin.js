/* bcs-admin.js — Admin: লগইন (শুধু sign in), ড্যাশবোর্ড, ব্যবহারকারী-তালিকা ও password reset, ?admin প্রবেশ */
(function(){'use strict';
const {ADMIN,USER_API,api}=window.BCS;
const logBox=(...a)=>window.BCS.logBox(...a);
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
})();
