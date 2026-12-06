/* অ্যাডমিন মডিউল (পার্ট ২): স্টাফ, ডিউটি বোর্ড, বেতন, ডিউটি অনুমোদন (সেন্টার ম্যানেজার) */
(function () {
  const {h, tk, today, sb, q, modal, table, kpi, skeleton, btn, toast, esc, okUrl} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0);
  const earn = (s, c, r) => r > 0 ? Math.round(s * Math.min(c, r) / r) : n(s);
  PC.earn = earn;

  /* ---------- শেয়ার্ড: ডিউটি বক্স, প্রিন্ট, স্লিপ, ক্যালেন্ডার ---------- */
  PC.dbox = (pc, sub) => {
    pc = Math.max(0, Math.min(100, Math.round(pc)));
    const col = pc >= 100 ? '#19a974' : pc >= 75 ? '#3b82f6' : pc >= 50 ? '#f4a340' : pc > 0 ? '#e45454' : '#94a3b8', l = h('div', {class: 'liq', style: '--c:' + col});
    setTimeout(() => { l.style.height = pc + '%'; }, 60);
    return h('div', {class: 'bx' + (pc >= 100 ? ' full' : '')}, l, h('div', {class: 'bt'}, h('b', {}, tk(pc) + '%' + (pc >= 100 ? ' ✔' : '')), sub ? h('small', {}, sub) : null));
  };
  PC.printDoc = html => {
    const f = h('iframe', {style: 'position:fixed;width:0;height:0;border:0'}); document.body.append(f);
    const d = f.contentWindow.document; d.open();
    d.write('<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri&display=swap" rel="stylesheet"><style>body{font-family:"Hind Siliguri",sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:6px;text-align:left}.hd{text-align:center;border-bottom:2px solid #0b3a5b;margin-bottom:12px}.sg{display:flex;justify-content:space-between;margin-top:70px}</style>' + html);
    d.close(); setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 2000); }, 500);
  };
  PC.slip = (x, month) => PC.printDoc('<div class="hd"><h2>' + esc(PC.site.siteName) + '</h2><p>বেতন স্লিপ – ' + esc(month) + '</p></div><table>' +
    [['নাম', x.name], ['সেন্টার', x.branch], ['নির্ধারিত বেতন', tk(x.fixed) + ' ৳'], ['কাজের দিন (গণনা)', tk(x.credits) + ' / ' + tk(x.req_days)], ['প্রদেয়', tk(x.payable) + ' ৳'], ['পরিশোধিত', tk(x.paid) + ' ৳'], ['বাকি', tk(Math.max(0, x.payable - x.paid)) + ' ৳']]
      .map(r => '<tr><th>' + r[0] + '</th><td>' + esc(r[1] ?? '') + '</td></tr>').join('') + '</table><div class="sg"><span>কর্মীর স্বাক্ষর</span><span>অ্যাডমিনের স্বাক্ষর</span></div><p>তারিখ: ' + today() + '</p>');

  /* u = {id, name, salary, req_days}; মাসের ক্যালেন্ডারে দিনে ক্লিক করে ক্রেডিট বদলানো যায় */
  PC.dutyCalendar = u => {
    const mo = h('input', {type: 'month', value: today().slice(0, 7), style: 'width:auto'}), res = h('div');
    const m = h('div', {class: 'ov', onclick: e => { if (e.target === m) m.remove(); }}, h('div', {class: 'calbox'}, h('h3', {}, '📅 ' + u.name + ' – ডিউটি ক্যালেন্ডার'), h('div', {class: 'row'}, 'মাস:', mo), res, btn('✕ বন্ধ', () => m.remove())));
    async function run() {
      const [a, b] = PC.mrange(mo.value), logs = ar(await q(sb.from('duty_logs').select('*').eq('user_id', u.id).gte('day', a).lte('day', b))), by = {};
      logs.forEach(l => { by[l.day] = l; });
      const total = logs.filter(l => l.status === 'approved').reduce((s, l) => s + n(l.credit), 0), first = new Date(+mo.value.slice(0, 4), +mo.value.slice(5) - 1, 1).getDay(), days = +b.slice(8);
      const cal = h('div', {class: 'cal'}, Array.from({length: first}, () => h('div', {class: 'e'})));
      for (let i = 1; i <= days; i++) {
        const ds = mo.value + '-' + String(i).padStart(2, '0'), l = by[ds], c = l && l.credit != null && l.status === 'approved' ? n(l.credit) : null;
        cal.append(h('div', {class: c == null ? '' : c >= 1 ? 'c1' : c >= .75 ? 'c75' : c >= .5 ? 'c5' : c > 0 ? 'c25' : 'c0', title: l ? PC.ft(l.start_at) + ' – ' + PC.ft(l.end_at) : 'ডিউটি নেই',
          onclick: () => PC.creditModal(u.name, ds, async cr => { if (await q(sb.rpc('duty_set', {p_user: u.id, p_day: ds, p_credit: cr})) !== undefined) { toast('✅ ' + tk(cr) + ' দিন গণনা হলো'); run(); } })}, i));
      }
      res.replaceChildren(kpi([['📆', 'গণনা (দিন)', tk(total), 'g'], ['💼', 'মাসিক বেতন', tk(u.salary) + ' ৳'], ['💵', 'এ পর্যন্ত আয়', tk(earn(u.salary, total, u.req_days)) + ' ৳', 'p']]), cal,
        h('p', {class: 'sub'}, '🟩 পূর্ণ  🟦 ৭৫%+  🟧 ৫০%+  🟨 কম  🟥 ০  ⬜ ডিউটি নেই — যেকোনো দিনে ক্লিক করে দিন বদলান (শুধু অ্যাডমিন)'));
    }
    mo.onchange = run; document.body.append(m); run();
  };

  /* ---------- স্টাফ তালিকা + মাসিক ডিউটি বক্স ---------- */
  mod.staff = async (box, me) => {
    const adm = me.role === 'admin', brs = await PC.branches(false);
    const m = h('input', {type: 'month', value: today().slice(0, 7), style: 'width:auto'}), srch = h('input', {placeholder: '🔍 নাম / পদবি খুঁজুন', style: 'max-width:260px'}), sum = h('div'), grid = h('div', {class: 'grid'});
    let rows = []; const pc = x => x.req_days > 0 ? x.credits / x.req_days * 100 : 0;
    async function load() {
      grid.replaceChildren(skeleton());
      const [p, d, o] = await Promise.all([q(sb.from('profiles').select('*,branches(name)').in('role', ['therapist', 'staff']).eq('status', 'active').order('name')),
        q(sb.from('duty_month').select('*').eq('m', m.value)), q(sb.from('duty_logs').select('user_id').eq('status', 'open'))]);
      const dm = {}; ar(d).forEach(x => { dm[x.user_id] = x; }); const on = new Set(ar(o).map(x => x.user_id));
      rows = ar(p).map(x => ({...x, credits: n(dm[x.id]?.credits), on: on.has(x.id)})); draw();
    }
    const edit = x => modal('এডিট: ' + x.name, [{k: 'name', l: 'নাম', v: x.name}, {k: 'phone', l: 'মোবাইল', v: x.phone}, {k: 'des', l: 'পদবি', v: x.designation}, {k: 'qual', l: 'যোগ্যতা', v: x.qualification},
      {k: 'branch', l: 'সেন্টার', o: [['', '—']].concat(brs.map(b => [b.id, b.name])), v: x.branch_id || ''}, {k: 'role', l: 'ধরন', o: [['therapist', 'থেরাপিস্ট'], ['staff', 'স্টাফ'], ['branch', 'সেন্টার ম্যানেজার']], v: x.role},
      {k: 'status', l: 'অবস্থা', o: [['active', 'চালু'], ['blocked', 'বন্ধ']], v: x.status}, {k: 'salary', l: 'মাসিক বেতন (৳)', t: 'number', v: x.salary}, {k: 'req', l: 'মাসে কাজের দিন (নির্ধারিত)', t: 'number', v: x.req_days}],
    async (v, c) => { if (await q(sb.from('profiles').update({name: v.name, phone: v.phone, designation: v.des, qualification: v.qual, branch_id: v.branch || null, role: v.role, status: v.status, salary: +v.salary || 0, req_days: +v.req || 0}).eq('id', x.id)) !== undefined) { c(); load(); } });
    const reset = x => modal('নতুন পাসওয়ার্ড: ' + x.name, [{k: 'pw', l: 'নতুন পাসওয়ার্ড (৬+)', t: 'password'}], async (v, c) => { if (await q(sb.rpc('admin_reset_password', {p_id: x.id, p_pass: v.pw})) !== undefined) { c(); toast('✅ পাসওয়ার্ড বদলেছে'); } });
    const photo = async x => { const f = await PC.pickImage(); if (!f) return; toast('⏳ আপলোড হচ্ছে...'); const u = await PC.upload(f, 'team'); if (u && await q(sb.from('profiles').update({photo: u}).eq('id', x.id)) !== undefined) { toast('✅ ছবি সংরক্ষিত'); load(); } };
    const card = x => h('div', {class: 'card scard'}, h('div', {class: 'row', style: 'flex-wrap:nowrap'}, h('div', {class: 'pimg'}, okUrl(x.photo) ? h('img', {src: x.photo, alt: ''}) : '👨‍⚕️'),
      h('div', {}, h('b', {}, x.name), h('div', {class: 'sub'}, [PC.RL[x.role], x.designation || x.qualification, x.branches?.name].filter(Boolean).join(' • ')))),
    PC.dbox(pc(x), tk(x.credits) + ' / ' + tk(x.req_days) + ' দিন'), h('div', {class: 'sub'}, h('span', {class: 'dot', style: 'background:' + (x.on ? '#19a974' : '#9ab')}), x.on ? 'এখন ডিউটিতে' : 'ডিউটিতে নেই'),
    adm ? h('div', {class: 'sub'}, 'আয় এখন: ' + tk(earn(x.salary, x.credits, x.req_days)) + ' ৳ / ' + tk(x.salary) + ' ৳') : null,
    h('div', {class: 'row'}, btn('📅', () => PC.dutyCalendar(x), 'sm'), adm ? [btn('✏️ এডিট', () => edit(x), 'sm'), btn('🔑', () => reset(x), 'sm'), btn('📷', () => photo(x), 'sm')] : null));
    function draw() {
      const k = srch.value.toLowerCase(), list = rows.filter(x => (x.name + (x.designation || '') + (x.qualification || '') + (x.branches?.name || '')).toLowerCase().includes(k)).sort((a, b) => pc(b) - pc(a));
      sum.replaceChildren(kpi([['👥', 'মোট স্টাফ', tk(rows.length)], ['🟢', 'এখন ডিউটিতে', tk(rows.filter(x => x.on).length), 'g'], ['🏁', '১০০% সম্পন্ন', tk(rows.filter(x => pc(x) >= 100).length), 'p'], ['⚠️', '৫০%-এর নিচে', tk(rows.filter(x => pc(x) < 50).length), 'o']]));
      list.length ? grid.replaceChildren(...list.map(card)) : grid.replaceChildren(table([], [], 'কোনো স্টাফ নেই'));
    }
    m.onchange = load; srch.oninput = draw;
    box.replaceChildren(h('div', {class: 'row'}, 'মাস:', m, srch), sum, grid); load();
  };

  /* ---------- লাইভ ডিউটি বোর্ড (৫ সেকেন্ডে আপডেট) ---------- */
  mod.duty = async box => {
    const grid = h('div', {class: 'grid'}); let first = true, sig = '', lastAt = 0; const seen = {};
    box.replaceChildren(h('p', {class: 'sub'}, 'কেউ "ডিউটি শুরু" চাপলেই এখানে দেখা যাবে। শেষ হলে অনুমোদন দিয়ে দিন গণনা করুন।'), grid, grid.append(skeleton()) || '');
    const hours = t => t && t.start_at ? ((t.end_at ? +new Date(t.end_at) : Date.now()) - +new Date(t.start_at)) / 36e5 : 0;
    function draw(ps, L) {
      grid.replaceChildren(...(ps.length ? ps : []).map(p => {
        const t = L[p.id], open = t && t.status === 'open', pct = t && t.credit != null && t.status === 'approved' ? n(t.credit) * 100 : hours(t) / PC.C.dayHours * 100;
        const st = !t ? '⚪ শুরু করেননি' : open ? '🟢 ডিউটিতে (' + PC.ft(t.start_at) + ' থেকে)' : t.status === 'approved' ? '✅ অনুমোদিত: ' + tk(t.credit) + ' দিন' : t.status === 'rejected' ? '❌ বাতিল' : t.end_at ? '⏳ শেষ ' + PC.ft(t.end_at) + ' – অনুমোদন বাকি' : '—';
        return h('div', {class: 'card scard'}, h('div', {class: 'row', style: 'flex-wrap:nowrap'}, h('div', {class: 'pimg'}, okUrl(p.photo) ? h('img', {src: p.photo, alt: ''}) : '👨‍⚕️'), h('div', {}, h('b', {}, p.name), h('div', {class: 'sub'}, p.branches?.name || ''))),
          PC.dbox(pct), h('p', {style: 'font-size:.9rem'}, st),
          h('div', {class: 'row'}, t && !open ? btn(t.status === 'approved' ? 'বদলান' : 'অনুমোদন', () => PC.creditModal(p.name, today(), async c => { if (await q(sb.rpc('approve_duty', {p_id: t.id, p_credit: c})) !== undefined) load(); }), 'sm b2') : null,
            !t ? btn('+ আজকের দিন যোগ', () => PC.creditModal(p.name, today(), async c => { if (await q(sb.rpc('duty_set', {p_user: p.id, p_day: today(), p_credit: c})) !== undefined) load(); }), 'sm') : null,
            btn('📅 ক্যালেন্ডার', () => PC.dutyCalendar(p), 'sm')));
      }));
      if (!ps.length) grid.replaceChildren(table([], [], 'কোনো স্টাফ নেই'));
    }
    async function load() {
      if (!box.contains(grid)) return void clearInterval(tm);
      const [p, l] = await Promise.all([sb.from('profiles').select('id,name,photo,salary,req_days,branches(name)').in('role', ['therapist', 'staff']).eq('status', 'active').order('name'), sb.from('duty_logs').select('*').eq('day', today())]);
      if (p.error || l.error) return;
      const L = {}; l.data.forEach(x => { L[x.user_id] = x; });
      p.data.forEach(x => { const t = L[x.id]; if (!t) return; const k1 = x.id + 's', k2 = x.id + 'e';
        if (!first && t.start_at && !seen[k1]) toast('🔔 ' + x.name + ' ডিউটি শুরু করেছেন'); if (!first && t.end_at && !seen[k2]) toast('⏹ ' + x.name + ' ডিউটি শেষ – অনুমোদন দিন');
        if (t.start_at) seen[k1] = 1; if (t.end_at) seen[k2] = 1; });
      first = false; const s = JSON.stringify([p.data, l.data]);
      if ((s !== sig || Date.now() - lastAt > 60000) && !document.querySelector('.ov')) { sig = s; lastAt = Date.now(); draw(p.data, L); }
    }
    const tm = setInterval(load, 5000); load();
  };

  /* ---------- বেতন ---------- */
  mod.pay = async box => {
    const m = h('input', {type: 'month', value: today().slice(0, 7), style: 'width:auto'}), res = h('div');
    async function run() {
      res.replaceChildren(skeleton()); const rs = ar(await q(sb.rpc('salary_report', {p_month: m.value})));
      res.replaceChildren(kpi([['💼', 'মোট প্রদেয়', tk(rs.reduce((s, x) => s + n(x.payable), 0)) + ' ৳', 'o'], ['✅', 'পরিশোধিত', tk(rs.reduce((s, x) => s + n(x.paid), 0)) + ' ৳', 'g'], ['👥', 'কর্মী', tk(rs.length)]]),
        table(['কর্মী', 'বেতন', 'গণনা (দিন)', 'প্রদেয়', 'পরিশোধিত', 'বাকি', ''], rs.map(x => [h('span', {}, h('b', {}, x.name), h('br'), x.branch || '', h('br'), x.phone || ''), tk(x.fixed) + ' ৳', tk(x.credits) + ' / ' + tk(x.req_days), h('b', {}, tk(x.payable) + ' ৳'), tk(x.paid) + ' ৳', tk(Math.max(0, x.payable - x.paid)) + ' ৳',
          h('span', {}, btn('পরিশোধ', () => modal('বেতন পরিশোধ: ' + x.name, [{k: 'amount', l: 'টাকা', t: 'number', v: String(Math.max(0, x.payable - x.paid))}], async (v, c) => { if (n(v.amount) <= 0) return alert('টাকার পরিমাণ দিন'); if (await q(sb.from('salary_payments').insert({user_id: x.id, month: m.value, amount: +v.amount})) !== undefined) { c(); toast('✅ পরিশোধ নথিভুক্ত'); run(); } }), 'sm b2'),
            btn('🧾 স্লিপ', () => PC.slip(x, m.value), 'sm'), btn('📅', () => PC.dutyCalendar({id: x.id, name: x.name, salary: x.fixed, req_days: x.req_days}), 'sm'))]), 'কোনো স্টাফ নেই'));
    }
    m.onchange = run; box.replaceChildren(h('div', {class: 'row'}, 'মাস:', m), res); run();
  };

  /* ---------- সেন্টার ম্যানেজারের ডিউটি অনুমোদন (সেটিংসে অনুমতি দিলে) ---------- */
  mod.dutyApprove = async box => {
    const list = ar(await q(sb.from('duty_logs').select('*,profiles(name)').eq('status', 'pending').order('day'))), redo = () => mod.dutyApprove(box);
    box.replaceChildren(table(['তারিখ', 'নাম', 'শুরু', 'শেষ', 'ঘণ্টা', ''], list.map(l => [l.day, l.profiles?.name, PC.ft(l.start_at), PC.ft(l.end_at), l.hours,
      h('span', {}, btn('অনুমোদন', () => PC.creditModal(l.profiles?.name, l.day, async c => { if (await q(sb.rpc('approve_duty', {p_id: l.id, p_credit: c})) !== undefined) redo(); }), 'sm bg'),
        btn('বাতিল', async () => { if (await q(sb.rpc('approve_duty', {p_id: l.id, p_credit: 0})) !== undefined) redo(); }, 'sm br'))]), 'অনুমোদনের অপেক্ষায় কোনো ডিউটি নেই'));
  };
})();
