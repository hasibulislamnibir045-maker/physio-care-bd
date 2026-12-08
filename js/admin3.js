/* অ্যাডমিন/সেন্টার মডিউল (পার্ট ৩): রোগী, সেশন, টাকা জমা, প্রেসক্রিপশন, অ্যাপয়েন্টমেন্ট বোর্ড */
(function () {
  const {h, tk, today, sb, q, modal, table, kpi, skeleton, btn, toast, esc, csv} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0);
  const TR = () => (PC.site.machines || []).map(m => m.n).concat(['ব্যায়াম থেরাপি', 'অন্যান্য']);
  const SC = {complete: ['green', 'সম্পন্ন'], pending: ['yellow', 'বাকি'], absent: ['red', 'অনুপস্থিত']};
  const thOpts = ths => [['', '— নেই']].concat(ar(ths).map(t => [t.id, t.name]));

  /* ---------- শেয়ার্ড: সেশন চিপ, সেশন যোগ, প্রেসক্রিপশন (থেরাপিস্ট ও রোগীর মডিউলও ব্যবহার করবে) ---------- */
  PC.sessChip = (s, can, redo) => h('button', {class: 'chip ' + SC[s.status][0], type: 'button', title: SC[s.status][1], onclick: () => { if (!can) return;
    modal('সেশন: ' + s.date + ' ' + (s.treatment || ''), [{k: 'status', l: 'অবস্থা', o: [['complete', 'সম্পন্ন'], ['absent', 'অনুপস্থিত'], ['pending', 'বাকি']], v: s.status}],
      async (v, c) => { if (await q(sb.from('sessions').update({status: v.status}).eq('id', s.id)) !== undefined) { c(); redo(); } }); }},
  s.date.slice(5) + (s.time ? ' ' + s.time : '') + ' ' + (s.treatment || ''));
  PC.addSession = (p, ths, redo) => modal('সেশন যোগ: ' + p.name, [{k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'time', l: 'সময়', t: 'time'}, {k: 'tr', l: 'চিকিৎসা', o: TR()}, {k: 'th', l: 'থেরাপিস্ট', o: thOpts(ths)}],
    async (v, c) => { if (!v.date) return alert('তারিখ দিন'); if (await q(sb.from('sessions').insert({patient_id: p.id, date: v.date, time: v.time, treatment: v.tr, therapist_id: v.th || null})) !== undefined) { c(); redo(); } }, 'যোগ করুন');
  PC.rxPrint = (r, pname) => PC.printDoc('<div class="hd"><h2>' + esc(PC.site.doctor.name) + '</h2><p>' + esc(PC.site.doctor.title) + '</p></div><p><b>রোগী:</b> ' + esc(pname) + ' &nbsp; <b>তারিখ:</b> ' + esc(r.date) +
    '</p><h3>রোগ নির্ণয়</h3><p>' + esc(r.diagnosis) + '</p><h3>Rx – চিকিৎসা / ব্যায়াম</h3><p style="white-space:pre-line">' + esc(r.items) + '</p><h3>পরামর্শ</h3><p style="white-space:pre-line">' + esc(r.advice) + '</p>' +
    (r.next_date ? '<p><b>পরবর্তী সাক্ষাৎ:</b> ' + esc(r.next_date) + '</p>' : '') + '<div class="sg"><span>থেরাপিস্ট: ' + esc(r.profiles?.name || '') + '</span><span>স্বাক্ষর</span></div>');
  PC.rxCard = (r, pname) => h('div', {class: 'card', style: 'margin:10px 0'}, h('h4', {}, r.date + ' – ' + (r.diagnosis || 'প্রেসক্রিপশন')), h('p', {style: 'white-space:pre-line'}, r.items),
    h('p', {class: 'sub'}, 'থেরাপিস্ট: ' + (r.profiles?.name || '—') + (r.next_date ? ' • পরবর্তী সাক্ষাৎ: ' + r.next_date : '')), btn('⬇ ডাউনলোড / প্রিন্ট', () => PC.rxPrint(r, pname), 'sm b1'));
  PC.rxAdd = (p, ths, me) => modal('প্রেসক্রিপশন: ' + p.name, [{k: 'diagnosis', l: 'রোগ নির্ণয়'}, {k: 'items', l: 'চিকিৎসা / ব্যায়াম / ওষুধ', a: 5}, {k: 'advice', l: 'পরামর্শ', a: 3}, {k: 'next', l: 'পরবর্তী সাক্ষাৎ', t: 'date'}]
    .concat(me.role === 'therapist' ? [] : [{k: 'th', l: 'থেরাপিস্ট', o: thOpts(ths)}]),
    async (v, c) => { if (!v.diagnosis && !v.items) return alert('রোগ নির্ণয় বা চিকিৎসা লিখুন');
      if (await q(sb.from('prescriptions').insert({patient_id: p.id, therapist_id: me.role === 'therapist' ? me.id : (v.th || null), diagnosis: v.diagnosis, items: v.items, advice: v.advice, next_date: v.next || null})) !== undefined) { c(); toast('✅ রোগীর প্রোফাইলে পাঠানো হয়েছে'); } });
  PC.rxList = async pid => ar(await q(sb.from('prescriptions').select('*,profiles(name)').eq('patient_id', pid).order('date', {ascending: false})));
  PC.rxView = async p => { const list = await PC.rxList(p.id), o = h('div', {class: 'ov', onclick: e => { if (e.target === o) o.remove(); }},
    h('div', {class: 'calbox'}, h('h3', {}, p.name + ' – প্রেসক্রিপশন'), list.length ? list.map(r => PC.rxCard(r, p.name)) : h('div', {class: 'empty'}, 'কোনো প্রেসক্রিপশন নেই'), btn('✕ বন্ধ', () => o.remove()))); document.body.append(o); };

  /* ---------- রোগী তালিকা (একটি সেন্টারের) ---------- */
  async function renderPatients(box, branchId, me) {
    const adm = me.role === 'admin', redo = () => renderPatients(box, branchId, me);
    box.replaceChildren(skeleton());
    const [fin, ses, ths] = await Promise.all([q(sb.from('patient_fin').select('*').eq('branch_id', branchId).order('name')), q(sb.from('patients').select('id,sessions(*)').eq('branch_id', branchId)),
      q(sb.from('profiles').select('id,name').eq('role', 'therapist').eq('status', 'active').eq('branch_id', branchId).order('name'))]);
    const sm = {}; ar(ses).forEach(p => { sm[p.id] = ar(p.sessions).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))); });
    const tn = {}, ps = ar(fin); ar(ths).forEach(t => { tn[t.id] = t.name; });
    function therCell(p) {
      let ids = ar(p.therapist_ids).slice(0, 5); const bx = h('div', {class: 'tchips'});
      const save = async () => { if (await q(sb.from('patients').update({therapist_ids: ids}).eq('id', p.id)) !== undefined) { p.therapist_ids = ids; toast('✅ সংরক্ষিত'); } draw(); };
      const draw = () => { bx.replaceChildren(...ids.map((id, i) => h('span', {class: 'tch'}, (i + 1) + '. ' + (tn[id] || '?'), h('button', {type: 'button', onclick: () => { ids.splice(i, 1); save(); }}, '×'))));
        if (ids.length < 5) { const s = h('select', {class: 'tadd', onchange: () => { if (s.value) { ids.push(s.value); save(); } }}, h('option', {value: ''}, '+ যোগ'), ar(ths).filter(t => !ids.includes(t.id)).map(t => h('option', {value: t.id}, t.name))); bx.append(s); } };
      draw(); return bx;
    }
    const edit = p => modal('রোগীর তথ্য: ' + p.name, [{k: 'name', l: 'নাম', v: p.name}, {k: 'phone', l: 'মোবাইল', v: p.phone}, {k: 'pkg', l: 'প্যাকেজ', v: p.package}, {k: 'total', l: 'মোট সেশন', t: 'number', v: p.total_sessions}, {k: 'fee', l: 'মোট ফি (৳)', t: 'number', v: p.fee}],
      async (v, c) => { if (await q(sb.from('patients').update({name: v.name, phone: v.phone, package: v.pkg, total_sessions: +v.total || 0, fee: +v.fee || 0}).eq('id', p.id)) !== undefined) { c(); redo(); } });
    const pay = p => modal('টাকা জমা: ' + p.name, [{k: 'amount', l: 'টাকা', t: 'number'}], async (v, c) => { if (n(v.amount) <= 0) return alert('টাকার পরিমাণ দিন');
      if (await q(sb.from('payments').insert({patient_id: p.id, branch_id: branchId, amount: +v.amount, status: adm ? 'approved' : 'pending', created_by: me.id, date: today()})) !== undefined) { c(); toast(adm ? '✅ হিসাবে যোগ হয়েছে' : 'এন্ট্রি হয়েছে, অ্যাডমিন অনুমোদন করবেন'); redo(); } });
    const resetPw = p => modal('নতুন পাসওয়ার্ড: ' + p.name, [{k: 'pw', l: 'নতুন পাসওয়ার্ড (৬+)', t: 'password'}], async (v, c) => { if (await q(sb.rpc('admin_reset_password', {p_id: p.user_id, p_pass: v.pw})) !== undefined) { c(); toast('✅ পাসওয়ার্ড বদলেছে'); } });
    const srch = h('input', {placeholder: '🔍 নাম / ফোন খুঁজুন', style: 'max-width:230px'}), tb = h('div');
    const rows = () => ps.filter(p => (p.name + (p.phone || '')).toLowerCase().includes(srch.value.toLowerCase())).map(p => [
      h('span', {}, h('b', {}, p.name), h('br'), p.phone || 'ফোন নেই', h('br'), (p.package || '') + (p.total_sessions ? ' (' + tk(p.total_sessions) + ' সেশন)' : '')),
      ths && ths.length ? therCell(p) : 'থেরাপিস্ট নেই', ar(sm[p.id]).map(s => PC.sessChip(s, true, redo)),
      adm ? h('span', {}, 'ফি ' + tk(p.fee), h('br'), 'জমা ' + tk(p.paid), h('br'), 'বাকি ' + tk(p.due), p.pending_amt > 0 ? h('div', {}, '⏳ অপেক্ষমাণ ' + tk(p.pending_amt)) : null) : (p.pending_amt > 0 ? '⏳ ' + tk(p.pending_amt) + ' ৳ অপেক্ষমাণ' : ''),
      h('span', {}, btn('+সেশন', () => PC.addSession(p, ths, redo), 'sm'), btn('+টাকা', () => pay(p), 'sm'), btn('📝 Rx', () => PC.rxAdd(p, ths, me), 'sm b2'), btn('📄', () => PC.rxView(p), 'sm'), btn('✏️', () => edit(p), 'sm'), p.user_id ? btn('🔑', () => resetPw(p), 'sm') : null)]);
    const draw = () => tb.replaceChildren(table(['রোগী', 'থেরাপিস্ট', 'সেশন', 'টাকা', ''], rows(), 'কোনো রোগী নেই'));
    srch.oninput = draw;
    box.replaceChildren(h('div', {class: 'row'}, h('b', {}, tk(ps.length) + ' জন রোগী'), srch,
      btn('+ রোগী', () => modal('নতুন রোগী', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল (না থাকলে ফাঁকা)'}, {k: 'th', l: 'প্রথম থেরাপিস্ট', o: thOpts(ths)}, {k: 'pkg', l: 'প্যাকেজ (যেমন: ১ সপ্তাহ)'}, {k: 'total', l: 'মোট সেশন', t: 'number'}, {k: 'fee', l: 'মোট ফি (৳)', t: 'number'}],
        async (v, c) => { if (!v.name) return alert('রোগীর নাম দিন'); if (await q(sb.from('patients').insert({name: v.name, phone: v.phone, branch_id: branchId, therapist_ids: v.th ? [v.th] : [], package: v.pkg, total_sessions: +v.total || 0, fee: +v.fee || 0})) !== undefined) { c(); redo(); } }), 'b2'),
      btn('আজকের সব সম্পন্ন', async () => { if (!ps.length || !confirm('আজকের সব বাকি সেশন "সম্পন্ন" হবে। নিশ্চিত?')) return;
        const r = await q(sb.from('sessions').update({status: 'complete'}).in('patient_id', ps.map(p => p.id)).eq('date', today()).eq('status', 'pending').select('id')); if (r) { toast('✅ ' + tk(r.length) + 'টি সেশন সম্পন্ন'); redo(); } }),
      btn('CSV', () => csv('rogi-' + today(), [['নাম', 'ফোন', 'প্যাকেজ', 'সম্পন্ন', 'অনুপস্থিত'].concat(adm ? ['ফি', 'জমা', 'বাকি'] : [])].concat(ps.map(p => { const s = ar(sm[p.id]);
        return [p.name, p.phone, p.package, s.filter(x => x.status === 'complete').length, s.filter(x => x.status === 'absent').length].concat(adm ? [p.fee, p.paid, p.due] : []); }))), 'sm')),
    h('p', {class: 'sub'}, '🟢 সম্পন্ন  🟡 বাকি  🔴 অনুপস্থিত — সেশনে ক্লিক করে বদলান। প্রতি রোগীতে সর্বোচ্চ ৫ জন থেরাপিস্ট যোগ করা যায়।'), tb); draw();
  }
  mod.patientsAdmin = async (box, me) => {
    const brs = await PC.branches(); if (!brs.length) return void box.replaceChildren(table([], [], 'আগে "সেন্টার" মেনু থেকে একটি সেন্টার যোগ করুন'));
    const area = h('div'), s = h('select', {style: 'width:auto', onchange: () => renderPatients(area, s.value, me)}, brs.map(b => h('option', {value: b.id}, b.name)));
    box.replaceChildren(h('div', {class: 'row'}, 'সেন্টার:', s), area); renderPatients(area, s.value, me);
  };
  mod.patientsBranch = (box, me) => renderPatients(box, me.branch_id, me);

  /* ---------- অ্যাপয়েন্টমেন্ট বোর্ড ---------- */
  const AS = {Requested: ['অনুরোধ', '#f59e0b'], Scheduled: ['নির্ধারিত', '#3b82f6'], Arrived: ['এসেছেন', '#19a974'], Waiting: ['অপেক্ষায়', '#f4a340'], Started: ['চিকিৎসা চলছে', '#8b5cf6'], Completed: ['সম্পন্ন', '#0e9aa7'], Cancelled: ['বাতিল', '#e45454'], NoShow: ['আসেননি', '#94a3b8']};
  const NX = {Requested: 'Scheduled', Scheduled: 'Arrived', Arrived: 'Waiting', Waiting: 'Started', Started: 'Completed'};
  mod.appts = async (box, me) => {
    const adm = me.role === 'admin', brs = adm ? await PC.branches() : []; if (adm && !brs.length) return void box.replaceChildren(table([], [], 'আগে একটি সেন্টার যোগ করুন'));
    let d = today(), br = adm ? brs[0].id : me.branch_id, LAST = [], tn = {};
    const dI = h('input', {type: 'date', value: d, style: 'width:auto', onchange: () => { d = dI.value; run(); }}), res = h('div');
    const bS = adm ? h('select', {style: 'width:auto', onchange: () => { br = bS.value; run(); }}, brs.map(b => h('option', {value: b.id}, b.name))) : null;
    const shift = k => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + k); d = PC.ymd(x); dI.value = d; run(); };
    const set = (x, st, extra) => q(sb.from('appointments').update(Object.assign({status: st}, extra || {})).eq('id', x.id)).then(r => { if (r !== undefined) run(); });
    function card(x) {
      const s = AS[x.status] || AS.Scheduled, fin = ['Completed', 'Cancelled', 'NoShow'].includes(x.status);
      return h('div', {class: 'card acard', style: '--c:' + s[1]}, h('span', {class: 'st'}, s[0]), h('h3', {}, (x.time || '—') + '  ' + (x.name || 'রোগী')),
        h('div', {class: 'sub'}, (x.phone || '') + ' | ' + (tn[x.therapist_id] || 'থেরাপিস্ট নেই') + ' | ' + (x.treatment || '')), h('div', {}, x.walkin ? h('span', {class: 'bd'}, 'ওয়াক-ইন') : null), x.note ? h('p', {class: 'sub'}, x.note) : null,
        fin ? null : h('div', {class: 'row'}, NX[x.status] ? btn('→ ' + AS[NX[x.status]][0], () => set(x, NX[x.status]), 'sm bg') : null,
          btn('সময় বদল', () => modal('রিশিডিউল: ' + x.name, [{k: 'date', l: 'তারিখ', t: 'date', v: x.date}, {k: 'time', l: 'সময়', t: 'time', v: x.time}], async (v, c) => { c(); set(x, 'Scheduled', {date: v.date, time: v.time}); }), 'sm'),
          btn('বাতিল', () => { if (confirm('বাতিল করবেন?')) set(x, 'Cancelled'); }, 'sm br'), x.status === 'Scheduled' ? btn('আসেননি', () => set(x, 'NoShow'), 'sm') : null));
    }
    async function run() {
      if (!res.firstChild) res.append(skeleton());
      const [a, t] = await Promise.all([q(sb.from('appointments').select('*').eq('branch_id', br).eq('date', d).order('time')), q(sb.from('profiles').select('id,name').eq('role', 'therapist').eq('branch_id', br))]);
      if (!a) return; tn = {}; ar(t).forEach(x => { tn[x.id] = x.name; }); LAST = a; const c = s => a.filter(x => x.status === s).length;
      res.replaceChildren(kpi([['📅', 'মোট', tk(a.length)], ['✅', 'এসেছেন', tk(a.filter(x => ['Arrived', 'Waiting', 'Started', 'Completed'].includes(x.status)).length), 'g'], ['⏳', 'অপেক্ষায়', tk(c('Waiting')), 'o'], ['💆', 'চিকিৎসা চলছে', tk(c('Started')), 'p'],
        ['🏁', 'সম্পন্ন', tk(c('Completed'))], ['🚶', 'ওয়াক-ইন', tk(a.filter(x => x.walkin).length)], ['❌', 'বাতিল / আসেননি', tk(c('Cancelled') + c('NoShow')), 'r']]), a.length ? h('div', {class: 'grid'}, a.map(card)) : table([], [], 'এই দিনে কোনো অ্যাপয়েন্টমেন্ট নেই'));
    }
    async function add() {
      const [ps, ths] = await Promise.all([q(sb.from('patients').select('id,name,phone').eq('branch_id', br).order('name')), q(sb.from('profiles').select('id,name').eq('role', 'therapist').eq('status', 'active').eq('branch_id', br))]);
      modal('নতুন অ্যাপয়েন্টমেন্ট', [{k: 'pid', l: 'পুরনো রোগী', o: [['', '— নতুন / ওয়াক-ইন']].concat(ar(ps).map(p => [p.id, p.name]))}, {k: 'name', l: 'নতুন রোগীর নাম'}, {k: 'phone', l: 'মোবাইল'}, {k: 'date', l: 'তারিখ', t: 'date', v: d}, {k: 'time', l: 'সময়', t: 'time'},
        {k: 'tr', l: 'চিকিৎসা', o: TR()}, {k: 'th', l: 'থেরাপিস্ট', o: thOpts(ths)}, {k: 'walk', l: 'ধরন', o: [['0', 'আগে থেকে বুকড'], ['1', 'ওয়াক-ইন']]}],
      async (v, c) => { const old = ar(ps).find(p => p.id === v.pid), name = old ? old.name : v.name; if (!name) return alert('রোগী বাছুন বা নাম লিখুন');
        if (v.th && v.time && v.date === d && LAST.some(x => x.therapist_id === v.th && x.time === v.time && !['Cancelled', 'NoShow'].includes(x.status))) return alert('এই থেরাপিস্টের ওই সময়ে আগে থেকেই অ্যাপয়েন্টমেন্ট আছে');
        if (await q(sb.from('appointments').insert({branch_id: br, patient_id: old ? old.id : null, name, phone: old ? old.phone : v.phone, date: v.date, time: v.time, treatment: v.tr, therapist_id: v.th || null, walkin: v.walk === '1', status: 'Scheduled'})) !== undefined) { c(); toast('✅ যোগ হয়েছে'); run(); } });
    }
    box.replaceChildren(h('div', {class: 'row'}, btn('‹', () => shift(-1)), dI, btn('›', () => shift(1)), btn('আজ', () => { d = today(); dI.value = d; run(); }), bS, btn('+ অ্যাপয়েন্টমেন্ট', add, 'b2')), res);
    const tm = setInterval(() => { if (!box.contains(res)) return clearInterval(tm); if (!document.querySelector('.ov') && !document.hidden) run(); }, 20000); run();
  };
})();
