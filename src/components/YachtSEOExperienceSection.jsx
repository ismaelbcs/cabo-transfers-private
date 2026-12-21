// src/components/YachtSEOExperienceSection.jsx
'use client';

import React, { useState } from 'react';
import { ChevronDown, Plus, Compass } from 'lucide-react';

export const YACHT_SEO_PROFILES = {
  capella: {
    slug: 'yachts',
    name: '116ft Capella Superyacht',
    lengthEs: '116 pies',
    lengthEn: '116 ft',
    typeEs: 'superyate de ultra-lujo',
    typeEn: 'ultra-luxury superyacht',
    capacityEs: 'hasta 20 invitados',
    capacityEn: 'up to 20 guests',
    cabinsEs: '5 camarotes de lujo y 6 baños completos',
    cabinsEn: '5 luxury staterooms and 6 full bathrooms',
    priceFrom: 4950,
    minHours: 3,
    toysEs: 'jacuzzi en cubierta, moto acuática opcional, equipo completo de snorkel, paddleboards (SUP) y tapete flotante',
    toysEn: 'on-deck jacuzzi, optional jet ski, full snorkel gear, paddleboards (SUP), and floating lily pad'
  },
  contessa: {
    slug: 'yachts/contessa',
    name: '85ft Contessa Her Shine Marine',
    lengthEs: '85 pies',
    lengthEn: '85 ft',
    typeEs: 'yate de lujo y pesca deportiva',
    typeEn: 'luxury cruiser and sportfishing yacht',
    capacityEs: 'hasta 18 invitados',
    capacityEn: 'up to 18 guests',
    cabinsEs: '4 camarotes de lujo y 4 baños completos',
    cabinsEn: '4 luxury staterooms and 4 full bathrooms',
    priceFrom: 3200,
    minHours: 3,
    toysEs: 'equipo de pesca deportiva profesional, equipo completo de snorkel, paddleboards (SUP) y tapete flotante',
    toysEn: 'professional sportfishing gear, full snorkel equipment, paddleboards (SUP), and floating mat'
  },
  sovereign: {
    slug: 'yachts/sovereign',
    name: '130ft Sovereign Superyacht',
    lengthEs: '130 pies',
    lengthEn: '130 ft',
    typeEs: 'megayate insignia de tres cubiertas',
    typeEn: 'flagship tri-deck megayacht',
    capacityEs: 'hasta 25 invitados',
    capacityEn: 'up to 25 guests',
    cabinsEs: '5 suites de lujo y 6 baños completos',
    cabinsEn: '5 luxury suites and 6 full bathrooms',
    priceFrom: 7500,
    minHours: 3,
    toysEs: 'jacuzzi panorámico, equipo completo de snorkel, paddleboards, kayaks y amplio tapete flotante',
    toysEn: 'panoramic jacuzzi, full snorkel gear, paddleboards, kayaks, and oversized floating mat'
  },
  aquaholic: {
    slug: 'yachts/aquaholic',
    name: '110ft Aquaholic Horizon Yacht',
    lengthEs: '110 pies',
    lengthEn: '110 ft',
    typeEs: 'superyate Horizon de gran volumen',
    typeEn: 'high-volume Horizon superyacht',
    capacityEs: 'hasta 30 invitados',
    capacityEn: 'up to 30 guests',
    cabinsEs: '4 camarotes de lujo y 5 baños completos',
    cabinsEn: '4 luxury staterooms and 5 full bathrooms',
    priceFrom: 5250,
    minHours: 3,
    toysEs: 'jacuzzi en flybridge, equipo completo de snorkel, paddleboards (SUP) y tapete flotante gigante',
    toysEn: 'flybridge jacuzzi, full snorkel gear, paddleboards (SUP), and giant floating mat'
  },
  'papillon-9': {
    slug: 'yachts/papillon-9',
    name: '80ft Papillon 9 Black Sunseeker',
    lengthEs: '80 pies',
    lengthEn: '80 ft',
    typeEs: 'yate británico Sunseeker de casco negro',
    typeEn: 'black-hull British Sunseeker motor yacht',
    capacityEs: 'hasta 30 invitados',
    capacityEn: 'up to 30 guests',
    cabinsEs: '4 camarotes de lujo y 4 baños completos',
    cabinsEn: '4 luxury staterooms and 4 full bathrooms',
    priceFrom: 4300,
    minHours: 3,
    toysEs: 'equipo completo de snorkel, tablas de paddleboard (SUP), kayaks y tapete flotante',
    toysEn: 'full snorkel gear, stand-up paddleboards (SUP), kayaks, and floating lily pad'
  },
  'la-dolce-vita': {
    slug: 'yachts/la-dolce-vita',
    name: '57ft La Dolce Vita Motor Yacht',
    lengthEs: '57 pies',
    lengthEn: '57 ft',
    typeEs: 'yate privado de lujo ideal para familias y parejas',
    typeEn: 'private luxury motor yacht ideal for families and couples',
    capacityEs: 'hasta 15 invitados',
    capacityEn: 'up to 15 guests',
    cabinsEs: '1 camarote privado climatizado y 1 baño completo',
    cabinsEn: '1 air-conditioned private cabin and 1 full bathroom',
    priceFrom: 950,
    minHours: 2,
    toysEs: 'equipo completo de snorkel, tabla de paddleboard (SUP) y tapete flotante',
    toysEn: 'full snorkel gear, stand-up paddleboard (SUP), and floating mat'
  },
  neoprene: {
    slug: 'yachts/neoprene',
    name: '108ft Neoprene Matte-Black Mangusta',
    lengthEs: '108 pies',
    lengthEn: '108 ft',
    typeEs: 'superyate italiano Mangusta negro mate',
    typeEn: 'matte-black Italian Mangusta superyacht',
    capacityEs: 'hasta 30 invitados',
    capacityEn: 'up to 30 guests',
    cabinsEs: '4 camarotes de lujo, master suite y beach club a bordo',
    cabinsEn: '4 staterooms, spacious master suite, and onboard beach club',
    priceFrom: 5700,
    minHours: 3,
    toysEs: 'Seabob, kayaks, tablas de paddleboard (SUP), equipo de snorkel y tapete flotante',
    toysEn: 'Seabob, kayaks, paddleboards (SUP), snorkel gear, and floating lily pad'
  },
  'baja-therapy': {
    slug: 'yachts/baja-therapy',
    name: '30ft Baja Therapy Double-Deck Pontoon',
    lengthEs: '30 pies',
    lengthEn: '30 ft',
    typeEs: 'pontón de lujo de doble piso con tobogán acuático',
    typeEn: 'luxury double-deck party pontoon with water slide',
    capacityEs: 'hasta 20 invitados',
    capacityEn: 'up to 20 guests',
    cabinsEs: 'dos cubiertas panorámicas con lounge superior y baño a bordo',
    cabinsEn: 'two panoramic decks with upper lounge and onboard restroom',
    priceFrom: 560,
    minHours: 3,
    toysEs: 'tobogán acuático desde el segundo piso, equipo de snorkel, paddleboard y tapete flotante',
    toysEn: 'upper-deck water slide, snorkel gear, paddleboard, and floating mat'
  }
};

export default function YachtSEOExperienceSection({ yachtKey = 'papillon-9', lang = 'en' }) {
  const [expanded, setExpanded] = useState(false);
  const isEs = lang === 'es';
  const y = YACHT_SEO_PROFILES[yachtKey] || YACHT_SEO_PROFILES['papillon-9'];

  const pageUrl = `https://www.caboprivateairporttransfers.com/${lang}/${y.slug}`;

  const faqs = isEs
    ? [
        {
          q: `¿Qué incluye exactamente el precio del charter privado en el ${y.name}?`,
          a: `Todas nuestras tarifas con Cabo Private Transportation incluyen el uso exclusivo del ${y.name} por las horas seleccionadas, capitán certificado, tripulación bilingüe, alimentos recién preparados, barra libre, ${y.toysEs}, toallas y combustible.`
        },
        {
          q: '¿Cuál es la mejor duración para un tour en yate en Cabo San Lucas?',
          a: 'Si buscas un paseo escénico al Arco y disfrutar del atardecer con bebidas, un charter de 3 horas es ideal. Sin embargo, nuestra opción más recomendada es el charter de 4 horas, ya que permite navegar al Arco y fondear con calma en Bahía Chileno o Bahía Santa María para nadar y hacer snorkel.'
        },
        {
          q: '¿Cómo llego a la Marina de Cabo San Lucas desde mi hotel?',
          a: 'Puedes llegar directamente a nuestro muelle en la Marina de Cabo San Lucas, o agregar nuestro servicio opcional de transporte terrestre privado redondo en SUV de lujo o Mercedes Sprinter con Cabo Private Transportation desde cualquier hotel o villa.'
        },
        {
          q: '¿Con cuánta anticipación debo reservar un yate en Los Cabos?',
          a: 'Debido a la alta demanda en temporadas pico (invierno, Spring Break, verano y días festivos), recomendamos reservar tu embarcación con al menos 2 a 4 semanas de anticipación para asegurar tu fecha y horario preferidos.'
        }
      ]
    : [
        {
          q: `What is included in the private charter price aboard the ${y.name}?`,
          a: `Every charter with Cabo Private Transportation includes exclusive use of the ${y.name} for your chosen duration, licensed bilingual captain, professional crew, freshly prepared food, open bar, ${y.toysEn}, towels, and fuel.`
        },
        {
          q: 'What is the best charter duration in Cabo San Lucas?',
          a: 'A 3-hour charter is ideal for a scenic cruise past El Arco and a sunset toast. Our most popular choice is 4 hours, giving you plenty of time to cruise Land’s End and anchor in Chileno Bay or Santa Maria Bay for swimming and snorkeling.'
        },
        {
          q: 'How do we get from our resort to the Cabo San Lucas Marina?',
          a: 'You can meet your crew directly at our dock in the Cabo San Lucas Marina, or add private round-trip SUV or Mercedes Sprinter transportation from any resort or villa through Cabo Private Transportation.'
        },
        {
          q: 'How far in advance should we book a yacht in Los Cabos?',
          a: 'During peak seasons (winter whale season, Spring Break, summer, and holidays), we recommend reserving 2 to 4 weeks in advance to guarantee your preferred vessel and departure time.'
        }
      ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Product', 'TouristTrip'],
        name: isEs
          ? `Renta de Yate Privado ${y.name} en Los Cabos | Cabo Private Transportation`
          : `Private Yacht Charter ${y.name} in Los Cabos | Cabo Private Transportation`,
        description: isEs
          ? `Renta privada del ${y.name} (${y.lengthEs}, ${y.capacityEs}) desde la Marina de Cabo San Lucas con Cabo Private Transportation. Recorrido al Arco, Bahía Chileno y Santa María.`
          : `Private luxury charter aboard the ${y.name} (${y.lengthEn}, ${y.capacityEn}) departing from Cabo San Lucas Marina with Cabo Private Transportation. Cruise El Arco, Chileno Bay, and Santa Maria Bay.`,
        brand: {
          '@type': 'Brand',
          name: 'Cabo Private Transportation'
        },
        url: pageUrl,
        offers: {
          '@type': 'Offer',
          price: String(y.priceFrom),
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: pageUrl
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: '4.9',
          reviewCount: '128',
          bestRating: '5'
        }
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-slate-200 bg-white text-slate-700">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* GUÍA DE LA EXPERIENCIA A BORDO */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          <Compass size={14} className="text-slate-900" />
          <span>{isEs ? 'Guía de la Experiencia a Bordo' : 'Onboard Experience Guide'}</span>
        </div>

        <h2 className="font-montage-serif text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight">
          {isEs
            ? `Renta de Yates de Lujo en Los Cabos: Vive la Experiencia Privada a Bordo del ${y.name}`
            : `Luxury Yacht Charter in Los Cabos: Private Experience Aboard the ${y.name}`}
        </h2>

        {/* Bloque 1 siempre visible: Introducción + Rutas */}
        <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-600">
          {isEs ? (
            <>
              <p>
                Si buscas la mejor opción para la <strong>renta de yates en Los Cabos</strong>, navegar a bordo del{' '}
                <strong>{y.name}</strong> redefine por completo el concepto de exclusividad en el Mar de Cortés. Diseñado
                para viajeros exigentes que valoran la privacidad, el confort absoluto y el servicio cinco estrellas, este{' '}
                <strong>charter privado en Cabo San Lucas</strong> combina el prestigio de un {y.typeEs} con la
                hospitalidad de primer nivel de <strong>Cabo Private Transportation</strong>.
              </p>
              <p>
                Con una eslora de <strong>{y.lengthEs}</strong> y capacidad para <strong>{y.capacityEs}</strong>, esta
                embarcación ofrece espacios amplios y versátiles: {y.cabinsEs}, áreas sombreadas y amplios asoleaderos
                para disfrutar del sol de Baja California Sur con control total sobre tu itinerario, tu música y tu ritmo.
              </p>
              <h3 className="text-lg font-bold text-slate-900 pt-2">
                Rutas Exclusivas desde la Marina de Cabo San Lucas
              </h3>
              <ul className="space-y-2.5 pl-4 list-disc">
                <li>
                  <strong>El Arco de Cabo San Lucas y Land&apos;s End:</strong> Navega frente a la formación rocosa más
                  icónica de México, la colonia de lobos marinos, Playa del Amor, Playa del Divorcio y Roca Pelícano.
                </li>
                <li>
                  <strong>Bahía Santa María y Bahía Chileno:</strong> Fondea en santuarios marinos con certificación Blue
                  Flag, ideales para nadar y hacer snorkel entre peces tropicales.
                </li>
                <li>
                  <strong>Avistamiento de Ballenas y Atardeceres en el Pacífico:</strong> De diciembre a abril disfruta
                  ballenas jorobadas y grises en su hábitat natural y los legendarios atardeceres dorados de Los Cabos.
                </li>
              </ul>
            </>
          ) : (
            <>
              <p>
                If you are looking for the finest <strong>luxury yacht charter in Los Cabos</strong>, sailing aboard the{' '}
                <strong>{y.name}</strong> redefines exclusivity on the Sea of Cortez. Tailored for travelers who value
                privacy, comfort, and five-star hospitality, this <strong>private Cabo San Lucas yacht charter</strong>{' '}
                pairs a {y.typeEn} with the white-glove service of <strong>Cabo Private Transportation</strong>.
              </p>
              <p>
                Measuring <strong>{y.lengthEn}</strong> and accommodating <strong>{y.capacityEn}</strong>, the vessel
                features {y.cabinsEn}, shaded outdoor lounging, and sun pads so your group enjoys total control over your
                itinerary, playlist, and pace.
              </p>
              <h3 className="text-lg font-bold text-slate-900 pt-2">
                Signature Routes from Cabo San Lucas Marina
              </h3>
              <ul className="space-y-2.5 pl-4 list-disc">
                <li>
                  <strong>El Arco &amp; Land&apos;s End:</strong> Cruise past Cabo&apos;s iconic rock arch, the sea lion
                  colony, Lover&apos;s Beach, Divorce Beach, and Pelican Rock.
                </li>
                <li>
                  <strong>Santa Maria Bay &amp; Chileno Bay:</strong> Anchor in protected Blue Flag marine sanctuaries
                  with crystal-clear water for swimming and snorkeling.
                </li>
                <li>
                  <strong>Whale Watching &amp; Pacific Sunsets:</strong> From December through April, spot migrating
                  humpback and gray whales before toasting golden hour on the Pacific side.
                </li>
              </ul>
            </>
          )}
        </div>

        {/* Bloque 2 expandible con max-height suave (sin display:none para SEO y accesibilidad) */}
        <div
          className={`overflow-hidden transition-all duration-500 ease-in-out ${
            expanded ? 'max-h-[1400px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-slate-600 pt-2 border-t border-slate-100">
            {isEs ? (
              <>
                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  Todo Incluido de Primer Nivel: Gastronomía y Barra Libre
                </h3>
                <p>
                  Lo que distingue a los yates en charter de <strong>Cabo Private Transportation</strong> es nuestra
                  hospitalidad a bordo. Tu reservación incluye alimentos recién preparados con ingredientes frescos
                  locales —como ceviche estilo Baja y guacamole al momento— además de barra libre atendida por nuestra
                  tripulación bilingüe con tequila, vodka, ron, cerveza fría, vinos y mezcladores.
                </p>

                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  Juguetes Acuáticos y Amenidades para Todos los Invitados
                </h3>
                <p>
                  Tu charter privado en el <strong>{y.name}</strong> incluye {y.toysEs}, sistema de sonido Bluetooth de
                  alta fidelidad para tu playlist, toallas limpias y combustible incluido.
                </p>

                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  El Escenario Perfecto para Celebraciones y Eventos Privados en Los Cabos
                </h3>
                <p>
                  Ya sea una despedida de soltera o soltero en Cabo San Lucas, propuesta de matrimonio frente al Arco,
                  cumpleaños VIP, reunión familiar o evento corporativo, nuestro equipo de Concierge de{' '}
                  <strong>Cabo Private Transportation</strong> coordina cada detalle, incluyendo traslados privados
                  redondos en SUV de lujo o Mercedes Sprinter desde tu hotel o villa.
                </p>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  All-Inclusive Hospitality: Fresh Cuisine &amp; Open Bar
                </h3>
                <p>
                  What sets <strong>Cabo Private Transportation</strong> apart is our onboard dining and attentive
                  bilingual crew. Enjoy freshly prepared local bites — from Baja-style ceviche and guacamole to custom
                  menus — paired with a stocked open bar featuring tequila, vodka, rum, cold beer, wine, and mixers.
                </p>

                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  Water Toys &amp; Onboard Amenities
                </h3>
                <p>
                  Your private charter aboard the <strong>{y.name}</strong> includes {y.toysEn}, premium Bluetooth audio
                  for your playlist, fresh towels, and fuel.
                </p>

                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  Private Celebrations &amp; VIP Events in Los Cabos
                </h3>
                <p>
                  Ideal for bachelor and bachelorette parties, proposals at Land&apos;s End, milestone birthdays, family
                  reunions, and corporate retreats. Our <strong>Cabo Private Transportation</strong> concierge can also
                  arrange private round-trip SUV or Mercedes Sprinter transfers directly from your resort or villa.
                </p>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-900 pb-1 hover:text-blue-900 hover:border-blue-900 transition cursor-pointer"
        >
          <span>
            {expanded
              ? isEs
                ? 'Mostrar menos'
                : 'Show less'
              : isEs
                ? 'Leer guía completa'
                : 'Read full guide'}
          </span>
          <ChevronDown
            size={14}
            className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* PREGUNTAS FRECUENTES EN ACORDEÓN MINIMALISTA */}
      <div className="mt-12 pt-10 border-t border-slate-200">
        <h2 className="font-montage-serif text-2xl sm:text-3xl font-semibold text-slate-900 mb-6">
          {isEs
            ? 'Preguntas Frecuentes sobre la Renta de Yates en Los Cabos'
            : 'Frequently Asked Questions — Los Cabos Yacht Charters'}
        </h2>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {faqs.map((item, idx) => (
            <details key={idx} className="group py-4">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-bold text-sm sm:text-base text-slate-900">
                <span>{item.q}</span>
                <Plus
                  size={18}
                  className="text-slate-400 shrink-0 transition-transform duration-300 group-open:rotate-45 group-open:text-slate-900"
                />
              </summary>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed pr-6">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
