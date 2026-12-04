alter table public.perfis
  add column bio text
  constraint perfis_bio_tamanho_valido
  check (char_length(bio) <= 160 and char_length(btrim(bio)) > 0);

grant update (bio) on table public.perfis to authenticated;
