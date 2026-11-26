// ============================================================
// STEP: Supabase > Project Settings > API theke dui ta value niye ekhane boshao
// SUPABASE_URL      = Project URL
// SUPABASE_ANON_KEY = "anon public" key  (service_role key KOKHONO ekhane dibe na)
// ============================================================
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';

export const SUPABASE_URL = 'https://coqoqoxomjmvsbvkbgph.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_-0nPtEJ97cesIWNtkLUcgQ_afx9gjGg';

export const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const bn = (n) => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
export const safeUrl = (u) => /^https?:\/\//i.test(u || '') ? u : '';

export function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.className = 'on';
  setTimeout(() => (t.className = ''), 2800);
}
