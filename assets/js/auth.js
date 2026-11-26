import { sb } from '/assets/js/supabase.js';
/* Phone login uses an internal email. If signup says "email invalid", change this domain to one you own. */
export const PSEUDO_DOMAIN = 'phone.physiocarebd.com';
export const normPhone = (p) => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('880')) d = d.slice(2); return d; };
export const toEmail = (id) => { id = String(id).trim(); return id.includes('@') ? id.toLowerCase() : `${normPhone(id)}@${PSEUDO_DOMAIN}`; };
export const ROLE_BN = { super_admin: 'মেইন অ্যাডমিন', owner: 'মালিক', branch_manager: 'সেন্টার ম্যানেজার', doctor: 'ডাক্তার', physiotherapist: 'থেরাপিস্ট', receptionist: 'রিসেপশনিস্ট', accountant: 'অ্যাকাউন্টেন্ট', pharmacy_manager: 'ফার্মেসি ম্যানেজার', employee: 'কর্মী', patient: 'রোগী' };
export async function myProfile() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  return data;
}
