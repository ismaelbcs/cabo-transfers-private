// src/app/[lang]/yachts/papillon-9/page.js
import React from 'react';
import YachtPageTemplate from '../../../../components/YachtPageTemplate';
import { YACHTS_TEMPLATE_CATALOG } from '../../../../data/yachtsTemplateData';

export default async function YachtDetailPage({ params }) {
  const { lang } = await params;
  const yacht = YACHTS_TEMPLATE_CATALOG['papillon-9'];
  return <YachtPageTemplate yacht={yacht} lang={lang || 'en'} />;
}
