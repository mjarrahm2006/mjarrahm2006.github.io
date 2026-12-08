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
    const s = await call('/api/me/shop'), msg = h('p', { class: 'mut' }), box = h('div'), eq = s.eq || {};
    const sel = { bg: eq.bg || '', frame: eq.frame || '', name: eq.name || '', badge: eq.badge || '' };
    const item = id => s.items.find(x => x.id === id);
    const pvName = h('b', {}, (me && me.name) ? me.name : 'اسمك');
    const pvBadge = h('span', { class: 'badge' }, '');
    const pv = h('div', { class: 'card pv' }, pvName, pvBadge);
    const apply = () => {
      pv.className = 'card pv' + (sel.bg ? ' bg-' + sel.bg : '') + (sel.frame ? ' fr-' + sel.frame : '');
      const it = item(sel.name), hx = it && it.hex ? it.hex : '';
      pvName.style.color = HEX.test(hx) ? hx : '';
      const bi = item(sel.badge);
      pvBadge.textContent = bi ? bi.name : '';
      pvBadge.hidden = !bi;
    };
    const act = async (path, id, ok) => { try { await call(path, { item: id }); msg.textContent = ok; box.replaceWith(await tabs.shop()); } catch (e) { msg.textContent = AR[e.code] || 'حصل خطأ'; } };
    const prev = (slot, i) => { sel[slot] = i.id; apply(); msg.textContent = '👀 معاينة: ' + i.name; };
    const sec = (slot, title) => [h('h2', {}, title), h('div', { class: 'items' }, s.items.filter(i => i.slot === slot).map(i => {
      const own = s.owned.includes(i.id), on = own && sel[slot] === i.id;
      const sw = h('div', { class: 'sw ' + (slot === 'bg' ? 'bg-' + i.id : slot === 'frame' ? 'fr-' + i.id : slot === 'badge' ? 'bdsw' : '') }, slot === 'name' ? 'اسمك' : slot === 'badge' ? i.name : '');
      if (slot === 'name' && HEX.test(i.hex || '')) sw.style.color = i.hex;
      return h('div', { class: 'card it', onclick: () => prev(slot, i) }, sw, h('b', {}, i.name), h('span', { class: 'mut' }, own ? 'مملوك' : fmt(i.price) + ' 🪙'),
        h('button', { class: 'btn' + (on ? ' on' : ''), onclick: () => act(own ? '/api/me/shop/equip' : '/api/me/shop/buy', i.id, own ? 'اتفعّل ✅' : 'تم الشراء ✅') }, on ? 'مفعل' : own ? 'تفعيل' : 'شراء'));
    }))];
    apply();
    box.append(h('h2', {}, '👀 المعاينة'), pv, h('p', {}, '💵 رصيدك: ', h('b', {}, fmt(s.balance)), s.discount ? h('span', { class: 'badge' }, ' خصم ' + s.discount + '%') : ''), msg,
      ...sec('bg', '🖼️ خلفيات'), ...sec('name', '🎨 لون الاسم'), ...sec('frame', '🔲 إطارات'), ...sec('badge', '🏅 شارات'));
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
(function(){if(document.getElementById('sahran-fx'))return;const st=document.createElement('style');st.id='sahran-fx';st.textContent=".bg-bg_sky{background:radial-gradient(circle at 20% 20%,#fff 0 6%,transparent 7%),radial-gradient(circle at 75% 30%,rgba(255,255,255,.9) 0 8%,transparent 9%),radial-gradient(circle at 55% 75%,rgba(255,255,255,.75) 0 10%,transparent 11%),linear-gradient(160deg,#5aa9e6,#a8d5ff 60%,#e8f4ff)!important}\n.bg-bg_sunset{background:radial-gradient(circle at 50% 78%,#ffd479 0 18%,rgba(255,160,60,.65) 19%,transparent 40%),repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 6px,transparent 6px 14px),linear-gradient(180deg,#2b1055,#ff6b6b 65%,#ffb26b)!important}\n.bg-bg_night{background:radial-gradient(1.5px 1.5px at 20% 25%,#fff,transparent),radial-gradient(1.5px 1.5px at 65% 40%,#dbe9ff,transparent),radial-gradient(1px 1px at 40% 70%,#fff,transparent),radial-gradient(2px 2px at 80% 80%,#fff,transparent),radial-gradient(circle at 75% 20%,rgba(255,255,255,.35) 0 10%,transparent 11%),linear-gradient(180deg,#050b1a,#0f2238)!important}\n.bg-bg_pink{background:repeating-linear-gradient(135deg,rgba(255,255,255,.22) 0 8px,transparent 8px 20px),linear-gradient(135deg,#ff9a9e,#ffd0e0 60%,#ffb3c9)!important}\n.bg-bg_forest{background:repeating-linear-gradient(90deg,rgba(0,0,0,.35) 0 6px,transparent 6px 26px),radial-gradient(circle at 50% 100%,rgba(120,255,170,.35),transparent 60%),linear-gradient(180deg,#0b3d24,#1f7a4a)!important}\n.bg-bg_sunrise{background:conic-gradient(from 200deg at 50% 110%,rgba(255,255,255,.55),transparent 25%,rgba(255,235,150,.5) 40%,transparent 55%,rgba(255,255,255,.35) 70%,transparent 85%),linear-gradient(180deg,#ffd36b,#ff8a5b 60%,#ff5f6d)!important}\n.bg-bg_desert{background:repeating-radial-gradient(circle at 50% 130%,rgba(255,255,255,.25) 0 10px,transparent 10px 34px),linear-gradient(180deg,#f6d365,#c98a3c)!important}\n.bg-bg_ocean{background:repeating-radial-gradient(circle at 50% 130%,rgba(255,255,255,.3) 0 6px,transparent 6px 24px),repeating-radial-gradient(circle at 20% 150%,rgba(255,255,255,.18) 0 8px,transparent 8px 32px),linear-gradient(180deg,#023e6b,#0a6ea8 45%,#12b3c9)!important}\n.bg-bg_candy{background:repeating-linear-gradient(45deg,#ff8fb1 0 14px,#fff 14px 28px,#8fd3ff 28px 42px,#fff 42px 56px)!important}\n.bg-bg_ice{background:linear-gradient(115deg,rgba(255,255,255,.9) 0 12%,transparent 26%),linear-gradient(70deg,rgba(255,255,255,.5),transparent 45%),repeating-linear-gradient(60deg,rgba(255,255,255,.25) 0 2px,transparent 2px 18px),linear-gradient(135deg,#a8d8ff,#eaf9ff 45%,#bfe3ff)!important}\n.bg-bg_iron{background:repeating-linear-gradient(90deg,rgba(255,255,255,.14) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 2px,transparent 2px 30px),radial-gradient(circle at 12% 12%,#dfe6ee 0 3px,transparent 4px),radial-gradient(circle at 88% 12%,#dfe6ee 0 3px,transparent 4px),linear-gradient(160deg,#6b7280,#3b4450)!important}\n.bg-bg_emerald{background:conic-gradient(from 45deg at 50% 50%,rgba(255,255,255,.25),transparent 25%,rgba(0,0,0,.25) 40%,transparent 60%,rgba(255,255,255,.2) 80%,transparent),linear-gradient(160deg,#064e3b,#10b981)!important}\n.bg-bg_midnight{background:radial-gradient(1px 1px at 30% 30%,rgba(255,255,255,.8),transparent),radial-gradient(1px 1px at 70% 60%,rgba(255,255,255,.6),transparent),radial-gradient(circle at 50% 120%,rgba(80,120,255,.25),transparent 60%),linear-gradient(180deg,#02040a,#0b1020)!important}\n.bg-bg_fire{background:radial-gradient(circle at 50% 125%,#ffe066 0 12%,#ff8c00 34%,#c81d11 66%,#2a0500 100%),repeating-linear-gradient(0deg,rgba(255,180,0,.18) 0 4px,transparent 4px 12px)!important}\n.bg-bg_violet{background:radial-gradient(circle at 20% 20%,rgba(255,255,255,.4) 0 2px,transparent 3px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.3) 0 2px,transparent 3px),radial-gradient(circle at 40% 80%,rgba(255,255,255,.25) 0 2px,transparent 3px),linear-gradient(135deg,#5b21b6,#a855f7)!important}\n.bg-bg_matrix{background:repeating-linear-gradient(90deg,rgba(0,255,70,.35) 0 1px,transparent 1px 14px),repeating-linear-gradient(0deg,rgba(0,255,70,.35) 0 1px,transparent 1px 14px),radial-gradient(circle at 50% 0%,rgba(0,255,70,.35),transparent 60%),#02120a!important}\n.bg-bg_blood{background:radial-gradient(ellipse at 30% 0%,#ff3b3b 0 8%,transparent 30%),radial-gradient(ellipse at 70% 10%,#c1121f 0 10%,transparent 34%),repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 6px,transparent 6px 18px),linear-gradient(180deg,#3a0000,#7f1010)!important}\n.bg-bg_neon{background:repeating-linear-gradient(90deg,rgba(0,255,240,.6) 0 2px,transparent 2px 22px),repeating-linear-gradient(0deg,rgba(255,0,220,.4) 0 2px,transparent 2px 26px),radial-gradient(circle at 50% 50%,rgba(0,255,240,.25),transparent 70%),#05060f!important}\n.bg-bg_gold{background:linear-gradient(115deg,rgba(255,255,255,.85) 0 8%,transparent 22%),linear-gradient(65deg,rgba(255,240,180,.6),transparent 45%),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 2px,transparent 2px 12px),linear-gradient(135deg,#7a5a10,#ffd700 50%,#8a6a15)!important}\n.bg-bg_galaxy{background:radial-gradient(2px 2px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#cfe8ff,transparent),radial-gradient(1.5px 1.5px at 40% 80%,#fff,transparent),radial-gradient(2px 2px at 85% 20%,#ffd6ff,transparent),radial-gradient(1px 1px at 55% 45%,#fff,transparent),radial-gradient(ellipse at 40% 40%,rgba(140,80,255,.55),transparent 60%),linear-gradient(160deg,#12002e,#3a0ca3 55%,#05000f)!important}\n.pv{position:relative;min-height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-radius:16px;overflow:hidden;padding:22px 16px;margin:6px 0 14px;background:#111 center/cover no-repeat;color:#fff}\n.pv b{font-size:22px;text-shadow:0 2px 8px rgba(0,0,0,.6)}\n.pv .badge{background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.28);border-radius:999px;padding:2px 10px;font-size:12px;color:#fff}\n";document.head.append(st);})();
