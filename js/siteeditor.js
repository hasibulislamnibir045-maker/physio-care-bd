/* সাইট এডিটর: ওয়েবসাইটের লেখা, ছবি, ভিডিও, টিপস, সংখ্যা – সব site_content টেবিলে সেভ হয় */
(function () {
  const {h, q, btn, toast, okUrl} = PC, mod = (PC.mod = PC.mod || {});
  const SECS = [
    {t: '⚙️ সাধারণ', type: 'group', f: [['siteName', 'সাইটের নাম'], ['logo', 'লোগো', 'img'], ['whatsapp', 'হোয়াটসঅ্যাপ নম্বর (যেমন 88017XXXXXXXX)'], ['email', 'ইমেইল'], ['footerAbout', 'ফুটারের ছোট লেখা', 'area'], ['statsSub', '"সংখ্যায় আমরা" অংশের লেখা']]},
    {t: '🏠 হিরো', type: 'obj', key: 'hero', f: [['chip', 'ছোট ট্যাগ'], ['title', 'বড় শিরোনাম (<em>শব্দ</em> দিলে রঙিন হবে)'], ['text', 'বর্ণনা', 'area']]},
    {t: '👨‍⚕️ ডাক্তার', type: 'obj', key: 'doctor', f: [['name', 'নাম'], ['title', 'ডিগ্রি / পদবি'], ['photo', 'ছবি', 'img']]},
    {t: 'ℹ️ পরিচিতি', type: 'group', f: [['about', 'আমাদের সম্পর্কে (লেখা)', 'area'], ['aboutPhoto', 'পরিচিতির ছবি', 'img']]},
    {t: '🩺 সেবা', type: 'list', key: 'services', f: [['i', 'আইকন (একটি ইমোজি)'], ['t', 'শিরোনাম'], ['d', 'বর্ণনা', 'area']], nw: {i: '🩺', t: '', d: ''}},
    {t: '⚙️ মেশিন', type: 'list', key: 'machines', f: [['n', 'মেশিনের নাম'], ['img', 'ছবি', 'img'], ['use', 'কী কাজে লাগে', 'area'], ['rules', 'ব্যবহারবিধি (প্রতি লাইনে একটি)', 'lines']], nw: {n: '', img: '', use: '', rules: []}},
    {t: '🎬 ভিডিও', type: 'list', key: 'videos', f: [['t', 'শিরোনাম'], ['url', 'ভিডিও লিংক (YouTube / Facebook / .mp4)'], ['img', 'থাম্বনেইল ছবি', 'img']], nw: {t: '', url: '', img: ''}},
    {t: '🖼 গ্যালারি', type: 'list', key: 'gallery', f: [['u', 'ছবি', 'img']], nw: {u: ''}, to: a => (a || []).map(u => ({u})), from: r => r.map(x => x.u).filter(Boolean)},
    {t: '💡 দৈনিক টিপস', type: 'list', key: 'tips', f: [['i', 'আইকন'], ['t', 'শিরোনাম'], ['d', 'লেখা', 'area']], nw: {i: '💡', t: '', d: ''}, to: a => (a || []).map(x => ({i: x[0], t: x[1], d: x[2]})), from: r => r.map(x => [x.i, x.t, x.d])},
    {t: '🎉 বিশেষ দিন', type: 'list', key: 'special', f: [['d', 'তারিখ (মাস-দিন, যেমন 12-16)'], ['i', 'ইমোজি'], ['t', 'শিরোনাম'], ['m', 'শুভেচ্ছা বার্তা', 'area']], nw: {d: '', i: '🎉', t: '', m: ''},
      to: o => Object.keys(o || {}).map(k => ({d: k, i: o[k][0], t: o[k][1], m: o[k][2]})), from: r => { const o = {}; r.forEach(x => { if (x.d) o[x.d] = [x.i, x.t, x.m]; }); return o; }},
    {t: '📊 সংখ্যা', type: 'list', key: 'stats', f: [['i', 'আইকন'], ['n', 'সংখ্যা', 'num'], ['l', 'লেখা'], ['suf', 'সংখ্যার শেষে চিহ্ন (যেমন +)'], ['k', 'অটো-কী: patients / recovered (সংখ্যা স্থির: ৮০,০০০ ও ৭৫,৫০০ থেকে নিজে বাড়ে), therapists / centres (ডাটাবেস থেকে), ফাঁকা = হাতে লেখা']], nw: {i: '⭐', n: 0, l: '', suf: '', k: ''}},
    {t: '💳 পেমেন্ট', type: 'obj', key: 'pay', f: [['fee', 'অনলাইন কনসাল্ট ফি (টাকা)', 'num'], ['bkash', 'bKash নম্বর'], ['nagad', 'Nagad নম্বর']]},
    {t: '</> ডেভেলপার', type: 'obj', key: 'dev', f: [['top', 'উপরের লেখা'], ['lines', 'মাঝের লাইন (প্রতি লাইনে একটি)', 'lines'], ['name', 'নাম'], ['link', 'যোগাযোগের লিংক']]}
  ];

  function mk(f, v) {
    const t = f[2] || 'text'; let inp;
    if (t === 'area' || t === 'lines') { inp = h('textarea', {rows: t === 'lines' ? 4 : 3}); inp.value = t === 'lines' ? [].concat(v || []).join('\n') : (v ?? ''); }
    else { inp = h('input', {type: t === 'num' ? 'number' : 'text'}); inp.value = v ?? ''; }
    const kids = [h('span', {class: 'fl'}, f[1])];
    if (t === 'img') {
      const pv = h('img', {class: 'fprev', alt: ''}), show = () => { const s = okUrl(inp.value); pv.style.display = s ? 'block' : 'none'; if (s) pv.src = inp.value; };
      inp.oninput = show; show();
      kids.push(h('div', {class: 'row'}, btn('⬆ ছবি আপলোড', async () => { const fl = await PC.pickImage(); if (!fl) return; toast('⏳ আপলোড হচ্ছে...'); const u = await PC.upload(fl, 'site'); if (u) { inp.value = u; show(); toast('✅ আপলোড হয়েছে'); } }, 'sm'), h('small', {class: 'sub'}, 'অথবা লিংক বসান ↓')), inp, pv);
    } else kids.push(inp);
    return {el: h('div', {class: 'fe'}, kids), get: () => { const x = inp.value.trim(); if (t === 'lines') return x ? x.split('\n').map(s => s.trim()).filter(Boolean) : []; if (t === 'num') return Number(x) || 0; return x; }};
  }
  async function save(key, val) {
    if (await PC.saveContent(key, val) === undefined) return false;
    PC.site[key] = val; try { const c = JSON.parse(localStorage.getItem('pcSite') || '{}'); c[key] = val; localStorage.setItem('pcSite', JSON.stringify(c)); } catch (e) {}
    return true;
  }
  const done = () => toast('✅ সংরক্ষিত! ওয়েবসাইট রিফ্রেশ করলে নতুন রূপ দেখা যাবে');
  const nz = o => Object.keys(o).some(k => Array.isArray(o[k]) ? o[k].length : (o[k] !== '' && o[k] != null && o[k] !== 0));

  function listEd(area, s) {
    const st = s.to ? s.to(PC.site[s.key]) : JSON.parse(JSON.stringify(PC.site[s.key] || [])); let ms = [];
    const sync = () => ms.forEach((r, i) => { const o = {}; r.forEach((m, j) => { o[s.f[j][0]] = m.get(); }); st[i] = o; });
    const mv = (i, d) => { sync(); const j = i + d; [st[i], st[j]] = [st[j], st[i]]; draw(); };
    function draw() {
      area.replaceChildren(); ms = [];
      st.forEach((o, i) => {
        const r = s.f.map(f => mk(f, o[f[0]])); ms.push(r);
        area.append(h('div', {class: 'card fcard'}, h('div', {class: 'row'}, h('b', {}, '#' + (i + 1)), i > 0 ? btn('↑', () => mv(i, -1), 'sm') : null, i < st.length - 1 ? btn('↓', () => mv(i, 1), 'sm') : null,
          btn('✕ মুছুন', () => { if (confirm('মুছে ফেলবেন?')) { sync(); st.splice(i, 1); draw(); } }, 'sm br')), r.map(m => m.el)));
      });
      area.append(h('div', {class: 'row'}, btn('+ নতুন যোগ করুন', () => { sync(); st.push(JSON.parse(JSON.stringify(s.nw))); draw(); }, 'sm'),
        btn('💾 সংরক্ষণ', async () => { sync(); const rows = st.filter(nz); if (await save(s.key, s.from ? s.from(rows) : rows)) done(); }, 'b2')));
    }
    draw();
  }
  mod.siteEditor = box => {
    const area = h('div'), nav = h('div', {class: 'row snav'});
    SECS.forEach((s, i) => nav.append(btn(s.t, () => show(i), 'sm')));
    box.replaceChildren(h('p', {class: 'sub'}, 'এখান থেকে ওয়েবসাইটের সব লেখা, ছবি ও ভিডিও বদলান। "সংরক্ষণ" চাপলেই সাইটে চলে যাবে। ছবি আপলোড করলে Supabase Storage-এ জমা হয়।'), nav, area);
    function show(i) {
      const s = SECS[i]; area.replaceChildren(); [...nav.children].forEach((b, k) => b.classList.toggle('on', k === i));
      if (s.type === 'list') return listEd(area, s);
      const base = s.type === 'obj' ? (PC.site[s.key] || {}) : PC.site, ms = s.f.map(f => mk(f, base[f[0]]));
      ms.forEach(m => area.append(m.el));
      area.append(btn('💾 সংরক্ষণ', async () => {
        if (s.type === 'obj') { const val = Object.assign({}, PC.site[s.key] || {}); ms.forEach((m, j) => { val[s.f[j][0]] = m.get(); }); if (await save(s.key, val)) done(); }
        else { let ok = true; for (let j = 0; j < ms.length; j++) ok = (await save(s.f[j][0], ms[j].get())) && ok; if (ok) done(); }
      }, 'b2'));
    }
    show(0);
  };
})();
