-- Modelo inicial de Guardianes de Catemaco. Ejecutar en un proyecto nuevo.
-- El esquema educacion queda separado del esquema public.
create schema if not exists educacion;

create table if not exists educacion.escuelas (
  cct text primary key check (cct ~ '^[A-Z0-9]{10}$'),
  nombre text not null,
  municipio text,
  estado text,
  localidad text,
  sostenimiento text,
  tipo text check (tipo in ('publica', 'privada')),
  fuente text,
  actualizado_en timestamptz not null default now()
);

create table if not exists educacion.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text,
  edad integer check (edad between 1 and 120),
  pertenece_escuela boolean not null default false,
  escuela_cct text references educacion.escuelas(cct),
  creado_en timestamptz not null default now(),
  check (pertenece_escuela or escuela_cct is null)
);

create table if not exists educacion.videos (
  id uuid primary key default gen_random_uuid(),
  autor_id uuid not null references educacion.perfiles(id),
  titulo text not null check (length(trim(titulo)) > 0),
  descripcion text not null check (length(trim(descripcion)) > 0),
  especie text not null,
  zona text,
  estado text,
  duracion_segundos integer not null check (duracion_segundos > 0),
  archivo_path text not null unique,
  estado_revision text not null default 'pendiente'
    check (estado_revision in ('pendiente', 'aprobado', 'rechazado')),
  creado_en timestamptz not null default now(),
  publicado_en timestamptz
);

create table if not exists educacion.likes (
  video_id uuid not null references educacion.videos(id) on delete cascade,
  perfil_id uuid not null references educacion.perfiles(id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (video_id, perfil_id)
);

create table if not exists educacion.visualizaciones (
  id bigint generated always as identity primary key,
  video_id uuid not null references educacion.videos(id) on delete cascade,
  vista_en timestamptz not null default now()
);

create table if not exists educacion.revisiones (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references educacion.videos(id) on delete cascade,
  supervisor_id uuid not null references educacion.perfiles(id),
  decision text not null check (decision in ('aprobado', 'rechazado')),
  comentario text,
  creado_en timestamptz not null default now()
);

create index if not exists videos_autor_idx on educacion.videos(autor_id);
create index if not exists videos_estado_idx on educacion.videos(estado_revision, creado_en desc);
create index if not exists visualizaciones_video_idx on educacion.visualizaciones(video_id);

create or replace view educacion.metricas_video as
select v.id,
  (select count(*) from educacion.likes l where l.video_id = v.id) as likes,
  (select count(*) from educacion.visualizaciones x where x.video_id = v.id) as vistas
from educacion.videos v;
