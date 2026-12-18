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

  // Cierre automático del anuncio después de 6 segundos
  useEffect(() => {
    if (!isOpen) return;
    const autoCloseTimer = setTimeout(() => {
      setIsOpen(false);
    }, 6000);
    return () => clearTimeout(autoCloseTimer);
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
        <div className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-[85] animate-fade-in">
          <button
            onClick={() => setIsOpen(true)}
            className="group bg-white hover:bg-slate-900 text-slate-900 hover:text-white border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.14)] rounded-2xl p-2 pr-3 sm:p-2.5 sm:pr-4 flex items-center gap-2.5 sm:gap-3 transition-all duration-300"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
              <img
                src="/swimming-whale-shark-la-paz.webp"
                alt={isEs ? 'Nado con Tiburón Ballena' : 'Whale Shark Swim'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="text-left">
              <span className="block text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-blue-700 group-hover:text-blue-300">
                {isEs ? 'Temporada Oficial' : 'Official Season Open'}
              </span>
              <span className="block text-[11px] sm:text-sm font-black tracking-tight">
                {isEs ? 'Tiburón Ballena · $120 USD' : 'Whale Shark Tour · $120 USD'}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* MODAL / BANNER EDITORIAL DE TEMPORADA DEL TIBURÓN BALLENA */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-[3px] flex items-center justify-center p-4 sm:p-5 animate-fade-in"
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[335px] sm:max-w-[440px] lg:max-w-4xl max-h-[86vh] overflow-y-auto lg:overflow-hidden bg-white rounded-3xl lg:rounded-[2rem] shadow-[0_25px_70px_rgba(15,23,42,0.28)] border border-slate-200/80 grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Botón Cerrar: Color rojo de alto contraste y fácil de ver/tocar */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label={isEs ? 'Cerrar anuncio' : 'Close announcement'}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-red-600 hover:bg-red-700 text-white border-2 border-white/95 shadow-[0_6px_20px_rgba(220,38,38,0.45)] transition-all active:scale-95 cursor-pointer"
            >
              <span className="text-[11px] sm:text-xs font-extrabold tracking-wide uppercase">
                {isEs ? 'Cerrar' : 'Close'}
              </span>
              <X size={16} strokeWidth={2.75} className="shrink-0" />
            </button>

            {/* COLUMNA IZQUIERDA: GALERÍA DINÁMICA DE FOTOS DE LA ACTIVIDAD */}
            <div className="lg:col-span-6 relative bg-slate-900 h-[155px] sm:h-[210px] lg:h-auto lg:min-h-[470px] flex flex-col justify-between overflow-hidden">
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

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/35 pointer-events-none" />

              {/* Etiqueta superior sobria */}
              <div className="relative z-10 p-3 sm:p-4 lg:p-5 pr-24 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 bg-white/95 text-slate-900 text-[9px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full shadow-sm">
                  <MapPin size={11} className="text-blue-700 shrink-0" />
                  {isEs ? 'La Paz, B.C.S.' : 'La Paz Bay, B.C.S.'}
                </span>
              </div>

              {/* Controles de fotos y miniaturas en la parte inferior de la imagen */}
              <div className="relative z-10 p-3 sm:p-4 lg:p-5 space-y-2 lg:space-y-3">
                <p className="hidden sm:block text-white/95 text-xs sm:text-sm font-medium leading-snug drop-shadow">
                  {isEs
                    ? WHALE_SHARK_PHOTOS[activePhoto].captionEs
                    : WHALE_SHARK_PHOTOS[activePhoto].captionEn}
                </p>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {WHALE_SHARK_PHOTOS.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() => setActivePhoto(idx)}
                        className={`w-9 h-6 sm:w-12 sm:h-8 rounded-md sm:rounded-lg overflow-hidden border-2 transition-all ${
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
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhoto((prev) => (prev + 1) % WHALE_SHARK_PHOTOS.length)
                      }
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: INFORMACIÓN EDITORIAL, PRECIOS Y RESERVA DIRECTA */}
            <div className="lg:col-span-6 p-4 sm:p-6 lg:p-8 flex flex-col justify-between bg-white">
              <div>
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-blue-900 bg-slate-100 border border-slate-200 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full mb-2 sm:mb-3 lg:mr-24">
                  {isEs ? 'Temporada de Tiburón Ballena' : 'Whale Shark Season Special'}
                </div>

                <h2
                  className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 tracking-tight leading-tight"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {isEs
                    ? 'Nada junto al Tiburón Ballena en el Mar de Cortés'
                    : 'Swim Alongside Wild Whale Sharks in the Sea of Cortez'}
                </h2>

                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-1.5 sm:mt-2.5 font-medium line-clamp-2 sm:line-clamp-none">
                  {isEs
                    ? 'Vive el encuentro marino más emblemático de Baja California Sur con guías certificados, equipo completo de snorkel, neopreno y embarcación autorizada en La Paz.'
                    : 'Experience Baja California Sur’s most iconic marine encounter with certified bilingual guides, full snorkel gear, wetsuit, and authorized sanctuary boats in La Paz.'}
                </p>

                {/* CAJA DE PRECIO PRINCIPAL ($120 USD SIN TRANSPORTE) */}
                <div className="mt-3 sm:mt-5 bg-slate-50 border border-slate-200/90 rounded-2xl p-3 sm:p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                        {isEs ? 'Tarifa Adulto y Niño' : 'Adult & Child Rate'}
                      </span>
                      <span className="text-[11px] sm:text-xs font-semibold text-slate-600">
                        {isEs ? '1 hasta 1,000 personas' : '1 up to 1,000 guests'}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">$120</span>
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500 ml-1">
                        {isEs ? 'USD / pax' : 'USD / pax'}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 pt-2 border-t border-slate-200/80 text-[10px] sm:text-[11px] text-slate-500 font-medium leading-snug">
                    {isEs
                      ? '* Aviso: Tarifa de $120 USD/persona no incluye transporte (salida en La Paz). Transporte redondo desde Cabo disponible (mín. 2 personas).'
                      : '* Note: The $120 USD/person rate excludes ground transport (La Paz check-in). Round-trip Cabo transport available (2 guests min.).'}
                  </p>
                </div>

                {/* PUNTOS CLAVE */}
                <div className="mt-3 sm:mt-4 grid grid-cols-2 gap-1.5 sm:gap-2.5 text-[11px] sm:text-xs text-slate-700 font-semibold">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Check size={14} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Equipo y neopreno' : 'Snorkel gear & wetsuit'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Check size={14} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Guía certificado' : 'Certified guide'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Users size={14} className="text-blue-900 shrink-0" />
                    <span>{isEs ? '1 a 1,000 pasajeros' : '1 to 1,000 guests'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Clock size={14} className="text-blue-900 shrink-0" />
                    <span>{isEs ? 'Salidas diarias' : 'Daily departures'}</span>
                  </div>
                </div>
              </div>

              {/* BOTONES DE ACCIÓN */}
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => handleBookNow(false)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 sm:py-3.5 px-4 sm:px-5 rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.99]"
                >
                  <span>{isEs ? 'Reservar Ahora ($120 USD)' : 'Book Tour Now ($120 USD)'}</span>
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleBookNow(true)}
                  className="sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 sm:py-3.5 px-4 rounded-xl text-xs transition-colors"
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
