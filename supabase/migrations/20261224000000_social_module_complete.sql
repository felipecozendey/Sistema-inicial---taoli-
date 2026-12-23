-- ============================================================================
-- Social module: complete backend for src/services/social.ts
-- Creates: public_profiles view, social columns on profiles, posts rework,
-- groups/group_members/group_posts/polls/tags/events, user_blocks,
-- moderation_actions, storage bucket 'social', RPCs and RLS everywhere.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Helper: is the current user a Master?
-- ---------------------------------------------------------------------------
create or replace function public.is_master()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'master'
  )
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles: social columns (safe defaults for existing users)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists username text,
  add column if not exists display_name text,
  add column if not exists avatar_url text,
  add column if not exists banner_url text,
  add column if not exists bio text,
  add column if not exists motivational_phrase text,
  add column if not exists is_private boolean not null default false,
  add column if not exists is_banned boolean not null default false,
  add column if not exists updated_at timestamptz;

create unique index if not exists profiles_username_key
  on public.profiles (username);

-- ---------------------------------------------------------------------------
-- 2. posts: align with the code (author_id / kind / is_deleted). Table is
--    empty (0 rows), so rebuilding it is lossless.
-- ---------------------------------------------------------------------------
drop policy if exists posts_select on public.posts;
drop policy if exists posts_insert on public.posts;
drop policy if exists posts_update on public.posts;
drop policy if exists posts_delete on public.posts;

alter table public.posts
  drop column if exists user_id,
  add column if not exists author_id uuid references public.profiles(id) on delete cascade,
  add column if not exists kind text not null default 'reminder'
    check (kind in ('photo', 'reminder')),
  add column if not exists is_deleted boolean not null default false;

create index if not exists posts_author_idx on public.posts (author_id, created_at desc);

alter table public.posts enable row level security;

create policy posts_select on public.posts
  for select to authenticated
  using (true);

create policy posts_insert on public.posts
  for insert to authenticated
  with check (author_id = auth.uid());

create policy posts_update on public.posts
  for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

create policy posts_delete on public.posts
  for delete to authenticated
  using (author_id = auth.uid() or public.is_master());

-- ---------------------------------------------------------------------------
-- 3. groups
-- ---------------------------------------------------------------------------
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  cover_url text,
  created_by uuid not null references public.profiles(id) on delete cascade,
  is_closed boolean not null default false,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists groups_created_by_idx on public.groups (created_by);

alter table public.groups enable row level security;

create policy groups_select on public.groups
  for select to authenticated
  using (true);

create policy groups_insert on public.groups
  for insert to authenticated
  with check (created_by = auth.uid());

create policy groups_update on public.groups
  for update to authenticated
  using (created_by = auth.uid() or public.is_master())
  with check (created_by = auth.uid() or public.is_master());

create policy groups_delete on public.groups
  for delete to authenticated
  using (created_by = auth.uid() or public.is_master());

-- ---------------------------------------------------------------------------
-- 4. group_members
-- ---------------------------------------------------------------------------
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'member' check (status in ('member', 'pending')),
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index if not exists group_members_user_idx on public.group_members (user_id);

alter table public.group_members enable row level security;

create policy group_members_select on public.group_members
  for select to authenticated
  using (true);

create policy group_members_insert on public.group_members
  for insert to authenticated
  with check (user_id = auth.uid());

create policy group_members_update on public.group_members
  for update to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  )
  with check (true);

create policy group_members_delete on public.group_members
  for delete to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  );

-- ---------------------------------------------------------------------------
-- 5. group_member_events (audit of entries/exits, fed by trigger)
-- ---------------------------------------------------------------------------
create table if not exists public.group_member_events (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  event text not null check (event in ('joined', 'left', 'removed', 'approved', 'rejected', 'request_sent')),
  actor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists group_member_events_group_idx on public.group_member_events (group_id, created_at desc);
create index if not exists group_member_events_user_idx on public.group_member_events (user_id);

alter table public.group_member_events enable row level security;

create policy group_member_events_select on public.group_member_events
  for select to authenticated
  using (true);

create or replace function public.fn_group_member_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.group_member_events (group_id, user_id, event, actor_id)
    values (
      new.group_id, new.user_id,
      case when new.status = 'member' then 'joined' else 'request_sent' end,
      auth.uid()
    );
    return new;
  elsif tg_op = 'UPDATE' then
    if old.status = 'pending' and new.status = 'member' then
      insert into public.group_member_events (group_id, user_id, event, actor_id)
      values (new.group_id, new.user_id, 'approved', auth.uid());
    end if;
    return new;
  else
    insert into public.group_member_events (group_id, user_id, event, actor_id)
    values (
      old.group_id, old.user_id,
      case
        when exists (
          select 1 from public.groups g
          where g.id = old.group_id and g.created_by = auth.uid()
        ) then 'removed'
        else 'left'
      end,
      auth.uid()
    );
    return old;
  end if;
end;
$$;

drop trigger if exists trg_group_member_event on public.group_members;
create trigger trg_group_member_event
  after insert or update or delete on public.group_members
  for each row execute function public.fn_group_member_event();

-- ---------------------------------------------------------------------------
-- 6. group_posts
-- ---------------------------------------------------------------------------
create table if not exists public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'reminder' check (kind in ('photo', 'reminder')),
  content text,
  image_url text,
  is_deleted boolean not null default false,
  pinned_at timestamptz,
  pinned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists group_posts_group_idx on public.group_posts (group_id, created_at desc);

alter table public.group_posts enable row level security;

create policy group_posts_select on public.group_posts
  for select to authenticated
  using (true);

create policy group_posts_insert on public.group_posts
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.group_members gm
      where gm.group_id = group_id and gm.user_id = auth.uid() and gm.status = 'member'
    )
  );

create policy group_posts_update on public.group_posts
  for update to authenticated
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  )
  with check (true);

create policy group_posts_delete on public.group_posts
  for delete to authenticated
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  );

-- ---------------------------------------------------------------------------
-- 7. group_polls / options / votes
-- ---------------------------------------------------------------------------
create table if not exists public.group_polls (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  question text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  closes_at timestamptz,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists group_polls_group_idx on public.group_polls (group_id, created_at desc);

alter table public.group_polls enable row level security;

create policy group_polls_select on public.group_polls
  for select to authenticated
  using (true);

create policy group_polls_insert on public.group_polls
  for insert to authenticated
  with check (created_by = auth.uid());

create policy group_polls_update on public.group_polls
  for update to authenticated
  using (
    created_by = auth.uid()
    or exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  )
  with check (true);

create table if not exists public.group_poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.group_polls(id) on delete cascade,
  option_text text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists group_poll_options_poll_idx on public.group_poll_options (poll_id, position);

alter table public.group_poll_options enable row level security;

create policy group_poll_options_select on public.group_poll_options
  for select to authenticated
  using (true);

create policy group_poll_options_insert on public.group_poll_options
  for insert to authenticated
  with check (
    exists (
      select 1 from public.group_polls p
      where p.id = poll_id and p.created_by = auth.uid()
    )
  );

create table if not exists public.group_poll_votes (
  poll_id uuid not null references public.group_polls(id) on delete cascade,
  option_id uuid not null references public.group_poll_options(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

alter table public.group_poll_votes enable row level security;

create policy group_poll_votes_select on public.group_poll_votes
  for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.group_polls p
      join public.groups g on g.id = p.group_id
      where p.id = poll_id and g.created_by = auth.uid()
    )
    or public.is_master()
  );

create policy group_poll_votes_insert on public.group_poll_votes
  for insert to authenticated
  with check (user_id = auth.uid());

create policy group_poll_votes_update on public.group_poll_votes
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 8. group_member_tags
-- ---------------------------------------------------------------------------
create table if not exists public.group_member_tags (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  color text not null default '#58CC02',
  expires_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index if not exists group_member_tags_group_idx on public.group_member_tags (group_id);

alter table public.group_member_tags enable row level security;

create policy group_member_tags_select on public.group_member_tags
  for select to authenticated
  using (true);

create policy group_member_tags_insert on public.group_member_tags
  for insert to authenticated
  with check (
    created_by = auth.uid()
    and exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
  );

create policy group_member_tags_delete on public.group_member_tags
  for delete to authenticated
  using (
    exists (
      select 1 from public.groups g
      where g.id = group_id and g.created_by = auth.uid()
    )
    or public.is_master()
  );

-- ---------------------------------------------------------------------------
-- 9. user_blocks
-- ---------------------------------------------------------------------------
create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

alter table public.user_blocks enable row level security;

create policy user_blocks_select on public.user_blocks
  for select to authenticated
  using (blocker_id = auth.uid() or blocked_id = auth.uid());

create policy user_blocks_insert on public.user_blocks
  for insert to authenticated
  with check (blocker_id = auth.uid() and blocked_id <> auth.uid());

create policy user_blocks_delete on public.user_blocks
  for delete to authenticated
  using (blocker_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 10. moderation_actions
-- ---------------------------------------------------------------------------
create table if not exists public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null,
  target_user_id uuid references public.profiles(id) on delete set null,
  target_post_id uuid,
  target_group_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists moderation_actions_created_idx on public.moderation_actions (created_at desc);

alter table public.moderation_actions enable row level security;

create policy moderation_actions_select on public.moderation_actions
  for select to authenticated
  using (true);

create policy moderation_actions_insert on public.moderation_actions
  for insert to authenticated
  with check (actor_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 11. public_profiles view (bypasses RLS, public read, hides banned users)
-- ---------------------------------------------------------------------------
create or replace view public.public_profiles as
select
  id,
  username,
  display_name,
  avatar_url,
  banner_url,
  bio,
  motivational_phrase,
  is_private,
  is_banned,
  created_at
from public.profiles
where not is_banned;

grant select on public.public_profiles to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 12. RPCs
-- ---------------------------------------------------------------------------

-- 12.1 Username availability
create or replace function public.check_username_available(
  target_username text,
  current_user_id uuid default null
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.profiles
    where username is not null
      and lower(username) = lower(target_username)
      and id is distinct from current_user_id
  )
$$;

-- 12.2 Master: moderate feed post (soft delete / restore)
create or replace function public.master_moderate_post(
  target_post_id uuid,
  delete_it boolean,
  reason text default 'Moderação Master'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_master() then
    raise exception 'Apenas usuários Master podem moderar posts.';
  end if;

  update public.posts
  set is_deleted = delete_it
  where id = target_post_id;

  insert into public.moderation_actions (actor_id, action, target_post_id, details)
  values (
    auth.uid(),
    case when delete_it then 'delete_post' else 'restore_post' end,
    target_post_id,
    jsonb_build_object('reason', reason, 'timestamp', now())
  );
end;
$$;

-- 12.3 Master: ban / unban user
create or replace function public.master_set_user_ban(
  target_id uuid,
  banned boolean,
  reason text default 'Moderação Master'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_master() then
    raise exception 'Apenas usuários Master podem banir usuários.';
  end if;

  update public.profiles
  set is_banned = banned
  where id = target_id;

  insert into public.moderation_actions (actor_id, action, target_user_id, details)
  values (
    auth.uid(),
    case when banned then 'ban_user' else 'unban_user' end,
    target_id,
    jsonb_build_object('reason', reason, 'timestamp', now())
  );
end;
$$;

-- 12.4 Group owner (or Master): pin / unpin group post
create or replace function public.pin_group_post(
  p_group_id uuid,
  p_post_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not (
    exists (
      select 1 from public.groups
      where id = p_group_id and created_by = auth.uid()
    )
    or public.is_master()
  ) then
    raise exception 'Apenas o dono do grupo pode fixar posts.';
  end if;

  update public.group_posts
  set pinned_at = now(), pinned_by = auth.uid()
  where id = p_post_id and group_id = p_group_id;

  insert into public.moderation_actions (actor_id, action, target_post_id, target_group_id, details)
  values (auth.uid(), 'pin_group_post', p_post_id, p_group_id, jsonb_build_object('timestamp', now()));
end;
$$;

create or replace function public.unpin_group_post(
  p_group_id uuid,
  p_post_id uuid
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not (
    exists (
      select 1 from public.groups
      where id = p_group_id and created_by = auth.uid()
    )
    or public.is_master()
  ) then
    raise exception 'Apenas o dono do grupo pode desafixar posts.';
  end if;

  update public.group_posts
  set pinned_at = null, pinned_by = null
  where id = p_post_id and group_id = p_group_id;

  insert into public.moderation_actions (actor_id, action, target_post_id, target_group_id, details)
  values (auth.uid(), 'unpin_group_post', p_post_id, p_group_id, jsonb_build_object('timestamp', now()));
end;
$$;

-- 12.5 Poll results (aggregated counts per option)
create or replace function public.get_group_poll_results(
  p_poll_id uuid
)
returns table (option_id uuid, vote_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select option_id, count(*)::bigint as vote_count
  from public.group_poll_votes
  where poll_id = p_poll_id
  group by option_id
$$;

-- 12.6 Master: delete / restore group post
create or replace function public.master_delete_group_post(
  group_post_id uuid,
  reason text default 'Moderação Master'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_master() then
    raise exception 'Apenas usuários Master podem moderar posts de grupo.';
  end if;

  update public.group_posts
  set is_deleted = true
  where id = group_post_id;

  insert into public.moderation_actions (actor_id, action, target_post_id, details)
  values (auth.uid(), 'delete_group_post', group_post_id, jsonb_build_object('reason', reason, 'timestamp', now()));
end;
$$;

create or replace function public.master_restore_group_post(
  group_post_id uuid,
  reason text default 'Moderação Master'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_master() then
    raise exception 'Apenas usuários Master podem moderar posts de grupo.';
  end if;

  update public.group_posts
  set is_deleted = false
  where id = group_post_id;

  insert into public.moderation_actions (actor_id, action, target_post_id, details)
  values (auth.uid(), 'restore_group_post', group_post_id, jsonb_build_object('reason', reason, 'timestamp', now()));
end;
$$;

-- 12.7 Master: delete group
create or replace function public.master_delete_group(
  group_id uuid,
  reason text default 'Moderação Master'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_master() then
    raise exception 'Apenas usuários Master podem deletar grupos.';
  end if;

  update public.groups
  set is_deleted = true
  where id = group_id;

  insert into public.moderation_actions (actor_id, action, target_group_id, details)
  values (auth.uid(), 'delete_group', group_id, jsonb_build_object('reason', reason, 'timestamp', now()));
end;
$$;

-- ---------------------------------------------------------------------------
-- 13. Storage bucket 'social' (avatars, banners, posts, groups covers)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('social', 'social', true)
on conflict (id) do nothing;

drop policy if exists "social_read" on storage.objects;
drop policy if exists "social_owner_insert" on storage.objects;
drop policy if exists "social_owner_update" on storage.objects;
drop policy if exists "social_owner_delete" on storage.objects;

create policy "social_read" on storage.objects
  for select using (bucket_id = 'social');

create policy "social_owner_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'social' and owner = auth.uid());

create policy "social_owner_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'social' and owner = auth.uid())
  with check (bucket_id = 'social' and owner = auth.uid());

create policy "social_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'social' and owner = auth.uid());
