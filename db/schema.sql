create table if not exists students (
  number integer primary key check (number between 1 and 99),
  name text not null
);

create table if not exists attendance_records (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  student_number integer,
  attendance_type text not null check (attendance_type in ('인정', '질병', '미인정')),
  attendance_category text not null check (attendance_category in ('결석', '지각', '조퇴', '결과')),
  period_start text not null,
  period_end text not null,
  reason text not null,
  date date not null,
  submitted_by_role text not null check (submitted_by_role in ('학생', '학부모')),
  parent_name text,
  relationship text,
  contact_info text,
  created_date timestamptz not null default now()
);

-- 체험 계정으로 만든 가상 기록. 관리자 화면에는 나타나지 않는다.
alter table attendance_records add column if not exists is_demo boolean not null default false;

create index if not exists attendance_records_date_idx on attendance_records (date);
create index if not exists attendance_records_created_idx on attendance_records (created_date desc);

create table if not exists rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  hits integer not null default 1
);
