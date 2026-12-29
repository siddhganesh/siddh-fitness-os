-- ==============================================================================
-- SIDDH FITNESS OS — Initial PostgreSQL Schema (Supabase)
-- Private single-user bodybuilding, nutrition, lifestyle & performance OS
-- ==============================================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. USER PROFILE
-- ------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Siddh',
  gender text not null default 'male' check (gender in ('male', 'female', 'other')),
  current_weight_kg numeric(5,2) not null default 56.00,
  height_cm numeric(5,1) not null default 177.8,
  height_confirmed boolean not null default false,
  target_weight_1_kg numeric(5,2) not null default 64.00,
  target_weight_2_kg numeric(5,2) not null default 68.00,
  primary_goal text not null default 'Muscle hypertrophy and healthy weight gain',
  long_term_goal text not null default 'Natural bodybuilding competition in 2028',
  training_experience text not null default 'unconfirmed'
    check (training_experience in ('unconfirmed', 'beginner', 'novice', 'intermediate', 'advanced')),
  training_frequency_days smallint not null default 6 check (training_frequency_days between 1 and 7),
  rest_day text not null default 'Sunday',
  diet_preference text not null default 'Primarily vegetarian, occasionally eggs and non-vegetarian food',
  current_meals_per_day smallint not null default 2,
  diet_budget text not null default 'Flexible',
  equipment_notes text not null default 'Standard commercial gym; exact inventory unknown',
  current_injuries text not null default 'None reported',
  abs_training_started boolean not null default false,
  weight_unit text not null default 'kg' check (weight_unit in ('kg', 'lb')),
  length_unit text not null default 'cm' check (length_unit in ('cm', 'in')),
  volume_unit text not null default 'L' check (volume_unit in ('L', 'oz')),
  currency text not null default 'INR',
  timezone text not null default 'Asia/Kolkata',
  language text not null default 'en' check (language in ('en', 'hinglish')),
  daily_calorie_target integer not null default 2650,
  daily_protein_target_g integer not null default 120,
  daily_carb_target_g integer not null default 350,
  daily_fat_target_g integer not null default 75,
  daily_water_target_l numeric(3,1) not null default 3.5,
  daily_sleep_target_h numeric(3,1) not null default 8.0,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 2. EXERCISE ENCYCLOPEDIA
-- ------------------------------------------------------------------------------
create table if not exists public.exercises (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade, -- null = system exercise
  name text not null,
  alt_names text[] not null default '{}',
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  equipment text not null,
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  mechanics text not null check (mechanics in ('Compound', 'Isolation')),
  recommended_rep_range text not null,
  recommended_sets smallint not null default 3,
  rest_seconds integer not null default 90,
  is_unilateral boolean not null default false,
  is_bodyweight boolean not null default false,
  is_assisted_machine boolean not null default false,
  setup_instructions text not null,
  execution_steps text[] not null default '{}',
  body_positioning text not null,
  grip_positioning text not null,
  breathing_technique text not null,
  range_of_motion text not null,
  tempo_control text not null,
  common_mistakes text[] not null default '{}',
  safety_considerations text[] not null default '{}',
  alternatives text[] not null default '{}',
  hinglish_summary text,
  media_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.exercise_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete cascade,
  note text not null default '',
  preferred_machine_id text,
  updated_at timestamptz not null default now(),
  unique (user_id, exercise_id)
);

-- ------------------------------------------------------------------------------
-- 3. WEEKLY WORKOUT PLAN (A/B Split)
-- ------------------------------------------------------------------------------
create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_of_week text not null check (day_of_week in ('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday')),
  day_index smallint not null check (day_index between 0 and 6),
  title text not null,
  focus text not null,
  is_rest_day boolean not null default false,
  notes text,
  updated_at timestamptz not null default now(),
  unique (user_id, day_of_week)
);

create table if not exists public.workout_plan_exercises (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.workout_plans(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete restrict,
  sort_order smallint not null,
  target_sets smallint not null default 3,
  target_rep_min smallint not null default 8,
  target_rep_max smallint not null default 12,
  warmup_sets smallint not null default 1,
  rest_seconds integer not null default 90,
  is_optional_core boolean not null default false,
  is_enabled boolean not null default true,
  notes text
);

-- ------------------------------------------------------------------------------
-- 4. WORKOUT SESSIONS & DETAILED SETS
-- ------------------------------------------------------------------------------
create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid references public.workout_plans(id) on delete set null,
  title text not null,
  day_of_week text not null,
  status text not null default 'active' check (status in ('active','paused','completed','cancelled')),
  started_at timestamptz not null default now(),
  paused_at timestamptz,
  total_paused_ms bigint not null default 0,
  finished_at timestamptz,
  duration_seconds integer,
  energy_level smallint check (energy_level between 1 and 5),
  session_notes text,
  total_working_sets integer not null default 0,
  total_independent_reps integer not null default 0,
  total_assisted_reps integer not null default 0,
  total_failed_reps integer not null default 0,
  independent_volume_kg numeric(12,2) not null default 0,
  assisted_nominal_volume_kg numeric(12,2) not null default 0,
  total_nominal_volume_kg numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.session_exercises (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete restrict,
  sort_order smallint not null,
  target_sets smallint not null default 3,
  target_rep_min smallint not null default 8,
  target_rep_max smallint not null default 12,
  rest_seconds integer not null default 90,
  is_skipped boolean not null default false,
  replaced_from_exercise_id text,
  notes text
);

create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_exercise_id uuid not null references public.session_exercises(id) on delete cascade,
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete restrict,
  set_number smallint not null,
  set_type text not null default 'working' check (set_type in (
    'warmup','working','top_set','back_off','drop_set','superset','bodyweight','assisted','timed'
  )),
  weight_kg numeric(7,2) not null default 0,
  weight_measurement_type text not null default 'total' check (weight_measurement_type in (
    'total','per_dumbbell','per_side','bar_plus_plates','machine_stack','bodyweight'
  )),
  machine_identifier text,
  side text check (side in ('both','left','right')),
  bodyweight_kg numeric(5,2),
  added_weight_kg numeric(6,2),
  assistance_weight_kg numeric(6,2),
  independent_reps integer not null default 0,
  assisted_reps integer not null default 0,
  failed_reps integer not null default 0,
  duration_seconds integer,
  rir numeric(3,1) check (rir between 0 and 10),
  rpe numeric(3,1) check (rpe between 1 and 10),
  rest_seconds integer,
  form_quality smallint check (form_quality between 1 and 5),
  pain_discomfort text,
  assistance_level text check (assistance_level in ('none','light','moderate','heavy')),
  spotter_notes text,
  notes text,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_sessions_user_started on public.workout_sessions(user_id, started_at desc);
create index if not exists idx_workout_sets_user_exercise on public.workout_sets(user_id, exercise_id, completed_at desc);

-- ------------------------------------------------------------------------------
-- 5. FOOD LIBRARY, MEAL LOGS & MEAL PLANS
-- ------------------------------------------------------------------------------
create table if not exists public.foods (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  diet_type text not null check (diet_type in ('veg','egg','non_veg','dairy','supplement')),
  serving_label text not null,
  serving_grams numeric(7,1) not null,
  calories numeric(7,1) not null,
  protein_g numeric(6,1) not null,
  carbs_g numeric(6,1) not null,
  fat_g numeric(6,1) not null,
  fiber_g numeric(6,1) default 0,
  estimated_cost_inr numeric(8,2) default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  meal_slot text not null,
  food_name text not null,
  food_id text,
  servings numeric(6,2) not null default 1,
  calories numeric(7,1) not null default 0,
  protein_g numeric(6,1) not null default 0,
  carbs_g numeric(6,1) not null default 0,
  fat_g numeric(6,1) not null default 0,
  cost_inr numeric(8,2) default 0,
  logged_at timestamptz not null default now()
);

create table if not exists public.meal_plan_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  meals jsonb not null default '[]'::jsonb,
  total_calories numeric(7,1) not null default 0,
  total_protein_g numeric(6,1) not null default 0,
  total_cost_inr numeric(8,2) not null default 0,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 6. WATER, SLEEP, RECOVERY, MEASUREMENTS, DIARY
-- ------------------------------------------------------------------------------
create table if not exists public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  amount_ml integer not null check (amount_ml > 0),
  logged_at timestamptz not null default now()
);

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null unique,
  bedtime text not null,
  wake_time text not null,
  duration_hours numeric(4,2) not null,
  quality smallint not null check (quality between 1 and 5),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.recovery_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  soreness smallint check (soreness between 1 and 5),
  stress smallint check (stress between 1 and 5),
  energy smallint check (energy between 1 and 5),
  motivation smallint check (motivation between 1 and 5),
  joint_pain_notes text,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  measured_date date not null default current_date,
  weight_kg numeric(5,2),
  neck_cm numeric(5,1),
  shoulders_cm numeric(5,1),
  chest_cm numeric(5,1),
  waist_cm numeric(5,1),
  hips_cm numeric(5,1),
  left_arm_cm numeric(5,1),
  right_arm_cm numeric(5,1),
  left_forearm_cm numeric(5,1),
  right_forearm_cm numeric(5,1),
  left_thigh_cm numeric(5,1),
  right_thigh_cm numeric(5,1),
  left_calf_cm numeric(5,1),
  right_calf_cm numeric(5,1),
  body_fat_estimate_pct numeric(4,1),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.transformation_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  taken_date date not null default current_date,
  pose text not null check (pose in ('front_relaxed','side_relaxed','back_relaxed','front_double_bicep','side_chest','back_double_bicep','most_muscular','abs_and_thigh')),
  storage_path text not null,
  weight_kg numeric(5,2),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  title text not null,
  content text not null,
  mood text,
  energy smallint check (energy between 1 and 5),
  hunger smallint check (hunger between 1 and 5),
  digestion smallint check (digestion between 1 and 5),
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------------------------
-- 7. DAILY ROUTINE & SCHEDULE GENERATOR
-- ------------------------------------------------------------------------------
create table if not exists public.routine_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  routine_type text not null default 'actual' check (routine_type in ('actual','suggested')),
  time_label text not null,
  start_time text not null,
  end_time text,
  title text not null,
  category text not null,
  is_fixed boolean not null default false,
  sort_order smallint not null,
  reminder_enabled boolean not null default false,
  notes text
);

create table if not exists public.routine_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  routine_item_id uuid not null references public.routine_items(id) on delete cascade,
  completed_date date not null default current_date,
  completed_at timestamptz not null default now(),
  unique (routine_item_id, completed_date)
);

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (Private Single-User Isolation)
-- ------------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_notes enable row level security;
alter table public.workout_plans enable row level security;
alter table public.workout_plan_exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.session_exercises enable row level security;
alter table public.workout_sets enable row level security;
alter table public.foods enable row level security;
alter table public.meal_logs enable row level security;
alter table public.meal_plan_templates enable row level security;
alter table public.water_logs enable row level security;
alter table public.sleep_logs enable row level security;
alter table public.recovery_logs enable row level security;
alter table public.body_measurements enable row level security;
alter table public.transformation_photos enable row level security;
alter table public.diary_entries enable row level security;
alter table public.routine_items enable row level security;
alter table public.routine_completions enable row level security;

create policy "profiles_own" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "exercises_read" on public.exercises for select using (user_id is null or auth.uid() = user_id);
create policy "exercises_write_own" on public.exercises for insert with check (auth.uid() = user_id);
create policy "exercises_update_own" on public.exercises for update using (auth.uid() = user_id);
create policy "exercises_delete_own" on public.exercises for delete using (auth.uid() = user_id);
create policy "exercise_notes_own" on public.exercise_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_plans_own" on public.workout_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_plan_exercises_own" on public.workout_plan_exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_sessions_own" on public.workout_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "session_exercises_own" on public.session_exercises for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "workout_sets_own" on public.workout_sets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "foods_read" on public.foods for select using (user_id is null or auth.uid() = user_id);
create policy "foods_write_own" on public.foods for insert with check (auth.uid() = user_id);
create policy "foods_update_own" on public.foods for update using (auth.uid() = user_id);
create policy "foods_delete_own" on public.foods for delete using (auth.uid() = user_id);
create policy "meal_logs_own" on public.meal_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "meal_plan_templates_own" on public.meal_plan_templates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "water_logs_own" on public.water_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sleep_logs_own" on public.sleep_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recovery_logs_own" on public.recovery_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "body_measurements_own" on public.body_measurements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transformation_photos_own" on public.transformation_photos for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "diary_entries_own" on public.diary_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "routine_items_own" on public.routine_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "routine_completions_own" on public.routine_completions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ------------------------------------------------------------------------------
-- 9. PRIVATE STORAGE BUCKET FOR TRANSFORMATION PHOTOS
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('transformation-photos', 'transformation-photos', false)
on conflict (id) do nothing;

create policy "transformation_storage_own_select" on storage.objects
  for select using (bucket_id = 'transformation-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "transformation_storage_own_insert" on storage.objects
  for insert with check (bucket_id = 'transformation-photos' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "transformation_storage_own_delete" on storage.objects
  for delete using (bucket_id = 'transformation-photos' and auth.uid()::text = (storage.foldername(name))[1]);
