/* থেরাপিস্ট / স্টাফ: নিজের ডিউটি (শুরু-শেষ বাটন, মাসিক বক্স, বেতন) ও নিজের রোগী */
(function () {
  const {h, tk, today, sb, q, table, kpi, skeleton, btn, toast} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0);

  mod.myDuty = async (box, me) => {
    const m = h('input', {type: 'month', value: today().slice(0, 7), style: 'width:auto'}), res = h('div');
    const ST = {approved: '✅ অনুমোদিত', pending: '⏳ অপেক্ষমাণ', rejected: '❌ বাতিল', open: '🟢 চলছে'};
    async function run() {
      const [a, b] = PC.mrange(m.value);
      const [dm, logs, sp] = await Promise.all([q(sb.from('duty_month').select('*').eq('user_id', me.id).eq('m', m.value).maybeSingle()),
        q(sb.from('duty_logs').select('*').eq('user_id', me.id).gte('day', a).lte('day', b).order('day', {ascending: false})), q(sb.from('salary_payments').select('amount').eq('user_id', me.id).eq('month', m.value))]);
      const L = ar(logs), cr = n(dm?.credits), req = n(me.req_days), earned = PC.earn(n(me.salary), cr, req), paid = ar(sp).reduce((s, x) => s + n(x.amount), 0);
      const tl = L.find(l => l.day === today()), open = tl && tl.status === 'open';
      const tpct = tl ? (tl.credit != null && tl.status === 'approved' ? n(tl.credit) * 100 : ((tl.end_at ? +new Date(tl.end_at) : Date.now()) - +new Date(tl.start_at)) / 36e5 / PC.C.dayHours * 100) : 0;
      const act = open ? btn('⏹ ডিউটি শেষ', async () => { if (await q(sb.rpc('check_out')) !== undefined) { toast('ডিউটি শেষ। অনুমোদনের পর গণনায় আসবে'); run(); } }, 'b2')
        : !tl ? btn('▶ ডিউটি শুরু', async () => { if (await q(sb.rpc('check_in')) !== undefined) { toast('✅ ডিউটি শুরু হয়েছে'); run(); } }, 'bg') : h('span', {class: 'sub'}, 'আজকের ডিউটি সম্পন্ন হয়েছে।');
      res.replaceChildren(h('div', {class: 'grid', style: 'max-width:760px'}, h('div', {class: 'card'}, h('h4', {}, 'আজকের ডিউটি'), PC.dbox(tpct, tl ? PC.ft(tl.start_at) + ' থেকে' : 'শুরু হয়নি'), act),
          h('div', {class: 'card'}, h('h4', {}, 'এই মাসের অগ্রগতি'), PC.dbox(req > 0 ? cr / req * 100 : 0, tk(cr) + ' / ' + tk(req) + ' দিন'))),
        kpi([['💼', 'মাসিক বেতন', tk(me.salary) + ' ৳'], ['📆', 'গণনা (দিন)', tk(cr), 'g'], ['💵', 'এ পর্যন্ত আয়', tk(earned) + ' ৳', 'p'], ['✅', 'পরিশোধিত', tk(paid) + ' ৳', 'g'], ['⏳', 'অনুমোদনের অপেক্ষায়', tk(n(dm?.pending_hours)) + ' ঘণ্টা', 'o']]),
        h('div', {class: 'row'}, btn('🧾 বেতন স্লিপ', () => PC.slip({name: me.name, branch: me.branches?.name, fixed: me.salary, credits: cr, req_days: req, payable: earned, paid}, m.value), 'sm b1')),
        table(['তারিখ', 'শুরু', 'শেষ', 'ঘণ্টা', 'গণনা', 'অবস্থা'], L.map(l => [l.day, PC.ft(l.start_at), PC.ft(l.end_at), l.hours, l.credit != null ? tk(l.credit) + ' দিন' : '—', ST[l.status] || l.status]), 'এই মাসে কোনো ডিউটি নেই'));
    }
    m.onchange = run; box.replaceChildren(h('div', {class: 'row'}, 'মাস:', m), res); run();
  };

  mod.myPatients = async (box, me) => {
    const redo = () => mod.myPatients(box, me), ths = [{id: me.id, name: me.name}];
    const ps = ar(await q(sb.from('patients').select('*,sessions(*)').contains('therapist_ids', [me.id]).order('name')));
    ps.forEach(p => { p.sessions = ar(p.sessions).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))); });
    const t = today(), ts = ps.flatMap(p => p.sessions).filter(s => s.date === t);
    box.replaceChildren(kpi([['🧑‍🤝‍🧑', 'আমার রোগী', tk(ps.length)], ['📅', 'আজকের সেশন', tk(ts.length), 'o'], ['✅', 'আজ সম্পন্ন', tk(ts.filter(s => s.status === 'complete').length), 'g']]),
      ps.length ? h('p', {class: 'sub'}, '🟢 সম্পন্ন  🟡 বাকি  🔴 অনুপস্থিত — সেশনে ক্লিক করে বদলান') : null,
      table(['রোগী', 'সেশন', ''], ps.map(p => [h('span', {}, h('b', {}, p.name), h('br'), p.phone || '', h('br'), p.package || ''), p.sessions.map(s => PC.sessChip(s, true, redo)),
        h('span', {}, btn('+সেশন', () => PC.addSession(p, ths, redo), 'sm'), btn('📝 Rx', () => PC.rxAdd(p, ths, me), 'sm b2'), btn('📄', () => PC.rxView(p), 'sm'))]), 'আপনাকে এখনো কোনো রোগী দেওয়া হয়নি'));
  };
})();
