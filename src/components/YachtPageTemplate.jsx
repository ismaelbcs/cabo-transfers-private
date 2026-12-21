// src/components/YachtPageTemplate.jsx
'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import YachtSEOExperienceSection from './YachtSEOExperienceSection';
import {
  Anchor,
  Users,
  BedDouble,
  Bath,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Star,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  MessageCircle,
  Camera,
  Ruler,
  Fuel,
  Car
} from 'lucide-react';

const FLEET_LINKS = [
  { slug: 'baja-therapy', path: '/yachts/baja-therapy', label: '30ft Baja Therapy' },
  { slug: 'la-dolce-vita', path: '/yachts/la-dolce-vita', label: '57ft La Dolce Vita' },
  { slug: 'contessa', path: '/yachts/contessa', label: '72ft Azimut Contessa' },
  { slug: 'papillon-9', path: '/yachts/papillon-9', label: '80ft Ferretti Papillon 9' },
  { slug: 'aquaholic', path: '/yachts/aquaholic', label: '85ft Aquaholic' },
  { slug: 'capella', path: '/yachts', label: '100ft Capella' },
  { slug: 'neoprene', path: '/yachts/neoprene', label: '108ft Neoprene' },
  { slug: 'sovereign', path: '/yachts/sovereign', label: '112ft Sovereign' }
];

export default function YachtPageTemplate({ yacht, lang = 'en' }) {
  const router = useRouter();
  const isEs = lang === 'es';

  const [selectedPkgId, setSelectedPkgId] = useState(
    yacht.packages[1]?.id || yacht.packages[0]?.id
  );
  const [guests, setGuests] = useState(Math.min(10, yacht.specs.includedGuests || 10));
  const [extraHours, setExtraHours] = useState(0);
  const [date, setDate] = useState('');
  const [departureTime, setDepartureTime] = useState(yacht.departureTimes?.[0] || '10:00 AM');
  const [transferOption, setTransferOption] = useState('none');
  const [hotelName, setHotelName] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [openSpec, setOpenSpec] = useState('tech');

  const selectedPkg = useMemo(
    () => yacht.packages.find((p) => p.id === selectedPkgId) || yacht.packages[0],
    [yacht.packages, selectedPkgId]
  );

  const extraHourRate = useMemo(() => {
    const base = yacht.packages[0]?.price || 1500;
    return Math.round(base / 4);
  }, [yacht.packages]);

  const pricing = useMemo(() => {
    const base = selectedPkg?.price || 0;
    const included = yacht.specs.includedGuests || 10;
    const extraGuests = Math.max(0, guests - included);
    const extraGuestCost = extraGuests * (yacht.specs.extraGuestPrice || 100);
    const extraHoursCost = extraHours * extraHourRate;
    const transferCost = transferOption === 'suv' ? 180 : transferOption === 'sprinter' ? 240 : 0;
    const total = base + extraGuestCost + extraHoursCost + transferCost;
    return { base, extraGuests, extraGuestCost, extraHoursCost, transferCost, total };
  }, [selectedPkg, guests, extraHours, extraHourRate, transferOption, yacht.specs]);

  const photos = yacht.photos || [];
  const lowestPrice = Math.min(...yacht.packages.map((p) => p.price));

  const handleBookNow = () => {
    const params = new URLSearchParams({
      service: 'yacht',
      yacht: yacht.name,
      package: isEs ? selectedPkg.labelEs : selectedPkg.labelEn,
      date: date || 'Flexible',
      time: departureTime,
      guests: String(guests),
      extraHours: String(extraHours),
      transfer: transferOption !== 'none' ? `Yes (${transferOption.toUpperCase()} - ${hotelName || 'TBD'})` : 'No',
      total: String(pricing.total)
    });
    router.push(`/${lang}/checkout?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 pt-20 pb-20">
      {/* BARRA SUPERIOR DE FLOTA PRIVADA */}
      <div className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
            {isEs ? 'FLOTA PRIVADA:' : 'PRIVATE FLEET:'}
          </span>
          {FLEET_LINKS.map((item) => {
            const isActive = item.slug === yacht.slug;
            return (
              <Link
                key={item.slug}
                href={`/${lang}${item.path}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-[#0f172a] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* ENCABEZADO EDITORIAL */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-6">
        <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-3 flex flex-wrap items-center gap-1.5">
          <Link href={`/${lang}`} className="hover:text-slate-800 transition">
            CABO PRIVATE TRANSPORTATION
          </Link>
          <span>/</span>
          <Link href={`/${lang}/yachts`} className="hover:text-slate-800 transition">
            {isEs ? 'YATES EN CHARTER' : 'YACHT CHARTERS'}
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold">{yacht.name.toUpperCase()}</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b45309] mb-2">
              {isEs ? 'CABO SAN LUCAS, MÉXICO · CHARTER PRIVADO' : 'CABO SAN LUCAS, MEXICO · PRIVATE CHARTER'}
            </p>
            <h1 className="font-montage-serif text-4xl sm:text-5xl font-normal text-slate-900 tracking-tight leading-tight">
              {yacht.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-500 mt-1.5">
              {isEs
                ? `${yacht.specs.builder} · Charter Privado Todo Incluido al Arco y Bahías`
                : `${yacht.specs.builder} · All-Inclusive Private Charter to El Arco & Bays`}
            </p>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <div className="text-left md:text-right">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'TARIFA DESDE' : 'RATE FROM'}
              </span>
              <span className="font-montage-serif text-2xl sm:text-3xl font-semibold text-slate-900">
                ${lowestPrice.toLocaleString()}
              </span>{' '}
              <span className="text-xs font-semibold text-slate-500">USD</span>
            </div>
            <a
              href={`https://wa.me/526121943286?text=${encodeURIComponent(
                `Hi Cabo Private Transportation! I'm interested in chartering ${yacht.name}.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest transition shadow-sm"
            >
              {isEs ? 'CONTACTAR CONCIERGE' : 'CONTACT CONCIERGE'}
            </a>
          </div>
        </div>
      </div>

      {/* GALERÍA HERO (1 GRANDE + 2 APILADAS) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl overflow-hidden h-[340px] sm:h-[460px]">
          <div
            onClick={() => setLightboxIdx(0)}
            className="md:col-span-2 relative cursor-pointer group overflow-hidden bg-slate-100"
          >
            <img
              src={photos[0]}
              alt={yacht.name}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
            />
          </div>
          <div className="hidden md:grid grid-rows-2 gap-3 h-full">
            <div
              onClick={() => setLightboxIdx(1)}
              className="relative cursor-pointer group overflow-hidden bg-slate-100"
            >
              <img
                src={photos[1] || photos[0]}
                alt={`${yacht.name} view 2`}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
              />
            </div>
            <div
              onClick={() => setLightboxIdx(2)}
              className="relative cursor-pointer group overflow-hidden bg-slate-100"
            >
              <img
                src={photos[2] || photos[0]}
                alt={`${yacht.name} view 3`}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(0);
                }}
                className="absolute bottom-3.5 right-3.5 bg-white/95 hover:bg-white text-slate-900 px-3.5 py-2 rounded-lg text-xs font-bold shadow-md inline-flex items-center gap-1.5 transition"
              >
                <Camera size={14} />
                {isEs ? `Ver las ${photos.length} fotos` : `View all ${photos.length} photos`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE 5 ESPECIFICACIONES CLAVE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 py-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <Ruler size={20} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'ESLORA' : 'LENGTH'}
              </p>
              <p className="text-sm font-bold text-slate-900">{yacht.specs.length}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users size={20} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'INVITADOS' : 'GUESTS'}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {isEs ? `Hasta ${yacht.specs.maxGuests}` : `Up to ${yacht.specs.maxGuests}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BedDouble size={20} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'CAMAROTES' : 'CABINS'}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {yacht.specs.cabins > 0
                  ? `${yacht.specs.cabins} ${isEs ? 'Camarotes' : 'Cabins'}`
                  : isEs
                  ? 'Doble Cubierta'
                  : 'Double-Deck'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Bath size={20} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'BAÑOS' : 'BATHROOMS'}
              </p>
              <p className="text-sm font-bold text-slate-900">
                {yacht.specs.bathrooms} {isEs ? 'a bordo' : 'Onboard'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Anchor size={20} className="text-slate-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {isEs ? 'TRIPULACIÓN' : 'CREW'}
              </p>
              <p className="text-sm font-bold text-slate-900">{isEs ? 'Incluida' : 'Included'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE PESTAÑAS DE NAVEGACIÓN INTERNA */}
      <div className="sticky top-[72px] z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-6 overflow-x-auto no-scrollbar py-3.5 text-[11px] font-bold uppercase tracking-widest text-slate-500">
          <a href="#resumen" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'RESUMEN' : 'OVERVIEW'}
          </a>
          <a href="#tarifas" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'TARIFAS' : 'RATES'}
          </a>
          <a href="#detalles" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'DETALLES' : 'DETAILS'}
          </a>
          <a href="#amenidades" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'AMENIDADES' : 'AMENITIES'}
          </a>
          <a href="#resenas" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'RESEÑAS' : 'REVIEWS'}
          </a>
          <a href="#ubicacion" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'UBICACIÓN' : 'LOCATION'}
          </a>
          <a href="#guia-seo" className="hover:text-slate-900 whitespace-nowrap transition">
            {isEs ? 'GUÍA A BORDO' : 'ONBOARD GUIDE'}
          </a>
        </div>
      </div>

      {/* CUERPO PRINCIPAL DE 2 COLUMNAS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* COLUMNA IZQUIERDA (8 cols) */}
        <div className="lg:col-span-8 space-y-12">
          {/* RESUMEN + ASPECTOS DESTACADOS */}
          <section id="resumen" className="scroll-mt-32 space-y-6">
            <div className="w-8 h-0.5 bg-[#c2410c]" />
            <p className="text-base text-slate-600 leading-relaxed">
              {isEs ? yacht.descriptionEs : yacht.descriptionEn}
            </p>

            <div className="pt-4">
              <h2 className="font-montage-serif text-3xl text-slate-900 mb-5">
                {isEs ? 'Aspectos Destacados' : 'Highlights'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                {(isEs ? yacht.includedEs : yacht.includedEn).slice(0, 6).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span className="text-[#c2410c] font-bold mt-0.5 shrink-0">—</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* TARIFAS DE CHARTER PRIVADO */}
          <section id="tarifas" className="scroll-mt-32 pt-10 border-t border-slate-200">
            <h2 className="font-montage-serif text-3xl text-slate-900 mb-1.5">
              {isEs ? 'Tarifas de Charter Privado' : 'Private Charter Rates'}
            </h2>
            <p className="text-sm text-slate-500 mb-6">
              {isEs
                ? 'Selecciona la duración deseada para actualizar tu cotización en tiempo real.'
                : 'Select your preferred duration to update your real-time quote.'}
            </p>

            <div className="space-y-3">
              {yacht.packages.map((pkg, idx) => {
                const isSelected = pkg.id === selectedPkgId;
                const isRecommended = idx === 1;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`w-full text-left p-5 rounded-xl border transition flex items-center justify-between gap-4 cursor-pointer ${
                      isSelected
                        ? 'border-2 border-[#0f172a] bg-slate-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-400 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-bold text-slate-900 text-sm sm:text-base">
                          {isEs ? pkg.labelEs : pkg.labelEn}
                        </span>
                        {isRecommended && (
                          <span className="px-2.5 py-0.5 rounded bg-[#0f172a] text-white text-[10px] font-bold uppercase tracking-wider">
                            {isEs ? 'RECOMENDADO' : 'RECOMMENDED'}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {isEs
                          ? `Hasta ${yacht.specs.includedGuests} invitados incluidos · Privado`
                          : `Up to ${yacht.specs.includedGuests} guests included · Private`}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-montage-serif text-xl sm:text-2xl font-semibold text-slate-900">
                        ${pkg.price.toLocaleString()}
                      </span>{' '}
                      <span className="text-xs text-slate-500">USD</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* DETALLES Y ESPECIFICACIONES (ACORDEONES) */}
          <section id="detalles" className="scroll-mt-32 pt-10 border-t border-slate-200">
            <h2 className="font-montage-serif text-3xl text-slate-900 mb-6">
              {isEs ? 'Detalles y Especificaciones' : 'Details & Specifications'}
            </h2>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
              {/* Especificaciones Técnicas */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSpec(openSpec === 'tech' ? '' : 'tech')}
                  className="w-full py-4 flex items-center justify-between text-left font-bold text-sm text-slate-900 cursor-pointer"
                >
                  <span>{isEs ? 'Especificaciones Técnicas' : 'Technical Specifications'}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-500 transition-transform ${openSpec === 'tech' ? 'rotate-180' : ''}`}
                  />
                </button>
                {openSpec === 'tech' && (
                  <div className="pb-6 grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Constructor' : 'Builder'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{yacht.specs.builder}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Año / Refit' : 'Year / Refit'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{yacht.specs.year}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Eslora' : 'Length'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">{yacht.specs.length}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Invitados Incluidos' : 'Included Guests'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">
                        {yacht.specs.includedGuests} (Máx {yacht.specs.maxGuests})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Invitado Adicional' : 'Extra Guest'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">+${yacht.specs.extraGuestPrice} USD</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">{isEs ? 'Hora Adicional' : 'Extra Hour'}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">+${extraHourRate} USD / hr</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Acomodaciones y Espacios */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSpec(openSpec === 'accom' ? '' : 'accom')}
                  className="w-full py-4 flex items-center justify-between text-left font-bold text-sm text-slate-900 cursor-pointer"
                >
                  <span>{isEs ? 'Acomodaciones y Espacios' : 'Accommodations & Spaces'}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-500 transition-transform ${openSpec === 'accom' ? 'rotate-180' : ''}`}
                  />
                </button>
                {openSpec === 'accom' && (
                  <div className="pb-5 text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? `Capacidad máxima para ${yacht.specs.maxGuests} invitados. Cuenta con ${yacht.specs.cabins} camarote(s), ${yacht.specs.bathrooms} baño(s) completos a bordo, sala con sombra, asoleadero en proa y plataforma de nado.`
                      : `Maximum capacity for ${yacht.specs.maxGuests} guests. Features ${yacht.specs.cabins} cabin(s), ${yacht.specs.bathrooms} onboard restroom(s), shaded lounge, bow sun pads, and swim platform.`}
                  </div>
                )}
              </div>

              {/* Tripulación y Servicio */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSpec(openSpec === 'crew' ? '' : 'crew')}
                  className="w-full py-4 flex items-center justify-between text-left font-bold text-sm text-slate-900 cursor-pointer"
                >
                  <span>{isEs ? 'Tripulación y Servicio' : 'Crew & Service'}</span>
                  <ChevronDown
                    size={16}
                    className={`text-slate-500 transition-transform ${openSpec === 'crew' ? 'rotate-180' : ''}`}
                  />
                </button>
                {openSpec === 'crew' && (
                  <div className="pb-5 text-sm text-slate-600 leading-relaxed">
                    {isEs
                      ? `${yacht.specs.crew} — Tripulación bilingüe certificada, atención personalizada de bebidas y alimentos, y respaldo Concierge 24/7 de Cabo Private Transportation.`
                      : `${yacht.specs.crew} — Certified bilingual crew, attentive food & beverage hospitality, and 24/7 Concierge support from Cabo Private Transportation.`}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* AMENIDADES Y QUÉ INCLUYE */}
          <section id="amenidades" className="scroll-mt-32 pt-10 border-t border-slate-200">
            <h2 className="font-montage-serif text-3xl text-slate-900 mb-6">
              {isEs ? 'Amenidades y Qué Incluye' : 'Amenities & What’s Included'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
              {(isEs ? yacht.includedEs : yacht.includedEn).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 size={16} className="text-slate-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          {/* RESEÑAS VERIFICADAS */}
          <section id="resenas" className="scroll-mt-32 pt-10 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-montage-serif text-3xl text-slate-900">
                  {isEs ? 'Reseñas Verificadas' : 'Verified Reviews'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isEs
                    ? 'Calificación promedio de clientes Cabo Private Transportation en Los Cabos'
                    : 'Average rating from Cabo Private Transportation guests in Los Cabos'}
                </p>
              </div>
              <div className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center gap-3 self-start">
                <span className="text-2xl font-black text-slate-900">{yacht.rating.toFixed(1)}</span>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={12} className="fill-amber-500" />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold text-slate-500">Google Verified</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-xs">
              {[
                { label: isEs ? 'Limpieza y Mantenimiento' : 'Cleanliness & Maintenance', score: '5.0', pct: '100%' },
                { label: isEs ? 'Tripulación y Hospitalidad' : 'Crew & Hospitality', score: '5.0', pct: '100%' },
                { label: isEs ? 'Puntualidad y Logística' : 'Punctuality & Logistics', score: '4.9', pct: '98%' },
                { label: isEs ? 'Comunicación Concierge' : 'Concierge Communication', score: '5.0', pct: '100%' }
              ].map((bar) => (
                <div key={bar.label} className="flex items-center justify-between gap-4">
                  <span className="text-slate-600 font-medium">{bar.label}</span>
                  <div className="flex items-center gap-2.5">
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#0f172a] rounded-full" style={{ width: bar.pct }} />
                    </div>
                    <span className="font-bold text-slate-900 w-6 text-right">{bar.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* UBICACIÓN Y GUÍA DE NAVEGACIÓN */}
          <section id="ubicacion" className="scroll-mt-32 pt-10 border-t border-slate-200 space-y-4">
            <h2 className="font-montage-serif text-3xl text-slate-900">
              {isEs ? 'Ubicación y Guía de Navegación' : 'Location & Cruising Guide'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {isEs
                ? 'Todos nuestros charters privados zarpan desde la Marina de Cabo San Lucas. Navega frente a El Arco, Playa del Amor, Roca Pelícano y fondea en las aguas cristalinas de Bahía Santa María o Bahía Chileno. Podemos coordinar tu traslado privado redondo en SUV de lujo o Sprinter desde cualquier hotel o villa.'
                : 'All private charters depart from Cabo San Lucas Marina. Cruise past El Arco, Lover’s Beach, and Pelican Rock before anchoring in the turquoise waters of Santa Maria Bay or Chileno Bay. Private round-trip SUV or Sprinter transfers are available from any resort or villa.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                <MapPin size={13} className="text-[#c2410c]" />
                {isEs ? yacht.locationEs : yacht.locationEn}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                <Clock size={13} className="text-slate-700" />
                {isEs ? 'Respuesta Concierge < 15 min' : 'Concierge Response < 15 min'}
              </span>
            </div>
          </section>

          {/* GUÍA SEO ORGÁNICA + PREGUNTAS FRECUENTES */}
          <div id="guia-seo" className="scroll-mt-32">
            <YachtSEOExperienceSection yachtKey={yacht.slug} lang={lang} />
          </div>
        </div>

        {/* COLUMNA DERECHA (4 cols): TARJETA DE COTIZACIÓN STICKY */}
        <div className="lg:col-span-4 lg:sticky lg:top-32">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-5">
            {/* Precio Superior */}
            <div className="pb-4 border-b border-slate-100">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
                <span>{isEs ? 'Total Estimado' : 'Estimated Total'}</span>
                <span>
                  {selectedPkg.id} · {guests} pax
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-montage-serif text-3xl font-semibold text-slate-900">
                  ${pricing.total.toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-slate-500">USD</span>
              </div>
            </div>

            {/* Selector de Duración */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                {isEs ? 'DURACIÓN / EXPERIENCIA' : 'DURATION / EXPERIENCE'}
              </label>
              <select
                value={selectedPkgId}
                onChange={(e) => setSelectedPkgId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
              >
                {yacht.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isEs ? p.labelEs : p.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Invitados + Horas Extra */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  {isEs ? `INVITADOS (MÁX ${yacht.specs.maxGuests})` : `GUESTS (MAX ${yacht.specs.maxGuests})`}
                </label>
                <div className="flex items-center justify-between border border-slate-300 rounded-xl px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
                  >
                    −
                  </button>
                  <span className="text-sm font-bold text-slate-900">{guests}</span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(yacht.specs.maxGuests, g + 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  {isEs ? 'HORAS EXTRA' : 'EXTRA HOURS'}
                </label>
                <div className="flex items-center justify-between border border-slate-300 rounded-xl px-2.5 py-1.5">
                  <button
                    type="button"
                    onClick={() => setExtraHours((h) => Math.max(0, h - 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
                  >
                    −
                  </button>
                  <span className="text-sm font-bold text-slate-900">{extraHours}h</span>
                  <button
                    type="button"
                    onClick={() => setExtraHours((h) => Math.min(6, h + 1))}
                    className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Fecha + Salida */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  {isEs ? 'FECHA' : 'DATE'}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                  {isEs ? 'SALIDA' : 'DEPARTURE'}
                </label>
                <select
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
                >
                  {(yacht.departureTimes || ['09:00 AM', '12:00 PM', '03:30 PM']).map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Badges Capitán + Combustible */}
            <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                <div>
                  <span className="block font-bold text-slate-900">{isEs ? 'Capitán' : 'Captain'}</span>
                  <span className="text-[11px] text-slate-400">{isEs ? 'Incluido' : 'Included'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Fuel size={16} className="text-emerald-600 shrink-0" />
                <div>
                  <span className="block font-bold text-slate-900">{isEs ? 'Combustible' : 'Fuel'}</span>
                  <span className="text-[11px] text-slate-400">{isEs ? 'Incluido' : 'Included'}</span>
                </div>
              </div>
            </div>

            {/* Traslado Hotel <-> Marina */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
                <Car size={12} />
                {isEs ? 'TRASLADO HOTEL ↔ MARINA (OPCIONAL)' : 'HOTEL ↔ MARINA TRANSFER (OPTIONAL)'}
              </label>
              <select
                value={transferOption}
                onChange={(e) => setTransferOption(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-slate-900"
              >
                <option value="none">
                  {isEs ? 'Sin Transporte Terrestre (Llegada directa a Marina)' : 'No Ground Transfer (Meet at Marina)'}
                </option>
                <option value="suv">
                  {isEs ? 'SUV de Lujo Redondo (+$180 USD)' : 'Round-Trip Luxury SUV (+$180 USD)'}
                </option>
                <option value="sprinter">
                  {isEs ? 'Mercedes Sprinter Redondo (+$240 USD)' : 'Round-Trip Mercedes Sprinter (+$240 USD)'}
                </option>
              </select>

              {transferOption !== 'none' && (
                <input
                  type="text"
                  placeholder={isEs ? 'Nombre de tu hotel o villa...' : 'Your hotel or villa name...'}
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="mt-2 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-slate-900"
                />
              )}
            </div>

            {/* Desglose */}
            <div className="space-y-1.5 text-xs pt-1">
              <div className="flex justify-between text-slate-600">
                <span>
                  {isEs ? `Charter Base (${selectedPkg.id})` : `Base Charter (${selectedPkg.id})`}
                </span>
                <span className="font-bold text-slate-900">${pricing.base.toLocaleString()}</span>
              </div>
              {pricing.extraGuestCost > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    {pricing.extraGuests} {isEs ? 'invitados extra' : 'extra guests'}
                  </span>
                  <span className="font-bold text-slate-900">+${pricing.extraGuestCost.toLocaleString()}</span>
                </div>
              )}
              {pricing.extraHoursCost > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    +{extraHours}h {isEs ? 'extra' : 'extra'}
                  </span>
                  <span className="font-bold text-slate-900">+${pricing.extraHoursCost.toLocaleString()}</span>
                </div>
              )}
              {pricing.transferCost > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>{isEs ? 'Traslado Privado' : 'Private Transfer'}</span>
                  <span className="font-bold text-slate-900">+${pricing.transferCost}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2 border-t border-slate-100 text-sm font-black text-slate-900">
                <span>{isEs ? 'Total Estimado' : 'Estimated Total'}</span>
                <span>${pricing.total.toLocaleString()} USD</span>
              </div>
            </div>

            {/* Botones CTA */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleBookNow}
                className="w-full bg-[#0f172a] hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-xs uppercase tracking-widest shadow-md transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar size={15} />
                {isEs ? 'Solicitar Disponibilidad' : 'Reserve Charter Now'}
              </button>
              <a
                href={`https://wa.me/526121943286?text=${encodeURIComponent(
                  `Hi Cabo Private Transportation! I'm interested in chartering ${yacht.name} (${selectedPkg.labelEn}) for ${guests} guests.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold py-3 rounded-xl text-xs transition"
              >
                <MessageCircle size={15} className="text-emerald-600" />
                {isEs ? 'Mensaje al Concierge' : 'Message Concierge'}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* LIGHTBOX DE GALERÍA */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/95 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 px-3.5 py-2 rounded-full bg-white text-slate-900 font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            {isEs ? 'Cerrar' : 'Close'} <X size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev - 1 + photos.length) % photos.length);
            }}
            className="absolute left-4 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white cursor-pointer"
          >
            <ChevronLeft size={22} />
          </button>
          <img
            src={photos[lightboxIdx]}
            alt={yacht.name}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev + 1) % photos.length);
            }}
            className="absolute right-4 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white cursor-pointer"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  );
}
