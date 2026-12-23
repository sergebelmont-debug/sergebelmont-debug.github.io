-- ════════════════════════════════════════════════════════════════════════
-- COMPTEUR DES CARTES EN MUSIQUE (sergebelmont.com/cartes/)
-- À exécuter une fois dans Supabase : SQL Editor → New query → coller → Run.
-- Peut être relancé sans risque : ne supprime rien, ne touche ni aux jeux,
-- ni au classement, ni au mot de passe du tableau de bord.
--
-- Uniquement des totaux par jour : aucun identifiant, aucun message, aucun prénom.
-- ════════════════════════════════════════════════════════════════════════
create table if not exists public.cartes_compteurs (
  jour     date not null default current_date,
  quoi     text not null,
  chanson  int  not null default -1,
  decor    int  not null default -1,
  detail   text not null default '',
  n        int  not null default 0,
  primary key (jour, quoi, chanson, decor, detail)
);
alter table public.cartes_compteurs enable row level security;
revoke all on public.cartes_compteurs from anon, authenticated;

-- Ajouter 1 à un compteur (appelé par la page des cartes).
create or replace function public.compter_carte(
  p_quoi text, p_chanson int default -1, p_decor int default -1, p_detail text default '')
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_quoi is null or p_quoi not in ('visite', 'preparee', 'envoi', 'recue', 'ouverte', 'reponse') then
    return;
  end if;
  insert into cartes_compteurs as c (quoi, chanson, decor, detail, n)
  values (
    p_quoi,
    case when p_chanson between 0 and 30 then p_chanson else -1 end,
    case when p_decor between 0 and 30 then p_decor else -1 end,
    case
      when coalesce(p_detail, '') in ('', 'direct', 'site', 'facebook', 'instagram', 'tiktok', 'youtube', 'google',
        'whatsapp', 'submithub', 'spotify', 'x', 'partage', 'mail', 'copie') then coalesce(p_detail, '')
      else 'autre'
    end,
    1
  )
  on conflict (jour, quoi, chanson, decor, detail)
  do update set n = c.n + 1 where c.n < 1000000;
end $$;

-- Lire les totaux (tableau de bord, même mot de passe que les jeux).
create or replace function public.get_cartes_stats(p_password text, p_days int default 30)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  depuis date;
begin
  if not exists (
    select 1 from stats_access where key_hash = sha256(convert_to(coalesce(p_password, ''), 'UTF8'))
  ) then
    perform pg_sleep(1);
    raise exception 'mot_de_passe';
  end if;
  depuis := current_date - (greatest(1, least(coalesce(p_days, 30), 365)) - 1);
  return jsonb_build_object(
    'totaux', (select coalesce(jsonb_object_agg(x.quoi, x.total), '{}'::jsonb)
               from (select c.quoi, sum(c.n) as total from cartes_compteurs c where c.jour >= depuis group by c.quoi) x),
    'jours', (select jsonb_agg(jsonb_build_object('jour', to_char(j.d, 'YYYY-MM-DD'),
                'preparees', coalesce((select sum(c.n) from cartes_compteurs c where c.jour = j.d::date and c.quoi = 'preparee'), 0),
                'ouvertes', coalesce((select sum(c.n) from cartes_compteurs c where c.jour = j.d::date and c.quoi = 'ouverte'), 0)) order by j.d)
              from generate_series(depuis::timestamp, current_date::timestamp, interval '1 day') as j(d)),
    'chansons', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.chanson, 'n', x.total) order by x.total desc), '[]'::jsonb)
                 from (select c.chanson, sum(c.n) as total from cartes_compteurs c
                       where c.jour >= depuis and c.quoi = 'preparee' group by c.chanson) x),
    'decors', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.decor, 'n', x.total) order by x.total desc), '[]'::jsonb)
               from (select c.decor, sum(c.n) as total from cartes_compteurs c
                     where c.jour >= depuis and c.quoi = 'preparee' group by c.decor) x),
    'sources', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.detail, 'n', x.total) order by x.total desc), '[]'::jsonb)
                from (select c.detail, sum(c.n) as total from cartes_compteurs c
                      where c.jour >= depuis and c.quoi = 'visite' group by c.detail) x),
    'envois', (select coalesce(jsonb_agg(jsonb_build_object('cle', x.detail, 'n', x.total) order by x.total desc), '[]'::jsonb)
               from (select c.detail, sum(c.n) as total from cartes_compteurs c
                     where c.jour >= depuis and c.quoi = 'envoi' group by c.detail) x)
  );
end $$;

revoke all on function public.compter_carte(text, int, int, text) from public;
revoke all on function public.get_cartes_stats(text, int) from public;
grant execute on function public.compter_carte(text, int, int, text) to anon;
grant execute on function public.get_cartes_stats(text, int) to anon;
notify pgrst, 'reload schema';
select 'Compteur des cartes installé' as resultat;
