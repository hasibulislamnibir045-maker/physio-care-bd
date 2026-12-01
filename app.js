/* ফিজিও কেয়ার বাংলাদেশ - app.js (config.js আগে লোড হতে হবে) */
(function () {
  var C = CONFIG, tok = sessionStorage.getItem('tk'), me = JSON.parse(sessionStorage.getItem('me') || 'null'), BR = C.centres.map(function (c) { return c.name; });
  var $ = function (i) { return document.getElementById(i); };
  function h(t, a, c) {
    var e = document.createElement(t);
    for (var k in (a || {})) { if (k.slice(0, 2) == 'on' || k == 'value') e[k] = a[k]; else if (k == 'class') e.className = a[k]; else e.setAttribute(k, a[k]); }
    [].concat(c == null ? [] : c).forEach(function (x) { if (x == null) return; e.appendChild(typeof x == 'object' ? x : document.createTextNode(String(x))); });
    return e;
  }
  var ok = function (u) { return /^https?:\/\//i.test(u || '') ? u : ''; };
  var wa = function (m) { return 'https://wa.me/' + C.whatsapp.replace(/\D/g, '') + (m ? '?text=' + encodeURIComponent(m) : ''); };
  var today = function () { return new Date().toLocaleDateString('en-CA', {timeZone: 'Asia/Dhaka'}); };
  var tk = function (n) { return Number(n || 0).toLocaleString('bn-BD'); };

  /* ---------- public page ---------- */
  $('bname').textContent = C.siteName; $('fN').textContent = C.siteName; $('fA').textContent = C.footerAbout;
  if (ok(C.logo)) $('bname').parentNode.insertBefore(h('img', {src: C.logo, alt: C.siteName}), $('bname'));
  $('hchip').textContent = C.hero.chip; $('hText').textContent = C.hero.text;
  C.hero.title.split(/<em>|<\/em>/).forEach(function (p, i) { if (p) $('hTitle').appendChild(i % 2 ? h('em', {}, p) : document.createTextNode(p)); });
  $('waBtn').href = wa('আসসালামু আলাইকুম, অ্যাপয়েন্টমেন্ট নিতে চাই।');
  $('dName').textContent = C.doctor.name; $('dTitle').textContent = C.doctor.title;
  if (ok(C.doctor.photo)) $('dph').appendChild(h('img', {src: C.doctor.photo, alt: C.doctor.name}));
  $('aText').textContent = C.about;
  if (ok(C.aboutPhoto)) {
    var at = $('aText'), abox = h('div', {class: 'abt'}), apic = h('div', {class: 'abp'}, h('img', {src: C.aboutPhoto, alt: C.siteName, loading: 'lazy'}));
    at.parentNode.insertBefore(abox, at); abox.appendChild(at); abox.appendChild(apic);
  }
  C.services.forEach(function (s) { $('svc').appendChild(h('div', {class: 'card'}, [h('div', {class: 'ico'}, s.i), h('h3', {}, s.t), h('p', {}, s.d)])); });
  C.machines.forEach(function (m) {
    $('mg').appendChild(h('div', {class: 'card mc'}, [h('div', {class: 'mi'}, ok(m.img) ? h('img', {src: m.img, alt: m.n, loading: 'lazy'}) : '⚙️'),
      h('div', {class: 'mb2'}, [h('h3', {}, m.n), h('p', {}, m.use), h('ul', {}, m.rules.map(function (r) { return h('li', {}, r); })), h('span', {class: 'tag2'}, 'থেরাপিস্টের তত্ত্বাবধানে')])]));
  });
  C.centres.forEach(function (c) {
    var isEmb = /maps\/embed/.test(c.map || '');
    var q = (!isEmb && c.map) || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.address));
    var emb = isEmb ? c.map : 'https://www.google.com/maps?q=' + encodeURIComponent(c.address) + '&output=embed';
    $('cg').appendChild(h('div', {class: 'card cc'}, [h('h3', {}, c.name), h('p', {class: 'ad'}, '📍 ' + c.address), c.hours ? h('p', {class: 'ad'}, '🕘 ' + c.hours) : null,
      h('iframe', {class: 'cmap', src: emb, loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade', title: c.name}),
      h('div', {class: 'row2'}, [c.phone ? h('a', {class: 'btn sm', href: 'tel:' + c.phone.replace(/[^\d+]/g, '')}, '📞 কল') : null, h('a', {class: 'btn sm', href: q, target: '_blank', rel: 'noopener'}, '🧭 দিকনির্দেশ')])]));
  });
  $('fC').textContent = 'ইমেইল: ' + C.email + (C.centres[0] && C.centres[0].phone ? ' | ফোন: ' + C.centres[0].phone : '');

  /* ---------- daily tip, greeting, cartoons, developer ---------- */
  var key = today(), doy = Math.floor((new Date(key) - new Date(key.slice(0, 4) + '-01-01')) / 864e5), tip = C.tips[doy % C.tips.length];
  $('dc').appendChild(h('div', {class: 'big'}, tip[0]));
  $('dc').appendChild(h('div', {}, [h('small', {}, 'আজকের টিপস • ' + new Date().toLocaleDateString('bn-BD', {day: 'numeric', month: 'long', timeZone: 'Asia/Dhaka'})), h('h3', {}, tip[1]), h('p', {style: 'color:var(--muted)'}, tip[2])]));
  var sp = C.special[key] || C.special[key.slice(5)];
  if (sp) {
    $('greet').appendChild(h('div', {class: 'gr'}, [h('div', {class: 'em'}, sp[0]), h('h2', {}, sp[1]), h('p', {}, sp[2]), h('div', {}, '— ' + C.siteName),
      h('div', {class: 'row2'}, h('a', {class: 'btn sm', target: '_blank', rel: 'noopener', href: 'https://wa.me/?text=' + encodeURIComponent(sp[0] + ' ' + sp[1] + '\n' + sp[2] + '\n— ' + C.siteName)}, 'হোয়াটসঅ্যাপে শেয়ার করুন'))]));
  }
  var FG = '<svg viewBox="0 0 100 124" class="CLS"><line class="fg-s" x1="18" y1="119" x2="82" y2="119" opacity=".25"/><g class="all"><g class="legL"><line class="fg-s" x1="50" y1="72" x2="44" y2="110"/></g><g class="legR"><line class="fg-s" x1="50" y1="72" x2="56" y2="110"/></g><g class="bd"><line class="fg-s" x1="50" y1="34" x2="50" y2="72"/><g class="armL"><line class="fg-s" x1="50" y1="44" x2="47" y2="72"/></g><g class="armR"><line class="fg-s" x1="50" y1="44" x2="53" y2="72"/></g><g class="hd"><circle class="fh" cx="50" cy="22" r="11"/><circle cx="46" cy="21" r="1.6" fill="#13547f"/><circle cx="54" cy="21" r="1.6" fill="#13547f"/><path class="fg-s" style="stroke-width:2" d="M45 27q5 4 10 0"/></g></g></g></svg>';
  [['a-neck', 'ঘাড়ের স্ট্রেচ', 'ধীরে ডানে-বামে ঘাড় ঘোরান, ১০ বার। ব্যথা বাড়লে থামুন।'], ['a-arms', 'কাঁধ তোলা', 'হাত ধীরে মাথার উপর তুলুন ও নামান, ১০ বার।'], ['a-walk', 'প্রতিদিন হাঁটা', 'রোজ ৩০ মিনিট হাঁটা শরীর সচল রাখে।'], ['a-squat', 'বসা ও ওঠা', 'চেয়ারে ধীরে বসুন ও উঠুন, পায়ের শক্তি বাড়ে।']].forEach(function (x) {
    var d = h('div', {class: 'card'}); d.innerHTML = FG.replace('CLS', x[0]); d.appendChild(h('h3', {}, x[1])); d.appendChild(h('p', {}, x[2])); $('cart').appendChild(d);
  });
  $('cart').appendChild(h('div', {class: 'card'}, [h('div', {class: 'brth'}), h('h3', {}, 'গভীর শ্বাস'), h('p', {}, 'বড় হওয়ার সময় শ্বাস নিন, ছোট হওয়ার সময় ছাড়ুন। ৫ বার।')]));
  $('devB').onclick = function () {
    var m = h('div', {class: 'ov', onclick: function () { m.remove(); }}, h('div', {class: 'card dv'}, [h('span', {}, C.dev.top)].concat(C.dev.lines.map(function (l) { return h('b', {}, l); }), [h('span', {}, C.dev.name), ok(C.dev.link) ? h('a', {class: 'btn sm', href: C.dev.link, target: '_blank', rel: 'noopener'}, 'যোগাযোগ') : null])));
    document.body.appendChild(m);
  };

  /* ---------- api ---------- */
  var pend = 0;
  function bar(d) {
    pend += d; var l = $('ld'); if (!l) { l = h('div', {id: 'ld'}); document.body.appendChild(l); }
    l.style.opacity = 1; l.style.width = pend > 0 ? '75%' : '100%';
    if (pend <= 0) setTimeout(function () { if (!pend) { l.style.opacity = 0; l.style.width = '0'; } }, 450);
  }
  function toast(m) { var t = $('tst'); if (!t) { t = h('div', {id: 'tst'}); document.body.appendChild(t); } t.textContent = m; t.className = 'on'; setTimeout(function () { t.className = ''; }, 2300); }
  function post(a, d) { d = d || {}; d.action = a; d.token = tok; bar(1); return fetch(C.api, {method: 'POST', body: JSON.stringify(d)}).then(function (r) { bar(-1); return r.json(); }, function (e) { bar(-1); throw e; }); }
  function call(a, d) {
    if (!C.api) { alert('CONFIG.api-তে Apps Script URL বসানো হয়নি'); return Promise.reject(); }
    return post(a, d).then(function (r) {
      if (r.error == 'auth') { out(); alert('আবার লগইন করুন'); return Promise.reject(); }
      if (r.error) { alert(r.error); return Promise.reject(); }
      return r;
    }, function () { alert('নেটওয়ার্ক সমস্যা'); return Promise.reject(); });
  }
  if (C.api) post('branches').then(function (r) { if (r.branches) BR = r.branches; }).catch(function () {});

  /* ---------- helpers ---------- */
  function modal(title, fields, go, btn) {
    var inp = {}, f = h('form', {}, [h('h3', {}, title)]);
    fields.forEach(function (x) {
      var i = x.o ? h('select', {}, x.o.map(function (o) { o = [].concat(o); return h('option', {value: o[0]}, o[1] || o[0]); })) : h('input', {type: x.t || 'text', placeholder: x.p || ''});
      if (x.v) i.value = x.v; inp[x.k] = i; f.appendChild(h('label', {}, [x.l, i]));
    });
    var m = h('div', {class: 'ov'}, f);
    f.appendChild(h('div', {class: 'row2'}, [h('button', {class: 'btn b2', type: 'submit'}, btn || 'সংরক্ষণ'), h('button', {class: 'btn', type: 'button', onclick: function () { m.remove(); }}, 'বাতিল')]));
    f.onsubmit = function (e) { e.preventDefault(); var v = {}; for (var k in inp) v[k] = inp[k].value.trim(); go(v, function () { m.remove(); }); };
    document.body.appendChild(m);
  }
  function table(head, body) { return h('div', {class: 'tw'}, h('table', {}, [h('thead', {}, h('tr', {}, head.map(function (x) { return h('th', {}, x); }))), h('tbody', {}, body)])); }
  function csv(name, data) {
    var t = '\ufeff' + data.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    var a = h('a', {href: URL.createObjectURL(new Blob([t], {type: 'text/csv'})), download: name + '.csv'}); document.body.appendChild(a); a.click(); a.remove();
  }
  var COL = ['#0e9aa7', '#ff7a59', '#13547f', '#8bc34a', '#9b59b6', '#f1c40f'];
  function pie(items, title) {
    var NS = 'http://www.w3.org/2000/svg', tot = items.reduce(function (s, x) { return s + x.v; }, 0), svg = document.createElementNS(NS, 'svg'), lg = h('div', {class: 'lg'});
    svg.setAttribute('viewBox', '-1 -1 2 2'); svg.setAttribute('width', 190); svg.setAttribute('height', 190); var a0 = 0;
    items.forEach(function (x, i) {
      var c = COL[i % COL.length], p = document.createElementNS(NS, tot && x.v == tot ? 'circle' : 'path');
      if (tot && x.v == tot) { p.setAttribute('r', 1); } else if (x.v > 0) {
        var a1 = a0 + x.v / tot * 2 * Math.PI, big = a1 - a0 > Math.PI ? 1 : 0;
        p.setAttribute('d', 'M0 0L' + Math.cos(a0) + ' ' + Math.sin(a0) + 'A1 1 0 ' + big + ' 1 ' + Math.cos(a1) + ' ' + Math.sin(a1) + 'Z'); a0 = a1;
      }
      p.setAttribute('fill', c); svg.appendChild(p);
      lg.appendChild(h('span', {}, [h('i', {style: 'background:' + c}), x.l + ': ' + x.v.toLocaleString('bn-BD') + (tot ? ' (' + Math.round(x.v / tot * 100) + '%)' : '')]));
    });
    if (!tot) svg.appendChild(h('circle', {r: 1, fill: '#e3eef1'}));
    return h('div', {class: 'card'}, [h('h3', {}, title), h('div', {class: 'pies'}, [svg, lg])]);
  }

  /* ---------- auth ---------- */
  function saveMe(r) { tok = r.token; me = r.user; sessionStorage.setItem('tk', tok); sessionStorage.setItem('me', JSON.stringify(me)); }
  function out() { tok = null; me = null; sessionStorage.clear(); $('portal').style.display = 'none'; document.body.style.overflow = ''; authBtns(); }
  function login() { modal('লগইন', [{k: 'login', l: 'ফোন বা ইমেইল'}, {k: 'password', l: 'পাসওয়ার্ড', t: 'password'}], function (v, close) { call('login', v).then(function (r) { saveMe(r); close(); authBtns(); openPortal(); }); }, 'লগইন'); }
  function regPatient() { modal('রোগী রেজিস্ট্রেশন', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল', p: '01XXXXXXXXX'}, {k: 'branch', l: 'সেন্টার', o: BR}, {k: 'password', l: 'পাসওয়ার্ড (৬+ অক্ষর)', t: 'password'}], function (v, close) { call('registerPatient', v).then(function (r) { close(); alert(r.msg); }); }, 'জমা দিন'); }
  function regTher() {
    modal('থেরাপিস্ট রেজিস্ট্রেশন', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল'}, {k: 'email', l: 'ইমেইল', t: 'email'}, {k: 'branch', l: 'সেন্টার', o: BR}, {k: 'nid', l: 'NID / আইডি নম্বর'}, {k: 'address', l: 'ঠিকানা'}, {k: 'qualification', l: 'যোগ্যতা (BPT/MPT ইত্যাদি)'}, {k: 'photo', l: 'ছবির লিংক (ঐচ্ছিক)'}, {k: 'password', l: 'পাসওয়ার্ড (৬+ অক্ষর)', t: 'password'}],
      function (v, close) { call('registerTherapist', v).then(function (r) { close(); alert(r.msg); }); }, 'জমা দিন');
  }
  function authBtns() {
    var b = $('authBtns'); b.textContent = '';
    if (me) { b.appendChild(h('button', {class: 'btn b1 sm', type: 'button', onclick: openPortal}, 'ড্যাশবোর্ড')); }
    else { b.appendChild(h('button', {class: 'btn b1 sm', type: 'button', onclick: login}, 'লগইন')); }
  }
  $('logB').onclick = login; $('regP').onclick = regPatient; $('regT').onclick = regTher;
  $('pOut').onclick = out; $('pX').onclick = function () { $('portal').style.display = 'none'; document.body.style.overflow = ''; };
  $('pPw').onclick = function () { modal('পাসওয়ার্ড বদল', [{k: 'old', l: 'পুরনো', t: 'password'}, {k: 'nw', l: 'নতুন (৬+ অক্ষর)', t: 'password'}], function (v, c) { call('changePassword', v).then(function () { c(); alert('পাসওয়ার্ড বদলেছে'); }); }); };

  /* ---------- portal ---------- */
  var RL = {admin: 'মেইন অ্যাডমিন', branch: 'সেন্টার', therapist: 'থেরাপিস্ট', patient: 'রোগী'};
  function openPortal() {
    if (!me) return login();
    $('portal').style.display = 'block'; document.body.style.overflow = 'hidden';
    $('pName').textContent = me.name + ' (' + RL[me.role] + (me.branch ? ' – ' + me.branch : '') + ')';
    var T = {
      admin: [['সারসংক্ষেপ', overview], ['অনুমোদন', approvals], ['সেন্টার শিট', adminSheet], ['থেরাপিস্ট ও বেতন', therapists], ['মাসিক হিসাব', statement], ['সেন্টার অ্যাকাউন্ট', branchUsers], ['রিভিউ', reviewsAdm], ['বুকিং', bookingsTab]],
      branch: [['রোগী শিট', function (b) { sheet(b, me.branch); }], ['অনুমোদন', approvals], ['বুকিং', bookingsTab]],
      therapist: [['আমার রোগী', myPatients], ['আমার ডিউটি ও বেতন', myDuty]], patient: [['আমার চিকিৎসা', myDash], ['রিভিউ দিন', myReview]]}[me.role];
    var tb = $('ptabs'); tb.textContent = '';
    T.forEach(function (t, i) { var bt = h('button', {class: 'btn', type: 'button', onclick: function () { sel(i); }}, t[0]); tb.appendChild(bt); });
    function sel(i) { [].forEach.call(tb.children, function (x, k) { x.classList.toggle('on', k == i); }); var b = $('pc'); b.textContent = 'লোড হচ্ছে...'; T[i][1](b); }
    sel(0);
  }
  function chip(s, can, redo) {
    return h('button', {class: 'cp ' + s.color, type: 'button', title: s.status, onclick: function () {
      if (!can) return;
      modal('সেশন: ' + s.date + ' ' + s.treatment, [{k: 'status', l: 'অবস্থা', o: [['Complete', 'সম্পন্ন'], ['Absent', 'অনুপস্থিত'], ['Pending', 'বাকি']], v: s.status}], function (v, c) { call('markSession', {id: s.id, status: v.status}).then(function () { c(); redo(); }); });
    }}, s.date.slice(5) + (s.time ? ' ' + s.time : '') + ' ' + s.treatment);
  }

  /* একজন রোগীর সর্বোচ্চ ৫ জন থেরাপিস্ট: ছোট চিপ + "+ যোগ" ড্রপডাউন
     therapistId "id1,id2,id3" ফরম্যাটে সেভ হয় */
  function therCell(p, ths, tn) {
    var ids = String(p.therapistId || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 5);
    var box = h('div', {class: 'tchips'});
    function save() { call('assignTherapist', {patientId: p.id, therapistId: ids.join(',')}).then(function () { p.therapistId = ids.join(','); toast('✅ সংরক্ষিত'); draw(); }, function () { draw(); }); }
    function draw() {
      box.textContent = '';
      ids.forEach(function (id, i) {
        box.appendChild(h('span', {class: 'tch'}, [(i + 1) + '. ' + (tn[id] || '?'), h('button', {type: 'button', title: 'সরান', onclick: function () { ids.splice(i, 1); save(); }}, '×')]));
      });
      if (ids.length < 5) {
        var s = h('select', {class: 'tadd', onchange: function () { if (s.value) { ids.push(s.value); save(); } }},
          [h('option', {value: ''}, '+ যোগ')].concat(ths.filter(function (t) { return ids.indexOf(t.id) < 0; }).map(function (t) { return h('option', {value: t.id}, t.name); })));
        box.appendChild(s);
      }
    }
    draw(); return box;
  }

  function sheet(box, branch) {
    if (!branch) { box.textContent = 'সেন্টার বেছে নিন'; return; }
    box.textContent = 'লোড হচ্ছে...'; var adm = me.role == 'admin', redo = function () { sheet(box, branch); };
    Promise.all([call('branchSheet', {branch: branch}), call('branchTherapists', {branch: branch})]).then(function (rr) {
      var ps = rr[0], ths = rr[1].therapists || [], tn = {};
      var topt = [['', '— থেরাপিস্ট নেই']].concat(ths.map(function (t) { tn[t.id] = t.name; return [t.id, t.name + (t.qualification ? ' (' + t.qualification + ')' : '')]; }));
      var tnames = function (p) { return String(p.therapistId || '').split(',').map(function (i) { return tn[i.trim()] || ''; }).filter(Boolean).join(' + '); };
      box.textContent = '';
      box.appendChild(h('div', {class: 'row2 noprint'}, [
        h('b', {}, branch + ' – ' + ps.length + ' জন রোগী'),
        h('button', {class: 'btn b2 sm', type: 'button', onclick: function () {
          modal('নতুন রোগী', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল (না থাকলে ফাঁকা)'}, {k: 'password', l: 'পাসওয়ার্ড (ফোন থাকলে)', t: 'password'}, {k: 'therapistId', l: 'প্রথম থেরাপিস্ট (পরে আরও যোগ করা যাবে)', o: topt}, {k: 'package', l: 'প্যাকেজ (যেমন: ১ সপ্তাহ)'}, {k: 'total', l: 'মোট সেশন', t: 'number'}, {k: 'fee', l: 'মোট ফি (টাকা)', t: 'number'}],
            function (v, c) { v.branch = branch; call('addPatient', v).then(function () { c(); redo(); }); }); }}, '+ রোগী'),
        h('button', {class: 'btn b1 sm', type: 'button', onclick: function () { if (confirm('আজকের সব বাকি সেশন "সম্পন্ন" হবে। নিশ্চিত?')) call('completeDay', {branch: branch, date: today()}).then(function (r) { alert(r.done + 'টি সেশন সম্পন্ন'); redo(); }); }}, 'আজকের সব সম্পন্ন'),
        h('button', {class: 'btn sm', type: 'button', onclick: function () { window.print(); }}, '🖨 প্রিন্ট'),
        h('button', {class: 'btn sm', type: 'button', onclick: function () {
          var cnt = function (p, st) { return p.sessions.filter(function (s) { return s.status == st; }).length; };
          csv('sheet-' + branch + '-' + today(), [['নাম', 'ফোন', 'থেরাপিস্ট', 'প্যাকেজ', 'সম্পন্ন', 'অনুপস্থিত'].concat(adm ? ['ফি', 'জমা', 'বাকি'] : [])].concat(ps.map(function (p) { return [p.name, p.phone, tnames(p), p.package, cnt(p, 'Complete'), cnt(p, 'Absent')].concat(adm ? [p.fee, p.paid, p.due] : []); }))); }}, 'CSV')]));
      box.appendChild(h('p', {class: 'sub', style: 'margin:0'}, '🟢 সম্পন্ন  🟡 বাকি  🔴 অনুপস্থিত (সেশনে ক্লিক করে বদলান)। প্রতি রোগীতে সর্বোচ্চ ৫ জন থেরাপিস্ট যোগ করা যায় — × চাপলে সরবে।'));
      box.appendChild(table(adm ? ['রোগী', 'থেরাপিস্ট', 'সেশন', 'টাকা', ''] : ['রোগী', 'থেরাপিস্ট', 'সেশন', ''], ps.map(function (p) {
        var cells = [
          h('td', {}, [h('b', {}, p.name), h('br'), p.phone || 'ফোন নেই', h('br'), p.package + (p.total ? ' (' + tk(p.total) + ' সেশন)' : '')]),
          h('td', {}, ths.length ? therCell(p, ths, tn) : 'থেরাপিস্ট নেই'),
          h('td', {}, p.sessions.map(function (s) { return chip(s, true, redo); }))];
        if (adm) cells.push(h('td', {}, ['ফি ' + tk(p.fee), h('br'), 'জমা ' + tk(p.paid), h('br'), 'বাকি ' + tk(p.due), p.pending ? h('div', {}, '⏳ অপেক্ষমাণ ' + tk(p.pending)) : null]));
        cells.push(h('td', {class: 'noprint'}, [
          h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('সেশন যোগ: ' + p.name, [{k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'time', l: 'সময়', t: 'time'}, {k: 'treatment', l: 'চিকিৎসা'}], function (v, c) { v.patientId = p.id; call('addSession', v).then(function () { c(); redo(); }); }); }}, '+সেশন'),
          h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('টাকা জমার এন্ট্রি: ' + p.name, [{k: 'amount', l: 'পরিমাণ (টাকা)', t: 'number'}], function (v, c) { v.patientId = p.id; call('addPayment', v).then(function () { c(); alert(adm ? 'হিসাবে যোগ হয়েছে' : 'এন্ট্রি হয়েছে। অ্যাডমিন অনুমোদন করবেন।'); redo(); }); }); }}, '+টাকা')]));
        return h('tr', {}, cells);
      })));
    }, function () { box.textContent = 'লোড করা যায়নি। '; box.appendChild(h('button', {class: 'btn sm', type: 'button', onclick: redo}, 'আবার চেষ্টা করুন')); });
  }
  function adminSheet(box) {
    box.textContent = ''; var area = h('div'), s = h('select', {onchange: function () { area.textContent = 'লোড হচ্ছে...'; sheet(area, s.value); }}, BR.map(function (b) { return h('option', {value: b}, b); }));
    box.appendChild(h('div', {class: 'row2'}, ['সেন্টার:', s])); box.appendChild(area); sheet(area, s.value);
  }
  function approvals(box) {
    call('pending').then(function (r) {
      box.textContent = ''; var redo = function () { approvals(box); }, act = function (a, id, rej) { return h('button', {class: 'btn sm ' + (rej ? '' : 'b2'), type: 'button', onclick: function () { call(a, {id: id, reject: rej}).then(redo); }}, rej ? 'বাতিল' : 'অনুমোদন'); };
      box.appendChild(h('h3', {}, 'নতুন অ্যাকাউন্ট (' + r.users.length + ')'));
      box.appendChild(table(['নাম', 'ধরন', 'যোগাযোগ', 'তথ্য', ''], r.users.map(function (u) {
        var i = u.info || {};
        return h('tr', {}, [u.name, RL[u.role] + ' – ' + u.branch, [u.phone, u.email].filter(Boolean).join(' / '), [i.nid && 'NID: ' + i.nid, i.address, i.qualification, i.photo && ok(i.photo) ? h('a', {href: i.photo, target: '_blank', rel: 'noopener'}, 'ছবি') : null].filter(Boolean).map(function (x) { return h('div', {}, x); }), h('span', {}, [act('approveUser', u.id), act('approveUser', u.id, true)])].map(function (x) { return h('td', {}, x); }));
      })));
      if (me.role != 'admin') return;
      box.appendChild(h('h3', {}, 'টাকা জমা (' + r.payments.length + ')'));
      box.appendChild(table(['তারিখ', 'সেন্টার', 'রোগী', 'টাকা', ''], r.payments.map(function (p) { return h('tr', {}, [p.date, p.branch, p.patient, tk(p.amount), h('span', {}, [act('approvePayment', p.id), act('approvePayment', p.id, true)])].map(function (x) { return h('td', {}, x); })); })));
      box.appendChild(h('h3', {}, 'থেরাপিস্টের ডিউটি (' + r.hours.length + ')'));
      box.appendChild(table(['তারিখ', 'থেরাপিস্ট', 'ঘণ্টা', ''], r.hours.map(function (x) { return h('tr', {}, [x.date, x.name, x.hours, h('span', {}, [act('approveHours', x.id), act('approveHours', x.id, true)])].map(function (y) { return h('td', {}, y); })); })));
    });
  }
  function overview(box) {
    box.textContent = ''; var res = h('div'), t = today(), d = new Date(); d.setDate(d.getDate() - 6);
    var P = {'আজ': [t, t], 'শেষ ৭ দিন': [d.toLocaleDateString('en-CA', {timeZone: 'Asia/Dhaka'}), t], 'এই মাস': [t.slice(0, 8) + '01', t], 'সব': ['', '']};
    function run(k) {
      call('report', {from: P[k][0], to: P[k][1]}).then(function (rp) {
        res.textContent = ''; var tot = rp.reduce(function (s, x) { return s + x.income; }, 0);
        res.appendChild(h('div', {class: 'kp'}, [['মোট আয় (অনুমোদিত)', tk(tot) + ' ৳'], ['সম্পন্ন সেশন', tk(rp.reduce(function (s, x) { return s + x.complete; }, 0))], ['অনুপস্থিত', tk(rp.reduce(function (s, x) { return s + x.absent; }, 0))]].map(function (x) { return h('div', {}, [h('b', {}, x[1]), h('span', {}, x[0])]); })));
        res.appendChild(h('div', {class: 'pies'}, [pie(rp.map(function (x) { return {l: x.branch, v: x.income}; }), 'সেন্টারভিত্তিক আয়'), pie(rp.map(function (x) { return {l: x.branch, v: x.complete}; }), 'সম্পন্ন সেশন তুলনা')]));
        res.appendChild(table(['সেন্টার', 'আয়', 'সম্পন্ন', 'অনুপস্থিত', 'বাকি'], rp.map(function (x) { return h('tr', {}, [x.branch, tk(x.income), tk(x.complete), tk(x.absent), tk(x.pending)].map(function (y) { return h('td', {}, y); })); })));
        res.appendChild(h('button', {class: 'btn sm', type: 'button', onclick: function () { csv('report-' + k, [['সেন্টার', 'আয়', 'সম্পন্ন', 'অনুপস্থিত', 'বাকি']].concat(rp.map(function (x) { return [x.branch, x.income, x.complete, x.absent, x.pending]; }))); }}, 'CSV ডাউনলোড'));
      });
    }
    box.appendChild(h('div', {class: 'row2'}, Object.keys(P).map(function (k) { return h('button', {class: 'btn sm', type: 'button', onclick: function () { run(k); }}, k); })));
    box.appendChild(res); run('এই মাস');
  }
  function therapists(box) {
    box.textContent = ''; var res = h('div'), m = h('input', {type: 'month', value: today().slice(0, 7), onchange: run});
    function run() {
      call('salaryReport', {month: m.value}).then(function (rs) {
        res.textContent = ''; var tot = rs.reduce(function (s, x) { return s + x.payable; }, 0);
        res.appendChild(h('p', {}, 'এই মাসে মোট প্রদেয় বেতন: ' + tk(tot) + ' ৳'));
        res.appendChild(table(['থেরাপিস্ট', 'নির্ধারিত বেতন', 'নির্ধারিত ঘণ্টা', 'ডিউটি (দিন/ঘণ্টা)', 'ঘাটতি ঘণ্টা', 'প্রদেয়', 'পরিশোধিত', ''], rs.map(function (x) {
          var s = h('input', {type: 'number', value: x.fixed}), q = h('input', {type: 'number', value: x.reqHours}), i = x.info || {};
          return h('tr', {}, [h('td', {}, [h('b', {}, x.name), h('br'), x.branch, h('br'), x.phone, i.nid ? h('div', {}, 'NID: ' + i.nid) : null, i.qualification ? h('div', {}, i.qualification) : null]), h('td', {}, s), h('td', {}, q), h('td', {}, tk(x.dutyDays) + ' দিন / ' + tk(x.workedHours) + ' ঘণ্টা'), h('td', {}, tk(x.missedHours)), h('td', {}, h('b', {}, tk(x.payable) + ' ৳')), h('td', {}, tk(x.paid) + ' ৳'),
            h('td', {}, [h('button', {class: 'btn sm b2', type: 'button', onclick: function () { call('setSalary', {id: x.id, salary: s.value, reqHours: q.value}).then(run); }}, 'সংরক্ষণ'), h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('বেতন পরিশোধ: ' + x.name, [{k: 'amount', l: 'টাকা', t: 'number', v: String(Math.max(0, x.payable - x.paid))}], function (v, c) { call('paySalary', {userId: x.id, month: m.value, amount: v.amount}).then(function () { c(); run(); }); }); }}, 'পরিশোধ')])]);
        })));
        res.appendChild(h('button', {class: 'btn sm', type: 'button', onclick: function () { csv('salary-' + m.value, [['নাম', 'সেন্টার', 'নির্ধারিত', 'নির্ধারিত ঘণ্টা', 'কাজের ঘণ্টা', 'ঘাটতি', 'প্রদেয়']].concat(rs.map(function (x) { return [x.name, x.branch, x.fixed, x.reqHours, x.workedHours, x.missedHours, x.payable]; }))); }}, 'CSV'));
      });
    }
    box.appendChild(h('div', {class: 'row2'}, ['মাস:', m])); box.appendChild(res); run();
  }
  function statement(box) {
    box.textContent = ''; var res = h('div'), m = h('input', {type: 'month', value: today().slice(0, 7), onchange: run});
    function run() {
      call('statement', {month: m.value}).then(function (r) {
        res.textContent = '';
        res.appendChild(h('h2', {class: 'h2'}, C.siteName + ' – মাসিক হিসাব (' + r.month + ')'));
        var t = r.branches.reduce(function (a, b) { return {i: a.i + b.income, p: a.p + b.salaryPayable, d: a.d + b.salaryPaid}; }, {i: 0, p: 0, d: 0});
        res.appendChild(h('div', {class: 'kp'}, [['মোট আয়', t.i], ['বেতন প্রদেয়', t.p], ['বেতন পরিশোধিত', t.d], ['নিট (আয় − প্রদেয় বেতন)', t.i - t.p]].map(function (x) { return h('div', {}, [h('b', {}, tk(x[1]) + ' ৳'), h('span', {}, x[0])]); })));
        r.branches.forEach(function (b) {
          res.appendChild(h('h3', {style: 'margin-top:22px'}, b.branch + ' – এই মাসের আয় ' + tk(b.income) + ' ৳'));
          res.appendChild(table(['রোগী', 'মোট ফি', 'এই মাসে জমা', 'মোট জমা', 'বাকি', 'সম্পন্ন', 'অনুপস্থিত'], b.patients.map(function (p) { return h('tr', {}, [p.name, tk(p.fee), tk(p.paidMonth), tk(p.paid), tk(p.due), tk(p.complete), tk(p.absent)].map(function (x) { return h('td', {}, x); })); })));
          res.appendChild(table(['থেরাপিস্ট', 'নির্ধারিত বেতন', 'ঘণ্টা (কাজ/নির্ধারিত)', 'ঘাটতি', 'প্রদেয়', 'পরিশোধিত', 'বাকি'], b.therapists.map(function (x) { return h('tr', {}, [x.name, tk(x.fixed), tk(x.workedHours) + '/' + tk(x.reqHours), tk(x.missedHours), tk(x.payable), tk(x.paid), tk(x.payable - x.paid)].map(function (y) { return h('td', {}, y); })); })));
          res.appendChild(h('p', {}, 'নিট (আয় − প্রদেয় বেতন): ' + tk(b.income - b.salaryPayable) + ' ৳'));
        });
        res.appendChild(h('p', {class: 'sub'}, 'প্রস্তুতের তারিখ: ' + today()));
      });
    }
    box.appendChild(h('div', {class: 'row2 noprint'}, ['মাস:', m, h('button', {class: 'btn b1 sm', type: 'button', onclick: function () { window.print(); }}, '🖨 প্রিন্ট / PDF সেভ')]));
    box.appendChild(res); run();
  }
  function branchUsers(box) {
    call('userList').then(function (r) {
      box.textContent = ''; var redo = function () { branchUsers(box); };
      box.appendChild(h('p', {class: 'sub'}, 'সেন্টার ও থেরাপিস্টের অ্যাকাউন্ট এখান থেকে নিয়ন্ত্রণ করুন। লগইন না হলে 🔑 রিসেট দিয়ে নতুন পাসওয়ার্ড দিন।'));
      box.appendChild(h('button', {class: 'btn b2', type: 'button', onclick: function () { modal('সেন্টার অ্যাকাউন্ট', [{k: 'name', l: 'নাম'}, {k: 'branch', l: 'সেন্টার', o: BR}, {k: 'phone', l: 'মোবাইল (১১ ডিজিট)'}, {k: 'email', l: 'ইমেইল (ঐচ্ছিক)', t: 'email'}, {k: 'password', l: 'পাসওয়ার্ড (৬+)', t: 'password'}], function (v, c) { call('addBranchUser', v).then(function () { c(); toast('✅ তৈরি হয়েছে'); redo(); }); }); }}, '+ নতুন সেন্টার অ্যাকাউন্ট'));
      box.appendChild(table(['নাম', 'ধরন', 'সেন্টার', 'লগইন', 'অবস্থা', ''], r.users.map(function (u) {
        return h('tr', {}, [u.name, RL[u.role], u.branch, [u.phone, u.email].filter(Boolean).join(' / ') || '—', u.status == 'Active' ? '🟢 চালু' : u.status == 'Pending' ? '⏳ অপেক্ষমাণ' : '⛔ বন্ধ', h('span', {}, [
          h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('নতুন পাসওয়ার্ড: ' + u.name, [{k: 'password', l: 'নতুন পাসওয়ার্ড (৬+)', t: 'password'}], function (v, c) { call('resetPass', {id: u.id, password: v.password}).then(function () { c(); toast('✅ পাসওয়ার্ড বদলেছে'); }); }); }}, '🔑 রিসেট'),
          u.status == 'Pending' ? null : h('button', {class: 'btn sm', type: 'button', onclick: function () { call('setUserStatus', {id: u.id, status: u.status == 'Active' ? 'Blocked' : 'Active'}).then(redo); }}, u.status == 'Active' ? '⛔ বন্ধ করুন' : '✅ চালু করুন')])].map(function (x) { return h('td', {}, x); }));
      })));
    });
  }
  function myDuty(box) {
    var m = h('input', {type: 'month', value: today().slice(0, 7), onchange: run}), res = h('div');
    var ft = function (ms) { return ms ? new Date(+ms).toLocaleTimeString('bn-BD', {timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit'}) : '—'; };
    var ST = {Approved: '✅ অনুমোদিত', Pending: '⏳ অপেক্ষমাণ', Rejected: '❌ বাতিল', Open: '🟢 চলছে'};
    function run() {
      call('mySalary', {month: m.value}).then(function (r) {
        res.textContent = ''; var open = r.logs.filter(function (l) { return l.status == 'Open'; })[0];
        res.appendChild(h('div', {class: 'row2'}, open ? [h('b', {}, '🟢 ডিউটি চলছে (শুরু ' + ft(open.start) + ')'), h('button', {class: 'btn b2', type: 'button', onclick: function () { call('checkOut').then(function (x) { alert('ডিউটি শেষ। মোট ' + x.hours + ' ঘণ্টা। অ্যাডমিন অনুমোদন করলে বেতনে গণনা হবে।'); run(); }); }}, '⏹ ডিউটি শেষ')]
          : [h('button', {class: 'btn b1', type: 'button', onclick: function () { call('checkIn').then(run); }}, '▶ ডিউটি শুরু')]));
        res.appendChild(h('div', {class: 'kp'}, [['মাসিক বেতন', tk(r.fixed) + ' ৳'], ['নির্ধারিত ঘণ্টা', tk(r.reqHours)], ['অনুমোদিত ঘণ্টা', tk(r.workedHours)], ['ডিউটি দিন', tk(r.dutyDays)], ['ঘাটতি ঘণ্টা', tk(r.missedHours)], ['প্রদেয় বেতন', tk(r.payable) + ' ৳']].map(function (x) { return h('div', {}, [h('b', {}, x[1]), h('span', {}, x[0])]); })));
        res.appendChild(h('p', {class: 'sub'}, 'ডিউটি শুরু/শেষ বাটনে সময় নিজে থেকে লেখা হয়। শুধু অ্যাডমিন-অনুমোদিত ঘণ্টা বেতনে গণনা হয়।'));
        res.appendChild(table(['তারিখ', 'শুরু', 'শেষ', 'ঘণ্টা', 'অবস্থা'], r.logs.map(function (l) { return h('tr', {}, [l.date, ft(l.start), ft(l.end), l.hours, ST[l.status] || l.status].map(function (x) { return h('td', {}, x); })); })));
      });
    }
    box.textContent = '';
    box.appendChild(h('div', {class: 'row2'}, ['মাস:', m, h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('ম্যানুয়াল ডিউটি (বাটন চাপতে ভুলে গেলে)', [{k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'hours', l: 'কত ঘণ্টা', t: 'number'}], function (v, c) { call('logHours', v).then(function () { c(); alert('অ্যাডমিন অনুমোদন করলে গণনায় আসবে'); run(); }); }); }}, '+ ম্যানুয়াল জমা')]));
    box.appendChild(res); run();
  }
  function myDash(box) {
    call('myDashboard').then(function (r) {
      box.textContent = '';
      box.appendChild(h('div', {class: 'kp'}, [['থেরাপিস্ট', r.therapist || '—'], ['প্যাকেজ', r.package || '—'], ['মোট সেশন', tk(r.total)], ['সম্পন্ন', tk(r.done)], ['বাকি সেশন', tk(r.remaining)]].map(function (x) { return h('div', {}, [h('b', {}, x[1]), h('span', {}, x[0])]); })));
      var list = function (t, a) { box.appendChild(h('h3', {style: 'margin-top:16px'}, t)); box.appendChild(a.length ? h('div', {}, a.map(function (s) { return chip(s, false); })) : h('p', {class: 'sub'}, 'কিছু নেই')); };
      list('আজকের চিকিৎসা', r.today); list('আসন্ন সেশন', r.upcoming); list('সব সেশন', r.all);
    });
  }
  function myPatients(box) {
    box.textContent = 'লোড হচ্ছে...'; var redo = function () { myPatients(box); };
    call('therapistPatients').then(function (r) {
      var ps = r.patients; box.textContent = '';
      box.appendChild(h('div', {class: 'kp'}, [['আমার রোগী', tk(ps.length)], ['আজকের সেশন', tk(r.todayCount)], ['আজ সম্পন্ন', tk(r.todayDone)]].map(function (x) { return h('div', {}, [h('b', {}, x[1]), h('span', {}, x[0])]); })));
      if (!ps.length) { box.appendChild(h('p', {class: 'sub'}, 'সেন্টার এখনো আপনাকে কোনো রোগী দেয়নি।')); return; }
      box.appendChild(h('p', {class: 'sub', style: 'margin:0'}, '🟢 সম্পন্ন  🟡 বাকি  🔴 অনুপস্থিত (সেশনে ক্লিক করে বদলান)'));
      box.appendChild(table(['রোগী', 'সেশন', ''], ps.map(function (p) {
        return h('tr', {}, [
          h('td', {}, [h('b', {}, p.name), h('br'), p.phone || 'ফোন নেই', h('br'), p.branch + ' | ' + (p.package || '')]),
          h('td', {}, p.sessions.map(function (s) { return chip(s, true, redo); })),
          h('td', {}, h('button', {class: 'btn sm', type: 'button', onclick: function () { modal('সেশন যোগ: ' + p.name, [{k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'time', l: 'সময়', t: 'time'}, {k: 'treatment', l: 'চিকিৎসা'}], function (v, c) { v.patientId = p.id; call('addSession', v).then(function () { c(); redo(); }); }); }}, '+সেশন'))]);
      })));
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.btn,.cp') : null; if (b) { b.classList.add('clk'); setTimeout(function () { b.classList.remove('clk'); }, 650); } }, true);

  /* ---------- menu click feedback + scroll spy ---------- */
  function mark(id) { [].forEach.call(document.querySelectorAll('nav.menu a'), function (x) { x.classList.toggle('on', x.getAttribute('href') == '/#' + id); }); }
  [].forEach.call(document.querySelectorAll('nav.menu a[href^="/#"]'), function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(2), s = $(id);
      if (!s || s.style.display == 'none') return;
      e.preventDefault(); s.scrollIntoView({behavior: 'smooth'}); history.replaceState(null, '', '#' + id); mark(id);
      s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); toast('✔ ' + a.textContent);
    });
  });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); }); }, {rootMargin: '-40% 0px -55% 0px'});
    ['about', 'machines', 'centres', 'articles', 'team', 'videos', 'reviews'].forEach(function (i) { var s = $(i); if (s) spy.observe(s); });
  }

  authBtns();
  /* ---------- reveal animation ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {threshold: .1}) : null;
  function reveal() {
    [].forEach.call(document.querySelectorAll('section .h2,section .card,section .dc,section .gal img'), function (x) {
      if (x.classList.contains('rv')) return; x.classList.add('rv'); if (io) io.observe(x); else x.classList.add('in');
    });
  }

  /* ---------- সংখ্যায় আমরা (counter) ---------- */
  var statEls = [];
  function drawStats() {
    var sg = $('sg'); if (!sg || !C.stats || !C.stats.length) { if ($('stats')) $('stats').style.display = 'none'; return; }
    $('stSub').textContent = C.statsSub || '';
    C.stats.forEach(function (s) {
      var num = h('b', {}, tk(0) + (s.suf || ''));
      sg.appendChild(h('div', {class: 'sc'}, [h('div', {class: 'si'}, s.i), num, h('span', {}, s.l)]));
      statEls.push({el: num, s: s});
    });
  }
  function runCount(o) {
    var to = +o.s.n || 0, t0 = null, dur = 1600;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); o.el.textContent = tk(Math.round(to * e)) + (o.s.suf || ''); if (p < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  function startStats() {
    var sec = $('stats'); if (!sec || sec.style.display == 'none') return;
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { statEls.forEach(runCount); so.disconnect(); } }); }, {threshold: .25});
      so.observe(sec);
    } else statEls.forEach(runCount);
  }
  drawStats();
  /* API থেকে আসল সংখ্যা এলে হাতে লেখা সংখ্যা বদলে যাবে; না এলে হাতে লেখাই থাকবে */
  if (C.api) {
    post('stats').then(function (r) {
      var d = (r && r.stats) || null;
      if (d) C.stats.forEach(function (s, i) { if (s.k && d[s.k] != null && !isNaN(+d[s.k])) { s.n = +d[s.k]; } });
    }).catch(function () {}).then(startStats);
  } else startStats();

  /* ---------- video, gallery ---------- */
  function ytId(u) { var m = (u || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; }
  function embedUrl(u) {
    u = u || ''; var y = ytId(u); if (y) return 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&rel=0';
    var m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/); if (m) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    if (/facebook\.com|fb\.watch/.test(u)) return 'https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(u) + '&show_text=false&autoplay=true';
    return '';
  }
  function playVideo(v) {
    var m = h('div', {class: 'ov', onclick: function (e) { if (e.target == m) m.remove(); }}), box = h('div', {class: 'vbox'}), s = embedUrl(v.url);
    if (/\.(mp4|webm)(\?|$)/i.test(v.url || '')) box.appendChild(h('video', {src: v.url, controls: '', autoplay: '', playsinline: ''}));
    else if (s) box.appendChild(h('iframe', {src: s, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: '', title: v.t}));
    else { window.open(v.url, '_blank'); return; }
    m.appendChild(h('div', {class: 'vwrap'}, [box, h('div', {class: 'row2', style: 'justify-content:center'}, [h('button', {class: 'btn', type: 'button', onclick: function () { m.remove(); }}, '✕ বন্ধ'), ok(v.url) ? h('a', {class: 'btn sm', href: v.url, target: '_blank', rel: 'noopener'}, 'আসল লিংকে দেখুন') : null])]));
    document.body.appendChild(m);
  }
  (C.videos || []).forEach(function (v) {
    var im = v.img || (ytId(v.url) ? 'https://img.youtube.com/vi/' + ytId(v.url) + '/hqdefault.jpg' : '');
    $('vg').appendChild(h('div', {class: 'card mc vc', onclick: function () { playVideo(v); }}, [h('div', {class: 'mi'}, [im ? h('img', {src: im, alt: v.t, loading: 'lazy'}) : '🎬', h('span', {class: 'pl'}, '▶')]), h('div', {class: 'mb2'}, h('h3', {}, v.t))]));
  });
  (C.gallery || []).forEach(function (u) {
    $('gl').appendChild(h('img', {src: u, alt: 'gallery', loading: 'lazy', onclick: function () {
      var m = h('div', {class: 'ov', onclick: function () { m.remove(); }}, h('img', {src: u, style: 'max-width:96%;max-height:92vh;border-radius:14px'})); document.body.appendChild(m); }}));
  });
  if (!(C.videos || []).length) $('videos').style.display = 'none';
  if (!(C.gallery || []).length) $('gallery').style.display = 'none';

  /* ---------- therapists + reviews (Google Sheet theke) ---------- */
  if (C.api) {
    post('team').then(function (r) {
      var t = r.team || []; if (!t.length) { $('team').style.display = 'none'; return; }
      t.forEach(function (x) {
        $('tg').appendChild(h('div', {class: 'card tcard'}, [h('div', {class: 'tp'}, ok(x.photo) ? h('img', {src: x.photo, alt: x.name, loading: 'lazy'}) : '👨‍⚕️'),
          h('div', {class: 'tb'}, [h('h3', {}, x.name), x.qualification ? h('small', {}, x.qualification) : null, h('p', {}, x.branch)])]));
      }); reveal();
    }).catch(function () { $('team').style.display = 'none'; });
    post('reviews').then(function (r) {
      var v = r.reviews || []; if (!v.length) { $('rg').appendChild(h('p', {class: 'sub'}, 'এখনো কোনো রিভিউ নেই।')); return; }
      v.forEach(function (x) {
        $('rg').appendChild(h('div', {class: 'card rvw'}, [h('div', {class: 'stars'}, '★'.repeat(x.rating) + '☆'.repeat(5 - x.rating)), h('p', {}, '“' + x.text + '”'), h('b', {}, x.name)]));
      }); reveal();
    }).catch(function () { $('reviews').style.display = 'none'; });
  } else { $('team').style.display = 'none'; $('reviews').style.display = 'none'; }
  reveal();

  /* ---------- review tabs ---------- */
  function myReview(box) {
    box.textContent = '';
    var st = h('select', {}, [5, 4, 3, 2, 1].map(function (n) { return h('option', {value: String(n)}, '★'.repeat(n) + ' (' + n + ')'); })), tx = h('textarea', {rows: 4, placeholder: 'আপনার অভিজ্ঞতা লিখুন'});
    box.appendChild(h('div', {class: 'card', style: 'max-width:520px'}, [h('h3', {}, 'আপনার রিভিউ'), st, tx,
      h('button', {class: 'btn b2', type: 'button', style: 'margin-top:10px', onclick: function () { call('addReview', {rating: st.value, text: tx.value}).then(function (r) { alert(r.msg); tx.value = ''; }); }}, 'জমা দিন')]));
  }
  function reviewsAdm(box) {
    call('allReviews').then(function (rs) {
      box.textContent = ''; var redo = function () { reviewsAdm(box); };
      box.appendChild(table(['তারিখ', 'নাম', 'রেটিং', 'রিভিউ', 'অবস্থা', ''], rs.map(function (x) {
        return h('tr', {}, [x.date, x.name + ' (' + x.branch + ')', '★'.repeat(+x.rating), x.text, x.status, h('span', {}, [
          h('button', {class: 'btn sm b2', type: 'button', onclick: function () { call('approveReview', {id: x.id}).then(redo); }}, 'অনুমোদন'),
          h('button', {class: 'btn sm', type: 'button', onclick: function () { call('approveReview', {id: x.id, reject: true}).then(redo); }}, 'বাতিল')])].map(function (y) { return h('td', {}, y); }));
      })));
    });
  }

  /* ---------- booking ---------- */
  var P = C.pay || {fee: 500};
  function done(title, msg, wmsg) {
    var m = h('div', {class: 'ov', onclick: function (e) { if (e.target == m) m.remove(); }}, h('div', {class: 'card dv'}, [h('h3', {}, title), h('p', {style: 'color:var(--muted);margin:8px 0 14px'}, msg),
      h('div', {class: 'row2', style: 'justify-content:center'}, [h('a', {class: 'btn b3', href: wa(wmsg), target: '_blank', rel: 'noopener'}, 'হোয়াটসঅ্যাপে মেসেজ দিন'), h('button', {class: 'btn', type: 'button', onclick: function () { m.remove(); }}, 'বন্ধ')])]));
    document.body.appendChild(m);
  }
  $('bkA').onclick = function () {
    modal('📅 অ্যাপয়েন্টমেন্ট নিন', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল', p: '01XXXXXXXXX'}, {k: 'branch', l: 'সেন্টার', o: BR}, {k: 'date', l: 'তারিখ', t: 'date', v: today()}, {k: 'time', l: 'পছন্দের সময়', t: 'time'}, {k: 'problem', l: 'সমস্যা (সংক্ষেপে)'}],
      function (v, close) {
        v.type = 'Appointment';
        call('book', v).then(function (r) { close(); done('✅ অনুরোধ জমা হয়েছে', r.msg, 'আসসালামু আলাইকুম, আমি ' + v.name + '। ' + v.branch + '-এ ' + v.date + ' ' + v.time + ' তারিখে অ্যাপয়েন্টমেন্ট নিয়েছি।'); });
      }, 'অ্যাপয়েন্টমেন্ট নিন');
    var f = document.querySelector('.ov form');
    f.insertBefore(h('div', {class: 'disc payinfo'}, '💵 ফি চেম্বারে এসে সরাসরি দিবেন। এখন অনলাইনে কোনো টাকা লাগবে না।'), f.children[1]);
  };
  $('bkC').onclick = function () {
    modal('💬 অনলাইন কনসাল্ট', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল (হোয়াটসঅ্যাপ নম্বর)', p: '01XXXXXXXXX'}, {k: 'problem', l: 'সমস্যা (সংক্ষেপে)'}, {k: 'method', l: 'কোথায় টাকা পাঠিয়েছেন', o: ['bKash', 'Nagad', 'Rocket']}, {k: 'sender', l: 'যে নম্বর থেকে পাঠিয়েছেন', p: '01XXXXXXXXX'}, {k: 'trx', l: 'TrxID (লেনদেন আইডি)'}],
      function (v, close) {
        v.type = 'Consult';
        call('book', v).then(function (r) { close(); done('✅ পেমেন্ট তথ্য জমা হয়েছে', r.msg, 'আসসালামু আলাইকুম, আমি ' + v.name + '। অনলাইন কনসাল্টের ফি ' + v.method + '-এ পাঠিয়েছি। TrxID: ' + v.trx.toUpperCase()); });
      }, 'জমা দিন');
    var f = document.querySelector('.ov form');
    f.insertBefore(h('div', {class: 'disc payinfo'}, [h('b', {}, 'ধাপ ১: টাকা পাঠান'), h('br'), 'ফি: ' + tk(P.fee) + ' ৳ (Send Money)', h('br'), 'bKash: ' + (P.bkash || '') + '  |  Nagad: ' + (P.nagad || ''), h('br'), h('b', {}, 'ধাপ ২:'), ' নিচে TrxID ও তথ্য দিয়ে জমা দিন', h('br'), h('b', {}, 'ধাপ ৩:'), ' পেমেন্ট যাচাই হলে হোয়াটসঅ্যাপে অনলাইনে কনসাল্ট (কল/চ্যাট)']), f.children[1]);
  };
  var BST = {Pending: '⏳ অপেক্ষমাণ', Confirmed: '✅ নিশ্চিত', Paid: '✅ পেমেন্ট ঠিক', Done: '✔ সম্পন্ন', Rejected: '❌ বাতিল'};
  function bookingsTab(box) {
    call('bookings').then(function (rs) {
      box.textContent = ''; var redo = function () { bookingsTab(box); };
      var act = function (x, st, lb, cls) { return h('button', {class: 'btn sm ' + (cls || ''), type: 'button', onclick: function () { call('setBooking', {id: x.id, status: st}).then(redo); }}, lb); };
      box.appendChild(h('p', {class: 'sub'}, 'কনসাল্ট: নিজের bKash/Nagad অ্যাপে TrxID ও টাকা মিলিয়ে তবেই "পেমেন্ট ঠিক" চাপুন, তারপর হোয়াটসঅ্যাপে কথা বলুন।'));
      box.appendChild(table(['তারিখ', 'ধরন', 'রোগী', 'তথ্য', 'অবস্থা', ''], rs.map(function (x) {
        var isC = x.type == 'Consult';
        var info = isC ? [x.method + ' | পাঠিয়েছেন: ' + x.sender, h('br'), 'TrxID: ' + x.trx + ' | ' + tk(x.amount) + ' ৳', h('br'), x.problem]
                       : [x.branch + ' | ' + x.date + ' ' + x.time, h('br'), x.problem, h('br'), 'ফি: চেম্বারে'];
        var btns = [h('a', {class: 'btn sm b3', href: 'https://wa.me/88' + x.phone.replace(/\D/g, ''), target: '_blank', rel: 'noopener'}, 'WhatsApp')];
        if (x.status == 'Pending') btns.push(isC ? act(x, 'Paid', 'পেমেন্ট ঠিক', 'b2') : act(x, 'Confirmed', 'নিশ্চিত', 'b2'));
        if (x.status != 'Done' && x.status != 'Rejected') btns.push(act(x, 'Done', 'সম্পন্ন'), act(x, 'Rejected', 'বাতিল'));
        return h('tr', {}, [x.created, isC ? '💬 কনসাল্ট' : '📅 অ্যাপয়েন্টমেন্ট', x.name + ' (' + x.phone + ')', info, BST[x.status] || x.status, h('span', {}, btns)].map(function (y) { return h('td', {}, y); }));
      })));
    });
  }

  window.addEventListener('keydown', function (e) { if (e.key == 'Escape' && document.querySelector('.ov')) document.querySelector('.ov').remove(); });
})();
