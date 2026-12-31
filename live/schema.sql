create schema if not exists innen;
revoke all on schema innen from public,anon,authenticated;
create table innen.config(id int primary key check(id=1), geheim text not null, lehrer uuid references auth.users(id) on delete set null);
insert into innen.config values (1,gen_random_uuid()::text||gen_random_uuid()::text,null);
create table innen.stand(id int primary key check(id=1), version bigint default 0, daten jsonb not null);
insert into innen.stand(id,daten) values(1,'{"classes":[],"sessions":[],"attempts":[]}');
alter table innen.stand enable row level security;
alter table innen.config enable row level security;
create table public.signal(id int primary key, revision bigint);
insert into public.signal values(1,0);
alter table public.signal enable row level security;
revoke all on public.signal from public,anon,authenticated;
grant select on public.signal to authenticated;
create function public.ist_lehrer() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from innen.config where lehrer=auth.uid())
$$;
revoke all on function public.ist_lehrer() from public,anon;
grant execute on function public.ist_lehrer() to authenticated;
create policy eigene on public.signal for select to authenticated using ((select public.ist_lehrer()));
alter publication supabase_realtime add table public.signal;
create function public.schule(schluessel text,revision bigint default null,inhalt jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare s innen.stand; u uuid;
begin
 select lehrer into u from innen.config where geheim=schluessel;
 if not found then raise exception 'Zugang verweigert'; end if;
 if revision is null then
  select * into s from innen.stand;
  return jsonb_build_object('version',s.version,'data',s.daten,'teacher',u);
 end if;
 update innen.stand set daten=inhalt,version=version+1 where id=1 and version=revision returning * into s;
 if not found then return 'false'::jsonb; end if;
 update public.signal set revision=s.version where id=1;
 return 'true'::jsonb;
end $$;
revoke all on function public.schule(text,bigint,jsonb) from public,authenticated;
grant execute on function public.schule(text,bigint,jsonb) to anon;
create extension if not exists pg_cron;
select cron.schedule('anwesenheit_loeschen','* * * * *',$job$
 update innen.stand set version=version+1,daten=jsonb_set(daten,'{sessions}',coalesce((select jsonb_agg(v) from jsonb_array_elements(daten->'sessions') v where coalesce((v->>'end')::bigint,9223372036854775807)>extract(epoch from now()-interval '240 hours')*1000),'[]'::jsonb))
 where exists (select 1 from jsonb_array_elements(daten->'sessions') v where (v->>'end')::bigint<=extract(epoch from now()-interval '240 hours')*1000);
$job$);