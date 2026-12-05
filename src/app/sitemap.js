import { golfSEOData } from '../data/golfSEOData.js';
import { restaurantSEOData } from '../data/restaurantSEOData.js';
import { landingPagesSEO, toursLandingPages } from '../data/seoData.js';

export default function sitemap() {
  const baseUrl = 'https://www.caboprivateairporttransfers.com';

  // Idiomas soportados
  const languages = ['en', 'es'];

  // 1. Rutas principales y páginas canónicas clave (excluyendo alias re-exportados para evitar conflictos de canonical en GSC)
  const mainRoutes = [
    '', // Página de inicio
    '/transfers', // Centro de traslados entre hoteles y zonas
    '/tours', // Catálogo principal de tours
    '/fleet', // Flota de vehículos
    '/about-us', // Quiénes somos
    '/contact', // Contacto y soporte
    '/booking', // Formulario directo de reserva
    '/dinners', // Traslados a cenas y restaurantes
    '/nightlife', // Traslados para vida nocturna y clubs
    '/weddings', // Transporte para bodas y eventos
    '/golf', // Traslados a campos de golf
    '/yachts', // Renta exclusiva de yates de lujo en Los Cabos (Capella 116ft)
    '/yachts/contessa', // Yate Contessa 85ft Her Shine Marine
    '/yachts/sovereign', // Superyate Sovereign 130ft
    '/yachts/aquaholic', // Yate de lujo Aquaholic 110ft Horizon
    '/yachts/papillon-9', // Yate Negro 80ft Sunseeker Manhattan Papillon 9
    '/yachts/la-dolce-vita', // Yate 57ft La Dolce Vita con Barra Libre y Snorkel
    '/yachts/neoprene', // Superyate 108ft Mangusta Negro Mate Neoprene
    '/yachts/baja-therapy', // Pontón de Lujo Doble Piso 30ft Baja Therapy
    '/grocery-liquor-concierge', // Cabo Grocery & Liquor Delivery Concierge
    '/agencies', // Portal para agencias de viajes
    '/terms-and-conditions',
    '/privacy-policy',
    '/politicas-de-cancelacion'
  ];

  // 2. Rutas adicionales de servicios y transporte por palabra clave SEO
  const serviceRoutes = [
    '/cabo-airport-transportation',
    '/trans-cabo-airport-private-transportation',
    '/private-transfers-los-cabos',
    '/hyatt-ziva-los-cabos-transportation',
    '/airport-los-cabos',
    '/airport-los-cabos-sjd',
    '/airport-luxury-suv',
    '/allways-cabo-airport-transportation',
    '/cabo-airport-shuttle-transportation',
    '/cabo-airport-suv-service',
    '/cabo-airport-taxi-alternative',
    '/cabo-airport-transportation-with-beer-included',
    '/cabo-san-lucas-private-transfers',
    '/los-cabos-airport-transportation',
    '/private-cabo-transfers',
    '/private-transfers-cabo-san-lucas',
    '/san-jose-del-cabo-airport-shuttle',
    '/san-jose-del-cabo-airport-transportation',
    '/san-jose-del-cabo-private-transfers',
    '/san-jose-del-cabo-private-transfers-airport',
    '/sjd-airport-transportation',
    '/sjd-to-pedregal-private-shuttle',
    '/skip-taxi-lines-at-cabo-airport',
    '/taxi-airport-cabo',
    '/uber-cabo',
    '/uber-transportation-cabo',
    '/cabo-yacht-charters',
    '/luxury-yacht-charter-cabo-san-lucas-capella',
    '/yachts/capella',
    '/cabo-yacht-charters-contessa',
    '/luxury-yacht-charter-cabo-san-lucas-contessa',
    '/luxury-sportfishing-yacht-charter-cabo-contessa',
    '/cabo-yacht-charters-sovereign',
    '/luxury-yacht-charter-cabo-san-lucas-sovereign',
    '/luxury-sportfishing-yacht-charter-cabo-sovereign',
    '/cabo-yacht-charters-aquaholic',
    '/luxury-yacht-charter-cabo-san-lucas-aquaholic',
    '/cabo-yacht-charters-papillon-9',
    '/luxury-yacht-charter-cabo-san-lucas-black-yacht-sunseeker-80',
    '/luxury-sportfishing-yacht-charter-cabo-papillon-9',
    '/cabo-yacht-charters-la-dolce-vita',
    '/luxury-yacht-charter-cabo-san-lucas-la-dolce-vita',
    '/cabo-yacht-charters-neoprene',
    '/luxury-yacht-charter-cabo-san-lucas-neoprene',
    '/cabo-yacht-charters-baja-therapy',
    '/luxury-yacht-charter-cabo-san-lucas-baja-therapy'
  ];

  // 3. Rutas de tours individuales y experiencias (deduplicadas dinámicamente)
  const tourRoutes = Array.from(new Set([
    '/clear-boat',
    ...toursLandingPages.map(tour => `/tours/${tour.slug}`)
  ]));

  // 4. Rutas de destinos y hoteles (sincronizadas dinámicamente sin duplicados)
  const staticDestinations = ['sjd-to-pedregal'];
  const destinationRoutes = Array.from(new Set([
    ...staticDestinations,
    ...landingPagesSEO.map(dest => dest.slug)
  ])).map(slug => `/destinations/${slug}`);

  // 5. Rutas de restaurantes y campos de golf
  const restaurantRoutes = restaurantSEOData.map(r => `/restaurants/${r.slug}`);
  const golfRoutes = golfSEOData.map(g => `/golf-courses/${g.slug}`);

  // Rutas con prioridad alta (servicios clave y hubs)
  const highPriorityRoutes = new Set([
    '',
    '/transfers',
    '/tours',
    '/cabo-airport-transportation',
    '/sjd-airport-transportation',
    '/los-cabos-airport-transportation',
    '/cabo-san-lucas-private-transfers',
    '/private-transfers-los-cabos',
    '/fleet',
    '/dinners',
    '/nightlife',
    '/weddings',
    '/golf',
    '/yachts',
    '/yachts/contessa',
    '/yachts/sovereign',
    '/yachts/aquaholic',
    '/yachts/papillon-9',
    '/yachts/la-dolce-vita',
    '/yachts/neoprene',
    '/yachts/baja-therapy'
  ]);

  // Rutas legales / secundarias con menor prioridad
  const lowPriorityRoutes = new Set([
    '/terms-and-conditions',
    '/privacy-policy',
    '/politicas-de-cancelacion',
    '/agencies'
  ]);

  // Juntamos todas las rutas únicas canónicas (656 rutas x 2 idiomas = 1,312 URLs exactas)
  const allPaths = Array.from(new Set([
    ...mainRoutes,
    ...serviceRoutes,
    ...tourRoutes,
    ...destinationRoutes,
    ...restaurantRoutes,
    ...golfRoutes
  ]));

  const sitemapEntries = [];

  // Generamos las URLs para cada idioma con prioridades y frecuencias optimizadas para Google
  languages.forEach((lang) => {
    allPaths.forEach((route) => {
      let priority = 0.8;
      let changeFrequency = 'weekly';

      if (route === '') {
        priority = 1.0;
        changeFrequency = 'daily';
      } else if (highPriorityRoutes.has(route)) {
        priority = 0.9;
        changeFrequency = 'weekly';
      } else if (lowPriorityRoutes.has(route)) {
        priority = 0.4;
        changeFrequency = 'yearly';
      } else if (route.startsWith('/restaurants/') || route.startsWith('/golf-courses/')) {
        priority = 0.7;
        changeFrequency = 'monthly';
      }

      sitemapEntries.push({
        url: `${baseUrl}/${lang}${route}`,
        lastModified: new Date(),
        changeFrequency,
        priority,
      });
    });
  });

  return sitemapEntries;
}
