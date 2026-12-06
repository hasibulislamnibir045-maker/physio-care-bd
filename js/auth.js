/* ফিজিও কেয়ার – লগইন, রেজিস্ট্রেশন ও পোর্টাল শেল। মডিউলগুলো PC.mod.<নাম> = (box, me) => {...} দিয়ে নিজেদের যোগ করে। */
(function () {
  const {h, $, sb, q, fail, modal, toast, skeleton, phoneEmail, btn} = PC, app = $('app');
  PC.mod = PC.mod || {};
  PC.RL = {admin: 'অ্যাডমিন', branch: 'সেন্টার ম্যানেজার', therapist: 'থেরাপিস্ট', staff: 'স্টাফ', patient: 'রোগী'};
  const RL = PC.RL;

  /* রোল অনুযায়ী মেনু: [আইকন, নাম, মডিউলের নাম] */
  const NAV = {
    admin: [['📊', 'ড্যাশবোর্ড', 'adminDash'], ['📅', 'অ্যাপয়েন্টমেন্ট', 'appts'], ['🟢', 'ডিউটি', 'duty'], ['🧑‍🤝‍🧑', 'রোগী', 'patientsAdmin'], ['👥', 'স্টাফ', 'staff'], ['🔐', 'অ্যাকাউন্ট', 'accounts'],
      ['💼', 'বেতন', 'pay'], ['💸', 'খরচ', 'expenses'], ['✅', 'অনুমোদন', 'approvals'], ['💬', 'বুকিং', 'bookings'], ['⭐', 'রিভিউ', 'reviews'],
      ['🖼', 'সাইট এডিট', 'siteEditor'], ['🏥', 'সেন্টার', 'branches'], ['⚙️', 'সেটিংস', 'settings']],
    branch: [['🏠', 'হোম', 'branchDash'], ['📅', 'অ্যাপয়েন্টমেন্ট', 'appts'], ['🧑‍🤝‍🧑', 'রোগী', 'patientsBranch'], ['👥', 'স্টাফ', 'staff'], ['✅', 'অনুমোদন', 'approvals'], ['💬', 'বুকিং', 'bookings']],
    therapist: [['🏠', 'হোম', 'therDash'], ['🟢', 'ডিউটি', 'myDuty'], ['🧑‍🤝‍🧑', 'আমার রোগী', 'myPatients']],
    staff: [['🟢', 'ডিউটি', 'myDuty']],
    patient: [['🩺', 'চিকিৎসা', 'myCare'], ['📄', 'প্রেসক্রিপশন', 'myRx'], ['⭐', 'রিভিউ', 'myReview']]
  };

  /* ---------- লগইন ---------- */
  function loginView() {
    const p = h('input', {name: 'login', placeholder: 'মোবাইল নম্বর বা ইমেইল', autocomplete: 'username'});
    const w = h('input', {name: 'password', type: 'password', placeholder: 'পাসওয়ার্ড', autocomplete: 'current-password'});
    const b = h('button', {class: 'btn b1', type: 'submit'}, 'লগইন');
    const f = h('form', {class: 'card lbox', novalidate: true},
      h('div', {class: 'logo'}, '🩺'), h('h2', {}, (PC.site.siteName || '') + ' – পোর্টাল'), p, w, b,
      h('button', {class: 'btn', type: 'button', onclick: registerView}, 'নতুন রেজিস্ট্রেশন'),
      h('button', {class: 'btn sm', type: 'button', onclick: forgot}, 'পাসওয়ার্ড ভুলে গেছেন?'),
      h('p', {class: 'sub', style: 'text-align:center'}, 'ইমেইল দিয়ে খুললে ইমেইলে লিংক যাবে। শুধু মোবাইল দিয়ে খুললে সেন্টার বা অ্যাডমিনকে জানান।'),
      h('p', {class: 'back'}, h('a', {href: 'index.html'}, '← ওয়েবসাইটে ফিরুন')));
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (!p.value.trim() || !w.value) { alert('মোবাইল ও পাসওয়ার্ড দিন'); return; }
      b.disabled = true;
      try {
        const {data, error} = await sb.auth.signInWithPassword({email: phoneEmail(p.value), password: w.value});
        if (fail(error)) return;
        const {data: pr} = await sb.from('profiles').select('status').eq('id', data.user.id).maybeSingle();
        if (!pr || pr.status !== 'active') {
          await sb.auth.signOut();
          alert(!pr ? 'প্রোফাইল পাওয়া যায়নি। অ্যাডমিন আপনার প্রোফাইল তৈরি করেননি বা রেজিস্ট্রেশন অসম্পূর্ণ।' : pr.status === 'pending' ? 'আপনার অ্যাকাউন্ট এখনো অনুমোদিত হয়নি।' : 'আপনার অ্যাকাউন্ট বন্ধ আছে। অ্যাডমিনের সাথে যোগাযোগ করুন।');
          return;
        }
        await PC.loadMe(); shell();
      } finally { b.disabled = false; }
    });
    app.replaceChildren(h('div', {class: 'login'}, f));
  }

  function forgot() {
    modal('পাসওয়ার্ড রিসেট', [{k: 'email', l: 'আপনার ইমেইল (যে ইমেইলে অ্যাকাউন্ট খুলেছেন)', t: 'email', p: 'name@gmail.com'}], async (v, close) => {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return alert('সঠিক ইমেইল দিন');
      const {error} = await sb.auth.resetPasswordForEmail(v.email.toLowerCase(), {redirectTo: location.origin + location.pathname});
      if (fail(error)) return; close(); alert('ইমেইলে একটি লিংক পাঠানো হয়েছে (যদি এই ইমেইলে অ্যাকাউন্ট থাকে)। লিংকে ক্লিক করে নতুন পাসওয়ার্ড দিন। না পেলে Spam ফোল্ডার দেখুন।');
    }, 'লিংক পাঠান');
  }
  /* রিসেট লিংকে ক্লিক করে ফিরলে নতুন পাসওয়ার্ড চাওয়া হয় */
  sb.auth.onAuthStateChange(ev => {
    if (ev === 'PASSWORD_RECOVERY') modal('নতুন পাসওয়ার্ড দিন', [{k: 'pw', l: 'নতুন পাসওয়ার্ড (৬+ অক্ষর)', t: 'password'}], async (v, close) => {
      if (v.pw.length < 6) return alert('কমপক্ষে ৬ অক্ষর দিন');
      const {error} = await sb.auth.updateUser({password: v.pw}); if (fail(error)) return;
      close(); toast('✅ পাসওয়ার্ড বদলেছে'); history.replaceState(null, '', location.pathname);
    }, 'সংরক্ষণ');
  });

  /* ---------- রেজিস্ট্রেশন (রোগী / থেরাপিস্ট / স্টাফ) – অনুমোদনের পর লগইন ---------- */
  async function registerView() {
    const br = await PC.branches();
    if (!br.length) return alert('এখনো কোনো সেন্টার যোগ করা হয়নি। অ্যাডমিনের সাথে যোগাযোগ করুন।');
    modal('নতুন রেজিস্ট্রেশন', [{k: 'role', l: 'আমি একজন', o: [['patient', 'রোগী'], ['therapist', 'থেরাপিস্ট'], ['staff', 'স্টাফ']]}, {k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল নম্বর', p: '01XXXXXXXXX'}, {k: 'email', l: 'ইমেইল (ঐচ্ছিক) – দিলে এই ইমেইল দিয়েই লগইন করবেন', t: 'email', p: 'name@gmail.com'},
      {k: 'branch', l: 'সেন্টার', o: br.map(b => [b.id, b.name])}, {k: 'des', l: 'পদবি / যোগ্যতা (থেরাপিস্ট/স্টাফের জন্য, যেমন BPT)'}, {k: 'pw', l: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)', t: 'password'}],
    async (v, close) => {
      if (!v.name || v.phone.replace(/\D/g, '').length < 10) return alert('নাম ও সঠিক মোবাইল নম্বর দিন');
      if (v.pw.length < 6) return alert('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে');
      if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return alert('সঠিক ইমেইল দিন');
      const em = v.email ? v.email.toLowerCase() : phoneEmail(v.phone);
      const {data, error} = await sb.auth.signUp({email: em, password: v.pw});
      if (fail(error)) return;
      if (!data.session) return alert('Supabase-এ Authentication > Providers > Email > "Confirm email" বন্ধ করুন, তারপর আবার চেষ্টা করুন।');
      const r = await sb.from('profiles').insert({id: data.user.id, name: v.name, phone: v.phone, email: v.email ? v.email.toLowerCase() : null, branch_id: v.branch, role: v.role, status: 'pending',
        designation: v.role === 'patient' ? null : v.des, qualification: v.role === 'therapist' ? v.des : null});
      if (fail(r.error)) return;
      close(); await sb.auth.signOut();
      alert('রেজিস্ট্রেশন জমা হয়েছে। অনুমোদনের পর ' + (v.email ? 'আপনার ইমেইল (' + v.email + ')' : 'মোবাইল নম্বর') + ' দিয়ে লগইন করতে পারবেন।');
    }, 'জমা দিন');
  }

  /* ---------- শেল ---------- */
  async function shell() {
    const me = PC.me; let nav = NAV[me.role] || [];
    if (me.role === 'branch' && (await PC.getSetting('duty_approver')) === 'branch') nav = nav.concat([['🟢', 'ডিউটি অনুমোদন', 'dutyApprove']]);
    const menu = h('nav'), title = h('h2'), main = h('main', {id: 'xm'});
    const open = i => {
      [...menu.children].forEach((x, k) => x.classList.toggle('on', k === i));
      const [ic, lb, key] = nav[i]; title.textContent = ic + ' ' + lb;
      const run = async () => {
        const f = PC.mod[key];
        if (!f) return main.replaceChildren(h('div', {class: 'soon'}, h('div', {}, '🛠'), h('p', {}, '"' + lb + '" অংশটি শীঘ্রই আসছে।')));
        try { await f(main, me); } catch (e) { fail(e); }
      };
      main.replaceChildren(skeleton()); PC.refresh = run; run();
    };
    PC.go = key => { const i = nav.findIndex(x => x[2] === key); if (i >= 0) open(i); };
    nav.forEach((n, i) => menu.append(h('button', {type: 'button', onclick: () => open(i)}, h('span', {}, n[0]), h('em', {}, n[1]))));
    app.replaceChildren(h('div', {class: 'shell'},
      h('aside', {class: 'side'}, h('div', {class: 'slogo'}, PC.okUrl(PC.site.logo) ? h('img', {src: PC.site.logo, alt: ''}) : h('span', {}, '🩺'), h('b', {}, PC.site.siteName)), menu,
        h('div', {class: 'sme'}, h('b', {}, me.name), h('br'), RL[me.role] + (me.branches ? ' – ' + me.branches.name : ''))),
      h('div', {class: 'pbody'}, h('header', {class: 'ptop'}, title, h('div', {class: 'row'},
        h('span', {class: 'date'}, new Date().toLocaleDateString('bn-BD', {weekday: 'long', day: 'numeric', month: 'long', timeZone: PC.C.tz})),
        btn('🔑 পাসওয়ার্ড', changePw, 'sm'), btn('🌐 সাইট', () => { location.href = 'index.html'; }, 'sm'), btn('লগআউট', logout, 'sm br'))), main)));
    open(0);
  }
  function changePw() {
    modal('পাসওয়ার্ড বদল', [{k: 'old', l: 'পুরনো পাসওয়ার্ড', t: 'password'}, {k: 'nw', l: 'নতুন পাসওয়ার্ড (৬+ অক্ষর)', t: 'password'}], async (v, close) => {
      if (v.nw.length < 6) return alert('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষর');
      const {data: {user}} = await sb.auth.getUser();
      const a = await sb.auth.signInWithPassword({email: user.email, password: v.old}); if (fail(a.error)) return;
      const r = await sb.auth.updateUser({password: v.nw}); if (fail(r.error)) return;
      close(); toast('✅ পাসওয়ার্ড বদলেছে');
    });
  }
  async function logout() { await sb.auth.signOut(); PC.me = null; PC.refresh = null; loginView(); }

  /* ---------- শুরু ---------- */
  (async function boot() {
    app.replaceChildren(skeleton());
    await PC.loadSite();
    if (await PC.loadMe()) shell(); else { loginView(); if (location.hash === '#register') registerView(); }
  })();
})();
