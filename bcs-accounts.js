/* bcs-accounts.js — ভিজিটর অ্যাকাউন্ট: রেজিস্টার, লগইন, নিজের ফলাফলের তালিকা */
(function(){'use strict';
const {USER_API,ld,sv,api}=window.BCS;
const pullMerge=(...a)=>window.BCS.pullMerge(...a);
const pushNow2=(...a)=>window.BCS.pushNow2(...a);
function refresh(){let b=document.getElementById('acct');
  if(!b){b=document.createElement('button');b.id='acct';b.className='btn sec';b.style.cssText='width:100%;order:4;margin:0 0 14px';b.onclick=open;const s=document.querySelector('.side');if(s)s.appendChild(b)}
  const me=ld();b.textContent=me?'👤 '+me.n:'👤 লগইন / নতুন অ্যাকাউন্ট'}
function open(){const me=ld(),d=document.createElement('div'),close=()=>d.remove();
  d.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px';d.onclick=e=>{if(e.target===d)close()};d.className='ux-ov';
  const box=document.createElement('div');box.className='card ux-card';box.style.cssText='width:100%;max-width:400px;margin:0;max-height:90vh;overflow:auto';d.appendChild(box);document.body.appendChild(d);
  if(!USER_API){box.innerHTML='<h2>অ্যাকাউন্ট ব্যবস্থা চালু হয়নি</h2><p class="mute">Admin সেটআপ শেষ করলে এখানে লগইন করা যাবে।</p><button class="btn" onclick="this.closest(\'.card\').parentNode.remove()">ঠিক আছে</button>';return}
  me?mine(box,me,close):form(box,'login',close)}
function form(box,mode,close){const reg=mode==='register',q=s=>box.querySelector(s);
  box.innerHTML=`<div class="ux-logo">BCS</div><h2>${reg?'নতুন অ্যাকাউন্ট':'লগইন'}</h2>${reg?'<label>আপনার নাম</label><input type="text" id="ux_n">':''}<label>Username (ইংরেজি ছোট হাতের, ৩+ অক্ষর)</label><input type="text" id="ux_u" autocapitalize="none" autocomplete="username"><label>Password (৬+ অক্ষর)</label><input type="password" id="ux_p" autocomplete="${reg?'new-password':'current-password'}">${reg?'<p class="mute" style="font-size:12.5px;margin:10px 0 0;line-height:1.6">🔒 আপনার নাম, username ও পরীক্ষার ফলাফল শুধু আপনার অ্যাকাউন্টের জন্য সংরক্ষিত হয়। আসল password জমা থাকে না, শুধু তার সুরক্ষিত রূপ (hash)। তথ্য মুছতে চাইলে অ্যাডমিনকে জানান।</p>':''}<p id="ux_e" style="color:#b42318;min-height:20px;margin:8px 0"></p><div class="row"><button class="btn" id="ux_go">${reg?'অ্যাকাউন্ট খুলুন':'লগইন'}</button><button class="btn sec" id="ux_sw">${reg?'আগে থেকেই আছে? লগইন':'নতুন অ্যাকাউন্ট'}</button></div>`;
  q('#ux_sw').onclick=()=>form(box,reg?'login':'register',close);
  q('#ux_go').onclick=async()=>{const u=q('#ux_u').value.trim().toLowerCase(),p=q('#ux_p').value,n=reg?q('#ux_n').value.trim():'';q('#ux_e').textContent='';q('#ux_go').classList.add('busy');
    try{const r=await api({act:reg?'register':'login',u,p,n});if(!r.ok)throw new Error(r.error);sv({u,t:r.token,n:r.name});setTimeout(pullMerge,200);close();refresh();try{render()}catch(x){}toast('স্বাগতম, '+r.name)}catch(e){q('#ux_e').textContent=String(e.message||e);q('#ux_go').classList.remove('busy');box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake')}}}
async function mine(box,me,close){
  box.innerHTML=`<h2>${esc(me.n)}<span class="bn">@${esc(me.u)}</span></h2><h3>আমার সাম্প্রতিক ফলাফল</h3><div id="ux_l" class="mute">লোড হচ্ছে…</div><div class="row" style="margin-top:12px"><button class="btn sec" id="ux_pw">Password বদলান</button><button class="btn sec" id="ux_lo">লগআউট</button><button class="btn" id="ux_cl">বন্ধ করুন</button></div>`;
  box.querySelector('#ux_pw').onclick=async()=>{const p=prompt('নতুন password (৬+ অক্ষর):');if(!p)return;try{const r=await api({act:'chpw',u:me.u,t:me.t,p});if(!r.ok)throw new Error(r.error);toast('Password বদলেছে')}catch(e){toast(String(e.message||e))}};
  box.querySelector('#ux_cl').onclick=close;box.querySelector('#ux_lo').onclick=async()=>{await pushNow2();['bcs_wrong','bcs_star','bcs_days','bcs_today','bcs_mt','bcs_link'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});sv(null);close();refresh();try{render()}catch(x){}};
  try{const r=await api({act:'mine',u:me.u,t:me.t});if(!r.ok)throw new Error(r.error);
    box.querySelector('#ux_l').innerHTML=r.rows.length?r.rows.reverse().map(x=>`<div class="row sp qi"><span>${esc(String(x.d).slice(0,10))} · ${esc(x.c)}</span><b>${+x.s}/${+x.t}</b></div>`).join(''):'এখনো কোনো ফলাফল জমা নেই। একটা পরীক্ষা দিন!'}
  catch(e){if(/লগইন/.test(e.message)){sv(null);close();refresh();try{render()}catch(x){}}else box.querySelector('#ux_l').textContent=String(e.message||e)}}
try{refresh()}catch(e){console.warn('bcs-accounts',e)}
Object.assign(window.BCS,{refresh,open,mine});
})();
