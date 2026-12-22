/* bcs-livesync.js — Sheet থেকে দ্রুত (লাইভ) sync */
(function(){'use strict';
const {USER_API}=window.BCS;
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
})();
