// src/app/[lang]/tours/[slug]/page.js
'use client';

import React, { use, useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle,
  ChevronRight,
  Clock,
  Users,
  Calendar,
  MapPin,
  ShieldCheck,
  AlertCircle,
  Check,
  Image as ImageIcon,
  Car
} from 'lucide-react';

import { useBooking } from '../../../../context/BookingContext';
import { useCart } from '../../../../context/CartContext';
import { toursData, toursLandingPages } from '../../../../data/seoData';
import TourGuideSEO from '../../../../components/TourGuideSEO';

export default function TourLandingPage({ params }) {
  const resolvedParams = use(params);
  const lang = resolvedParams.lang || 'en';
  const slug = resolvedParams.slug;
  const isEs = lang === 'es';

  const router = useRouter();
  const { reserva, setReserva, setServicioSeleccionado, setImagenTourDestacada, setPaso } = useBooking();
  const { agregarAlCombo } = useCart();

  const tourSEO = toursLandingPages.find((t) => t.slug === slug);
  const tourDB = toursData.find((t) => t.slug === slug);

  const isWhaleShark = slug === 'swim-with-whale-sharks-la-paz-cabo' || tourDB?.id === 'tiburon_ballena';

  // Estados locales del cotizador directo en la página del tour
  const [incluirTransporte, setIncluirTransporte] = useState(Boolean(reserva?.incluirTransporte));
  const [pasajeros, setPasajeros] = useState(
    isWhaleShark ? (reserva?.incluirTransporte ? Math.max(2, Number(reserva?.pasajeros) || 2) : Math.max(1, Number(reserva?.pasajeros) || 1)) : (tourDB?.minPax || 2)
  );
  const [fechaTour, setFechaTour] = useState(reserva?.fechaLlegada || '');
  const [participantes, setParticipantes] = useState(() => {
    const initialPax = isWhaleShark
      ? (reserva?.incluirTransporte ? Math.max(2, Number(reserva?.pasajeros) || 2) : Math.max(1, Number(reserva?.pasajeros) || 1))
      : (tourDB?.minPax || 2);
    const saved = Array.isArray(reserva?.participantes) ? [...reserva.participantes] : [];
    while (saved.length < initialPax) {
      saved.push({ nombre: '', edad: '' });
    }
    return saved.slice(0, initialPax);
  });
  const [hotelRecogida, setHotelRecogida] = useState(reserva?.comentarios || '');
  const [fotoActiva, setFotoActiva] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const edadMinimaRequerida = tourDB?.edadMinima ?? (isWhaleShark ? 4 : 0);

  // Sincronizar dinámicamente los recuadros de participantes cada vez que cambia el número de personas
  useEffect(() => {
    const numPax = Math.min(1000, Math.max(1, Number(pasajeros) || 1));
    setParticipantes((prev) => {
      const copia = [...prev];
      if (numPax > copia.length) {
        for (let i = copia.length; i < numPax; i++) {
          copia.push({ nombre: '', edad: '' });
        }
      } else if (numPax < copia.length) {
        copia.splice(numPax);
      }
      return copia;
    });
  }, [pasajeros]);

  const handleParticipanteLocalChange = (index, campo, valor) => {
    setErrorMsg('');
    setParticipantes((prev) => {
      const nuevos = [...prev];
      nuevos[index] = { ...nuevos[index], [campo]: valor };
      return nuevos;
    });
  };

  useEffect(() => {
    if (isWhaleShark && reserva?.incluirTransporte !== undefined) {
      setIncluirTransporte(Boolean(reserva.incluirTransporte));
      if (reserva.incluirTransporte && pasajeros < 2) {
        setPasajeros(2);
      }
    }
  }, [reserva?.incluirTransporte, isWhaleShark]);

  const minPaxActual = isWhaleShark ? (incluirTransporte ? 2 : 1) : (tourDB?.minPax || 2);
  const maxPaxActual = isWhaleShark ? 1000 : 20;

  const handleToggleTransporte = (checked) => {
    setIncluirTransporte(checked);
    setErrorMsg('');
    if (checked && (Number(pasajeros) || 1) < 2) {
      setPasajeros(2);
    }
    setReserva((prev) => ({
      ...prev,
      incluirTransporte: checked,
      pasajeros: checked ? Math.max(2, Number(pasajeros) || 2) : Math.max(1, Number(pasajeros) || 1)
    }));
  };

  const handlePaxChange = (val) => {
    setErrorMsg('');
    if (val === '') {
      setPasajeros('');
      return;
    }
    const num = Math.min(maxPaxActual, Math.max(1, parseInt(val, 10) || 1));
    setPasajeros(num);
  };

  // Cálculo de tarifa unitaria y total basado en las edades reales de cada participante
  const calculoTarifa = useMemo(() => {
    const numPax = Math.max(0, Number(pasajeros) || 0);
    if (!tourDB || numPax === 0) {
      return { total: 0, precioPorAdulto: 120, precioPorNino: 120 };
    }

    if (isWhaleShark) {
      if (!incluirTransporte) {
        // SIN TRANSPORTE: Adulto y Niño $120 USD por persona (1 a 1,000 personas)
        return {
          total: numPax * 120,
          precioPorAdulto: 120,
          precioPorNino: 120
        };
      } else {
        // CON TRANSPORTE INCLUIDO: Precios actuales con transporte (2 a 1,000 personas)
        let tarifaAdulto = 330;
        if (numPax === 3) tarifaAdulto = 310;
        else if (numPax === 4) tarifaAdulto = 290;
        else if (numPax === 5) tarifaAdulto = 270;
        else if (numPax === 6) tarifaAdulto = 250;
        else if (numPax >= 7) tarifaAdulto = 220;

        const tarifaNino = Math.min(300, tarifaAdulto);
        let total = 0;
        for (let i = 0; i < numPax; i++) {
          const p = participantes[i];
          const edad = p && p.edad !== '' ? parseInt(p.edad, 10) : NaN;
          if (!isNaN(edad) && edad >= 4 && edad <= 8) {
            total += tarifaNino;
          } else {
            total += tarifaAdulto;
          }
        }

        return {
          total,
          precioPorAdulto: tarifaAdulto,
          precioPorNino: tarifaNino
        };
      }
    }

    if (tourDB.precioNino && tourDB.precioAdulto) {
      let total = 0;
      for (let i = 0; i < numPax; i++) {
        const p = participantes[i];
        const edad = p && p.edad !== '' ? parseInt(p.edad, 10) : NaN;
        if (!isNaN(edad) && edad <= (tourDB.edadNinoMax || 11)) {
          total += Number(tourDB.precioNino);
        } else {
          total += Number(tourDB.precioAdulto);
        }
      }
      return {
        total,
        precioPorAdulto: Number(tourDB.precioAdulto),
        precioPorNino: Number(tourDB.precioNino)
      };
    }

    const baseRate = Number(tourDB.precioPx || tourSEO?.precio || 120);
    return {
      total: numPax * baseRate,
      precioPorAdulto: baseRate,
      precioPorNino: Number(tourDB.precioNino || baseRate)
    };
  }, [pasajeros, participantes, incluirTransporte, isWhaleShark, tourDB, tourSEO]);

  if (!tourSEO || !tourDB) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">
          {isEs ? 'Tour no encontrado' : 'Tour not found'}
        </h1>
        <Link href={`/${lang}/tours`} className="text-blue-600 font-bold hover:underline">
          {isEs ? 'Ver catálogo de tours' : 'Browse all tours'}
        </Link>
      </div>
    );
  }

  const galeriaFotos = tourDB.galeria && tourDB.galeria.length > 0
    ? tourDB.galeria
    : [tourSEO.imageUrl || `/${tourDB.imagenUrl}`];

  const hayErroresDeEdad = participantes.some(
    (part) => part.edad !== '' && parseInt(part.edad, 10) < edadMinimaRequerida
  );
  const faltanDatosParticipantes = participantes.some(
    (part) => !part.nombre || part.nombre.trim() === '' || part.edad === ''
  );
  const numPaxVal = Number(pasajeros) || 0;
  const botonBloqueado =
    !fechaTour ||
    hayErroresDeEdad ||
    faltanDatosParticipantes ||
    numPaxVal < minPaxActual ||
    numPaxVal > maxPaxActual;

  const handleDirectBook = () => {
    const numPax = Number(pasajeros) || 0;
    if (numPax < minPaxActual) {
      setErrorMsg(
        isEs
          ? `Para esta modalidad el mínimo es de ${minPaxActual} personas.`
          : `A minimum of ${minPaxActual} guests is required for this option.`
      );
      return;
    }
    if (!fechaTour) {
      setErrorMsg(
        isEs ? 'Por favor selecciona la fecha de tu actividad.' : 'Please select your preferred tour date.'
      );
      return;
    }
    if (hayErroresDeEdad) {
      setErrorMsg(
        isEs
          ? `La edad mínima permitida para esta actividad es de ${edadMinimaRequerida} años.`
          : `The minimum age allowed for this activity is ${edadMinimaRequerida} years old.`
      );
      return;
    }
    if (faltanDatosParticipantes) {
      setErrorMsg(
        isEs
          ? 'Por favor ingresa el nombre completo y la edad de cada participante.'
          : 'Please enter the full name and age of every participant.'
      );
      return;
    }

    const modalidadTexto = isWhaleShark
      ? incluirTransporte
        ? isEs
          ? 'Con Transporte Privado Redondo Incluido'
          : 'With Private Round-Trip Transportation Included'
        : isEs
          ? 'Sin Transporte ($120 USD/persona · Llegada directa en La Paz)'
          : 'Without Transportation ($120 USD/person · Direct arrival in La Paz)'
      : '';

    const nuevaConfig = {
      ...reserva,
      tourId: tourDB.id,
      pasajeros: numPax,
      fechaLlegada: fechaTour,
      incluirTransporte: isWhaleShark ? incluirTransporte : true,
      comentarios: hotelRecogida || (isWhaleShark && !incluirTransporte ? 'Llegada directa en La Paz (Sin transporte)' : ''),
      participantes: participantes.slice(0, numPax)
    };

    setReserva(nuevaConfig);
    setServicioSeleccionado('tours');
    setImagenTourDestacada(tourDB.imagenUrl || tourDB.imageUrl);

    agregarAlCombo({
      id: `tour-${Date.now()}`,
      servicio: 'tours',
      tipoEspecial: 'tour',
      titulo: tourDB.nombre[lang] || tourSEO.nombre,
      subtitulo: `Pax: ${numPax} | ${isEs ? 'Fecha' : 'Date'}: ${fechaTour}${modalidadTexto ? ` | ${modalidadTexto}` : ''}`,
      precio: calculoTarifa.total,
      config: nuevaConfig
    });

    router.push(`/${lang}/cart`);
  };

  // Structured Data JSON-LD para posicionamiento SEO en EE.UU., Canadá y México
  const jsonLd = isWhaleShark
    ? {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': ['TouristTrip', 'Product'],
            name: isEs
              ? 'Nado con Tiburón Ballena en La Paz y Los Cabos (Temporada Oficial)'
              : 'Swim with Whale Sharks in La Paz & Cabo San Lucas (Official Season)',
            description: isEs
              ? 'Excursión oficial de snorkel y nado con el Tiburón Ballena en la Bahía de La Paz, Baja California Sur. Disponible desde $120 USD por persona (adultos y niños, 1 a 1,000 pasajeros sin transporte) o con transporte privado redondo desde Los Cabos.'
              : 'Official Whale Shark swimming and snorkeling expedition in La Paz Bay, Baja California Sur. Available from $120 USD per person (adult & child, 1 to 1,000 guests without transportation) or with private round-trip transportation from Los Cabos.',
            image: [
              'https://www.caboprivateairporttransfers.com/swimming-whale-shark-la-paz.webp',
              'https://www.caboprivateairporttransfers.com/whale-shark-snorkeling-tour-baja.webp',
              'https://www.caboprivateairporttransfers.com/whale-shark-tour-la-paz.webp'
            ],
            brand: {
              '@type': 'Brand',
              name: 'Ballard Tours Los Cabos'
            },
            offers: [
              {
                '@type': 'Offer',
                name: isEs
                  ? 'Nado con Tiburón Ballena en La Paz (Sin Transporte · 1 a 1,000 Personas)'
                  : 'Whale Shark Swim in La Paz (Without Transportation · 1 to 1,000 Guests)',
                price: '120.00',
                priceCurrency: 'USD',
                availability: 'https://schema.org/InStock',
                url: `https://www.caboprivateairporttransfers.com/${lang}/tours/${slug}`,
                eligibleQuantity: {
                  '@type': 'QuantitativeValue',
                  minValue: 1,
                  maxValue: 1000
                }
              },
              {
                '@type': 'Offer',
                name: isEs
                  ? 'Nado con Tiburón Ballena + Transporte Privado Redondo desde Los Cabos (2 a 1,000 Personas)'
                  : 'Whale Shark Swim + Private Round-Trip Transportation from Los Cabos (2 to 1,000 Guests)',
                price: '220.00',
                priceCurrency: 'USD',
                availability: 'https://schema.org/InStock',
                url: `https://www.caboprivateairporttransfers.com/${lang}/tours/${slug}`,
                eligibleQuantity: {
                  '@type': 'QuantitativeValue',
                  minValue: 2,
                  maxValue: 1000
                }
              }
            ],
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.9',
              reviewCount: '318',
              bestRating: '5'
            }
          },
          {
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: isEs
                  ? '¿Cuál es el precio del nado con Tiburón Ballena en La Paz?'
                  : 'How much does it cost to swim with Whale Sharks in La Paz?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: isEs
                    ? 'El precio sin transporte terrestre es de $120 USD por persona (misma tarifa para adulto y niño, pudiendo reservar desde 1 hasta 1,000 personas llegando directamente al punto de salida en La Paz). Si deseas incluir transporte privado redondo desde tu hotel en Los Cabos, se requiere un mínimo de 2 personas.'
                    : 'The rate without ground transportation is $120 USD per person (same rate for both adults and children, available for 1 up to 1,000 guests meeting directly in La Paz). If you choose to include private round-trip transportation from your Los Cabos resort, a minimum of 2 guests is required.'
                }
              },
              {
                '@type': 'Question',
                name: isEs
                  ? '¿Cuándo es la temporada oficial del Tiburón Ballena en La Paz y Los Cabos?'
                  : 'When is Whale Shark season in La Paz and Los Cabos?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: isEs
                    ? 'La temporada oficial autorizada por CONANP en la Bahía de La Paz va de octubre a abril, con avistamientos diarios garantizados en las aguas tranquilas del Mar de Cortés.'
                    : 'The official season regulated by CONANP in La Paz Bay runs from October through April, offering calm Sea of Cortez waters and daily regulated sightings.'
                }
              }
            ]
          }
        ]
      }
    : null;

  return (
    <div className="animate-fade-in bg-white pb-20 text-slate-700 min-h-screen">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {/* HEADER HERO */}
      <header className="relative bg-slate-900 text-white py-28 md:py-36 px-4 text-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={galeriaFotos[fotoActiva] || tourSEO.imageUrl || `/${tourDB.imagenUrl}`}
            alt={tourDB.nombre?.[lang] || tourSEO.nombre}
            className="w-full h-full object-cover opacity-65 transition-all duration-700"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-blue-950/55 to-slate-950/80 z-10"></div>

        <div className="relative max-w-4xl mx-auto z-20 mt-8">
          <span className="inline-block bg-white/15 backdrop-blur-md text-white text-xs font-bold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest border border-white/25">
            {isWhaleShark
              ? isEs
                ? 'Temporada Oficial · Santuario Bahía de La Paz'
                : 'Official Season · La Paz Bay Marine Sanctuary'
              : tourSEO.tipo || 'Premium Tour'}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 tracking-tight leading-tight drop-shadow-xl text-white">
            {isWhaleShark
              ? isEs
                ? 'Nado con Tiburón Ballena en La Paz y Los Cabos'
                : 'Swim with Whale Sharks in La Paz & Cabo San Lucas'
              : tourDB.nombre?.[lang] || tourSEO.nombre}
          </h1>
          <p className="text-lg md:text-xl text-slate-100 max-w-3xl mx-auto font-medium drop-shadow-md leading-relaxed">
            {isWhaleShark
              ? isEs
                ? 'Nada junto al pez más grande del océano en el Mar de Cortés. Tarifa oficial de $120 USD por persona (adultos y niños, desde 1 hasta 1,000 personas sin transporte) o paquete VIP con transporte privado redondo desde tu hotel en Los Cabos.'
                : 'Swim alongside the largest fish in the ocean in the Sea of Cortez. Book at $120 USD per person (adults & kids, from 1 up to 1,000 guests without transportation) or upgrade to our all-inclusive package with private round-trip transportation from your Los Cabos resort.'
              : tourSEO.desc}
          </p>
        </div>
      </header>

      {/* CONTENIDO PRINCIPAL Y COTIZADOR DIRECTO */}
      <main className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 relative">
        {/* Columna Izquierda: Galería, Detalles e Inclusiones */}
        <div className="lg:col-span-7 space-y-10 text-base leading-relaxed text-slate-600">
          {/* GALERÍA DE FOTOS REALES DE LA ACTIVIDAD */}
          <div className="space-y-3">
            <div className="relative aspect-[16/10] w-full rounded-[2rem] overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
              <img
                src={galeriaFotos[fotoActiva]}
                alt={`${tourDB.nombre?.[lang] || tourSEO.nombre} - Foto ${fotoActiva + 1}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-sm text-white text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-2">
                <ImageIcon size={14} />
                <span>
                  {isEs ? 'Fotografía real de la actividad' : 'Official activity photo'} ({fotoActiva + 1} / {galeriaFotos.length})
                </span>
              </div>
            </div>

            {galeriaFotos.length > 1 && (
              <div className="grid grid-cols-3 gap-3">
                {galeriaFotos.map((imgSrc, idx) => (
                  <button
                    key={imgSrc}
                    type="button"
                    onClick={() => setFotoActiva(idx)}
                    className={`relative aspect-[16/10] rounded-2xl overflow-hidden border-2 transition-all ${
                      fotoActiva === idx
                        ? 'border-slate-900 shadow-md scale-[1.01]'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgSrc} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RESUMEN Y MODALIDADES */}
          <div>
            <h2 className="text-3xl font-black text-slate-900 border-b border-slate-100 pb-4 mb-4 tracking-tight">
              {isEs ? 'Descripción de la Experiencia' : 'Tour Overview'}
            </h2>
            <p className="text-slate-600 text-lg leading-relaxed mb-4">
              {tourDB.descripcion?.[lang] || tourSEO.detalle}
            </p>

            {isWhaleShark && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div
                  onClick={() => handleToggleTransporte(false)}
                  className={`cursor-pointer rounded-2xl p-5 border-2 transition-all ${
                    !incluirTransporte
                      ? 'border-slate-900 bg-slate-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="inline-block text-[10px] font-black uppercase tracking-widest bg-slate-900 text-white px-2.5 py-1 rounded-full mb-2">
                    {isEs ? 'Opción 1 · Sin Transporte' : 'Option 1 · Without Transport'}
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    $120 USD <span className="text-xs font-bold text-slate-500">/ {isEs ? 'persona' : 'person'}</span>
                  </h3>
                  <p className="text-xs font-bold text-slate-700 mt-1">
                    {isEs
                      ? 'Adulto y Niño mismo precio · Reserva desde 1 hasta 1,000 personas'
                      : 'Adult & Child same rate · Book from 1 up to 1,000 guests'}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {isEs
                      ? 'Ideal si ya te encuentras en La Paz o viajas en auto propio. Nos vemos directamente en el muelle de La Paz. Incluye barco autorizado, guía biólogo, equipo de snorkel, neopreno y permisos.'
                      : 'Ideal if you are staying in La Paz or driving yourself. Meet directly at the La Paz Marina pier. Includes authorized boat, certified marine guide, snorkel gear, wetsuit, and sanctuary permits.'}
                  </p>
                </div>

                <div
                  onClick={() => handleToggleTransporte(true)}
                  className={`cursor-pointer rounded-2xl p-5 border-2 transition-all ${
                    incluirTransporte
                      ? 'border-slate-900 bg-slate-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="inline-block text-[10px] font-black uppercase tracking-widest bg-blue-900 text-white px-2.5 py-1 rounded-full mb-2">
                    {isEs ? 'Opción 2 · Con Transporte Privado' : 'Option 2 · With Private Transport'}
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    {isEs ? 'Desde $220 – $330 USD' : 'From $220 – $330 USD'}{' '}
                    <span className="text-xs font-bold text-slate-500">/ {isEs ? 'persona' : 'person'}</span>
                  </h3>
                  <p className="text-xs font-bold text-slate-700 mt-1">
                    {isEs
                      ? 'Obligatorio mínimo 2 personas · Hasta 1,000 personas'
                      : 'Mandatory minimum 2 guests · Up to 1,000 guests'}
                  </p>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {isEs
                      ? 'Incluye vehículo privado de lujo ida y vuelta desde tu hotel o villa en Cabo San Lucas, Corredor o San José del Cabo, desayuno, aguas, cervezas y toda la actividad marina en La Paz.'
                      : 'Includes round-trip private luxury SUV/Van pickup from your resort or villa in Cabo San Lucas, Tourist Corridor, or San Jose del Cabo, breakfast, drinks onboard, and the full La Paz marine tour.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* QUÉ INCLUYE Y REQUISITOS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                <CheckCircle size={18} className="text-blue-900" />
                {isEs ? '¿Qué incluye la actividad?' : 'What’s Included'}
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {(tourDB.incluye?.[lang] || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check size={16} className="text-blue-900 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-lg">
                <AlertCircle size={18} className="text-slate-700" />
                {isEs ? 'Requisitos y Recomendaciones' : 'Requirements & Tips'}
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-700">
                {(tourDB.requisitos?.[lang] || []).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-bold text-slate-900">•</span>
                    <span>{item}</span>
                  </li>
                ))}
                {(tourDB.recomendaciones?.[lang] || []).map((item, idx) => (
                  <li key={`rec-${idx}`} className="flex items-start gap-2.5 text-slate-600">
                    <span className="font-bold text-slate-400">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Columna Derecha: COTIZADOR Y RESERVA DIRECTA */}
        <div id="reservar" className="lg:col-span-5 scroll-mt-28">
          <div className="bg-white border border-slate-200/90 p-6 sm:p-8 rounded-[2rem] shadow-[0_15px_50px_rgba(15,23,42,0.08)] sticky top-28">
            <div className="flex flex-col gap-3.5 border-b border-slate-100 pb-4 mb-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-900 block">
                  {isEs ? 'Reservación Directa' : 'Instant Online Booking'}
                </span>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                  {isEs ? 'Reserva tu Lugar' : 'Reserve Your Spot'}
                </h3>
              </div>
              <div className="flex items-center justify-between w-full pt-1">
                <div className="flex items-center gap-2">
                  <img src="/datos-seguros.png" alt={isEs ? 'Datos Seguros' : 'Secure Data'} className="h-7 w-auto object-contain" />
                  <div className="flex flex-col justify-center">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                      {isEs ? 'Datos Protegidos' : 'Protected Data'}
                    </span>
                    <span className="text-xs font-black text-slate-700 leading-none">
                      {isEs ? 'Pago Seguro' : 'Secure Checkout'}
                    </span>
                  </div>
                </div>
                <img src="/pago-tarjetas.png" alt="Payment Methods" className="h-8 md:h-9 w-auto object-contain" />
              </div>
            </div>

            {/* CAJA DE TARIFA Y AVISO DE TRANSPORTE */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 mb-5">
              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    {isWhaleShark
                      ? incluirTransporte
                        ? isEs
                          ? 'Tarifa Con Transporte Incluido'
                          : 'Rate With Transportation Included'
                        : isEs
                          ? 'Tarifa Adulto y Niño (Sin Transporte)'
                          : 'Adult & Child Rate (No Transport)'
                      : isEs
                        ? 'Tarifa por persona'
                        : 'Price per person'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {isWhaleShark
                      ? incluirTransporte
                        ? isEs
                          ? 'Obligatorio mínimo 2 personas (hasta 1,000)'
                          : 'Mandatory minimum 2 guests (up to 1,000)'
                        : isEs
                          ? 'Reserva desde 1 hasta 1,000 personas'
                          : 'Book from 1 up to 1,000 guests'
                      : ''}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-black text-slate-900 text-3xl tracking-tight">
                    ${calculoTarifa.precioPorAdulto}
                  </span>
                  <span className="text-xs font-bold text-slate-500 ml-1">USD</span>
                </div>
              </div>

              {isWhaleShark && !incluirTransporte && (
                <p className="mt-2.5 pt-2.5 border-t border-slate-200 text-[11px] text-slate-500 font-medium leading-snug">
                  {isEs
                    ? '* Aviso: Los precios de $120 USD por persona (adulto y niño) no incluyen transporte terrestre. Punto de encuentro directo en la Marina / Malecón de La Paz.'
                    : '* Note: The $120 USD per person rate (adult & child) does not include ground transportation. Direct check-in at the La Paz Marina / Boardwalk.'}
                </p>
              )}
            </div>

            {/* OPCIÓN DE INCLUIR TRANSPORTE (SOLO EN TIBURÓN BALLENA) */}
            {isWhaleShark && (
              <div className="mb-5">
                <label
                  className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    incluirTransporte
                      ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-900'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={incluirTransporte}
                    onChange={(e) => handleToggleTransporte(e.target.checked)}
                    className="w-4 h-4 mt-0.5 accent-white rounded"
                  />
                  <div className="flex-1 text-xs">
                    <span className="font-bold block text-sm flex items-center gap-1.5">
                      <Car size={16} />
                      {isEs
                        ? 'Incluir Transporte Privado Redondo desde Los Cabos'
                        : 'Include Private Round-Trip Transportation from Los Cabos'}
                    </span>
                    <span className={`block mt-1 leading-relaxed ${incluirTransporte ? 'text-slate-300' : 'text-slate-500'}`}>
                      {isEs
                        ? 'Activa esta opción si deseas que pasemos por ti a tu hotel en Cabo San Lucas o San José del Cabo (obligatorio mínimo 2 personas, hasta 1,000 personas; incluye desayuno y bebidas).'
                        : 'Check this option for private round-trip hotel pickup from Cabo San Lucas or San Jose del Cabo (mandatory minimum 2 guests, up to 1,000 guests; includes breakfast & drinks).'}
                    </span>
                  </div>
                </label>
              </div>
            )}

            {/* FORMULARIO DE RESERVA DIRECTA */}
            <div className="space-y-4">
              {/* Fecha */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                  {isEs ? 'Fecha de la Actividad *' : 'Activity Date *'}
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                  <input
                    type="date"
                    value={fechaTour}
                    onChange={(e) => {
                      setFechaTour(e.target.value);
                      setErrorMsg('');
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm font-bold text-slate-900 focus:bg-white focus:border-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Número de Personas (1 a 1000 sin transporte / 2 a 1000 con transporte) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isEs ? 'Número de Personas' : 'Number of Guests'}
                  </label>
                  <span className="text-[11px] font-bold text-slate-500">
                    {isEs
                      ? `Mínimo ${minPaxActual} · Hasta ${maxPaxActual.toLocaleString()}`
                      : `Min ${minPaxActual} · Up to ${maxPaxActual.toLocaleString()}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePaxChange(Math.max(minPaxActual, (Number(pasajeros) || minPaxActual) - 1))}
                    className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-lg flex items-center justify-center transition"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min={minPaxActual}
                    max={maxPaxActual}
                    value={pasajeros}
                    onChange={(e) => handlePaxChange(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center font-black text-base text-slate-900 focus:bg-white focus:border-slate-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handlePaxChange(Math.min(maxPaxActual, (Number(pasajeros) || minPaxActual) + 1))}
                    className="w-11 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-lg flex items-center justify-center transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Inputs Dinámicos para Nombre y Edad de Cada Participante (con validación de edad mínima 4 años) */}
              <div className="pt-1">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {isEs ? 'Datos de Pasajeros (Nombre y Edad) *' : 'Participant Details (Name & Age) *'}
                  </label>
                  {edadMinimaRequerida > 0 && (
                    <span className="text-[10px] text-slate-600 font-bold bg-slate-100 px-2.5 py-1 rounded border border-slate-200 uppercase tracking-wider">
                      {isEs ? `Edad mín: ${edadMinimaRequerida} años` : `Min age: ${edadMinimaRequerida} yrs`}
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1 custom-scrollbar">
                  {participantes.map((part, index) => {
                    const esEdadInvalida =
                      part.edad !== '' && parseInt(part.edad, 10) < edadMinimaRequerida;

                    return (
                      <div key={index} className="flex flex-col">
                        <div className="flex gap-2">
                          <div
                            className={`w-9 flex-shrink-0 flex items-center justify-center rounded-xl text-xs font-black border ${
                              esEdadInvalida
                                ? 'bg-red-50 border-red-200 text-red-600'
                                : 'bg-slate-50 border-slate-200 text-slate-500'
                            }`}
                          >
                            {index + 1}
                          </div>

                          <input
                            type="text"
                            placeholder={isEs ? `Nombre completo #${index + 1}` : `Full Name #${index + 1}`}
                            value={part.nombre}
                            onChange={(e) => handleParticipanteLocalChange(index, 'nombre', e.target.value)}
                            className={`flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm outline-none transition-all placeholder-slate-400 font-medium ${
                              esEdadInvalida
                                ? 'bg-red-50 border-red-300 text-red-900 focus:ring-1 focus:ring-red-500'
                                : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-slate-900'
                            }`}
                          />

                          <input
                            type="number"
                            placeholder={isEs ? 'Edad' : 'Age'}
                            min="0"
                            value={part.edad}
                            onChange={(e) => handleParticipanteLocalChange(index, 'edad', e.target.value)}
                            className={`w-20 flex-shrink-0 border rounded-xl px-2.5 py-2.5 text-sm outline-none transition-all text-center placeholder-slate-400 font-bold ${
                              esEdadInvalida
                                ? 'bg-red-50 border-red-400 text-red-700 focus:ring-1 focus:ring-red-500'
                                : 'bg-slate-50 border-slate-200 text-slate-800 focus:bg-white focus:border-slate-900'
                            }`}
                          />
                        </div>

                        {esEdadInvalida && (
                          <div className="flex justify-end mt-1.5 pr-1 animate-fade-in">
                            <div className="relative bg-slate-900 text-white text-[10px] font-bold tracking-wide uppercase px-3 py-1.5 rounded-lg shadow-md flex items-center gap-1.5">
                              <div className="absolute bottom-full right-6 border-[5px] border-transparent border-b-slate-900"></div>
                              <AlertCircle size={12} className="text-red-400" />
                              {isEs
                                ? `Edad mínima permitida: ${edadMinimaRequerida} años (no se permite reservar menores de ${edadMinimaRequerida} años)`
                                : `Minimum age allowed: ${edadMinimaRequerida} yrs (under ${edadMinimaRequerida} not permitted)`}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Hotel de recogida si eligió Con Transporte */}
              {(!isWhaleShark || incluirTransporte) && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                    {isEs ? 'Lugar de Recogida (Hotel, Airbnb o Villa)' : 'Pickup Location (Hotel, Airbnb or Villa)'}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      isEs
                        ? 'Nombre de tu hotel, resort o Airbnb...'
                        : 'Your hotel, resort, or Airbnb name...'
                    }
                    value={hotelRecogida}
                    onChange={(e) => setHotelRecogida(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-900 focus:bg-white focus:border-slate-900 outline-none"
                  />
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-xl">
                  {errorMsg}
                </div>
              )}

              {/* TOTAL ESTIMADO */}
              <div className="pt-4 border-t border-slate-100 flex items-end justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    {isEs ? 'Total a Pagar' : 'Total Price'}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    {Number(pasajeros) || 0} {isEs ? 'personas' : 'guests'} ·{' '}
                    {isWhaleShark
                      ? incluirTransporte
                        ? isEs
                          ? 'Con transporte'
                          : 'With transport'
                        : isEs
                          ? 'Sin transporte'
                          : 'Without transport'
                      : isEs
                        ? 'Impuestos incl.'
                        : 'Taxes incl.'}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-slate-900 tracking-tighter">
                    ${calculoTarifa.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs font-bold text-slate-500 ml-1">USD</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDirectBook}
                disabled={botonBloqueado}
                className={`w-full font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm ${
                  !botonBloqueado
                    ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-lg active:scale-[0.99]'
                    : 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>{isEs ? 'Reservar Ahora' : 'Book This Tour Now'}</span>
                <ChevronRight size={18} />
              </button>

              <p className="text-center text-xs text-slate-400 mt-3 font-bold flex justify-center items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle size={14} className="text-emerald-600" />
                {isEs ? 'Confirmación Inmediata · Pago Seguro' : 'Instant Confirmation · Secure Checkout'}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* GUÍA SEO EXTENSA BILINGÜE (EE.UU., CANADÁ Y MÉXICO) */}
      <TourGuideSEO slug={slug} lang={lang} />
    </div>
  );
}
