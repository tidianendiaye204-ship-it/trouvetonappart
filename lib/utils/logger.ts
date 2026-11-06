/**
 * Utilitaire de journalisation pour les événements métiers critiques.
 * Prêt à être branché sur Sentry, Datadog ou un webhook Slack/Discord en production.
 */

export const Logger = {
  /**
   * Loggue une erreur critique nécessitant une intervention humaine immédiate.
   * Exemple : Paiement encaissé mais service non délivré.
   */
  critical: (context: string, message: string, metadata?: any) => {
    // En développement, on loggue en rouge vif dans la console
    console.error(`\x1b[41m\x1b[37m[CRITICAL]\x1b[0m [${context}] ${message}`, metadata || '')
    
    // TODO (Production): Envoyer cette alerte vers Slack / Sentry / Datadog
    // if (process.env.NODE_ENV === 'production') {
    //   sendToSlackWebhook({ context, message, metadata })
    // }
  },

  /**
   * Loggue une erreur métier standard (ex: tentative de double paiement).
   */
  warn: (context: string, message: string, metadata?: any) => {
    console.warn(`\x1b[33m[WARN]\x1b[0m [${context}] ${message}`, metadata || '')
  },

  /**
   * Loggue une information métier (ex: webhook reçu avec succès).
   */
  info: (context: string, message: string, metadata?: any) => {
    console.info(`\x1b[32m[INFO]\x1b[0m [${context}] ${message}`, metadata || '')
  }
}
