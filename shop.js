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
