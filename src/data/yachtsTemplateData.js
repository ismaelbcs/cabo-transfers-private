// src/data/yachtsTemplateData.js
// Catálogo centralizado para la Plantilla Reutilizable de Yates (estilo Sailo + Northrop & Johnson).
// Para agregar un yate nuevo en el futuro, solo añade un objeto aquí y automáticamente tendrá su URL en:
// /en/yachts/<slug> y /es/yachts/<slug>

export const YACHTS_TEMPLATE_CATALOG = {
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
    includedEn: [
      'Private yacht reserved exclusively for your group',
      'Bilingual licensed Captain and professional crew',
      'Open bar (tequila, vodka, rum, beer, sodas, bottled water & ice)',
      'Fresh guacamole, chips, ceviche & seasonal fruit',
      'Snorkel gear, paddleboard & floating lily pad',
      'Bluetooth premium sound system & shaded lounge',
      'Fuel, marina dock fees & safety equipment'
    ],
    includedEs: [
      'Yate privado reservado exclusivamente para tu grupo',
      'Capitán certificado bilingüe y tripulación profesional',
      'Barra libre (tequila, vodka, ron, cerveza, refrescos, agua y hielo)',
      'Guacamole fresco, totopos, ceviche y fruta de temporada',
      'Equipo de snorkel, paddleboard y tapete flotante',
      'Sistema de sonido Bluetooth premium y área con sombra',
      'Combustible, impuestos de marina y equipo de seguridad'
    ],
    amenitiesEn: [
      'Air Conditioning',
      'Snorkeling Gear',
      'Paddleboard',
      'Floating Mat',
      'Bluetooth Audio',
      'Shaded Cockpit',
      'Sun Deck',
      'Private Bathroom',
      'Life Jackets & First Aid'
    ],
    amenitiesEs: [
      'Aire Acondicionado',
      'Equipo de Snorkel',
      'Paddleboard',
      'Tapete Flotante',
      'Audio Bluetooth',
      'Cubierta con Sombra',
      'Asoleadero',
      'Baño Privado',
      'Chalecos y Botiquín'
    ],
    cancellationEn:
      'Flexible: Full refund if cancelled 72+ hours before departure. Full reschedule or refund if the Port Captain closes the harbor due to weather.',
    cancellationEs:
      'Flexible: Reembolso completo cancelando con 72+ horas de anticipación. Reprogramación o reembolso total si Capitanía de Puerto cierra el puerto por clima.',
    faqs: [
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
    ]
  }
};
