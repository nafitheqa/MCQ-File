/* bcs-history.js — পরীক্ষা শেষে ফলাফল জমা + History ট্যাবে নিজের ফলাফল (লগইন ছাড়া তালা) */
(function(){'use strict';
const {USER_API,ld,sv,api}=window.BCS;
const refresh=(...a)=>window.BCS.refresh(...a);
const open=(...a)=>window.BCS.open(...a);
const mine=(...a)=>window.BCS.mine(...a);
/* পরীক্ষা শেষ হলে লগইন থাকলে ফলাফল নিজে থেকে জমা */
if(typeof finish==='function'){const f=finish;window.finish=function(){const r=f.apply(this,arguments);
  try{const me=ld(),h=db.history[0];if(me&&USER_API&&S&&S.done&&h)api({act:'save',u:me.u,t:me.t,c:Object.keys(S.cm).join(', '),s:+(+h.score).toFixed(2),tt:h.total,pct:h.total?Math.round(h.c/h.total*100):0}).catch(()=>{})}catch(e){}return r}}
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
})();
