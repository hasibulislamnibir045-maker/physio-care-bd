/* অ্যাডমিন মডিউল (পার্ট ১): ড্যাশবোর্ড, অনুমোদন, সেন্টার, সেটিংস, খরচ, বুকিং, রিভিউ */
(function () {
  const {h, tk, today, ymd, esc, sb, q, modal, table, kpi, skeleton, btn, csv, toast, wa} = PC, mod = (PC.mod = PC.mod || {}), RL = new Proxy({}, {get: (t, k) => PC.RL[k]});
  const ar = x => x || [], n = x => Number(x || 0);
  const mrange = m => [m + '-01', m + '-' + String(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()).padStart(2, '0')];
  const COL = ['#0e9aa7', '#ff7a59', '#13547f', '#19a974', '#8b5cf6', '#f4a340'];

  /* ---------- শেয়ার্ড হেল্পার (পরের ফাইলগুলোও ব্যবহার করবে) ---------- */
  PC.creditOpts = [['1', '১ দিন (পূর্ণ)'], ['0.75', '০.৭৫'], ['0.5', '০.৫ (অর্ধদিন)'], ['0.25', '০.২৫'], ['0', '০ (অনুপস্থিত / বাতিল)']];
  PC.creditModal = (name, date, go) => modal('ডিউটি অনুমোদন: ' + name + ' (' + date + ')',
    [{k: 'pre', l: 'দ্রুত বাছাই', o: PC.creditOpts}, {k: 'custom', l: 'অথবা নিজের মতো (০–১)', t: 'number', p: 'ফাঁকা = উপরেরটা'}],
    async (v, close) => { const c = v.custom !== '' ? Math.max(0, Math.min(1, +v.custom)) : +v.pre; await go(c); close(); }, 'অনুমোদন');
  PC.mrange = mrange;
  PC.bars = data => { const mx = Math.max(1, ...data.map(x => n(x.v))); return h('div', {class: 'bars'}, data.map(x => h('i', {style: 'height:' + Math.max(2, n(x.v) / mx * 100) + '%', title: x.d + ': ' + tk(x.v) + ' ৳'}))); };
  PC.pie = (items, title) => {
    const tot = items.reduce((s, x) => s + n(x.v), 0); let a = 0;
    const st = tot ? items.map((x, i) => { const s = a; a += n(x.v) / tot * 100; return COL[i % 6] + ' ' + s + '% ' + a + '%'; }).join(',') : '#e3eef1 0 100%';
    return h('div', {class: 'card pcard'}, h('h4', {}, title), h('div', {class: 'row'}, h('div', {class: 'pie', style: 'background:conic-gradient(' + st + ')'}),
      h('div', {class: 'lg'}, items.map((x, i) => h('span', {}, h('i', {style: 'background:' + COL[i % 6]}), x.l + ': ' + tk(x.v))))));
  };

  /* ---------- ড্যাশবোর্ড ---------- */
  mod.adminDash = box => {
    const t = today(), Y = +t.slice(0, 4), M = +t.slice(5, 7), dt = k => { const d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() - k); return ymd(d); };
    const P = {'আজ': [t, t], 'গতকাল': [dt(1), dt(1)], '৭ দিন': [dt(6), t], 'এই মাস': [t.slice(0, 8) + '01', t], 'গত মাস': [ymd(new Date(Y, M - 2, 1)), ymd(new Date(Y, M - 1, 0))], 'এই বছর': [Y + '-01-01', t], 'সব': [null, null]};
    const res = h('div'), fi = h('input', {type: 'date'}), ti = h('input', {type: 'date'}), bar = h('div', {class: 'row noprint'});
    async function run(f, to, lbl) {
      [...bar.querySelectorAll('.btn')].forEach(b => b.classList.toggle('on', b.textContent === lbl)); res.replaceChildren(skeleton());
      const r = await q(sb.rpc('dashboard', {p_from: f || null, p_to: to || null})); if (!r) return res.replaceChildren();
      const pn = n(r.pend.users) + n(r.pend.payments) + n(r.pend.hours) + n(r.pend.bookings), net = n(r.income) - n(r.expense), mg = r.income ? Math.round(net / r.income * 100) : 0;
      const dl = r.prevIncome > 0 ? (r.income >= r.prevIncome ? '▲ ' : '▼ ') + tk(Math.abs(Math.round((r.income - r.prevIncome) / r.prevIncome * 100))) + '% আগের সময়ের চেয়ে' : '';
      res.replaceChildren();
      if (pn) res.append(h('div', {class: 'pend noprint'}, '⏳ অনুমোদন বাকি: অ্যাকাউন্ট ' + tk(r.pend.users) + ' • টাকা জমা ' + tk(r.pend.payments) + ' (' + tk(r.pend.paymentAmt) + ' ৳) • ডিউটি ' + tk(r.pend.hours) + ' • বুকিং ' + tk(r.pend.bookings) + '  ',
        r.pend.payments ? btn('সব পেমেন্ট অনুমোদন', async () => { if (!confirm(tk(r.pend.payments) + 'টি টাকা-জমা অনুমোদন করবেন?')) return; const c = await q(sb.rpc('approve_all_payments')); if (c !== undefined) { toast('✅ ' + tk(c) + 'টি অনুমোদিত'); run(f, to, lbl); } }, 'sm b2') : null));
      res.append(kpi([['💰', 'আয় (অনুমোদিত)', tk(r.income) + ' ৳' + (dl ? ' · ' + dl : ''), 'g'], ['💸', 'খরচ', tk(r.expense) + ' ৳', 'r'], ['📈', 'নিট লাভ', tk(net) + ' ৳'], ['🎯', 'লাভের হার', tk(mg) + '%', 'p'],
        ['✅', 'সম্পন্ন সেশন', tk(r.complete)], ['🚫', 'অনুপস্থিত', tk(r.absent), 'o'], ['🧾', 'মোট বকেয়া', tk(r.dueTotal) + ' ৳', 'r']]));
      if (r.daily.length) res.append(h('h4', {class: 'ptitle'}, 'দৈনিক আয়'), PC.bars(r.daily));
      res.append(h('div', {class: 'pies', style: 'margin-top:14px'}, PC.pie(r.branches.map(x => ({l: x.branch, v: x.income})), 'সেন্টারভিত্তিক আয়'), PC.pie(r.branches.map(x => ({l: x.branch, v: x.expense})), 'সেন্টারভিত্তিক খরচ'), PC.pie(r.branches.map(x => ({l: x.branch, v: x.complete})), 'সম্পন্ন সেশন')));
      res.append(h('h4', {class: 'ptitle'}, 'সেন্টার তুলনা'), table(['সেন্টার', 'আয়', 'খরচ', 'নিট', 'সম্পন্ন', 'অনুপস্থিত', 'রোগী', 'বকেয়া'], r.branches.map(x => [x.branch, tk(x.income), tk(x.expense), tk(x.income - x.expense), tk(x.complete), tk(x.absent), tk(x.patients), tk(x.due)]), 'কোনো সেন্টার নেই'));
      if (r.dues.length) res.append(h('h4', {class: 'ptitle'}, 'বকেয়া তালিকা'), table(['রোগী', 'সেন্টার', 'ফি', 'জমা', 'বকেয়া', ''], r.dues.map(x => [x.name + (x.phone ? ' (' + x.phone + ')' : ''), x.branch, tk(x.fee), tk(x.paid), tk(x.due),
        x.phone ? h('a', {class: 'btn sm b3', target: '_blank', rel: 'noopener', href: 'https://wa.me/88' + x.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(x.name + ', আপনার থেরাপির ' + x.due + ' টাকা বকেয়া আছে। — ' + PC.site.siteName)}, 'রিমাইন্ডার') : '—'])));
      if (r.therapists.length) res.append(h('h4', {class: 'ptitle'}, 'থেরাপিস্ট পারফরম্যান্স'), table(['থেরাপিস্ট', 'সেন্টার', 'সম্পন্ন সেশন'], r.therapists.map(x => [x.name, x.branch, tk(x.complete)])));
      res.append(h('div', {class: 'row noprint'}, btn('CSV', () => csv('dashboard-' + (f || 'all'), [['সেন্টার', 'আয়', 'খরচ', 'নিট', 'সম্পন্ন', 'অনুপস্থিত', 'বকেয়া']].concat(r.branches.map(x => [x.branch, x.income, x.expense, x.income - x.expense, x.complete, x.absent, x.due]))), 'sm'), btn('🖨 প্রিন্ট / PDF', () => window.print(), 'sm')));
    }
    Object.keys(P).forEach(k => bar.append(btn(k, () => run(P[k][0], P[k][1], k), 'sm')));
    bar.append(fi, 'থেকে', ti, btn('দেখুন', () => run(fi.value, ti.value, 'দেখুন'), 'sm b1'));
    box.replaceChildren(bar, res); run(P['এই মাস'][0], P['এই মাস'][1], 'এই মাস');
  };

  /* ---------- অনুমোদন (অ্যাডমিন: সব, সেন্টার ম্যানেজার: নিজের সেন্টারের অ্যাকাউন্ট) ---------- */
  mod.approvals = async (box, me) => {
    const adm = me.role === 'admin', redo = () => mod.approvals(box, me);
    const [us, pay, du] = await Promise.all([q(sb.from('profiles').select('*,branches(name)').eq('status', 'pending').order('created_at')),
      adm ? q(sb.from('payments').select('*,patients(name),branches(name)').eq('status', 'pending').order('date')) : [],
      adm ? q(sb.from('duty_logs').select('*,profiles(name)').eq('status', 'pending').order('day')) : []]);
    const ok = (fn, yes = 'অনুমোদন', no = 'বাতিল') => h('span', {}, btn(yes, () => fn(true), 'sm bg'), btn(no, () => fn(false), 'sm br'));
    box.replaceChildren(h('h4', {}, 'নতুন অ্যাকাউন্ট (' + tk(ar(us).length) + ')'),
      table(['নাম', 'ধরন', 'সেন্টার', 'যোগাযোগ', ''], ar(us).map(u => [u.name, PC.RL[u.role] + (u.designation || u.qualification ? ' – ' + (u.designation || u.qualification) : ''), u.branches?.name, u.phone,
        ok(async y => { if (await q(sb.rpc('approve_user', {p_id: u.id, p_ok: y})) !== undefined) redo(); })]), 'অপেক্ষায় কেউ নেই'));
    if (!adm) return;
    box.append(h('h4', {class: 'ptitle'}, 'টাকা জমা (' + tk(ar(pay).length) + ')'), table(['তারিখ', 'সেন্টার', 'রোগী', 'টাকা', ''], ar(pay).map(p => [p.date, p.branches?.name, p.patients?.name, tk(p.amount) + ' ৳',
      ok(async y => { if (await q(sb.from('payments').update({status: y ? 'approved' : 'rejected'}).eq('id', p.id)) !== undefined) redo(); })]), 'কোনো অপেক্ষমাণ টাকা নেই'),
    h('h4', {class: 'ptitle'}, 'ডিউটি অনুমোদন (' + tk(ar(du).length) + ')'), table(['তারিখ', 'নাম', 'শুরু', 'শেষ', 'ঘণ্টা', ''], ar(du).map(l => [l.day, l.profiles?.name, PC.ft(l.start_at), PC.ft(l.end_at), l.hours,
      h('span', {}, btn('অনুমোদন', () => PC.creditModal(l.profiles?.name, l.day, async c => { if (await q(sb.rpc('approve_duty', {p_id: l.id, p_credit: c})) !== undefined) redo(); }), 'sm bg'),
        btn('বাতিল', async () => { if (await q(sb.rpc('approve_duty', {p_id: l.id, p_credit: 0})) !== undefined) redo(); }, 'sm br'))]), 'কোনো অপেক্ষমাণ ডিউটি নেই'));
  };

  /* ---------- সেন্টার ---------- */
  mod.branches = async box => {
    const list = ar(await q(sb.from('branches').select('*').order('created_at'))), redo = () => mod.branches(box);
    const ed = b => modal(b ? 'সেন্টার এডিট' : 'নতুন সেন্টার', [{k: 'name', l: 'নাম', v: b?.name}, {k: 'address', l: 'ঠিকানা', v: b?.address}, {k: 'phone', l: 'ফোন', v: b?.phone}, {k: 'hours', l: 'সময়', v: b?.hours},
      {k: 'map', l: 'গুগল ম্যাপ embed লিংক (ঐচ্ছিক)', v: b?.map}, {k: 'active', l: 'অবস্থা', o: [['true', 'চালু'], ['false', 'বন্ধ']], v: String(b ? b.active : true)}],
    async (v, c) => { if (!v.name) return alert('সেন্টারের নাম দিন');
      const row = {name: v.name, address: v.address, phone: v.phone, hours: v.hours, map: v.map, active: v.active === 'true'};
      if (await q(b ? sb.from('branches').update(row).eq('id', b.id) : sb.from('branches').insert(row)) !== undefined) { c(); redo(); } });
    box.replaceChildren(h('div', {class: 'row'}, btn('+ নতুন সেন্টার', () => ed(), 'b2')), table(['নাম', 'ঠিকানা', 'ফোন', 'সময়', 'অবস্থা', ''], list.map(b => [b.name, b.address, b.phone, b.hours, b.active ? '🟢 চালু' : '⛔ বন্ধ', btn('এডিট', () => ed(b), 'sm')]), 'কোনো সেন্টার নেই'));
  };

  /* ---------- সেটিংস ---------- */
  mod.settings = async box => {
    const cur = (await PC.getSetting('duty_approver')) || 'admin';
    const s = h('select', {}, h('option', {value: 'admin'}, 'শুধু অ্যাডমিন'), h('option', {value: 'branch'}, 'অ্যাডমিন + সেন্টার ম্যানেজার')); s.value = cur;
    box.replaceChildren(h('div', {class: 'card', style: 'max-width:440px;display:grid;gap:10px'}, h('h3', {}, 'ডিউটি অনুমোদন কে করতে পারবে?'), s,
      btn('সংরক্ষণ', async () => { if (await q(sb.from('settings').upsert({key: 'duty_approver', value: s.value})) !== undefined) toast('✅ সংরক্ষিত'); }, 'b2')));
  };

  /* ---------- খরচ ---------- */
  mod.expenses = async box => {
    const m = h('input', {type: 'month', value: today().slice(0, 7), style: 'width:auto'}), res = h('div'), brs = await PC.branches(false);
    async function run() {
      const [a, b] = mrange(m.value), list = ar(await q(sb.from('expenses').select('*,branches(name)').gte('date', a).lte('date', b).order('date', {ascending: false}))), by = {};
      list.forEach(x => { const k = x.branches?.name || '—'; by[k] = (by[k] || 0) + n(x.amount); });
      res.replaceChildren(kpi([['💸', 'মাসের মোট খরচ', tk(list.reduce((s, x) => s + n(x.amount), 0)) + ' ৳', 'r']]), Object.keys(by).length ? PC.pie(Object.keys(by).map(k => ({l: k, v: by[k]})), 'সেন্টারভিত্তিক খরচ') : '',
        table(['তারিখ', 'সেন্টার', 'খাত', 'টাকা', ''], list.map(x => [x.date, x.branches?.name, x.title, tk(x.amount) + ' ৳', btn('✕', async () => { if (confirm('এই খরচ মুছবেন?') && await q(sb.from('expenses').delete().eq('id', x.id)) !== undefined) run(); }, 'sm br')]), 'এই মাসে কোনো খরচ নেই'));
    }
    m.onchange = run;
    box.replaceChildren(h('div', {class: 'row'}, 'মাস:', m, btn('+ নতুন খরচ', () => modal('নতুন খরচ', [{k: 'branch', l: 'সেন্টার', o: brs.map(b => [b.id, b.name])}, {k: 'title', l: 'খাত (ভাড়া, বিদ্যুৎ, মেরামত…)'}, {k: 'amount', l: 'টাকা', t: 'number'}, {k: 'date', l: 'তারিখ', t: 'date', v: today()}],
      async (v, c) => { if (!v.title || n(v.amount) <= 0) return alert('খাত ও টাকার পরিমাণ দিন'); if (await q(sb.from('expenses').insert({branch_id: v.branch, title: v.title, amount: +v.amount, date: v.date})) !== undefined) { c(); run(); } }), 'b2')), res); run();
  };

  /* ---------- বুকিং (অ্যাপয়েন্টমেন্ট ও অনলাইন কনসাল্ট) ---------- */
  mod.bookings = async (box, me) => {
    const adm = me.role === 'admin', list = ar(await q(sb.from('bookings').select('*').order('created_at', {ascending: false}).limit(200))), redo = () => mod.bookings(box, me);
    const set = (x, st, lb, c) => btn(lb, async () => { if (await q(sb.from('bookings').update({status: st}).eq('id', x.id)) !== undefined) redo(); }, 'sm ' + (c || ''));
    box.replaceChildren(h('p', {class: 'sub'}, 'কনসাল্ট: নিজের bKash/Nagad অ্যাপে TrxID ও টাকা মিলিয়ে তবেই "পেমেন্ট ঠিক" চাপুন, তারপর হোয়াটসঅ্যাপে কথা বলুন।'),
      table(['জমার সময়', 'ধরন', 'রোগী', 'তথ্য', 'অবস্থা', ''], list.map(x => { const c = x.type === 'Consult';
        return [new Date(x.created_at).toLocaleString('bn-BD', {timeZone: PC.C.tz, dateStyle: 'short', timeStyle: 'short'}), c ? '💬 কনসাল্ট' : '📅 অ্যাপয়েন্টমেন্ট', x.name + ' (' + x.phone + ')',
          c ? [x.method + ' | ' + x.sender, h('br'), 'TrxID: ' + x.trx + ' | ' + tk(x.amount) + ' ৳', h('br'), x.problem] : [x.branch + ' | ' + (x.date || '') + ' ' + (x.time || ''), h('br'), x.problem], x.status,
          h('span', {}, h('a', {class: 'btn sm b3', href: 'https://wa.me/88' + String(x.phone).replace(/\D/g, ''), target: '_blank', rel: 'noopener'}, 'WhatsApp'),
            adm && x.status === 'Pending' ? set(x, c ? 'Paid' : 'Confirmed', c ? 'পেমেন্ট ঠিক' : 'নিশ্চিত', 'bg') : null, adm && !['Done', 'Rejected'].includes(x.status) ? [set(x, 'Done', 'সম্পন্ন'), set(x, 'Rejected', 'বাতিল', 'br')] : null)]; }), 'কোনো বুকিং নেই'));
  };

  /* ---------- রিভিউ ---------- */
  mod.reviews = async box => {
    const list = ar(await q(sb.from('reviews').select('*').order('created_at', {ascending: false}))), redo = () => mod.reviews(box), st = {pending: '⏳ অপেক্ষমাণ', approved: '✅ প্রকাশিত', rejected: '❌ বাতিল'};
    const set = (x, s, lb, c) => btn(lb, async () => { if (await q(sb.from('reviews').update({status: s}).eq('id', x.id)) !== undefined) redo(); }, 'sm ' + c);
    box.replaceChildren(table(['তারিখ', 'নাম', 'রেটিং', 'রিভিউ', 'অবস্থা', ''], list.map(x => [new Date(x.created_at).toLocaleDateString('bn-BD', {timeZone: PC.C.tz}), x.name, '★'.repeat(x.rating), x.text, st[x.status], h('span', {}, set(x, 'approved', 'প্রকাশ', 'bg'), set(x, 'rejected', 'বাতিল', 'br'))]), 'কোনো রিভিউ নেই'));
  };
})();
