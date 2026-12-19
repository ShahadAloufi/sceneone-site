-- ============================================================================
-- PRODUCTION TALENT ACQUISITION  —  run once in the Supabase SQL Editor.
-- Idempotent: safe to paste and re-run in full, any number of times.
--
-- SHAPE, and why:
--   talent_profiles       the PERSON, stored once. Deduped on a normalised
--                         phone, so someone applying to a second project adds
--                         an application, never a second copy of themselves.
--   talent_projects       a film. Carries the public slug that the
--                         registration link is built from, and the open/closed
--                         switch.
--   talent_departments    the lookup, grouped by the five stages. A TABLE and
--                         not an enum, so adding a department is a row rather
--                         than a migration.
--   talent_applications   profile x project. The status, the internal note and
--                         the assignee live here — they are facts about ONE
--                         application, not about the person.
--   talent_application_departments   which departments that application chose.
--
-- ACCESS: every table is staff-only on read (is_staff = admin/super_admin).
-- READERS DELIBERATELY CANNOT SEE ANY OF IT: a reader passes is_admin but not
-- is_staff, and an applicant's phone number is not theirs to browse — the same
-- rule the member-cards bucket follows.
-- The public form never touches these tables: /api/talent-apply reads and
-- writes on the service role, so there is no anon policy anywhere below.
-- ============================================================================

-- ---- departments ----------------------------------------------------------
create table if not exists public.talent_departments (
  id         text primary key,
  stage      text not null check (stage in
               ('development','pre_production','production','post_production','distribution')),
  name_ar    text not null,
  name_en    text not null,
  sort       int  not null default 0,
  active     boolean not null default true
);

insert into public.talent_departments (id, stage, name_ar, name_en, sort) values
  ('directing',      'development',     'الإخراج',                          'Directing',                    20),
  ('producing',      'development',     'الإنتاج والتخطيط الإنتاجي',       'Producing & production planning', 30),
  ('casting',        'pre_production',  'التمثيل والكاستينغ',              'Acting & casting',             40),
  ('locations',      'pre_production',  'المواقع والتنسيق المحلي',         'Locations & local coordination', 50),
  ('ad_team',        'pre_production',  'إدارة موقع التصوير والمساعدون',   'Assistant directing & set management', 60),
  ('camera',         'production',      'التصوير والإضاءة',                'Camera & lighting',            70),
  ('art',            'production',      'التصميم الفني والديكور والإكسسوارات', 'Art, set design & props',   80),
  ('costume_makeup', 'production',      'الملابس والمكياج',                'Costume & make-up',            90),
  ('sound',          'production',      'الصوت والموسيقى',                 'Sound & music',               100),
  ('editing',        'post_production', 'المونتاج',                         'Editing',                     110),
  ('post',           'post_production', 'ما بعد الإنتاج والتصحيح اللوني',  'Post-production & colour',    120),
  ('vfx',            'post_production', 'المؤثرات البصرية والرسوم',        'VFX & motion graphics',       130),
  ('festivals',      'distribution',    'المهرجانات والتوزيع',             'Festivals & distribution',    140),
  ('marketing',      'distribution',    'التسويق والمحتوى',                'Marketing & content',         150),
  ('other',          'distribution',    'مجال آخر',                         'Another area',                900)
on conflict (id) do update
  set stage = excluded.stage, name_ar = excluded.name_ar,
      name_en = excluded.name_en, sort = excluded.sort;

-- Screenwriting is NOT a department on a crew call. Scene One already has a
-- funnel for writers (/submit, /services, the hosting programme), and on a film
-- already in development the script exists — so an open call would collect
-- applications that have to be declined for a structural reason rather than
-- anything about the person.
-- DEACTIVATED, not deleted: a delete would fail once any application
-- referenced the row, and a future writers'-room project may well want it back.
-- The form only ever lists active rows.
update public.talent_departments set active = false where id = 'writing';

-- ---- projects -------------------------------------------------------------
create table if not exists public.talent_projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title_ar    text not null,
  title_en    text,
  kicker_ar   text,
  blurb_ar    text,
  is_open     boolean not null default true,
  created_at  timestamptz not null default now()
);

-- The first project. Re-running leaves an edited row alone.
insert into public.talent_projects (slug, title_ar, title_en, kicker_ar, blurb_ar) values
  ('laysa-haraj', 'ليس حرج', 'Laysa Haraj', 'فيلم قصير سعودي · القطيف',
   'نعمل في سين ون على تطوير فيلم قصير مستوحى من تجربة حقيقية، ونرغب في التعرف على المهتمين بالمشاركة في صناعته.')
on conflict (slug) do nothing;

-- ---- the person, once -----------------------------------------------------
create table if not exists public.talent_profiles (
  id          uuid primary key default gen_random_uuid(),
  full_name   text not null,
  city        text not null,
  phone       text not null,
  -- Digits only, country code dropped: the dedupe key. A person who writes
  -- +966 5x once and 05x the next time is ONE profile, which is the whole
  -- point of splitting the person from the application.
  phone_key   text not null,
  email       text,
  portfolio_url text,
  intro       text,
  experience  text check (experience in ('professional','independent','beginner')),
  future_consent boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index if not exists talent_profiles_phone_key_idx
  on public.talent_profiles (phone_key);
create index if not exists talent_profiles_email_idx on public.talent_profiles (lower(email));
create index if not exists talent_profiles_city_idx  on public.talent_profiles (city);

-- ---- the application ------------------------------------------------------
create table if not exists public.talent_applications (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.talent_projects(id) on delete cascade,
  profile_id  uuid not null references public.talent_profiles(id) on delete cascade,
  status      text not null default 'new' check (status in
                ('new','under_review','contacted','meeting_scheduled',
                 'potential','confirmed','not_selected')),
  availability text check (availability in ('soon','depends','later')),
  consent     boolean not null,
  note        text,
  assigned_to uuid references public.admins(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- One application per person per project. A second submission UPDATES rather
  -- than piling up duplicates for staff to sift.
  unique (project_id, profile_id)
);
create index if not exists talent_applications_project_idx
  on public.talent_applications (project_id, created_at desc);
create index if not exists talent_applications_status_idx
  on public.talent_applications (status);

create table if not exists public.talent_application_departments (
  application_id uuid not null references public.talent_applications(id) on delete cascade,
  department_id  text not null references public.talent_departments(id),
  primary key (application_id, department_id)
);
create index if not exists talent_app_depts_dept_idx
  on public.talent_application_departments (department_id);

-- ---- RLS: staff only, read only; every write goes through the service role --
alter table public.talent_departments            enable row level security;
alter table public.talent_projects               enable row level security;
alter table public.talent_profiles               enable row level security;
alter table public.talent_applications           enable row level security;
alter table public.talent_application_departments enable row level security;

drop policy if exists "staff read talent departments" on public.talent_departments;
create policy "staff read talent departments" on public.talent_departments
  for select to authenticated using ( public.is_staff(auth.uid()) );

drop policy if exists "staff read talent projects" on public.talent_projects;
create policy "staff read talent projects" on public.talent_projects
  for select to authenticated using ( public.is_staff(auth.uid()) );
drop policy if exists "staff write talent projects" on public.talent_projects;
create policy "staff write talent projects" on public.talent_projects
  for update to authenticated using ( public.is_staff(auth.uid()) )
  with check ( public.is_staff(auth.uid()) );
drop policy if exists "staff create talent projects" on public.talent_projects;
create policy "staff create talent projects" on public.talent_projects
  for insert to authenticated with check ( public.is_staff(auth.uid()) );

drop policy if exists "staff read talent profiles" on public.talent_profiles;
create policy "staff read talent profiles" on public.talent_profiles
  for select to authenticated using ( public.is_staff(auth.uid()) );

drop policy if exists "staff read talent applications" on public.talent_applications;
create policy "staff read talent applications" on public.talent_applications
  for select to authenticated using ( public.is_staff(auth.uid()) );
-- Status, the internal note and the assignee are the only things staff change,
-- and they change them straight from the dashboard under RLS — no endpoint, the
-- same way the kanban writes co_reader_id today.
drop policy if exists "staff update talent applications" on public.talent_applications;
create policy "staff update talent applications" on public.talent_applications
  for update to authenticated using ( public.is_staff(auth.uid()) )
  with check ( public.is_staff(auth.uid()) );

drop policy if exists "staff read talent app departments" on public.talent_application_departments;
create policy "staff read talent app departments" on public.talent_application_departments
  for select to authenticated using ( public.is_staff(auth.uid()) );

grant select on public.talent_departments to authenticated;
grant select, insert, update on public.talent_projects to authenticated;
grant select on public.talent_profiles to authenticated;
grant select, update on public.talent_applications to authenticated;
grant select on public.talent_application_departments to authenticated;
grant all on public.talent_departments, public.talent_projects, public.talent_profiles,
             public.talent_applications, public.talent_application_departments
  to service_role;

-- `updated_at` on both rows a resubmission touches.
create or replace function public.touch_talent_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end; $$;
drop trigger if exists trg_talent_profiles_touch on public.talent_profiles;
create trigger trg_talent_profiles_touch before update on public.talent_profiles
  for each row execute function public.touch_talent_updated_at();
drop trigger if exists trg_talent_applications_touch on public.talent_applications;
create trigger trg_talent_applications_touch before update on public.talent_applications
  for each row execute function public.touch_talent_updated_at();
