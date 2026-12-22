/* bcs-cloudsync.js — খাতা/তারকা/streak অ্যাকাউন্টের সাথে সংরক্ষণ (যেকোনো ডিভাইসে ফিরে আসে) */
(function(){'use strict';
const {USER_API,ld,sv,api,J,W}=window.BCS;
const refresh=(...a)=>window.BCS.refresh(...a);
const streak=(...a)=>window.BCS.streak(...a);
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
Object.assign(window.BCS,{touch,pullMerge,pushNow2});
})();
