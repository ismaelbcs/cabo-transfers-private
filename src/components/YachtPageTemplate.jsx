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
  Check,
  MapPin,
  Star,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  MessageCircle,
  Car,
  Sparkles,
  Image as ImageIcon
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function YachtPageTemplate({ yacht, lang = 'en' }) {
  const isEs = lang === 'es';
  const router = useRouter();
  const { agregarAlCombo } = useCart();

  const [selectedPkg, setSelectedPkg] = useState(yacht.packages?.[0] || { id: '3h', labelEn: '3 Hours', labelEs: '3 Horas', price: 1200 });
  const [date, setDate] = useState('');
  const [departureTime, setDepartureTime] = useState(yacht.departureTimes?.[0] || '09:00 AM');
  const [guests, setGuests] = useState(Math.min(6, yacht.specs?.includedGuests || 10));
  const [includeTransfer, setIncludeTransfer] = useState(false);
  const [hotelName, setHotelName] = useState('');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const photos = yacht.photos && yacht.photos.length > 0 ? yacht.photos : ['/yachts/LA DOLCE VITA/Luen-781.avif'];

  const pricing = useMemo(() => {
    const base = Number(selectedPkg?.price) || 0;
    const included = Number(yacht.specs?.includedGuests) || 10;
    const extraPrice = Number(yacht.specs?.extraGuestPrice) || 85;
    const extraGuests = Math.max(0, Number(guests) - included);
    const extraCost = extraGuests * extraPrice;
    const transferCost = includeTransfer ? 140 : 0;
    return {
      base,
      extraGuests,
      extraCost,
      transferCost,
      total: base + extraCost + transferCost
    };
  }, [selectedPkg, guests, includeTransfer, yacht.specs]);

  const handleBookNow = () => {
    if (!date) {
      alert(isEs ? 'Por favor selecciona la fecha de tu chárter.' : 'Please select your charter date.');
      return;
    }

    agregarAlCombo({
      id: `yacht-${yacht.slug}-${Date.now()}`,
      servicio: 'yachts',
      tipoEspecial: 'yacht',
      titulo: `${yacht.name} (${isEs ? selectedPkg.labelEs : selectedPkg.labelEn})`,
      subtitulo: `Fecha: ${date} | ${departureTime} | ${guests} pax${includeTransfer ? ` | + Traslado (${hotelName || 'Los Cabos'})` : ''}`,
      precio: pricing.total,
      config: {
        yachtSlug: yacht.slug,
        fechaLlegada: date,
        horaSalida: departureTime,
        pasajeros: guests,
        incluirTransporte: includeTransfer,
        comentarios: hotelName
      }
    });

    router.push(`/${lang}/cart`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* BREADCRUMB EDITORIAL (ESTILO NORTHROP & JOHNSON) */}
        <nav className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
          <Link href={`/${lang}`} className="hover:text-slate-900">
            {isEs ? 'Inicio' : 'Home'}
          </Link>
          <span>/</span>
          <Link href={`/${lang}/yachts`} className="hover:text-slate-900">
            {isEs ? 'Yates en Los Cabos' : 'Cabo Yachts'}
          </Link>
          <span>/</span>
          <span className="text-slate-900">{yacht.name}</span>
        </nav>

        {/* TÍTULO PRINCIPAL Y RATING */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {yacht.name}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-500 font-semibold">
              <span className="inline-flex items-center gap-1 text-slate-800">
                <MapPin size={15} className="text-blue-900" />
                {isEs ? yacht.locationEs : yacht.locationEn}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                <Star size={15} className="fill-amber-400 text-amber-400" />
                {yacht.rating} ({yacht.reviewCount} {isEs ? 'reseñas' : 'reviews'})
              </span>
            </div>
          </div>
        </div>

        {/* GALERÍA MOSAIC ESTILO SAILO / NORTHROP & JOHNSON */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 rounded-3xl overflow-hidden mb-8 relative">
          <div
            onClick={() => setLightboxIdx(0)}
            className="md:col-span-8 h-[280px] sm:h-[420px] bg-slate-100 cursor-pointer overflow-hidden group relative"
          >
            <img
              src={photos[0]}
              alt={yacht.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3 h-[140px] sm:h-[180px] md:h-[420px]">
            <div
              onClick={() => setLightboxIdx(1 % photos.length)}
              className="bg-slate-100 cursor-pointer overflow-hidden group relative"
            >
              <img
                src={photos[1] || photos[0]}
                alt={`${yacht.name} 2`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div
              onClick={() => setLightboxIdx(2 % photos.length)}
              className="bg-slate-100 cursor-pointer overflow-hidden group relative"
            >
              <img
                src={photos[2] || photos[0]}
                alt={`${yacht.name} 3`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx(0);
                }}
                className="absolute bottom-3 right-3 bg-white/95 hover:bg-slate-900 text-slate-900 hover:text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-md inline-flex items-center gap-1.5 transition"
              >
                <ImageIcon size={14} />
                {isEs ? `Ver todas (${photos.length})` : `Show all ${photos.length} photos`}
              </button>
            </div>
          </div>
        </div>

        {/* CONTENIDO PRINCIPAL + WIDGET STICKY DERECHO */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* COLUMNA IZQUIERDA (8 cols) */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-10">
            {/* BARRA DE SPECS RÁPIDAS CON ÍCONOS (ESTILO SAILO) */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 py-5 border-y border-slate-200">
              <div className="flex flex-col items-center text-center p-2">
                <Anchor size={20} className="text-slate-900 mb-1.5" />
                <span className="text-sm font-black text-slate-900">{yacht.specs.length}</span>
                <span className="text-[11px] text-slate-500 font-semibold">{isEs ? 'Eslora' : 'Length'}</span>
              </div>
              <div className="flex flex-col items-center text-center p-2">
                <Users size={20} className="text-slate-900 mb-1.5" />
                <span className="text-sm font-black text-slate-900">
                  {isEs ? `Hasta ${yacht.specs.maxGuests}` : `Up to ${yacht.specs.maxGuests}`}
                </span>
                <span className="text-[11px] text-slate-500 font-semibold">{isEs ? 'Invitados' : 'Guests'}</span>
              </div>
              <div className="flex flex-col items-center text-center p-2">
                <BedDouble size={20} className="text-slate-900 mb-1.5" />
                <span className="text-sm font-black text-slate-900">{yacht.specs.cabins}</span>
                <span className="text-[11px] text-slate-500 font-semibold">{isEs ? 'Cabinas' : 'Cabins'}</span>
              </div>
              <div className="flex flex-col items-center text-center p-2">
                <Bath size={20} className="text-slate-900 mb-1.5" />
                <span className="text-sm font-black text-slate-900">{yacht.specs.bathrooms}</span>
                <span className="text-[11px] text-slate-500 font-semibold">{isEs ? 'Baños' : 'Bathrooms'}</span>
              </div>
              <div className="flex flex-col items-center text-center p-2 col-span-2 sm:col-span-1">
                <ShieldCheck size={20} className="text-slate-900 mb-1.5" />
                <span className="text-sm font-black text-slate-900">{isEs ? 'Con Capitán' : 'Captained'}</span>
                <span className="text-[11px] text-slate-500 font-semibold">{yacht.specs.crew}</span>
              </div>
            </div>

            {/* DESCRIPCIÓN */}
            <section>
              <h2 className="text-2xl font-black text-slate-900 mb-3">
                {isEs ? 'Acerca de este Yate' : 'About This Yacht'}
              </h2>
              <p className="text-slate-600 leading-relaxed text-base">
                {isEs ? yacht.descriptionEs : yacht.descriptionEn}
              </p>
            </section>

            {/* QUÉ INCLUYE */}
            <section className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6">
              <h2 className="text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
                <Sparkles size={18} className="text-blue-900" />
                {isEs ? 'Incluido a Bordo' : 'Included Onboard'}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 font-medium">
                {(isEs ? yacht.includedEs : yacht.includedEn).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* ESPECIFICACIONES TÉCNICAS (ESTILO SAILO DETAILS) */}
            <section>
              <h2 className="text-xl font-black text-slate-900 mb-4">
                {isEs ? 'Detalles Técnicos' : 'Yacht Details'}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-2xl p-5 text-sm">
                <div>
                  <span className="block text-[11px] font-bold uppercase text-slate-400">
                    {isEs ? 'Astillero' : 'Builder'}
                  </span>
                  <span className="font-bold text-slate-900">{yacht.specs.builder}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase text-slate-400">
                    {isEs ? 'Año' : 'Build Year'}
                  </span>
                  <span className="font-bold text-slate-900">{yacht.specs.year}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase text-slate-400">
                    {isEs ? 'Motores' : 'Engines'}
                  </span>
                  <span className="font-bold text-slate-900">{yacht.specs.engines}</span>
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase text-slate-400">
                    {isEs ? 'Base incluidos' : 'Included Pax'}
                  </span>
                  <span className="font-bold text-slate-900">
                    {yacht.specs.includedGuests} {isEs ? 'personas' : 'guests'}
                  </span>
                </div>
              </div>
            </section>

            {/* AMENIDADES */}
            <section>
              <h2 className="text-xl font-black text-slate-900 mb-4">
                {isEs ? 'Amenidades' : 'Amenities'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {(isEs ? yacht.amenitiesEs : yacht.amenitiesEn).map((am, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700"
                  >
                    {am}
                  </span>
                ))}
              </div>
            </section>

            {/* POLÍTICAS */}
            <section className="border-t border-slate-200 pt-6">
              <h2 className="text-xl font-black text-slate-900 mb-2">
                {isEs ? 'Política de Cancelación' : 'Cancellation Policy'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {isEs ? yacht.cancellationEs : yacht.cancellationEn}
              </p>
            </section>

            {/* MAPA DE MARINA CABO SAN LUCAS */}
            <section className="border-t border-slate-200 pt-6">
              <h2 className="text-xl font-black text-slate-900 mb-3">
                {isEs ? 'Ubicación de Salida' : 'Departure Location'}
              </h2>
              <div className="w-full h-64 rounded-2xl overflow-hidden border border-slate-200">
                <iframe
                  title="Cabo San Lucas Marina"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  src="https://maps.google.com/maps?q=Marina+Cabo+San+Lucas,+Baja+California+Sur&t=&z=14&ie=UTF8&iwloc=&output=embed"
                />
              </div>
            </section>

            {/* FAQS */}
            {yacht.faqs && yacht.faqs.length > 0 && (
              <section className="border-t border-slate-200 pt-6 space-y-4">
                <h2 className="text-xl font-black text-slate-900">
                  {isEs ? 'Preguntas Frecuentes' : 'Frequently Asked Questions'}
                </h2>
                {yacht.faqs.map((f, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                    <h3 className="font-bold text-slate-900 text-sm mb-1">
                      {isEs ? f.qEs : f.qEn}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {isEs ? f.aEs : f.aEn}
                    </p>
                  </div>
                ))}
              </section>
            )}
          </div>

          {/* COLUMNA DERECHA: WIDGET STICKY DE RESERVA (ESTILO SAILO) */}
          <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-[0_15px_50px_rgba(15,23,42,0.08)] space-y-5">
              {/* Precio + Sello de Seguridad */}
              <div className="pb-4 border-b border-slate-100">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                      {isEs ? 'Desde' : 'From'}
                    </span>
                    <span className="text-3xl font-black text-slate-900">
                      ${pricing.base.toLocaleString('en-US')}
                      <span className="text-xs font-bold text-slate-500 ml-1">USD</span>
                    </span>
                  </div>
                  <img src="/pago-tarjetas.png" alt="Payment Methods" className="h-8 w-auto object-contain" />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <img src="/datos-seguros.png" alt="Secure Data" className="h-5 w-auto object-contain" />
                  <span className="text-[11px] font-bold text-slate-600">
                    {isEs ? 'Datos Protegidos · Pago Seguro' : 'Protected Data · Secure Checkout'}
                  </span>
                </div>
              </div>

              {/* Duración / Paquete */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  {isEs ? 'Duración del Chárter' : 'Charter Duration'}
                </label>
                <select
                  value={selectedPkg.id}
                  onChange={(e) => {
                    const found = yacht.packages.find((p) => p.id === e.target.value);
                    if (found) setSelectedPkg(found);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-sm font-bold text-slate-900 outline-none focus:border-slate-900"
                >
                  {yacht.packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isEs ? p.labelEs : p.labelEn} — ${p.price.toLocaleString()} USD
                    </option>
                  ))}
                </select>
              </div>

              {/* Fecha y Hora */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isEs ? 'Fecha *' : 'Date *'}
                  </label>
                  <div className="relative">
                    <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-2 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isEs ? 'Salida' : 'Departure'}
                  </label>
                  <div className="relative">
                    <Clock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <select
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-2 py-2.5 text-xs font-bold text-slate-900 outline-none focus:border-slate-900"
                    >
                      {(yacht.departureTimes || ['09:00 AM', '01:00 PM']).map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Invitados */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {isEs ? 'Número de Invitados' : 'Guests'}
                  </label>
                  <span className="text-[11px] text-slate-500 font-semibold">
                    {isEs
                      ? `Incluye ${yacht.specs.includedGuests} · Máx ${yacht.specs.maxGuests}`
                      : `Includes ${yacht.specs.includedGuests} · Max ${yacht.specs.maxGuests}`}
                  </span>
                </div>
                <input
                  type="number"
                  min={1}
                  max={yacht.specs.maxGuests}
                  value={guests}
                  onChange={(e) =>
                    setGuests(Math.min(yacht.specs.maxGuests, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-black text-slate-900 outline-none focus:border-slate-900"
                />
              </div>

              {/* Add-on Transporte Privado */}
              <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTransfer}
                  onChange={(e) => setIncludeTransfer(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-slate-900"
                />
                <div className="text-xs">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Car size={15} />
                    {isEs ? 'Transporte Privado Redondo (+$140 USD)' : 'Round-Trip Hotel Transfer (+$140 USD)'}
                  </span>
                  <span className="text-slate-500 block mt-0.5">
                    {isEs ? 'Te recogemos y regresamos directo a tu hotel o villa.' : 'Private SUV pickup & drop-off at your resort or villa.'}
                  </span>
                </div>
              </label>

              {includeTransfer && (
                <input
                  type="text"
                  placeholder={isEs ? 'Nombre de tu hotel o villa...' : 'Your hotel or villa name...'}
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-slate-900"
                />
              )}

              {/* Desglose */}
              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{isEs ? 'Tarifa Base Chárter' : 'Base Charter Rate'}</span>
                  <span className="font-bold">${pricing.base.toLocaleString()} USD</span>
                </div>
                {pricing.extraGuests > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {pricing.extraGuests} {isEs ? 'invitados extra' : 'extra guests'}
                    </span>
                    <span className="font-bold">+${pricing.extraCost.toLocaleString()} USD</span>
                  </div>
                )}
                {pricing.transferCost > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>{isEs ? 'Transporte Privado' : 'Private Transfer'}</span>
                    <span className="font-bold">+${pricing.transferCost} USD</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline pt-2 border-t border-slate-100 text-base font-black text-slate-900">
                  <span>Total</span>
                  <span>${pricing.total.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD</span>
                </div>
              </div>

              {/* Botones CTA */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleBookNow}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black py-3.5 rounded-xl text-sm shadow-lg transition active:scale-[0.99]"
                >
                  {isEs ? 'Reservar Chárter Ahora' : 'Reserve Charter Now'}
                </button>
                <a
                  href={`https://wa.me/526121943286?text=${encodeURIComponent(
                    `Hi Cabo Private Transportation! I'm interested in chartering ${yacht.name} (${selectedPkg.labelEn}) for ${guests} guests.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold py-3 rounded-xl text-xs transition"
                >
                  <MessageCircle size={16} className="text-emerald-600" />
                  {isEs ? 'Preguntar por WhatsApp' : 'Message Broker on WhatsApp'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GUÍA SEO ORGÁNICA Y PREGUNTAS FRECUENTES */}
      <YachtSEOExperienceSection yachtKey={yacht.slug} lang={lang} />

      {/* LIGHTBOX DE GALERÍA */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/95 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 px-3.5 py-2 rounded-full bg-white text-slate-900 font-bold text-xs inline-flex items-center gap-1"
          >
            {isEs ? 'Cerrar' : 'Close'} <X size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev - 1 + photos.length) % photos.length);
            }}
            className="absolute left-4 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white"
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
            className="absolute right-4 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white"
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  );
}
