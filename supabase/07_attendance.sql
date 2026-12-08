-- হাজিরা খাতা (উপস্থিত / অনুপস্থিত / নতুন / পেমেন্ট / বকেয়া)
-- Supabase > SQL Editor > New query > পুরোটা পেস্ট করে Run দিন। একাধিকবার চালালেও সমস্যা নেই।
begin;

-- রোগীর বাড়তি তথ্য। পুরনো রোগীরা "নিয়মিত" ধরা হবে, এরপর যারা যোগ হবে তারা প্রথম দিন "নতুন"।
alter table patients add column if not exists dx text;
alter table patients add column if not exists visit_fee numeric not null default 0;   -- প্রতিদিনের ফি (প্যাকেজ রোগীর ০)
alter table patients add column if not exists att_end date;                            -- চিকিৎসা শেষ হলে
alter table patients add column if not exists att_new boolean not null default false;
alter table patients alter column att_new set default true;
alter table patients add column if not exists att_start date;
update patients set att_start = (now() at time zone 'Asia/Dhaka')::date - 1 where att_start is null;
alter table patients alter column att_start set default (now() at time zone 'Asia/Dhaka')::date;

-- আইডির ধরন (text বা uuid) আপনার ডাটাবেসের টেবিল থেকে নেওয়া হয়
do $do$
declare pt text; bt text; ut text;
begin
  select format_type(atttypid, atttypmod) into pt from pg_attribute where attrelid = 'patients'::regclass and attname = 'id';
  select format_type(atttypid, atttypmod) into bt from pg_attribute where attrelid = 'branches'::regclass and attname = 'id';
  select format_type(atttypid, atttypmod) into ut from pg_attribute where attrelid = 'profiles'::regclass and attname = 'id';
  execute format($t$
    create table if not exists attendance (
      id uuid primary key default gen_random_uuid(),
      patient_id %s not null references patients(id) on delete cascade,
      branch_id %s not null references branches(id) on delete cascade,
      date date not null,
      status text not null check (status in ('present','absent')),
      at timestamptz not null default now(),
      charge numeric not null default 0,   -- ওই দিন মোট ফি-তে যা যোগ হয়েছে
      marked_by %s references profiles(id) on delete set null,
      unique (patient_id, date)
    )$t$, pt, bt, ut);
end $do$;
create index if not exists attendance_branch_date on attendance (branch_id, date);
-- টেবিলে সরাসরি কেউ ঢুকতে পারবে না; সব কাজ নিচের ফাংশন দিয়ে (অনুমতি যাচাইসহ)
alter table attendance enable row level security;

create or replace function att_today() returns date language sql stable as
$$ select (now() at time zone 'Asia/Dhaka')::date $$;

-- কে ডাকছে ও কোন সেন্টার দেখতে পারবে
create or replace function att_ctx(p_branch text, out role text, out branch text)
language plpgsql stable security definer set search_path = public as $$
declare me profiles;
begin
  select * into me from profiles where id::text = auth.uid()::text and status::text = 'active';
  if me.id is null or me.role::text not in ('admin','branch','therapist') then raise exception 'অনুমতি নেই'; end if;
  role := me.role::text;
  branch := case when role = 'admin' then p_branch else me.branch_id::text end;
  if branch is null then raise exception 'সেন্টার বাছুন'; end if;
end $$;

-- একটি দিনের পুরো খাতা
create or replace function att_board(p_date date, p_branch text default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare c record; money boolean; res json;
begin
  select * into c from att_ctx(p_branch);
  money := c.role <> 'therapist';
  with days as (select distinct date from attendance where branch_id::text = c.branch and date < p_date),
  r as (
    select p.id, p.name, p.phone, p.dx, p.att_end,
      coalesce(a.status, case when p_date < att_today() and exists (select 1 from attendance x where x.branch_id::text = c.branch and x.date = p_date) then 'absent' else 'waiting' end) as status,
      a.at,
      (p.att_new and p.att_start = p_date) as is_new,
      s.visits, s.last_visit,
      (select count(*) from days d where d.date >= p.att_start and d.date > coalesce(s.last_visit, p.att_start - 1)) as gap,
      (select name from profiles where id = a.marked_by) as staff,
      case when money then p.visit_fee end as visit_fee,
      case when money then coalesce(m.today, 0) end as paid_today,
      case when money then coalesce(m.pending_today, 0) end as pending_today,
      case when money then greatest(coalesce(p.fee, 0) - coalesce(m.total, 0), 0) end as due
    from patients p
    left join attendance a on a.patient_id = p.id and a.date = p_date
    left join lateral (select count(*) filter (where x.date <= p_date) as visits, max(x.date) filter (where x.date < p_date) as last_visit
      from attendance x where x.patient_id = p.id and x.status = 'present') s on true
    left join lateral (select sum(amount) as total, sum(amount) filter (where y.date = p_date) as today,
      sum(amount) filter (where y.date = p_date and y.status::text = 'pending') as pending_today
      from payments y where y.patient_id = p.id and y.status::text <> 'rejected') m on true
    where p.branch_id::text = c.branch
      and (a.id is not null or (p.att_start <= p_date and (p.att_end is null or p_date <= p.att_end)) or coalesce(m.today, 0) > 0)
  )
  select coalesce(json_agg(r order by r.name), '[]'::json) into res from r;
  return res;
end $$;

-- উপস্থিত / অনুপস্থিত / মুছে দেওয়া (p_status = 'clear')
create or replace function att_mark(p_patient text, p_status text, p_date date default null, p_charge numeric default null) returns void
language plpgsql security definer set search_path = public as $$
declare p patients; c record; d date := coalesce(p_date, att_today()); old attendance; ch numeric := 0;
begin
  select * into p from patients where id::text = p_patient for update;
  if p.id is null then raise exception 'রোগী পাওয়া যায়নি'; end if;
  select * into c from att_ctx(p.branch_id::text);
  if c.branch is distinct from p.branch_id::text then raise exception 'অনুমতি নেই'; end if;
  if d > att_today() then raise exception 'ভবিষ্যতের হাজিরা দেওয়া যাবে না'; end if;
  if c.role = 'therapist' and d <> att_today() then raise exception 'থেরাপিস্ট শুধু আজকের হাজিরা দিতে পারবেন'; end if;
  if p_status not in ('present','absent','clear') then raise exception 'ভুল অবস্থা'; end if;
  if p_charge < 0 then raise exception 'ফি ঋণাত্মক হতে পারে না'; end if;
  select * into old from attendance where patient_id = p.id and date = d;
  if p_status = 'present' then
    -- আগে থেকেই উপস্থিত থাকলে দ্বিতীয়বার ফি যোগ হবে না
    if old.status = 'present' then return; end if;
    ch := case when c.role = 'therapist' then p.visit_fee else coalesce(p_charge, p.visit_fee) end;
  end if;
  if c.role = 'therapist' and old.status = 'present' then raise exception 'উপস্থিতি বাতিল করতে সেন্টার ম্যানেজারকে বলুন'; end if;
  update patients set fee = coalesce(fee, 0) - coalesce(old.charge, 0) + ch,
    att_start = least(att_start, d),
    att_end = case when p_status = 'present' then null else att_end end
    where id = p.id;
  if p_status = 'clear' then
    delete from attendance where patient_id = p.id and date = d;
  else
    insert into attendance (patient_id, branch_id, date, status, charge, marked_by) values (p.id, p.branch_id, d, p_status, ch, auth.uid())
    on conflict (patient_id, date) do update set status = excluded.status, charge = excluded.charge, marked_by = excluded.marked_by, at = now();
  end if;
end $$;

-- টাকা জমা। অ্যাডমিনের জমা সাথে সাথে অনুমোদিত, সেন্টার ম্যানেজারের জমা অনুমোদনের অপেক্ষায় (আগের নিয়ম)
create or replace function att_pay(p_patient text, p_amount numeric, p_present boolean default true, p_date date default null, p_charge numeric default null) returns void
language plpgsql security definer set search_path = public as $$
declare p patients; c record; d date := coalesce(p_date, att_today());
begin
  select * into p from patients where id::text = p_patient;
  if p.id is null then raise exception 'রোগী পাওয়া যায়নি'; end if;
  select * into c from att_ctx(p.branch_id::text);
  if c.role = 'therapist' or c.branch is distinct from p.branch_id::text then raise exception 'অনুমতি নেই'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'টাকার পরিমাণ দিন'; end if;
  if d > att_today() then raise exception 'ভবিষ্যতের তারিখ দেওয়া যাবে না'; end if;
  if p_present then perform att_mark(p_patient, 'present', d, p_charge); end if;
  if c.role = 'admin' then
    insert into payments (patient_id, branch_id, amount, status, created_by, date) values (p.id, p.branch_id, p_amount, 'approved', auth.uid(), d);
  else
    insert into payments (patient_id, branch_id, amount, status, created_by, date) values (p.id, p.branch_id, p_amount, 'pending', auth.uid(), d);
  end if;
end $$;

-- নতুন রোগী: যোগ হওয়ার সাথে সাথে আজ উপস্থিত
create or replace function att_new_patient(p_name text, p_phone text, p_dx text, p_visit_fee numeric, p_package_fee numeric, p_paid numeric, p_branch text default null) returns text
language plpgsql security definer set search_path = public as $$
declare c record; pid patients.id%type; bid patients.branch_id%type;
begin
  select * into c from att_ctx(p_branch);
  if coalesce(trim(p_name), '') = '' then raise exception 'রোগীর নাম দিন'; end if;
  bid := c.branch;
  if p_visit_fee < 0 or p_package_fee < 0 or p_paid < 0 then raise exception 'টাকা ঋণাত্মক হতে পারে না'; end if;
  insert into patients (name, phone, branch_id, dx, visit_fee, fee, therapist_ids, package, total_sessions)
  values (trim(p_name), p_phone, bid, p_dx,
    case when c.role = 'therapist' then 0 else coalesce(p_visit_fee, 0) end,
    case when c.role = 'therapist' then 0 else coalesce(p_package_fee, 0) end,
    case when c.role = 'therapist' then array[auth.uid()] else '{}' end, '', 0)
  returning id into pid;
  perform att_mark(pid::text, 'present');
  if coalesce(p_paid, 0) > 0 then perform att_pay(pid::text, p_paid, false); end if;
  return pid::text;
end $$;

-- রোগীর রোগ, দৈনিক ফি, চিকিৎসা শেষ / আবার চালু
create or replace function att_patient_set(p_patient text, p_dx text, p_visit_fee numeric, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
declare p patients; c record;
begin
  select * into p from patients where id::text = p_patient;
  if p.id is null then raise exception 'রোগী পাওয়া যায়নি'; end if;
  select * into c from att_ctx(p.branch_id::text);
  if c.role = 'therapist' or c.branch is distinct from p.branch_id::text then raise exception 'অনুমতি নেই'; end if;
  if p_visit_fee < 0 then raise exception 'ফি ঋণাত্মক হতে পারে না'; end if;
  update patients set dx = p_dx, visit_fee = coalesce(p_visit_fee, 0),
    att_end = case when p_active then null else coalesce(att_end, att_today() - 1) end,
    -- আবার চালু করলে মাঝের বন্ধ দিনগুলো অনুপস্থিত ধরা হবে না
    att_start = case when p_active and att_end is not null then att_today() else att_start end,
    att_new = case when p_active and att_end is not null then false else att_new end
    where id = p.id;
end $$;

-- বকেয়া তালিকা ও চিকিৎসা শেষ হওয়া রোগী সহ
create or replace function att_dues(p_branch text default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare c record; res json;
begin
  select * into c from att_ctx(p_branch);
  if c.role = 'therapist' then raise exception 'অনুমতি নেই'; end if;
  select coalesce(json_agg(r order by r.due desc), '[]'::json) into res from (
    select p.id, p.name, p.phone, p.dx, p.visit_fee, p.att_end, coalesce(p.fee, 0) as fee, coalesce(m.total, 0) as paid,
      greatest(coalesce(p.fee, 0) - coalesce(m.total, 0), 0) as due,
      (select max(date) from attendance a where a.patient_id = p.id and a.status = 'present') as last_visit
    from patients p
    left join lateral (select sum(amount) as total from payments y where y.patient_id = p.id and y.status::text <> 'rejected') m on true
    where p.branch_id::text = c.branch and (coalesce(p.fee, 0) > coalesce(m.total, 0) or p.att_end is not null)
  ) r;
  return res;
end $$;

-- খাতা + বিশ্লেষণ: দিনভিত্তিক হিসাব, প্রতিটি ভিজিটের সারি, বেশি অনুপস্থিত রোগী
create or replace function att_report(p_from date, p_to date, p_branch text default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare c record; res json; money boolean;
begin
  select * into c from att_ctx(p_branch);
  money := c.role <> 'therapist';
  if p_to - p_from > 366 or p_to < p_from then raise exception 'সর্বোচ্চ এক বছরের সময়সীমা দিন'; end if;
  with days as (select distinct date from attendance where branch_id::text = c.branch and date between p_from and p_to),
  m as (  -- প্রত্যাশিত রোগী × খোলা দিন
    select d.date, p.id, p.name, p.phone, a.status, a.at, a.marked_by,
      case when a.status = 'present' then 'present' when a.status = 'absent' or d.date < att_today() then 'absent' else 'waiting' end as st,
      (p.att_new and p.att_start = d.date) as is_new,
      exists (select 1 from payments y where y.patient_id = p.id and y.date = d.date and y.status::text <> 'rejected') as has_paid
    from days d
    join patients p on p.branch_id::text = c.branch
    left join attendance a on a.patient_id = p.id and a.date = d.date
    where a.id is not null or (p.att_start <= d.date and (p.att_end is null or d.date <= p.att_end))
  )
  select json_build_object(
    'daily', (select coalesce(json_agg(x order by x.date), '[]'::json) from (
        select date, count(*) filter (where st = 'present' and has_paid) as paid, count(*) filter (where st = 'present' and not has_paid) as unpaid,
          count(*) filter (where st = 'absent') as absent, count(*) filter (where st = 'present' and is_new) as new,
          case when money then (select coalesce(sum(amount), 0) from payments y where y.branch_id::text = c.branch and y.date = m.date and y.status::text <> 'rejected') end as money
        from m group by date) x),
    'absentees', (select coalesce(json_agg(x order by x.absent desc, x.name), '[]'::json) from (
        select id, name, phone, count(*) filter (where st = 'absent') as absent, count(*) filter (where st = 'present') as present
        from m group by id, name, phone having count(*) filter (where st = 'absent') > 0 order by 4 desc limit 10) x),
    'rows', (select coalesce(json_agg(x order by x.date desc, x.at desc), '[]'::json) from (
        select a.date, a.at, p.name, p.phone, p.dx, (p.att_new and p.att_start = a.date) as is_new,
          (select count(*) from attendance v where v.patient_id = p.id and v.status = 'present' and v.date <= a.date) as session,
          case when money then (select coalesce(sum(amount), 0) from payments y where y.patient_id = p.id and y.date = a.date and y.status::text <> 'rejected') end as payment,
          case when money then greatest(coalesce(p.fee, 0) - (select coalesce(sum(amount), 0) from payments y where y.patient_id = p.id and y.status::text <> 'rejected'), 0) end as due,
          (select name from profiles where id = a.marked_by) as staff
        from attendance a join patients p on p.id = a.patient_id
        where a.branch_id::text = c.branch and a.status = 'present' and a.date between p_from and p_to) x)
  ) into res;
  return res;
end $$;

revoke all on function att_ctx(text), att_board(date, text), att_mark(text, text, date, numeric), att_pay(text, numeric, boolean, date, numeric),
  att_new_patient(text, text, text, numeric, numeric, numeric, text), att_patient_set(text, text, numeric, boolean), att_dues(text), att_report(date, date, text) from public, anon;
grant execute on function att_board(date, text), att_mark(text, text, date, numeric), att_pay(text, numeric, boolean, date, numeric),
  att_new_patient(text, text, text, numeric, numeric, numeric, text), att_patient_set(text, text, numeric, boolean), att_dues(text), att_report(date, date, text) to authenticated;

-- নিজে-পরীক্ষা: একটি নমুনা রোগী দিয়ে সব ফাংশন চালিয়ে সাথে সাথে মুছে ফেলা হয়।
-- কোনো টেবিলের গঠন না মিললে এখানেই error আসবে এবং পুরো স্ক্রিপ্ট বাতিল হবে (কিছুই বদলাবে না)।
do $do$
declare adm text; br text; pid text;
begin
  select id::text into adm from profiles where role::text = 'admin' and status::text = 'active' limit 1;
  select id::text into br from branches limit 1;
  if adm is null or br is null then raise notice 'অ্যাডমিন বা সেন্টার নেই, পরীক্ষা বাদ'; return; end if;
  begin
    perform set_config('request.jwt.claim.sub', adm, true);
    perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
    pid := att_new_patient('পরীক্ষা', '01000000000', 'test', 100, 0, 50, br);
    perform att_pay(pid, 10);
    perform att_mark(pid, 'absent');
    perform att_mark(pid, 'clear');
    perform att_patient_set(pid, 'test', 0, false);
    perform att_patient_set(pid, 'test', 0, true);
    perform att_mark(pid, 'present');
    perform att_board(att_today(), br);
    perform att_dues(br);
    perform att_report(att_today() - 6, att_today(), br);
    raise exception 'att_selftest_ok';
  exception when raise_exception then
    if sqlerrm <> 'att_selftest_ok' then raise; end if;
  end;
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('request.jwt.claims', '', true);
end $do$;

notify pgrst, 'reload schema';
commit;

select 'হাজিরা খাতা চালু হয়েছে ✅' as result;
