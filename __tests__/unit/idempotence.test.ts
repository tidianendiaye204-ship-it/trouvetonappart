import { describe, it, expect, vi, beforeEach } from 'vitest'
import { activerSponsoringApresPaiement } from '@/lib/services/sponsoring.service'
import { createClient } from '@/lib/supabase/server'
import { Logger } from '@/lib/utils/logger'

// Mock Supabase & Logger
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/utils/logger', () => ({
  Logger: {
    warn: vi.fn(),
    critical: vi.fn(),
    info: vi.fn(),
  }
}))

describe('Sponsoring Service - Idempotence (Optimistic Locking)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('ne doit pas valider si la transaction n\'est plus en statut "pending" (Double Webhook)', async () => {
    // On simule que la requête UPDATE renvoie un tableau vide (0 ligne affectée)
    const mockUpdate = vi.fn().mockReturnThis()
    const mockEq = vi.fn().mockReturnThis()
    const mockSelect = vi.fn().mockResolvedValue({ data: [], error: null }) // <--- Le verrou empêche l'update

    const mockSupabase = {
      from: vi.fn().mockReturnValue({
        update: mockUpdate,
        eq: mockEq,
        select: mockSelect
      })
    }
    
    ;(createClient as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(mockSupabase)

    const result = await activerSponsoringApresPaiement({
      transactionId: 'trx-123',
      bienId: 'bien-456',
      proprietaireId: 'prop-789',
      planJours: 7,
      reference: 'WAVE-123',
    })

    // Le service doit retourner OK (pour acquitter le webhook) mais avec une erreur d'idempotence
    expect(result.ok).toBe(true)
    expect(result.error).toBe('Transaction déjà traitée ou introuvable.')
    
    // On vérifie que Logger.warn a été appelé
    expect(Logger.warn).toHaveBeenCalledWith(
      'SponsoringService', 
      'Tentative de double validation ou transaction invalide', 
      { transactionId: 'trx-123' }
    )

    // On vérifie que la table "biens" n'a JAMAIS été appelée pour être mise à jour
    expect(mockSupabase.from).toHaveBeenCalledTimes(1)
    expect(mockSupabase.from).toHaveBeenCalledWith('transactions_sponsoring')
  })
})
