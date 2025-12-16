/*
  # Auth and Profiles Setup
  
  ## Query Description:
  Creates the public profiles table to store user data linked to Supabase Auth.
  Sets up Row Level Security (RLS) to ensure users can only edit their own data.
  
  ## Structure Details:
  - Table: public.profiles
  - Columns: id (FK to auth.users), name, age, gender, looking_for, bio, image_url, created_at
  
  ## Security Implications:
  - RLS Enabled
  - Policies for Select (Public), Insert (Self), Update (Self)
*/

-- Create a table for public profiles
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  name text,
  age integer,
  gender text,
  looking_for text,
  bio text,
  image_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  constraint name_length check (char_length(name) >= 2)
);

-- Set up Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Allow everyone to view profiles (needed for matching later)
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

-- Allow users to insert their own profile
create policy "Users can insert their own profile." on public.profiles
  for insert with check (auth.uid() = id);

-- Allow users to update their own profile
create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);
