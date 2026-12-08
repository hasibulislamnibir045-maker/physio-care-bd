/* ফিজিও কেয়ার – কোর হেল্পার। সব পেজ/ফাইল window.PC ব্যবহার করবে। supabase-js আগে লোড হতে হবে। */
(function () {
  const C = window.PC_CONFIG, sb = supabase.createClient(C.supabaseUrl, C.supabaseKey);

  /* ---------- DOM ---------- */
  const h = (t, a = {}, ...kids) => {
    const e = document.createElement(t);
    for (const k in a) {
      const v = a[k];
      if (v == null || v === false) continue;
      if (k.startsWith('on') || ['value', 'checked', 'disabled', 'selected'].includes(k)) e[k] = v;
      else if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(9).forEach(c => { if (c != null && c !== false) e.append(c.nodeType ? c : String(c)); });
    return e;
  };
  const $ = id => document.getElementById(id);

  /* ---------- ফরম্যাট ---------- */
  const tk = n => Number(n || 0).toLocaleString('bn-BD');
  const today = () => new Date().toLocaleDateString('en-CA', {timeZone: C.tz});
  const ymd = d => d.toLocaleDateString('en-CA');
  const ft = t => t ? new Date(t).toLocaleTimeString('bn-BD', {timeZone: C.tz, hour: '2-digit', minute: '2-digit'}) : '—';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const okUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
  const wa = m => 'https://wa.me/' + String(PC.site.whatsapp || '').replace(/\D/g, '') + (m ? '?text=' + encodeURIComponent(m) : '');
  const digits = v => String(v || '').replace(/[০-৯]/g, c => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\D/g, '').replace(/^88(?=01)/, '');
  const waNum = v => { const d = digits(v); return d.startsWith('0') ? '88' + d : d; };
  const phoneEmail = v => v.includes('@') ? v.trim().toLowerCase() : digits(v) + '@physio.app'; // মোবাইল → লগইন আইডি
  /* লগইনের সম্ভাব্য আইডি: কিছু অ্যাকাউন্ট ভুল কনফিগের সময়ে 'undefined+…@undefined' হিসেবে খোলা হয়েছিল */
  const loginIds = v => v.includes('@') ? [phoneEmail(v)] : [phoneEmail(v), 'undefined+' + v.replace(/\D/g, '') + '@undefined'];

  /* ---------- বার্তা ---------- */
  function toast(m) {
    const t = h('div', {class: 'toast'}, m); document.body.append(t);
    requestAnimationFrame(() => t.classList.add('on'));
    setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 2400);
  }
  const ERR = [[/Invalid login/i, 'মোবাইল বা পাসওয়ার্ড ঠিক নেই'], [/row-level security|permission denied/i, 'এই কাজের অনুমতি নেই'],
    [/already registered|already been registered/i, 'এই মোবাইল/ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা হয়েছে'], [/duplicate key/i, 'এই তথ্য আগেই আছে'], [/Failed to fetch|network/i, 'নেটওয়ার্ক সমস্যা, আবার চেষ্টা করুন'], [/rate limit/i, 'ইমেইল সীমা পার হয়েছে। Supabase-এ "Confirm email" বন্ধ আছে কিনা দেখুন এবং ১ ঘণ্টা পরে আবার চেষ্টা করুন।'], [/is invalid/i, 'এই মোবাইল/ইমেইল গ্রহণযোগ্য নয়।']];
  /* লগইন টোকেনের মেয়াদ শেষ হলে: আগে নিজে নবায়নের চেষ্টা, না হলে লগইনে ফেরত */
  let renewing = false;
  async function expired() {
    if (renewing) return; renewing = true;
    try {
      const {data, error} = await sb.auth.refreshSession();
      if (!error && data.session) { toast('সেশন নবায়ন হয়েছে'); if (PC.refresh) PC.refresh(); }
      else { await sb.auth.signOut(); alert('আপনার লগইন সেশনের মেয়াদ শেষ হয়েছে। আবার লগইন করুন।'); location.reload(); }
    } finally { renewing = false; }
  }
  function fail(e) {
    if (!e) return false;
    const m = e.message || String(e);
    if (/JWT expired|invalid JWT|PGRST30[0-9]/i.test(m) || e.code === 'PGRST301') { expired(); return true; }
    const hit = ERR.find(x => x[0].test(m));
    alert(hit ? hit[1] : m); return true;
  }
  /* q(promise): সফল হলে data ফেরায়, ভুল হলে alert দিয়ে undefined */
  async function q(p) { try { const {data, error} = await p; if (fail(error)) return undefined; return data; } catch (e) { fail(e); } }

  /* ---------- UI ---------- */
  function modal(title, fields, go, btn = 'সংরক্ষণ') {
    const f = h('form', {class: 'mform'}, h('h3', {}, title)), inp = {};
    fields.forEach(x => {
      const el = x.o ? h('select', {}, x.o.map(o => { o = [].concat(o); return h('option', {value: o[0]}, o[1] ?? o[0]); }))
        : x.a ? h('textarea', {rows: x.a, placeholder: x.p || ''}) : h('input', {type: x.t || 'text', placeholder: x.p || ''});
      if (x.v != null) el.value = x.v;
      inp[x.k] = el; f.append(h('label', {}, x.l, el));
    });
    const m = h('div', {class: 'ov', onclick: e => { if (e.target === m) m.remove(); }}, f), sub = h('button', {class: 'btn b2', type: 'submit'}, btn);
    f.append(h('div', {class: 'row'}, sub, h('button', {class: 'btn', type: 'button', onclick: () => m.remove()}, 'বাতিল')));
    f.onsubmit = async e => {
      e.preventDefault(); const v = {}; for (const k in inp) v[k] = inp[k].value.trim();
      sub.disabled = true; try { await go(v, () => m.remove()); } finally { sub.disabled = false; }
    };
    document.body.append(m); return m;
  }
  const table = (head, rows, empty = 'কোনো তথ্য নেই') => rows.length
    ? h('div', {class: 'tw'}, h('table', {}, h('thead', {}, h('tr', {}, head.map(x => h('th', {}, x)))),
        h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', {'data-label': head[i] || ''}, c ?? '')))))))
    : h('div', {class: 'empty'}, h('div', {}, '🗂'), h('p', {}, empty));
  const kpi = items => h('div', {class: 'kp'}, items.map(([ic, l, v, c]) => h('div', {class: 'k'}, h('i', {class: c || ''}, ic), h('div', {}, h('b', {}, v), h('span', {}, l)))));
  const skeleton = () => h('div', {class: 'sk'}, h('i'), h('i'), h('i'));
  const btn = (t, f, c = '') => h('button', {class: 'btn ' + c, type: 'button', onclick: f}, t);
  function csv(name, rows) {
    const t = '\ufeff' + rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = h('a', {href: URL.createObjectURL(new Blob([t], {type: 'text/csv'})), download: name + '.csv'}); document.body.append(a); a.click(); a.remove();
  }

  /* ---------- ছবি: কমপ্রেস করে Supabase Storage-এ (সাধারণত ১০০–২০০KB) ---------- */
  function compress(file, max = 1280) {
    return new Promise((res, rej) => {
      const img = new Image(), u = URL.createObjectURL(file);
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        let ql = 0.82; const go = () => c.toBlob(b => (b.size > 220e3 && ql > 0.45) ? (ql -= 0.1, go()) : res(b), 'image/jpeg', ql); go();
      };
      img.onerror = () => rej(new Error('ছবিটি পড়া যায়নি')); img.src = u;
    });
  }
  async function upload(file, folder = 'site') {
    if (!file) return null;
    try {
      const blob = await compress(file), path = folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 7) + '.jpg';
      const {error} = await sb.storage.from(C.bucket).upload(path, blob, {contentType: 'image/jpeg', cacheControl: '31536000'});
      if (fail(error)) return null;
      return sb.storage.from(C.bucket).getPublicUrl(path).data.publicUrl;
    } catch (e) { fail(e); return null; }
  }
  const pickImage = () => new Promise(res => {
    const i = h('input', {type: 'file', accept: 'image/*', onchange: () => res(i.files[0] || null)}); i.click();
  });

  /* ---------- সাইটের লেখা: ডিফল্ট + site_content (ক্যাশসহ) ---------- */
  async function loadSite() {
    const site = JSON.parse(JSON.stringify(C.defaults));
    try { const cached = JSON.parse(localStorage.getItem('pcSite') || '{}'); Object.assign(site, cached); } catch (e) {}
    PC.site = site;
    const {data} = await sb.from('site_content').select('key,value');
    if (data) {
      const o = {}; data.forEach(r => { o[r.key] = r.value; }); Object.assign(site, o);
      try { localStorage.setItem('pcSite', JSON.stringify(o)); } catch (e) {}
    }
    return site;
  }
  const saveContent = (key, value) => q(sb.from('site_content').upsert({key, value, updated_at: new Date().toISOString()}));

  /* ---------- ইউজার ---------- */
  async function loadMe() {
    const {data: {session}} = await sb.auth.getSession();
    if (!session) return (PC.me = null);
    const {data} = await sb.from('profiles').select('*,branches(name)').eq('id', session.user.id).maybeSingle();
    return (PC.me = data && data.status === 'active' ? data : null);
  }
  async function branches(activeOnly = true) {
    let r = sb.from('branches').select('*').order('created_at'); if (activeOnly) r = r.eq('active', true);
    return (await q(r)) || [];
  }
  const getSetting = async k => (await sb.from('settings').select('value').eq('key', k).maybeSingle()).data?.value;

  /* টোকেন মেয়াদ শেষ হওয়ার আগেই নবায়ন (ট্যাব ব্যাকগ্রাউন্ডে থাকলেও ফিরে এলে) */
  const keep = async () => { try { const {data: {session}} = await sb.auth.getSession(); if (session && session.expires_at * 1000 - Date.now() < 300000) await sb.auth.refreshSession(); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) keep(); }); setInterval(keep, 120000);

  const PC = window.PC = {C, sb, h, $, tk, today, ymd, ft, esc, okUrl, wa, waNum, digits, phoneEmail, loginIds, toast, fail, q, modal, table, kpi, skeleton, btn, csv,
    compress, upload, pickImage, loadSite, saveContent, loadMe, branches, getSetting, site: C.defaults, me: null};
})();
