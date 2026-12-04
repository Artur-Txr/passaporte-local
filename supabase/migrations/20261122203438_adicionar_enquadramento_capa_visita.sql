alter table public.visitas
  add column capa_foco smallint not null default 50
  constraint visitas_capa_foco_valido check (capa_foco in (0, 50, 100));
