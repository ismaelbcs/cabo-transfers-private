// src/app/[lang]/yachts/la-dolce-vita/page.js
import React from 'react';
import YachtPageTemplate from '../../../../components/YachtPageTemplate';
import { YACHTS_TEMPLATE_CATALOG } from '../../../../data/yachtsTemplateData';

export default async function YachtDetailPage({ params }) {
  const { lang } = await params;
  const yacht = YACHTS_TEMPLATE_CATALOG['la-dolce-vita'];
  return <YachtPageTemplate yacht={yacht} lang={lang || 'en'} />;
}
