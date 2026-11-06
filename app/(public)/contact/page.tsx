'use client'

import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { useState } from 'react'
import { submitContactSite } from '@/app/actions/contact'

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')
    
    const formData = new FormData(e.currentTarget)
    const result = await submitContactSite(formData)

    setIsSubmitting(false)

    if (result.success) {
      setIsSuccess(true)
      const form = e.target as HTMLFormElement
      form.reset()
      setTimeout(() => setIsSuccess(false), 5000)
    } else {
      setErrorMsg(result.error || 'Une erreur est survenue.')
    }
  }

  return (
    <div className="min-h-screen bg-sable-fond pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-4xl font-display font-black text-quasi-noir mb-4 tracking-tight">
            Contactez-<span className="text-indigo-principal">nous</span>
          </h1>
          <p className="text-lg text-ardoise-gris">
            Vous avez une question, une suggestion ou besoin d'assistance ? 
            N'hésitez pas à nous contacter.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Cartes de contact */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-ardoise-gris/10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-indigo-principal/10 rounded-xl flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-indigo-principal" />
            </div>
            <h3 className="text-lg font-bold text-quasi-noir mb-2">Email</h3>
            <p className="text-ardoise-gris mb-4 text-sm">Nous vous répondrons dans les plus brefs délais.</p>
            <a href="mailto:yagoubatoure4@gmail.com" className="text-indigo-principal font-semibold hover:underline">
              yagoubatoure4@gmail.com
            </a>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-ardoise-gris/10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-indigo-principal/10 rounded-xl flex items-center justify-center mb-4">
              <Phone className="h-6 w-6 text-indigo-principal" />
            </div>
            <h3 className="text-lg font-bold text-quasi-noir mb-2">Téléphone</h3>
            <p className="text-ardoise-gris mb-4 text-sm">Appelez-nous directement pour toute urgence.</p>
            <div className="flex flex-col gap-2">
              <a href="tel:+221785161862" className="text-indigo-principal font-semibold hover:underline">
                +221 78 516 18 62
              </a>
              <a href="tel:+221770362616" className="text-indigo-principal font-semibold hover:underline">
                +221 77 036 26 16
              </a>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-ardoise-gris/10 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-indigo-principal/10 rounded-xl flex items-center justify-center mb-4">
              <MapPin className="h-6 w-6 text-indigo-principal" />
            </div>
            <h3 className="text-lg font-bold text-quasi-noir mb-2">Adresse</h3>
            <p className="text-ardoise-gris mb-4 text-sm">Venez nous rendre visite dans nos locaux.</p>
            <span className="text-quasi-noir font-medium">
              Dakar, Sénégal
            </span>
          </div>
        </div>

        {/* Formulaire de contact */}
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 sm:p-10 shadow-lg border border-ardoise-gris/10">
          <h2 className="text-2xl font-bold text-quasi-noir mb-6">Envoyez-nous un message</h2>
          
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl flex items-center gap-3">
              <p className="font-medium">{errorMsg}</p>
            </div>
          )}

          {isSuccess && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                ✓
              </div>
              <p className="font-medium">Votre message a été envoyé avec succès ! Nous vous recontacterons bientôt.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-quasi-noir mb-2">
                  Nom complet
                </label>
                <input 
                  type="text" 
                  id="name" 
                  name="name" 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-ardoise-gris/20 bg-sable-fond/50 focus:bg-white focus:ring-2 focus:ring-indigo-principal focus:border-transparent outline-none transition-all"
                  placeholder="Ex: Mamadou Ndiaye"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-quasi-noir mb-2">
                  Adresse email
                </label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  required
                  className="w-full px-4 py-3 rounded-xl border border-ardoise-gris/20 bg-sable-fond/50 focus:bg-white focus:ring-2 focus:ring-indigo-principal focus:border-transparent outline-none transition-all"
                  placeholder="Ex: mamadou@exemple.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-quasi-noir mb-2">
                Sujet
              </label>
              <select 
                id="subject" 
                name="subject" 
                required
                className="w-full px-4 py-3 rounded-xl border border-ardoise-gris/20 bg-sable-fond/50 focus:bg-white focus:ring-2 focus:ring-indigo-principal focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
              >
                <option value="" disabled selected>Sélectionnez un sujet...</option>
                <option value="Question sur un bien">Question sur un bien</option>
                <option value="Problème technique">Problème technique sur le site</option>
                <option value="Demande de partenariat">Demande de partenariat</option>
                <option value="Suggestion d'amélioration">Suggestion d'amélioration</option>
                <option value="Autre">Autre demande</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-quasi-noir mb-2">
                Message
              </label>
              <textarea 
                id="message" 
                name="message" 
                rows={5}
                required
                className="w-full px-4 py-3 rounded-xl border border-ardoise-gris/20 bg-sable-fond/50 focus:bg-white focus:ring-2 focus:ring-indigo-principal focus:border-transparent outline-none transition-all resize-none"
                placeholder="Votre message ici..."
              ></textarea>
            </div>

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full sm:w-auto bg-indigo-principal text-white px-8 py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0 shadow-lg shadow-indigo-principal/30"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Envoyer le message
                  <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
