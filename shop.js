'use strict';
const $ = id => document.getElementById(id), fmt = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const h = (t, p, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p || {})) a === 'class' ? e.className = v : a.startsWith('on') ? e[a] = v : (v !== null && v !== undefined && v !== false && e.setAttribute(a, v)); k.flat().forEach(x => e.append(x instanceof Node ? x : String(x ?? ''))); return e; };
const HEX = /^#[0-9a-fA-F]{6}$/, ID = /^[a-z0-9_]{1,24}$/;
const ERR = { insufficient: 'رصيدك مش كفاية', owned: 'انت مالك العنصر ده', not_owned: 'اشتريه الأول', bad_item: 'اختيار غير صالح', 'rate limited': 'استنى شوية وجرب تاني' };
const SECS = [['bg', 'خلفيات'], ['name', 'ألوان الاسم'], ['frame', 'إطارات'], ['badge', 'شارات']];
let S = null, sec = 'bg';
const sel = { bg: { shape: 'plain', color: 'blue' }, frame: { shape: 'hairline', color: 'gold' }, name: { color: 'gold' }, badge: { id: null } };
const key = k => k === 'bg' || k === 'frame' ? `${k}:${sel[k].shape}:${sel[k].color}` : k === 'name' ? 'name:' + sel.name.color : sel.badge.id;
const colorOf = id => S.colors.find(c => c.id === id);
function price(k) {
  if (k === 'bg' || k === 'frame') { const sh = S[k].shapes.find(x => x.id === sel[k].shape), c = colorOf(sel[k].color); return sh && c ? sh.price + c.add : 0; }
  if (k === 'name') { const n = S.names.find(x => x.id === sel.name.color); return n ? n.price : 0; }
  const b = S.badges.find(x => x.id === sel.badge.id); return b ? b.price : 0;
}
const eqStr = (k, v) => !v ? '' : (k === 'bg' || k === 'frame') ? v.shape + ':' + v.color : v;
function cardUrl(preview) {
  const p = new URLSearchParams(), eq = S.equipped;
  const pick = k => preview === k ? (k === 'bg' || k === 'frame' ? sel[k].shape + ':' + sel[k].color : k === 'name' ? sel.name.color : sel.badge.id) : eqStr(k, eq[k]);
  for (const k of ['bg', 'frame', 'name', 'badge']) { const v = pick(k); if (v) p.set(k, v); }
  return '/api/me/shop2/card?' + p;
}
const refreshCard = () => { $('pv').src = cardUrl(sec); };
function note(t, bad) { const m = $('msg'); m.textContent = t; m.className = 'msg' + (bad ? ' err' : ''); }
async function act(path, body, okText) {
  try { await Auth.call('/api/me/shop2/' + path, body); note(okText); await load(); } catch (e) { note(ERR[e.code] || 'حصل خطأ', true); }
}
function shapeTiles(k) {
  const n = S[k].shapes.length;
  return h('div', { class: 'tiles' }, S[k].shapes.map((s, i) => h('button', { class: 'tile' + (sel[k].shape === s.id ? ' on' : '') + (i >= n - 2 ? ' leg' : ''), onclick: () => { sel[k].shape = s.id; draw(); } },
    h('img', { alt: '', loading: 'lazy', src: `/api/me/shop2/thumb?slot=${k}&shape=${s.id}` }), h('b', {}, s.name), h('span', { class: 'pr' }, fmt(s.price) + ' كاش'), i >= n - 2 ? h('span', { class: 'tag' }, 'أسطوري') : '')));
}
function colorGrid(k, withAdd) {
  return h('div', { class: 'cols' }, S.colors.map(c => { const nm = S.names.find(x => x.id === c.id);
    const own = k === 'name' && S.owned.includes('name:' + c.id);
    const b = h('button', { class: 'col' + (sel[k].color === c.id ? ' on' : ''), onclick: () => { sel[k].color = c.id; draw(); } },
      h('i', {}), h('span', {}, c.name), h('span', { class: 'pr' }, own ? 'مملوك' : withAdd ? (c.add ? '+' + fmt(c.add) : 'بدون إضافة') : fmt(nm.price) + ' كاش'));
    if (HEX.test(c.hex)) b.firstChild.style.background = c.hex; return b; }));
}
function badgeTiles() {
  const n = S.badges.length;
  return h('div', { class: 'tiles' }, S.badges.map((b, i) => { const t = h('button', { class: 'tile' + (sel.badge.id === b.id ? ' on' : '') + (i >= n - 2 ? ' leg' : ''), onclick: () => { sel.badge.id = b.id; draw(); } },
    h('div', { class: 'chip' }, b.name), h('span', { class: 'pr' }, S.owned.includes(b.id) ? 'مملوك' : fmt(b.price) + ' كاش'), i >= n - 2 ? h('span', { class: 'tag' }, 'أسطوري') : '');
    if (HEX.test(b.c1) && HEX.test(b.c2)) t.firstChild.style.background = `linear-gradient(180deg,${b.c1},${b.c2})`; return t; }));
}
function drawBody() {
  const out = [];
  if (sec === 'bg') out.push(h('h3', {}, '1) اختار التأثير ', h('span', { class: 'mut' }, 'السعر = تأثير + لون')), shapeTiles('bg'), h('h3', {}, '2) اختار اللون'), colorGrid('bg', true));
  if (sec === 'frame') out.push(h('h3', {}, '1) اختار تصميم الإطار'), shapeTiles('frame'), h('h3', {}, '2) اختار اللون'), colorGrid('frame', true));
  if (sec === 'name') out.push(h('h3', {}, 'لون الاسم'), colorGrid('name', false));
  if (sec === 'badge') out.push(h('h3', {}, 'الشارات'), badgeTiles());
  $('body').replaceChildren(...out);
}
function drawBuy() {
  const k = key(sec), own = sec === 'badge' ? !!sel.badge.id && S.owned.includes(k) : S.owned.includes(k), p = price(sec), eqNow = eqStr(sec, S.equipped[sec]) === (sec === 'bg' || sec === 'frame' ? sel[sec].shape + ':' + sel[sec].color : sec === 'name' ? sel.name.color : sel.badge.id);
  const need = !own && p > S.balance, noSel = sec === 'badge' && !sel.badge.id;
  const body = { slot: sec, shape: sel[sec].shape, color: sel[sec].color, item: sel.badge.id };
  const btn = own ? h('button', { class: 'btn ok', disabled: eqNow ? '' : null, onclick: () => act('equip', body, 'اتفعّل ✅') }, eqNow ? 'مفعّل' : 'تفعيل')
    : h('button', { class: 'btn', disabled: (need || noSel) ? '' : null, onclick: () => act('buy', body, 'تم الشراء ✅') }, 'شراء');
  if (btn.getAttribute('disabled') === null) btn.removeAttribute('disabled');
  $('buy').replaceChildren(h('div', { class: 'tot' }, h('b', {}, own ? 'مملوك' : fmt(p) + ' كاش'), h('span', { class: 'mut' }, noSel ? 'اختار شارة' : own ? 'تقدر تفعّله' : need ? 'رصيدك ناقص ' + fmt(p - S.balance) : 'هيتخصم من رصيدك')),
    btn, h('button', { class: 'ghost', disabled: S.equipped[sec] ? null : '', onclick: () => act('unequip', { slot: sec }, 'اتلغى اللبس ✅') }, 'إلغاء اللبس'));
  const g = $('buy').lastChild; if (g.getAttribute('disabled') === null) g.removeAttribute('disabled');
}
function drawSide() {
  const rows = [['الخلفية', S.equipped.bg ? S.bg.shapes.find(s => s.id === S.equipped.bg.shape)?.name + ' · ' + colorOf(S.equipped.bg.color)?.name : 'مفيش'],
    ['لون الاسم', S.equipped.name ? colorOf(S.equipped.name)?.name : 'مفيش'], ['الإطار', S.equipped.frame ? S.frame.shapes.find(s => s.id === S.equipped.frame.shape)?.name + ' · ' + colorOf(S.equipped.frame.color)?.name : 'مفيش'],
    ['الشارة', S.equipped.badge ? S.badges.find(b => b.id === S.equipped.badge)?.name : 'مفيش']];
  $('side').replaceChildren(h('b', {}, 'اللي لابسه دلوقتي'), ...rows.map(([a, b]) => h('div', { style: 'display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--ln);margin-top:7px' }, h('span', { class: 'mut' }, a), h('b', {}, b))),
    h('p', { class: 'mut', style: 'margin-top:10px' }, 'الأرخص 10,000 كاش والأغلى 200,000 كاش.'));
}
function draw() {
  $('secs').replaceChildren(...SECS.map(([k, t]) => h('button', { class: 'pill' + (sec === k ? ' on' : ''), onclick: () => { sec = k; note(''); draw(); } }, t)));
  $('bal').textContent = fmt(S.balance); drawSide(); drawBody(); drawBuy(); refreshCard();
}
async function load() { S = await Auth.call('/api/me/shop2'); for (const b of S.badges) if (!ID.test(b.id)) b.id = ''; draw(); }
(async () => {
  const me = await Auth.nav('/shop');
  if (!me) { $('login').hidden = false; $('bLogin').onclick = Auth.start; return; }
  $('app').hidden = false;
  const q = new URLSearchParams(location.hash.slice(1)); if (q.get('sec')) sec = q.get('sec');
  await load();
  for (const [k, v] of q) { if (k === 'bgs') sel.bg.shape = v; if (k === 'bgc') sel.bg.color = v; if (k === 'frs') sel.frame.shape = v; if (k === 'frc') sel.frame.color = v; if (k === 'nm') sel.name.color = v; if (k === 'bd') sel.badge.id = v; }
  draw();
})();
(function(){if(document.getElementById('sahran-fx'))return;const st=document.createElement('style');st.id='sahran-fx';st.textContent=".bg-bg_sky{background:radial-gradient(circle at 20% 20%,#fff 0 6%,transparent 7%),radial-gradient(circle at 75% 30%,rgba(255,255,255,.9) 0 8%,transparent 9%),radial-gradient(circle at 55% 75%,rgba(255,255,255,.75) 0 10%,transparent 11%),linear-gradient(160deg,#5aa9e6,#a8d5ff 60%,#e8f4ff)!important}\n.bg-bg_sunset{background:radial-gradient(circle at 50% 78%,#ffd479 0 18%,rgba(255,160,60,.65) 19%,transparent 40%),repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 6px,transparent 6px 14px),linear-gradient(180deg,#2b1055,#ff6b6b 65%,#ffb26b)!important}\n.bg-bg_night{background:radial-gradient(1.5px 1.5px at 20% 25%,#fff,transparent),radial-gradient(1.5px 1.5px at 65% 40%,#dbe9ff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(2px 2px at 80% 80%,#fff,transparent),radial-gradient(circle at 75% 20%,rgba(255,255,255,.35) 0 10%,transparent 11%),linear-gradient(180deg,#050b1a,#0f2238)!important}\n.bg-bg_pink{background:repeating-linear-gradient(135deg,rgba(255,255,255,.22) 0 8px,transparent 8px 20px),linear-gradient(135deg,#ff9a9e,#ffd0e0 60%,#ffb3c9)!important}\n.bg-bg_forest{background:repeating-linear-gradient(90deg,rgba(0,0,0,.35) 0 6px,transparent 6px 26px),radial-gradient(circle at 50% 100%,rgba(120,255,170,.35),transparent 60%),linear-gradient(180deg,#0b3d24,#1f7a4a)!important}\n.bg-bg_sunrise{background:conic-gradient(from 200deg at 50% 110%,rgba(255,255,255,.55),transparent 25%,rgba(255,235,150,.5) 40%,transparent 55%,rgba(255,255,255,.35) 70%,transparent 85%),linear-gradient(180deg,#ffd36b,#ff8a5b 60%,#ff5f6d)!important}\n.bg-bg_desert{background:repeating-radial-gradient(circle at 50% 130%,rgba(255,255,255,.25) 0 10px,transparent 10px 34px),linear-gradient(180deg,#f6d365,#c98a3c)!important}\n.bg-bg_ocean{background:repeating-radial-gradient(circle at 50% 130%,rgba(255,255,255,.3) 0 6px,transparent 6px 24px),repeating-radial-gradient(circle at 20% 150%,rgba(255,255,255,.18) 0 8px,transparent 8px 32px),linear-gradient(180deg,#023e6b,#0a6ea8 45%,#12b3c9)!important}\n.bg-bg_candy{background:repeating-linear-gradient(45deg,#ff8fb1 0 14px,#fff 14px 28px,#8fd3ff 28px 42px,#fff 42px 56px)!important}\n.bg-bg_ice{background:linear-gradient(115deg,rgba(255,255,255,.9) 0 12%,transparent 26%),linear-gradient(70deg,rgba(255,255,255,.5),transparent 45%),repeating-linear-gradient(60deg,rgba(255,255,255,.25) 0 2px,transparent 2px 18px),linear-gradient(135deg,#a8d8ff,#eaf9ff 45%,#bfe3ff)!important}\n.bg-bg_iron{background:repeating-linear-gradient(90deg,rgba(255,255,255,.14) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 2px,transparent 2px 30px),radial-gradient(circle at 12% 12%,#dfe6ee 0 3px,transparent 4px),radial-gradient(circle at 88% 12%,#dfe6ee 0 3px,transparent 4px),linear-gradient(160deg,#6b7280,#3b4450)!important}\n.bg-bg_emerald{background:conic-gradient(from 45deg at 50% 50%,rgba(255,255,255,.25),transparent 25%,rgba(0,0,0,.25) 40%,transparent 60%,rgba(255,255,255,.2) 80%,transparent),linear-gradient(160deg,#064e3b,#10b981)!important}\n.bg-bg_midnight{background:radial-gradient(1px 1px at 30% 30%,rgba(255,255,255,.8),transparent),radial-gradient(1px 1px at 70% 60%,rgba(255,255,255,.6),transparent),radial-gradient(circle at 50% 120%,rgba(80,120,255,.25),transparent 60%),linear-gradient(180deg,#02040a,#0b1020)!important}\n.bg-bg_fire{background:radial-gradient(circle at 50% 125%,#ffe066 0 12%,#ff8c00 34%,#c81d11 66%,#2a0500 100%),repeating-linear-gradient(0deg,rgba(255,180,0,.18) 0 4px,transparent 4px 12px)!important}\n.bg-bg_violet{background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.4) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.3) 0 2px,transparent 3px),radial-gradient(circle at 40% 80%,rgba(255,255,255,.25) 0 2px,transparent 3px),linear-gradient(135deg,#5b21b6,#a855f7)!important}\n.bg-bg_matrix{background:repeating-linear-gradient(90deg,rgba(0,255,70,.35) 0 1px,transparent 1px 14px),repeating-linear-gradient(0deg,rgba(0,255,70,.35) 0 1px,transparent 1px 14px),radial-gradient(circle at 50% 0%,rgba(0,255,70,.35),transparent 60%),#02120a!important}\n.bg-bg_blood{background:radial-gradient(ellipse at 30% 0%,#ff3b3b 0 8%,transparent 30%),radial-gradient(ellipse at 70% 10%,#c1121f 0 10%,transparent 34%),repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 6px,transparent 6px 18px),linear-gradient(180deg,#3a0000,#7f1010)!important}\n.bg-bg_neon{background:repeating-linear-gradient(90deg,rgba(0,255,240,.6) 0 2px,transparent 2px 22px),repeating-linear-gradient(0deg,rgba(255,0,220,.4) 0 2px,transparent 2px 26px),radial-gradient(circle at 50% 50%,rgba(0,255,240,.25),transparent 70%),#05060f!important}\n.bg-bg_gold{background:linear-gradient(115deg,rgba(255,255,255,.85) 0 8%,transparent 22%),linear-gradient(65deg,rgba(255,240,180,.6),transparent 45%),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 2px,transparent 2px 12px),linear-gradient(135deg,#7a5a10,#ffd700 50%,#8a6a15)!important}\n.bg-bg_galaxy{background:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#cfe8ff,transparent),radial-gradient(1.5px 1.5px at 40% 80%,#fff,transparent),radial-gradient(2px 2px at 85% 20%,#ffd6ff,transparent),radial-gradient(1px 1px at 55% 45%,#fff,transparent),radial-gradient(ellipse at 40% 40%,rgba(140,80,255,.55),transparent 60%),linear-gradient(160deg,#12002e,#3a0ca3 55%,#05000f)!important}\n.pv{position:relative;min-height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:16px;overflow:hidden;padding:22px 16px;margin:6px 0 14px;background:#111 center/cover no-repeat;color:#fff}\n.pv b{font-size:22px;text-shadow:0 2px 8px rgba(0,0,0,.6)}\n.pv .badge{background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:2px 10px;font-size:12px;color:#fff}\n";document.head.append(st);})();
