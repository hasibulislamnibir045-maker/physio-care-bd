/* হাজিরা খাতা: আজকের হাজিরা, অনুপস্থিত, বকেয়া, খাতা ও বিশ্লেষণ। ডাটাবেস: supabase/07_attendance.sql */
(function () {
  const {h, tk, today, ymd, ft, sb, q, modal, table, kpi, skeleton, btn, csv, toast, waNum} = PC, mod = (PC.mod = PC.mod || {});
  const ar = x => x || [], n = x => Number(x || 0), sum = (a, k) => a.reduce((s, x) => s + n(x[k]), 0);
  const SER = {paid: ['#0f9d6e', 'উপস্থিত + টাকা দিয়েছেন'], unpaid: ['#d98200', 'উপস্থিত, টাকা দেননি'], absent: ['#d64550', 'অনুপস্থিত']};
  const dmy = d => d ? new Date(d + 'T00:00:00').toLocaleDateString('bn-BD', {day: 'numeric', month: 'short'}) : '—';
  const weekday = d => new Date(d + 'T00:00:00').toLocaleDateString('bn-BD', {weekday: 'long'});
  const shift = (d, k) => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + k); return ymd(x); };

  /* ---------- চার্ট (SVG, লাইব্রেরি ছাড়া) ---------- */
  const S = (t, a = {}, ...kids) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); kids.flat().forEach(c => c != null && e.append(c)); return e; };
  const tip = (el, text) => {
    let t; const off = () => { if (t) t.remove(); t = null; };
    const on = ev => { off(); t = h('div', {class: 'ctip'}, text); document.body.append(t); t.style.left = Math.max(6, Math.min(ev.clientX + 12, innerWidth - t.offsetWidth - 6)) + 'px'; t.style.top = Math.max(6, ev.clientY - t.offsetHeight - 10) + 'px'; };
    el.addEventListener('pointermove', on); el.addEventListener('pointerdown', on); el.addEventListener('pointerleave', off); return el;
  };
  const legend = items => h('div', {class: 'clg'}, items.map(([c, l, v]) => h('span', {}, h('i', {style: 'background:' + c}), l, v != null ? h('b', {}, v) : null)));
  function donut(title, items, center) {
    const tot = items.reduce((s, x) => s + x[2], 0), R = 80, r = 50, svg = S('svg', {viewBox: '0 0 180 180', class: 'donut', role: 'img', 'aria-label': title});
    let a = -Math.PI / 2;
    const pt = (rad, ang) => (90 + rad * Math.cos(ang)).toFixed(2) + ' ' + (90 + rad * Math.sin(ang)).toFixed(2);
    if (!tot) svg.append(S('circle', {cx: 90, cy: 90, r: (R + r) / 2, fill: 'none', stroke: '#e6eef1', 'stroke-width': R - r}));
    items.filter(x => x[2] > 0).forEach(([c, l, v]) => {
      const b = a + Math.min(v / tot, .9999) * Math.PI * 2, big = b - a > Math.PI ? 1 : 0;
      svg.append(tip(S('path', {d: `M${pt(R, a)}A${R} ${R} 0 ${big} 1 ${pt(R, b)}L${pt(r, b)}A${r} ${r} 0 ${big} 0 ${pt(r, a)}Z`, fill: c, stroke: '#fff', 'stroke-width': 2}), l + ': ' + tk(v) + ' (' + tk(Math.round(v / tot * 100)) + '%)'));
      a = b;
    });
    svg.append(S('text', {x: 90, y: 90, class: 'dn1'}, center[0]), S('text', {x: 90, y: 112, class: 'dn2'}, center[1]));
    return h('div', {class: 'card chart'}, h('h4', {}, title), svg, legend(items.map(([c, l, v]) => [c, l, tk(v)])));
  }
  /* দিনভিত্তিক স্তম্ভ: keys = [[ক্ষেত্র, রঙ, নাম]] */
  function columns(title, data, keys, unit = '') {
    const H = 190, W = Math.max(innerWidth < 700 ? 310 : 860, data.length * 26 + 44), max = Math.max(1, ...data.map(d => keys.reduce((s, k) => s + n(d[k[0]]), 0)));
    const step = Math.max(1, Math.ceil(max / 4)), top = step * 4, slot = (W - 44) / Math.max(1, data.length), bw = Math.min(22, slot - 6), y = v => 10 + (H - 40) * (1 - v / top);
    const svg = S('svg', {viewBox: `0 0 ${W} ${H}`, style: 'width:' + W + 'px', role: 'img', 'aria-label': title});
    for (let i = 0; i <= 4; i++) svg.append(S('line', {x1: 40, x2: W, y1: y(step * i), y2: y(step * i), class: 'grid-l'}), S('text', {x: 36, y: y(step * i) + 4, class: 'ax', 'text-anchor': 'end'}, tk(step * i)));
    data.forEach((d, i) => {
      const x = 44 + i * slot + (slot - bw) / 2, live = keys.filter(k => n(d[k[0]]) > 0); let base = 0;
      live.forEach((k, j) => {
        const v = n(d[k[0]]), y0 = y(base), y1 = y(base + v), hh = Math.max(1, y0 - y1 - (j ? 2 : 0)), rr = j === live.length - 1 ? Math.min(4, hh, bw / 2) : 0;
        svg.append(S('path', {d: `M${x} ${y1 + hh}V${y1 + rr}Q${x} ${y1} ${x + rr} ${y1}H${x + bw - rr}Q${x + bw} ${y1} ${x + bw} ${y1 + rr}V${y1 + hh}Z`, fill: k[1]}));
        base += v;
      });
      svg.append(tip(S('rect', {x: 44 + i * slot, y: 0, width: slot, height: H - 30, fill: 'transparent'}), dmy(d.date) + ' — ' + keys.map(k => k[2] + ': ' + tk(d[k[0]]) + unit).join(', ')));
      if ((data.length - 1 - i) % Math.ceil(52 / slot) === 0) svg.append(S('text', {x: x + bw / 2, y: H - 12, class: 'ax', 'text-anchor': 'middle'}, dmy(d.date)));
    });
    const sc = h('div', {class: 'cscroll'}, svg); requestAnimationFrame(() => { sc.scrollLeft = sc.scrollWidth; }); // সাম্প্রতিক দিন আগে দেখা যাবে
    return h('div', {class: 'card chart wide'}, h('h4', {}, title), data.length ? sc : h('p', {class: 'sub'}, 'এই সময়ে কোনো হাজিরা নেই'), keys.length > 1 ? legend(keys.map(k => [k[1], k[2]])) : null);
  }

  /* ---------- রোগীর কার্ড ---------- */
  const initials = s => String(s || '?').trim().slice(0, 1).toUpperCase();
  const contact = (p, msg) => p.phone ? [h('a', {class: 'btn sm', href: 'tel:' + p.phone.replace(/[^\d+]/g, '')}, '📞 কল'),
    h('a', {class: 'btn sm b3', target: '_blank', rel: 'noopener', href: 'https://wa.me/' + waNum(p.phone) + '?text=' + encodeURIComponent(msg)}, 'WhatsApp')] : null;

  mod.attendance = async (box, me) => {
    const ther = me.role === 'therapist', adm = me.role === 'admin';
    const brs = adm ? await PC.branches() : [];
    if (adm && !brs.length) return void box.replaceChildren(table([], [], 'আগে "সেন্টার" মেনু থেকে একটি সেন্টার যোগ করুন'));
    let br = adm ? brs[0].id : me.branch_id, d = today(), tab = 'day', rows = [], filter = 'all', seq = 0;
    const head = h('div'), tabs = h('div', {class: 'atabs'}), body = h('div'), ring = h('div', {class: 'hring'});
    const TABS = [['day', '📋 হাজিরা'], ['absent', '🚫 অনুপস্থিত'], ...(ther ? [] : [['due', '🧾 বকেয়া']]), ['book', '📒 খাতা'], ['chart', '📊 বিশ্লেষণ']];
    const rpc = (f, a) => q(sb.rpc(f, a));
    const act = async (f, a, msg) => { if (await rpc(f, a) === undefined) return false; toast(msg); await load(); return true; };

    const mark = (p, st) => act('att_mark', {p_patient: p.id, p_status: st, p_date: d}, st === 'present' ? '✅ ' + p.name + ' উপস্থিত' : st === 'absent' ? '🚫 ' + p.name + ' অনুপস্থিত' : 'হাজিরা মুছে ফেলা হলো');
    function pay(p, dueOnly) {
      const came = p.status === 'present', ask = !came && !dueOnly;
      const def = n(p.visit_fee) || n(p.due) || '';
      modal('💵 টাকা জমা: ' + p.name, [{k: 'amount', l: 'কত টাকা দিলেন (বকেয়া ' + tk(p.due) + ' ৳)', t: 'number', v: String(def)},
        ...(ask ? [{k: 'present', l: 'আজ কি থেরাপি নিতে এসেছেন?', o: [['1', 'হ্যাঁ, উপস্থিতও হবে'], ['0', 'না, শুধু আগের বকেয়া দিলেন']]}] : [])],
      async (v, close) => {
        if (n(v.amount) <= 0) return alert('টাকার পরিমাণ দিন');
        if (await act('att_pay', {p_patient: p.id, p_amount: +v.amount, p_present: ask && v.present === '1', p_date: d}, adm ? '✅ টাকা জমা হয়েছে' : '✅ জমা হয়েছে, অ্যাডমিন অনুমোদন করবেন')) close();
      }, 'জমা নিন');
    }
    const edit = p => modal('রোগী: ' + p.name, [{k: 'dx', l: 'রোগ (Dx)', v: p.dx}, {k: 'fee', l: 'প্রতিদিনের ফি (প্যাকেজ রোগী হলে ০)', t: 'number', v: String(n(p.visit_fee))},
      {k: 'on', l: 'চিকিৎসার অবস্থা', o: [['1', 'চলছে'], ['r', '💚 সুস্থ হয়েছেন (রিকভারি)'], ['0', 'বন্ধ করেছেন / আর আসবেন না']], v: p.att_end ? '0' : '1'}],
    async (v, close) => {
      if (v.on === 'r' && await rpc('att_recover', {p_patient: p.id, p_recovered: true}) === undefined) return;
      if (v.on === '0') await sb.rpc('att_recover', {p_patient: p.id, p_recovered: false});
      if (await act('att_patient_set', {p_patient: p.id, p_dx: v.dx, p_visit_fee: n(v.fee), p_active: v.on === '1'}, '✅ সংরক্ষিত')) close(); });
    const addNew = () => modal('🆕 নতুন রোগী (আজ উপস্থিত ধরা হবে)', [{k: 'name', l: 'নাম'}, {k: 'phone', l: 'মোবাইল', p: '01XXXXXXXXX'}, {k: 'dx', l: 'রোগ (Dx)'},
      ...(ther ? [] : [{k: 'visit', l: 'প্রতিদিনের ফি (৳)', t: 'number'}, {k: 'pack', l: 'অথবা প্যাকেজের মোট ফি (৳)', t: 'number'}, {k: 'paid', l: 'আজ কত দিলেন (৳)', t: 'number'}])],
    async (v, close) => {
      if (!v.name) return alert('রোগীর নাম দিন');
      if (n(v.visit) > 0 && n(v.pack) > 0) return alert('প্রতিদিনের ফি অথবা প্যাকেজ ফি – যেকোনো একটি দিন');
      if (await act('att_new_patient', {p_name: v.name, p_phone: v.phone, p_dx: v.dx, p_visit_fee: n(v.visit), p_package_fee: n(v.pack), p_paid: n(v.paid), p_branch: br}, '✅ নতুন রোগী যোগ হলো')) { d = today(); close(); load(); }
    }, 'যোগ করুন');

    /* রোগীর সারি: পরিচয় | টাকার হিসাব | অবস্থা | বাটন */
    const money = (label, value, cls) => h('div', {class: 'mny ' + (cls || '')}, h('small', {}, label), h('b', {}, value));
    function card(p) {
      const can = !ther || d === today(), st = p.status;
      const cls = st === 'present' ? (n(p.due) > 0 && !(n(p.paid_today) > 0) ? 'u' : 'p') : st === 'absent' ? 'a' : 'w';
      const state = {p: 'উপস্থিত', u: 'উপস্থিত', a: 'অনুপস্থিত', w: 'আসেননি এখনো'}[cls];
      return h('article', {class: 'pt ' + cls},
        h('div', {class: 'pt-h'}, h('div', {class: 'av'}, initials(p.name)), h('div', {class: 'pt-i'},
          h('div', {class: 'pt-n'}, h('b', {}, p.name), p.is_new ? h('span', {class: 'tag new'}, 'নতুন') : null, n(p.gap) > 0 && st !== 'present' ? h('span', {class: 'tag bad'}, tk(p.gap) + ' দিন গ্যাপ') : null),
          h('small', {}, [p.dx, p.phone].filter(Boolean).join(' • ') || 'রোগ ও ফোন দেওয়া হয়নি'),
          h('small', {}, 'সেশন ' + tk(p.visits) + (p.last_visit ? ' • আগে এসেছেন ' + dmy(p.last_visit) : '') + (p.staff ? ' • স্টাফ: ' + p.staff : '')))),
        ther ? null : h('div', {class: 'pt-m'},
          money(n(p.pending_today) > 0 ? 'জমা (অনুমোদন বাকি)' : d === today() ? 'আজ জমা' : 'ওই দিন জমা', tk(p.paid_today) + ' ৳', n(p.paid_today) > 0 ? 'ok' : ''),
          money('বকেয়া', tk(p.due) + ' ৳', n(p.due) > 0 ? 'warn' : '')),
        h('div', {class: 'pt-s'}, h('span', {class: 'state'}, state), st === 'present' && p.at ? h('small', {}, ft(p.at)) : null),
        can ? h('div', {class: 'pt-a'},
          st !== 'present' ? btn('✔ উপস্থিত', () => mark(p, 'present'), 'sm bg') : null,
          st === 'waiting' ? btn('✖ অনুপস্থিত', () => mark(p, 'absent'), 'sm br') : null,
          !ther ? btn('৳ টাকা নিন', () => pay(p), 'sm b2') : null,
          !ther && st !== 'waiting' ? btn('↺ বাতিল', () => { if (confirm(p.name + '-এর এই দিনের হাজিরা মুছবেন? (জমা টাকা থেকে যাবে)')) mark(p, 'clear'); }, 'sm ghost') : null,
          !ther ? btn('✏️ এডিট', () => edit(p), 'sm ghost') : null) : null);
    }

    /* হেডারের গোল অগ্রগতি */
    function drawRing() {
      const P = rows.filter(p => p.status === 'present').length, pc = rows.length ? Math.round(P / rows.length * 100) : 0;
      ring.replaceChildren(h('div', {class: 'ring', style: '--p:' + pc}, h('b', {}, tk(pc) + '%')),
        h('div', {}, h('small', {}, 'উপস্থিতি'), h('b', {}, tk(P) + ' / ' + tk(rows.length) + ' জন'),
          ther ? null : [h('small', {}, d === today() ? 'আজকের জমা' : 'ওই দিনের জমা'), h('b', {}, tk(sum(rows, 'paid_today')) + ' ৳')]));
    }

    function dayView() {
      const srch = h('input', {type: 'search', placeholder: '🔍 নাম / ফোন / রোগ দিয়ে খুঁজুন', class: 'asearch'}), grid = h('div', {class: 'ptlist'}), tiles = h('div', {class: 'ftiles'});
      const F = [['all', 'সবাই', () => true, ''], ['present', 'উপস্থিত', p => p.status === 'present', 'p'], ['waiting', 'আসেননি এখনো', p => p.status === 'waiting', 'w'], ['absent', 'অনুপস্থিত', p => p.status === 'absent', 'a'],
        ['new', 'নতুন', p => p.is_new, 'n'], ...(ther ? [] : [['due', 'বকেয়া আছে', p => n(p.due) > 0, 'u']])];
      if (!F.some(x => x[0] === filter)) filter = 'all';
      const draw = () => {
        const k = srch.value.trim().toLowerCase(), f = F.find(x => x[0] === filter), rank = {waiting: 0, present: 1, absent: 2};
        const list = rows.filter(p => f[2](p) && [p.name, p.phone, p.dx].join(' ').toLowerCase().includes(k)).sort((a, b) => rank[a.status] - rank[b.status] || a.name.localeCompare(b.name));
        [...tiles.children].forEach((c, i) => c.classList.toggle('on', F[i][0] === filter));
        grid.replaceChildren(...(list.length ? list.map(card) : [h('div', {class: 'empty'}, rows.length ? 'এই তালিকায় কেউ নেই' : 'কোনো রোগী নেই। "নতুন রোগী" চেপে শুরু করুন।')]));
      };
      F.forEach(([key, label, test, c]) => tiles.append(h('button', {type: 'button', class: 'ft ' + c, onclick: () => { filter = key; draw(); }}, h('b', {}, tk(rows.filter(test).length)), h('span', {}, label))));
      srch.oninput = draw;
      drawRing(); body.replaceChildren(tiles, srch, grid); draw();
    }

    function absentView() {
      const list = rows.filter(p => p.status === 'absent' || (p.status === 'waiting' && n(p.gap) > 0)).sort((a, b) => n(b.gap) - n(a.gap));
      const W = rows.filter(p => p.status === 'waiting');
      body.replaceChildren(h('div', {class: 'row'}, h('b', {}, tk(list.length) + ' জন অনুপস্থিত / গ্যাপে আছেন'),
        W.length && d === today() && !ther ? btn('দিন শেষ: বাকি ' + tk(W.length) + ' জনকে অনুপস্থিত করুন', async () => {
          if (!confirm(tk(W.length) + ' জনকে আজ অনুপস্থিত করবেন?')) return;
          for (const p of W) if (await rpc('att_mark', {p_patient: p.id, p_status: 'absent', p_date: d}) === undefined) break;
          load();
        }, 'sm br') : null),
        list.length ? h('div', {class: 'alist'}, list.map(p => h('div', {class: 'ab'}, h('div', {class: 'av'}, initials(p.name)),
          h('div', {class: 'ab-i'}, h('b', {}, p.name), h('small', {}, [p.dx, p.phone].filter(Boolean).join(' • ') || '—'),
            h('small', {}, (p.last_visit ? 'শেষ এসেছেন ' + dmy(p.last_visit) : 'এখনো আসেননি') + ' • মোট সেশন ' + tk(p.visits))),
          h('div', {class: 'pt-t'}, h('span', {class: 'tag bad'}, tk(n(p.gap) + (p.status === 'absent' ? 1 : 0)) + ' দিন অনুপস্থিত'), !ther && n(p.due) > 0 ? h('span', {class: 'tag warn'}, 'বকেয়া ' + tk(p.due) + ' ৳') : null),
          h('div', {class: 'pt-a'}, contact(p, p.name + ', আপনি কিছুদিন থেরাপিতে আসছেন না। সুস্থ হতে নিয়মিত আসুন। — ' + PC.site.siteName),
            !ther || d === today() ? btn('✔ এসেছেন', () => mark(p, 'present'), 'sm bg') : null, !ther ? btn('✏️', () => edit(p), 'sm') : null)))) : h('div', {class: 'empty'}, 'কেউ অনুপস্থিত নেই 🎉'));
    }

    async function dueView(my) {
      const L = ar(await rpc('att_dues', {p_branch: br})); if (my !== seq) return;
      const owe = L.filter(x => n(x.due) > 0), ended = L.filter(x => x.att_end);
      body.replaceChildren(kpi([['🧾', 'মোট বকেয়া', tk(sum(owe, 'due')) + ' ৳', 'r'], ['👤', 'বকেয়া আছে', tk(owe.length) + ' জন', 'o']]),
        table(['রোগী', 'শেষ ভিজিট', 'মোট ফি', 'জমা', 'বকেয়া', ''], owe.map(x => [h('span', {}, h('b', {}, x.name), h('br'), x.phone || ''), dmy(x.last_visit), tk(x.fee) + ' ৳', tk(x.paid) + ' ৳', h('b', {}, tk(x.due) + ' ৳'),
          h('span', {}, btn('৳ জমা', () => pay(x, true), 'sm b2'), contact(x, x.name + ', আপনার থেরাপির ' + x.due + ' টাকা বকেয়া আছে। — ' + PC.site.siteName))]), 'কারও বকেয়া নেই 🎉'),
        ended.length ? [h('h4', {class: 'ptitle'}, 'চিকিৎসা শেষ হওয়া রোগী'), table(['রোগী', 'ফোন', 'রোগ', ''], ended.map(x => [x.name, x.phone || '—', x.dx || '—', btn('আবার চালু', () => act('att_patient_set', {p_patient: x.id, p_dx: x.dx, p_visit_fee: n(x.visit_fee), p_active: true}, '✅ আবার চালু'), 'sm')]))] : null);
    }

    /* খাতা ও বিশ্লেষণ একই রিপোর্ট ব্যবহার করে */
    const range = {book: [shift(today(), -6), today()], chart: [shift(today(), -29), today()]};
    async function reportView(kind, my) {
      const R = range[kind], from = h('input', {type: 'date', value: R[0]}), to = h('input', {type: 'date', value: R[1]});
      const set = (a, b) => { range[kind] = [a, b]; load(); };
      const bar = h('div', {class: 'row noprint'}, [['আজ', 0], ['৭ দিন', 6], ['৩০ দিন', 29], ['৯০ দিন', 89]].map(([l, k]) => btn(l, () => set(shift(today(), -k), today()), 'sm' + (R[0] === shift(today(), -k) && R[1] === today() ? ' on' : ''))),
        from, 'থেকে', to, btn('দেখুন', () => { if (from.value && to.value) set(from.value, to.value); }, 'sm b1'));
      const r = await rpc('att_report', {p_from: R[0], p_to: R[1], p_branch: br}); if (my !== seq) return;
      if (!r) return body.replaceChildren(bar);
      if (kind === 'book') {
        const head = ['তারিখ', 'সময়', 'নাম', 'রোগ (Dx)', 'সেশন', 'বার', ...(ther ? [] : ['পেমেন্ট', 'বকেয়া']), 'স্টাফ'];
        const line = x => [x.date, ft(x.at), x.name, x.dx || '', x.session, weekday(x.date), ...(ther ? [] : [x.payment, x.due]), x.staff || ''];
        body.replaceChildren(bar, h('div', {class: 'row'}, h('b', {}, tk(r.rows.length) + 'টি ভিজিট'), btn('⬇ Excel (CSV)', () => csv('hajira-' + R[0] + '_' + R[1], [head, ...r.rows.map(line)]), 'sm'), btn('🖨 প্রিন্ট', () => window.print(), 'sm')),
          table(head, r.rows.slice(0, 500).map(x => line(x).map((v, i) => i === 2 && x.is_new ? h('span', {}, v, ' ', h('span', {class: 'tag new'}, 'নতুন')) : typeof v === 'number' ? tk(v) : v)), 'এই সময়ে কোনো ভিজিট নেই'),
          r.rows.length > 500 ? h('p', {class: 'sub'}, 'প্রথম ৫০০টি দেখানো হচ্ছে, সব পেতে CSV নামান।') : null);
        return;
      }
      const D = r.daily, paid = sum(D, 'paid'), un = sum(D, 'unpaid'), ab = sum(D, 'absent'), nw = sum(D, 'new'), came = paid + un, rate = came + ab ? Math.round(came / (came + ab) * 100) : 0;
      body.replaceChildren(bar, kpi([['✅', 'মোট উপস্থিতি', tk(came), 'g'], ['🚫', 'মোট অনুপস্থিতি', tk(ab), 'r'], ['📈', 'হাজিরার হার', tk(rate) + '%', 'p'], ['🆕', 'নতুন রোগী', tk(nw)], ...(ther ? [] : [['💰', 'মোট জমা', tk(sum(D, 'money')) + ' ৳', 'g']])]),
        h('div', {class: 'charts'},
          donut('হাজিরা ও পেমেন্ট', [[SER.paid[0], SER.paid[1], paid], [SER.unpaid[0], SER.unpaid[1], un], [SER.absent[0], SER.absent[1], ab]], [tk(rate) + '%', 'উপস্থিত']),
          donut('নতুন বনাম নিয়মিত ভিজিট', [['#2a78d6', 'নিয়মিত', came - nw], ['#c2417f', 'নতুন', nw]], [tk(came), 'ভিজিট']),
          columns('প্রতিদিনের হাজিরা', D, [['paid', ...SER.paid], ['unpaid', ...SER.unpaid], ['absent', ...SER.absent]]),
          ther ? null : columns('প্রতিদিনের জমা (৳)', D, [['money', '#13547f', 'জমা']], ' ৳')),
        h('h4', {class: 'ptitle'}, 'সবচেয়ে বেশি অনুপস্থিত'), table(['রোগী', 'ফোন', 'অনুপস্থিত', 'উপস্থিত'], r.absentees.map(x => [x.name, x.phone || '—', tk(x.absent) + ' দিন', tk(x.present) + ' দিন']), 'কেউ অনুপস্থিত ছিলেন না'),
        h('h4', {class: 'ptitle'}, 'দিনভিত্তিক হিসাব'), table(['তারিখ', 'উপস্থিত', 'টাকা দিয়েছেন', 'অনুপস্থিত', 'নতুন'], D.slice().reverse().map(x => [dmy(x.date), tk(x.paid + x.unpaid), tk(x.paid), tk(x.absent), tk(x.new)])),
        h('p', {class: 'sub'}, 'যেদিন সেন্টারে অন্তত একটি হাজিরা পড়েছে, শুধু সেই দিনগুলো হিসাবে ধরা হয় (ছুটির দিন অনুপস্থিত হবে না)।'));
    }

    function drawHead() {
      const dI = h('input', {type: 'date', value: d, max: today(), onchange: () => { d = dI.value && dI.value <= today() ? dI.value : today(); load(); }});
      const bS = adm ? h('select', {onchange: () => { br = bS.value; load(); }}, brs.map(b => h('option', {value: b.id}, b.name))) : null; if (bS) bS.value = br;
      const daily = tab === 'day' || tab === 'absent';
      ring.replaceChildren();
      head.replaceChildren(h('div', {class: 'ahero noprint'}, h('div', {class: 'ah-l'},
        h('small', {}, daily ? (d === today() ? 'আজকের হাজিরা' : 'আগের দিনের হাজিরা') : 'হাজিরা খাতা'),
        h('h2', {}, new Date((daily ? d : today()) + 'T00:00:00').toLocaleDateString('bn-BD', {weekday: 'long', day: 'numeric', month: 'long'})),
        h('div', {class: 'row'}, bS, daily ? h('span', {class: 'dnav'}, btn('‹', () => { d = shift(d, -1); load(); }, 'sm'), dI, btn('›', () => { if (d < today()) { d = shift(d, 1); load(); } }, 'sm')) : null),
        btn('+ নতুন রোগী', addNew, 'b2')), ring));
      tabs.replaceChildren(...TABS.map(([k, l]) => btn(l, () => { tab = k; load(); }, 'sm' + (k === tab ? ' on' : ''))));
    }
    async function load() {
      const my = ++seq; drawHead();
      if (tab === 'book' || tab === 'chart') return reportView(tab, my);
      if (tab === 'due') return dueView(my);
      const r = await rpc('att_board', {p_date: d, p_branch: br}); if (my !== seq) return;
      if (!r) return body.replaceChildren(h('div', {class: 'empty'}, 'ডাটা আনা যায়নি। প্রথমবার হলে Supabase-এর SQL Editor-এ supabase/07_attendance.sql ফাইলটি চালান।'));
      rows = r; tab === 'day' ? dayView() : absentView();
    }
    box.replaceChildren(head, tabs, body); body.replaceChildren(skeleton()); await load();
  };
})();
