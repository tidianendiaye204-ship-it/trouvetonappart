export default function LoadingAnnonce() {
  return (
    <div className="min-h-screen bg-sable-fond pt-28 pb-20 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Colonne Principale (Images + Contenu) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Skeleton Image Principale */}
            <div className="bg-white rounded-[40px] overflow-hidden shadow-xl border border-ardoise-gris/10">
              <div className="aspect-16/10 w-full bg-ardoise-gris/10 relative">
                {/* Effet reflet */}
                <div className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/20 to-transparent animate-[shimmer_1.5s_infinite]" />
              </div>
            </div>

            {/* Skeleton Titre & Badges */}
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="h-6 w-20 bg-ardoise-gris/20 rounded-full" />
                <div className="h-6 w-24 bg-ardoise-gris/20 rounded-full" />
              </div>
              <div className="h-10 w-3/4 bg-ardoise-gris/20 rounded-2xl" />
              <div className="h-4 w-1/2 bg-ardoise-gris/20 rounded-full" />
            </div>

            <hr className="border-ardoise-gris/10" />

            {/* Skeleton Description */}
            <div className="space-y-3">
              <div className="h-6 w-1/3 bg-ardoise-gris/20 rounded-full mb-4" />
              <div className="h-4 w-full bg-ardoise-gris/10 rounded-full" />
              <div className="h-4 w-full bg-ardoise-gris/10 rounded-full" />
              <div className="h-4 w-5/6 bg-ardoise-gris/10 rounded-full" />
              <div className="h-4 w-4/6 bg-ardoise-gris/10 rounded-full" />
            </div>
            
          </div>

          {/* Colonne Latérale (Prix & Contact) */}
          <div className="relative">
            <div className="bg-white rounded-3xl shadow-xl border border-ardoise-gris/10 p-6 sm:p-8 space-y-6">
              
              {/* Prix */}
              <div>
                <div className="h-4 w-24 bg-ardoise-gris/20 rounded-full mb-2" />
                <div className="h-10 w-48 bg-ardoise-gris/20 rounded-2xl" />
              </div>

              <hr className="border-ardoise-gris/10" />

              {/* Formulaire */}
              <div className="space-y-4">
                <div className="h-6 w-40 bg-ardoise-gris/20 rounded-full mb-4" />
                <div className="h-12 w-full bg-ardoise-gris/10 rounded-xl" />
                <div className="h-12 w-full bg-ardoise-gris/10 rounded-xl" />
                <div className="h-24 w-full bg-ardoise-gris/10 rounded-xl" />
                <div className="h-14 w-full bg-ardoise-gris/20 rounded-xl mt-4" />
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
