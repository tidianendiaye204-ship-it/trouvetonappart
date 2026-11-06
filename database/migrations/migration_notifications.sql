-- Création de la table notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- e.g., 'nouveau_lead', 'loyer_retard', 'compte_verifie', 'systeme'
    titre VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    lu BOOLEAN DEFAULT false,
    lien VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index pour la performance des requêtes (lister les notifs d'un utilisateur)
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);

-- RLS (Row Level Security)
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Les utilisateurs peuvent voir leurs propres notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Les utilisateurs peuvent mettre à jour leurs propres notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Les utilisateurs peuvent supprimer leurs propres notifications"
ON public.notifications FOR DELETE
USING (auth.uid() = user_id);

-- Seul le backend (service role) peut insérer des notifications pour l'instant
-- Ou on permet l'insertion pour les tests si on est authentifié (optionnel)
CREATE POLICY "Le système peut créer des notifications"
ON public.notifications FOR INSERT
WITH CHECK (true); -- Attention: En production, on restreint idéalement ça au service_role
