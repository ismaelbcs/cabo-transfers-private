// src/data/yachtsTemplateData.js
// Catálogo centralizado para la Plantilla Reutilizable de Yates (estilo Sailo + Northrop & Johnson).
// Todas las URLs de yates de Cabo Private Transportation se alimentan de este archivo.
// Para agregar un yate nuevo en el futuro, solo añade un objeto aquí y automáticamente tendrá su URL en:
// /en/yachts/<slug> y /es/yachts/<slug>

const DEFAULT_INCLUDED_EN = [
  'Private yacht reserved exclusively for your group',
  'Bilingual licensed Captain, Private Chef & professional crew',
  'Premium open bar (tequila, vodka, rum, whisky, beer, sodas, bottled water & ice)',
  'Freshly prepared onboard gourmet menu (ceviche, guacamole, fajitas & seasonal fruit)',
  'Snorkel gear, paddleboards & floating lily pad',
  'Premium Bluetooth sound system, shaded lounge & fresh towels',
  'Fuel, marina dock fees & certified safety equipment'
];

const DEFAULT_INCLUDED_ES = [
  'Yate privado reservado exclusivamente para tu grupo',
  'Capitán certificado bilingüe, Chef Privado y tripulación profesional',
  'Barra libre premium (tequila, vodka, ron, whisky, cerveza, refrescos, agua y hielo)',
  'Menú gourmet recién preparado a bordo (ceviche, guacamole, fajitas y fruta fresca)',
  'Equipo de snorkel, paddleboards y tapete flotante',
  'Sistema de sonido Bluetooth premium, área con sombra y toallas limpias',
  'Combustible, impuestos de marina y equipo de seguridad certificado'
];

const DEFAULT_AMENITIES_EN = [
  'Air Conditioning',
  'Snorkeling Gear',
  'Paddleboards',
  'Floating Mat',
  'Bluetooth Audio',
  'Shaded Cockpit',
  'Sun Deck',
  'Private Bathrooms',
  'Life Jackets & First Aid'
];

const DEFAULT_AMENITIES_ES = [
  'Aire Acondicionado',
  'Equipo de Snorkel',
  'Paddleboards',
  'Tapete Flotante',
  'Audio Bluetooth',
  'Cubierta con Sombra',
  'Asoleadero',
  'Baños Privados',
  'Chalecos y Botiquín'
];

const DEFAULT_CANCELLATION_EN =
  'Flexible: Full refund if cancelled 72+ hours before departure. Full reschedule or refund if the Port Captain closes the harbor due to weather.';

const DEFAULT_CANCELLATION_ES =
  'Flexible: Reembolso completo cancelando con 72+ horas de anticipación. Reprogramación o reembolso total si Capitanía de Puerto cierra el puerto por clima.';

const DEFAULT_FAQS = [
  {
    qEn: 'Can we add round-trip transportation from our hotel?',
    qEs: '¿Podemos agregar transporte redondo desde nuestro hotel?',
    aEn: 'Yes! You can check the Private Round-Trip Hotel Transfer add-on right inside the booking box.',
    aEs: '¡Sí! Puedes activar la casilla de Transporte Privado Redondo directamente en el cuadro de reserva.'
  },
  {
    qEn: 'What should we bring aboard?',
    qEs: '¿Qué debemos llevar a bordo?',
    aEn: 'Swimwear, biodegradable sunscreen, sunglasses, hat, and a light jacket for sunset cruises. Towels and snorkel gear are provided.',
    aEs: 'Traje de baño, bloqueador biodegradable, lentes de sol, gorra y chamarra ligera para atardecer. Nosotros proveemos toallas y equipo de snorkel.'
  }
];

export const YACHTS_TEMPLATE_CATALOG = {
  capella: {
    slug: 'capella',
    name: '100ft "Capella" Superyacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 64,
    specs: {
      length: '100 ft',
      maxGuests: 25,
      includedGuests: 12,
      extraGuestPrice: 150,
      cabins: 4,
      bathrooms: 4,
      crew: 'Captain + Chef + 3 Crew',
      builder: 'Custom Luxury Superyacht',
      year: 2021,
      engines: 'Twin Caterpillar'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Arch & Sunset Cruise', labelEs: '3 Horas · Paseo al Arco y Atardecer', price: 8000 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Gourmet Charter', labelEs: '4 Horas · Snorkel y Menú Gourmet', price: 11000 },
      { id: '6h', labelEn: '6 Hours · Extended VIP Charter', labelEs: '6 Horas · Chárter VIP Extendido', price: 13500 },
      { id: '8h', labelEn: '8 Hours · Full Day Superyacht', labelEs: '8 Horas · Día Completo Superyate', price: 16000 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:00 PM'],
    photos: [
      '/yachts/capella-aerial-overview.jpg',
      '/yachts/capella-stern-cruising-arch.jpg',
      '/yachts/capella-aft-deck-dining.jpg',
      '/yachts/capella-flybridge-sky-lounge.jpg',
      '/yachts/capella-bow-lounge-terrace.jpg',
      '/yachts/capella-master-marble-bath.jpg',
      '/yachts/capella-exterior-cruising.jpg',
      '/yachts/capella-wheelhouse-helm.jpg'
    ],
    descriptionEn:
      'Step aboard the 100ft Capella Superyacht for an unmatched private charter in Los Cabos. Featuring four luxury staterooms, a panoramic flybridge sky lounge, aft-deck al fresco dining, and a dedicated chef and crew, Capella delivers five-star hospitality past El Arco, Land’s End, and Chileno Bay.',
    descriptionEs:
      'Sube a bordo del Superyate Capella de 100 pies para un chárter privado inigualable en Los Cabos. Con cuatro camarotes de lujo, flybridge panorámico, comedor al aire libre en popa y chef privado con tripulación dedicada, Capella ofrece hospitalidad cinco estrellas por El Arco y Bahía Chileno.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: [...DEFAULT_AMENITIES_EN, 'Flybridge Sky Lounge', 'Seabob'],
    amenitiesEs: [...DEFAULT_AMENITIES_ES, 'Flybridge Sky Lounge', 'Seabob'],
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  contessa: {
    slug: 'contessa',
    name: '72ft "Contessa" Azimut Luxury Yacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 51,
    specs: {
      length: '72 ft',
      maxGuests: 18,
      includedGuests: 12,
      extraGuestPrice: 120,
      cabins: 3,
      bathrooms: 3,
      crew: 'Captain + Chef + 2 Crew',
      builder: 'Azimut Yachts',
      year: 2020,
      engines: 'Twin MAN V12'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Arch & Sunset Cruise', labelEs: '3 Horas · Paseo al Arco y Atardecer', price: 3700 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Open Bar', labelEs: '4 Horas · Snorkel y Barra Libre', price: 5000 },
      { id: '6h', labelEn: '6 Hours · Extended Coastal Charter', labelEs: '6 Horas · Chárter Costero Extendido', price: 6000 },
      { id: '8h', labelEn: '8 Hours · Full Day VIP Charter', labelEs: '8 Horas · Día Completo VIP', price: 7000 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:30 PM'],
    photos: [
      '/yachts/contessa/contessa-1.jpg',
      '/yachts/contessa/contessa-2.jpg',
      '/yachts/contessa/contessa-3.jpg',
      '/yachts/contessa/contessa-4.jpg',
      '/yachts/contessa/contessa-5.jpg',
      '/yachts/contessa/contessa-6.jpg',
      '/yachts/contessa/contessa-7.jpg',
      '/yachts/contessa/contessa-8.jpg'
    ],
    descriptionEn:
      'Experience Italian elegance on the Sea of Cortez aboard the 72ft Azimut Contessa. Designed for effortless entertaining with expansive bow sun pads, a shaded aft dining terrace, and three refined staterooms, Contessa is ideal for luxury day charters and sunset cruises in Cabo San Lucas.',
    descriptionEs:
      'Vive la elegancia italiana en el Mar de Cortés a bordo del Azimut Contessa de 72 pies. Diseñado con amplios asoleaderos en proa, comedor sombreado en popa y tres camarotes de lujo, Contessa es ideal para paseos privados y atardeceres inolvidables en Cabo San Lucas.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  sovereign: {
    slug: 'sovereign',
    name: '112ft "Sovereign" Westport Superyacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 5.0,
    reviewCount: 38,
    specs: {
      length: '112 ft',
      maxGuests: 30,
      includedGuests: 15,
      extraGuestPrice: 175,
      cabins: 4,
      bathrooms: 5,
      crew: 'Captain + Chef + 4 Crew',
      builder: 'Westport Yachts',
      year: 2022,
      engines: 'Twin MTU 2000 HP'
    },
    packages: [
      { id: '4h', labelEn: '4 Hours · Half-Day Superyacht', labelEs: '4 Horas · Medio Día Superyate', price: 15000 },
      { id: '6h', labelEn: '6 Hours · Extended VIP Charter', labelEs: '6 Horas · Chárter VIP Extendido', price: 20000 },
      { id: '8h', labelEn: '8 Hours · Full Day Ultra-Luxury', labelEs: '8 Horas · Día Completo Ultra-Lujo', price: 25000 }
    ],
    departureTimes: ['09:00 AM', '11:00 AM', '02:00 PM'],
    photos: [
      '/yachts/sovereign/sovereign-6.jpg',
      '/yachts/sovereign/sovereign-2.jpg',
      '/yachts/sovereign/sovereign-3.jpg',
      '/yachts/sovereign/sovereign-9.jpg',
      '/yachts/sovereign/sovereign-4.jpg',
      '/yachts/sovereign/sovereign-8.jpg',
      '/yachts/sovereign/sovereign-1.jpg',
      '/yachts/sovereign/sovereign-7.jpg'
    ],
    descriptionEn:
      'Command the Sea of Cortez aboard the flagship 112ft Westport Sovereign. With four opulent staterooms, an onboard jacuzzi, expansive sky deck, private gourmet chef, and full water toy arsenal, Sovereign is the pinnacle of ultra-luxury yachting in Los Cabos.',
    descriptionEs:
      'Navega el Mar de Cortés a bordo del majestuoso Westport Sovereign de 112 pies. Con cuatro suites de lujo, jacuzzi a bordo, cubierta panorámica, chef gourmet privado y colección completa de juguetes acuáticos, Sovereign representa la cúspide del lujo náutico en Los Cabos.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: [...DEFAULT_AMENITIES_EN, 'Onboard Jacuzzi', 'Seabob & Tender'],
    amenitiesEs: [...DEFAULT_AMENITIES_ES, 'Jacuzzi a Bordo', 'Seabob y Lancha Auxiliar'],
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  aquaholic: {
    slug: 'aquaholic',
    name: '85ft "Aquaholic" Luxury Motor Yacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 47,
    specs: {
      length: '85 ft',
      maxGuests: 25,
      includedGuests: 12,
      extraGuestPrice: 135,
      cabins: 4,
      bathrooms: 4,
      crew: 'Captain + Chef + 3 Crew',
      builder: 'Custom Black-Hull Motor Yacht',
      year: 2021,
      engines: 'Twin CAT C32'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Arch & Sunset Cruise', labelEs: '3 Horas · Paseo al Arco y Atardecer', price: 5900 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Open Bar', labelEs: '4 Horas · Snorkel y Barra Libre', price: 7650 },
      { id: '6h', labelEn: '6 Hours · Extended VIP Charter', labelEs: '6 Horas · Chárter VIP Extendido', price: 11150 },
      { id: '8h', labelEn: '8 Hours · Full Day Luxury Charter', labelEs: '8 Horas · Día Completo de Lujo', price: 14650 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:00 PM'],
    photos: [
      '/yachts/YATE NEGRO/34140b_04909f5798904f07857204c396f4bded~mv2.avif',
      '/yachts/YATE NEGRO/34140b_13e1c2a6dcc949c7b458c3a874806aa1~mv2.avif',
      '/yachts/YATE NEGRO/34140b_1e3a93a14ae34c4191e53067deec69e6~mv2.avif',
      '/yachts/YATE NEGRO/34140b_2d2111cb0d19435d8ae3eae0b7277ebf~mv2.avif',
      '/yachts/YATE NEGRO/34140b_3c91562a314d4302949d4ff5ed108e60~mv2.avif',
      '/yachts/YATE NEGRO/34140b_3cf29bc0e2c2401686e67116038a11b2~mv2.avif',
      '/yachts/YATE NEGRO/34140b_410e90b4e68b45069523d771ffbf241f~mv2.avif'
    ],
    descriptionEn:
      'Turn heads across Cabo San Lucas aboard the sleek black-hulled 85ft Aquaholic. Built for unforgettable group celebrations and luxury coastal cruising, Aquaholic pairs bold modern styling with four staterooms, a private chef, top-shelf open bar, and spacious sun decks.',
    descriptionEs:
      'Atrae todas las miradas en Cabo San Lucas a bordo del imponente Aquaholic de 85 pies con casco negro. Diseñado para celebraciones VIP y cruceros de lujo, combina estilo moderno con cuatro camarotes, chef privado, barra libre premium y amplios asoleaderos.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  'papillon-9': {
    slug: 'papillon-9',
    name: '80ft Ferretti "Papillon 9" Italian Yacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 59,
    specs: {
      length: '80 ft',
      maxGuests: 20,
      includedGuests: 12,
      extraGuestPrice: 125,
      cabins: 4,
      bathrooms: 4,
      crew: 'Captain + Chef + 2 Crew',
      builder: 'Ferretti Yachts Italy',
      year: 2020,
      engines: 'Twin MTU'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Arch & Sunset Cruise', labelEs: '3 Horas · Paseo al Arco y Atardecer', price: 5500 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Gourmet Charter', labelEs: '4 Horas · Snorkel y Menú Gourmet', price: 6400 },
      { id: '6h', labelEn: '6 Hours · Extended Bay Charter', labelEs: '6 Horas · Chárter Extendido', price: 7100 },
      { id: '8h', labelEn: '8 Hours · Full Day Italian Luxury', labelEs: '8 Horas · Día Completo Lujo Italiano', price: 10300 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:30 PM'],
    photos: [
      '/yachts/papillon-9/papillon-1.avif',
      '/yachts/papillon-9/papillon-3.avif',
      '/yachts/papillon-9/papillon-4.avif',
      '/yachts/papillon-9/papillon-5.avif',
      '/yachts/papillon-9/papillon-15.avif',
      '/yachts/papillon-9/papillon-11.avif',
      '/yachts/papillon-9/papillon-18.avif',
      '/yachts/papillon-9/papillon-2.avif'
    ],
    descriptionEn:
      'Discover timeless Italian yachting aboard the 80ft Ferretti Papillon 9. Featuring four staterooms, teak aft dining, a panoramic flybridge, private onboard chef, and premium open bar, Papillon 9 is one of Cabo San Lucas’s most sought-after luxury charters.',
    descriptionEs:
      'Descubre el auténtico diseño náutico italiano a bordo del 80ft Ferretti Papillon 9. Con cuatro camarotes de lujo, comedor de teca en popa, flybridge panorámico, chef privado y barra libre premium, Papillon 9 es uno de los yates más solicitados de Cabo San Lucas.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  'la-dolce-vita': {
    slug: 'la-dolce-vita',
    name: '57ft "La Dolce Vita" Luxury Motor Yacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 44,
    specs: {
      length: '57 ft',
      maxGuests: 15,
      includedGuests: 10,
      extraGuestPrice: 95,
      cabins: 2,
      bathrooms: 2,
      crew: 'Captain + 2 Crew',
      builder: 'Custom Luxury Cruiser',
      year: 2020,
      engines: 'Twin Diesel'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Arch & Sunset Cruise', labelEs: '3 Horas · Paseo al Arco y Atardecer', price: 1999 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Open Bar', labelEs: '4 Horas · Snorkel y Barra Libre', price: 4260 },
      { id: '8h', labelEn: '8 Hours · Full Day VIP Charter', labelEs: '8 Horas · Día Completo VIP', price: 7500 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:30 PM'],
    photos: [
      '/yachts/LA DOLCE VITA/Luend-3_t1FqE6w_cropped.avif',
      '/yachts/LA DOLCE VITA/Luend-6_tJNgFCz_cropped.avif',
      '/yachts/LA DOLCE VITA/Luend-7.avif',
      '/yachts/LA DOLCE VITA/Luend-3.avif',
      '/yachts/LA DOLCE VITA/Luen-1.avif',
      '/yachts/LA DOLCE VITA/Luen-17.avif',
      '/yachts/LA DOLCE VITA/Luen-20.avif',
      '/yachts/LA DOLCE VITA/Luen-54.avif'
    ],
    descriptionEn:
      'Cruise Cabo San Lucas aboard the 57ft La Dolce Vita, a sleek private motor yacht designed for intimate groups of up to 15 guests. Enjoy shaded lounging, sun decks, freshly prepared Baja cuisine, open bar, and calm snorkeling in Chileno and Santa Maria Bays.',
    descriptionEs:
      'Navega por Cabo San Lucas a bordo del 57ft La Dolce Vita, un elegante yate privado ideal para grupos de hasta 15 invitados. Disfruta de áreas sombreadas, asoleadero, comida recién preparada estilo Baja, barra libre y snorkel en Bahía Chileno y Santa María.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  neoprene: {
    slug: 'neoprene',
    name: '108ft "Neoprene" Superyacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 5.0,
    reviewCount: 53,
    specs: {
      length: '108 ft',
      maxGuests: 30,
      includedGuests: 10,
      extraGuestPrice: 150,
      cabins: 5,
      bathrooms: 5,
      crew: 'Captain + Chef Christian + Bartender + Crew',
      builder: 'Custom 108ft Superyacht',
      year: 2022,
      engines: 'Twin MTU'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Luxury Arch & Bay Charter', labelEs: '3 Horas · Chárter de Lujo al Arco', price: 6700 },
      { id: '4h', labelEn: '4 Hours · Gourmet Chef & Beach Club', labelEs: '4 Horas · Chef Gourmet y Beach Club', price: 8700 },
      { id: '6h', labelEn: '6 Hours · Extended Superyacht Day', labelEs: '6 Horas · Día Extendido Superyate', price: 12700 },
      { id: '8h', labelEn: '8 Hours · Full Day All-Inclusive', labelEs: '8 Horas · Día Completo Todo Incluido', price: 16700 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:00 PM'],
    photos: [
      '/yachts/neopreno/neoprene-gallery-02.jpg',
      '/yachts/neopreno/neoprene-gallery-03.jpg',
      '/yachts/neopreno/neoprene-gallery-05.jpg',
      '/yachts/neopreno/neoprene-gallery-01.jpg',
      '/yachts/neopreno/neoprene-gallery-04.jpg',
      '/yachts/neopreno/DSC03705.jpg',
      '/yachts/neopreno/neoprene-gallery-06.jpg',
      '/yachts/neopreno/neoprene-gallery-07.jpg'
    ],
    descriptionEn:
      'The most distinctive vessel on the water in Cabo. Featuring 4 staterooms plus a spacious master suite, an onboard beach club and swim platform, foredeck sun pads with optional canopy, Seabob, kayaks, paddleboards, personal bartender, and private Chef Christian preparing your menu fresh on board.',
    descriptionEs:
      'La embarcación más distintiva en las aguas de Cabo. Cuenta con 4 camarotes más una amplia master suite, beach club a bordo y plataforma de nado, asoleaderos en proa con sombra opcional, Seabob, kayaks, paddleboards, bartender personal y Chef privado Christian cocinando al momento.',
    includedEn: [
      'Private Chef Christian — custom menu cooked fresh on board',
      'Personal bartender & top-shelf open bar',
      '4 staterooms + spacious master suite',
      'Onboard beach club, swim platform & foredeck sun pads with canopy',
      'Seabob, kayaks, paddleboards, lily pad & snorkel gear',
      'Marina & dock fees at Cabo San Lucas Marina included'
    ],
    includedEs: [
      'Chef Privado Christian — menú personalizado cocinado al momento a bordo',
      'Bartender personal y barra libre top-shelf',
      '4 camarotes + amplia master suite',
      'Beach club a bordo, plataforma de nado y asoleaderos en proa con sombra',
      'Seabob, kayaks, paddleboards, tapete flotante y equipo de snorkel',
      'Tarifas de marina y muelle en Marina Cabo San Lucas incluidas'
    ],
    amenitiesEn: [...DEFAULT_AMENITIES_EN, 'Onboard Beach Club', 'Seabob & Kayaks'],
    amenitiesEs: [...DEFAULT_AMENITIES_ES, 'Beach Club a Bordo', 'Seabob y Kayaks'],
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  'baja-therapy': {
    slug: 'baja-therapy',
    name: '30ft "Baja Therapy" Double-Deck Pontoon',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 41,
    specs: {
      length: '30 ft',
      maxGuests: 20,
      includedGuests: 10,
      extraGuestPrice: 80,
      cabins: 0,
      bathrooms: 1,
      crew: 'Captain + Bilingual Crew',
      builder: 'Custom Double-Deck Pontoon',
      year: 2022,
      engines: 'Twin Outboard'
    },
    packages: [
      { id: '3h', labelEn: '3 Hours · Sunset & Arch Party Cruise', labelEs: '3 Horas · Fiesta al Arco y Atardecer', price: 1560 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Open Bar Party', labelEs: '4 Horas · Snorkel y Barra Libre', price: 1950 },
      { id: '5h', labelEn: '5 Hours · Extended Celebration', labelEs: '5 Horas · Celebración Extendida', price: 2430 }
    ],
    departureTimes: ['09:00 AM', '12:30 PM', '04:00 PM'],
    photos: [
      '/yachts/Baja Therapy/cover.Bzegnl3K_1cRkvD.webp',
      '/yachts/Baja Therapy/4.CCpvPTJP_ZcyhUS.webp',
      '/yachts/Baja Therapy/1.5MxG9lIe_wdbkQ.webp',
      '/yachts/Baja Therapy/2.CHNNoIqn_Z1VPJSD.webp',
      '/yachts/Baja Therapy/3.D2bq6Z5Q_Z139WxH.webp'
    ],
    descriptionEn:
      'Step aboard Baja Therapy, a luxury double-deck pontoon designed for unforgettable private charters in Los Cabos. Perfect for birthdays, bachelor and bachelorette parties, or group celebrations for up to 20 guests, featuring an upper deck lounge, open bar, premium sound system, and water toys.',
    descriptionEs:
      'Sube a bordo de Baja Therapy, un pontón de lujo de doble cubierta diseñado para fiestas privadas inolvidables en Los Cabos. Ideal para cumpleaños, despedidas de soltera/o y celebraciones de hasta 20 invitados, con lounge superior, barra libre, sonido premium y juguetes acuáticos.',
    includedEn: [
      'Private 30ft double-deck pontoon for up to 20 guests (10 included)',
      'Upper deck lounge & shaded lower seating',
      'Open bar & bilingual professional crew',
      'Premium Bluetooth sound system',
      'Snorkel gear, paddleboard & floating mat',
      'Arch tours, snorkeling & Los Cabos sunset cruises'
    ],
    includedEs: [
      'Pontón privado de 30 pies y doble cubierta hasta 20 invitados (10 incluidos)',
      'Lounge en cubierta superior y asientos con sombra abajo',
      'Barra libre y tripulación bilingüe profesional',
      'Sistema de sonido Bluetooth premium',
      'Equipo de snorkel, paddleboard y tapete flotante',
      'Recorrido al Arco, snorkel y atardeceres en Los Cabos'
    ],
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  },

  'boceto-ejemplo': {
    slug: 'boceto-ejemplo',
    name: '57ft "La Dolce Vita" Luxury Motor Yacht',
    locationEn: 'Cabo San Lucas Marina, BCS',
    locationEs: 'Marina Cabo San Lucas, B.C.S.',
    rating: 4.9,
    reviewCount: 42,
    specs: {
      length: '57 ft',
      maxGuests: 15,
      includedGuests: 12,
      extraGuestPrice: 95,
      cabins: 1,
      bathrooms: 1,
      crew: 'Captain + 2 Crew',
      builder: 'Custom Luxury Cruiser',
      year: 2020,
      engines: '2 x 200 HP'
    },
    packages: [
      { id: '2h', labelEn: '2 Hours · Sunset / Arch Cruise', labelEs: '2 Horas · Paseo al Arco / Atardecer', price: 950 },
      { id: '4h', labelEn: '4 Hours · Snorkel & Open Bar', labelEs: '4 Horas · Snorkel y Barra Libre', price: 1650 },
      { id: '8h', labelEn: '8 Hours · Full Day VIP Charter', labelEs: '8 Horas · Día Completo VIP', price: 2950 }
    ],
    departureTimes: ['09:00 AM', '12:00 PM', '03:30 PM'],
    photos: [
      '/yachts/LA DOLCE VITA/Luen-781.avif',
      '/yachts/LA DOLCE VITA/Luen-54.avif',
      '/yachts/LA DOLCE VITA/Luen-20.avif'
    ],
    descriptionEn:
      'Cruise Cabo San Lucas aboard a private 57ft luxury motor yacht reserved exclusively for your group. Departing from Cabo San Lucas Marina, glide past El Arco, Land’s End, Lover’s Beach, and the Sea Lion Colony before anchoring in a calm turquoise bay for swimming, snorkeling, and relaxing in complete comfort.',
    descriptionEs:
      'Navega por Cabo San Lucas a bordo de un yate privado de lujo de 57 pies reservado exclusivamente para tu grupo. Saliendo desde la Marina de Cabo San Lucas, recorre El Arco, Finisterra, Playa del Amor y la colonia de lobos marinos antes de fondear en una bahía tranquila para nadar y disfrutar.',
    includedEn: DEFAULT_INCLUDED_EN,
    includedEs: DEFAULT_INCLUDED_ES,
    amenitiesEn: DEFAULT_AMENITIES_EN,
    amenitiesEs: DEFAULT_AMENITIES_ES,
    cancellationEn: DEFAULT_CANCELLATION_EN,
    cancellationEs: DEFAULT_CANCELLATION_ES,
    faqs: DEFAULT_FAQS
  }
};
