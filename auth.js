'use strict';
/* دخول ديسكورد واحد مشترك لكل الصفحات. الكوكي جلسة واحدة، والـredirect دايماً /me (المسجّل في ديسكورد). */
const Auth = { csrf: '', me: null };
Auth.call = async (path, body) => {
  const o = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': Auth.csrf }, body: JSON.stringify(body) };
  const r = await fetch(path, { credentials: 'same-origin', ...o }); let j = {}; try { j = await r.json(); } catch (e) {}
  if (r.status === 401) throw Object.assign(new Error('login'), { code: 'login' });
  if (!r.ok) throw Object.assign(new Error(j.error || 'error'), { code: j.error }); return j;
};
Auth.start = async () => {
  const { client_id } = await (await fetch('/api/user/config')).json(), st = crypto.getRandomValues(new Uint32Array(4)).join('-');
  sessionStorage.setItem('st', st); sessionStorage.setItem('ret', location.pathname);
  location.href = 'https://discord.com/oauth2/authorize?' + new URLSearchParams({ client_id, response_type: 'token', redirect_uri: location.origin + '/me', scope: 'identify guilds', state: st, prompt: 'none' });
};
Auth.load = async () => {
  try { Auth.me = await Auth.call('/api/me'); Auth.csrf = (await Auth.call('/api/me/csrf')).csrf; } catch (e) { Auth.me = null; }
  return Auth.me;
};

/* كل ستايل الشريط والسيرفرات والحركة هنا، عشان يشتغل على كل صفحة مهما كانت CSS بتاعتها. */
Auth.CSS = `
.railbox{position:relative;display:flex;align-items:center;flex:0 1 auto;min-width:0}
.rail{display:flex;align-items:center;gap:7px;padding:0 10px;border-inline:1px solid #333847;max-width:min(46vw,520px);overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;height:46px;box-sizing:border-box}
.rail::-webkit-scrollbar{width:0;height:0;display:none}
.rg{width:30px;height:30px;min-width:30px;min-height:30px;flex:0 0 30px;box-sizing:border-box;border-radius:50%;background:#262a36;color:#fff;font-weight:800;font-size:13px;line-height:1;display:flex;align-items:center;justify-content:center;overflow:hidden;text-decoration:none;border:2px solid transparent;padding:0;font-family:inherit;cursor:pointer;opacity:1;
  transition:transform .26s cubic-bezier(.2,.9,.3,1.35),opacity .26s ease,box-shadow .26s ease,border-color .26s ease,filter .26s ease}
.rg img{width:100%;height:100%;object-fit:cover;display:block;border-radius:50%;pointer-events:none}
.rg:not(.dim):hover{border-color:#5865F2;transform:translateY(-1px)}
.rg.dim{opacity:.32;cursor:default}
.rail.picked .rg{opacity:.42;filter:saturate(.55)}
.rail.picked .rg.on{opacity:1;filter:none;transform:scale(1.24) translateY(1px);border-color:#fff;box-shadow:0 0 0 3px #5865F2,0 8px 20px rgba(88,101,242,.45);z-index:2}
.rg.more{background:#1d2029;border-color:#3a4050;font-size:11px;color:#cfd4e3}
.rg.more:hover{border-color:#5865F2}
.railpop{position:absolute;top:48px;inset-inline-end:0;background:#1d2029;border:1px solid #333847;border-radius:12px;padding:6px;min-width:240px;max-height:340px;overflow:auto;display:none;z-index:80;box-shadow:0 14px 34px rgba(0,0,0,.55);text-align:start}
.railpop.open{display:block}
.railpop .ri{display:flex;align-items:center;gap:9px;padding:7px 9px;border-radius:8px;color:#eef0f6;text-decoration:none;font-size:13px;white-space:nowrap;line-height:1.2;background:none;border:0;width:100%;text-align:start;font-family:inherit;cursor:pointer}
.railpop .ri:hover{background:#262a36}
.railpop .ri.dim{opacity:.55}
.railpop .d{width:22px;height:22px;min-width:22px;flex:0 0 22px;border-radius:50%;overflow:hidden;background:#262a36;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}
.railpop .d img{width:100%;height:100%;object-fit:cover}
.railpop .nm{flex:1;overflow:hidden;text-overflow:ellipsis}
.railpop .st{font-size:11px;color:#9aa1b4;flex:0 0 auto}
.srvarrow{position:absolute;bottom:-9px;width:18px;height:10px;pointer-events:none;opacity:0;transform:translateY(-10px)}
.srvarrow i{display:block;width:0;height:0;border-inline:9px solid transparent;border-bottom:10px solid #262a36;filter:drop-shadow(0 -1px 0 #333847)}
.srvarrow.on{opacity:1;transform:none;transition:left .3s cubic-bezier(.2,.9,.3,1.2),transform .34s cubic-bezier(.2,.9,.3,1.5),opacity .2s ease}
.srvbg{position:fixed;inset:0;background:rgba(8,9,13,.62);backdrop-filter:blur(2px);opacity:0;pointer-events:none;transition:opacity .3s ease;z-index:40}
.srvbg.on{opacity:1;pointer-events:auto}
.srvwrap{position:fixed;inset-inline:0;z-index:45;background:#14161c;border-bottom:1px solid #333847;box-shadow:0 24px 60px rgba(0,0,0,.6);overflow:auto;max-height:calc(100vh - 90px);
  transform:translateY(-14px) scale(.995);opacity:0;pointer-events:none;transition:transform .34s cubic-bezier(.2,.9,.3,1.15),opacity .26s ease}
.srvwrap.on{transform:none;opacity:1;pointer-events:auto}
.srvin{max-width:1080px;margin:0 auto;padding:16px}
.srvhead{display:flex;align-items:center;gap:12px;padding-bottom:12px;border-bottom:1px solid #333847}
.srvhead .ic{width:46px;height:46px;border-radius:50%;overflow:hidden;background:#262a36;display:flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 46px}
.srvhead .ic img{width:100%;height:100%;object-fit:cover}
.srvhead h2{font-size:19px;margin:0}
.srvhead .sub{font-size:12px;color:#9aa1b4}
.srvx{margin-inline-start:auto;background:#262a36;color:#cfd4e3;border:1px solid #333847;border-radius:10px;width:34px;height:34px;font-size:18px;line-height:1;cursor:pointer;font-family:inherit}
.srvtabs{display:flex;gap:6px;flex-wrap:wrap;padding:12px 0}
.srvtabs button{background:none;border:1px solid transparent;color:#9aa1b4;font:inherit;font-size:13px;padding:7px 14px;border-radius:999px;cursor:pointer}
.srvtabs button.on{background:#5865F2;color:#fff;font-weight:700}
.srvtabs button:not(.on):hover{background:#262a36;color:#eef0f6}
.srvbody{min-height:220px}
.srvsec{animation:riseIn .34s cubic-bezier(.2,.9,.3,1.1) both}
@keyframes riseIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.fx{opacity:0;transform:translateY(16px);transition:opacity .55s ease,transform .55s cubic-bezier(.2,.8,.3,1)}
.fx.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.rg,.srvwrap,.srvbg,.srvsec,.fx,.srvarrow{transition:none!important;animation:none!important;opacity:1!important;transform:none!important}}.srvwrap .card{background:#1d2029;border:1px solid #333847;border-radius:14px;padding:14px}
.srvwrap .grid4{display:grid;gap:10px;grid-template-columns:repeat(4,1fr)}
.srvwrap .grid4 .card b{display:block;font-size:22px}
.srvwrap .row2{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid #333847}
.srvwrap .row2:first-child{border-top:0}
.srvwrap .mut{color:#9aa1b4;font-size:13px}
.srvwrap table{width:100%;border-collapse:collapse}
.srvwrap th{text-align:start;color:#9aa1b4;font-size:12px;font-weight:600;padding:6px 4px}
.srvwrap td{padding:8px 4px;border-top:1px solid #333847;font-size:13px}
.srvwrap .rdot{display:inline-block;width:10px;height:10px;border-radius:50%;background:#5865F2;margin-inline-end:7px}
.srvwrap h3{font-size:15px;margin:14px 0 8px}
.srvwrap .note{margin-top:12px;font-size:12px;color:#9aa1b4;background:#1d2029;border:1px solid #333847;border-radius:10px;padding:10px 12px}
.srvwrap .pill{background:none;border:1px solid #333847;color:#9aa1b4;border-radius:999px;padding:7px 14px;font:inherit;font-size:13px;cursor:pointer}
.srvwrap .pill.on{background:#5865F2;color:#fff;border-color:#5865F2;font-weight:700}
@media(max-width:720px){.srvwrap .grid4{grid-template-columns:repeat(2,1fr)}}
/* ===== طبقة الحركة الموحّدة ===== */
:root{--ease:cubic-bezier(.22,.8,.28,1);--t-press:180ms;--t-in:520ms}
.card,.g,.tile,.it,button,.acc,.links a,.rg,.ri,.pill,.srvtabs button,.srvin table tr{transition:transform var(--t-press) var(--ease),box-shadow var(--t-press) var(--ease),opacity var(--t-press) var(--ease),filter var(--t-press) var(--ease),border-color var(--t-press) var(--ease)}
.g:hover,.tile:hover,.it:hover,button:hover:not(:disabled),.acc:hover,.links a:hover,.rg:not(.on):not(.dim):hover,.pill:not(.on):hover,.ri:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 10px 24px rgba(0,0,0,.38)}
.card:hover{box-shadow:0 10px 26px rgba(0,0,0,.34)}
.g:active,.tile:active,.it:active,button:active:not(:disabled),.acc:active,.links a:active,.rg:not(.on):not(.dim):active,.pill:not(.on):active,.ri:active{transform:translateY(1px) scale(.965);box-shadow:0 3px 10px rgba(0,0,0,.34)}
.rg{transition:transform var(--t-press) var(--ease),opacity 240ms var(--ease),box-shadow 240ms var(--ease),border-color 240ms var(--ease),filter 240ms var(--ease)}
.rail.picked .rg.on{transform:scale(1.24) translateY(1px)}
.fx{opacity:0;transform:translateY(18px) scale(.995);transition:opacity var(--t-in) var(--ease),transform var(--t-in) var(--ease);transition-delay:var(--d,0ms);will-change:opacity,transform}
.fx.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.card,.g,.tile,.it,button,.acc,.links a,.rg,.ri,.pill,.srvtabs button{transition:none!important}.g:hover,.tile:hover,.it:hover,button:hover:not(:disabled),.acc:hover,.links a:hover,.rg:not(.on):not(.dim):hover,.pill:not(.on):hover,.ri:hover{transform:none!important}.fx{opacity:1!important;transform:none!important;transition:none!important}}

/* ===== تنعيم الحركة v2: منحنى سبرينج + مدة أطول + فتح اللوحة متصل ===== */
:root{--ease:cubic-bezier(.33,.78,.16,1);--ease-spring:cubic-bezier(.22,1,.36,1);--ease-soft:cubic-bezier(.4,0,.2,1);--t-press:150ms;--t-hover:170ms;--t-in:420ms;--t-panel:400ms;--t-circle:280ms}
.card,.g,.tile,.it,button,.acc,.links a,.ri,.pill,.srvtabs button,.srvin table tr{transition:transform var(--t-press) var(--ease-soft),box-shadow var(--t-press) var(--ease-soft),opacity var(--t-press) var(--ease-soft),filter var(--t-press) var(--ease-soft),border-color var(--t-press) var(--ease-soft);will-change:transform}
.g:hover,.tile:hover,.it:hover,button:hover:not(:disabled),.acc:hover,.links a:hover,.rg:not(.on):not(.dim):hover,.pill:not(.on):hover,.ri:hover{transform:translateY(-3px) scale(1.015);box-shadow:0 12px 28px rgba(0,0,0,.34)}
.card:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(0,0,0,.3)}
.g:active,.tile:active,.it:active,button:active:not(:disabled),.acc:active,.links a:active,.rg:not(.on):not(.dim):active,.pill:not(.on):active,.ri:active{transform:translateY(0) scale(.975);box-shadow:0 4px 12px rgba(0,0,0,.3)}
.rg{transition:transform var(--t-circle) var(--ease-spring),opacity 260ms var(--ease),filter 260ms var(--ease),box-shadow 260ms var(--ease),border-color 260ms var(--ease);will-change:transform}
.rail.picked .rg{transition:transform var(--t-circle) var(--ease-spring),opacity 280ms var(--ease),filter 280ms var(--ease)}
.rail.picked .rg.on{transform:scale(1.18) translateY(1px);transition:transform var(--t-circle) var(--ease-spring),opacity 280ms var(--ease),box-shadow 280ms var(--ease),border-color 280ms var(--ease)}
.srvarrow,.srvarrow.on{transition:opacity 380ms var(--ease),transform 500ms var(--ease-spring),left 500ms var(--ease-spring)}
.srvbg{transition:opacity 320ms var(--ease)}
.srvwrap{transform-origin:top center;transform:translateY(-8px);opacity:0;clip-path:inset(0 0 100% 0);pointer-events:none;will-change:transform,opacity,clip-path;transition:transform var(--t-panel) var(--ease-spring),opacity 260ms var(--ease),clip-path var(--t-panel) var(--ease-spring)}
.srvwrap.on{transform:none;opacity:1;clip-path:inset(0 0 0 0);pointer-events:auto}
.srvwrap .srvhead,.srvwrap .srvtabs,.srvwrap .srvbody{opacity:0;transform:translateY(8px)}
.srvwrap.on .srvhead{animation:srvUp 340ms var(--ease-spring) 20ms both}
.srvwrap.on .srvtabs{animation:srvUp 340ms var(--ease-spring) 60ms both}
.srvwrap.on .srvbody{animation:srvUp 340ms var(--ease-spring) 100ms both}
@keyframes srvUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.srvsec{animation:srvFade 280ms var(--ease) both}
@keyframes srvFade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.fx{opacity:0;transform:translateY(22px) scale(.99);transition:opacity var(--t-in) var(--ease),transform var(--t-in) var(--ease);transition-delay:var(--d,0ms);will-change:opacity,transform}
@media(prefers-reduced-motion:reduce){.rg,.srvwrap,.srvbg,.srvarrow,.fx,.srvsec,.srvwrap .srvhead,.srvwrap .srvtabs,.srvwrap .srvbody{transition:none!important;animation:none!important}.srvwrap .srvhead,.srvwrap .srvtabs,.srvwrap .srvbody{opacity:1!important;transform:none!important}}

/* ===== v3: الدايرة المختارة بتكبر وتلمع، من غير هالة ولا سهم ===== */
.rg{position:relative;border-color:transparent}
.rg::after{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;opacity:0;
  background:linear-gradient(155deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.22) 24%,rgba(255,255,255,.04) 44%,rgba(255,255,255,0) 58%),radial-gradient(115% 80% at 30% 14%,rgba(255,255,255,.4),rgba(255,255,255,0) 62%);
  box-shadow:inset 0 1px 2px rgba(255,255,255,.45),inset 0 -7px 12px rgba(0,0,0,.16);
  transition:opacity 300ms var(--ease)}
.rail.picked .rg{opacity:.36;filter:saturate(.4) brightness(.82)}
.rail.picked .rg.on{opacity:1;filter:none;border-color:transparent;box-shadow:0 8px 20px rgba(0,0,0,.5);transform:scale(1.16) translateY(1px)}
.rail.picked .rg.on::after{opacity:1}
.rg img{transition:filter 300ms var(--ease)}
.rail.picked .rg.on img{filter:saturate(1.12) contrast(1.06) brightness(1.04)}
.srvarrow{display:none!important}

/* ===== v4: الشكل على الموبايل والتابلت واللابتوب ===== */
@media(max-width:900px){
  .mnav{flex-wrap:wrap;row-gap:5px;column-gap:8px;padding:6px 10px}
  .mnav .brand{order:1;font-size:15px;gap:6px;text-decoration:none;color:#fff}
  .mnav .brand img{width:22px;height:22px}
  .mnav .links{order:2;flex:1 1 40px;min-width:0;overflow-x:auto;flex-wrap:nowrap;gap:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch;justify-content:center}
  .mnav .links::-webkit-scrollbar{display:none}
  .mnav .links a{padding:5px 9px;font-size:13px;border-radius:7px}
  .mnav .acc{order:3;margin-inline-start:0;padding:4px 9px;font-size:11.5px;line-height:1.5;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:transparent;border-color:rgba(255,255,255,.14);font-weight:600}
  .railbox{order:4;flex:1 1 100%;width:100%;margin-top:0;justify-content:flex-start;display:flex}
  .rail{max-width:none;width:auto;flex:0 1 auto;border:0;padding:0;height:34px;gap:5px}
  .rg{width:24px;height:24px;min-width:24px;flex:0 0 24px}
  .railpop{top:32px;inset-inline-start:0;inset-inline-end:auto;max-width:calc(100vw - 24px)}
  .srvwrap{max-height:calc(100vh - 56px)}
  .srvwrap .srvin{padding:12px}
  .srvwrap .grid4{gap:8px}
  .srvbody table{width:100%;border-collapse:collapse}
  .srvbody th,.srvbody td{padding:6px 8px;text-align:start;font-size:13px;white-space:nowrap}
  .srvbody .card{overflow-x:auto;-webkit-overflow-scrolling:touch}
}
@media(max-width:560px){
  .srvwrap .grid4{grid-template-columns:1fr 1fr}
  .srvwrap .srvhead{gap:10px}
  .srvwrap .srvhead .ic{width:36px;height:36px;flex:0 0 36px}
  .srvwrap .srvhead h2{font-size:16px}
  .srvtabs{gap:4px;padding:10px 0}
  .srvtabs button{font-size:12px;padding:6px 10px}
  .srvbody{min-height:0}
  main{padding:12px}
  .mnav{padding:5px 8px;column-gap:6px}
  .mnav .brand{font-size:14px}
  .mnav .brand img{width:20px;height:20px}
  .mnav .links a{padding:4px 7px;font-size:12.5px}
  .mnav .acc{padding:3px 9px;font-size:11px;max-width:84px}
}
@media(min-width:1200px){.srvin{max-width:1140px}}

#av{width:34px;height:34px;border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#2b3040,#1b1f29);flex:0 0 34px}
/* ===== v5: صفحة السيرفر بتملا الشاشة كلها ===== */
.srvpage{display:none}
html.srvmode body>*:not(.mnav):not(nav):not(#srvpage):not(script):not(style){display:none!important}
html.srvmode #srvpage{display:block;opacity:0;transform:translateY(10px);transition:opacity 300ms var(--ease),transform 380ms var(--ease-spring)}
html.srvmode #srvpage.on{opacity:1;transform:none}
.srvpage{max-width:1140px;margin:0 auto;padding:18px 16px 44px}
.srvhero{display:flex;align-items:center;gap:16px;background:linear-gradient(135deg,#1e2331,#171a22);border:1px solid #333847;border-radius:18px;padding:18px;position:relative;overflow:hidden}
.srvhero::before{content:'';position:absolute;inset:0;background:radial-gradient(85% 130% at 88% 0%,rgba(88,101,242,.22),transparent 62%);pointer-events:none}
.srvheroic{width:64px;height:64px;border-radius:50%;overflow:hidden;flex:0 0 64px;background:#262a36;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;position:relative}
.srvheroic img{width:100%;height:100%;object-fit:cover}
.srvherotx{position:relative;min-width:0}
.srvherotx h1{font-size:24px;margin:0;line-height:1.25}
.srvpills{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.srvpills span{background:#262a36;border:1px solid #333847;border-radius:999px;padding:4px 12px;font-size:12px;color:#cfd4e3}
.srvback{margin-inline-start:auto;align-self:flex-start;background:#262a36;border:1px solid #333847;color:#eef0f6;border-radius:10px;padding:8px 16px;font:inherit;cursor:pointer;position:relative}
.srvsecb{margin-top:24px}
.srvsecb h2{font-size:16px;margin:0 0 10px;color:#eef0f6;font-weight:800}
.srvsecb h3{font-size:14px;margin:14px 0 8px;color:#cfd4e3}
.srvpage .grid4{display:grid;gap:10px;grid-template-columns:repeat(4,1fr);margin-bottom:12px}
.srvpage .grid4 .card b{display:block;font-size:22px}
.srvpage .card{background:#1d2029;border:1px solid #333847;border-radius:14px;padding:14px;overflow-x:auto}
.srvpage .row2{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid #2b3040}
.srvpage .row2:first-child{border-top:0}
.srvpage table{width:100%;border-collapse:collapse}
.srvpage th,.srvpage td{padding:8px;text-align:start;font-size:13.5px;border-top:1px solid #2b3040;white-space:nowrap}
.srvpage th{color:#9aa1b4;font-weight:600;border-top:0}
@media(max-width:560px){.srvpage th,.srvpage td{white-space:normal;padding:7px 6px;font-size:12.5px;line-height:1.45}}
.srvpage .rdot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#4b5162;margin-inline-end:7px;vertical-align:middle}
.srvlink{display:flex;gap:10px;flex-wrap:wrap}
.srvlink a{background:#5865F2;color:#fff;text-decoration:none;padding:10px 18px;border-radius:10px;font-weight:700}
.srvlink a:nth-child(2){background:#262a36;border:1px solid #333847}
.srvlink a:nth-child(3){background:#262a36;border:1px solid #333847}
.srvpage .note{margin-top:10px;font-size:12.5px;color:#9aa1b4;background:#1a1d26;border:1px solid #2b3040;border-radius:10px;padding:10px 12px}
.srvwrap,.srvbg{display:none!important}
@media(max-width:900px){.srvpage{padding:14px 12px 34px}.srvpage .grid4{grid-template-columns:repeat(2,1fr)}}
@media(max-width:560px){.srvhero{flex-wrap:wrap;padding:14px 14px 14px 14px;gap:12px}.srvback{position:absolute;top:12px;inset-inline-end:12px;margin:0;padding:7px 12px;font-size:13px}.srvheroic{width:52px;height:52px;flex:0 0 52px}.srvherotx h1{font-size:19px}.srvback{padding:7px 12px;font-size:13px}.srvsecb{margin-top:18px}}

/* ===== v6: أقسام الأوامر والإعدادات ===== */
.srvpage .cmdgrp{background:#1d2029;border:1px solid #333847;border-radius:14px;padding:12px 14px;margin-bottom:10px}
.srvpage .cmdgrp h3{font-size:14px;margin:0 0 8px;color:#cfd4e3}
.srvpage .cmdrow{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #2b3040}
.srvpage .cmdrow:first-of-type{border-top:0}
.srvpage .cmdtx{min-width:0}
.srvpage .cmdtx code{display:inline-block;background:#12141b;border:1px solid #333847;border-radius:7px;padding:2px 8px;font-size:12.5px;color:#dfe3ee;margin-inline-end:8px}
.srvpage .cmdtx .mut{font-size:12.5px}
.srvpage .cmdct{display:flex;align-items:center;gap:8px}
.srvpage .fld{background:#12141b;border:1px solid #333847;color:#eef0f6;border-radius:8px;padding:7px 9px;font:inherit;font-size:12.5px;width:150px;max-width:38vw}
.srvpage .fld.num{width:74px;text-align:center}
.srvpage .sw{width:44px;height:24px;border-radius:999px;background:#3a4050;border:0;position:relative;cursor:pointer;flex:0 0 44px;padding:0;transition:background 200ms var(--ease)}
.srvpage .sw::after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:18px;height:18px;border-radius:50%;background:#eef0f6;transition:transform 220ms var(--ease-spring)}
.srvpage .sw.on{background:#22C55E}
.srvpage .sw.on::after{transform:translateX(-20px)}
.srvpage .setrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid #2b3040}
.srvpage .setrow:first-child{border-top:0}
.srvpage .setlb{display:flex;flex-direction:column;gap:2px}
.srvpage .setlb i{font-style:normal;font-size:11.5px;color:#7d8598}
.srvpage .seg{display:flex;gap:6px}
.srvpage .seg .pill{padding:7px 16px;font-size:12.5px;cursor:pointer}
.srvpage .savebar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px;flex-wrap:wrap}
.srvpage .savebar .btn{background:#5865F2;color:#fff;border:0;border-radius:10px;padding:9px 20px;font:inherit;font-weight:700;cursor:pointer}
@media(max-width:560px){
  .srvpage .cmdrow{grid-template-columns:1fr}
  .srvpage .cmdct{justify-content:flex-start}
  .srvpage .fld{width:120px}
  .srvpage .savebar{flex-direction:column;align-items:stretch}
}

/* ===== v7: تابات فوق وأكورديون ===== */
.srvtabsbar{display:flex;gap:6px;flex-wrap:wrap;margin:16px 0 6px;padding-bottom:10px;border-bottom:1px solid #2b3040}
.srvtabsbar .pill{background:#1d2029;border:1px solid #333847;color:#9aa1b4;border-radius:999px;padding:8px 18px;font:inherit;font-size:13px;cursor:pointer}
.srvtabsbar .pill.on{background:#5865F2;border-color:#5865F2;color:#fff;font-weight:700}
.srvtabbody{opacity:0;transform:translateY(8px);transition:opacity 260ms var(--ease),transform 300ms var(--ease-spring)}
.srvtabbody.in{opacity:1;transform:none}
.srvpage .accs{border:1px solid #2b3040;border-radius:14px;background:#181b23;margin-bottom:12px;overflow:hidden}
.srvpage .accs>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;cursor:pointer;list-style:none;font-weight:800;font-size:15px;color:#eef0f6}
.srvpage .accs>summary::-webkit-details-marker{display:none}
.srvpage .accs>summary .chev{font-style:normal;color:#9aa1b4;font-size:13px;line-height:1;transition:transform 260ms var(--ease);margin-inline-start:6px}
.srvpage .accs:not([open])>summary .chev{transform:rotate(-90deg)}
.srvpage .accbody{padding:2px 16px 16px}
.srvpage .accbody>.card,.srvpage .accbody>.grid4{margin-top:10px}
.srvpage .accbody>.card:first-child,.srvpage .accbody>.grid4:first-child{margin-top:0}
.srvpage .chips{display:flex;gap:8px;flex-wrap:wrap}
.srvpage .chip2{background:#262a36;border:1px solid #333847;border-radius:999px;padding:5px 12px;font-size:12.5px;color:#cfd4e3}
@media(max-width:560px){.srvtabsbar{gap:5px}.srvtabsbar .pill{padding:7px 13px;font-size:12.5px}.srvpage .accs>summary{padding:12px 13px;font-size:14px}.srvpage .accbody{padding:2px 12px 12px}}

`;
Auth.style = () => {
  if (!document.getElementById('skinlink')) {
    const lk = document.createElement('link'); lk.id = 'skinlink'; lk.rel = 'stylesheet';
    lk.href = '/skin.css?v=20261221a'; document.head.append(lk);
  }
  if (document.getElementById('authcss')) return;
  const s = document.createElement('style'); s.id = 'authcss'; s.textContent = Auth.CSS; document.head.append(s);
};

const TABS = [['الأوامر', '/commands'], ['التوب', '/top'], ['المتجر', '/shop'], ['سيرفراتي', '/servers'], ['الإعدادات', '/settings'], ['حسابي', '/account']];
Auth.nav = async (active) => {
  const el = document.createElement('div'); el.className = 'mnav';
  el.innerHTML = '<a class="brand" href="/"><img src="/sahran_avatar.png" alt="">سهران</a><span class="links"></span><span class="acc-slot"></span>';
  TABS.forEach(([t, u]) => { const a = document.createElement('a'); a.href = u; a.textContent = t; if (u === active) a.className = 'on'; el.querySelector('.links').append(a); });
  document.body.prepend(el); Auth.style(); await Auth.load();
  if (location.pathname === '/servers' && !ownerOnly()) { location.replace('/account'); return Auth.me; }
  const slot = el.querySelector('.acc-slot'), b = document.createElement(Auth.me ? 'a' : 'button');
  if (Auth.me) { b.className = 'acc'; b.href = '/account'; b.textContent = Auth.me.name || 'حسابي'; } else { b.className = 'acc login'; b.textContent = 'دخول بديسكورد'; b.onclick = Auth.start; }
  slot.append(b);
  if (Auth.me) await Auth.rail(el);
  Auth.fx();
  return Auth.me;
};

/* شريط دواير السيرفرات: الدايرة هي مفتاح السيرفر. */
const RG_ICON = /^(a_)?[a-f0-9]{16,40}$/, RG_GID = /^\d{5,25}$/;
Auth.guilds = [];
const rgIcon = (host, g, size) => {
  if (RG_ICON.test(g.icon || '') && RG_GID.test(g.id)) { const i = document.createElement('img'); i.alt = ''; i.src = 'https://cdn.discordapp.com/icons/' + g.id + '/' + g.icon + '.png?size=' + (size || 64); host.append(i); }
  else host.textContent = (g.name || '?').trim().slice(0, 1);
};
const rgState = (g) => g.manage ? '' : (g.admin ? 'البوت مش موجود' : 'عرض فقط');
const ownerOnly = () => { const t = (Auth.me && Auth.me.title) || ''; return t === 'سوبر أونر' || t === 'أونر'; };
Auth.rail = async (el) => {
  if (!ownerOnly()) return;
  let gl = []; try { gl = (await Auth.call('/api/me/servers')).guilds || []; } catch (e) { return; }
  /* الدواير للسيرفرات اللي البوت موجود فيها وانت أدمن فيها بس */
  gl = gl.filter(g => g && g.manage);
  if (!gl.length) return;
  Auth.guilds = gl;
  const box = document.createElement('div'); box.className = 'railbox';
  const rail = document.createElement('div'); rail.className = 'rail'; rail.setAttribute('role', 'group'); rail.setAttribute('aria-label', 'سيرفراتك');
  gl.sort((a, b) => (b.manage - a.manage) || (b.members - a.members));
  const MAX = 10, shown = gl.length > MAX ? gl.slice(0, MAX - 1) : gl;
  shown.forEach(g => {
    const c = document.createElement('button'); c.type = 'button';
    c.className = 'rg' + (g.manage ? '' : ' dim'); c.dataset.gid = g.id;
    c.title = g.name + (rgState(g) ? ' - ' + rgState(g) : '');
    c.setAttribute('aria-label', g.name);
    if (g.manage) c.onclick = () => Auth.pick(g, c);
    else { c.onclick = () => { if (window.Srv) Srv.toast(g.name + ': ' + rgState(g)); }; }
    rgIcon(c, g); rail.append(c);
  });
  if (gl.length > MAX) {
    const n = gl.length - shown.length, more = document.createElement('button');
    more.type = 'button'; more.dir = 'ltr'; more.className = 'rg more'; more.textContent = '+' + n; more.title = 'كل السيرفرات (' + gl.length + ')';
    const pop = document.createElement('div'); pop.className = 'railpop';
    gl.forEach(g => {
      const a = document.createElement('button'); a.type = 'button';
      a.className = 'ri' + (g.manage ? '' : ' dim');
      const d = document.createElement('span'); d.className = 'd'; rgIcon(d, g);
      const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = g.name;
      a.append(d, nm);
      if (rgState(g)) { const st = document.createElement('span'); st.className = 'st'; st.textContent = rgState(g); a.append(st); }
      if (g.manage) a.onclick = () => { pop.classList.remove('open'); Auth.pick(g, document.querySelector('.rg[data-gid="' + g.id + '"]') || more); };
      pop.append(a);
    });
    more.onclick = (e) => { e.stopPropagation(); pop.classList.toggle('open'); };
    document.addEventListener('click', (e) => { if (!box.contains(e.target)) pop.classList.remove('open'); });
    box.append(rail, more, pop);
  } else box.append(rail);
  el.insertBefore(box, el.querySelector('.acc-slot'));
};

/* ضغط على دايرة: الدايرة بتكبر وتلمع، الباقي بيبهت، ولوحة السيرفر تفتح تحتها. */
Auth.pick = async (g, circle) => {
  try { localStorage.setItem('srv_last', g.id); } catch (e) {}
  const rail = document.querySelector('.rail'); if (rail) rail.classList.add('picked');
  document.querySelectorAll('.rg.on').forEach(x => x.classList.remove('on'));
  if (circle && circle.classList.contains('rg')) circle.classList.add('on');
  try { await Auth.srvLoad(); } catch (e) { return; }
  Srv.open(g);
};
Auth._srvload = null;
Auth.srvLoad = () => {
  if (window.Srv) return Promise.resolve();
  if (Auth._srvload) return Auth._srvload;
  Auth._srvload = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = '/srv.js';
    s.onload = () => ok(); s.onerror = () => { Auth._srvload = null; no(new Error('load')); };
    document.head.append(s);
  });
  return Auth._srvload;
};

/* حركة دخول للأقسام وهي بتنزل بالسكرول. */
Auth.fx = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const SEL = '.card,.gg .g,.tile,.it,.secs,.cmdgroup,.row2';
  const io = new IntersectionObserver((es) => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const scan = () => {
    document.querySelectorAll(SEL).forEach((n) => {
      if (n.classList.contains('fx') || n.closest('.mnav') || n.closest('.srvwrap')) return;
      const sibs = [...(n.parentElement ? n.parentElement.children : [n])].filter(x => x.classList && x.matches(SEL));
      const i = Math.max(0, sibs.indexOf(n));
      n.classList.add('fx'); n.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms'); io.observe(n);
    });
  };
  scan();
  new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true });
};

if (document.body && document.body.dataset && document.body.dataset.nav) Auth.nav(document.body.dataset.nav);
