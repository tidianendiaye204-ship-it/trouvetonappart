import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone, ArrowRight, MapPin, ShieldCheck, MessageCircle } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-quasi-noir text-white border-t border-slate-800 pt-16 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Colonne 1 : Marque & Mission */}
          <div className="md:col-span-5 lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center bg-white px-4 py-2 rounded-2xl shadow-md">
              <Image
                src="/logo.jpg"
                alt="TrouveTonAppart Logo"
                width={170}
                height={38}
                className="h-9 w-auto object-contain"
                style={{ width: 'auto' }}
              />
            </Link>
            <p className="text-slate-300 text-sm sm:text-base max-w-sm leading-relaxed">
              La plateforme immobilière de confiance au Sénégal pour louer ou acheter une chambre, un appartement, une maison ou un terrain, et gérer ses loyers avec reçus officiels sur WhatsApp.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/10 text-safran-accent px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-4 h-4" /> 100 % Gratuit actuellement
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emeraude/20 text-emeraude px-3 py-1.5 rounded-full">
                🇸🇳 Conçu pour le Sénégal
              </span>
            </div>
            <div className="pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-safran-accent hover:bg-amber-400 text-quasi-noir font-black px-5 py-3 rounded-xl text-sm transition-all shadow-md"
              >
                Créer mon compte propriétaire gratuit <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Colonne 2 : Navigation rapide */}
          <div className="md:col-span-3 lg:col-span-2 lg:col-start-6">
            <h3 className="font-display font-bold text-white text-base uppercase tracking-wider mb-4">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm font-medium text-slate-300">
              <li><Link href="/recherche" className="hover:text-safran-accent transition-colors">Chercher un logement</Link></li>
              <li><Link href="/recherche?type=appartement" className="hover:text-safran-accent transition-colors">Appartements & Studios</Link></li>
              <li><Link href="/recherche?type=maison" className="hover:text-safran-accent transition-colors">Maisons & Villas</Link></li>
              <li><Link href="/recherche?type=terrain" className="hover:text-safran-accent transition-colors">Terrains à vendre</Link></li>
              <li><Link href="/tarifs" className="hover:text-safran-accent transition-colors">Forfaits Propriétaires</Link></li>
              <li><Link href="/contact" className="hover:text-safran-accent transition-colors">Aide & Contact</Link></li>
            </ul>
          </div>

          {/* Colonne 3 : Zones populaires */}
          <div className="md:col-span-4 lg:col-span-2">
            <h3 className="font-display font-bold text-white text-base uppercase tracking-wider mb-4">
              Villes au Sénégal
            </h3>
            <ul className="space-y-3 text-sm font-medium text-slate-300">
              <li><Link href="/immobilier/dakar" className="hover:text-safran-accent transition-colors flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-safran-accent" /> Dakar</Link></li>
              <li><Link href="/immobilier/keur-massar" className="hover:text-safran-accent transition-colors flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-safran-accent" /> Keur Massar</Link></li>
              <li><Link href="/recherche?ville=Pikine" className="hover:text-safran-accent transition-colors flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-safran-accent" /> Pikine & Guédiawaye</Link></li>
              <li><Link href="/recherche?ville=Thies" className="hover:text-safran-accent transition-colors flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-safran-accent" /> Thiès & Mbour</Link></li>
              <li><Link href="/immobilier/saint-louis" className="hover:text-safran-accent transition-colors flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-safran-accent" /> Saint-Louis</Link></li>
            </ul>
          </div>

          {/* Colonne 4 : Assistance téléphonique & WhatsApp */}
          <div className="md:col-span-12 lg:col-span-3">
            <h3 className="font-display font-bold text-white text-base uppercase tracking-wider mb-4">
              Assistance & Support
            </h3>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3.5">
              <a href="tel:+221785161862" className="flex items-center gap-3 hover:text-safran-accent transition-colors">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Phone className="h-4 w-4 text-safran-accent" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold">Standard & Appels</p>
                  <p className="font-bold text-white text-sm">+221 78 516 18 62</p>
                </div>
              </a>
              <a href="https://wa.me/221770362616" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-emeraude transition-colors">
                <div className="w-9 h-9 rounded-xl bg-[#25D366]/20 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-semibold">WhatsApp & Assistance Admin</p>
                  <p className="font-bold text-white text-sm">+221 77 036 26 16</p>
                </div>
              </a>
              <a href="mailto:yagoubatoure4@gmail.com" className="flex items-center gap-3 hover:text-safran-accent transition-colors">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Mail className="h-4 w-4 text-slate-300" />
                </div>
                <span className="break-all text-xs text-slate-300">yagoubatoure4@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} TrouveTonAppart Sénégal. Tous droits réservés.</p>
          <p className="flex items-center gap-2">
            <span>Dakar • Keur Massar • Thiès • Mbour • Saint-Louis</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
