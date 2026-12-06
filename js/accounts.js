/* অ্যাডমিন: সব অ্যাকাউন্ট – নতুন তৈরি, পাসওয়ার্ড রিসেট, বন্ধ/চালু, এডিট */
(function () {
  const {h, tk, sb, q, modal, table, kpi, skeleton, btn, toast, phoneEmail} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], RL = () => PC.RL, ST = {active: '🟢 চালু', pending: '⏳ অপেক্ষমাণ', blocked: '⛔ বন্ধ'};
  mod.accounts = async (box, me) => {
    const brs = await PC.branches(false), bo = [['', '—']].concat(brs.map(b => [b.id, b.name])); let rows = [];
    const srch = h('input', {placeholder: '🔍 নাম / মোবাইল খুঁজুন', style: 'max-width:240px'}), rsel = h('select', {style: 'width:auto'}, h('option', {value: ''}, 'সব ধরন'), Object.keys(PC.RL).map(k => h('option', {value: k}, PC.RL[k]))), tb = h('div'), sum = h('div');
    async function load() { tb.replaceChildren(skeleton()); rows = ar(await q(sb.from('profiles').select('*,branches(name)').order('created_at', {ascending: false}))); draw(); }
    const act = (fn, msg) => async () => { if (await fn() !== undefined) { if (msg) toast(msg); load(); } };
    const edit = u => modal('এডিট: ' + u.name, [{k: 'name', l: 'নাম', v: u.name}, {k: 'phone', l: 'মোবাইল', v: u.phone}, {k: 'des', l: 'পদবি', v: u.designation}, {k: 'branch', l: 'সেন্টার', o: bo, v: u.branch_id || ''},
      {k: 'role', l: 'ধরন', o: Object.keys(PC.RL).map(k => [k, PC.RL[k]]), v: u.role}], async (v, c) => {
      if (u.id === me.id && v.role !== 'admin') return alert('নিজের অ্যাডমিন ভূমিকা বদলানো যাবে না');
      if (await q(sb.from('profiles').update({name: v.name, phone: v.phone, designation: v.des, branch_id: v.branch || null, role: v.role}).eq('id', u.id)) !== undefined) { c(); load(); } });
    const reset = u => modal('নতুন পাসওয়ার্ড: ' + u.name, [{k: 'pw', l: 'নতুন পাসওয়ার্ড (৬+)', t: 'password'}], async (v, c) => { if (await q(sb.rpc('admin_reset_password', {p_id: u.id, p_pass: v.pw})) !== undefined) { c(); toast('✅ পাসওয়ার্ড বদলেছে'); } });
    function draw() {
      const k = srch.value.toLowerCase(), list = rows.filter(u => (!rsel.value || u.role === rsel.value) && ((u.name || '') + (u.phone || '')).toLowerCase().includes(k));
      sum.replaceChildren(kpi([['👥', 'মোট অ্যাকাউন্ট', tk(rows.length)], ['⏳', 'অপেক্ষমাণ', tk(rows.filter(u => u.status === 'pending').length), 'o'], ['⛔', 'বন্ধ', tk(rows.filter(u => u.status === 'blocked').length), 'r']]));
      tb.replaceChildren(table(['নাম', 'ধরন', 'সেন্টার', 'লগইন / মোবাইল', 'অবস্থা', ''], list.map(u => [u.name, RL()[u.role], u.branches?.name || '—', h('span', {}, u.phone || '—', u.email ? h('div', {class: 'sub'}, u.email) : null), ST[u.status],
        h('span', {}, btn('✏️', () => edit(u), 'sm'), btn('🔑', () => reset(u), 'sm'),
          u.status === 'pending' ? btn('অনুমোদন', act(() => q(sb.rpc('approve_user', {p_id: u.id, p_ok: true})), '✅ অনুমোদিত'), 'sm bg') : null,
          u.id !== me.id ? btn(u.status === 'blocked' ? '✅ চালু' : '⛔ বন্ধ', act(() => q(sb.from('profiles').update({status: u.status === 'blocked' ? 'active' : 'blocked'}).eq('id', u.id))), 'sm') : null)]), 'কোনো অ্যাকাউন্ট নেই'));
    }
    /* নতুন অ্যাকাউন্ট: আলাদা টেম্প ক্লায়েন্ট দিয়ে signUp, তাই অ্যাডমিনের লগইন নষ্ট হয় না */
    const create = () => modal('নতুন অ্যাকাউন্ট তৈরি', [{k: 'role', l: 'ধরন', o: [['branch', 'সেন্টার ম্যানেজার'], ['therapist', 'থেরাপিস্ট'], ['staff', 'স্টাফ'], ['patient', 'রোগী'], ['admin', 'অ্যাডমিন']]}, {k: 'name', l: 'নাম'},
      {k: 'phone', l: 'মোবাইল (১১ ডিজিট)', p: '01XXXXXXXXX'}, {k: 'email', l: 'ইমেইল (ঐচ্ছিক) – দিলে এই ইমেইল দিয়ে লগইন; না দিলে মোবাইল দিয়ে', t: 'email', p: 'name@gmail.com'}, {k: 'branch', l: 'সেন্টার', o: bo}, {k: 'des', l: 'পদবি / যোগ্যতা'}, {k: 'pw', l: 'পাসওয়ার্ড (৬+)', t: 'password'}],
    async (v, c) => {
      if (!v.name || v.phone.replace(/\D/g, '').length < 10 || v.pw.length < 6) return alert('নাম, সঠিক মোবাইল ও ৬+ অক্ষরের পাসওয়ার্ড দিন');
      if (v.role !== 'admin' && !v.branch) return alert('সেন্টার বাছুন');
      const tmp = supabase.createClient(PC.C.supabaseUrl, PC.C.supabaseKey, {auth: {persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'pc-tmp'}});
      if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return alert('সঠিক ইমেইল দিন');
      const em = v.email ? v.email.toLowerCase() : phoneEmail(v.phone);
      const {data, error} = await tmp.auth.signUp({email: em, password: v.pw}); if (PC.fail(error)) return;
      if (!data.user) return alert('অ্যাকাউন্ট তৈরি হয়নি। Supabase-এ "Confirm email" বন্ধ আছে কিনা দেখুন।');
      const r = await sb.from('profiles').insert({id: data.user.id, name: v.name, phone: v.phone, email: v.email ? v.email.toLowerCase() : null, role: v.role, branch_id: v.branch || null, designation: v.role === 'patient' ? null : v.des, status: 'active'}); if (PC.fail(r.error)) return;
      if (v.role === 'patient') await sb.from('patients').insert({name: v.name, phone: v.phone, branch_id: v.branch, user_id: data.user.id});
      c(); toast('✅ অ্যাকাউন্ট তৈরি হয়েছে'); load();
    }, 'তৈরি করুন');
    srch.oninput = draw; rsel.onchange = draw;
    box.replaceChildren(h('div', {class: 'row'}, btn('+ নতুন অ্যাকাউন্ট', create, 'b2'), srch, rsel), sum, tb); load();
  };
})();
