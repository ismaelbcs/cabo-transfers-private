// src/app/[lang]/yachts/[slug]/page.js
'use client';

import React, { use } from 'react';
import Link from 'next/link';
import YachtPageTemplate from '../../../../components/YachtPageTemplate';
import { YACHTS_TEMPLATE_CATALOG } from '../../../../data/yachtsTemplateData';

export default function DynamicYachtPage({ params }) {
  const resolvedParams = use(params);
  const lang = resolvedParams?.lang || 'en';
  const slug = resolvedParams?.slug;

  const yacht = YACHTS_TEMPLATE_CATALOG[slug];

  if (!yacht) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center pt-24">
        <h1 className="text-3xl font-black text-slate-900 mb-3">
          {lang === 'es' ? 'Yate no encontrado' : 'Yacht Not Found'}
        </h1>
        <Link href={`/${lang}/yachts`} className="text-blue-700 font-bold hover:underline">
          {lang === 'es' ? 'Ver flota de yates' : 'Browse Yacht Fleet'}
        </Link>
      </div>
    );
  }

  return <YachtPageTemplate yacht={yacht} lang={lang} />;
}
