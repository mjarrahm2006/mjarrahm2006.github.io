'use strict';
/* صفحة السيرفر: الصفحة كلها بتبقى صفحة السيرفر، بتابات فوق وأقسام بتتقفل وتتفتح. قراءة بس. */
window.Srv = (() => {
  const h = (t, p, ...k) => { const e = document.createElement(t); for (const [a, v] of Object.entries(p || {})) a === 'class' ? e.className = v : a.startsWith('on') ? e[a] = v : (v !== null && v !== undefined && v !== false && e.setAttribute(a, v)); k.flat().forEach(x => e.append(x instanceof Node ? x : String(x ?? ''))); return e; };
  const fmt = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const ICON = /^(a_)?[a-f0-9]{16,40}$/, GID = /^\d{5,25}$/, HEX = /^#[0-9a-fA-F]{6}$/;

  const CMDS = [{"t": "💘 البلايند ديت", "items": [["/start bdshow", "يفتح التسجيل ويبدأ الشو (ولاد وبنات بعدد متساوي)"], ["/leave", "تخرج من التسجيل قبل ما الشو يبدأ"]]}, {"t": "🏦 البنك والفلوس", "items": [[".بنك", "القايمة الرئيسية: البورصة والسوق والوظايف ومحفظتك"], [".رصيد", "كاشك ولفلك ووظيفتك وإجمالي ثروتك (.رصيد @حد لحد تاني)"], [".راتب", "تاخد راتبك اليومي حسب وظيفتك"], [".تحويل @حد 100", "تحويل فلوس للاعب (رسوم 5% لخزنة السيرفر)"], [".قمار 100", "قمار بالمبلغ اللي تحطه"], [".نهب @حد", "محاولة نهب لاعب (فيها ريسك)"], [".توب", "أغنى اللاعبين"], [".مستوى / .مستويات", "مستواك وقايمة أعلى المستويات"], [".اشعارات", "تشغيل/إيقاف الملخص اليومي على الخاص"]]}, {"t": "📈 البورصة والسوق", "items": [[".شراء رمز / .بيع رمز", "شراء وبيع الأسهم والمعادن من جوه قايمة .بنك"], [".محفظة", "أسهمك ومعادنك وبيتكوينك بقيمتها الحالية"], [".صرف دولار 50 / .صرف جنيه 1000", "صرف بين الدولار والجنيه"], [".تلميح", "تلميح السوق (محتاج مهارة عين الصقر أو سمسار كبير)"]]}, {"t": "🧠 المهارات", "items": [[".مهارات", "مهاراتك اللي اتفتحت بالمستوى"], [".تفعيل اسم", "تغيير المهارة الشغالة"]]}, {"t": "🛠️ أوامر صاحب السيرفر", "items": [[".سعر رمز قيمة", "يغير سعر أي سهم أو معدن"], [".لفل @حد 50 / .فلوس @حد 1000", "يضبط مستوى أو يدي فلوس"], [".خزنة", "رصيد خزنة السيرفر، و.خزنة @حد مبلغ يدفع منها"], [".خصم قسم 20 [مدة]", "خصم على قسم أو على كلو، ولشخص معين بمنشن، وبمدة لو عايز"], [".تصفير @حد [قسم] / .ترجيع @حد", "مسح بدون فلوس وترجيع آخر مسح"], [".شات [@حد] / .ابعت @حد رسالة / .ديت", "متابعة خاص البوت وإرسال رسايل ومين بيلعب دلوقتي"], [".لغة ar / .لغة en", "يضبط لغة البوت للسيرفر"]]}, {"t": "🗑️ الرسايل الممسوحة", "items": [[".s أو ،s", "آخر رسالة اتمسحت في الروم (،s 5 للأقدم) - بيشوفها بس اللي البوت شافها وهي موجودة"]]}];

  const TABS = [['dash', 'الداشبورد'], ['cmd', 'الأوامر'], ['mod', 'الإشراف والنسخ'], ['log', 'اللوج'], ['gw', 'قيفاوي'], ['acc', 'الحساب'], ['conf', 'الاعترافات']];
  TABS.push(['eco', 'الاقتصاد والتضخم']);
  const OWNER_TABS = ['conf', 'eco'];
  const tabsNow = () => TABS.filter(([k]) => OWNER_TABS.indexOf(k) < 0 || (cur && cur.owner));

  let cur = null, page = null, seq = 0, tab = 'dash', D = {}, heroEl = null, tabsEl = null, bodyEl = null;

  /* ===== أدوات صغيرة ===== */
  const iconEl = (g, cls) => {
    const i = h('div', { class: cls });
    if (ICON.test(g.icon || '') && GID.test(g.id)) i.append(h('img', { alt: '', src: `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128` }));
    else i.textContent = (g.name || '?').trim().slice(0, 1);
    return i;
  };
  const card = (...k) => h('div', { class: 'card' }, ...k);
  const rowsCard = list => h('div', { class: 'card rows' }, list.map(([a, b]) => h('div', { class: 'row2' }, h('span', { class: 'mut' }, a), h('b', {}, b))));
  const stat = (a, b) => card(h('b', {}, fmt(b)), h('span', { class: 'mut' }, a));
  const sw = on => { const b = h('button', { class: 'sw' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false' }); b.onclick = () => { const v = !b.classList.contains('on'); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v ? 'true' : 'false'); }; return b; };
  const fld = (v, w) => { const i = h('input', { type: 'text', class: 'fld', value: v == null ? '' : v }); if (w) i.style.maxWidth = w; return i; };
  const nfld = v => h('input', { type: 'number', class: 'fld num', value: v });
  const setRow = (label, ctl, hint) => h('div', { class: 'setrow' }, h('div', { class: 'setlb' }, h('span', {}, label), hint ? h('i', {}, hint) : null), ctl);
  const saveBar = () => h('div', { class: 'savebar' }, h('span', { class: 'mut' }, 'الحفظ من الموقع مش مفعّل لسه - التعديل بيتم بأوامر البوت جوه السيرفر.'), h('button', { class: 'btn', type: 'button', onclick: () => toast('الحفظ مش مفعّل في البريفيو') }, 'حفظ'));
  const note = t => h('div', { class: 'note' }, t);
  const empty = t => h('p', { class: 'mut', style: 'padding:6px 0' }, t);

  /* قسم بيتقفل ويتفتح بسهم */
  const sec = (title, ...k) => h('details', { class: 'accs', open: '' },
    h('summary', {}, h('span', { class: 'acct' }, title), h('i', { class: 'chev' }, '▾')),
    h('div', { class: 'accbody' }, ...k));

  const table = (head, list, mk) => card(h('table', {},
    h('tr', {}, head.map(x => h('th', {}, x))),
    (list || []).map(mk)));

  /* ===== بناء الصفحة ===== */
  function build() {
    if (page) return;
    if (!document.getElementById('srvcss')) {
      const st = h('style', { id: 'srvcss' });
      st.textContent = '.confcard{background:#1d2029;border:1px solid #333847;border-radius:14px;padding:13px 15px;margin-bottom:10px;text-align:right}'
        + '.confhead{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin-bottom:9px}'
        + '.confnum{background:#5865F2;color:#fff;font-weight:800;border-radius:8px;padding:2px 10px;font-size:13px}'
        + '.confwho{background:rgba(217,168,119,.13);border:1px solid #d9a877;border-radius:999px;padding:3px 12px;font-size:13px}'
        + '.confto{background:rgba(34,197,94,.12);border:1px solid #22c55e;border-radius:999px;padding:3px 12px;font-size:13px}'
        + '.conflbl{color:#9aa1b4;font-size:11.5px;margin-inline-end:3px}'
        + '.vl{color:#9aa1b4;font-size:12.5px;font-variant-numeric:tabular-nums;white-space:nowrap}'
        + '.confbody{font-size:15.5px;line-height:1.9;color:#eef0f6;word-break:break-word}'
        + '.confhead-line{color:#8b8cf7;font-weight:700;font-size:13.5px;margin:2px 0 12px}'
        + '.accs{scroll-margin-top:96px}@media(max-width:900px){.accs{scroll-margin-top:170px}}'
        + '.bars{display:flex;align-items:flex-end;gap:6px;height:120px;padding:8px 2px 0}'
        + '.bars .bar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:4px}'
        + '.bars .bar i{display:block;width:100%;max-width:26px;background:linear-gradient(180deg,#8b8cf7,#5b5ce0);border-radius:6px 6px 3px 3px}'
        + '.bars .bar span{font-size:10px;color:#8b90a3;white-space:nowrap}';
      document.head.append(st);
    }
    page = h('div', { id: 'srvpage', class: 'srvpage' });
    heroEl = h('div', { class: 'srvheromount' });
    tabsEl = h('div', { class: 'srvtabsbar' });
    bodyEl = h('div', { class: 'srvtabbody' });
    page.append(heroEl, tabsEl, bodyEl);
    document.body.append(page);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('srvmode')) close(); });
  }

  function hero(g, ov) {
    const st = g.owner ? 'سوبر أونر' : g.manage ? 'أدمن - البوت موجود' : g.admin ? 'أدمن - البوت مش موجود' : 'عضو - عرض فقط';
    const pills = [fmt(g.members) + ' عضو', st];
    if (ov) { pills.push('خزنة ' + fmt(ov.treasury)); pills.push('لغة ' + ov.lang); }
    return h('section', { class: 'srvhero' },
      iconEl(g, 'srvheroic'),
      h('div', { class: 'srvherotx' }, h('h1', {}, g.name), h('div', { class: 'srvpills' }, pills.map(p => h('span', {}, p)))),
      h('button', { class: 'srvback', type: 'button', onclick: close }, 'رجوع'));
  }

  function paintTabs() {
    tabsEl.replaceChildren(...tabsNow().map(([k, t]) => {
      const b = h('button', { class: 'pill' + (tab === k ? ' on' : ''), type: 'button' }, t);
      b.onclick = () => { if (tab === k) return; tab = k; paintTabs(); render(); };
      return b;
    }));
  }

  /* ===== محتوى التابات ===== */
  function tabDash() {
    const ov = D.ov, mem = D.mem, roles = D.roles, set = D.set;
    const out = [];
    if (ov) out.push(sec('نظرة عامة',
      h('div', { class: 'grid4' }, stat('الأعضاء', ov.members), stat('قنوات الكتابة', ov.text_channels), stat('قنوات الصوت', ov.voice_channels), stat('الرولات', ov.roles)),
      rowsCard([['رسايل النهاردة', fmt(ov.msgs_today)], ['أعضاء نشيطين (آخر 7 أيام)', fmt(ov.active_7d)], ['خزنة السيرفر', fmt(ov.treasury)], ['لغة البوت', ov.lang]])));
    if (mem) out.push(sec('الأعضاء', table(['#', 'العضو', 'الليفل', 'الرسايل'], mem.members,
      (m, i) => h('tr', {}, h('td', {}, i + 1), h('td', {}, m.name), h('td', {}, fmt(m.level)), h('td', {}, fmt(m.msgs))))));
    if (roles) out.push(sec('الرولات', table(['الرول', 'الأعضاء', 'النوع'], roles.roles, r => {
      const dot = h('span', { class: 'rdot' }); if (HEX.test(r.color || '')) dot.style.background = r.color;
      return h('tr', {}, h('td', {}, dot, r.name), h('td', {}, fmt(r.members)), h('td', { class: 'mut' }, r.bot ? 'رول بتاع البوت' : r.staff ? 'إدارة' : 'عادي'));
    })));
    if (set) out.push(sec('الاقتصاد والمتجر', h('div', { class: 'card' },
      (set.economy && set.economy.toggles || []).map(x => setRow(x.name, sw(x.on), x.hint)),
      (set.economy && set.economy.nums || []).map(x => setRow(x.name, nfld(x.value), x.hint))), saveBar()));
    if (set) out.push(sec('المستويات والخبرة', h('div', { class: 'card' },
      (set.levels && set.levels.toggles || []).map(x => setRow(x.name, sw(x.on), x.hint)),
      (set.levels && set.levels.nums || []).map(x => setRow(x.name, nfld(x.value), x.hint))), saveBar()));
    if (set || ov) out.push(sec('اللغة', h('div', { class: 'card' }, setRow('لغة البوت في السيرفر',
      h('div', { class: 'seg' },
        (t => { const b = h('button', { class: 'pill' + (t ? ' on' : ''), type: 'button' }, 'عربي'); b.onclick = () => toast('الحفظ مش مفعّل في البريفيو'); return b; })(((ov && ov.lang) || 'عربي') === 'عربي'),
        (t => { const b = h('button', { class: 'pill' + (t ? ' on' : ''), type: 'button' }, 'English'); b.onclick = () => toast('الحفظ مش مفعّل في البريفيو'); return b; })(((ov && ov.lang) || 'عربي') !== 'عربي'))))));
    if (set && (set.discounts || []).length) out.push(sec('الخصومات الشغالة',
      table(['اللي عليه الخصم', 'النسبة', 'القسم', 'باقي'], set.discounts,
        d => h('tr', {}, h('td', {}, d.who), h('td', {}, d.pct + '%'), h('td', { class: 'mut' }, d.cat), h('td', { class: 'mut' }, d.left))),
      note('الخصم بيتعمل بأمر .خصم جوه السيرفر.')));
    if (D.more && D.more.date) out.push(sec('ديت شغال دلوقتي', (() => {
      const d = D.more.date;
      return [h('div', { class: 'grid4' }, stat('مسجلين', d.reg || 0), stat('ولاد', d.boys || 0), stat('بنات', d.girls || 0), stat('الجولة', d.round || 0)),
        rowsCard([['الحالة', d.live ? 'شغال' : 'مقفول'], ['بدأ', d.started || '-'], ['الروم', d.channel || '-']]),
        d.live ? note('الشو بيديره البوت. تقدر توقفه بأمر /stop bdshow.') : empty('مفيش ديت شغال دلوقتي.')];
    })()));
    if (D.more && D.more.rr) out.push(sec('رسايل الرياكت رولز',
      table(['الروم', 'الرسالة', 'الرول', 'عدد'], D.more.rr,
        r => h('tr', {}, h('td', {}, '#' + r.ch), h('td', { class: 'mut' }, r.msg), h('td', {}, r.roles), h('td', {}, fmt(r.count)))),
      note('الرسايل دي بتدي رول لما العضو يعمل رياكشن.')));
    if (D.more && D.more.lead) out.push(sec('المتصدرين جوه السيرفر',
      table(['#', 'العضو', 'XP', 'الرسايل'], D.more.lead,
        (m, i) => h('tr', {}, h('td', {}, i + 1), h('td', {}, m.name), h('td', {}, fmt(m.xp)), h('td', {}, fmt(m.msgs))))));
    if (D.more && D.more.growth) out.push(sec('نمو السيرفر',
      h('div', { class: 'card' }, h('div', { class: 'bars' }, (() => {
        const cs = D.more.growth.map(x => x.c), mx = Math.max.apply(null, cs), mn = Math.min.apply(null, cs), rg = (mx - mn) || 1;
        return D.more.growth.map(p => h('div', { class: 'bar', title: p.d + ': ' + p.c },
          h('i', { style: 'height:' + Math.round(18 + (p.c - mn) / rg * 82) + '%' }), h('span', {}, p.d)));
      })())),
      rowsCard([['أعضاء جدد (30 يوم)', fmt(D.more.new30 || 0)], ['خرجوا (30 يوم)', fmt(D.more.left30 || 0)]])));
    out.push(sec('روابط',
      h('div', { class: 'srvlink' }, h('a', { href: '/shop' }, '🛒 المتجر'), h('a', { href: '/top' }, '🏆 التوب'), h('a', { href: '/commands' }, '📜 الأوامر')),
      note('البوت شغال 24 ساعة. كل الأرقام والفلوس وهمية للعب، مفيش فلوس حقيقية هنا.')));
    return out;
  }

  function tabCmd() {
    const set = D.set || {};
    const ov = set.cmd_overrides || {};
    return [sec('الأوامر (' + CMDS.reduce((a, c) => a + c.items.length, 0) + ')',
      h('p', { class: 'mut', style: 'margin:-4px 0 10px' }, 'كل أمر تقدر تغيّر اسمه البديل، مدة الكولداون، وتقفله لو مش عايزه.'),
      ...CMDS.map(c => h('div', { class: 'cmdgrp' }, h('h3', {}, c.t),
        c.items.map(([n, desc]) => {
          const o = ov[n] || {};
          return h('div', { class: 'cmdrow' },
            h('div', { class: 'cmdtx' }, h('code', {}, n), h('span', { class: 'mut' }, desc)),
            h('div', { class: 'cmdct' }, fld(o.alias, '150px'), nfld(o.cd == null ? 3 : o.cd), sw(o.on !== false)));
        }))),
      saveBar())];
  }

  function tabMod() {
    const m = D.mod || {}, set = D.set || {};
    const out = [];
    out.push(sec('البان', m.bans && m.bans.length
      ? table(['العضو', 'بواسطة', 'السبب', 'الوقت'], m.bans, b => h('tr', {}, h('td', {}, b.name), h('td', {}, b.by), h('td', { class: 'mut' }, b.reason), h('td', { class: 'mut' }, b.when)))
      : empty('مفيش حد متبند.')));
    out.push(sec('المحذوفات', m.deleted && m.deleted.length
      ? table(['العضو', 'الروم', 'الرسالة', 'الوقت'], m.deleted, d => h('tr', {}, h('td', {}, d.author), h('td', { class: 'mut' }, '#' + d.channel), h('td', { class: 'mut' }, d.text), h('td', { class: 'mut' }, d.when)))
      : empty('مفيش رسايل محذوفة.')));
    out.push(sec('التحذيرات', m.warns && m.warns.length
      ? table(['العضو', 'عدد التحذيرات'], m.warns, w => h('tr', {}, h('td', {}, w.name), h('td', {}, fmt(w.count))))
      : empty('مفيش تحذيرات.')));
    if (set.protection) out.push(sec('نظام الحماية', h('div', { class: 'card' },
      (set.protection.toggles || []).map(x => setRow(x.name, sw(x.on), x.hint)),
      (set.protection.nums || []).map(x => setRow(x.name, nfld(x.value), x.hint))), saveBar()));
    return out;
  }

  function tabLog() {
    const l = D.log || {};
    return [
      sec('سجل التعديلات', l.edits && l.edits.length
        ? table(['اللي عمله', 'التعديل', 'الوقت'], l.edits, e => h('tr', {}, h('td', {}, e.who), h('td', { class: 'mut' }, e.what), h('td', { class: 'mut' }, e.when)))
        : empty('مفيش تعديلات مسجلة.')),
      sec('سجل الاقتصاد', l.economy && l.economy.length
        ? table(['العضو', 'الحركة', 'الوقت'], l.economy, e => h('tr', {}, h('td', {}, e.who), h('td', { class: 'mut' }, e.what), h('td', { class: 'mut' }, e.when)))
        : empty('مفيش حركات مسجلة.'))];
  }

  function tabGw() {
    const g = D.gw || {};
    if (!g.prize) return [sec('قيفاوي', empty('مفيش قيفاوي شغال دلوقتي.'))];
    return [sec('القيفاوي الشغال',
      h('div', { class: 'grid4' }, stat('مشتركين', g.entries), stat('الجوائز قبل كده', (g.winners || []).length)),
      rowsCard([['الجائزة', g.prize], ['بينتهي', g.ends], ['اللي عامله', g.host]]),
      h('h3', {}, 'كسبوا قبل كده'),
      (g.winners || []).length ? table(['العضو', 'الوقت'], g.winners, w => h('tr', {}, h('td', {}, w.name), h('td', { class: 'mut' }, w.when))) : empty('لسه محدش كسب.'))];
  }

  function tabAcc() {
    const a = D.acc || {}, g = cur || {};
    if (!a.name) return [sec('الحساب', empty('مش متاح دلوقتي.'))];
    return [sec('التحكم في الحساب',
      rowsCard([['الاسم', a.name], ['الليفل', fmt(a.level)], ['عضو من', a.joined], ['مربوط بديسكورد', a.linked ? 'أيوه' : 'لأ']]),
      h('h3', {}, 'الرولات'),
      card(h('div', { class: 'chips' }, (a.roles || []).map(r => h('span', { class: 'chip2' }, r)))),
      note('ده حسابك في السيرفر. ربط الحساب وتغيير الاسم من أوامر البوت جوه ديسكورد.'))];
  }

  function tabConf() {
    const list = ((D.more && D.more.conf) || []).slice().reverse();
    const card1 = c => h('div', { class: 'confcard' },
      h('div', { class: 'confhead' },
        h('span', { class: 'confnum' }, '#' + (c.num == null ? '?' : c.num)),
        c.from ? h('span', { class: 'confwho' }, h('span', { class: 'conflbl' }, 'من'), h('b', {}, c.from)) : null,
        c.to ? h('span', { class: 'confto' }, h('span', { class: 'conflbl' }, 'إلى'), h('b', {}, c.to)) : null,
        h('span', { class: 'vl' }, c.ts || '')),
      h('div', { class: 'confbody' }, c.text || ''));
    return [sec('🎭 الاعترافات',
      h('div', { class: 'confhead-line' }, '👑 اعترافات السيرفر ده (' + list.length + ') - بالأسماء، ظاهرة ليك انت بس'),
      list.length ? list.map(card1) : empty('مفيش اعترافات في السيرفر ده'),
      note('التاب ده بيظهر لمالك السيرفر بس. الاعترافات بتتبعت من أمر /confess وبتنشر في روم الاعترافات.'))];
  }

  function tabEco() {
    if (cur && cur.owner ? false : true) return [empty('القسم ده لمالك السيرفر بس')];
    if (D.eco ? false : true) return [sec('الاقتصاد والتضخم (سوبر أونر)', empty('مفيش بيانات اقتصاد للسيرفر ده'))];
    return [sec('الاقتصاد والتضخم (سوبر أونر)',
      h('div', { class: 'grid4' }, stat('إجمالي الكاش', D.eco.total_cash), stat('عدد اللاعبين', D.eco.players), stat('متوسط الثروة', D.eco.avg), stat('خزنة السيرفر', D.eco.treasury)),
      rowsCard([['نسبة التضخم', D.eco.inflation + '%'], ['أغنى لاعب', (D.eco.top && D.eco.top[0] ? D.eco.top[0].name + ' - ' + fmt(D.eco.top[0].cash) : '-')]]),
      h('h3', {}, 'تعديل الاقتصاد'),
      h('div', { class: 'card' },
        setRow('العملية', h('div', { class: 'seg' }, ['إضافة', 'خصم', 'ضبط'].map(t => h('button', { class: 'pill', type: 'button', onclick: () => toast('الحفظ مش مفعّل في البريفيو') }, t)))),
        setRow('العضو', fld('', '220px')),
        setRow('المبلغ', nfld(0))),
      note('القسم ده بيظهر لمالك السيرفر بس.'), saveBar())];
  }

  function render() {
    if (OWNER_TABS.indexOf(tab) >= 0 && !(cur && cur.owner)) tab = 'dash';
    const fn = { dash: tabDash, cmd: tabCmd, mod: tabMod, log: tabLog, gw: tabGw, acc: tabAcc, conf: tabConf, eco: tabEco }[tab] || tabDash;
    bodyEl.replaceChildren(...fn());
    bodyEl.classList.remove('in'); void bodyEl.offsetHeight; bodyEl.classList.add('in');
    window.scrollTo(0, 0);
  }

  async function open(g) {
    build();
    cur = g; const my = ++seq; tab = 'dash'; D = {};
    document.documentElement.classList.add('srvmode');
    window.scrollTo(0, 0);
    page.classList.remove('on');
    heroEl.replaceChildren(hero(g));
    paintTabs();
    bodyEl.replaceChildren(h('p', { class: 'mut', style: 'padding:18px 0' }, 'بنجيب البيانات…'));
    void page.offsetHeight;
    requestAnimationFrame(() => page.classList.add('on'));

    const get = t => Auth.call('/api/me/srv/' + t + '?gid=' + encodeURIComponent(g.id)).catch(() => null);
    const [ov, mem, roles, set, mod, log, gw, acc, eco, more] = await Promise.all(['ov', 'mem', 'roles', 'set', 'mod', 'log', 'gw', 'acc', 'eco', 'more'].map(get));
    if (my !== seq) return;
    D = { ov, mem, roles, set, mod, log, gw, acc, eco, more };
    heroEl.replaceChildren(hero(g, ov));
    render();
  }

  function close() {
    if (page) { page.classList.remove('on'); page.replaceChildren(); }
    document.documentElement.classList.remove('srvmode');
    document.querySelector('.rail')?.classList.remove('picked');
    document.querySelectorAll('.rg.on').forEach(x => x.classList.remove('on'));
    cur = null; seq++; D = {};
    window.scrollTo(0, 0);
  }

  function toast(t) {
    const n = h('div', { style: 'position:fixed;inset-inline:0;bottom:22px;margin:auto;max-width:max-content;background:#262a36;color:#eef0f6;padding:10px 16px;border-radius:10px;z-index:90;font-size:13px' }, t);
    document.body.append(n); setTimeout(() => n.remove(), 2200);
  }
  return { open, close, toast };
})();
