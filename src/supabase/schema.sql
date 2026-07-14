-- Create profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  nama text not null,
  email text not null,
  role text not null check (role in ('siswa', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for profiles
alter table public.profiles enable row level security;

-- Profiles RLS Policies
create policy "Allow public read access to profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Allow users to update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Allow users to insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);


-- Create trigger for new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nama, email, role, created_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'siswa'),
    coalesce(new.created_at, now())
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- Create laporan table
create table public.laporan (
  id uuid default gen_random_uuid() primary key,
  judul text not null,
  deskripsi text not null,
  kategori text not null check (kategori in (
    'Toilet/WC', 'Kursi', 'Meja', 'Lampu', 'AC', 'Kipas', 
    'Pintu', 'Jendela', 'Laboratorium', 'Perpustakaan', 'Lainnya'
  )),
  lokasi text not null,
  foto_url text,
  status text not null default 'Menunggu' check (status in ('Menunggu', 'Diproses', 'Selesai')),
  created_by uuid references public.profiles(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for laporan
alter table public.laporan enable row level security;

-- Helper function to check if user is admin
create or replace function public.is_admin(user_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from public.profiles
    where id = user_id and role = 'admin'
  );
end;
$$ language plpgsql security definer;

-- Laporan RLS Policies
create policy "Siswa can view their own reports and Admin can view all"
  on public.laporan for select
  to authenticated
  using (
    auth.uid() = created_by or public.is_admin(auth.uid())
  );

create policy "Siswa and Admin can create reports"
  on public.laporan for insert
  to authenticated
  with check (
    auth.uid() = created_by
  );

create policy "Siswa can edit pending reports and Admin can edit all"
  on public.laporan for update
  to authenticated
  using (
    (auth.uid() = created_by and status = 'Menunggu') or public.is_admin(auth.uid())
  )
  with check (
    (auth.uid() = created_by and status = 'Menunggu') or public.is_admin(auth.uid())
  );

create policy "Admin can delete reports"
  on public.laporan for delete
  to authenticated
  using (
    public.is_admin(auth.uid())
  );


-- Create komentar table
create table public.komentar (
  id uuid default gen_random_uuid() primary key,
  laporan_id uuid references public.laporan(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  komentar text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for komentar
alter table public.komentar enable row level security;

-- Komentar RLS Policies
create policy "Users can view comments on reports they can access"
  on public.komentar for select
  to authenticated
  using (
    exists (
      select 1 from public.laporan
      where id = komentar.laporan_id
    )
  );

create policy "Users can insert comments on reports they can access"
  on public.komentar for insert
  to authenticated
  with check (
    auth.uid() = user_id and
    exists (
      select 1 from public.laporan
      where id = komentar.laporan_id
    )
  );


-- Auto-update updated_at for laporan
create or replace function public.update_modified_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace trigger update_laporan_updated_at
  before update on public.laporan
  for each row execute procedure public.update_modified_column();


-- Enable Realtime for tables
alter publication supabase_realtime add table public.laporan, public.komentar;

-- ==========================================
-- STORAGE SETUP (laporan-foto bucket)
-- ==========================================

-- Create storage bucket for laporan-foto if it doesn't exist
insert into storage.buckets (id, name, public)
values ('laporan-foto', 'laporan-foto', true)
on conflict (id) do nothing;

-- Drop existing storage policies if they exist to avoid collision errors
drop policy if exists "Allow public read access to laporan-foto" on storage.objects;
drop policy if exists "Allow authenticated users to upload to laporan-foto" on storage.objects;
drop policy if exists "Allow users to update/delete their own uploads" on storage.objects;

-- Create policies for storage
create policy "Allow public read access to laporan-foto"
  on storage.objects for select
  using (bucket_id = 'laporan-foto');

create policy "Allow authenticated users to upload to laporan-foto"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'laporan-foto');

create policy "Allow users to update/delete their own uploads"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'laporan-foto')
  with check (bucket_id = 'laporan-foto');

