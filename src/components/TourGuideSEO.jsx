// src/components/TourGuideSEO.jsx
import React from 'react';

export default function TourGuideSEO({ slug, lang = 'en' }) {
  if (!slug) return null;
  const isEs = lang === 'es';

  return (
    <>
      {/* 🐪 1. GUÍA EXCLUSIVA: SAFARI EN CAMELLO 🐪 */}
      {slug === 'camel-safari-tour-cabo-san-lucas' && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Cabo Camel Ride Desert Safari: <span className="text-blue-600">The Ultimate Private Eco-Adventure</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>For luxury travelers seeking an extraordinary contrast to the typical beach resort lifestyle, venturing deep into the Baja outback presents a captivating opportunity. Where towering cacti and desert canyons dramatically roll into the rolling swells of the Pacific Ocean, Los Cabos offers a breathtaking desert landscape found nowhere else in the world.</p>
            <p>While standard group tours crowd dozens of tourists onto large buses, experiencing a Cabo camel ride desert safari via an exclusive, private charter ensures pristine comfort, privacy, and full schedule flexibility. At Ballard Tours, we remove the friction of commercial crowds. From round-trip transportation to a dedicated bilingual guide who orchestrates an intimate desert exploration paired with premium tequila tastings, we guarantee a sophisticated 5-star safari.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100">
              <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Unique Ecological Journey</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                A camel beach ride in Cabo San Lucas stands out as one of the most unique excursions in North America. These gentle dromedaries are perfectly adapted to the desert climate, offering a serene, elevated vantage point along the pristine sand dunes of the Pacific shoreline.
              </p>
            </div>
            <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4 uppercase tracking-wider">The Desert Safari Step-by-Step</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Mount your assigned dromedary for a peaceful caravan trail ride, traverse magnificent desert paths lined with cacti, and open directly onto an isolated Pacific beach. Conclude your safari with an expert-led tasting of ultra-premium artisanal tequilas beautifully paired with a gourmet buffet.
              </p>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 rounded-[2rem] mb-16 shadow-xl">
            <h3 className="text-xl font-bold mb-6 text-blue-400">Capitalizing on Perfect Desert Breezes</h3>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-slate-700 pb-4 gap-2">
                <span className="font-bold">Winter & Spring Peak (November to April)</span>
                <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold w-fit">Crisp & cool air (Whale tracking bonus)</span>
              </div>
              <div className="flex flex-col md:flex-row justify-between md:items-center text-amber-400 pt-2 gap-2">
                <span className="font-bold">Summer & Autumn (May to October)</span>
                <span className="italic text-sm">Morning charters utilize the refreshing Pacific wind</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-100 p-8 md:p-10 rounded-[2.5rem] shadow-sm mb-16">
            <h3 className="text-2xl font-black text-slate-900 mb-8 border-b border-slate-100 pb-4">Frequently Asked Questions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">Are there weight or age limits?</h4>
                  <p className="text-sm text-slate-500">Yes, there is a maximum weight limit of 265 lbs (120 kg) per passenger to ensure animal welfare. The minimum age to participate is 5 years old.</p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">Can we combine it with ATVs?</h4>
                  <p className="text-sm text-slate-500">Absolutely. This is the most popular combo. Many clients choose to pair this trail ride with our Off-Road ATV adventure to experience both speed and peace during a single private day deal.</p>
                </div>
              </div>
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">Do camels bite or spit during the tour?</h4>
                  <p className="text-sm text-slate-500">Not at all. Our dromedaries are raised from birth with constant human interaction, making them docile, gentle, and incredibly friendly animals who love posing for safari photos.</p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">What is included in the package?</h4>
                  <p className="text-sm text-slate-500">Our private day excursion covers round-trip transport, park entrance fees, private guided camel ride, eco-walk, premium tequila tasting, and a traditional gourmet buffet.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🏁 2. GUÍA EXCLUSIVA: AVENTURA OFF-ROAD ATV 🏁 */}
      {slug === 'atv-off-road-adventure-cabo' && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Off-Road ATV Tours Cabo: <span className="text-blue-600">The Ultimate Private Desert & Dunes Adventure</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>For adrenaline seekers and luxury travelers who want to conquer the rugged, untamed landscapes of Baja California Sur, nothing compares to the thrill of a premium off-road expedition. Where pristine white-sand dunes and deep desert canyons dramatically collide with the crashing waves of the Pacific Ocean, Los Cabos provides the ultimate natural playground for an all-terrain vehicle safari.</p>
            <p>While standard commercial tours force you into massive, dusty convoys with strict speed restrictions and slow-moving rental lines, experiencing off-road ATV tours in Cabo via an exclusive, private charter ensures unmatched freedom, premium safety, and full schedule flexibility. At Ballard Tours, we eliminate the friction of public tourist crowds.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100">
              <h3 className="text-xl font-bold text-blue-900 mb-4 uppercase tracking-wider">Outback Adrenaline</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                The coastal desert, specifically the world-famous Migriño Beach and canyon trails, features a shifting matrix of soft sand dunes, dry riverbeds, and narrow mountain passes lined with exotic rock formations and giant Cardón cacti.
              </p>
            </div>
            <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4 uppercase tracking-wider">The Off-Road Safari Step-by-Step</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                Fit yourself with premium safety gear, throttle through deep canyons, and navigate rocky mountain paths. Arrive at the spectacular Pacific sand dunes to experience drifting before cruising directly onto the isolated shores of Migriño Beach.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-100 p-8 md:p-10 rounded-[2.5rem] shadow-sm mb-16">
            <h3 className="text-2xl font-black text-slate-900 mb-8 border-b border-slate-100 pb-4">Frequently Asked Questions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">Do I need a driver's license?</h4>
                  <p className="text-sm text-slate-500">Yes, to operate an ATV as a primary driver, a valid international driver's license is required. Passengers can safely ride on the back of a double ATV.</p>
                </div>
                <div>
                  <h4 className="font-bold text-blue-900 mb-1">What is the minimum age for kids?</h4>
                  <p className="text-sm text-slate-500">To ride as a passenger on a double ATV, children must be at least 8 years old and accompanied by an adult. Custom safety helmets are provided.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🦈 3. GUÍA EXCLUSIVA SEO: TIBURÓN BALLENA (MERCADO EE.UU., CANADÁ Y MÉXICO) 🦈 */}
      {slug === 'swim-with-whale-sharks-la-paz-cabo' && (
        <div className="border-t border-slate-200 pt-16 max-w-6xl mx-auto px-4 mt-12 space-y-16">
          {/* SECCIÓN 1: INTRODUCCIÓN EDITORIAL */}
          <div className="max-w-4xl mx-auto">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-900 bg-slate-100 border border-slate-200 px-3.5 py-1.5 rounded-full mb-4">
              {isEs
                ? 'Guía Oficial de Temporada · La Paz y Los Cabos, B.C.S.'
                : 'Official Season Guide · La Paz & Los Cabos, Baja California Sur'}
            </span>
            <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight tracking-tight">
              {isEs ? (
                <>
                  Nado con Tiburón Ballena en La Paz desde Los Cabos:{' '}
                  <span className="text-blue-900">Guía Completa, Precios y Temporada Oficial</span>
                </>
              ) : (
                <>
                  Swim with Whale Sharks in La Paz & Cabo San Lucas:{' '}
                  <span className="text-blue-900">The Complete 2026 Season, Pricing & Sanctuary Guide</span>
                </>
              )}
            </h2>

            <div className="space-y-5 text-slate-600 text-lg leading-relaxed">
              {isEs ? (
                <>
                  <p>
                    Nadar junto al <strong>Tiburón Ballena (Rhincodon typus)</strong> —el pez más grande del planeta— en las aguas tranquilas y cristalinas de la <strong>Bahía de La Paz, Baja California Sur</strong>, es una de las experiencias de vida silvestre más extraordinarias de México y Norteamérica. Cada año, entre los meses de <strong>octubre y abril</strong>, decenas de tiburones ballena juveniles y adultos se congregan frente a la península de El Mogote en el Mar de Cortés para alimentarse de plancton en aguas cálidas y poco profundas.
                  </p>
                  <p>
                    En <strong>Ballard Tours</strong> ofrecemos dos modalidades flexibles diseñadas tanto para viajeros nacionales de todo México como para visitantes internacionales de Estados Unidos y Canadá: nuestra <strong>Tarifa Directa en La Paz de $120 USD por persona</strong> (mismo precio para adultos y niños, sin transporte terrestre incluido, disponible desde <strong>1 hasta 1,000 personas</strong>) y nuestro <strong>Paquete Todo Incluido con Transporte Privado Redondo desde Los Cabos</strong> (recogida puerta a puerta en tu hotel o villa en Cabo San Lucas, Corredor Turístico o San José del Cabo, disponible desde <strong>2 hasta 1,000 personas</strong>).
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Swimming alongside a wild <strong>Whale Shark (Rhincodon typus)</strong>—the largest fish on Earth—in the calm, turquoise shallows of <strong>La Paz Bay, Baja California Sur</strong>, is one of the most unforgettable wildlife encounters in North America. Every season between <strong>October and April</strong>, nutrient-rich currents in the Sea of Cortez (famously christened the <em>&ldquo;Aquarium of the World&rdquo;</em> by Jacques Cousteau) draw gentle whale sharks ranging from 15 to over 35 feet into the protected marine sanctuary just minutes from the La Paz Malecon boardwalk.
                  </p>
                  <p>
                    Designed for discerning travelers visiting from the <strong>United States, Canada, and across Mexico</strong>, <strong>Ballard Tours</strong> offers two transparent booking modalities: our <strong>Direct La Paz Marina Rate at $120 USD per person</strong> (same price for adults and children, transportation not included, available for solo travelers or groups from <strong>1 up to 1,000 guests</strong>) and our <strong>All-Inclusive Private Excursion with Round-Trip Transportation from Los Cabos</strong> (door-to-door luxury SUV or Sprinter Van pickup from your resort in Cabo San Lucas, the Tourist Corridor, or San Jose del Cabo, available for <strong>2 up to 1,000 guests</strong>).
                  </p>
                </>
              )}
            </div>
          </div>

          {/* SECCIÓN 2: TABLA COMPARATIVA DE MODALIDADES Y PRECIOS */}
          <div className="bg-slate-50 border border-slate-200 rounded-[2rem] p-6 sm:p-10">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3 tracking-tight">
              {isEs
                ? 'Modalidades y Precios: Con Transporte vs. Sin Transporte'
                : 'Booking Options & Transparent Pricing: Tour Only vs. With Cabo Transportation'}
            </h3>
            <p className="text-slate-600 text-base mb-8 max-w-3xl">
              {isEs
                ? 'Elige la opción que mejor se adapte a tu itinerario en Baja California Sur. Atendemos desde viajeros individuales y parejas hasta familias, bodas, convenciones y grupos corporativos de hasta 1,000 pasajeros.'
                : 'Choose the option that best fits your Baja California Sur itinerary. We accommodate solo adventurers, couples, families, wedding parties, and corporate incentive groups of up to 1,000 guests.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-slate-700 bg-slate-100 px-3 py-1 rounded-full mb-3">
                  {isEs ? 'Modalidad 1 · Sin Transporte Terrestre' : 'Option 1 · Tour Only (No Ground Transport)'}
                </span>
                <h4 className="text-2xl font-black text-slate-900 mb-1">
                  $120 USD <span className="text-sm font-bold text-slate-500">/ {isEs ? 'por persona (Adulto o Niño)' : 'per person (Adult or Child)'}</span>
                </h4>
                <p className="text-xs font-bold text-blue-900 mb-4">
                  {isEs
                    ? 'Capacidad: Desde 1 persona hasta 1,000 personas'
                    : 'Capacity: Book from 1 person up to 1,000 guests'}
                </p>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li>• {isEs ? 'Llegada directa al punto de embarque en el Malecón / Marina de La Paz.' : 'Meet directly at the authorized departure pier on the La Paz Marina / Malecon.'}</li>
                  <li>• {isEs ? 'Embarcación autorizada con permisos oficiales CONANP / SEMARNAT.' : 'CONANP / SEMARNAT authorized sanctuary boat & conservation wristbands included.'}</li>
                  <li>• {isEs ? 'Guía biólogo marino certificado bilingüe (Español / Inglés).' : 'Certified bilingual marine biologist guide (English & Spanish).'}</li>
                  <li>• {isEs ? 'Equipo completo de snorkel (máscara, tubo, aletas) y traje de neopreno.' : 'Full professional snorkeling gear (mask, snorkel, fins) and wetsuit included.'}</li>
                  <li>• {isEs ? 'Agua embotellada y refrescos a bordo.' : 'Bottled water and refreshments onboard.'}</li>
                </ul>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-white bg-slate-900 px-3 py-1 rounded-full mb-3">
                  {isEs ? 'Modalidad 2 · Con Transporte Privado Redondo' : 'Option 2 · All-Inclusive With Private Cabo Transfer'}
                </span>
                <h4 className="text-2xl font-black text-slate-900 mb-1">
                  $220 – $330 USD <span className="text-sm font-bold text-slate-500">/ {isEs ? 'por persona según tamaño de grupo' : 'per person based on group size'}</span>
                </h4>
                <p className="text-xs font-bold text-blue-900 mb-4">
                  {isEs
                    ? 'Capacidad: Obligatorio mínimo 2 personas · Hasta 1,000 personas'
                    : 'Capacity: Mandatory minimum 2 guests · Up to 1,000 guests'}
                </p>
                <ul className="space-y-2.5 text-sm text-slate-600">
                  <li>• {isEs ? 'Transporte privado ida y vuelta desde tu hotel o villa en Cabo San Lucas, Corredor o San José del Cabo.' : 'Private round-trip SUV or Sprinter Van pickup from your hotel or villa in Cabo San Lucas, Corridor, or San Jose del Cabo.'}</li>
                  <li>• {isEs ? 'Tarifas por grupo: 2 pax ($330/pax), 3 pax ($310/pax), 4 pax ($290/pax), 5 pax ($270/pax), 6 pax ($250/pax), 7 a 1,000 pax ($220/pax).' : 'Tiered group rates: 2 guests ($330/person), 3 guests ($310/person), 4 guests ($290/person), 5 guests ($270/person), 6 guests ($250/person), 7 to 1,000 guests ($220/person).'}</li>
                  <li>• {isEs ? 'Desayuno incluido, aguas, cervezas y hielera a bordo del vehículo privado.' : 'Breakfast included plus bottled water, beers, and cooler aboard your private vehicle.'}</li>
                  <li>• {isEs ? 'Incluye todo el equipo de snorkel, traje de neopreno, toalla y embarcación en La Paz.' : 'Includes full snorkeling gear, wetsuit, towel, and authorized boat expedition in La Paz.'}</li>
                </ul>
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: INFORMACIÓN CLAVE PARA VIAJEROS DE EE.UU., CANADÁ Y MÉXICO */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-3">
                {isEs ? 'Temporada y Clima en La Paz' : 'Peak Season & Water Conditions'}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEs
                  ? 'La temporada oficial de nado con el Tiburón Ballena en la Bahía de La Paz inicia en octubre y concluye en abril. Los meses de noviembre, diciembre, enero, febrero y marzo ofrecen la mayor concentración de ejemplares. Incluimos traje de neopreno para mantener una temperatura corporal perfecta durante toda la inmersión.'
                  : 'The regulated La Paz Whale Shark season runs from October through April. November, December, January, February, and March offer peak sightings in calm bay waters. High-grade wetsuits are included for every guest to ensure optimal warmth and buoyancy.'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-3">
                {isEs ? 'Regulación Ecológica CONANP' : 'Sustainable Wildlife Conservation'}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEs
                  ? 'Operamos bajo los protocolos oficiales de SEMARNAT y CONANP: grupos reducidos en el agua acompañados siempre por un guía certificado, distancia respetuosa de 2 metros hacia la cabeza y 3 metros hacia la aleta caudal, y uso exclusivo de protector solar biodegradable.'
                  : 'We operate strictly under official SEMARNAT and CONANP marine sanctuary regulations: electronic gps-monitored boats, small swimmer rotations accompanied by a certified biologist guide, and zero-touch distances that protect these gentle filter-feeding giants.'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-black text-slate-900 mb-3">
                {isEs ? 'Viajeros de México, EE.UU. y Canadá' : 'For US, Canadian & Mexican Guests'}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEs
                  ? 'Tanto si vuelas al Aeropuerto Internacional de Los Cabos (SJD) desde Ciudad de México, Guadalajara, Monterrey, Estados Unidos o Canadá, como si te hospedas directamente en La Paz (LAP), puedes reservar en línea con confirmación inmediata y atención bilingüe 24/7.'
                  : 'Whether you fly nonstop into Los Cabos International Airport (SJD) from the US, Canada, or major Mexican cities, or stay locally near La Paz (LAP), our bilingual concierge coordinates every detail with instant online confirmation.'}
              </p>
            </div>
          </div>

          {/* SECCIÓN 4: PREGUNTAS FRECUENTES (FAQ SEO) */}
          <div className="bg-white border border-slate-200 p-8 md:p-10 rounded-[2.5rem] shadow-sm">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 border-b border-slate-100 pb-4">
              {isEs
                ? 'Preguntas Frecuentes sobre el Nado con Tiburón Ballena en La Paz'
                : 'Frequently Asked Questions: Swimming with Whale Sharks in La Paz & Cabo'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Cuánto cuesta el tour si no necesito transporte?'
                      : 'How much is the Whale Shark tour without transportation?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'Si llegas por tu cuenta al muelle de La Paz, el precio es de $120 USD por persona tanto para adultos como para niños (a partir de 4 años). Sin transporte puedes reservar desde 1 sola persona hasta grupos de 1,000 personas.'
                      : 'If you meet us directly at the La Paz Marina pier, the price is $120 USD per person for both adults and children (ages 4+). Without transportation, you can book for 1 single guest up to 1,000 guests.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Puedo agregar transporte privado desde mi hotel en Cabo San Lucas o San José del Cabo?'
                      : 'Can I include private round-trip transportation from my hotel in Cabo San Lucas or San Jose del Cabo?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'Sí. Al marcar la casilla "Incluir Transporte Privado Redondo desde Los Cabos" en el cotizador, el sistema aplica nuestras tarifas todo incluido con traslado privado puerta a puerta, desayuno y bebidas (obligatorio mínimo 2 personas, disponible hasta 1,000 personas).'
                      : 'Yes. Simply check the "Include Private Round-Trip Transportation from Los Cabos" box in the booking widget above. A minimum of 2 guests is required for the transportation package (up to 1,000 guests) and includes door-to-door SUV/Van transfer, breakfast, and onboard drinks.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Es seguro nadar con el Tiburón Ballena para niños y familias?'
                      : 'Is swimming with Whale Sharks safe for children and families?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'Totalmente seguro. El tiburón ballena es un filtrador dócil que se alimenta exclusivamente de plancton y pequeños organismos microscópicos. Es una actividad familiar apta para niños desde los 4 años de edad que sepan nadar, acompañados siempre por nuestro guía certificado.'
                      : 'Completely safe. Despite their impressive size, whale sharks are docile filter feeders that eat only plankton. They have no interest in humans, making this an extraordinary family activity for swimmers aged 4 and older under the supervision of our certified marine guide.'}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Qué distancia hay entre Los Cabos y la Bahía de La Paz?'
                      : 'How far is La Paz Bay from Cabo San Lucas and San Jose del Cabo?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'La Bahía de La Paz se ubica a aproximadamente 2 horas (165–180 km) al norte de Los Cabos por la autopista escénica de cuatro carriles vía Todos Santos.'
                      : 'La Paz Bay is located approximately 2 hours (105 miles / 170 km) north of Cabo San Lucas and San Jose del Cabo along the modern four-lane scenic highway passing through Todos Santos.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Qué incluye el equipo de snorkel en el tour?'
                      : 'Are wetsuits and snorkeling equipment included?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'Sí, ambas modalidades ($120 USD sin transporte y paquete con transporte) incluyen traje de neopreno (wetsuit), visor, tubo de snorkel, aletas, chaleco, aguas, guía certificado y brazalete oficial de acceso al área protegida.'
                      : 'Yes, both booking options ($120 USD tour-only and the with-transportation package) include a fitted wetsuit, mask, snorkel, fins, flotation vest, bottled water, certified bilingual guide, and official CONANP marine park permits.'}
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {isEs
                      ? '¿Cómo funcionan las reservas para grupos grandes o eventos?'
                      : 'Can we book for large groups, corporate retreats, or wedding parties?'}
                  </h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? 'Contamos con logística de embarcaciones autorizadas y flota propia de SUVs y Sprinters para coordinar desde 1 pasajero hasta grupos masivos de 1,000 personas.'
                      : 'We coordinate multiple authorized sanctuary boats and our private fleet of Suburbans, Hiace vans, and Mercedes-Benz Sprinters to seamlessly handle any group size from 1 up to 1,000 guests.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🏝️ 4. GUÍA EXCLUSIVA: ISLA ESPÍRITU SANTO 🏝️ */}
      {(slug === 'espiritu-santo-island-tour-from-cabo' || slug === 'espiritu-santo-island-tour-from-la-paz') && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Isla Espiritu Santo Private Tour: <span className="text-blue-600">The Ultimate Luxury Day Trip from Cabo</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>For discerning travelers seeking an untouched marine paradise, a journey to Espiritu Santo Island is the crown jewel of Baja California Sur. Located in the Sea of Cortez, this UNESCO World Heritage bio-reserve is a majestic sanctuary of dramatic red volcanic cliffs, turquoise waters, and thriving marine life.</p>
          </div>
        </div>
      )}

      {/* 🎨 5. GUÍA EXCLUSIVA: ART WALK 🎨 */}
      {slug === 'san-jose-del-cabo-art-walk-tour' && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            San Jose del Cabo Art Walk Guide: <span className="text-blue-600">The Ultimate Private Cultural Tour</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>For luxury travelers seeking an elegant escape from the high-energy marina of Cabo San Lucas, the historic Gallery District of San Jose del Cabo offers a sophisticated cultural sanctuary. Every Thursday evening between November and May, the cobblestone streets behind the town’s iconic 18th-century mission church come alive with world-class artists, sculptors, and musicians.</p>
          </div>
        </div>
      )}

      {/* ⛵ 6. GUÍA EXCLUSIVA: BOTE TRANSPARENTE ⛵ */}
      {slug === 'clear-boat-tour-cabo-arch' && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Cabo San Lucas Arch Boat Tour: <span className="text-blue-600">The Ultimate Private Clear Boat Experience</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>No journey to the edge of the Baja Peninsula is truly complete without witnessing the majestic stone monolithic arch where the Sea of Cortez officially meets the Pacific Ocean. Known globally as Land's End, this dramatic geographical marvel is the undisputed icon of Los Cabos.</p>
            <p>While there are countless standard water taxis crowding the marina, experiencing a Cabo San Lucas Arch boat tour via an exclusive, 100% private clear boat tour is the definitive way to elevate this landmark excursion into a luxury adventure. At Ballard Tours, we remove the friction of public crowds.</p>
          </div>
          
          <div className="bg-slate-900 text-white p-8 rounded-[2rem] mb-16 shadow-xl mt-12">
            <h3 className="text-xl font-bold mb-6 text-blue-400">Best Light & Ocean Conditions</h3>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between md:items-center border-b border-slate-700 pb-4 gap-2">
                <span className="font-bold">Morning Charters (8:00 AM - 11:00 AM)</span>
                <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold w-fit">Optimal visibility & Calmer sea conditions</span>
              </div>
              <div className="flex flex-col md:flex-row justify-between md:items-center text-amber-400 pt-2 gap-2">
                <span className="font-bold">Sunset Cruises (4:30 PM - 6:30 PM)</span>
                <span className="italic text-sm">Ideal for romance & dramatic photography</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🤿 7. GUÍA EXCLUSIVA: SNORKEL VIP 🤿 */}
      {slug === 'vip-snorkeling-sea-scooter-cabo-san-lucas' && (
        <div className="border-t border-slate-200 pt-16 max-w-4xl mx-auto px-4 mt-12">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 leading-tight">
            Best Snorkeling in Los Cabos: <span className="text-blue-600">The Ultimate Private Snorkel Charter Guide</span>
          </h2>
          <div className="space-y-6 text-slate-600 text-lg leading-relaxed mb-12">
            <p>For travelers wanting to immerse themselves in the pristine marine life of Baja California Sur, exploring the calm, azure bays of the Sea of Cortez is an absolute must. Dubbed the "Aquarium of the World" by legendary oceanographer Jacques Cousteau, the coastal waters of Los Cabos boast an incredible biodiversity.</p>
          </div>
        </div>
      )}

    </>
  );
}