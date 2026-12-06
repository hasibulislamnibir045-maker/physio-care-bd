/* রোগী পোর্টাল: নিজের চিকিৎসা, প্রেসক্রিপশন, রিভিউ */
(function () {
  const {h, tk, today, sb, q, table, kpi, skeleton, btn, toast, modal} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0);
  const mine = async me => { const p = await q(sb.from('patient_fin').select('*').eq('user_id', me.id).maybeSingle()); return p || null; };
  const noProfile = box => box.replaceChildren(h('div', {class: 'empty'}, h('div', {}, '🩺'), h('p', {}, 'আপনার রোগী প্রোফাইল এখনো তৈরি হয়নি। সেন্টারের সাথে যোগাযোগ করুন।')));

  mod.myCare = async (box, me) => {
    const p = await mine(me); if (!p) return noProfile(box);
    const [ses, team, ap] = await Promise.all([q(sb.from('sessions').select('*').eq('patient_id', p.id).order('date')), q(sb.from('public_team').select('id,name')),
      q(sb.from('appointments').select('*').eq('patient_id', p.id).gte('date', today()).order('date'))]);
    const S = ar(ses), done = S.filter(s => s.status === 'complete').length, total = n(p.total_sessions) || S.length, pc = total ? Math.min(100, Math.round(done / total * 100)) : 0, t = today();
    const names = ar(p.therapist_ids).map(id => (ar(team).find(x => x.id === id) || {}).name).filter(Boolean).join(', ');
    const list = (title, a) => [h('h4', {class: 'ptitle'}, title), a.length ? h('div', {}, a.map(s => PC.sessChip(s, false))) : h('p', {class: 'sub'}, 'কিছু নেই')];
    box.replaceChildren(h('div', {class: 'card'}, h('h4', {}, 'আমার চিকিৎসার অগ্রগতি – ' + (p.package || '—')), h('div', {class: 'pg'}, h('i', {style: 'width:' + pc + '%'})),
        h('p', {class: 'sub'}, tk(done) + ' / ' + tk(total) + ' সেশন সম্পন্ন (' + tk(pc) + '%) • বাকি ' + tk(Math.max(0, total - done)))),
      kpi([['👨‍⚕️', 'থেরাপিস্ট', names || '—'], ['✅', 'সম্পন্ন', tk(done), 'g'], ['⏳', 'বাকি সেশন', tk(Math.max(0, total - done)), 'o'], ['💰', 'ফি / জমা / বাকি', tk(p.fee) + ' / ' + tk(p.paid) + ' / ' + tk(p.due) + ' ৳', 'p']]),
      h('div', {class: 'row'}, btn('📅 অ্যাপয়েন্টমেন্ট অনুরোধ', () => modal('অ্যাপয়েন্টমেন্ট অনুরোধ', [{k: 'date', l: 'পছন্দের তারিখ', t: 'date', v: t}, {k: 'time', l: 'সময়', t: 'time'}, {k: 'note', l: 'সমস্যা / মন্তব্য'}],
        async (v, c) => { if (await q(sb.rpc('appt_request', {p_date: v.date, p_time: v.time, p_note: v.note})) !== undefined) { c(); toast('✅ অনুরোধ গেছে, সেন্টার নিশ্চিত করবে'); mod.myCare(box, me); } }), 'b2')),
      ar(ap).length ? [h('h4', {class: 'ptitle'}, 'আমার আসন্ন অ্যাপয়েন্টমেন্ট'), table(['তারিখ', 'সময়', 'অবস্থা'], ar(ap).map(a => [a.date, a.time || '—', {Requested: '⏳ অনুরোধ পাঠানো হয়েছে', Scheduled: '📅 নির্ধারিত', Arrived: '✅ এসেছেন', Waiting: '⏳ অপেক্ষায়', Started: '💆 চলছে', Completed: '🏁 সম্পন্ন', Cancelled: '❌ বাতিল', NoShow: 'আসেননি'}[a.status] || a.status]))] : null,
      ...list('আজকের চিকিৎসা', S.filter(s => s.date === t)), ...list('আসন্ন সেশন', S.filter(s => s.date > t)), ...list('সব সেশন', S));
  };

  mod.myRx = async (box, me) => {
    const p = await mine(me); if (!p) return noProfile(box);
    const list = await PC.rxList(p.id);
    box.replaceChildren(...(list.length ? list.map(r => PC.rxCard(r, p.name)) : [h('div', {class: 'empty'}, h('div', {}, '📄'), h('p', {}, 'এখনো কোনো প্রেসক্রিপশন নেই'))]));
  };

  mod.myReview = async (box, me) => {
    const st = h('select', {}, [5, 4, 3, 2, 1].map(k => h('option', {value: k}, '★'.repeat(k)))), tx = h('textarea', {rows: 4, placeholder: 'আপনার অভিজ্ঞতা লিখুন'});
    const mineR = ar(await q(sb.from('reviews').select('*').eq('user_id', me.id).order('created_at', {ascending: false}))), S = {pending: '⏳ অপেক্ষমাণ', approved: '✅ প্রকাশিত', rejected: '❌ বাতিল'};
    box.replaceChildren(h('div', {class: 'card', style: 'max-width:520px;display:grid;gap:8px'}, h('h4', {}, 'আপনার রিভিউ'), st, tx,
      btn('জমা দিন', async () => { if (!tx.value.trim()) return alert('রিভিউ লিখুন'); if (await q(sb.from('reviews').insert({user_id: me.id, name: me.name, rating: +st.value, text: tx.value.trim(), status: 'pending'})) !== undefined) { toast('✅ ধন্যবাদ! অনুমোদনের পর সাইটে দেখা যাবে'); mod.myReview(box, me); } }, 'b2')),
      table(['রেটিং', 'রিভিউ', 'অবস্থা'], mineR.map(r => ['★'.repeat(r.rating), r.text, S[r.status]]), 'আপনি এখনো কোনো রিভিউ দেননি'));
  };
})();
