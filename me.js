'use strict';
const $ = id => document.getElementById(id), api = { csrf: '' };
const h = (t, p, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p || {})) a === 'class' ? e.className = v : a.startsWith('on') ? e[a] = v : (v !== null && v !== undefined && v !== false && e.setAttribute(a, v)); k.flat().forEach(x => e.append(x instanceof Node ? x : String(x ?? ''))); return e; };
const fmt = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const ICON = /^(a_)?[a-f0-9]{16,40}$/, GID = /^\d{5,25}$/, HEX = /^#[0-9a-fA-F]{6}$/;
async function call(path, body) {
  const o = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': api.csrf }, body: JSON.stringify(body) };
  const r = await fetch(path, { credentials: 'same-origin', ...o }); let j = {}; try { j = await r.json(); } catch (e) {}
  if (r.status === 401) { show('login'); throw new Error('login'); } if (!r.ok) throw Object.assign(new Error(j.error || 'error'), { code: j.error }); return j;
}
function show(w) { $('login').hidden = w !== 'login'; $('app').hidden = w !== 'app'; }
const AR = { insufficient: 'رصيدك مش كفاية', owned: 'انت مالك العنصر ده', not_owned: 'اشتريه الأول', unknown_item: 'عنصر غير موجود', 'rate limited': 'استنى شوية وجرب تاني' };
async function startLogin() {
  const { client_id } = await (await fetch('/api/user/config')).json(), st = crypto.getRandomValues(new Uint32Array(4)).join('-');
  sessionStorage.setItem('st', st);
  location.href = 'https://discord.com/oauth2/authorize?' + new URLSearchParams({ client_id, response_type: 'token', redirect_uri: location.origin + '/me', scope: 'identify guilds', state: st, prompt: 'none' });
}
async function finishLogin() {
  if (!location.hash.includes('access_token=')) return;
  const p = new URLSearchParams(location.hash.slice(1)), ok = p.get('state') && p.get('state') === sessionStorage.getItem('st');
  sessionStorage.removeItem('st'); history.replaceState(null, '', '/me');  // التوكن يتشال من الرابط فورًا
  if (!ok) { $('err').textContent = 'الدخول مش مظبوط، جرّب تاني'; return; }
  const r = await fetch('/api/user/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: p.get('access_token') }) });
  if (!r.ok) $('err').textContent = 'فشل الدخول'; else { api.csrf = (await r.json()).csrf; const rt = sessionStorage.getItem('ret'); sessionStorage.removeItem('ret'); if (/^\/(shop|commands|top|servers)$/.test(rt || '')) { location.replace(rt); return; } }
}
const stat = (l, v) => h('div', { class: 'card' }, h('b', {}, v), h('span', { class: 'mut' }, l));
let me = null;
const tabs = {
  home() { return [h('div', { class: 'grid' }, stat('💬 رسايلي', fmt(me.messages)), stat('⭐ ليفل', fmt(me.level)), stat('💵 فلوسي', fmt(me.cash)), stat('📊 صافي ثروتي', fmt(me.bank)), stat('🔥 ستريك', fmt(me.streak))),
    h('h2', {}, '🛒 ممتلكاتي'), h('div', { class: 'card' }, (me.items || []).length ? me.items.map(i => h('div', { class: 'row' }, h('span', {}, i.name ?? i), i.qty ? h('span', { class: 'mut' }, '×' + i.qty) : '')) : h('span', { class: 'mut' }, 'مفيش ممتلكات لسه'))]; },
  async shop() {
    const s = await call('/api/me/shop'), msg = h('p', { class: 'mut' }), box = h('div');
    const act = async (path, id, ok) => { try { await call(path, { item: id }); msg.textContent = ok; box.replaceWith(await tabs.shop()); } catch (e) { msg.textContent = AR[e.code] || 'حصل خطأ'; } };
    const prev = (slot, i) => { const n = $('nm'); if (n && slot === 'name' && HEX.test(i.hex || '')) { n.style.color = i.hex; msg.textContent = '👀 معاينة: ' + i.name; } };
    const sec = (slot, title) => [h('h2', {}, title), h('div', { class: 'items' }, s.items.filter(i => i.slot === slot).map(i => {
      const own = s.owned.includes(i.id), sw = h('div', { class: 'sw ' + (slot === 'bg' ? 'bg-' + i.id : slot === 'frame' ? 'fr-' + i.id : '') }, slot === 'name' ? 'اسمك' : '');
      if (slot === 'name' && HEX.test(i.hex || '')) sw.style.color = i.hex;  // CSSOM مش inline-HTML
      return h('div', { class: 'card it', onclick: () => prev(slot, i) }, sw, h('b', {}, i.name), h('span', { class: 'mut' }, own ? 'مملوك' : fmt(i.price) + ' 🪙'),
        h('button', { class: 'btn' + (own && s.eq && s.eq[i.slot] === i.id ? ' on' : ''), onclick: () => act(own ? '/api/me/shop/equip' : '/api/me/shop/buy', i.id, own ? 'اتفعّل ✅' : 'تم الشراء ✅') }, own && s.eq && s.eq[i.slot] === i.id ? 'مفعل' : own ? 'تفعيل' : 'شراء'));
    }))];
    box.append(h('p', {}, '💵 رصيدك: ', h('b', {}, fmt(s.balance)), s.discount ? h('span', { class: 'badge' }, ' خصم ' + s.discount + '%') : ''), msg, ...sec('bg', '🖼️ خلفيات'), ...sec('name', '🎨 لون الاسم'), ...sec('frame', '🔲 إطارات'));
    return box;
  },
  async srv() {
    const panel = h('div', {}, h('p', { class: 'mut' }, 'اختار سيرفر من الجنب')), side = h('div', { class: 'side' });
    for (const g of me.guilds) {
      if (!GID.test(g.id)) continue;
      const b = h('button', { title: g.name }, ICON.test(g.icon || '') ? h('img', { alt: '', src: `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=96` }) : (g.name || '?').slice(0, 1));
      b.onclick = async () => { side.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); const d = await call('/api/me/guild?gid=' + g.id); panel.replaceChildren(h('h2', {}, g.name), ...guildView(d)); };
      side.append(b);
    }
    return h('div', { class: 'layout' }, me.guilds.length ? side : '', panel);
  },
  async staff() {
    const v = await call('/api/me/staff'), n = v.next, span = v.level_to ? v.level_to - v.level_from : 1, pc = v.level_to ? Math.min(100, (v.xp - v.level_from) / span * 100) : 100, bar = h('i'); bar.style.width = pc + '%';
    return h('div', {}, h('div', { class: 'grid' }, stat('الرتبة', v.rank), stat('ليفل إداري', v.level), stat('XP', fmt(v.xp)), stat('أيام فعلية في الرتبة', v.days)), h('div', { class: 'bar' }, bar),
      v.frozen ? h('p', { class: 'err' }, '❄️ العدّاد مجمّد بسبب عقوبة') : '',
      n ? h('div', { class: 'card' }, h('b', {}, 'الرتبة الجاية: ' + n.rank), h('div', { class: 'row' }, h('span', {}, 'XP الناقص'), h('b', {}, fmt(n.xp_missing) + ' (من ' + fmt(n.xp_needed) + ')')),
        h('div', { class: 'row' }, h('span', {}, 'أيام فعلية ناقصة'), h('b', {}, n.days_missing + ' (من ' + n.days_needed + ')')), h('p', { class: 'mut' }, 'الترقية بتحتاج XP وأيام فعلية مع بعض، الـXP لوحده مبيرقّيش.')) : h('p', {}, '🏆 أعلى رتبة في الجدول'));
  },
};
function guildView(d) {
  const s = d.server || {}, out = [h('div', { class: 'grid' }, stat('👥 الأعضاء', fmt(s.members)), stat('💬 كتابة', fmt(s.text_channels)), stat('🔊 صوت', fmt(s.voice_channels)), stat('🎭 رولات', fmt(s.roles)))];
  const al = Object.entries(d.aliases || {}); out.push(h('h2', {}, '⚙️ أسماء الأوامر'), h('div', { class: 'card' }, al.length ? al.map(([k, v]) => h('div', { class: 'row' }, h('span', {}, k), h('span', { class: 'mut' }, v))) : h('span', { class: 'mut' }, 'مفيش أسماء بدلية')));
  if ((d.discounts || []).length) out.push(h('h2', {}, '🏷️ الخصومات'), h('div', { class: 'card' }, d.discounts.map(x => h('div', { class: 'row' }, h('span', {}, `${x.who}: ${x.pct}% على ${x.cat}`), h('span', { class: 'mut' }, x.left || 'مفتوح')))));
  return out;
}
async function open(t) {
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const v = $('view'); v.replaceChildren(h('p', { class: 'mut' }, '...'));
  try { const r = await tabs[t](); v.replaceChildren(...[r].flat()); } catch (e) { if (e.message !== 'login') v.replaceChildren(h('p', { class: 'err' }, AR[e.code] || 'مش متاح')); }
}
async function boot() {
  $('bLogin').onclick = startLogin; await finishLogin();
  try { me = await call('/api/me'); if (!api.csrf) api.csrf = (await call('/api/me/csrf')).csrf; } catch (e) { return show('login'); }
  $('nm').textContent = me.name || ''; if (me.title) { $('ttl').textContent = me.title; $('ttl').hidden = false; } $('tStaff').hidden = !me.staff; if ([...document.querySelectorAll('#tabs button')].filter(b => !b.hidden).length < 2) $('tabs').hidden = true;
  if (/^https:\/\/cdn\.discordapp\.com\//.test(me.avatar || '')) $('av').src = me.avatar;
  $('tabs').onclick = e => { if (e.target.dataset.go) return location.href = e.target.dataset.go; e.target.dataset.t && open(e.target.dataset.t); };
  $('bOut').onclick = async () => { try { await call('/api/user/logout', {}); } catch (e) {} location.reload(); };
  show('app'); open('home');
}
boot();
