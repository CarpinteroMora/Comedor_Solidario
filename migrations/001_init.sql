create table if not exists comunidades (
  id serial primary key,
  nombre text not null unique
);

create table if not exists hermanos (
  id serial primary key,
  seudonimo text not null,
  notas text not null default '',
  movilidad_reducida boolean not null default false,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  unique (seudonimo)
);

create table if not exists fichas_movilidad (
  id serial primary key,
  hermano_id integer not null unique references hermanos(id) on delete cascade,
  tipo text not null check (tipo in ('reducida', 'nula')),
  ayudas text not null default '',
  cuidados text not null default '',
  contacto_emergencia text not null default '',
  notas text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists servicios (
  id serial primary key,
  fecha date not null unique,
  comunidad_id integer not null references comunidades(id),
  menu text not null default '',
  notas text not null default '',
  cerrado boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists atenciones (
  id serial primary key,
  servicio_id integer not null references servicios(id) on delete cascade,
  hermano_id integer not null references hermanos(id),
  aporte numeric(12, 2) not null default 0,
  raciones integer not null default 1 check (raciones >= 0),
  observaciones text not null default '',
  created_at timestamptz not null default now(),
  unique (servicio_id, hermano_id)
);

create table if not exists insumos_usados (
  id serial primary key,
  servicio_id integer not null references servicios(id) on delete cascade,
  nombre text not null,
  cantidad numeric(12, 2) not null default 0,
  unidad text not null default 'u',
  notas text not null default ''
);

create index if not exists idx_atenciones_servicio on atenciones(servicio_id);
create index if not exists idx_insumos_servicio on insumos_usados(servicio_id);
create index if not exists idx_hermanos_seudonimo on hermanos(seudonimo);
