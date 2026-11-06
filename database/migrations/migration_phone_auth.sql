-- ============================================
-- MIGRATION : Enregistrement automatique du téléphone à l'inscription
-- Permet la connexion par numéro de téléphone (+221) au Sénégal
-- ============================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nom, telephone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nom', 'Nouvel utilisateur'),
    new.raw_user_meta_data->>'telephone'
  )
  on conflict (id) do update
  set
    nom = coalesce(excluded.nom, public.profiles.nom),
    telephone = coalesce(excluded.telephone, public.profiles.telephone);
  return new;
end;
$$ language plpgsql security definer;

