/* হোম ড্যাশবোর্ড: সেন্টার ম্যানেজার (branchDash) ও থেরাপিস্ট (therDash) */
(function () {
  const {h, tk, today, sb, q, table, kpi, skeleton, btn, toast} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0);
  const AS = {Requested: ['অনুরোধ', '#f59e0b'], Scheduled: ['নির্ধারিত', '#3b82f6'], Arrived: ['এসেছেন', '#19a974'], Waiting: ['অপেক্ষায়', '#f4a340'], Started: ['চিকিৎসা চলছে', '#8b5cf6'], Completed: ['সম্পন্ন', '#0e9aa7'], Cancelled: ['বাতিল', '#e45454'], NoShow: ['আসেননি', '#94a3b8']};
  const greet = () => { const hr = +new Date().toLocaleString('en-US', {hour: 'numeric', hour12: false, timeZone: PC.C.tz}) % 24; return hr < 12 ? 'সুপ্রভাত' : hr < 16 ? 'শুভ দুপুর' : hr < 19 ? 'শুভ বিকেল' : 'শুভ সন্ধ্যা'; };
  const banner = (title, sub) => h('div', {class: 'hbanner'}, h('div', {}, h('small', {}, new Date().toLocaleDateString('bn-BD', {weekday: 'long', day: 'numeric', month: 'long', timeZone: PC.C.tz})), h('h2', {}, title), h('p', {}, sub)));
  const li = (a, b) => h('div', {class: 'li'}, h('span', {}, a), h('b', {}, b));
  const empty = t => h('p', {class: 'sub', style: 'padding:8px 0'}, t);

  /* ---------- সেন্টার ম্যানেজার ---------- */
  mod.branchDash = async (box, me) => {
    const t = today(), br = me.branch_id;
    const [ap, pay, dues, ses, logs] = await Promise.all([q(sb.from('appointments').select('*').eq('branch_id', br).eq('date', t).order('time')),
      q(sb.from('payments').select('amount,status').eq('branch_id', br).eq('date', t)), q(sb.from('patient_fin').select('name,phone,due').eq('branch_id', br).gt('due', 0).order('due', {ascending: false}).limit(5)),
      q(sb.from('sessions').select('status,patients!inner(branch_id)').eq('patients.branch_id', br).eq('date', t)), q(sb.from('duty_logs').select('status,start_at,profiles(name)').eq('day', t))]);
    const A = ar(ap), P = ar(pay), S = ar(ses), L = ar(logs), c = s => A.filter(x => x.status === s).length;
    const inc = P.filter(x => x.status === 'approved').reduce((s, x) => s + n(x.amount), 0), pen = P.filter(x => x.status === 'pending').reduce((s, x) => s + n(x.amount), 0), on = L.filter(l => l.status === 'open');
    box.replaceChildren(banner(greet() + ', ' + me.name, (me.branches?.name || 'আপনার সেন্টার') + ' – আজকের সারসংক্ষেপ'),
      h('div', {class: 'qa'}, btn('+ রোগী', () => PC.go('patientsBranch'), 'b2'), btn('📅 অ্যাপয়েন্টমেন্ট', () => PC.go('appts'), 'b1'), btn('✅ অনুমোদন', () => PC.go('approvals')), btn('💬 বুকিং', () => PC.go('bookings'))),
      kpi([['📅', 'আজকের অ্যাপয়েন্টমেন্ট', tk(A.length)], ['✅', 'এসেছেন', tk(A.filter(x => ['Arrived', 'Waiting', 'Started', 'Completed'].includes(x.status)).length), 'g'], ['⏳', 'অপেক্ষায়', tk(c('Waiting')), 'o'], ['🏁', 'সম্পন্ন', tk(c('Completed')), 'p'],
        ['💆', 'আজকের সেশন (সম্পন্ন/মোট)', tk(S.filter(x => x.status === 'complete').length) + ' / ' + tk(S.length)], ['💰', 'আজ জমা (অনুমোদিত)', tk(inc) + ' ৳', 'g'], ['⏳', 'অনুমোদনের অপেক্ষায় টাকা', tk(pen) + ' ৳', 'o']]),
      h('div', {class: 'grid2'}, h('div', {class: 'card'}, h('h4', {}, 'আজকের অ্যাপয়েন্টমেন্ট'), A.length ? A.slice(0, 7).map(x => li((x.time || '—') + '  ' + (x.name || ''), h('span', {style: 'color:' + (AS[x.status] || AS.Scheduled)[1]}, (AS[x.status] || AS.Scheduled)[0]))) : empty('আজ কোনো অ্যাপয়েন্টমেন্ট নেই')),
        h('div', {class: 'card'}, h('h4', {}, 'এখন ডিউটিতে (' + tk(on.length) + ')'), on.length ? on.map(l => li(l.profiles?.name || '', PC.ft(l.start_at) + ' থেকে')) : empty('এখন কেউ ডিউটিতে নেই'))),
      h('h4', {class: 'ptitle'}, 'সবচেয়ে বেশি বকেয়া'), table(['রোগী', 'ফোন', 'বকেয়া', ''], ar(dues).map(x => [x.name, x.phone || '—', tk(x.due) + ' ৳', x.phone ? h('a', {class: 'btn sm b3', target: '_blank', rel: 'noopener', href: 'https://wa.me/88' + x.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(x.name + ', আপনার থেরাপির ' + x.due + ' টাকা বকেয়া আছে। — ' + PC.site.siteName)}, 'রিমাইন্ডার') : '']), 'কোনো বকেয়া নেই 🎉'));
  };

  /* ---------- থেরাপিস্ট ---------- */
  mod.therDash = async (box, me) => {
    const t = today(), redo = () => mod.therDash(box, me);
    const [ps, tl, dm] = await Promise.all([q(sb.from('patients').select('id,name,phone,sessions(*)').contains('therapist_ids', [me.id])), q(sb.from('duty_logs').select('*').eq('user_id', me.id).eq('day', t).maybeSingle()),
      q(sb.from('duty_month').select('*').eq('user_id', me.id).eq('m', t.slice(0, 7)).maybeSingle())]);
    const all = ar(ps).flatMap(p => ar(p.sessions).map(s => ({...s, pn: p.name, ph: p.phone}))), todayS = all.filter(s => s.date === t).sort((a, b) => (a.time || '').localeCompare(b.time || '')), late = all.filter(s => s.date < t && s.status === 'pending');
    const open = tl && tl.status === 'open', req = n(me.req_days), cr = n(dm?.credits);
    const tpct = tl ? (tl.credit != null && tl.status === 'approved' ? n(tl.credit) * 100 : ((tl.end_at ? +new Date(tl.end_at) : Date.now()) - +new Date(tl.start_at)) / 36e5 / PC.C.dayHours * 100) : 0;
    const act = open ? btn('⏹ ডিউটি শেষ', async () => { if (await q(sb.rpc('check_out')) !== undefined) { toast('ডিউটি শেষ। অনুমোদনের পর গণনায় আসবে'); redo(); } }, 'b2')
      : !tl ? btn('▶ ডিউটি শুরু', async () => { if (await q(sb.rpc('check_in')) !== undefined) { toast('✅ ডিউটি শুরু হয়েছে'); redo(); } }, 'bg') : h('span', {class: 'sub'}, 'আজকের ডিউটি সম্পন্ন।');
    box.replaceChildren(banner('আসসালামু আলাইকুম, ' + me.name, greet() + '! আজ আপনার ' + tk(todayS.length) + 'টি সেশন'),
      h('div', {class: 'qa'}, act, btn('🧑‍🤝‍🧑 আমার রোগী', () => PC.go('myPatients'), 'b1'), btn('🟢 ডিউটি ও বেতন', () => PC.go('myDuty'))),
      kpi([['💆', 'আজকের সেশন', tk(todayS.length)], ['✅', 'সম্পন্ন', tk(todayS.filter(s => s.status === 'complete').length), 'g'], ['⏳', 'বাকি', tk(todayS.filter(s => s.status === 'pending').length), 'o'], ['⚠️', 'আগের বাকি সেশন', tk(late.length), 'r'], ['🧑‍🤝‍🧑', 'আমার রোগী', tk(ar(ps).length), 'p']]),
      h('div', {class: 'grid2'}, h('div', {class: 'card'}, h('h4', {}, 'আজকের ডিউটি'), PC.dbox(tpct, tl ? PC.ft(tl.start_at) + ' থেকে' : 'শুরু হয়নি')),
        h('div', {class: 'card'}, h('h4', {}, 'এই মাসের অগ্রগতি'), PC.dbox(req > 0 ? cr / req * 100 : 0, tk(cr) + ' / ' + tk(req) + ' দিন'))),
      h('h4', {class: 'ptitle'}, 'আজকের সেশন'), table(['সময়', 'রোগী', 'চিকিৎসা', 'অবস্থা'], todayS.map(s => [s.time || '—', h('span', {}, h('b', {}, s.pn), h('br'), s.ph || ''), s.treatment || '', PC.sessChip(s, true, redo)]), 'আজ কোনো সেশন নেই'),
      late.length ? [h('h4', {class: 'ptitle'}, 'আগের বাকি সেশন'), table(['তারিখ', 'রোগী', 'অবস্থা'], late.slice(0, 15).map(s => [s.date, s.pn, PC.sessChip(s, true, redo)]))] : null);
  };
})();
