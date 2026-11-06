import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://trouvetonappart.com'
  
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/', 
        '/api/', 
        '/*?q=*' // Éviter l'indexation de centaines de recherches inutiles (Crawl Budget)
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
