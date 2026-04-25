-- Husky Confeiteiro Suite — Supabase schema completo para Vercel

create extension if not exists "pgcrypto";

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  sku text,
  name text not null,
  category text,
  price numeric default 0,
  cost numeric default 0,
  stock numeric default 0,
  min_stock numeric default 0,
  active boolean default true,
  channel text,
  description text,
  image text,
  created_at date default current_date
);

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  segment text,
  status text,
  total_spent numeric default 0,
  notes text,
  created_at date default current_date
);

create table if not exists suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text,
  phone text,
  category text,
  rating numeric default 5,
  notes text,
  created_at date default current_date
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete set null,
  customer_name text,
  customer_phone text,
  customer_address text,
  delivery_type text default 'Entrega',
  status text default 'Aguardando pagamento',
  channel text default 'App do cliente',
  payment text default 'Pix',
  created_at date default current_date,
  due_date date
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id) on delete restrict,
  qty numeric default 1
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete set null,
  qty numeric default 1,
  channel text,
  payment text,
  total numeric default 0,
  created_at date default current_date
);

create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  category text,
  description text,
  value numeric default 0,
  created_at date default current_date
);

create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid references suppliers(id) on delete set null,
  description text,
  value numeric default 0,
  status text,
  created_at date default current_date
);

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text,
  budget numeric default 0,
  leads numeric default 0,
  sales numeric default 0,
  status text,
  start_date date,
  objective text,
  created_at date default current_date
);

create table if not exists social_posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  platform text,
  format text,
  status text,
  publish_date date,
  caption text,
  goal text,
  created_at date default current_date
);

create table if not exists employees (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  department text,
  salary numeric default 0,
  status text,
  performance numeric default 0
);

create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  owner text,
  priority text,
  status text,
  due_date date
);

create index if not exists idx_orders_phone on orders(customer_phone);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_products_active on products(active);
create index if not exists idx_sales_date on sales(created_at);

insert into products (sku, name, category, price, cost, stock, min_stock, active, channel, description, image)
values
('HUSKY-BRI-250', 'Lambe Lambe Brigadeiro', 'Bolo de pote 250ml', 18, 7.5, 12, 4, true, 'WhatsApp / iFood', 'Bolo de chocolate com camadas cremosas de brigadeiro.', 'assets/bolo-brigadeiro.svg'),
('HUSKY-MAR-250', 'Abana Rabo', 'Bolo de pote 250ml', 18, 7.8, 10, 4, true, 'WhatsApp / iFood', 'Bolo de chocolate com maracujá: doce, ácido e perfeito.', 'assets/bolo-maracuja.svg'),
('HUSKY-PRE-250', 'Uivo de Prestígio', 'Bolo de pote 250ml', 18, 7.7, 8, 4, true, 'WhatsApp / iFood', 'Chocolate com coco cremoso em camadas marcantes.', 'assets/bolo-prestigio.svg'),
('HUSKY-ORE-250', 'Pata Crocante', 'Bolo de pote 250ml', 18, 8.1, 9, 4, true, 'WhatsApp / iFood', 'Creme de leite ninho com Oreo crocante.', 'assets/bolo-oreo.svg')
on conflict do nothing;
