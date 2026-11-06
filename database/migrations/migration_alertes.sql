-- Création de la table alertes_recherche
CREATE TABLE IF NOT EXISTS public.alertes_recherche (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    type VARCHAR(50),
    transaction VARCHAR(50),
    ville VARCHAR(100),
    prix_max INTEGER,
    actif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index pour accélérer les recherches d'alertes lors de l'ajout d'un nouveau bien
CREATE INDEX IF NOT EXISTS idx_alertes_email ON public.alertes_recherche(email);
CREATE INDEX IF NOT EXISTS idx_alertes_criteres ON public.alertes_recherche(type, transaction, ville);

-- RLS (Row Level Security)
ALTER TABLE public.alertes_recherche ENABLE ROW LEVEL SECURITY;

-- Autoriser l'insertion pour tout le monde (anonyme inclus, car on le fait via le Server Action avec le Role Service)
-- Le Server Action utilise le supabaseAdmin (service_role) pour by-pass le RLS, mais on peut laisser ouvert pour l'insertion
CREATE POLICY "Tout le monde peut créer une alerte"
ON public.alertes_recherche FOR INSERT
WITH CHECK (true);

-- Seul le système (service role) peut lire et modifier
CREATE POLICY "Seul le système peut lire les alertes"
ON public.alertes_recherche FOR SELECT
USING (auth.role() = 'service_role');
