/* bcs-login-ui.js — লগইন/অ্যাকাউন্ট ও Admin লগইন পাতার অ্যানিমেশন (শুধু চেহারা, কোনো কাজ বদলায় না) */
(function(){'use strict';const {css}=window.BCS;
css('login',`
.ux-ov{animation:uxFade .25s ease both;backdrop-filter:blur(6px);background:radial-gradient(900px 500px at 50% 0,rgba(226,187,71,.18),transparent 60%),rgba(3,22,21,.72)!important}
.ux-card,.gate{animation:uxPop .5s cubic-bezier(.2,.9,.25,1.15) both}
.ux-card{position:relative;overflow:hidden;border:1px solid var(--line)!important;box-shadow:0 30px 70px rgba(0,0,0,.45)!important}
.ux-card::before{content:'';position:absolute;inset:-40% -20% auto -20%;height:60%;background:radial-gradient(closest-side,rgba(226,187,71,.2),transparent);animation:uxOrb 6s ease-in-out infinite alternate;pointer-events:none}
.ux-logo,.gate .lock{animation:uxPulse 2.4s ease-out infinite}
.ux-logo{width:64px;height:64px;margin:4px auto 10px;border-radius:20px;display:grid;place-items:center;font-weight:800;color:#1b2a22;background:linear-gradient(135deg,#e8c55c,#c99d2e)}
.ux-card h2{text-align:center}
.ux-card input,.gate input{transition:border-color .2s,box-shadow .2s,transform .2s}
.ux-card input:focus,.gate input:focus{transform:translateY(-1px)}
.ux-card .btn,.gate .btn{position:relative;transition:transform .15s}.ux-card .btn:active,.gate .btn:active{transform:scale(.97)}
.ux-card .btn.busy{pointer-events:none;color:transparent!important}
.ux-card .btn.busy::after{content:'';position:absolute;inset:0;margin:auto;width:20px;height:20px;border-radius:50%;border:3px solid rgba(27,42,34,.35);border-top-color:#1b2a22;animation:uxSpin .7s linear infinite}
.ux-card.shake{animation:uxShake .45s}
@keyframes uxFade{from{opacity:0}to{opacity:1}}
@keyframes uxPop{from{opacity:0;transform:translateY(28px) scale(.94)}to{opacity:1;transform:none}}
@keyframes uxOrb{from{transform:translateX(-6%)}to{transform:translateX(8%)}}
@keyframes uxPulse{0%{box-shadow:0 0 0 0 rgba(226,187,71,.5)}70%{box-shadow:0 0 0 18px rgba(226,187,71,0)}100%{box-shadow:0 0 0 0 rgba(226,187,71,0)}}
@keyframes uxSpin{to{transform:rotate(360deg)}}
@keyframes uxShake{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
@media(prefers-reduced-motion:reduce){.ux-ov,.ux-card,.gate,.ux-logo,.gate .lock,.ux-card::before{animation:none!important}}`);
})();
