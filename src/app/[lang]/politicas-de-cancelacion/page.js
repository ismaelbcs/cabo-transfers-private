// src/app/[lang]/politicas-de-cancelacion/page.js
'use client';

import React, { useEffect, use } from 'react';
import { AlertTriangle, Clock, CalendarX, Plane, CloudRain, Car } from 'lucide-react';

export default function CancellationPolicy({ params }) {
  const resolvedParams = use(params);
  const lang = resolvedParams?.lang || 'en';
  const isEs = lang === 'es';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const content = {
    es: {
      seoTitle: "Políticas de Cancelación | Ballard Tour Services",
      seoDesc: "Políticas de cancelación, reembolsos y modificaciones para los servicios de transportación de Ballard Tours en Los Cabos.",
      title: "Políticas de Cancelación.",
      subtitle: "Transparencia y claridad en tus reservas y reembolsos.",
      intro: "Las presentes Políticas forman parte integral de nuestros Términos y Condiciones. Al recibir un código de confirmación, estas políticas entran en vigor. Nuestro objetivo es ser justos con tu inversión y con el tiempo de nuestros operadores.",
      channelsTitle: "Canales oficiales para cancelaciones:",
      
      tableHeaders: ["Anticipación (Previo al servicio)", "Reembolso", "Penalidad"],
      standardTransfers: {
        title: "Traslados Individuales (1 a 6 Pasajeros)",
        rows: [
          { time: "Más de 48 horas", refund: "100%", penalty: "0%", color: "text-emerald-600" },
          { time: "Entre 24 y 48 horas", refund: "50%", penalty: "50%", color: "text-amber-600" },
          { time: "Menos de 24 horas", refund: "0%", penalty: "100%", color: "text-red-600" },
          { time: "No Show (No presentación)", refund: "0%", penalty: "100%", color: "text-red-600" }
        ]
      },
      groupTransfers: {
        title: "Traslados Grupales (7 a 15 Pasajeros o Vans Completas)",
        rows: [
          { time: "Más de 15 días", refund: "100%", penalty: "0%", color: "text-emerald-600" },
          { time: "Entre 7 y 14 días", refund: "50%", penalty: "50%", color: "text-amber-600" },
          { time: "Menos de 7 días", refund: "0%", penalty: "100%", color: "text-red-600" }
        ]
      },
      specialRules: [
        {
          icon: <Plane size={18} />,
          title: "Vuelos Cancelados o Retrasados",
          text: "Si tu aerolínea cancela o retrasa tu vuelo, reprogramaremos tu servicio sin penalidad (sujeto a disponibilidad y enviando el comprobante de la aerolínea)."
        },
        {
          icon: <CloudRain size={18} />,
          title: "Clima y Fuerza Mayor",
          text: "Alertas oficiales de huracán emitidas por el gobierno permiten cancelación al 100%. Sin embargo, lluvia normal, tráfico o días nublados no generan derecho a reembolso."
        },
        {
          icon: <Clock size={18} />,
          title: "Llegadas Tardías y Tiempos de Espera",
          text: "En el aeropuerto, ofrecemos 60 minutos de gracia tras el aterrizaje. En el hotel/villa, ofrecemos 15 minutos de gracia. Superado este tiempo sin comunicación, el vehículo se retirará y se considerará No Show (sin reembolso)."
        },
        {
          icon: <Car size={18} />,
          title: "Asignación de Vehículos SUV",
          text: "Al reservar un vehículo tipo SUV, la asignación se realiza dentro de la misma categoría ejecutiva (Chevrolet Suburban o Ford Expedition) según disponibilidad operativa, por lo que no se garantiza un modelo específico."
        }
      ],
      refundProcess: {
        title: "Proceso de Reembolsos",
        text: "Los reembolsos aprobados se emiten en un plazo de 5 a 10 días hábiles. Importante: Las comisiones de procesamiento de tarjetas (aprox. 4% al 5% por Stripe/PayPal) no son reembolsables bajo ninguna circunstancia, ya que el procesador no las devuelve."
      },
      waitTimePolicy: {
        badge: "Política de Tiempos de Espera y Cargos por Demora",
        title: "Tiempos de Espera, Tolerancia y Cargos por Demora",
        intro: "Para garantizar la puntualidad y disponibilidad de nuestras unidades, todos los servicios están sujetos a los siguientes tiempos de espera:",
        sections: [
          {
            heading: "1. Servicios con horario de recogida programado",
            paragraphs: [
              "Una vez llegada la hora de recogida confirmada por el cliente, se otorgarán 10 minutos de tolerancia sin costo adicional.",
              "Si transcurridos los 10 minutos el cliente o la persona responsable del grupo solicita más tiempo de espera, se aplicará un cargo adicional de $15 USD por cada bloque de 10 minutos adicionales.",
              "La extensión de espera estará sujeta a la disponibilidad del operador y deberá cumplir con las siguientes condiciones:"
            ],
            bullets: [
              "El cliente o la persona encargada deberá mantener comunicación directa con nuestro equipo o con el chofer.",
              "El cargo adicional deberá liquidarse en el momento, directamente con el chofer, mediante efectivo o tarjeta bancaria (la unidad cuenta con terminal de pago).",
              "Una vez confirmado el pago, el operador podrá continuar esperando, siempre que su disponibilidad lo permita."
            ]
          },
          {
            heading: "2. Falta de comunicación o pago",
            paragraphs: [
              "Si transcurridos los 10 minutos de tolerancia no recibimos respuesta del cliente o de la persona responsable, o si no se realiza el pago correspondiente por la extensión de espera, el operador estará autorizado a retirarse de la ubicación.",
              "En este caso, el servicio se considerará como No Show (no presentación), por lo que no procederá ningún reembolso."
            ],
            bullets: []
          },
          {
            heading: "3. Extensiones de tiempo",
            paragraphs: [
              "El cobro por tiempo adicional no garantiza una espera ilimitada. Cualquier extensión estará sujeta a la disponibilidad del operador y a la programación de los siguientes servicios.",
              "Los cargos por demora se aplican por cada bloque de 10 minutos adicionales y no son acumulables como crédito para otros servicios."
            ],
            bullets: []
          }
        ]
      },
      scheduleModPolicy: {
        badge: "Aplica para: Traslados, Cenas, Golf y Nightlife",
        title: "Modificaciones y Confirmación de Horarios",
        intro: "Para nuestros servicios de traslados, cenas, golf y nightlife se integran las siguientes condiciones de modificación y confirmación de horarios:",
        paragraphs: [
          "Cualquier modificación en el horario originalmente reservado deberá solicitarse con un mínimo de 72 horas de anticipación, de acuerdo con nuestras políticas de reservación.",
          "Sin embargo, entendemos que durante su estancia los planes pueden cambiar, por lo que ofrecemos cierta flexibilidad para confirmar el horario de regreso.",
          "En los servicios que tengan un horario de regreso pendiente por definir, solicitamos que el cliente confirme la hora definitiva con al menos 2 horas de anticipación respecto al horario de recogida deseado.",
          "Una vez confirmada la hora de regreso, esta quedará establecida como horario oficial de recogida y comenzará a aplicarse nuestra política de tiempos de espera."
        ],
        importantTitle: "Importante:",
        importantPoints: [
          "Una vez confirmada la hora de recogida, no se aceptarán modificaciones de último momento que impliquen retrasar nuevamente el servicio.",
          "Si el cliente confirma una hora y posteriormente solicita cambiarla cuando falte menos de 2 horas, la solicitud estará sujeta a disponibilidad y no estará garantizada.",
          "El tiempo de tolerancia comenzará a contar a partir de la última hora de recogida confirmada y aceptada por Ballard Tour Services.",
          "No tenemos inconveniente en realizar servicios que finalicen durante la madrugada, incluso a la 1:00 o 2:00 a. m., siempre que el horario haya sido coordinado previamente y se respeten las condiciones establecidas."
        ]
      },
      highSeason: "Nota de Temporada Alta: Durante el 15 de Diciembre al 5 de Enero y Semana Santa, las cancelaciones con menos de 7 días de anticipación no son reembolsables."
    },
    en: {
      seoTitle: "Cancellation Policy | Ballard Tour Services",
      seoDesc: "Cancellation policies, refunds, and modifications for Ballard Tours transportation services in Los Cabos.",
      title: "Cancellation Policy.",
      subtitle: "Transparency and clarity for your bookings and refunds.",
      intro: "These Policies are an integral part of our Terms and Conditions. Once a confirmation code is issued, these policies take immediate effect. Our goal is to be fair to your investment and our operators' time.",
      channelsTitle: "Official channels for cancellations:",
      
      tableHeaders: ["Notice Required (Prior to service)", "Refund", "Penalty"],
      standardTransfers: {
        title: "Standard Transfers (1 to 6 Passengers)",
        rows: [
          { time: "More than 48 hours", refund: "100%", penalty: "0%", color: "text-emerald-600" },
          { time: "Between 24 and 48 hours", refund: "50%", penalty: "50%", color: "text-amber-600" },
          { time: "Less than 24 hours", refund: "0%", penalty: "100%", color: "text-red-600" },
          { time: "No Show", refund: "0%", penalty: "100%", color: "text-red-600" }
        ]
      },
      groupTransfers: {
        title: "Group Transfers (7 to 15 Passengers or Full Vans)",
        rows: [
          { time: "More than 15 days", refund: "100%", penalty: "0%", color: "text-emerald-600" },
          { time: "Between 7 and 14 days", refund: "50%", penalty: "50%", color: "text-amber-600" },
          { time: "Less than 7 days", refund: "0%", penalty: "100%", color: "text-red-600" }
        ]
      },
      specialRules: [
        {
          icon: <Plane size={18} />,
          title: "Canceled or Delayed Flights",
          text: "If your airline cancels or delays your flight, we will reschedule your service without penalty (subject to availability and upon presentation of airline documentation)."
        },
        {
          icon: <CloudRain size={18} />,
          title: "Weather and Force Majeure",
          text: "Official government-issued hurricane alerts allow for a 100% refund. However, normal rain, heavy traffic, or cloudy days do not qualify for a refund."
        },
        {
          icon: <Clock size={18} />,
          title: "Late Arrivals and Wait Times",
          text: "At the airport, we offer a 60-minute grace period after landing. At hotels/villas, we offer a 15-minute grace period. If this time is exceeded without communication, the vehicle will leave and it will be considered a No Show (no refund)."
        },
        {
          icon: <Car size={18} />,
          title: "SUV Vehicle Assignment",
          text: "When booking an SUV vehicle, assignment is made within the same executive category (Chevrolet Suburban or Ford Expedition) based on operational availability; therefore, a specific model is not guaranteed."
        }
      ],
      refundProcess: {
        title: "Refund Process",
        text: "Approved refunds are processed within 5 to 10 business days. Please note: Credit card processing fees (approx. 4% to 5% by Stripe/PayPal) are strictly non-refundable under any circumstances, as the processor does not return them."
      },
      waitTimePolicy: {
        badge: "Wait Time & Delay Fee Policy",
        title: "Wait Times, Grace Period & Delay Fees",
        intro: "To ensure punctuality and vehicle availability, all services are subject to the following wait-time policy:",
        sections: [
          {
            heading: "1. Services with a scheduled pickup time",
            paragraphs: [
              "Once the client's confirmed pickup time arrives, a 10-minute grace period is provided at no additional charge.",
              "If after 10 minutes the client or group leader requests additional wait time, a fee of $15 USD will apply for each additional 10-minute block.",
              "Any wait-time extension is subject to driver availability and must meet the following conditions:"
            ],
            bullets: [
              "The client or designated person must maintain direct communication with our team or the driver.",
              "The additional fee must be paid immediately, directly to the driver, via cash or bank card (the vehicle is equipped with a payment terminal).",
              "Once payment is confirmed, the driver may continue waiting, provided their schedule allows it."
            ]
          },
          {
            heading: "2. Lack of communication or payment",
            paragraphs: [
              "If after the 10-minute grace period we receive no response from the client or responsible party, or if the corresponding extension fee is not paid, the driver is authorized to leave the pickup location.",
              "In this case, the service will be considered a No Show, and no refund will be issued."
            ],
            bullets: []
          },
          {
            heading: "3. Time extensions",
            paragraphs: [
              "Payment for additional wait time does not guarantee unlimited waiting. Any extension is subject to driver availability and subsequent scheduled services.",
              "Delay fees apply per each additional 10-minute block and cannot be accumulated as credit toward other services."
            ],
            bullets: []
          }
        ]
      },
      scheduleModPolicy: {
        badge: "Applies to: Transfers, Dinners, Golf & Nightlife",
        title: "Schedule Modifications & Pickup Confirmation",
        intro: "For our transfers, dinner transportation, golf, and nightlife services, the following schedule modification and confirmation terms apply:",
        paragraphs: [
          "Any modification to the originally reserved schedule must be requested at least 72 hours in advance, in accordance with our booking policies.",
          "However, we understand that plans can change during your stay, so we offer flexibility when confirming your return pickup time.",
          "For services with a pending return pickup time, we kindly ask the client to confirm the final pickup time at least 2 hours prior to the desired pickup.",
          "Once the return pickup time is confirmed, it becomes the official pickup time and our wait-time policy will apply accordingly."
        ],
        importantTitle: "Important:",
        importantPoints: [
          "Once the pickup time has been confirmed, last-minute modifications that delay the service again will not be accepted.",
          "If the client confirms a pickup time and later requests a change with less than 2 hours' notice, the request will be subject to availability and is not guaranteed.",
          "The grace/wait period will begin counting from the latest pickup time confirmed and accepted by Ballard Tour Services.",
          "We are happy to accommodate services ending late at night, including 1:00 AM or 2:00 AM, provided the schedule has been coordinated in advance and these conditions are respected."
        ]
      },
      highSeason: "Peak Season Note: From December 15th to January 5th and Easter Week, cancellations with less than 7 days notice are entirely non-refundable."
    }
  };

  const t = isEs ? content.es : content.en;

  return (
    <div className="bg-[#fafafa] min-h-screen pb-24 font-sans selection:bg-slate-900 selection:text-white">
      {/* Header Clásico Minimalista */}
      <div className="pt-32 pb-12 px-4 text-center max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 mb-4 tracking-tighter" style={{ letterSpacing: '-0.04em' }}>
          {t.title}
        </h1>
        <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto">
          {t.subtitle}
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 space-y-8">
        
        {/* Intro y Canales */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 p-8 md:p-10">
          <p className="text-slate-600 font-medium leading-relaxed mb-6">
            {t.intro}
          </p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 inline-block w-full">
            <p className="text-slate-900 font-bold mb-2 text-sm">{t.channelsTitle}</p>
            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
              <span className="bg-white px-3 py-1.5 rounded-md border border-slate-200 shadow-sm">WhatsApp: +52 612 194 3286</span>
              <span className="bg-white px-3 py-1.5 rounded-md border border-slate-200 shadow-sm">reservationballard@gmail.com</span>
            </div>
          </div>
        </div>

        {/* Tablas de Tiempos (Estilo Limpio) */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 overflow-hidden">
          {/* Transfer Individuales */}
          <div className="p-8 md:p-10 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6 tracking-tight flex items-center gap-2">
              <Clock size={20} className="text-slate-400" /> {t.standardTransfers.title}
            </h2>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">{t.tableHeaders[0]}</th>
                    <th className="pb-3 font-bold">{t.tableHeaders[1]}</th>
                    <th className="pb-3 font-bold">{t.tableHeaders[2]}</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-slate-700">
                  {t.standardTransfers.rows.map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-50 last:border-0">
                      <td className="py-4">{row.time}</td>
                      <td className={`py-4 font-bold ${row.color}`}>{row.refund}</td>
                      <td className="py-4 text-slate-400">{row.penalty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Transfer Grupales */}
          <div className="p-8 md:p-10 bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-900 mb-6 tracking-tight flex items-center gap-2">
              <CalendarX size={20} className="text-slate-400" /> {t.groupTransfers.title}
            </h2>
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-bold">{t.tableHeaders[0]}</th>
                    <th className="pb-3 font-bold">{t.tableHeaders[1]}</th>
                    <th className="pb-3 font-bold">{t.tableHeaders[2]}</th>
                  </tr>
                </thead>
                <tbody className="font-medium text-slate-700">
                  {t.groupTransfers.rows.map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-100 last:border-0">
                      <td className="py-4">{row.time}</td>
                      <td className={`py-4 font-bold ${row.color}`}>{row.refund}</td>
                      <td className="py-4 text-slate-400">{row.penalty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Reglas Especiales Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.specialRules.map((rule, idx) => (
            <div key={idx} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 p-6">
              <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-900 mb-4 border border-slate-100">
                {rule.icon}
              </div>
              <h3 className="font-bold text-slate-900 mb-2">{rule.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">{rule.text}</p>
            </div>
          ))}
        </div>

        {/* Política de Tiempos de Espera y Cargos por Demora */}
        <div id="tiempos-de-espera" className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 p-8 md:p-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold uppercase tracking-wider">
            <Clock size={13} />
            <span>{t.waitTimePolicy.badge}</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.waitTimePolicy.title}
          </h2>

          <p className="text-slate-600 font-medium text-sm leading-relaxed">
            {t.waitTimePolicy.intro}
          </p>

          <div className="space-y-5">
            {t.waitTimePolicy.sections.map((sec, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <h3 className="text-base font-bold text-slate-900">{sec.heading}</h3>
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm text-slate-600 font-medium leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.bullets.length > 0 && (
                  <ul className="space-y-2 text-sm text-slate-600 font-medium leading-relaxed list-disc pl-5 pt-1">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Política de Modificaciones y Confirmación de Horarios (Traslados, Cenas, Golf y Nightlife) */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 p-8 md:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider">
            <Clock size={13} />
            <span>{t.scheduleModPolicy.badge}</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {t.scheduleModPolicy.title}
          </h2>

          <p className="text-slate-700 font-semibold text-sm leading-relaxed">
            {t.scheduleModPolicy.intro}
          </p>

          <div className="space-y-3 text-slate-600 font-medium text-sm leading-relaxed">
            {t.scheduleModPolicy.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t.scheduleModPolicy.importantTitle}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 font-medium leading-relaxed list-disc pl-5">
              {t.scheduleModPolicy.importantPoints.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Alertas Finales */}
        <div className="bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-200/60 p-8 md:p-10 flex flex-col gap-6">
          
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{t.refundProcess.title}</h3>
            <p className="text-slate-600 font-medium text-sm leading-relaxed">
              {t.refundProcess.text}
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-5 flex items-start gap-4">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={20} />
            <p className="text-amber-900 font-medium text-sm leading-relaxed">
              {t.highSeason}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}