-- ============================================================
-- Physio Care BD  |  Migration 001  |  Public website (Phase 3)
-- Supabase > SQL Editor > New query > paste all > Run
-- ============================================================
create extension if not exists pgcrypto;

-- ---------- branches ----------
create table if not exists branches (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  address text,
  phone text,
  hours text,
  lat numeric,
  lng numeric,
  map_embed text,
  is_head_office boolean not null default false,
  is_active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- CMS tables ----------
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  icon text default '🩺', title text not null, description text,
  sort int not null default 0, is_active boolean not null default true
);
create table if not exists machines (
  id uuid primary key default gen_random_uuid(),
  name text not null, image_url text, usage text, rules text[] default '{}',
  sort int not null default 0, is_active boolean not null default true
);
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id) on delete set null,
  name text not null, designation text, qualification text, photo_url text, bio text,
  is_doctor boolean not null default false,
  sort int not null default 0, is_active boolean not null default true
);
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  title text not null, url text not null, thumb_url text,
  sort int not null default 0, is_active boolean not null default true
);
create table if not exists gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null, caption text,
  sort int not null default 0, is_active boolean not null default true
);
create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null, rating int not null check (rating between 1 and 5), body text not null,
  is_active boolean not null default false,   -- admin approve korle true
  created_at timestamptz not null default now()
);
create table if not exists site_settings (
  key text primary key,
  value jsonb not null
);

-- ---------- online appointment requests (public insert only) ----------
create table if not exists appointment_requests (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid references branches(id),
  name text not null check (char_length(name) between 2 and 60),
  phone text not null check (phone ~ '^01[0-9]{9}$'),
  preferred_date date not null,
  preferred_time text check (char_length(preferred_time) <= 10),
  problem text check (char_length(problem) <= 200),
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists appt_req_branch_date on appointment_requests (branch_id, preferred_date);

-- ---------- Row Level Security ----------
alter table branches enable row level security;
alter table services enable row level security;
alter table machines enable row level security;
alter table team_members enable row level security;
alter table videos enable row level security;
alter table gallery enable row level security;
alter table testimonials enable row level security;
alter table site_settings enable row level security;
alter table appointment_requests enable row level security;

-- public read (only active rows)
create policy "public read branches"     on branches     for select to anon, authenticated using (is_active);
create policy "public read services"     on services     for select to anon, authenticated using (is_active);
create policy "public read machines"     on machines     for select to anon, authenticated using (is_active);
create policy "public read team"         on team_members for select to anon, authenticated using (is_active);
create policy "public read videos"       on videos       for select to anon, authenticated using (is_active);
create policy "public read gallery"      on gallery      for select to anon, authenticated using (is_active);
create policy "public read testimonials" on testimonials for select to anon, authenticated using (is_active);
create policy "public read settings"     on site_settings for select to anon, authenticated using (true);

-- anon can only INSERT a pending request for a future date. Nobody can read requests from the browser.
create policy "public create request" on appointment_requests for insert to anon, authenticated
  with check (status = 'pending' and preferred_date >= current_date);

-- NOTE: no insert/update/delete policies on CMS tables yet.
-- Until Phase 4 (roles) you edit content from Supabase > Table Editor.

-- ---------- public media bucket ----------
insert into storage.buckets (id, name, public)
values ('public-media', 'public-media', true)
on conflict (id) do nothing;

-- ---------- seed (existing site data, edit later) ----------
insert into branches (code, name, address, phone, hours, is_head_office, sort) values
 ('FRD-HO', 'ফরিদপুর প্রধান শাখা', 'ঝিলটুলি, ফরিদপুর (বিদ্যুৎ অফিস ও অম্বিকা হল এর বিপরীতে)', '01XXXXXXXXX', 'সকাল ৯টা – রাত ৮টা', true, 1)
on conflict (code) do nothing;

insert into services (icon, title, description, sort) values
 ('🦴','মাসকুলোস্কেলেটাল থেরাপি','হাড়, জয়েন্ট ও পেশির ব্যথার চিকিৎসা।',1),
 ('🧠','নিউরো রিহ্যাবিলিটেশন','স্ট্রোক ও স্নায়ুজনিত সমস্যায় পুনর্বাসন।',2),
 ('🏃','স্পোর্টস ইনজুরি','আঘাত থেকে নিরাপদে ফেরার পরিকল্পনা।',3),
 ('🧘','ব্যায়াম ও পোশ্চার গাইড','সঠিক ব্যায়াম ও বসার ভঙ্গি।',4);

insert into machines (name, usage, rules, sort) values
 ('TENS','তীব্র ও দীর্ঘস্থায়ী ব্যথা কমাতে ব্যবহার হয়।', array['পেসমেকার থাকলে ব্যবহার করা যাবে না','গর্ভাবস্থায় পেটে/কোমরে দেওয়া যাবে না','কাটা বা ক্ষতস্থানে নয়','থেরাপিস্টের তত্ত্বাবধানে সেশন'],1),
 ('আল্ট্রাসাউন্ড থেরাপি','পেশি ও লিগামেন্টের ব্যথা, ফোলা ও জমাট ভাব কমাতে।', array['চোখ ও প্রজনন অঙ্গে নয়','গর্ভাবস্থায় পেটে নয়','ধাতব ইমপ্লান্ট থাকলে আগে জানান'],2),
 ('IFT','গভীর পেশি ও জয়েন্টের ব্যথায় বৈদ্যুতিক উদ্দীপনা।', array['পেসমেকার থাকলে নয়','অনুভূতি কম থাকলে আগে জানান','অস্বস্তি হলে সাথে সাথে বলুন'],3);

insert into site_settings (key, value) values
 ('site', '{"name":"ফিজিও কেয়ার বাংলাদেশ","whatsapp":"8801XXXXXXXXX","email":"info@example.com","footer":"সুস্থ ও সচল জীবনের পথে আপনার সঙ্গী।"}'),
 ('hero', '{"chip":"অভিজ্ঞ ফিজিওথেরাপি সেবা","title":"ব্যথামুক্ত চলাফেরায় ফিরে আসুন","text":"আধুনিক মেশিন ও যত্নশীল থেরাপিস্টের তত্ত্বাবধানে আপনার প্রয়োজন অনুযায়ী চিকিৎসা পরিকল্পনা।"}'),
 ('about', '{"text":"Physio Care Bangladesh একটি আধুনিক ফিজিওথেরাপি ও পুনর্বাসন চিকিৎসা কেন্দ্র। ব্যথা, প্যারালাইসিস, স্নায়বিক সমস্যা ও বিশেষ চাহিদাসম্পন্ন শিশুদের মানসম্মত থেরাপি ও যত্ন প্রদান আমাদের লক্ষ্য।"}')
on conflict (key) do nothing;
