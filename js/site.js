/* ফিজিও কেয়ার – পাবলিক সাইট। ডেটা: Supabase (branches, public_team, reviews, site_content, public_stats)। */
(function () {
  const {h, $, tk, today, okUrl, wa, q, sb, modal, toast} = PC;
  const put = (id, ...k) => { const e = $(id); if (e) k.flat().forEach(x => x && e.append(x)); return e; };
  const txt = (id, t) => { const e = $(id); if (e) e.textContent = t || ''; };
  const hide = id => { const e = $(id); if (e) e.style.display = 'none'; };

  async function boot() {
    const [S, br, team, rev, st, added] = await Promise.all([PC.loadSite(), PC.branches(),
      sb.from('public_team').select('*'), sb.from('reviews').select('name,rating,text').eq('status', 'approved').order('created_at', {ascending: false}).limit(12),
      sb.rpc('public_stats'), sb.rpc('pc_added')]);
    window.BR = br;
    if (PC.C.portalUrl) document.querySelectorAll('[data-portal]').forEach(a => { a.href = PC.C.portalUrl + (a.dataset.portal === 'register' ? '#register' : ''); });
    const safe = f => { try { f(); } catch (e) { console.error(e); } };
    [() => header(S), () => hero(S), () => about(S), () => daily(S), () => cartoons(), () => machines(S), () => centres(S, br), () => teamSec(team.data || []), () => videos(S), () => gallery(S), () => reviews(rev.data || []),
      () => stats(S, st.data, added.data), () => booking(S, br), () => footer(S), () => reveal(), () => spy()].forEach(safe);
  }

  function header(S) {
    txt('bname', S.siteName); document.title = S.siteName;
    if (okUrl(S.logo)) $('bname').before(h('img', {src: S.logo, alt: S.siteName}));
  }
  function hero(S) {
    txt('hchip', S.hero.chip); txt('hText', S.hero.text);
    S.hero.title.split(/<em>|<\/em>/).forEach((p, i) => p && put('hTitle', i % 2 ? h('em', {}, p) : p));
    $('waBtn').href = wa('আসসালামু আলাইকুম, অ্যাপয়েন্টমেন্ট নিতে চাই।');
    txt('dName', S.doctor.name); txt('dTitle', S.doctor.title);
    put('dph', okUrl(S.doctor.photo) ? h('img', {src: S.doctor.photo, alt: S.doctor.name}) : h('div', {style: 'height:100%;display:grid;place-items:center;font-size:5rem'}, '👨‍⚕️'));
  }
  function about(S) {
    txt('aText', S.about);
    if (okUrl(S.aboutPhoto)) put('aPic', h('img', {src: S.aboutPhoto, alt: S.siteName, loading: 'lazy'}));
    (S.services || []).forEach(s => put('svc', h('div', {class: 'card'}, h('div', {class: 'ico'}, s.i), h('h3', {}, s.t), h('p', {}, s.d))));
  }

  /* আজকের টিপস + বিশেষ দিনের শুভেচ্ছা */
  function daily(S) {
    const key = today(), doy = Math.floor((new Date(key) - new Date(key.slice(0, 4) + '-01-01')) / 864e5), tips = S.tips || [];
    if (tips.length) {
      const t = tips[doy % tips.length];
      put('dc', h('div', {class: 'big'}, t[0]), h('div', {}, h('small', {}, 'আজকের টিপস • ' + new Date().toLocaleDateString('bn-BD', {day: 'numeric', month: 'long', timeZone: PC.C.tz})), h('h3', {}, t[1]), h('p', {class: 'sub'}, t[2])));
    } else hide('daily');
    const sp = (S.special || {})[key.slice(5)];
    if (sp) put('greet', h('div', {class: 'gr'}, h('div', {class: 'em'}, sp[0]), h('h2', {}, sp[1]), h('p', {}, sp[2]), h('div', {}, '— ' + S.siteName),
      h('div', {class: 'row'}, h('a', {class: 'btn sm', target: '_blank', rel: 'noopener', href: 'https://wa.me/?text=' + encodeURIComponent(sp[0] + ' ' + sp[1] + '\n' + sp[2] + '\n— ' + S.siteName)}, 'হোয়াটসঅ্যাপে শেয়ার করুন'))));
  }
  function cartoons() {
    const FG = '<svg viewBox="0 0 100 124" class="CLS"><line class="fg-s" x1="18" y1="119" x2="82" y2="119" opacity=".25"/><g class="all"><g class="legL"><line class="fg-s" x1="50" y1="72" x2="44" y2="110"/></g><g class="legR"><line class="fg-s" x1="50" y1="72" x2="56" y2="110"/></g><g class="bd"><line class="fg-s" x1="50" y1="34" x2="50" y2="72"/><g class="armL"><line class="fg-s" x1="50" y1="44" x2="47" y2="72"/></g><g class="armR"><line class="fg-s" x1="50" y1="44" x2="53" y2="72"/></g><g class="hd"><circle class="fh" cx="50" cy="22" r="11"/><circle cx="46" cy="21" r="1.6" fill="#13547f"/><circle cx="54" cy="21" r="1.6" fill="#13547f"/><path class="fg-s" style="stroke-width:2" d="M45 27q5 4 10 0"/></g></g></g></svg>';
    [['a-neck', 'ঘাড়ের স্ট্রেচ', 'ধীরে ডানে-বামে ঘাড় ঘোরান, ১০ বার। ব্যথা বাড়লে থামুন।'], ['a-arms', 'কাঁধ তোলা', 'হাত ধীরে মাথার উপর তুলুন ও নামান, ১০ বার।'],
     ['a-walk', 'প্রতিদিন হাঁটা', 'রোজ ৩০ মিনিট হাঁটা শরীর সচল রাখে।'], ['a-squat', 'বসা ও ওঠা', 'চেয়ারে ধীরে বসুন ও উঠুন, পায়ের শক্তি বাড়ে।']].forEach(x => {
      const d = h('div', {class: 'card', html: FG.replace('CLS', x[0])}); d.append(h('h3', {}, x[1]), h('p', {}, x[2])); put('cart', d);
    });
    put('cart', h('div', {class: 'card'}, h('div', {class: 'brth'}), h('h3', {}, 'গভীর শ্বাস'), h('p', {}, 'বড় হওয়ার সময় শ্বাস নিন, ছোট হওয়ার সময় ছাড়ুন। ৫ বার।')));
  }

  function machines(S) {
    const list = S.machines || []; if (!list.length) return hide('machines');
    list.forEach(m => put('mg', h('div', {class: 'card mc'}, h('div', {class: 'mi'}, okUrl(m.img) ? h('img', {src: m.img, alt: m.n, loading: 'lazy'}) : '⚙️'),
      h('div', {class: 'mb'}, h('h3', {}, m.n), h('p', {class: 'clamp'}, m.use), h('button', {class: 'btn sm more', type: 'button', onclick: () => machineModal(m)}, 'আরও দেখুন')))));
  }
  function machineModal(m) {
    const mo = h('div', {class: 'ov', onclick: e => { if (e.target === mo) mo.remove(); }}, h('div', {class: 'card mdl'},
      okUrl(m.img) ? h('img', {src: m.img, alt: m.n}) : null, h('h3', {}, m.n), h('p', {}, m.use),
      (m.rules || []).length ? h('ul', {}, m.rules.map(r => h('li', {}, r))) : null, h('span', {class: 'tag2'}, 'থেরাপিস্টের তত্ত্বাবধানে'),
      h('div', {class: 'row', style: 'justify-content:center'}, h('button', {class: 'btn', type: 'button', onclick: () => mo.remove()}, '✕ বন্ধ'))));
    document.body.append(mo);
  }

  function centres(S, br) {
    if (!br.length) return hide('centres');
    br.forEach(c => {
      const emb = /maps\/embed/.test(c.map || '') ? c.map : 'https://www.google.com/maps?q=' + encodeURIComponent(c.address || c.name) + '&output=embed';
      const dir = (okUrl(c.map) && !/maps\/embed/.test(c.map)) ? c.map : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address || c.name);
      put('cg', h('div', {class: 'card cc'}, h('h3', {}, c.name), c.address && h('p', {class: 'ad'}, '📍 ' + c.address), c.hours && h('p', {class: 'ad'}, '🕘 ' + c.hours),
        h('iframe', {class: 'cmap', src: emb, loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', title: c.name}),
        h('div', {class: 'row'}, c.phone && h('a', {class: 'btn sm', href: 'tel:' + c.phone.replace(/[^\d+]/g, '')}, '📞 কল'), h('a', {class: 'btn sm', href: dir, target: '_blank', rel: 'noopener'}, '🧭 দিকনির্দেশ'))));
    });
  }
  function teamSec(t) {
    if (!t.length) return hide('team');
    t.forEach(x => put('tg', h('div', {class: 'card tcard'}, h('div', {class: 'tp'}, okUrl(x.photo) ? h('img', {src: x.photo, alt: x.name, loading: 'lazy'}) : '👨‍⚕️'),
      h('h3', {}, x.name), x.qualification && h('small', {}, x.qualification), h('p', {}, x.branch || ''))));
  }

  /* ভিডিও */
  const ytId = u => (String(u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1] || '';
  function embedUrl(u) {
    u = u || ''; const y = ytId(u); if (y) return 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&rel=0';
    const m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/); if (m) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    if (/facebook\.com|fb\.watch/.test(u)) return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false&autoplay=true';
    return '';
  }
  function play(v) {
    const box = h('div', {class: 'vbox'}), s = embedUrl(v.url), m = h('div', {class: 'ov', onclick: e => { if (e.target === m) m.remove(); }});
    if (/\.(mp4|webm)(\?|$)/i.test(v.url || '')) box.append(h('video', {src: v.url, controls: true, autoplay: true, playsinline: true}));
    else if (s) box.append(h('iframe', {src: s, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, title: v.t}));
    else return void window.open(v.url, '_blank', 'noopener');
    m.append(h('div', {class: 'vwrap'}, box, h('div', {class: 'row', style: 'justify-content:center'}, h('button', {class: 'btn', type: 'button', onclick: () => m.remove()}, '✕ বন্ধ'),
      okUrl(v.url) && h('a', {class: 'btn sm', href: v.url, target: '_blank', rel: 'noopener'}, 'আসল লিংকে দেখুন')))); document.body.append(m);
  }
  function videos(S) {
    const list = S.videos || []; if (!list.length) return hide('videos');
    list.forEach(v => { const im = v.img || (ytId(v.url) ? 'https://img.youtube.com/vi/' + ytId(v.url) + '/hqdefault.jpg' : '');
      put('vg', h('div', {class: 'card vc', onclick: () => play(v)}, h('div', {class: 'mi'}, im ? h('img', {src: im, alt: v.t, loading: 'lazy'}) : '🎬', h('span', {class: 'pl'}, '▶')), h('div', {class: 'mb'}, h('h3', {}, v.t)))); });
  }
  function gallery(S) {
    const list = (S.gallery || []).filter(okUrl); if (!list.length) return hide('gallery');
    list.forEach(u => put('gl', h('img', {src: u, alt: 'গ্যালারি', loading: 'lazy', onclick: () => { const m = h('div', {class: 'ov', onclick: () => m.remove()}, h('img', {src: u, style: 'max-width:96%;max-height:92vh;border-radius:14px'})); document.body.append(m); }})));
  }
  function reviews(list) {
    if (!list.length) return put('rg', h('p', {class: 'sub'}, 'এখনো কোনো রিভিউ নেই।'));
    list.forEach(x => put('rg', h('div', {class: 'card rvw'}, h('div', {class: 'stars'}, '★'.repeat(x.rating) + '☆'.repeat(5 - x.rating)), h('p', {}, '“' + x.text + '”'), h('b', {}, x.name))));
  }

  /* সংখ্যায় আমরা: রোগী ও রিকভারি = config.js-এর statBase + নতুন যোগ হওয়া; বাকিগুলো ডাটাবেসের আসল সংখ্যা (না এলে n) */
  function stats(S, real, added) {
    const list = S.stats || []; if (!list.length) return hide('stats'); const els = [];
    list.forEach(s => { if (s.k === 'patients' || s.k === 'recovered') s.n = PC.C.statBase[s.k] + (+(added || {})[s.k] || 0);
      else if (s.k && real && real[s.k] != null && +real[s.k] > 0) s.n = +real[s.k];
      const b = h('b', {}, tk(0) + (s.suf || '')); put('sg', h('div', {class: 'msc'}, b, h('span', {}, s.l))); els.push([b, s]); });
    const run = () => els.forEach(([el, s]) => { const to = +s.n || 0; let t0; const step = t => { t0 = t0 || t; const p = Math.min(1, (t - t0) / 1600); el.textContent = tk(Math.round(to * (1 - Math.pow(1 - p, 3)))) + (s.suf || ''); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { run(); o.disconnect(); } }, {threshold: .25}); o.observe($('stats')); } else run();
  }

  /* বুকিং: bookings টেবিলে জমা (anon insert অনুমোদিত) */
  function done(title, msg, w) {
    const m = h('div', {class: 'ov', onclick: e => { if (e.target === m) m.remove(); }}, h('div', {class: 'card dv'}, h('h3', {}, title), h('p', {class: 'sub', style: 'margin:8px 0 14px'}, msg),
      h('div', {class: 'row', style: 'justify-content:center'}, h('a', {class: 'btn b3', href: wa(w), target: '_blank', rel: 'noopener'}, 'হোয়াটসঅ্যাপে মেসেজ দিন'), h('button', {class: 'btn', type: 'button', onclick: () => m.remove()}, 'বন্ধ'))));
    document.body.append(m);
  }
  const phoneOk = v => v.replace(/\D/g, '').length >= 10;
  function booking(S, br) {
    const bo = br.map(b => [b.name, b.name]), fee = (S.pay || {}).fee || 500;
    $('bkA').onclick = () => {
      const m = modal('📅 অ্যাপয়েন্টমেন্ট নিন', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল', p: '01XXXXXXXXX'}, {k: 'branch', l: 'সেন্টার', o: bo}, {k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'time', l: 'পছন্দের সময়', t: 'time'}, {k: 'problem', l: 'সমস্যা (সংক্ষেপে)'}],
        async (v, close) => {
          if (!v.name || !phoneOk(v.phone)) return alert('নাম ও সঠিক মোবাইল নম্বর দিন');
          const r = await q(sb.from('bookings').insert({type: 'Appointment', name: v.name, phone: v.phone, branch: v.branch, date: v.date || null, time: v.time, problem: v.problem}));
          if (r === undefined) return; close();
          done('✅ অনুরোধ জমা হয়েছে', 'আমরা শীঘ্রই যোগাযোগ করে নিশ্চিত করব।', `আসসালামু আলাইকুম, আমি ${v.name}। ${v.branch}-এ ${v.date} ${v.time} তারিখে অ্যাপয়েন্টমেন্ট নিয়েছি।`);
        }, 'অ্যাপয়েন্টমেন্ট নিন');
      m.firstChild.children[0].after(h('div', {class: 'payinfo'}, '💵 ফি চেম্বারে এসে সরাসরি দিবেন। এখন অনলাইনে কোনো টাকা লাগবে না।'));
    };
    $('bkC').onclick = () => {
      const P = S.pay || {}, m = modal('💬 অনলাইন কনসাল্ট', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল (হোয়াটসঅ্যাপ নম্বর)', p: '01XXXXXXXXX'}, {k: 'problem', l: 'সমস্যা (সংক্ষেপে)'}, {k: 'method', l: 'কোথায় টাকা পাঠিয়েছেন', o: ['bKash', 'Nagad', 'Rocket']}, {k: 'sender', l: 'যে নম্বর থেকে পাঠিয়েছেন'}, {k: 'trx', l: 'TrxID (লেনদেন আইডি)'}],
        async (v, close) => {
          if (!v.name || !phoneOk(v.phone) || !v.trx) return alert('নাম, মোবাইল ও TrxID দিন');
          const r = await q(sb.from('bookings').insert({type: 'Consult', name: v.name, phone: v.phone, problem: v.problem, method: v.method, sender: v.sender, trx: v.trx.toUpperCase(), amount: fee}));
          if (r === undefined) return; close();
          done('✅ পেমেন্ট তথ্য জমা হয়েছে', 'যাচাই হলে হোয়াটসঅ্যাপে কনসাল্ট শুরু হবে।', `আসসালামু আলাইকুম, আমি ${v.name}। অনলাইন কনসাল্টের ফি ${v.method}-এ পাঠিয়েছি। TrxID: ${v.trx.toUpperCase()}`);
        }, 'জমা দিন');
      m.firstChild.children[0].after(h('div', {class: 'payinfo'}, h('b', {}, 'ধাপ ১: টাকা পাঠান'), h('br'), `ফি: ${tk(fee)} ৳ (Send Money)`, h('br'), `bKash: ${P.bkash || ''} | Nagad: ${P.nagad || ''}`, h('br'), h('b', {}, 'ধাপ ২:'), ' নিচে TrxID ও তথ্য দিয়ে জমা দিন'));
    };
  }

  function footer(S) {
    txt('fN', S.siteName); txt('fA', S.footerAbout);
    const c = (window.BR || [])[0]; txt('fC', 'ইমেইল: ' + S.email + (c && c.phone ? ' | ফোন: ' + c.phone : ''));
    $('devB').onclick = () => { const d = S.dev || {}, m = h('div', {class: 'ov', onclick: () => m.remove()}, h('div', {class: 'card dv'}, h('span', {}, d.top), (d.lines || []).map(l => h('b', {}, l)), h('span', {}, d.name), okUrl(d.link) && h('a', {class: 'btn sm', href: d.link, target: '_blank', rel: 'noopener'}, 'যোগাযোগ'))); document.body.append(m); };
  }

  /* স্ক্রল অ্যানিমেশন ও মেনু হাইলাইট */
  function reveal() {
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold: .1}) : null;
    document.querySelectorAll('section .h2,section .card,section .dc,section .gal img').forEach(x => { x.classList.add('rv'); io ? io.observe(x) : x.classList.add('in'); });
  }
  function spy() {
    if (!('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.querySelectorAll('#menu a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), {rootMargin: '-40% 0px -55% 0px'});
    ['about', 'daily', 'machines', 'centres', 'team', 'videos', 'reviews'].forEach(i => $(i) && o.observe($(i)));
  }

  boot();
})();
