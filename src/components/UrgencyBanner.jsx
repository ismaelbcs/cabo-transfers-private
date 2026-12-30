'use client';

import React, { useEffect, useState } from 'react';
import { Zap, Eye, Flame, X } from 'lucide-react';

export default function UrgencyBanner({ lang = 'es', locationName = '' }) {
  const [dayIndex, setDayIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Usamos el día actual para que sea consistente a lo largo del día
    // pero cambie al día siguiente. 0-6 (Domingo a Sábado)
    setDayIndex(new Date().getDay());
    setMounted(true);
  }, []);

  if (!mounted) return null; // Evitar problemas de hidratación en SSR

  // Definimos los 3 tipos de mensajes/banners
  const banners = [
    {
      // Días 0, 3, 6 (Dom, Mié, Sáb)
      icon: <Zap className="text-yellow-600 fill-yellow-600 shrink-0" size={20} />,
      textES: "Se agota rápido: Solo quedan 2 SUV's disponibles para traslados este fin de semana.",
      textEN: "Selling out fast: Only 2 SUVs left for transfers this weekend.",
      bgClass: "bg-yellow-50 border-yellow-200",
      textClass: "text-yellow-900"
    },
    {
      // Días 1, 4 (Lun, Jue)
      icon: <Eye className="text-blue-600 shrink-0" size={20} />,
      textES: `43 personas están viendo traslados a ${locationName} ahora mismo.`,
      textEN: `43 people are looking at transfers to ${locationName} right now.`,
      bgClass: "bg-blue-50 border-blue-200",
      textClass: "text-blue-900"
    },
    {
      // Días 2, 5 (Mar, Vie)
      icon: <Flame className="text-red-600 fill-red-600 shrink-0" size={20} />,
      textES: "Alta demanda para temporada alta. Asegura tu vehículo hoy.",
      textEN: "High demand for peak season. Secure your vehicle today.",
      bgClass: "bg-red-50 border-red-200",
      textClass: "text-red-900"
    }
  ];

  const activeBannerIndex = dayIndex % 3;
  const activeBanner = banners[activeBannerIndex];

  return (
    <div className="flex flex-col gap-4 mt-0 mb-5">
      {/* Help Banner */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 md:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex flex-col gap-2 flex-1">
          <h3 className="text-sm md:text-base font-black text-slate-900 leading-tight">
            {lang === 'es' ? '¿Necesitas ayuda con tu reserva?' : 'Need help with your booking?'}
          </h3>
          <p className="text-slate-600 text-xs md:text-sm">
            {lang === 'es' ? 'Manda SMS al' : 'Send SMS to'}
            <br className="hidden sm:block" />
            <a 
              href="sms:+526121943286" 
              onClick={() => {
                navigator.clipboard.writeText('+526121943286');
                alert(lang === 'es' ? 'Número copiado: +526121943286' : 'Number copied: +526121943286');
              }}
              className="font-bold text-blue-600 hover:text-blue-800 underline active:scale-95 transition-transform inline-block mt-1 sm:mt-1.5 text-sm md:text-base"
            >
              +52 612 194 3286
            </a>
          </p>
        </div>
        <div className="flex-shrink-0 bg-white p-1.5 rounded-xl border-2 border-slate-100 shadow-sm">
          <img 
            src={lang === 'es' ? '/qr-es.png' : '/qr-en.png'} 
            alt={lang === 'es' ? 'QR de Contacto' : 'Contact QR'} 
            className="w-28 h-28 md:w-36 md:h-36 object-contain rounded-lg"
          />
        </div>
      </div>

      {/* Urgency Banner flotante en la esquina inferior izquierda (junto al letrero del Tiburón Ballena) */}
      {!dismissed && (
        <div className="fixed bottom-[82px] left-4 sm:bottom-[94px] sm:left-5 z-[84] max-w-[270px] sm:max-w-[310px] animate-fade-in">
          <div className={`relative p-2.5 pr-7 sm:p-3 sm:pr-8 rounded-2xl border ${activeBanner.bgClass} flex items-center gap-2.5 shadow-[0_10px_30px_rgba(15,23,42,0.12)]`}>
            {activeBanner.icon}
            <span className={`text-[11px] sm:text-xs font-semibold leading-snug ${activeBanner.textClass}`}>
              {lang === 'es' ? activeBanner.textES : activeBanner.textEN}
            </span>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label={lang === 'es' ? 'Cerrar aviso' : 'Close notice'}
              className="absolute top-1.5 right-1.5 p-1 rounded-full text-slate-500 hover:text-slate-800 hover:bg-black/5 transition-colors"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
