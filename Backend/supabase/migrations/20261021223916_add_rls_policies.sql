-- Turn on Row Level Security for every public table.
alter table public.profile enable row level security;
alter table public.landmark_location enable row level security;
alter table public.challenge enable row level security;
alter table public.challenge_completion enable row level security;
alter table public.course enable row level security;
alter table public.course_section enable row level security;
alter table public.course_enrollment enable row level security;
alter table public.challenge_assignment enable row level security;

-- Profiles: signed-in users can see leaderboard names,
-- but may create/update only their own profile.
create policy "Authenticated users can read profiles"
on public.profile for select
to authenticated
using (true);

create policy "Users can create their own profile"
on public.profile for insert
to authenticated
with check ((select auth.uid()) = profile_id);

create policy "Users can update their own profile"
on public.profile for update
to authenticated
using ((select auth.uid()) = profile_id)
with check ((select auth.uid()) = profile_id);

-- MVP: signed-in users may view map locations and daily challenges.
create policy "Authenticated users can read locations"
on public.landmark_location for select
to authenticated
using (true);

create policy "Authenticated users can read challenges"
on public.challenge for select
to authenticated
using (true);

-- A student may view only their own attempts.
create policy "Users can read their own challenge completions"
on public.challenge_completion for select
to authenticated
using ((select auth.uid()) = profile_id);

-- Course tables are intentionally locked down for now:
-- RLS is on, but there are no policies, so the mobile app cannot access them yet.