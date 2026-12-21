// src/components/CookieConsentBanner.jsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'cabo_private_cookie_consent_v1';

export default function CookieConsentBanner({ lang = 'en' }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice) => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  const isEs = lang === 'es';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEs ? 'Aviso de Cookies' : 'Cookie Consent'}
      className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-[0_24px_60px_-12px_rgba(15,23,42,0.4)] p-6 text-slate-800">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-900 shrink-0 mt-0.5">
            <Cookie className="w-6 h-6" />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <h4 className="text-base font-extrabold text-slate-900">
                {isEs ? 'Acepta las cookies para continuar' : 'Accept Cookies to Continue'}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {isEs ? (
                  <>
                    En Cabo Private Transportation by Ballard Tours utilizamos cookies esenciales y analíticas para brindarte una mejor experiencia, guardar tus cotizaciones y personalizar tu navegación. Consulta nuestra{' '}
                    <Link
                      href={`/${lang}/privacy-policy`}
                      onClick={() => setVisible(false)}
                      className="underline font-semibold text-slate-900 hover:text-blue-700"
                    >
                      Política de Privacidad
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    At Cabo Private Transportation by Ballard Tours we use essential and analytics cookies to provide a better experience, save your quotes, and personalize your browsing. Read our{' '}
                    <Link
                      href={`/${lang}/privacy-policy`}
                      onClick={() => setVisible(false)}
                      className="underline font-semibold text-slate-900 hover:text-blue-700"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleChoice('accepted')}
                className="flex-1 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition shadow-md cursor-pointer"
              >
                {isEs ? 'Aceptar todas las cookies' : 'Accept All Cookies'}
              </button>
              <button
                type="button"
                onClick={() => handleChoice('essential')}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
              >
                {isEs ? 'Solo esenciales' : 'Essential Only'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
