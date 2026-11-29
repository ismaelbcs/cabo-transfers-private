'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { X, ChevronRight, ChevronLeft, Clock, Users, ShieldCheck, MapPin, Check } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

const WHALE_SHARK_PHOTOS = [
  {
    src: '/swimming-whale-shark-la-paz.webp',
    captionEs: 'Encuentro cercano con el Tiburón Ballena en la Bahía de La Paz',
    captionEn: 'Up-close swim alongside a gentle Whale Shark in La Paz Bay'
  },
  {
    src: '/whale-shark-snorkeling-tour-baja.webp',
    captionEs: 'Snorkel guiado en aguas cristalinas del Mar de Cortés',
    captionEn: 'Guided snorkeling in the crystal-clear waters of the Sea of Cortez'
  },
  {
    src: '/whale-shark-tour-la-paz.webp',
    captionEs: 'Aventura ecológica certificada para familias y grupos',
    captionEn: 'Certified marine sanctuary expedition for families and groups'
  }
];

export default function WhaleSharkCampaignBanner({ lang = 'en' }) {
  const pathname = usePathname();
  const router = useRouter();
  const { setServicioSeleccionado, setReserva, setImagenTourDestacada, setPaso } = useBooking();

  const [isOpen, setIsOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState(0);
  const isEs = lang === 'es';

  // Mostrar el anuncio cada vez que el usuario entra a una URL (excepto en checkout/cart/modify-reservation)
  useEffect(() => {
    if (!pathname) return;
    const isCheckoutFlow =
      pathname.includes('/cart') ||
      pathname.includes('/checkout') ||
      pathname.includes('/modify-reservation');

    if (isCheckoutFlow) {
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 450);

    return () => clearTimeout(timer);
  }, [pathname]);

  // Carrusel suave de las fotos reales de la actividad
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setActivePhoto((prev) => (prev + 1) % WHALE_SHARK_PHOTOS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen]);

  const handleBookNow = (withTransport = false) => {
    setIsOpen(false);
    setServicioSeleccionado('tours');
    setReserva((prev) => ({
      ...prev,
      tourId: 'tiburon_ballena',
      incluirTransporte: withTransport,
      pasajeros: withTransport ? Math.max(prev.pasajeros || 2, 2) : Math.max(prev.pasajeros || 1, 1),
      shoppingStop: false
    }));
    setImagenTourDestacada('swimming-whale-shark-la-paz.webp');
    setPaso(2);

    const targetUrl = `/${lang}/tours/swim-with-whale-sharks-la-paz-cabo#reservar`;
    if (pathname?.includes('/tours/swim-with-whale-sharks-la-paz-cabo')) {
      const el = document.getElementById('reservar');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push(targetUrl);
    }
  };

  if (pathname?.includes('/cart') || pathname?.includes('/checkout')) {
    return null;
  }

  return (
    <>
      {/* BOTÓN FLOTANTE DISCRETO CUANDO EL BANNER ESTÁ CERRADO */}
      {!isOpen && (
        <div className="fixed bottom-5 left-5 z-[85] animate-fade-in">
          <button
            onClick={() => setIsOpen(true)}
            className="group bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.14)] rounded-2xl p-2.5 pr-4 flex items-center gap-3 transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
              <img
                src="/swimming-whale-shark-la-paz.webp"
                alt={isEs ? 'Nado con Tiburón Ballena' : 'Whale Shark Swim'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="text-left">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-blue-700 group-hover:text-blue-300">
                {isEs ? 'Temporada Oficial' : 'Official Season Open'}
              </span>
              <span className="block text-xs sm:text-sm font-black tracking-tight">
                {isEs ? 'Tiburón Ballena · $120 USD' : 'Whale Shark Tour · $120 USD'}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* MODAL / BANNER EDITORIAL DE TEMPORADA DEL TIBURÓN BALLENA */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-[3px] flex items-center justify-center p-3 sm:p-5 animate-fade-in"
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-[2rem] shadow-[0_25px_70px_rgba(15,23,42,0.28)] border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Botón Cerrar */}
            <button
              onClick={() => setIsOpen(false)}
              aria-label={isEs ? 'Cerrar anuncio' : 'Close announcement'}
              className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full bg-white/90 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 flex items-center justify-center shadow-sm transition-colors"
            >
              <X size={18} />
            </button>

            {/* COLUMNA IZQUIERDA: GALERÍA DINÁMICA DE FOTOS DE LA ACTIVIDAD */}
            <div className="lg:col-span-6 relative bg-slate-900 min-h-[260px] sm:min-h-[340px] lg:min-h-[470px] flex flex-col justify-between overflow-hidden">
              {WHALE_SHARK_PHOTOS.map((photo, index) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={isEs ? photo.captionEs : photo.captionEn}
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                    index === activePhoto ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                  }`}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/30 pointer-events-none" />

              {/* Etiqueta superior sobria */}
              <div className="relative z-10 p-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-white/95 text-slate-900 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                  <MapPin size={12} className="text-blue-700" />
                  {isEs ? 'Bahía de La Paz, B.C.S.' : 'La Paz Bay, Baja California Sur'}
                </span>
              </div>

              {/* Controles de fotos y miniaturas en la parte inferior de la imagen */}
              <div className="relative z-10 p-5 space-y-3">
                <p className="text-white/95 text-xs sm:text-sm font-medium leading-snug drop-shadow">
                  {isEs
                    ? WHALE_SHARK_PHOTOS[activePhoto].captionEs
                    : WHALE_SHARK_PHOTOS[activePhoto].captionEn}
                </p>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {WHALE_SHARK_PHOTOS.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() => setActivePhoto(idx)}
                        className={`w-12 h-8 rounded-lg overflow-hidden border-2 transition-all ${
                          idx === activePhoto
                            ? 'border-white scale-105 shadow-md'
                            : 'border-white/30 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img src={photo.src} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) => (prev - 1 + WHALE_SHARK_PHOTOS.length) % WHALE_SHARK_PHOTOS.length)
                      }
                      className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) => (prev + 1) % WHALE_SHARK_PHOTOS.length)
                      }
                      className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: INFORMACIÓN EDITORIAL, PRECIOS Y RESERVA DIRECTA */}
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-white">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-blue-900 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full mb-3">
                  {isEs ? 'Temporada de Tiburón Ballena' : 'Whale Shark Season Special'}
                </div>

                <h2
                  className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {isEs
                    ? 'Nada junto al Tiburón Ballena en el Mar de Cortés'
                    : 'Swim Alongside Wild Whale Sharks in the Sea of Cortez'}
                </h2>

                <p className="text-slate-600 text-sm leading-relaxed mt-2.5 font-medium">
                  {isEs
                    ? 'Vive el encuentro marino más emblemático de Baja California Sur con guías certificados, equipo completo de snorkel, neopreno y embarcación autorizada en La Paz.'
                    : 'Experience Baja California Sur’s most iconic marine encounter with certified bilingual guides, full snorkel gear, wetsuit, and authorized sanctuary boats in La Paz.'}
                </p>

                {/* CAJA DE PRECIO PRINCIPAL ($120 USD SIN TRANSPORTE) */}
                <div className="mt-5 bg-slate-50 border border-slate-200/90 rounded-2xl p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        {isEs ? 'Tarifa Adulto y Niño' : 'Adult & Child Rate'}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {isEs ? 'Reserva desde 1 hasta 1,000 personas' : 'Book from 1 up to 1,000 guests'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">$120</span>
                      <span className="text-xs font-bold text-slate-500 ml-1">
                        {isEs ? 'USD / persona' : 'USD / person'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2.5 pt-2.5 border-t border-slate-200/80 text-[11px] text-slate-500 font-medium leading-snug">
                    {isEs
                      ? '* Aviso: Este precio de $120 USD por persona no incluye transporte terrestre (salida directa desde La Paz). También contamos con opción con transporte privado redondo desde Los Cabos (mínimo 2 personas).'
                      : '* Note: The $120 USD per person rate does not include ground transportation (direct check-in at La Paz). Private round-trip transportation from Los Cabos is also available (2 guests minimum).'}
                  </p>
                </div>

                {/* PUNTOS CLAVE */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs text-slate-700 font-semibold">
                  <div className="flex items-center gap-2">
                    <Check size={15} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Equipo y neopreno incl.' : 'Snorkel gear & wetsuit'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check size={15} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Guía biólogo certificado' : 'Certified marine guide'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={15} className="text-blue-900 shrink-0" />
                    <span>{isEs ? '1 a 1,000 pasajeros' : '1 to 1,000 passengers'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Salidas diarias confirmadas' : 'Daily confirmed departures'}</span>
                  </div>
                </div>
              </div>

              {/* BOTONES DE ACCIÓN */}
              <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleBookNow(false)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-5 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.99]"
                >
                  <span>{isEs ? 'Reservar Actividad ($120 USD)' : 'Book Tour Now ($120 USD)'}</span>
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => handleBookNow(true)}
                  className="sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3.5 px-4 rounded-xl text-xs transition-colors"
                >
                  {isEs ? '+ Con Transporte desde Cabo' : '+ With Cabo Transport'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
