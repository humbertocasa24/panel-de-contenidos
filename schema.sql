-- PANEL HUMBERTO · Base de datos y permisos. Pegar TODO en Supabase → SQL Editor → Run.
-- Usar en un proyecto NUEVO (no en el del colegio).

create table if not exists public.perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  correo text not null,
  rol text not null default 'consulta' check (rol in ('admin','edicion','consulta')),
  activo boolean not null default true,
  debe_cambiar_password boolean not null default false
);
create table if not exists public.negocios (
  id text primary key,
  nombre text not null unique,
  giro text not null,
  color text not null default '#003DA5' check (color ~ '^#[0-9a-fA-F]{6}$'),
  meta int not null default 0 check (meta >= 0),
  contacto text, telefono text, facebook text, instagram text,
  activo boolean not null default true,
  categorias text[] not null default '{}',
  areas text[] not null default '{}'
);
create table if not exists public.accesos (
  usuario_id uuid references public.perfiles(id) on delete cascade,
  negocio_id text references public.negocios(id) on delete cascade,
  aprueba boolean not null default false,
  primary key (usuario_id, negocio_id)
);
create table if not exists public.proyectos (
  id text primary key,
  neg text not null references public.negocios(id) on delete cascade,
  nombre text not null, objetivo text, inicio date, fin date,
  estado text not null default 'planeacion' check (estado in ('planeacion','ejecucion','pausado','concluido')),
  responsable text
);
create table if not exists public.actividades (
  id text primary key,
  proy text not null references public.proyectos(id) on delete cascade,
  nombre text not null, fecha date, responsable text,
  estado text not null default 'pendiente' check (estado in ('pendiente','proceso','listo'))
);
create table if not exists public.contenidos (
  id text primary key,
  neg text not null references public.negocios(id) on delete cascade,
  proy text references public.proyectos(id) on delete set null,
  titulo text not null, copy text, tipo text, categoria text, area text,
  plataformas text[] not null default '{}',
  responsable text, fecha date not null, hora text,
  estado text not null default 'nuevo' check (estado in ('nuevo','revision','cambios','aprobado','programado','publicado','pausado','cancelado')),
  link text,
  pauta numeric(12,2) not null default 0 check (pauta >= 0),
  alcance int not null default 0, reacciones int not null default 0,
  comentarios int not null default 0, compartidos int not null default 0,
  nota text not null default '',
  aprobo text not null default ''
);
-- Historial: lo escribe solo la base de datos
create table if not exists public.historial (
  id bigint generated always as identity primary key,
  contenido_id text not null references public.contenidos(id) on delete cascade,
  f date not null default (now() at time zone 'America/Mexico_City')::date,
  q text not null,
  t text not null
);

-- ---------- Funciones de permisos ----------
create or replace function public.es_activo() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from perfiles where id=auth.uid() and activo) $$;
create or replace function public.es_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from perfiles where id=auth.uid() and activo and rol='admin') $$;
create or replace function public.ve(n text) returns boolean language sql stable security definer set search_path=public as
$$ select es_admin() or exists(select 1 from accesos a join perfiles p on p.id=a.usuario_id where p.id=auth.uid() and p.activo and a.negocio_id=n) $$;
create or replace function public.edita(n text) returns boolean language sql stable security definer set search_path=public as
$$ select es_admin() or exists(select 1 from accesos a join perfiles p on p.id=a.usuario_id where p.id=auth.uid() and p.activo and p.rol='edicion' and a.negocio_id=n) $$;
create or replace function public.aprueba_en(n text) returns boolean language sql stable security definer set search_path=public as
$$ select es_admin() or exists(select 1 from accesos a join perfiles p on p.id=a.usuario_id where p.id=auth.uid() and p.activo and a.aprueba and a.negocio_id=n) $$;
create or replace function public.neg_de_proyecto(p text) returns text language sql stable security definer set search_path=public as
$$ select neg from proyectos where id=p $$;

-- ---------- Reglas de aprobación ----------
create or replace function public.reglas_contenido() returns trigger language plpgsql security definer set search_path=public as $$
declare yo text;
begin
  select nombre into yo from perfiles where id=auth.uid();
  if new.proy is not null and neg_de_proyecto(new.proy) is distinct from new.neg then
    raise exception 'El proyecto pertenece a otro negocio.';
  end if;
  if tg_op='INSERT' then
    if new.estado not in ('nuevo','revision') then raise exception 'Un contenido nuevo inicia como Nuevo o En revisión.'; end if;
    new.aprobo := '';
    return new;
  end if;
  if new.neg <> old.neg or new.id <> old.id then raise exception 'No se puede mover un contenido a otro negocio.'; end if;
  -- Quien solo aprueba (sin editar) únicamente puede decidir
  if not edita(old.neg) then
    if old.estado <> 'revision' or new.estado not in ('aprobado','cambios')
       or (to_jsonb(new) - 'estado' - 'nota' - 'aprobo') <> (to_jsonb(old) - 'estado' - 'nota' - 'aprobo') then
      raise exception 'Solo puedes aprobar o pedir cambios.';
    end if;
  end if;
  new.aprobo := old.aprobo;   -- nadie escribe este campo a mano
  if new.estado <> old.estado and new.estado in ('aprobado','cambios') then
    if old.estado <> 'revision' or not aprueba_en(new.neg) then raise exception 'No puedes aprobar o pedir cambios a este contenido.'; end if;
    if new.estado='cambios' and btrim(new.nota)='' then raise exception 'Escribe qué hay que cambiar.'; end if;
    if new.estado='aprobado' then new.aprobo := yo; end if;
  end if;
  if new.estado in ('nuevo','revision','cambios') then new.aprobo := ''; end if;
  if old.aprobo <> '' and old.estado <> 'publicado'
     and (new.copy is distinct from old.copy or new.link is distinct from old.link or new.plataformas <> old.plataformas) then
    new.aprobo := '';
    if new.estado in ('aprobado','programado','publicado') then new.estado := 'revision'; end if;
  end if;
  if new.estado in ('aprobado','programado','publicado') and new.aprobo='' then
    raise exception 'Este contenido necesita aprobación.';
  end if;
  return new;
end $$;
drop trigger if exists trg_reglas on public.contenidos;
create trigger trg_reglas before insert or update on public.contenidos for each row execute function public.reglas_contenido();

create or replace function public.anotar_historial() returns trigger language plpgsql security definer set search_path=public as $$
declare yo text; txt text;
  nombres jsonb := '{"nuevo":"Nuevo","revision":"En revisión","cambios":"Requiere cambios","aprobado":"Aprobado","programado":"Programado","publicado":"Publicado","pausado":"Pausado","cancelado":"Cancelado"}';
begin
  select nombre into yo from perfiles where id=auth.uid();
  if tg_op='INSERT' then txt := 'Contenido creado';
  elsif new.estado <> old.estado then
    txt := (nombres ->> new.estado) || case when new.estado='cambios' then ': '||new.nota else '' end;
  elsif to_jsonb(new) <> to_jsonb(old) then txt := 'Contenido editado';
  else return null;
  end if;
  insert into historial(contenido_id,q,t) values (new.id, coalesce(yo,'Sistema'), txt);
  return null;
end $$;
drop trigger if exists trg_historial on public.contenidos;
create trigger trg_historial after insert or update on public.contenidos for each row execute function public.anotar_historial();

-- Siempre debe quedar un administrador activo
create or replace function public.proteger_admin() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if old.rol='admin' and old.activo and (tg_op='DELETE' or new.rol<>'admin' or not new.activo)
     and not exists(select 1 from perfiles where rol='admin' and activo and id<>old.id) then
    raise exception 'Debe existir al menos un administrador activo.';
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end $$;
drop trigger if exists trg_admin on public.perfiles;
create trigger trg_admin before update or delete on public.perfiles for each row execute function public.proteger_admin();

create or replace function public.password_cambiada() returns void language sql security definer set search_path=public as
$$ update perfiles set debe_cambiar_password=false where id=auth.uid() $$;
create or replace function public.ping() returns text language sql as $$ select 'ok' $$;

-- ---------- Seguridad por fila ----------
alter table public.perfiles enable row level security;
alter table public.negocios enable row level security;
alter table public.accesos enable row level security;
alter table public.proyectos enable row level security;
alter table public.actividades enable row level security;
alter table public.contenidos enable row level security;
alter table public.historial enable row level security;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname='public'
    and tablename in ('perfiles','negocios','accesos','proyectos','actividades','contenidos','historial') loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Usuarios y accesos solo se escriben con la función admin-usuarios
create policy ver on public.perfiles for select to authenticated using (es_activo() or id=auth.uid());
create policy ver on public.accesos for select to authenticated using (ve(negocio_id));
create policy ver on public.negocios for select to authenticated using (ve(id));
create policy crear on public.negocios for insert to authenticated with check (es_admin());
create policy editar on public.negocios for update to authenticated using (es_admin()) with check (es_admin());
create policy ver on public.proyectos for select to authenticated using (ve(neg));
create policy crear on public.proyectos for insert to authenticated with check (edita(neg));
create policy editar on public.proyectos for update to authenticated using (edita(neg)) with check (edita(neg));
create policy ver on public.actividades for select to authenticated using (ve(neg_de_proyecto(proy)));
create policy crear on public.actividades for insert to authenticated with check (edita(neg_de_proyecto(proy)));
create policy editar on public.actividades for update to authenticated using (edita(neg_de_proyecto(proy))) with check (edita(neg_de_proyecto(proy)));
create policy ver on public.contenidos for select to authenticated using (ve(neg));
create policy crear on public.contenidos for insert to authenticated with check (edita(neg));
create policy editar on public.contenidos for update to authenticated using (edita(neg) or aprueba_en(neg)) with check (edita(neg) or aprueba_en(neg));
create policy borrar on public.contenidos for delete to authenticated using (edita(neg));
create policy ver on public.historial for select to authenticated using (exists(select 1 from contenidos c where c.id=contenido_id and ve(c.neg)));

revoke all on public.perfiles, public.negocios, public.accesos, public.proyectos, public.actividades, public.contenidos, public.historial from anon, authenticated;
grant select on public.perfiles, public.accesos, public.historial to authenticated;
grant select, insert, update on public.negocios, public.proyectos, public.actividades to authenticated;
grant select, insert, update, delete on public.contenidos to authenticated;
-- La función de usuarios (llave de servicio)
grant all on public.perfiles, public.accesos to service_role;
revoke execute on function public.password_cambiada() from public, anon;
grant execute on function public.password_cambiada() to authenticated;
grant execute on function public.ping() to anon, authenticated;
