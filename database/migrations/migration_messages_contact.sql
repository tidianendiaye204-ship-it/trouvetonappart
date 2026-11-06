-- Table pour stocker les messages envoyés depuis la page /contact

CREATE TABLE IF NOT EXISTS messages_contact_site (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom TEXT NOT NULL,
    email TEXT NOT NULL,
    sujet TEXT NOT NULL,
    message TEXT NOT NULL,
    lu BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Active RLS
ALTER TABLE messages_contact_site ENABLE ROW LEVEL SECURITY;

-- Politiques de sécurité
-- Tout le monde peut insérer (pour que les visiteurs non connectés puissent envoyer des messages)
CREATE POLICY "Insertion publique des messages de contact"
ON messages_contact_site FOR INSERT 
TO public 
WITH CHECK (true);

-- Seuls les admins peuvent lire les messages (cela nécessite que 'role' soit 'admin' dans la table profiles)
CREATE POLICY "Admins peuvent voir tous les messages de contact"
ON messages_contact_site FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Seuls les admins peuvent modifier (ex: marquer comme lu)
CREATE POLICY "Admins peuvent modifier les messages de contact"
ON messages_contact_site FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

-- Seuls les admins peuvent supprimer
CREATE POLICY "Admins peuvent supprimer les messages de contact"
ON messages_contact_site FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);
