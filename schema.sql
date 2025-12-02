-- Create profiles table
create table profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  company_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create clients table
create table clients (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) not null,
  name text not null,
  email text,
  address text,
  currency text default 'USD',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create projects table
create table projects (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references clients(id) not null,
  name text not null,
  description text,
  hourly_rate numeric,
  status text check (status in ('active', 'completed', 'archived')) default 'active',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create tasks table
create table tasks (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects(id) not null,
  description text not null,
  hours numeric not null,
  rate numeric, -- Snapshot of rate at time of task creation
  status text check (status in ('pending', 'invoiced')) default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create invoices table
create table invoices (
  id uuid default gen_random_uuid() primary key,
  client_id uuid references clients(id) not null,
  issue_date date not null,
  due_date date,
  status text check (status in ('draft', 'sent', 'paid')) default 'draft',
  total_amount numeric default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create invoice_items table
create table invoice_items (
  id uuid default gen_random_uuid() primary key,
  invoice_id uuid references invoices(id) not null,
  description text not null,
  quantity numeric not null,
  unit_price numeric not null,
  amount numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table clients enable row level security;
alter table projects enable row level security;
alter table tasks enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;

-- Create policies
-- Profiles: Users can only see and edit their own profile
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Clients: Users can only see clients they created (via profile link)
create policy "Users can view own clients" on clients for select using (auth.uid() = user_id);
create policy "Users can insert own clients" on clients for insert with check (auth.uid() = user_id);
create policy "Users can update own clients" on clients for update using (auth.uid() = user_id);
create policy "Users can delete own clients" on clients for delete using (auth.uid() = user_id);

-- Projects: Users can see projects belonging to their clients
create policy "Users can view own projects" on projects for select using (
  exists (select 1 from clients where clients.id = projects.client_id and clients.user_id = auth.uid())
);
create policy "Users can insert own projects" on projects for insert with check (
  exists (select 1 from clients where clients.id = projects.client_id and clients.user_id = auth.uid())
);
create policy "Users can update own projects" on projects for update using (
  exists (select 1 from clients where clients.id = projects.client_id and clients.user_id = auth.uid())
);

-- Tasks: Users can see tasks belonging to their projects
create policy "Users can view own tasks" on tasks for select using (
  exists (select 1 from projects join clients on clients.id = projects.client_id where projects.id = tasks.project_id and clients.user_id = auth.uid())
);
create policy "Users can insert own tasks" on tasks for insert with check (
  exists (select 1 from projects join clients on clients.id = projects.client_id where projects.id = tasks.project_id and clients.user_id = auth.uid())
);
create policy "Users can update own tasks" on tasks for update using (
  exists (select 1 from projects join clients on clients.id = projects.client_id where projects.id = tasks.project_id and clients.user_id = auth.uid())
);

-- Invoices: Users can see invoices belonging to their clients
create policy "Users can view own invoices" on invoices for select using (
  exists (select 1 from clients where clients.id = invoices.client_id and clients.user_id = auth.uid())
);
create policy "Users can insert own invoices" on invoices for insert with check (
  exists (select 1 from clients where clients.id = invoices.client_id and clients.user_id = auth.uid())
);
create policy "Users can update own invoices" on invoices for update using (
  exists (select 1 from clients where clients.id = invoices.client_id and clients.user_id = auth.uid())
);

-- Invoice Items: Users can see items belonging to their invoices
create policy "Users can view own invoice items" on invoice_items for select using (
  exists (select 1 from invoices join clients on clients.id = invoices.client_id where invoices.id = invoice_items.invoice_id and clients.user_id = auth.uid())
);
create policy "Users can insert own invoice items" on invoice_items for insert with check (
  exists (select 1 from invoices join clients on clients.id = invoices.client_id where invoices.id = invoice_items.invoice_id and clients.user_id = auth.uid())
);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, company_name)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'company_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for new user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
