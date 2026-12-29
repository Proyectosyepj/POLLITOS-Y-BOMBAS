-- ====== POLLITOS Y BOMBAS: CUENTAS Y PROGRESO ======
-- Copia TODO este archivo, pégalo en Supabase > SQL Editor > New query y presiona Run.
-- Se puede correr otra vez sin perder datos.
--
-- Cada cuenta es un usuario y una contraseña de 5 números, sin correo.
-- La contraseña se guarda cifrada: ni tú la puedes leer.
-- Nadie puede leer ni cambiar las tablas desde la página: el juego solo puede usar las 5 funciones del final.

create extension if not exists pgcrypto with schema extensions;

-- ====== TABLAS ======
-- Las cuentas
create table if not exists public.jugadores (
    id uuid primary key default gen_random_uuid(),
    usuario text not null check (char_length(usuario) between 1 and 20),
    usuario_norm text not null unique,          -- en minúsculas, para que "Yahir" y "yahir" sean la misma cuenta
    clave_hash text not null,
    fallos integer not null default 0,          -- contraseñas equivocadas seguidas
    bloqueos integer not null default 0,
    bloqueado_hasta timestamptz,
    creado timestamptz not null default now(),
    ultima_entrada timestamptz not null default now()
);

-- El progreso completo de cada cuenta: nombre, avatar, fichas, tienda, objetos, colección, logros,
-- estadísticas, Modo Historia, torneos y partidas guardadas. Todo va en "datos"
create table if not exists public.progreso (
    jugador_id uuid primary key references public.jugadores (id) on delete cascade,
    datos jsonb not null default '{}'::jsonb,
    version bigint not null default 1,          -- sube 1 cada vez que se guarda; evita que un aparato borre lo de otro
    marca text,                                 -- identifica el último guardado
    guardado timestamptz not null default now()
);

-- Los aparatos donde cada cuenta sigue abierta
create table if not exists public.sesiones (
    token_hash text primary key,
    jugador_id uuid not null references public.jugadores (id) on delete cascade,
    creada timestamptz not null default now(),
    usada timestamptz not null default now()
);
create index if not exists sesiones_jugador on public.sesiones (jugador_id);

-- Intentos de la última hora desde cada conexión, para frenar a quien quiera adivinar contraseñas o crear cuentas en masa
create table if not exists public.intentos (
    ip_hash text not null,
    tipo text not null,
    cuando timestamptz not null default now()
);
create index if not exists intentos_ip on public.intentos (ip_hash, tipo, cuando);

-- Las tablas quedan cerradas para la página
alter table public.jugadores enable row level security;
alter table public.progreso enable row level security;
alter table public.sesiones enable row level security;
alter table public.intentos enable row level security;
revoke all on public.jugadores, public.progreso, public.sesiones, public.intentos from public, anon, authenticated;

-- Resumen para que tú veas a tus jugadores desde Supabase (Table Editor > resumen_jugadores)
create or replace view public.resumen_jugadores with (security_invoker = true) as
select j.usuario,
       p.datos -> 'historia' -> 'nivel' as nivel_historia,
       p.datos -> 'fichas' -> 'amarilla' as fichas_amarillas,
       p.datos -> 'fichas' -> 'roja' as fichas_rojas,
       p.datos -> 'fichas' -> 'azul' as fichas_azules,
       p.datos -> 'extra' -> 'ganadas' as ganadas,
       p.datos -> 'extra' -> 'perdidas' as perdidas,
       p.guardado as ultimo_guardado,
       j.creado
from public.jugadores j left join public.progreso p on p.jugador_id = j.id;
revoke all on public.resumen_jugadores from public, anon, authenticated;

-- ====== AYUDANTES (el juego no puede llamarlos) ======
create or replace function public.pb_normalizar(p_usuario text) returns text
language sql immutable set search_path = '' as $$
    select lower(normalize(btrim(regexp_replace(coalesce(p_usuario, ''), '\s+', ' ', 'g')), nfc));
$$;

-- true si desde esta conexión ya hubo demasiados intentos en la última hora
create or replace function public.pb_demasiados(p_tipo text, p_limite integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_ip text := btrim(split_part(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1));
begin
    if coalesce(v_ip, '') = '' then return false; end if;
    delete from public.intentos where cuando < now() - interval '1 hour';
    return (select count(*) from public.intentos where ip_hash = md5(v_ip) and tipo = p_tipo) >= p_limite;
end $$;
create or replace function public.pb_anotar(p_tipo text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_ip text := btrim(split_part(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ',', 1));
begin
    if coalesce(v_ip, '') <> '' then insert into public.intentos (ip_hash, tipo) values (md5(v_ip), p_tipo); end if;
end $$;

-- Abre una sesión y devuelve su llave. En la base solo queda la huella de esa llave
create or replace function public.pb_abrir_sesion(p_jugador uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_token text := encode(extensions.gen_random_bytes(32), 'hex');
begin
    delete from public.sesiones where jugador_id = p_jugador and (usada < now() - interval '180 days'
        or token_hash not in (select token_hash from public.sesiones where jugador_id = p_jugador order by usada desc limit 9));
    insert into public.sesiones (token_hash, jugador_id) values (encode(extensions.digest(v_token, 'sha256'), 'hex'), p_jugador);
    return v_token;
end $$;
-- De quién es esa llave. null = no existe o caducó (180 días sin usarse)
create or replace function public.pb_dueno(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_hash text := encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex'); v_id uuid; v_usada timestamptz;
begin
    select jugador_id, usada into v_id, v_usada from public.sesiones where token_hash = v_hash and usada > now() - interval '180 days';
    if v_usada < now() - interval '1 day' then update public.sesiones set usada = now() where token_hash = v_hash; end if;
    return v_id;
end $$;

-- ====== LAS 5 FUNCIONES QUE USA EL JUEGO ======
create or replace function public.crear_cuenta(p_usuario text, p_clave text, p_datos jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_usuario text := btrim(regexp_replace(coalesce(p_usuario, ''), '\s+', ' ', 'g')); v_id uuid;
begin
    if char_length(v_usuario) not between 1 and 20 then return jsonb_build_object('error', 'usuario'); end if;
    if coalesce(p_clave, '') !~ '^[0-9]{5}$' then return jsonb_build_object('error', 'clave'); end if;
    if p_datos is null or jsonb_typeof(p_datos) <> 'object' or octet_length(p_datos::text) > 300000 then return jsonb_build_object('error', 'datos'); end if;
    if public.pb_demasiados('alta', 30) then return jsonb_build_object('error', 'espera', 'minutos', 60); end if;
    insert into public.jugadores (usuario, usuario_norm, clave_hash)
        values (v_usuario, public.pb_normalizar(v_usuario), extensions.crypt(p_clave, extensions.gen_salt('bf', 10)))
        on conflict (usuario_norm) do nothing returning id into v_id;
    if v_id is null then return jsonb_build_object('error', 'ocupado'); end if;
    perform public.pb_anotar('alta');
    insert into public.progreso (jugador_id, datos) values (v_id, p_datos);
    return jsonb_build_object('token', public.pb_abrir_sesion(v_id), 'usuario', v_usuario, 'version', 1);
end $$;

-- Con 5 contraseñas equivocadas la cuenta se bloquea 5 minutos; si siguen fallando, 15 y luego 60
create or replace function public.iniciar_sesion(p_usuario text, p_clave text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare j public.jugadores; p public.progreso; v_minutos integer;
begin
    if public.pb_demasiados('fallo', 60) then return jsonb_build_object('error', 'espera', 'minutos', 60); end if;
    select * into j from public.jugadores where usuario_norm = public.pb_normalizar(p_usuario) for update;
    if j.id is null then
        perform public.pb_anotar('fallo');
        return jsonb_build_object('error', 'incorrecto');
    end if;
    if j.bloqueado_hasta > now() then
        return jsonb_build_object('error', 'espera', 'minutos', ceil(extract(epoch from j.bloqueado_hasta - now()) / 60)::integer);
    end if;
    if extensions.crypt(coalesce(p_clave, ''), j.clave_hash) <> j.clave_hash then
        perform public.pb_anotar('fallo');
        if j.fallos + 1 >= 5 then
            v_minutos := least(60, 5 * (3 ^ least(j.bloqueos, 5))::integer);
            update public.jugadores set fallos = 0, bloqueos = bloqueos + 1, bloqueado_hasta = now() + make_interval(mins => v_minutos) where id = j.id;
            return jsonb_build_object('error', 'espera', 'minutos', v_minutos);
        end if;
        update public.jugadores set fallos = fallos + 1 where id = j.id;
        return jsonb_build_object('error', 'incorrecto');
    end if;
    update public.jugadores set fallos = 0, bloqueos = 0, bloqueado_hasta = null, ultima_entrada = now() where id = j.id;
    select * into p from public.progreso where jugador_id = j.id;
    return jsonb_build_object('token', public.pb_abrir_sesion(j.id), 'usuario', j.usuario, 'datos', coalesce(p.datos, '{}'::jsonb), 'version', coalesce(p.version, 1));
end $$;

create or replace function public.cargar_progreso(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public.pb_dueno(p_token); p public.progreso;
begin
    if v_id is null then return jsonb_build_object('error', 'sesion'); end if;
    select * into p from public.progreso where jugador_id = v_id;
    return jsonb_build_object('datos', p.datos, 'version', p.version, 'marca', p.marca);
end $$;

-- Solo guarda si nadie guardó antes desde otro aparato. Si pasó eso, regresa lo que hay en la cuenta para que la persona elija
create or replace function public.guardar_progreso(p_token text, p_datos jsonb, p_version bigint, p_marca text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public.pb_dueno(p_token); p public.progreso;
begin
    if v_id is null then return jsonb_build_object('error', 'sesion'); end if;
    if p_datos is null or jsonb_typeof(p_datos) <> 'object' or octet_length(p_datos::text) > 300000 then return jsonb_build_object('error', 'datos'); end if;
    update public.progreso set datos = p_datos, version = version + 1, marca = left(p_marca, 60), guardado = now()
        where jugador_id = v_id and version = p_version returning * into p;
    if found then return jsonb_build_object('version', p.version); end if;
    select * into p from public.progreso where jugador_id = v_id;
    return jsonb_build_object('error', 'conflicto', 'datos', p.datos, 'version', p.version, 'marca', p.marca);
end $$;

create or replace function public.cerrar_sesion(p_token text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
    delete from public.sesiones where token_hash = encode(extensions.digest(coalesce(p_token, ''), 'sha256'), 'hex');
    return jsonb_build_object('listo', true);
end $$;

-- Permisos: los ayudantes, para nadie; las 5 funciones, para el juego
revoke all on function public.pb_normalizar(text), public.pb_demasiados(text, integer), public.pb_anotar(text), public.pb_abrir_sesion(uuid), public.pb_dueno(text),
    public.crear_cuenta(text, text, jsonb), public.iniciar_sesion(text, text), public.cargar_progreso(text), public.guardar_progreso(text, jsonb, bigint, text), public.cerrar_sesion(text)
    from public, anon, authenticated;
grant execute on function public.crear_cuenta(text, text, jsonb), public.iniciar_sesion(text, text), public.cargar_progreso(text), public.guardar_progreso(text, jsonb, bigint, text), public.cerrar_sesion(text)
    to anon, authenticated;

-- Que la API reconozca las funciones de inmediato
notify pgrst, 'reload schema';

-- ====== SI ALGUIEN OLVIDA SU CONTRASEÑA ======
-- No hay correo para recuperarla: se la cambias tú. Quita los -- de las 3 líneas de abajo, pon el usuario y los 5 números nuevos, y corre solo eso:
-- update public.jugadores
--    set clave_hash = extensions.crypt('12345', extensions.gen_salt('bf', 10)), fallos = 0, bloqueos = 0, bloqueado_hasta = null
--  where usuario_norm = public.pb_normalizar('NombreDelUsuario');