create table if not exists rider_lines (
  user_id text primary key,
  pack text not null,
  updated_at timestamptz not null default now()
);
