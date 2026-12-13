-- Main di Warung: ruang kelas, pemain, dan nilai. Tabel dikunci RLS tanpa kebijakan;
-- semua akses lewat fungsi security definer di bawah.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.mdw_rooms (
  code text primary key,
  pin_hash text not null,
  title text not null default 'Main di Warung',
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.mdw_players (
  id uuid primary key default gen_random_uuid(),
  room text not null references public.mdw_rooms(code) on delete cascade,
  name text not null,
  token uuid not null default gen_random_uuid(),
  results jsonb not null default '{}'::jsonb,
  score int not null default 0,
  answered int not null default 0,
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mdw_players_room_idx on public.mdw_players(room);

alter table public.mdw_rooms enable row level security;
alter table public.mdw_players enable row level security;
revoke all on public.mdw_rooms, public.mdw_players from anon, authenticated;

-- Dosen membuat ruang dengan PIN; kembali kode 6 angka.
create or replace function public.mdw_create_room(p_pin text, p_title text default 'Main di Warung')
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_code text; i int := 0;
begin
  if p_pin is null or length(p_pin) < 4 or length(p_pin) > 40 then
    raise exception 'PIN minimal 4 karakter.';
  end if;
  loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from mdw_rooms where code = v_code);
    i := i + 1; if i > 20 then raise exception 'Coba lagi.'; end if;
  end loop;
  insert into mdw_rooms(code, pin_hash, title)
  values (v_code, crypt(p_pin, gen_salt('bf')), left(coalesce(nullif(trim(p_title), ''), 'Main di Warung'), 80));
  return v_code;
end $$;

-- Mahasiswa masuk dengan kode dan nama; kembali id dan token rahasia.
create or replace function public.mdw_join(p_code text, p_name text)
returns table(player_id uuid, token uuid, title text) language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare v_room mdw_rooms; v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  select * into v_room from mdw_rooms where code = trim(p_code);
  if not found then raise exception 'Kode kelas tidak ditemukan. Periksa lagi kode dari dosen.'; end if;
  if not v_room.is_open then raise exception 'Kelas ini sudah ditutup dosen.'; end if;
  if length(v_name) < 1 then raise exception 'Nama belum diisi.'; end if;
  if (select count(*) from mdw_players where room = v_room.code) >= 200 then raise exception 'Kelas sudah penuh.'; end if;
  return query insert into mdw_players(room, name) values (v_room.code, v_name)
    returning mdw_players.id, mdw_players.token, v_room.title;
end $$;

-- Mahasiswa mengirim nilainya sendiri (butuh token rahasia miliknya).
create or replace function public.mdw_submit(p_player uuid, p_token uuid, p_results jsonb, p_score int, p_answered int)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  if octet_length(p_results::text) > 30000 then raise exception 'Data terlalu besar.'; end if;
  update mdw_players set results = p_results, score = greatest(0, least(p_score, 10000)),
    answered = greatest(0, least(p_answered, 10000)), updated_at = now()
  where id = p_player and token = p_token
    and exists (select 1 from mdw_rooms r where r.code = mdw_players.room and r.is_open);
  return found;
end $$;

-- Dosen melihat semua nilai di ruangnya (butuh PIN).
create or replace function public.mdw_room(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_room mdw_rooms;
begin
  select * into v_room from mdw_rooms where code = trim(p_code);
  if not found or v_room.pin_hash <> crypt(p_pin, v_room.pin_hash) then
    raise exception 'Kode kelas atau PIN salah.';
  end if;
  return jsonb_build_object('code', v_room.code, 'title', v_room.title, 'is_open', v_room.is_open,
    'players', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'score', p.score,
      'answered', p.answered, 'results', p.results, 'joined_at', p.joined_at, 'updated_at', p.updated_at)
      order by p.score desc, p.updated_at) from mdw_players p where p.room = v_room.code), '[]'::jsonb));
end $$;

-- Dosen membuka atau menutup ruang, atau menghapus satu pemain.
create or replace function public.mdw_set_open(p_code text, p_pin text, p_open boolean)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  update mdw_rooms set is_open = p_open where code = trim(p_code) and pin_hash = crypt(p_pin, pin_hash);
  if not found then raise exception 'Kode kelas atau PIN salah.'; end if;
  return p_open;
end $$;

create or replace function public.mdw_remove_player(p_code text, p_pin text, p_player uuid)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from mdw_rooms where code = trim(p_code) and pin_hash = crypt(p_pin, pin_hash)) then
    raise exception 'Kode kelas atau PIN salah.';
  end if;
  delete from mdw_players where id = p_player and room = trim(p_code);
  return found;
end $$;

revoke all on function public.mdw_create_room(text, text), public.mdw_join(text, text),
  public.mdw_submit(uuid, uuid, jsonb, int, int), public.mdw_room(text, text),
  public.mdw_set_open(text, text, boolean), public.mdw_remove_player(text, text, uuid) from public;
grant execute on function public.mdw_create_room(text, text), public.mdw_join(text, text),
  public.mdw_submit(uuid, uuid, jsonb, int, int), public.mdw_room(text, text),
  public.mdw_set_open(text, text, boolean), public.mdw_remove_player(text, text, uuid) to anon, authenticated;

-- Versi tanpa PIN dan kode kelas: semua mahasiswa masuk ke ruang tetap 'warung'.
insert into public.mdw_rooms(code, pin_hash, title) values ('warung', 'tanpa-pin', 'Main di Warung') on conflict (code) do nothing;
create or replace function public.mdw_join_open(p_name text)
returns table(player_id uuid, token uuid) language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare v_name text := left(trim(coalesce(p_name, '')), 40);
begin
  if length(v_name) < 1 then raise exception 'Nama belum diisi.'; end if;
  return query insert into mdw_players(room, name) values ('warung', v_name)
    returning mdw_players.id, mdw_players.token;
end $$;
create or replace function public.mdw_board(p_since timestamptz default null)
returns jsonb language sql security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'score', p.score,
    'answered', p.answered, 'results', p.results, 'joined_at', p.joined_at, 'updated_at', p.updated_at)
    order by p.score desc, p.updated_at), '[]'::jsonb)
  from mdw_players p where p.room = 'warung' and (p_since is null or p.joined_at >= p_since);
$$;
revoke all on function public.mdw_join_open(text), public.mdw_board(timestamptz) from public;
grant execute on function public.mdw_join_open(text), public.mdw_board(timestamptz) to anon, authenticated;
