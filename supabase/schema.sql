create table if not exists public.cookbook_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.cookbook_state enable row level security;

drop policy if exists "Users can read their cookbook" on public.cookbook_state;
create policy "Users can read their cookbook"
  on public.cookbook_state for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their cookbook" on public.cookbook_state;
create policy "Users can create their cookbook"
  on public.cookbook_state for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their cookbook" on public.cookbook_state;
create policy "Users can update their cookbook"
  on public.cookbook_state for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recipe-images', 'recipe-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

drop policy if exists "Recipe images are publicly readable" on storage.objects;
create policy "Recipe images are publicly readable"
  on storage.objects for select
  to public
  using (bucket_id = 'recipe-images');

drop policy if exists "Users can upload their own recipe images" on storage.objects;
create policy "Users can upload their own recipe images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
