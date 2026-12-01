// মিলনমেলা ব্যাকএন্ড v5 — Google Sheet + Apps Script
// ১) Sheet > Extensions > Apps Script এ পুরো পুরোনো কোড মুছে এই কোড পেস্ট করুন
// ২) setup() একবার Run করুন (পুরোনো ডেটা মুছবে না)
// ৩) Deploy > Manage deployments > ✏ > Version: New version > Deploy  (URL একই থাকবে)
const SHEETS = {
  Members: ['id','name','father','mother','spouse','branch','gen','gender','dob','job','photo','phone','email','address','marital','status','guests','public','deceased'],
  Branches: ['id','name','head'],
  Events: ['id','order','time','title','desc','image'],
  Games: ['id','name','desc','rules','participants','winner','prize','group'],
  Food: ['id','cat','name','desc','perHead','cost','image'],
  Notices: ['id','date','title','body','urgent'],
  Gallery: ['id','url','caption','approved'],
  Expenses: ['id','type','title','amount','pay'],
  Teams: ['id','sport','name','logo','captain','budget'],
  Players: ['id','sport','member','team','base','price','status','role','photo'],
  Matches: ['id','sport','round','time','teamA','teamB','scoreA','scoreB','status','wktA','wktB','oversA','oversB','minute','note','maxOvers','bat','recent','striker','nonStriker','bowler','clockBase','clockStart','period','halfLen'],
  Settings: ['id','key','value'],
  Balls: ['id','match','inn','over','striker','nonStriker','bowler','runs','ext','etype','wkt','out','fielder','newBat','ts'],
  FEvents: ['id','match','kind','team','player','minute','assist','ts'],
  GameEntries: ['id','game','member','result']
};
const PRIV = ['phone','email','address','dob'];
const OK_ = {};

function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(SHEETS).forEach(n => {
    const s = ss.getSheetByName(n) || ss.insertSheet(n);
    s.getRange(1, 1, 1, SHEETS[n].length).setValues([SHEETS[n]]).setFontWeight('bold');
    s.getRange('A:Z').setNumberFormat('@');
  });
  const p = PropertiesService.getScriptProperties();
  if (!p.getProperty('ADMIN_PW')) p.setProperty('ADMIN_PW', 'ChangeMe123');
  const st = sh_('Settings');
  if (st.getLastRow() < 2) {
    [['eventStart','2026-12-25T08:00:00+06:00'],['eventEnd','2026-12-25T20:00:00+06:00'],
     ['title','মহামিলনমেলা ২০২৬'],['venue','মাঝিকান্দা মাঠ'],['liveStatus','অতিথি বরণ চলছে'],
     ['contact','যোগাযোগ: ০১XXXXXXXXX']].forEach(r => st.appendRow([Utilities.getUuid().slice(0, 8), r[0], r[1]]));
  }
}

function sh_(n) { // শিট না থাকলে বানায়, হেডার পুরোনো থাকলে ঠিক করে
  const ss = SpreadsheetApp.getActive(), hd = SHEETS[n];
  let s = ss.getSheetByName(n);
  if (!s) {
    s = ss.insertSheet(n);
    s.getRange(1, 1, 1, hd.length).setValues([hd]).setFontWeight('bold');
    s.getRange('A:Z').setNumberFormat('@');
    OK_[n] = 1;
  } else if (!OK_[n]) {
    const cur = s.getRange(1, 1, 1, hd.length).getValues()[0];
    if (cur.join('|') !== hd.join('|')) {
      s.getRange(1, 1, 1, hd.length).setValues([hd]).setFontWeight('bold');
      s.getRange('A:Z').setNumberFormat('@');
    }
    OK_[n] = 1;
  }
  return s;
}
function rows_(n) {
  const v = sh_(n).getDataRange().getValues(), h = v.shift();
  return v.filter(r => r[0] !== '').map(r => Object.fromEntries(h.map((k, i) => [k, String(r[i] == null ? '' : r[i])])));
}
function find_(n, id) {
  const s = sh_(n), v = s.getDataRange().getValues(), h = v[0];
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) {
    const o = {}; h.forEach((k, j) => o[k] = String(v[i][j] == null ? '' : v[i][j]));
    return { s: s, i: i + 1, o: o };
  }
  return null;
}
function put_(n, f) {
  const h = SHEETS[n];
  f.s.getRange(f.i, 1, 1, h.length).setValues([h.map(k => String(f.o[k] == null ? '' : f.o[k]).slice(0, 2000))]);
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function uid_() { return Utilities.getUuid().slice(0, 8); }
function mem_() { const o = {}; rows_('Members').forEach(m => o[m.id] = m); return o; }

function isDead_(m) { return /^(yes|y|true|1|হ্যাঁ|মৃত|প্রয়াত)$/i.test(String(m.deceased || '').trim()); }
function isChild_(m) {
  const d = new Date(m.dob);
  return !isNaN(d) && (Date.now() - d) / 31557600000 < 18;
}
function isPresent_(m, byId) {
  if (isDead_(m)) return false;
  if (m.status === 'confirmed') return true;
  if (!isChild_(m) || m.status === 'declined') return false;
  return [m.father, m.mother].some(id => { const p = byId[id]; return p && p.status === 'confirmed' && !isDead_(p); });
}

function stats_(M) {
  const byId = {}; M.forEach(x => byId[x.id] = x);
  const n = (f) => M.filter(f).length;
  const conf = M.filter(m => isPresent_(m, byId));
  return {
    total: M.length, male: n(m => /^(পুরুষ|ছেলে|male|m)$/i.test(m.gender.trim())), female: n(m => /^(মহিলা|নারী|মেয়ে|female|f)$/i.test(m.gender.trim())),
    child: n(m => isChild_(m)), married: n(m => /^(বিবাহিত|married)$/i.test(m.marital.trim())), single: n(m => /^(অবিবাহিত|unmarried|single)$/i.test(m.marital.trim())),
    gens: Math.max(0, ...M.map(m => parseInt(m.gen) || 0)), branches: rows_('Branches').length,
    confirmed: conf.length, pending: n(m => !isDead_(m) && !isPresent_(m, byId) && m.status !== 'declined'), deceased: n(m => isDead_(m)),
    people: conf.length + conf.reduce((a, m) => a + (+m.guests || 0), 0)
  };
}

// পাবলিক ডেটা — ব্যক্তিগত তথ্য ও আর্থিক হিসাব এখানে যায় না
function doGet(e) {
  if (e && e.parameter && e.parameter.t) return out_({ now: Date.now() }); // ঘড়ির সময় মেলানোর জন্য
  const D = { v: 5 }, MM = mem_(), names = {};
  const nm = id => { if (id && MM[id]) names[id] = MM[id].name; };
  Object.keys(SHEETS).forEach(n => {
    if (n === 'Expenses') return;
    let r = rows_(n);
    if (n === 'Members') {
      D.stats = stats_(r);
      const byId = {}; r.forEach(x => byId[x.id] = x);
      r = r.filter(m => m.public === 'yes').map(m => { m.child = isChild_(m) ? '1' : ''; m.present = isPresent_(m, byId) ? '1' : ''; m.deceased = isDead_(m) ? 'yes' : ''; m.gen = String(parseInt(m.gen) || ''); m.gender = /^(মহিলা|নারী|মেয়ে|female|f)$/i.test(m.gender.trim()) ? 'মহিলা' : /^(পুরুষ|ছেলে|male|m)$/i.test(m.gender.trim()) ? 'পুরুষ' : ''; PRIV.forEach(k => delete m[k]); return m; });
    }
    if (n === 'Gallery') r = r.filter(g => g.approved === 'yes');
    if (n === 'Players') r.forEach(x => nm(x.member));
    if (n === 'Balls') r.forEach(x => [x.striker, x.nonStriker, x.bowler, x.out, x.fielder, x.newBat].forEach(nm));
    if (n === 'FEvents') r.forEach(x => { nm(x.player); nm(x.assist); });
    if (n === 'GameEntries') r = r.map(x => { const m = MM[x.member] || {}; x.name = m.name || ''; x.photo = m.photo || ''; x.child = isChild_(m) ? '1' : ''; return x; });
    D[n] = r;
  });
  D.Names = names;
  return out_(D);
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ err: 'bad' }); }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.op === 'rsvp') {
      const s = sh_('Members'), v = s.getDataRange().getValues(), h = v[0];
      for (let i = 1; i < v.length; i++) if (v[i][0] === b.id) {
        const di = h.indexOf('deceased'); if (di >= 0 && /^(yes|y|true|1|হ্যাঁ|মৃত|প্রয়াত)$/i.test(String(v[i][di]).trim())) return out_({ err: 'deceased' });
        s.getRange(i + 1, h.indexOf('status') + 1).setValue(b.status === 'declined' ? 'declined' : 'confirmed');
        s.getRange(i + 1, h.indexOf('guests') + 1).setValue(String(Math.max(0, Math.min(+b.guests || 0, 20))));
        return out_({ ok: 1 });
      }
      return out_({ err: 'notfound' });
    }
    if (b.pw !== PropertiesService.getScriptProperties().getProperty('ADMIN_PW')) { Utilities.sleep(1500); return out_({ err: 'auth' }); }
    if (b.op === 'all') {
      const data = {};
      Object.keys(SHEETS).forEach(n => data[n] = { h: SHEETS[n], rows: rows_(n) });
      return out_({ data: data });
    }
    if (b.op === 'fb') return out_(fbOp_(b));
    if (b.op === 'ck') return out_(ckOp_(b));
    if (b.op === 'mset') return out_(msetOp_(b));
    if (b.op === 'gset' || b.op === 'gwin' || b.op === 'grem') return out_(gameOp_(b));

    if (!SHEETS[b.sheet]) return out_({ err: 'sheet' });
    const s = sh_(b.sheet), h = SHEETS[b.sheet], v = s.getDataRange().getValues();
    if (b.op === 'save') {
      const row = b.row; if (!row.id) row.id = uid_();
      const vals = h.map(k => String(row[k] == null ? '' : row[k]).slice(0, 2000));
      for (let i = 1; i < v.length; i++) if (v[i][0] === row.id) { s.getRange(i + 1, 1, 1, h.length).setValues([vals]); return out_({ ok: 1, id: row.id }); }
      s.appendRow(vals); return out_({ ok: 1, id: row.id });
    }
    if (b.op === 'del') {
      for (let i = 1; i < v.length; i++) if (v[i][0] === b.id) { s.deleteRow(i + 1); return out_({ ok: 1 }); }
      return out_({ err: 'notfound' });
    }
    return out_({ err: 'op' });
  } finally { lock.releaseLock(); }
}

// ================= ম্যাচের সাধারণ সেটিং =================
function msetOp_(b) {
  const f = find_('Matches', b.match); if (!f) return { err: 'notfound' };
  ['status', 'maxOvers', 'halfLen', 'round', 'time', 'note'].forEach(k => { if (b.patch && b.patch[k] != null) f.o[k] = String(b.patch[k]); });
  put_('Matches', f);
  return { ok: 1, m: f.o };
}

// ================= ফুটবল (FIFA স্টাইল ঘড়ি + গোল) =================
function secs_(m, t) { return (+m.clockBase || 0) + (m.clockStart ? Math.max(0, (t - (+m.clockStart)) / 1000) : 0); }
function minLabel_(m, t) {
  const hl = +m.halfLen || 45; let mn = Math.floor(secs_(m, t) / 60) + 1;
  if (!m.period) return '0';
  if (m.period === 'HT') return String(hl);
  if (m.period === '1') return mn > hl ? hl + '+' + (mn - hl) : String(mn);
  return mn > 2 * hl ? (2 * hl) + '+' + (mn - 2 * hl) : String(mn);
}
function evOf_(mid) { return rows_('FEvents').filter(e => e.match === mid); }
function fbOp_(b) {
  const f = find_('Matches', b.match); if (!f) return { err: 'notfound' };
  const m = f.o, t = Date.now(), hl = +m.halfLen || 45, A = b.act;
  if (A === 'start') { m.period = '1'; m.clockBase = '0'; m.clockStart = String(t); m.status = 'live'; }
  else if (A === 'pause') { if (m.clockStart) { m.clockBase = String(secs_(m, t)); m.clockStart = ''; } }
  else if (A === 'resume') { if (!m.clockStart) { m.clockStart = String(t); if (!m.period) m.period = '1'; m.status = 'live'; } }
  else if (A === 'ht') { m.period = 'HT'; m.clockBase = String(hl * 60); m.clockStart = ''; }
  else if (A === 'second') { m.period = '2'; m.clockBase = String(hl * 60); m.clockStart = String(t); m.status = 'live'; }
  else if (A === 'ft') { m.clockBase = String(secs_(m, t)); m.clockStart = ''; m.period = 'FT'; m.status = 'done'; }
  else if (A === 'setmin') { m.clockBase = String(Math.max(0, +b.min || 0) * 60); if (m.clockStart) m.clockStart = String(t); }
  else if (A === 'goal' || A === 'card') {
    if (b.team !== 'A' && b.team !== 'B') return { err: 'team' };
    const kind = A === 'goal' ? (['goal', 'pen', 'own'].indexOf(b.kind) >= 0 ? b.kind : 'goal') : (b.kind === 'red' ? 'red' : 'yellow');
    sh_('FEvents').appendRow([uid_(), m.id, kind, b.team, String(b.player || ''), minLabel_(m, t), String(b.assist || ''), String(t)]);
  }
  else if (A === 'undo') {
    const s = sh_('FEvents'), v = s.getDataRange().getValues();
    for (let i = v.length - 1; i > 0; i--) if (v[i][1] === m.id) { s.deleteRow(i + 1); break; }
  }
  else return { err: 'act' };
  const ev = evOf_(m.id); let a = 0, c = 0;
  ev.forEach(e => {
    if (e.kind === 'goal' || e.kind === 'pen') { e.team === 'A' ? a++ : c++; }
    else if (e.kind === 'own') { e.team === 'A' ? c++ : a++; }
  });
  m.scoreA = String(a); m.scoreB = String(c);
  m.minute = m.period ? String(Math.floor(secs_(m, t) / 60) + 1) : '';
  put_('Matches', f);
  return { ok: 1, m: m, ev: ev };
}

// ================= ক্রিকেট (বল বাই বল) =================
function bls_(o) { const p = String(o || '0').split('.'); return (parseInt(p[0]) || 0) * 6 + Math.min(5, parseInt(p[1]) || 0); }
function ovs_(b) { return Math.floor(b / 6) + '.' + (b % 6); }
function balls_(mid) { return rows_('Balls').filter(x => x.match === mid); }
function tok_(x) {
  const bat = +x.runs || 0, ext = +x.ext || 0; let t;
  if (x.etype === 'wd') t = ext > 1 ? 'Wd+' + (ext - 1) : 'Wd';
  else if (x.etype === 'nb') t = bat ? 'Nb+' + bat : 'Nb';
  else if (x.etype === 'bye') t = 'B' + ext;
  else if (x.etype === 'lb') t = 'LB' + ext;
  else t = bat === 0 ? '•' : String(bat);
  return x.wkt ? 'W' : t;
}
function ckCalc_(m, bl) {
  const st = { A: { r: 0, w: 0, b: 0, s: '', n: '', bo: '', tk: [], c: 0 }, B: { r: 0, w: 0, b: 0, s: '', n: '', bo: '', tk: [], c: 0 } };
  bl.forEach(x => {
    const q = st[x.inn]; if (!q) return; q.c++;
    const bat = +x.runs || 0, ext = +x.ext || 0, et = x.etype, legal = !(et === 'wd' || et === 'nb');
    q.r += bat + ext; if (legal) q.b++; if (x.wkt) q.w++;
    let s = x.striker, n = x.nonStriker;
    if (x.wkt) { if (x.out && x.out === n) n = x.newBat; else s = x.newBat; }
    const run = et === 'wd' ? ext - 1 : (et === 'bye' || et === 'lb') ? ext : bat;
    if (run % 2 === 1) { const z = s; s = n; n = z; }
    q.tk.push(tok_(x));
    if (legal && q.b % 6 === 0) { const z = s; s = n; n = z; q.bo = ''; q.tk.push('|'); } else q.bo = x.bowler;
    q.s = s; q.n = n;
  });
  ['A', 'B'].forEach(k => { m['score' + k] = String(st[k].r); m['wkt' + k] = String(st[k].w); m['overs' + k] = ovs_(st[k].b); });
  const cur = m.bat === 'B' ? 'B' : 'A', q = st[cur];
  if (q.c > 0) { m.striker = q.s; m.nonStriker = q.n; m.bowler = q.bo; }
  m.recent = q.tk.slice(-14).join(' ');
}
function ckOp_(b) {
  const f = find_('Matches', b.match); if (!f) return { err: 'notfound' };
  const m = f.o, t = Date.now(), A = b.act; let inn = m.bat === 'B' ? 'B' : 'A', undoRow = null, calc = true;
  if (A === 'sel') {
    ['striker', 'nonStriker', 'bowler'].forEach(k => { if (b[k] != null) m[k] = String(b[k]); });
    calc = false;
  }
  else if (A === 'setbat') {
    m.bat = b.side === 'B' ? 'B' : 'A'; inn = m.bat;
    if (!balls_(m.id).some(x => x.inn === inn)) { m.striker = ''; m.nonStriker = ''; m.bowler = ''; }
    if (m.status === 'upcoming') m.status = 'live';
  }
  else if (A === 'ball') {
    const et = ['wd', 'nb', 'bye', 'lb'].indexOf(b.etype) >= 0 ? b.etype : '';
    const r = Math.max(0, Math.min(+b.runs || 0, 7));
    let bat = 0, ext = 0;
    if (et === 'wd') ext = 1 + r; else if (et === 'nb') { ext = 1; bat = r; } else if (et === 'bye' || et === 'lb') ext = r; else bat = r;
    const s = m.striker, n = m.nonStriker, bo = m.bowler;
    if (!s || !n || !bo) return { err: 'players' };
    if (s === n) return { err: 'same' };
    let wk = '', out = '', fl = '', nbat = '';
    if (b.wkt && b.wkt.type) { wk = String(b.wkt.type); out = b.wkt.who === 'N' ? n : s; fl = String(b.wkt.fielder || ''); nbat = String(b.wkt.newBat || ''); }
    const over = Math.floor(bls_(m['overs' + inn]) / 6);
    sh_('Balls').appendRow([uid_(), m.id, inn, String(over), s, n, bo, String(bat), String(ext), et, wk, out, fl, nbat, String(t)]);
    m.bat = inn; if (m.status !== 'live') m.status = 'live';
  }
  else if (A === 'undo') {
    const bs = sh_('Balls'), v = bs.getDataRange().getValues();
    for (let i = v.length - 1; i > 0; i--) if (v[i][1] === m.id && v[i][2] === inn) { undoRow = { s: v[i][4], n: v[i][5], bo: v[i][6] }; bs.deleteRow(i + 1); break; }
    if (!undoRow) return { err: 'empty' };
  }
  else return { err: 'act' };
  if (!calc) { put_('Matches', f); return { ok: 1, m: m }; }
  const bl = balls_(m.id);
  ckCalc_(m, bl);
  if (undoRow) {
    if (!bl.some(x => x.inn === inn)) { m.striker = undoRow.s; m.nonStriker = undoRow.n; }
    m.bowler = undoRow.bo;
  }
  put_('Matches', f);
  return { ok: 1, m: m, balls: bl };
}

// ================= খেলাধুলা: কে কে খেলবে ও বিজয়ী =================
function gameOp_(b) {
  const g = find_('Games', b.game); if (!g) return { err: 'notfound' };
  const s = sh_('GameEntries'), v = s.getDataRange().getValues(), mine = [];
  for (let i = 1; i < v.length; i++) if (v[i][1] === b.game) mine.push({ i: i + 1, member: String(v[i][2]) });
  if (b.op === 'gset') {
    const want = (b.members || []).map(String), have = mine.map(x => x.member);
    mine.filter(x => want.indexOf(x.member) < 0).map(x => x.i).sort((p, q) => q - p).forEach(i => s.deleteRow(i));
    const add = want.filter(id => have.indexOf(id) < 0).map(id => [uid_(), b.game, id, '']);
    if (add.length) s.getRange(s.getLastRow() + 1, 1, add.length, 4).setValues(add);
  } else if (b.op === 'gwin') {
    const x = mine.find(y => y.member === String(b.member)), res = ['1', '2', '3'].indexOf(String(b.res)) >= 0 ? String(b.res) : '';
    if (x) s.getRange(x.i, 4).setValue(res); else s.appendRow([uid_(), b.game, String(b.member), res]);
  } else if (b.op === 'grem') {
    const x = mine.find(y => y.member === String(b.member)); if (x) s.deleteRow(x.i);
  }
  const MM = mem_(), ent = rows_('GameEntries').filter(x => x.game === b.game), nm = x => (MM[x.member] || {}).name || '?';
  g.o.participants = ent.map(nm).join(', ');
  const med = ['', '🥇', '🥈', '🥉'];
  g.o.winner = [1, 2, 3].map(k => { const w = ent.filter(x => x.result === String(k)).map(nm); return w.length ? med[k] + ' ' + w.join(', ') : ''; }).filter(Boolean).join(' · ');
  put_('Games', g);
  return { ok: 1, game: g.o, entries: ent };
}
