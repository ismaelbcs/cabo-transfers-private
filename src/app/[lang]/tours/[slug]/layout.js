import { toursData, toursLandingPages } from '../../../../data/seoData';

const DOMAIN = 'https://www.caboprivateairporttransfers.com';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const lang = resolvedParams?.lang || 'en';
  const slug = resolvedParams?.slug || '';
  const isEs = lang === 'es';

  if (slug === 'swim-with-whale-sharks-la-paz-cabo') {
    const title = isEs
      ? 'Nado con Tiburón Ballena en La Paz y Los Cabos (Temporada 2026) | Desde $120 USD'
      : 'Swim with Whale Sharks La Paz & Cabo San Lucas (2026 Season) | From $120 USD';

    const description = isEs
      ? 'Reserva el tour oficial de nado y snorkel con el Tiburón Ballena en La Paz, B.C.S. Tarifa $120 USD por persona (adultos y niños, 1 a 1,000 pasajeros sin transporte) o paquete todo incluido con transporte privado ida y vuelta desde tu hotel en Cabo San Lucas y San José del Cabo.'
      : 'Book the official Whale Shark swimming & snorkeling tour in La Paz, Baja California Sur from $120 USD per person (adults & kids, 1 to 1,000 guests without transport) or upgrade to private round-trip SUV/Van transportation from your Cabo San Lucas or San Jose del Cabo resort.';

    const keywords = isEs
      ? [
          'nado con tiburon ballena la paz',
          'tour tiburon ballena la paz desde los cabos',
          'temporada tiburon ballena la paz bcs',
          'precio nado con tiburon ballena la paz',
          'snorkel con tiburon ballena baja california sur',
          'excursion tiburon ballena cabo san lucas',
          'avistamiento tiburon ballena mar de cortes',
          'tour tiburon ballena la paz mexico',
          'swim with whale sharks la paz',
          'ballard tours la paz'
        ]
      : [
          'swim with whale sharks la paz',
          'whale shark tour la paz from cabo san lucas',
          'la paz whale shark snorkeling tour',
          'cabo san lucas whale shark excursion',
          'whale shark season la paz mexico',
          'best whale shark tour baja california sur',
          'swim with whale sharks cabo',
          'la paz whale shark sanctuary tickets',
          'private whale shark tour la paz',
          'whale shark tour canada usa mexico travelers'
        ];

    const canonicalUrl = `${DOMAIN}/${lang}/tours/${slug}`;
    const ogImage = `${DOMAIN}/swimming-whale-shark-la-paz.webp`;

    return {
      title,
      description,
      keywords,
      alternates: {
        canonical: canonicalUrl,
        languages: {
          'en-US': `${DOMAIN}/en/tours/${slug}`,
          'en-CA': `${DOMAIN}/en/tours/${slug}`,
          'es-MX': `${DOMAIN}/es/tours/${slug}`,
          'x-default': `${DOMAIN}/en/tours/${slug}`
        }
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        siteName: 'Cabo Private Transportation by Ballard Tours',
        locale: isEs ? 'es_MX' : 'en_US',
        type: 'website',
        images: [
          {
            url: ogImage,
            width: 1200,
            height: 630,
            alt: isEs
              ? 'Nado con Tiburón Ballena en La Paz y Los Cabos - Ballard Tours'
              : 'Swim with Whale Sharks in La Paz & Cabo San Lucas - Ballard Tours'
          },
          {
            url: `${DOMAIN}/whale-shark-snorkeling-tour-baja.webp`,
            width: 1200,
            height: 630,
            alt: 'Whale Shark Snorkeling Tour Baja California Sur'
          }
        ]
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [ogImage]
      },
      robots: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1
      }
    };
  }

  const tourSEO = toursLandingPages.find((t) => t.slug === slug);
  const tourDB = toursData.find((t) => t.slug === slug);
  const tourName = tourDB?.nombre?.[lang] || tourSEO?.nombre || 'Cabo Private Tour';
  const tourDesc = tourDB?.descripcion?.[lang] || tourSEO?.detalle || tourSEO?.desc || '';
  const canonicalUrl = `${DOMAIN}/${lang}/tours/${slug}`;
  const imgPath = tourSEO?.imageUrl || (tourDB?.imagenUrl ? `/${tourDB.imagenUrl}` : '/private-transportation-nobu-hotel-los-cabos.webp');

  return {
    title: `${tourName} | Private Tours Los Cabos`,
    description: tourDesc,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-US': `${DOMAIN}/en/tours/${slug}`,
        'es-MX': `${DOMAIN}/es/tours/${slug}`
      }
    },
    openGraph: {
      title: `${tourName} | Ballard Tours Los Cabos`,
      description: tourDesc,
      url: canonicalUrl,
      images: [{ url: `${DOMAIN}${imgPath}` }]
    }
  };
}

export default function TourSlugLayout({ children }) {
  return children;
}
