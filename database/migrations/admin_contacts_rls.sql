-- ============================================
-- FIX RLS POUR ADMINS SUR LES CONTACTS
-- ============================================

-- Permettre aux administrateurs de voir tous les contacts / leads de la plateforme
CREATE POLICY "contacts_select_admin" ON public.contacts_demandes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- (Optionnel) Permettre aux administrateurs de modifier tous les contacts
CREATE POLICY "contacts_update_admin" ON public.contacts_demandes
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
