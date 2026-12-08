-- ওয়েবসাইটের "মোট রোগী" ও "রিকভারি" গণনা: সাইট এডিটে লেখা সংখ্যা + এখন থেকে যারা যোগ হবে
-- Supabase > SQL Editor-এ পুরোটা পেস্ট করে Run দিন। আগে 07_attendance.sql চালানো থাকতে হবে।
begin;

-- আগের রোগীরা গোনা হবে না (তারা মূল সংখ্যার ভেতরেই ধরা), এরপরের সবাই গোনা হবে
alter table patients add column if not exists att_counted boolean not null default false;
alter table patients alter column att_counted set default true;
alter table patients add column if not exists att_recovered boolean not null default false;

create or replace function pc_added() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'patients', count(*) filter (where att_counted),
    'recovered', count(*) filter (where att_recovered and att_end is not null))
  from patients
$$;
grant execute on function pc_added() to anon, authenticated;

create or replace function att_recover(p_patient text, p_recovered boolean) returns void
language plpgsql security definer set search_path = public as $$
declare p patients; c record;
begin
  select * into p from patients where id::text = p_patient;
  if p.id is null then raise exception 'রোগী পাওয়া যায়নি'; end if;
  select * into c from att_ctx(p.branch_id::text);
  if c.role = 'therapist' or c.branch is distinct from p.branch_id::text then raise exception 'অনুমতি নেই'; end if;
  update patients set att_recovered = p_recovered where id = p.id;
end $$;
revoke all on function att_recover(text, boolean) from public, anon;
grant execute on function att_recover(text, boolean) to authenticated;

notify pgrst, 'reload schema';
commit;

select pc_added() as added_so_far;
