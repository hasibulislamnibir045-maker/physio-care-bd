-- প্যাচ: সেন্টার ম্যানেজার নিজের সেন্টারের রোগী/থেরাপিস্ট/স্টাফের পাসওয়ার্ড রিসেট করতে পারবে (SQL Editor-এ একবার চালান)
create or replace function admin_reset_password(p_id uuid, p_pass text) returns void language plpgsql security definer set search_path=public, extensions as $$
declare t profiles;
begin
  select * into t from profiles where id=p_id;
  if not (is_admin() or (me_role()='branch' and t.branch_id=me_branch() and t.role in ('patient','therapist','staff'))) then raise exception 'অনুমতি নেই'; end if;
  if length(p_pass) < 6 then raise exception 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর'; end if;
  update auth.users set encrypted_password=crypt(p_pass, gen_salt('bf')) where id=p_id;
end $$;
