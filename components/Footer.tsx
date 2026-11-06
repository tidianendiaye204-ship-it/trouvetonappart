import Link from 'next/link'
import { Building2, Mail, Phone, ArrowRight } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-ardoise-gris/10 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 mb-12">
        <div className="md:col-span-5 lg:col-span-4">
          <Link href="/" className="flex items-center gap-2 mb-5 group">
            <div className="bg-indigo-principal text-white p-2 rounded-xl group-hover:scale-105 transition-transform shadow-md">
              <Building2 className="h-6 w-6" />
            </div>
            <span className="font-display font-black text-2xl tracking-tight text-quasi-noir">TrouveTonAppart</span>
          </Link>
          <p className="text-ardoise-gris text-base max-w-sm leading-relaxed mb-6">
            L&apos;application simple au Sénégal pour trouver une chambre, un appartement, une maison ou un terrain, et pour aider les propriétaires à gérer leurs maisons et loyers sans papier.
          </p>
          <div className="flex gap-4">
            <Link href="/signup" className="text-indigo-principal font-bold flex items-center gap-2 hover:gap-3 transition-all">
              Publier ma maison gratuitement <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        
        <div className="md:col-span-3 lg:col-span-2 lg:col-start-6">
          <h3 className="font-display font-bold text-quasi-noir text-lg mb-4 tracking-tight">Liens utiles</h3>
          <ul className="space-y-3 text-base font-medium text-ardoise-gris">
            <li><Link href="/recherche" className="hover:text-indigo-principal transition-colors">Chercher un logement</Link></li>
            <li><Link href="/#comment-ca-marche" className="hover:text-indigo-principal transition-colors">Comment ça marche</Link></li>
            <li><Link href="/#fonctionnalites" className="hover:text-indigo-principal transition-colors">Pourquoi nous choisir</Link></li>
            <li><Link href="/tarifs" className="hover:text-indigo-principal transition-colors">Tarifs Propriétaires</Link></li>
            <li><Link href="/contact" className="hover:text-indigo-principal transition-colors">Aide & Contact</Link></li>
          </ul>
        </div>

        <div className="md:col-span-2 lg:col-span-2">
          <h3 className="font-display font-bold text-quasi-noir text-lg mb-4 tracking-tight">Villes au Sénégal</h3>
          <ul className="space-y-3 text-base font-medium text-ardoise-gris">
            <li><Link href="/immobilier/dakar" className="hover:text-indigo-principal transition-colors">Dakar</Link></li>
            <li><Link href="/immobilier/keur-massar" className="hover:text-indigo-principal transition-colors">Keur Massar</Link></li>
            <li><Link href="/immobilier/kounoune" className="hover:text-indigo-principal transition-colors">Kounoune</Link></li>
            <li><Link href="/immobilier/saint-louis" className="hover:text-indigo-principal transition-colors">Saint-Louis</Link></li>
            <li><Link href="/immobilier/ndioum" className="hover:text-indigo-principal transition-colors">Ndioum</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4 lg:col-span-3 lg:col-start-10">
          <h3 className="font-display font-bold text-quasi-noir text-lg mb-4 tracking-tight">Besoin d&apos;aide ? Appelez-nous</h3>
          <ul className="space-y-4 text-base font-medium text-ardoise-gris">
            <li>
              <a href="tel:+221785161862" className="flex items-center gap-3 hover:text-indigo-principal transition-colors">
                <div className="w-8 h-8 rounded-full bg-sable-fond flex items-center justify-center"><Phone className="h-4 w-4 text-indigo-principal" /></div>
                <span className="font-bold text-quasi-noir">+221 78 516 18 62</span>
              </a>
            </li>
            <li>
              <a href="tel:+221770362616" className="flex items-center gap-3 hover:text-indigo-principal transition-colors">
                <div className="w-8 h-8 rounded-full bg-sable-fond flex items-center justify-center"><Phone className="h-4 w-4 text-indigo-principal" /></div>
                <span className="font-bold text-quasi-noir">+221 77 036 26 16</span>
              </a>
            </li>
            <li>
              <a href="mailto:yagoubatoure4@gmail.com" className="flex items-center gap-3 hover:text-indigo-principal transition-colors">
                <div className="w-8 h-8 rounded-full bg-sable-fond flex items-center justify-center shrink-0"><Mail className="h-4 w-4" /></div>
                <span className="break-all text-sm">yagoubatoure4@gmail.com</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-ardoise-gris/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm font-medium text-ardoise-gris/70">
          &copy; {new Date().getFullYear()} TrouveTonAppartement Sénégal. Tous droits réservés.
        </p>
      </div>
    </footer>
  )
}
