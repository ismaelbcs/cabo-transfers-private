// src/app/[lang]/cart/page.js
'use client';

import React, { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Trash2, User, Plane, CreditCard, ChevronRight, ChevronLeft,
  ShoppingBag, CheckCircle, Plus, Info, Banknote, Calendar, Mail, Phone, Compass,
  Ticket, Edit3, X
} from 'lucide-react';
import { useCart } from '../../../context/CartContext';
import { useBooking } from '../../../context/BookingContext';
import { toursData } from '../../../data/seoData';
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { doc, setDoc, collection, addDoc, updateDoc, query, where, getDocs } from "firebase/firestore";
import { db } from '../../../firebase';
import { sendEmail } from '../../../utils/sendEmail';
import { obtenerSiguienteFolioCPT } from '../../../utils/reservationCounter';
import PhoneInputWithCountry from '../../../components/PhoneInputWithCountry';

// =========================================================
// HELPER: EXTRAER FECHA PRINCIPAL DE CUALQUIER SERVICIO
// =========================================================
const extraerFechaServicioItem = (item, flightOverride = {}) => {
  return (
    flightOverride?.fechaServicio ||
    flightOverride?.fechaLlegada ||
    item?.flightInfo?.fechaServicio ||
    item?.flightInfo?.fechaLlegada ||
    item?.config?.charterDate ||
    item?.config?.cenaFecha ||
    item?.config?.golfFecha ||
    item?.config?.nightlifeFecha ||
    item?.config?.hotelFecha ||
    item?.config?.fechaTour ||
    item?.config?.fecha ||
    item?.config?.fechaLlegada ||
    item?.detalles?.fecha ||
    item?.fecha ||
    ''
  );
};

const extraerFechaLlegadaItem = (item, flightOverride = {}, cliente = {}) => {
  return (
    flightOverride?.fechaLlegada ||
    cliente?.fechaLlegadaViaje ||
    item?.flightInfo?.fechaLlegada ||
    item?.config?.fechaLlegada ||
    extraerFechaServicioItem(item, flightOverride) ||
    ''
  );
};

const extraerFechaRegresoItem = (item, flightOverride = {}, cliente = {}) => {
  return (
    flightOverride?.fechaSalida ||
    cliente?.fechaRegresoViaje ||
    item?.flightInfo?.fechaSalida ||
    item?.config?.fechaSalida ||
    item?.config?.fechaRegreso ||
    item?.detalles?.fechaRegreso ||
    item?.detalles?.fechaSalida ||
    ''
  );
};

// =========================================================
// HELPER: EXTRAER EXTRAS SOLICITADOS (CAR SEAT, BABY SEAT, BOOSTER, SHOPPING STOP, ETC.)
// =========================================================
const obtenerListaExtras = (item, lang = 'es') => {
  const isEs = lang === 'es';
  const cfg = item?.config || {};
  const detExtras = item?.detalles?.extras || item?.detalles || {};
  const extEsp = item?.extrasEspeciales || {};

  const carSeat = Number(cfg.carSeat ?? detExtras.carSeat ?? extEsp.carSeat ?? item?.carSeat ?? 0);
  const babySeat = Number(cfg.babySeat ?? detExtras.babySeat ?? extEsp.babySeat ?? item?.babySeat ?? 0);
  const boosterSeat = Number(cfg.boosterSeat ?? detExtras.boosterSeat ?? extEsp.boosterSeat ?? item?.boosterSeat ?? 0);
  const shoppingStop = Boolean(cfg.shoppingStop || cfg.paradaCompras || detExtras.shoppingStop || detExtras.paradaCompras || extEsp.shoppingStop || extEsp.paradaCompras || item?.shoppingStop || item?.paradaCompras);
  const rosas = Boolean(cfg.rosas || detExtras.rosas || extEsp.rosas);
  const vino = Boolean(cfg.vino || detExtras.vino || extEsp.vino);
  const vinoEspumoso = Boolean(cfg.vinoEspumoso || detExtras.vinoEspumoso || extEsp.vinoEspumoso);

  const lista = [];
  if (carSeat > 0) lista.push(isEs ? `${carSeat}x Silla de Auto (Car Seat)` : `${carSeat}x Car Seat`);
  if (babySeat > 0) lista.push(isEs ? `${babySeat}x Silla de Bebé (Baby Seat)` : `${babySeat}x Baby Seat`);
  if (boosterSeat > 0) lista.push(isEs ? `${boosterSeat}x Asiento Elevador (Booster Seat)` : `${boosterSeat}x Booster Seat`);
  if (shoppingStop) lista.push(isEs ? `🛒 Parada de Compras (Shopping Stop) (+$30 USD)` : `🛒 Grocery / Shopping Stop (+$30 USD)`);
  if (rosas) lista.push(isEs ? `🌹 Rosas (+$50 USD)` : `🌹 Roses (+$50 USD)`);
  if (vino) lista.push(isEs ? `🍷 Botella de Vino (+$70 USD)` : `🍷 Bottle of Wine (+$70 USD)`);
  if (vinoEspumoso) lista.push(isEs ? `🥂 Vino Espumoso (+$70 USD)` : `🥂 Sparkling Wine (+$70 USD)`);
  if (cfg.tourId === 'tiburon_ballena') {
    if (cfg.incluirTransporte) {
      lista.push(isEs ? `🚐 Transporte Privado Redondo Incluido (Los Cabos ↔ La Paz)` : `🚐 Private Round-Trip Transportation Included (Los Cabos ↔ La Paz)`);
    } else {
      lista.push(isEs ? `📍 Sin Transporte Terrestre ($120 USD/pax - Punto de encuentro: Marina La Paz)` : `📍 Without Ground Transportation ($120 USD/pax - Meeting Point: La Paz Marina)`);
    }
  }
  return lista;
};

// =========================================================
// 1. GENERADOR DE PLANTILLA HTML PARA ADMIN
// =========================================================
const generarHtmlCorreoAdmin = (item, datosCliente, numConfirmacion) => {
  const nombreCliente = `${datosCliente.nombre || ''} ${datosCliente.apellidos || ''}`.trim() || 'N/A';
  const correoCliente = datosCliente.email || 'N/A';
  const rawTelefono = datosCliente.telefono || 'N/A';
  const ladaCliente = datosCliente.lada || '';
  const paisCliente = datosCliente.pais || '';

  // Formato claro de teléfono con LADA y País
  let telefonoCliente = rawTelefono;
  if (rawTelefono !== 'N/A') {
    if (ladaCliente && !rawTelefono.startsWith('+') && !rawTelefono.startsWith(ladaCliente)) {
      telefonoCliente = `${ladaCliente} ${rawTelefono}`;
    }
    if (paisCliente) {
      telefonoCliente = `${telefonoCliente} (${paisCliente})`;
    }
  }
  const metodoPago = datosCliente.paymentMethod === 'paypal' ? 'PayPal (Pagado)' : 'Efectivo al llegar';

  const tipoServicio = item.subtitulo || 'N/A';
  
  // Variables especiales
  let hotelOrigen = 'N/A';
  let destino = 'N/A';
  let paxEspecial = 'N/A';
  let fechaEspecial = 'N/A';
  let horaIdaEspecial = 'N/A';
  let horaRegresoEspecial = 'N/A';
  
  const isAirportTransfer = ['aeropuerto_hotel', 'hotel_aeropuerto', 'redondo'].includes(item.servicio) || item.tipoEspecial === 'transporte';
  const isSpecial = !isAirportTransfer && (['cena', 'golf', 'nightlife', 'hotel', 'hotel-hotel', 'especiales', 'yacht'].includes(item.tipoEspecial) || Boolean(item.detalles));
  
  if (isSpecial) {
     if (item.detalles) {
         hotelOrigen = item.detalles.origen || item.detalles.hotelOrigen || 'N/A';
         if (hotelOrigen !== 'N/A' && hotelOrigen.includes('|')) hotelOrigen = hotelOrigen.split('|')[0];
         destino = item.detalles.embarcacion || item.detalles.campoGolf || item.detalles.restaurante || item.detalles.destino || item.titulo || 'N/A';
         paxEspecial = item.detalles.pasajeros || item.pasajeros || item.config?.guests || item.config?.pasajeros || 'N/A';
         fechaEspecial = extraerFechaServicioItem(item) || 'N/A';
         horaIdaEspecial = item.detalles.horaIda || item.config?.hotelPickupTime || item.horario || 'N/A';
         horaRegresoEspecial = item.detalles.horaRegreso || item.detalles.horaVuelta || item.config?.marinaReturnTime || 'N/A';
     } else if (item.config) {
         hotelOrigen = item.config.transportHotel || item.config.cenaOrigen || item.config.golfOrigen || item.config.nightlifeOrigen || item.config.hotelOrigen || item.config.hotelId || 'N/A';
         if (hotelOrigen !== 'N/A' && hotelOrigen.includes('|')) hotelOrigen = hotelOrigen.split('|')[0];
         
         destino = item.config.yachtName || item.config.cenaRestauranteNombre || item.config.golfLugarNombre || item.config.golfNombre || item.config.nightlifeLugarNombre || item.config.hotelLugarNombre || item.config.hotelNombre || item.config.destino || 'N/A';
         paxEspecial = item.config.guests || item.config.cenaPax || item.config.golfPax || item.config.nightlifePax || item.config.hotelPax || item.config.pasajeros || 'N/A';
         fechaEspecial = extraerFechaServicioItem(item) || 'N/A';
         horaIdaEspecial = item.config.hotelPickupTime || item.config.cenaHora || item.config.golfHora || item.config.nightlifeHora || item.config.hotelHora || item.config.horaLlegada || item.config.horaPickUp || 'N/A';
         horaRegresoEspecial = item.config.marinaReturnTime || item.config.cenaHoraRegreso || item.config.golfHoraRegreso || item.config.nightlifeHoraRegreso || 'N/A';
     }
  }

  // Variables regulares y fechas obligatorias de viaje/servicio
  const hotelDestino = item.config?.hotelId || item.config?.comentarios || 'N/A';
  const pasajeros = item.config?.pasajeros || item.pasajeros || '1';
  const fechaServicioPrincipal = extraerFechaServicioItem(item) || extraerFechaLlegadaItem(item, {}, datosCliente) || 'N/A';
  const fechaLlegada = extraerFechaLlegadaItem(item, {}, datosCliente) || 'N/A';
  const fechaSalida = extraerFechaRegresoItem(item, {}, datosCliente) || 'N/A';
  const aerolineaLlegada = item.flightInfo?.aerolinea ? `${item.flightInfo.aerolinea} (Vuelo: ${item.flightInfo.vuelo || 'N/A'})` : 'N/A';
  const horaLlegada = item.flightInfo?.hora || 'N/A';
  const aerolineaSalida = item.flightInfo?.aerolineaSalida ? `${item.flightInfo.aerolineaSalida} (Vuelo: ${item.flightInfo.vueloSalida || 'N/A'})` : 'N/A';
  const horaSalida = item.flightInfo?.horaSalida || 'N/A';
  const horaPickUp = item.flightInfo?.horaPickUp || 'N/A';

  const extrasList = obtenerListaExtras(item, 'es');
  const extrasRowHTML = extrasList.length > 0 ? `
              <tr>
                <td style="color: #047857; font-size: 14px; font-weight: 800; width: 40%; padding-bottom: 14px; vertical-align: top;">Extras Solicitados:</td>
                <td style="color: #047857; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">
                  ${extrasList.map(ex => `<div style="margin-bottom: 4px; background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 8px; border-radius: 6px; display: inline-block;">+ ${ex}</div>`).join('<br/>')}
                </td>
              </tr>` : '';
  const comentariosItemRowHTML = item.config?.comentarios ? `
              <tr>
                <td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px; vertical-align: top;">Comentarios / Pick-up:</td>
                <td style="color: #1e293b; font-size: 14px; font-weight: 600; font-style: italic; text-align: right; width: 60%; padding-bottom: 14px;">"${item.config.comentarios}"</td>
              </tr>` : '';

  const ladaDigits = (ladaCliente || '').replace(/\D/g, '');
  const telDigits = (rawTelefono !== 'N/A' ? rawTelefono : '').replace(/\D/g, '');
  let wpPhone = telDigits;
  if (ladaDigits && !telDigits.startsWith(ladaDigits)) {
    wpPhone = `${ladaDigits}${telDigits}`;
  }
  const wpLink = wpPhone ? `https://wa.me/${wpPhone}` : '#';
  const hotelAsunto = hotelDestino !== 'N/A' && hotelDestino ? hotelDestino : (destino !== 'N/A' && destino ? destino : (item.titulo || 'Servicio'));
  const mailSubject = `SERVICIO: ${hotelAsunto} - Reserva #${numConfirmacion}`;
  const mailtoLink = correoCliente !== 'N/A' ? `mailto:${correoCliente}?subject=${encodeURIComponent(mailSubject)}` : '#';

  const detallesLogisticosHTML = isSpecial ? `
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Hotel:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${hotelOrigen}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Para donde van:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${destino}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Pax:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${paxEspecial}</td></tr>
              ${extrasRowHTML}
              ${comentariosItemRowHTML}
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha del Servicio / Actividad:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaEspecial}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha de Llegada:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaLlegada}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha de Regreso / Salida:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaSalida}</td></tr>
              <tr><td style="color: #ea580c; font-size: 14px; font-weight: 800; width: 40%; padding-bottom: 14px;">Hora de recogida:</td><td style="color: #ea580c; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${horaIdaEspecial}</td></tr>
              ${horaRegresoEspecial !== 'N/A' && horaRegresoEspecial ? `<tr><td style="color: #ea580c; font-size: 14px; font-weight: 800; width: 40%; padding-bottom: 14px;">Hora de regreso:</td><td style="color: #ea580c; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${horaRegresoEspecial}</td></tr>` : ''}
            </table>
  ` : `
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Hotel / Destino:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${hotelDestino}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Pasajeros Totales:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${pasajeros}</td></tr>
              ${extrasRowHTML}
              ${comentariosItemRowHTML}
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha del Servicio:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaServicioPrincipal}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha de Llegada:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaLlegada}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Aerolínea Llegada:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${aerolineaLlegada}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Hora Llegada Vuelo:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${horaLlegada}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Fecha de Regreso / Salida:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${fechaSalida}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Aerolínea Salida:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${aerolineaSalida}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Hora Salida Vuelo:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${horaSalida}</td></tr>
              <tr><td style="color: #ea580c; font-size: 14px; font-weight: 800; width: 40%; padding-bottom: 14px;">Hora Pick-Up / Servicio:</td><td style="color: #ea580c; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${horaPickUp}</td></tr>
            </table>
  `;

  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 20px; margin: 0;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden;">
        <tr>
          <td style="background-color: #213f8c; padding: 40px 20px; text-align: center;">
            <div style="margin-bottom: 20px;">
              <span style="display: inline-block; background-color: rgba(255,255,255,0.2); color: #ffffff; font-size: 12px; font-weight: bold; letter-spacing: 1px; padding: 6px 16px; border-radius: 9999px;">NOTIFICACIÓN DE WEB</span>
            </div>
            <h1 style="color: #ffffff; margin: 0 0 10px 0; font-size: 28px; font-weight: 900;">¡Nuevo Servicio Recibido!</h1>
            <p style="color: #ffffff; margin: 0; font-size: 16px; opacity: 0.9;">${item.titulo}</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #1e3a8a; font-size: 14px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin: 0 0 20px 0;">INFORMACIÓN GENERAL</h2>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Nº de Confirmación:</td><td style="color: #1e3a8a; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${numConfirmacion}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Tipo de Servicio:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${tipoServicio}</td></tr>
            </table>

            <h2 style="color: #1e3a8a; font-size: 14px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin: 30px 0 20px 0;">DATOS DEL CLIENTE</h2>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 20px;">
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Nombre Completo:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${nombreCliente}</td></tr>
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Teléfono:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${telefonoCliente}</td></tr>
              ${(paisCliente || ladaCliente) ? `<tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">País / LADA:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${paisCliente || 'N/A'}${ladaCliente ? ` (${ladaCliente})` : ''}</td></tr>` : ''}
              <tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Correo Electrónico:</td><td style="color: #2563eb; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px; text-decoration: underline;">${correoCliente}</td></tr>
              ${datosCliente.paypalPayerEmail && datosCliente.paypalPayerEmail !== correoCliente ? `<tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Correo PayPal:</td><td style="color: #2563eb; font-size: 14px; font-weight: 700; text-align: right; width: 60%; padding-bottom: 14px;">${datosCliente.paypalPayerEmail}</td></tr>` : ''}
              ${datosCliente.paypalOrderId ? `<tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">ID Transacción PayPal:</td><td style="color: #059669; font-size: 14px; font-weight: 800; text-align: right; width: 60%; padding-bottom: 14px;">${datosCliente.paypalOrderId}</td></tr>` : ''}
              ${datosCliente.notas ? `<tr><td style="color: #64748b; font-size: 14px; width: 40%; padding-bottom: 14px;">Notas / Comentarios:</td><td style="color: #1e293b; font-size: 14px; font-weight: 600; text-align: right; width: 60%; padding-bottom: 14px;">${datosCliente.notas}</td></tr>` : ''}
            </table>

            <h2 style="color: #1e3a8a; font-size: 14px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin: 30px 0 20px 0;">DETALLES LOGÍSTICOS</h2>
            ${detallesLogisticosHTML}

            <h2 style="color: #1e3a8a; font-size: 14px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; margin: 30px 0 20px 0;">RESUMEN DE PAGO</h2>
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 25px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr><td style="color: #64748b; font-size: 14px; padding-bottom: 15px;">Método de Pago:</td><td style="color: #1e293b; font-size: 14px; font-weight: 700; text-align: right; padding-bottom: 15px;">${metodoPago}</td></tr>
                <tr><td style="color: #1e293b; font-size: 16px; font-weight: 800;">Valor de este servicio:</td><td style="color: #213f8c; font-size: 22px; font-weight: 900; text-align: right;">${(item.precio || 0).toFixed(2)} USD</td></tr>
              </table>
            </div>

            <div style="margin-top: 30px;">
              <a href="${wpLink}" style="display: block; width: 100%; box-sizing: border-box; text-align: center; border: 2px solid #16a34a; background-color: #ffffff; color: #15803d; text-decoration: none; padding: 14px 0; border-radius: 8px; font-weight: bold; font-size: 16px; margin-bottom: 12px;">💬 Contactar por WhatsApp</a>
              <a href="${mailtoLink}" style="display: block; width: 100%; box-sizing: border-box; text-align: center; background-color: #213f8c; color: #ffffff; text-decoration: none; padding: 14px 0; border-radius: 8px; font-weight: bold; font-size: 16px;">✉️ Contactar por Correo Electrónico</a>
            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// =========================================================
// 2. GENERADOR DE PLANTILLA HTML PARA CLIENTE
// =========================================================
const generarHtmlCorreoCliente = (item, datosCliente, numConfirmacion, lang) => {
  const isEs = lang === 'es';
  const nombreCliente = `${datosCliente.nombre || ''} ${datosCliente.apellidos || ''}`.trim() || (isEs ? 'Pasajero' : 'Passenger');
  const metodoPago = datosCliente.paymentMethod === 'paypal' ? (isEs ? 'PayPal (Pagado)' : 'PayPal (Paid)') : (isEs ? 'Efectivo al llegar' : 'Cash on arrival');
  const telefonoClienteDisplay = datosCliente.telefono
    ? `${datosCliente.lada ? `${datosCliente.lada} ` : ''}${datosCliente.telefono}${datosCliente.pais ? ` (${datosCliente.pais})` : ''}`
    : '';

  const esRedondo =
    item.servicio === 'redondo' ||
    (item.titulo && /redondo|round\s*trip/i.test(item.titulo)) ||
    (item.subtitulo && /redondo|round\s*trip/i.test(item.subtitulo));

  const hotel = item.config?.hotelId || item.config?.transportHotel || item.extrasEspeciales?.hotelOrigen || item.extrasEspeciales?.cenaOrigen || item.extrasEspeciales?.golfOrigen || item.extrasEspeciales?.nightlifeOrigen || 'N/A';
  const pasajeros = item.config?.guests || item.config?.pasajeros || item.extrasEspeciales?.cenaPax || item.extrasEspeciales?.hotelPax || item.extrasEspeciales?.golfPax || item.extrasEspeciales?.nightlifePax || item.config?.hhPax || 'N/A';

  const fechaServicio = extraerFechaServicioItem(item) || extraerFechaLlegadaItem(item, {}, datosCliente) || 'N/A';
  const fechaLlegadaCliente = extraerFechaLlegadaItem(item, {}, datosCliente) || 'N/A';
  const fechaRegreso = extraerFechaRegresoItem(item, {}, datosCliente) || 'N/A';

  const pickup = 
    item.flightInfo?.horaPickUp || 
    item.flightInfo?.hora || 
    item.config?.hotelPickupTime || 
    item.extrasEspeciales?.cenaHora || 
    item.extrasEspeciales?.hotelHora || 
    item.extrasEspeciales?.golfHora || 
    item.extrasEspeciales?.nightlifeHora || 
    item.config?.hhHora || 
    item.config?.horaPickUp || 
    item.config?.hora || 
    item.config?.horaLlegada || 
    'N/A';

  const aerolineaLlegada = item.flightInfo?.aerolinea ? `${item.flightInfo.aerolinea}${item.flightInfo.vuelo ? ` (${item.flightInfo.vuelo})` : ''}${item.flightInfo.hora ? ` - ${item.flightInfo.hora}` : ''}` : '';
  const aerolineaSalida = item.flightInfo?.aerolineaSalida ? `${item.flightInfo.aerolineaSalida}${item.flightInfo.vueloSalida ? ` (${item.flightInfo.vueloSalida})` : ''}${item.flightInfo.horaSalida ? ` - ${item.flightInfo.horaSalida}` : ''}` : '';
  const extrasClienteList = obtenerListaExtras(item, lang);

  let bgStyle = `background-color: #1e3a8a;`;
  let badgeText = isEs ? 'Confirmación Oficial' : 'Official Confirmation';
  let headerText = isEs ? `
    <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">¡Gracias por reservar con nosotros!</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">${item.titulo || 'N/A'}</p>
  ` : `
    <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">Thank you for booking with us!</h1>
    <p style="margin: 5px 0 0 0; opacity: 0.9; font-size: 15px;">${item.titulo || 'N/A'}</p>
  `;

  let baseUrl = 'https://www.caboprivateairporttransfers.com';
  let bgImg = baseUrl + '/private-transportation-sjd-airport-los-cabos-luxury.webp';
  if (item.servicio === 'tours') bgImg = baseUrl + '/snorkeling-espiritu-santo-island-baja.webp';
  else if (item.tipoEspecial === 'cena') bgImg = baseUrl + '/generic-restaurant-logo.webp';
  else if (item.tipoEspecial === 'golf') bgImg = baseUrl + '/golf-pacifico-hero.webp';
  else if (item.tipoEspecial === 'nightlife') bgImg = baseUrl + '/nightlife_email.webp';
  else if (item.tipoEspecial === 'hotel') bgImg = baseUrl + '/hotel_to_hotel_email.webp';

  bgStyle = `background: linear-gradient(to bottom, rgba(30,58,138,0.7), rgba(30,58,138,0.85)), url('${bgImg}') center/cover no-repeat;`;

    headerText = isEs ? `
      <span style="font-size: 14px; font-weight: 500; opacity: 0.9;">Gracias por reservar con nosotros tu producto de</span><br/>
      <span style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; display: inline-block; margin-top: 5px;">${item.titulo}</span>
    ` : `
      <span style="font-size: 14px; font-weight: 500; opacity: 0.9;">Thank you for booking with us your</span><br/>
      <span style="font-size: 26px; font-weight: 900; letter-spacing: -0.5px; display: inline-block; margin-top: 5px;">${item.titulo}</span>
    `;

  const linkModificacion = `https://www.caboprivateairporttransfers.com/${lang}/modify-reservation?id=${numConfirmacion}`;
  const linkWhatsApp = `mailto:reservationballard@gmail.com?subject=Modify Reservation ${numConfirmacion}`;

  const greeting = isEs ? `Hola <strong>${nombreCliente}</strong>,` : `Hello <strong>${nombreCliente}</strong>,`;
  const mainDesc = isEs
    ? 'Hemos recibido tu solicitud y tu transporte/experiencia en Los Cabos está asegurado. Aquí tienes los detalles de este servicio:'
    : 'We have received your request and your transportation/experience in Los Cabos is secured. Here are the details for this service:';

  const summaryTitle = isEs ? 'Resumen del Servicio' : 'Service Summary';
  const labelConfirm = isEs ? 'N° de Confirmación:' : 'Confirmation N°:';
  const labelService = isEs ? 'Servicio:' : 'Service:';
  const labelPax = isEs ? 'Pasajeros:' : 'Passengers:';
  const labelFechaServicio = isEs ? 'Fecha del Servicio:' : 'Service Date:';
  const labelFechaRegreso = isEs ? 'Fecha de Regreso:' : 'Return Date:';
  const labelPickup = isEs ? 'Hora Sugerida/Pick-Up:' : 'Suggested Pick-Up Time:';
  const labelMethod = isEs ? 'Método de Pago:' : 'Payment Method:';
  const btnModify = isEs ? '✏️ Modificar mi Reserva' : '✏️ Modify My Booking';
  const btnChat = isEs ? '💬 Chat con el Proveedor' : '💬 Chat with Provider';
  const footerText = isEs
    ? 'Ballard Tours Los Cabos<br/>Si necesitas asistencia urgente, responde a este correo.'
    : 'Ballard Tours Los Cabos<br/>If you need urgent assistance, please reply to this email.';

  return `
    <div style="font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 30px 15px; color: #1e293b; display: block; width: 100%; box-sizing: border-box;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #e2e8f0;">
        <div style="${bgStyle} padding: 40px 30px; text-align: center; color: #ffffff;">
          <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.2); backdrop-filter: blur(4px); color: #ffffff; padding: 6px 14px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px;">${badgeText}</span><br/>
          ${headerText}
        </div>
        <div style="padding: 30px;">
          <p style="font-size: 16px; margin-top: 0; color: #334155;">${greeting}</p>
          <p style="font-size: 15px; color: #64748b; line-height: 1.5; margin-bottom: 25px;">${mainDesc}</p>
          
          <h2 style="font-size: 14px; font-weight: 700; color: #1e3a8a; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 15px 0; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px;">${summaryTitle}</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
            <tbody>
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelConfirm}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #1e3a8a; width: 60%; text-align: right;">${numConfirmacion}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelService}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${item.subtitulo || 'N/A'}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelPax}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${pasajeros}</td>
              </tr>
              ${extrasClienteList.length > 0 ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #047857; font-weight: 700; width: 40%; vertical-align: top;">${isEs ? 'Extras Incluidos:' : 'Requested Extras:'}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 700; color: #047857; width: 60%; text-align: right;">${extrasClienteList.map(ex => `+ ${ex}`).join('<br/>')}</td>
              </tr>` : ''}
              ${fechaServicio !== 'N/A' && fechaServicio ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelFechaServicio}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${fechaServicio}</td>
              </tr>` : ''}
              ${fechaLlegadaCliente !== 'N/A' && fechaLlegadaCliente ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${isEs ? 'Fecha de Llegada:' : 'Arrival Date:'}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${fechaLlegadaCliente}</td>
              </tr>` : ''}
              ${fechaRegreso !== 'N/A' && fechaRegreso ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelFechaRegreso}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${fechaRegreso}</td>
              </tr>` : ''}
              ${aerolineaLlegada ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${isEs ? 'Vuelo de Llegada:' : 'Arrival Flight:'}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${aerolineaLlegada}</td>
              </tr>` : ''}
              ${aerolineaSalida ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${isEs ? 'Vuelo de Salida / Regreso:' : 'Return / Departure Flight:'}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${aerolineaSalida}</td>
              </tr>` : ''}
              ${pickup !== 'N/A' && pickup ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${labelPickup}</td>
                <td style="padding: 10px 0; font-size: 15px; font-weight: 900; color: #ea580c; width: 60%; text-align: right;">${pickup}</td>
              </tr>` : ''}
              ${telefonoClienteDisplay ? `<tr style="border-bottom: 1px solid #f8fafc;">
                <td style="padding: 10px 0; font-size: 14px; color: #64748b; width: 40%;">${isEs ? 'Teléfono / WhatsApp:' : 'Phone / WhatsApp:'}</td>
                <td style="padding: 10px 0; font-size: 14px; font-weight: 600; color: #1e293b; width: 60%; text-align: right;">${telefonoClienteDisplay}</td>
              </tr>` : ''}
            </tbody>
          </table>

          <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; border: 1px solid #e2e8f0; margin-bottom: 30px;">
            <table style="width: 100%; border-collapse: collapse;">
              <tbody>
                <tr>
                  <td style="font-size: 14px; color: #64748b;">${labelMethod}</td>
                  <td style="font-size: 14px; font-weight: 600; text-align: right;">${metodoPago}</td>
                </tr>
                <tr>
                  <td style="font-size: 16px; font-weight: 700; padding-top: 10px; color: #1e293b;">Total:</td>
                  <td style="font-size: 20px; font-weight: 700; text-align: right; padding-top: 10px; color: #1e3a8a;">$${(item.precio || 0).toFixed(2)} USD</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style="text-align: center; margin-top: 20px;">
            <a href="${linkModificacion}" style="display: block; background-color: #1e3a8a; color: #ffffff; text-decoration: none; padding: 14px 20px; border-radius: 8px; font-weight: bold; margin-bottom: 12px; box-shadow: 0 4px 6px rgba(30,58,138,0.2);">
              ${btnModify}
            </a>
            <a href="${linkWhatsApp}" target="_blank" style="display: block; background-color: #ffffff; color: #059669; border: 2px solid #059669; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: bold;">
              ${btnChat}
            </a>
          </div>

          <p style="text-align: center; font-size: 12px; color: #94a3b8; margin-top: 30px; line-height: 1.5;">
            ${footerText}
          </p>
        </div>
      </div>
    </div>
  `;
};

export default function CheckoutPage({ params }) {
  const resolvedParams = use(params);
  const lang = resolvedParams?.lang || 'en';
  const isEs = lang === 'es';

  const router = useRouter();

  const { combo = [], vaciarCombo, eliminarDelCombo } = useCart();
  const { appliedPromo, currentUser, handleLogout } = useBooking();

  const [isSuccess, setIsSuccess] = useState(false);
  const [numConfirmacion, setNumConfirmacion] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('step') === '2') {
        setStep(2);
      }
    }
  }, []);
  // Estados para el Modal de Promociones
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  // Formulario con estados dinámicos para salida y llegada
  const [formData, setFormData] = useState({
    nombre: '', apellidos: '', email: '', telefono: '',
    lada: isEs ? '+52' : '+1',
    pais: isEs ? 'México' : 'United States',
    paisCode: isEs ? 'MX' : 'US',
    fechaLlegadaViaje: '',
    fechaRegresoViaje: '',
    notas: '', paymentMethod: 'paypal'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const [vuelosData, setVuelosData] = useState({});

  // FUSIÓN: Asignamos el vuelo basado en el índice
  const handleVueloChange = (idx, campo, valor) => {
    setVuelosData(prev => ({
      ...prev,
      [idx]: {
        ...(prev[idx] || {}),
        [campo]: valor
      }
    }));
  };

  const [cuponesAplicados, setCuponesAplicados] = useState([]);

  // Prellenar automáticamente Fecha de Llegada y Fecha de Regreso si algún servicio del carrito ya las trae
  useEffect(() => {
    if (!combo || combo.length === 0) return;
    setFormData((prev) => {
      let llegadaDetectada = prev.fechaLlegadaViaje;
      let regresoDetectado = prev.fechaRegresoViaje;

      for (let i = 0; i < combo.length; i++) {
        const it = combo[i];
        const v = vuelosData[i] || {};
        if (!llegadaDetectada) {
          llegadaDetectada = v.fechaLlegada || it?.config?.fechaLlegada || extraerFechaServicioItem(it, v) || '';
        }
        if (!regresoDetectado) {
          regresoDetectado = v.fechaSalida || it?.config?.fechaSalida || it?.config?.fechaRegreso || it?.detalles?.fechaRegreso || '';
        }
      }

      if (llegadaDetectada === prev.fechaLlegadaViaje && regresoDetectado === prev.fechaRegresoViaje) {
        return prev;
      }
      return {
        ...prev,
        fechaLlegadaViaje: llegadaDetectada,
        fechaRegresoViaje: regresoDetectado
      };
    });
  }, [combo, vuelosData]);

  useEffect(() => {
    window.scrollTo(0, 0);

    const cargarCupones = () => {
      const guardados = localStorage.getItem('cabo_cupones');
      if (guardados) {
        try {
          const parsed = JSON.parse(guardados);
          setCuponesAplicados(Array.isArray(parsed) ? parsed : [parsed]);
        } catch (error) {
          setCuponesAplicados([]);
        }
      } else {
        setCuponesAplicados([]);
      }
    };

    cargarCupones();
    window.addEventListener('focus', cargarCupones);
    window.addEventListener('storage', cargarCupones);
    const interval = setInterval(cargarCupones, 1000);

    return () => {
      window.removeEventListener('focus', cargarCupones);
      window.removeEventListener('storage', cargarCupones);
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (isSuccess) {
      window.scrollTo(0, 0);
    }
  }, [isSuccess]);

  // =========================================================
  // 🔥 LÓGICA DE VALIDACIÓN DE CÓDIGOS
  // =========================================================
  const aplicarCodigo = async () => {
    if (!promoInput) {
      setPromoError(isEs ? 'Ingresa un código.' : 'Enter a code.');
      return;
    }
    setIsValidatingPromo(true);
    setPromoError('');
    const codigoLimpio = promoInput.trim().toUpperCase();

    if (cuponesAplicados.some(c => c.codigo === codigoLimpio || c.codigoChofer === codigoLimpio)) {
      setPromoError(isEs ? 'Este código ya está aplicado.' : 'Code is already applied.');
      setIsValidatingPromo(false);
      return;
    }

    try {
      let cuponValido = null;
      const qResena = query(collection(db, "cupones"), where("codigo", "==", codigoLimpio));
      const snapResena = await getDocs(qResena);

      if (!snapResena.empty) {
        const data = snapResena.docs[0].data();
        if (data.utilizado) {
          setPromoError(isEs ? 'Este cupón ya fue utilizado.' : 'This coupon has already been used.');
          setIsValidatingPromo(false);
          return;
        }
        cuponValido = { tipo: 'resena', codigo: codigoLimpio, descuento: data.descuento || 10 };
      } else {
        const qChofer = query(collection(db, "codigos_descuento"), where("codigo", "==", codigoLimpio));
        const snapChofer = await getDocs(qChofer);

        if (!snapChofer.empty) {
          const data = snapChofer.docs[0].data();
          cuponValido = {
            tipo: 'chofer',
            codigo: codigoLimpio,
            descuento: data.descuento || 10,
            choferCorreo: data.correo || data.CORREO || 'N/A',
            nombreChofer: data.nombre || 'Chofer'
          };
        }
      }

      if (cuponValido) {
        const nuevosCupones = [...cuponesAplicados, cuponValido];
        setCuponesAplicados(nuevosCupones);
        localStorage.setItem('cabo_cupones', JSON.stringify(nuevosCupones));
        setShowPromoModal(false);
        setPromoInput('');
      } else {
        setPromoError(isEs ? 'Código inválido o no existe.' : 'Invalid code or does not exist.');
      }
    } catch (error) {
      setPromoError(isEs ? 'Error de conexión. Intenta de nuevo.' : 'Connection error. Try again.');
    }
    setIsValidatingPromo(false);
  };

  const removerCupon = (codigo) => {
    const nuevos = cuponesAplicados.filter(c => c.codigo !== codigo && c.codigoChofer !== codigo);
    setCuponesAplicados(nuevos);
    localStorage.setItem('cabo_cupones', JSON.stringify(nuevos));
  };

  // =========================================================
  // 🧮 LÓGICA DE MATEMÁTICAS CON CUPONES INCLUIDOS
  // =========================================================
  const subtotal = combo?.reduce((acc, item) => acc + (item.precio || 0), 0) || 0;

  const esAgencia = currentUser?.role === 'agency';
  const descuentoAgenciaPorcentaje = esAgencia ? (Number(currentUser?.descuento) || 20) : 0;

  const descuentoPorcentajePromo = appliedPromo ? Number(appliedPromo.porcentaje_descuento || appliedPromo.descuento || 0) : 0;
  const cuponesDescuento = cuponesAplicados.reduce((acc, c) => acc + (Number(c.descuento) || 10), 0);

  // Si es agencia, toma su descuento del 20%. Si no, toma la suma de los cupones que haya escrito.
  const descuentoPorcentaje = esAgencia ? descuentoAgenciaPorcentaje : (descuentoPorcentajePromo + cuponesDescuento);
  const cantidadDescontada = subtotal * (descuentoPorcentaje / 100);
  const granTotalFinal = Math.max(0, subtotal - cantidadDescontada);

  const hasAnyDiscount = appliedPromo || cuponesAplicados.length > 0;
  const effectiveArrivalDate =
    formData.fechaLlegadaViaje ||
    combo.map((it, idx) => extraerFechaLlegadaItem(it, vuelosData[idx], formData)).find(Boolean) ||
    '';
  const effectiveReturnDate =
    formData.fechaRegresoViaje ||
    combo.map((it, idx) => extraerFechaRegresoItem(it, vuelosData[idx], formData)).find(Boolean) ||
    '';
  const allItemsHaveServiceDate = combo.every((it, idx) =>
    Boolean(extraerFechaServicioItem(it, vuelosData[idx]) || effectiveArrivalDate)
  );
  const isFormValid =
    formData.nombre.trim() !== '' &&
    formData.email.trim() !== '' &&
    effectiveArrivalDate.trim() !== '' &&
    effectiveReturnDate.trim() !== '' &&
    allItemsHaveServiceDate;

  // Ref sincronizado en cada render para evitar closures congelados dentro de PayPalButtons
  const latestCartStateRef = useRef({
    formData,
    vuelosData,
    combo,
    subtotal,
    descuentoPorcentaje,
    granTotalFinal,
    cuponesAplicados
  });
  latestCartStateRef.current = {
    formData,
    vuelosData,
    combo,
    subtotal,
    descuentoPorcentaje,
    granTotalFinal,
    cuponesAplicados
  };

  const procesarConfirmacion = async (detallesPago = null, metodoOverride = null) => {
    setIsProcessing(true);

    const current = latestCartStateRef.current;
    const currentFormData = current.formData || formData;
    const currentVuelosData = current.vuelosData || vuelosData;
    const currentCombo = (current.combo && current.combo.length > 0) ? current.combo : combo;
    const currentSubtotal = current.subtotal ?? subtotal;
    const currentDescuentoPorcentaje = current.descuentoPorcentaje ?? descuentoPorcentaje;
    const currentGranTotalFinal = current.granTotalFinal ?? granTotalFinal;
    const currentCuponesAplicados = current.cuponesAplicados || cuponesAplicados;

    const metodoReal = metodoOverride || currentFormData.paymentMethod;
    const nuevoNumConfirmacion = await obtenerSiguienteFolioCPT();

    // Respaldo automático de datos del pagador desde PayPal (details.payer)
    const paypalOrderId = detallesPago?.id || '';
    const paypalPayerEmail = detallesPago?.payer?.email_address || '';
    const paypalGivenName = detallesPago?.payer?.name?.given_name || '';
    const paypalSurname = detallesPago?.payer?.name?.surname || '';
    const paypalAmount =
      detallesPago?.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value ||
      detallesPago?.purchase_units?.[0]?.amount?.value ||
      '';

    const emailFinalCliente = (currentFormData.email || '').trim() || paypalPayerEmail;
    const nombreFinalCliente = (currentFormData.nombre || '').trim() || paypalGivenName || 'Cliente PayPal';
    const apellidosFinalCliente = (currentFormData.apellidos || '').trim() || paypalSurname || '';

    const llegadaGlobal =
      currentFormData.fechaLlegadaViaje ||
      (currentCombo || []).map((it, idx) => extraerFechaLlegadaItem(it, currentVuelosData[idx], currentFormData)).find(Boolean) ||
      '';
    const regresoGlobal =
      currentFormData.fechaRegresoViaje ||
      (currentCombo || []).map((it, idx) => extraerFechaRegresoItem(it, currentVuelosData[idx], currentFormData)).find(Boolean) ||
      '';

    const datosFinalesCliente = {
      ...currentFormData,
      nombre: nombreFinalCliente,
      apellidos: apellidosFinalCliente,
      email: emailFinalCliente,
      fechaLlegadaViaje: llegadaGlobal,
      fechaRegresoViaje: regresoGlobal,
      paymentMethod: metodoReal,
      ...(paypalOrderId ? { paypalOrderId } : {}),
      ...(paypalPayerEmail ? { paypalPayerEmail } : {}),
      ...(paypalAmount ? { paypalAmount } : {})
    };

    // FUSIÓN: Asignamos el vuelo y fechas de llegada/regreso/servicio en base al índice
    let comboFinalConVuelos = (currentCombo || []).map((item, idx) => {
      const v = currentVuelosData[idx] || {};
      const fServicio = extraerFechaServicioItem(item, v) || llegadaGlobal;
      const fLlegada = v.fechaLlegada || item.flightInfo?.fechaLlegada || item.config?.fechaLlegada || llegadaGlobal || fServicio;
      const fSalida = v.fechaSalida || item.flightInfo?.fechaSalida || item.config?.fechaSalida || item.config?.fechaRegreso || regresoGlobal;

      return {
        ...item,
        extrasSolicitados: obtenerListaExtras(item, 'es'),
        config: {
          ...(item.config || {}),
          fechaLlegada: item.config?.fechaLlegada || fLlegada,
          fechaSalida: item.config?.fechaSalida || fSalida,
          fechaServicio: fServicio
        },
        flightInfo: {
          ...(item.flightInfo || {}),
          ...v,
          fechaServicio: fServicio,
          fechaLlegada: fLlegada,
          fechaSalida: fSalida
        }
      };
    });

    if (comboFinalConVuelos.length === 0) {
      comboFinalConVuelos = [{
        id: `paypal-${Date.now()}`,
        titulo: 'PAGO RECIBIDO VÍA PAYPAL',
        subtitulo: paypalOrderId ? `Transacción PayPal #${paypalOrderId}` : 'Reserva Pagada en Web',
        precio: Number(paypalAmount || currentGranTotalFinal || 0),
        config: {},
        flightInfo: currentVuelosData[0] || {}
      }];
    }

    try {
      // 1️⃣ PRIORIDAD #1: ENVIAR CORREOS CON AWAIT ANTES DE QUE CUALQUIER ESCRITURA EN FIRESTORE PUEDA FALLAR
      let index = 1;
      for (const item of comboFinalConVuelos) {
        const docIdCliente = `${nuevoNumConfirmacion}_cliente_${index}`;
        const subjectCliente = isEs ? `Confirmación de Reserva: ${item.titulo} - Ballard Tours` : `Booking Confirmation: ${item.titulo} - Ballard Tours`;
        const htmlCliente = generarHtmlCorreoCliente(item, datosFinalesCliente, nuevoNumConfirmacion, lang);

        const docIdAdmin = `${nuevoNumConfirmacion}_admin_${index}`;
        const subjectAdmin = `🚨 SERVICIO: ${item.titulo} - ${datosFinalesCliente.nombre} (${nuevoNumConfirmacion})`;
        const htmlAdmin = generarHtmlCorreoAdmin(item, datosFinalesCliente, nuevoNumConfirmacion);

        // Envío directo inmediato al Administrador (CON AWAIT)
        try {
          await sendEmail({
            to: "reservationballard@gmail.com",
            subject: subjectAdmin,
            html: htmlAdmin
          });
        } catch (errMailAdmin) {
          console.error("Error enviando correo admin:", errMailAdmin);
        }

        // Envío directo inmediato al Cliente (CON AWAIT)
        if (emailFinalCliente) {
          try {
            await sendEmail({
              to: emailFinalCliente,
              subject: subjectCliente,
              html: htmlCliente
            });
          } catch (errMailCliente) {
            console.error("Error enviando correo cliente:", errMailCliente);
          }
        }

        // Respaldo en colección "correos" de Firestore (protegido individualmente)
        try {
          await setDoc(doc(db, "correos", docIdAdmin), {
            to: "reservationballard@gmail.com",
            message: {
              subject: subjectAdmin,
              html: htmlAdmin
            }
          });
          if (emailFinalCliente) {
            await setDoc(doc(db, "correos", docIdCliente), {
              to: emailFinalCliente,
              message: {
                subject: subjectCliente,
                html: htmlCliente
              }
            });
          }
        } catch (errFirestoreCorreo) {
          console.error("Error guardando respaldo de correo en Firestore:", errFirestoreCorreo);
        }

        index++;
      }

      // 2️⃣ GUARDAR RESERVA EN FIRESTORE (Sanitizado contra valores undefined)
      try {
        const reservaPayload = JSON.parse(JSON.stringify({
          numeroConfirmacion: nuevoNumConfirmacion,
          idioma: lang,
          estado: metodoReal === 'paypal' ? "Pagado (PayPal)" : "Pendiente (Efectivo)",
          cliente: datosFinalesCliente,
          servicios: comboFinalConVuelos,
          subtotal: currentSubtotal,
          total: Number(paypalAmount || currentGranTotalFinal || 0),
          totalPagado: Number(paypalAmount || currentGranTotalFinal || 0),
          descuentoAplicado: currentDescuentoPorcentaje,
          cupones: currentCuponesAplicados.map(c => c.codigo || c.codigoChofer || 'CUPON'),
          paypalOrderId: paypalOrderId || null,
          fechaCreacion: new Date().toISOString(),
          fecha: new Date().toISOString()
        }));
        await setDoc(doc(db, "reservas", nuevoNumConfirmacion), reservaPayload);
      } catch (errFirestoreReserva) {
        console.error("Error guardando reserva en Firestore:", errFirestoreReserva);
      }

      for (const cupon of currentCuponesAplicados) {
        try {
          if (cupon.tipo === 'resena') {
            const docCuponRef = doc(db, "cupones", cupon.codigo);
            await updateDoc(docCuponRef, { utilizado: true, fechaUso: new Date().toISOString() });
          }
          if (cupon.tipo === 'chofer') {
            await addDoc(collection(db, "comisiones_choferes"), {
              codigoChofer: cupon.codigo || cupon.codigoChofer || 'CUPON',
              choferCorreo: cupon.choferCorreo || 'N/A',
              numeroConfirmacion: nuevoNumConfirmacion,
              clienteNombre: `${datosFinalesCliente.nombre} ${datosFinalesCliente.apellidos}`.trim(),
              montoTotalReserva: currentGranTotalFinal,
              fechaUso: new Date().toISOString()
            });

            if (emailFinalCliente) {
              const docIdCuponUsado = `${emailFinalCliente.toLowerCase()}_${cupon.codigo || cupon.codigoChofer}`;
              await setDoc(doc(db, "cupones_usados", docIdCuponUsado), {
                correo: emailFinalCliente.toLowerCase(),
                codigo: cupon.codigo || cupon.codigoChofer,
                fechaUso: new Date().toISOString()
              });
            }
          }
        } catch (errCupon) {
          console.error("Error procesando cupón:", errCupon);
        }
      }

      localStorage.removeItem('cabo_cupones');
      setNumConfirmacion(nuevoNumConfirmacion);
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
      console.error("Error al procesar reserva:", error);
      alert(isEs ? "Hubo un error al procesar tu reserva." : "There was an error processing your booking.");
    } finally {
      setIsProcessing(false);
    }
  };

  const t = {
    titleCart: isEs ? "Mi Combo" : "My Combo",
    empty: isEs ? "Tu combo está vacío." : "Your combo is empty.",
    backHome: isEs ? "Volver al inicio" : "Back to home",
    remove: isEs ? "Eliminar" : "Remove",
    crossSell: isEs ? "Completa tu experiencia" : "Complete your experience",
    totalCombo: isEs ? "Total del Combo" : "Combo Total",
    proceed: isEs ? "Proceder al Checkout" : "Proceed to Checkout",
    step1: isEs ? "Servicio" : "Service",
    step2: isEs ? "Detalles" : "Details",
    step3: isEs ? "Información" : "Information",
    step4: isEs ? "Confirmación" : "Confirmation",
    titularTitle: isEs ? "Información del Titular" : "Cardholder Information",
    name: isEs ? "Nombre(s) *" : "First Name *",
    lastName: isEs ? "Apellidos" : "Last Name",
    email: isEs ? "Correo Electrónico *" : "Email Address *",
    phone: isEs ? "Teléfono" : "Phone Number",
    flightTitle: isEs ? "Información de Llegada" : "Arrival Information",
    arrivalFlight: isEs ? "Vuelo Llegada (SJD)" : "Arrival Flight (SJD Airport)",
    airline: isEs ? "Aerolínea" : "Airline",
    flightNo: isEs ? "No. de Vuelo" : "Flight No.",
    arrivalTime: isEs ? "Hora Aterrizaje" : "Arrival Time",
    reviewPay: isEs ? "Revisar y Pagar" : "Review and Pay",
    confirmTitle: isEs ? "Confirmación de Reserva" : "Booking Confirmation",
    paxLabel: isEs ? "Pasajero" : "Passenger",
    taxesInc: isEs ? "Impuestos incluidos" : "Taxes included",
    payTotal: isEs ? "Total a Pagar" : "Total to Pay",
    finalize: isEs ? "Finalizar Reserva" : "Complete Booking",
    processing: isEs ? "Procesando..." : "Processing...",
    errorForm: isEs ? "Llena Nombre, Correo, Fecha de Llegada, Fecha de Regreso y Fecha del Servicio para continuar" : "Please fill in Name, Email, Arrival Date, Return Date, and Service Date to continue",
    paymentMethodTitle: isEs ? "Método de Pago" : "Payment Method",
    paypalOptionTitle: "PayPal / Credit Card",
    paypalOptionDesc: isEs ? "Pago seguro" : "Secure payment",
    cashOptionTitle: isEs ? "Pago en Efectivo" : "Cash Payment",
    cashOptionDesc: isEs ? "Paga a tu llegada" : "Pay upon arrival",
    confirmCashBtn: isEs ? "Confirmar Reserva" : "Confirm Booking"
  };

  const renderStepper = () => (
    <div className="flex items-center justify-between w-full max-w-2xl mx-auto mb-12 px-4 relative">
      <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200 -z-10 -translate-y-1/2"></div>
      {[{ num: 1, label: t.step1, active: true }, { num: 2, label: t.step2, active: step >= 2 }, { num: 3, label: t.step3, active: step >= 3 }, { num: 4, label: t.step4, active: step >= 4 }].map((s, i) => (
        <div key={i} className="flex flex-col items-center bg-slate-50 px-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-2 transition-colors ${s.active ? 'bg-blue-600 text-white shadow-md' : 'bg-white border-2 border-slate-200 text-slate-400'}`}>
            {s.active && step > s.num ? <CheckCircle size={16} /> : s.num}
          </div>
          <span className={`text-[10px] uppercase tracking-widest font-bold ${s.active ? 'text-blue-900' : 'text-slate-400'}`}>{s.label}</span>
        </div>
      ))}
    </div>
  );

  return (
    <PayPalScriptProvider options={{ "client-id": "Af_QMaiYhnkVGklhDJbI7gdNcNsgSTCyQG5GfsR0uxD3QEs-XSDIX7tBw3M6TWDkxljqn8jLfpS2CyxF", currency: "USD" }}>
      <div className="min-h-screen bg-slate-50 font-sans selection:bg-slate-900 selection:text-white pt-32 pb-24 relative">

        {/* ========================================================= */}
        {/* MODAL DE CÓDIGOS DE DESCUENTO NATIVO */}
        {/* ========================================================= */}
        {showPromoModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl relative animate-fade-in">
              <button onClick={() => setShowPromoModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 transition-colors p-2"><X size={20} /></button>
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4"><Ticket size={24} /></div>
              <h3 className="text-xl font-black text-slate-900 mb-2">{isEs ? 'Ingresar Código' : 'Enter Code'}</h3>
              <p className="text-sm text-slate-500 mb-6">{isEs ? 'Ingresa tu cupón de reseña o código de chofer.' : 'Enter your review coupon or driver code.'}</p>

              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Ej. CABO10"
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-4 font-black text-slate-900 focus:border-blue-600 focus:ring-0 outline-none text-center tracking-widest text-lg transition-colors"
              />

              {promoError && <p className="text-red-500 text-xs font-bold mt-3 text-center">{promoError}</p>}

              <button
                onClick={aplicarCodigo}
                disabled={isValidatingPromo || !promoInput}
                className="w-full mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isValidatingPromo ? (isEs ? 'Validando...' : 'Validating...') : (isEs ? 'Aplicar Descuento' : 'Apply Discount')}
              </button>
            </div>
          </div>
        )}

        {isProcessing && (
          <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-[9998] flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-900 mb-4"></div>
            <p className="font-bold text-blue-900 text-lg">{t.processing}</p>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4">
          {step === 1 && (
            <div className="animate-fade-in w-full max-w-6xl mx-auto">
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-8 flex items-center gap-3 tracking-tighter">
                <ShoppingBag className="text-blue-600" size={32} /> {t.titleCart}
              </h1>
              {combo.length === 0 ? (
                <div className="bg-white rounded-[2rem] p-12 text-center border border-slate-200/60 shadow-sm">
                  <p className="text-slate-500 mb-6 font-medium text-lg">{t.empty}</p>
                  <button onClick={() => router.push(`/${lang}`)} className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
                    <ChevronLeft size={18} /> {t.backHome}
                  </button>
                </div>
              ) : (
                <div className="space-y-12">
                  <div className="bg-white rounded-[2rem] border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
                    {combo.map((item, idx) => (
                      <div key={item.id || idx} className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 last:border-0 relative overflow-hidden group">
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600"></div>
                        <div className="flex-1 pl-4">
                          <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-2">{item.titulo}</h3>
                          <p className="text-slate-500 font-medium text-sm mb-2">{item.subtitulo}</p>
                          {obtenerListaExtras(item, lang).length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-3">
                              {obtenerListaExtras(item, lang).map((ex, i) => (
                                <span key={i} className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                                  + {ex}
                                </span>
                              ))}
                            </div>
                          )}
                          <p className="text-2xl font-black text-slate-900 tracking-tighter">${(item.precio || 0).toFixed(2)}</p>
                        </div>
                        <button onClick={() => eliminarDelCombo && eliminarDelCombo(item.id)} className="text-red-400 hover:text-red-600 transition-colors p-2 bg-red-50 hover:bg-red-100 rounded-xl"><Trash2 size={20} /></button>
                      </div>
                    ))}
                  </div>

                  <div className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-4 md:p-6 shadow-[0_-10px_30px_rgb(0,0,0,0.05)] z-40">
                    <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="text-center sm:text-left">
                        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">{t.totalCombo}</p>
                        <div className="flex items-end gap-2">
                          <p className="text-4xl font-black text-slate-900 leading-none tracking-tighter">${(granTotalFinal || 0).toFixed(2)}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase pb-1.5">{t.taxesInc}</p>
                        </div>
                      </div>
                      <button onClick={() => { setStep(2); window.scrollTo(0, 0); }} className="w-full sm:w-auto bg-slate-900 text-white px-8 py-4 rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-slate-900/20 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center">
                        {t.proceed} <ChevronRight size={18} className="ml-2" />
                      </button>
                    </div>
                  </div>
                  <div className="h-24"></div>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="animate-fade-in w-full">
              {renderStepper()}
              <div className="flex flex-col lg:flex-row gap-8">

                {/* COLUMNA IZQUIERDA FORMULARIO */}
                <div className="flex-1 space-y-8">

                  {/* DATOS DEL TITULAR */}
                  <div className="bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2 tracking-tight"><User className="text-blue-600" size={24} /> {t.titularTitle}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">{t.name}</label>
                        <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} className={`w-full p-4 border rounded-xl outline-none text-slate-900 font-bold ${formData.nombre ? 'bg-slate-50 border-slate-300' : 'bg-red-50/50 border-red-200'}`} />
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">{t.lastName}</label>
                        <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} className="w-full p-4 bg-slate-50 border border-slate-300 rounded-xl outline-none text-slate-900 font-bold" />
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">{t.email}</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full pl-12 pr-4 py-4 border rounded-xl outline-none text-slate-900 font-bold ${formData.email ? 'bg-slate-50 border-slate-300' : 'bg-red-50/50 border-red-200'}`} />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">{t.phone}</label>
                        <PhoneInputWithCountry
                          value={formData.telefono}
                          onChange={handleChange}
                          selectedCountry={formData.paisCode}
                          onCountryChange={(c) => {
                            setFormData(prev => ({
                              ...prev,
                              lada: c.dialCode,
                              pais: isEs ? c.nameEs : c.name,
                              paisCode: c.code
                            }));
                          }}
                          isEs={isEs}
                        />
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">
                          {isEs ? 'Fecha de Llegada a Los Cabos *' : 'Arrival Date in Los Cabos *'}
                        </label>
                        <input
                          type="date"
                          name="fechaLlegadaViaje"
                          required
                          value={effectiveArrivalDate}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({ ...prev, fechaLlegadaViaje: val }));
                            combo.forEach((it, i) => {
                              if (it.servicio === 'aeropuerto_hotel' || it.servicio === 'redondo') {
                                handleVueloChange(i, 'fechaLlegada', val);
                              }
                            });
                          }}
                          className={`w-full p-4 border rounded-xl outline-none text-slate-900 font-bold ${effectiveArrivalDate ? 'bg-slate-50 border-slate-300' : 'bg-red-50/50 border-red-200'}`}
                        />
                      </div>
                      <div className="flex flex-col">
                        <label className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-2 block">
                          {isEs ? 'Fecha de Regreso / Salida *' : 'Return / Departure Date *'}
                        </label>
                        <input
                          type="date"
                          name="fechaRegresoViaje"
                          required
                          value={effectiveReturnDate}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFormData((prev) => ({ ...prev, fechaRegresoViaje: val }));
                            combo.forEach((it, i) => {
                              if (it.servicio === 'hotel_aeropuerto' || it.servicio === 'redondo') {
                                handleVueloChange(i, 'fechaSalida', val);
                              }
                            });
                          }}
                          className={`w-full p-4 border rounded-xl outline-none text-slate-900 font-bold ${effectiveReturnDate ? 'bg-slate-50 border-slate-300' : 'bg-red-50/50 border-red-200'}`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* ========================================================= */}
                  {/* INFORMACIÓN DE VUELOS (DINÁMICO BASADO EN EL CARRITO) */}
                  {/* ========================================================= */}

                  {combo.map((item, idx) => {
                    const esLlegada = item.servicio === 'aeropuerto_hotel';
                    const esSalida = item.servicio === 'hotel_aeropuerto';
                    const esRedondo = item.servicio === 'redondo';

                    if (!esLlegada && !esSalida && !esRedondo) {
                      const fechaItemActual = extraerFechaServicioItem(item, vuelosData[idx]);
                      return (
                        <div key={idx} className="bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mt-6 animate-fade-in">
                          <h3 className="text-base font-black text-[#0f285e] mb-3 flex items-center gap-2 tracking-tight">
                            <Calendar className="text-blue-600" size={20} /> {item.titulo}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                            <div className="flex flex-col">
                              <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest mb-1.5">
                                {isEs ? 'Fecha del Servicio / Actividad / Yate *' : 'Service / Activity / Yacht Date *'}
                              </label>
                              <input
                                type="date"
                                required
                                value={fechaItemActual}
                                onChange={(e) => handleVueloChange(idx, 'fechaServicio', e.target.value)}
                                className={`w-full p-3.5 border rounded-xl outline-none text-slate-900 font-bold text-sm ${fechaItemActual ? 'bg-slate-50 border-slate-300' : 'bg-red-50/50 border-red-200'}`}
                              />
                            </div>
                            <p className="text-xs text-slate-500 font-medium">
                              {item.subtitulo}
                            </p>
                          </div>
                        </div>
                      );
                    }

                    // 1. Extraemos el hotel y armamos la etiqueta exacta
                    const hotelNombre = item.config?.hotelId || item.config?.hotel || item.extrasEspeciales?.hotelOrigen || '';

                    // Armamos el texto uniendo Titulo - Hotel - Subtitulo (Vehículo)
                    let tagParts = [];
                    if (item.titulo) tagParts.push(item.titulo);
                    if (hotelNombre) tagParts.push(hotelNombre);
                    if (item.subtitulo) tagParts.push(item.subtitulo);

                    const tagText = tagParts.join(' - ');

                    return (
                      <div key={idx} className="bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mt-8 animate-fade-in">
                        <h2 className="text-xl font-black text-[#0f285e] mb-4 flex items-center gap-2 tracking-tight">
                          <Plane className="text-blue-600" size={24} /> {isEs ? 'Información de Vuelos' : 'Flight Information'}
                        </h2>

                        {/* ETIQUETA GRIS EXACTAMENTE COMO EN LA IMAGEN */}
                        <div className="inline-block bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg mb-6">
                          <span className="text-[13px] font-medium text-slate-500">{tagText}</span>
                        </div>

                        {/* VUELO DE LLEGADA */}
                        {(esLlegada || esRedondo) && (
                          <div className="bg-[#f4f8ff] border border-blue-100/60 rounded-2xl p-6 mb-5 last:mb-0">
                            <h3 className="text-sm font-bold text-[#1e3a8a] flex items-center gap-2 mb-4">
                              <Plane className="rotate-90 text-blue-600" size={18} /> {isEs ? 'Vuelo de Llegada al Aeropuerto (SJD)' : 'Arrival Flight to Airport (SJD)'}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Fecha de Llegada' : 'Arrival Date'}</label>
                                <input type="date" value={vuelosData[idx]?.fechaLlegada ?? item.config?.fechaLlegada ?? ''} onChange={(e) => handleVueloChange(idx, 'fechaLlegada', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Aerolínea' : 'Airline'}</label>
                                <input type="text" value={vuelosData[idx]?.aerolinea || ''} onChange={(e) => handleVueloChange(idx, 'aerolinea', e.target.value)} placeholder={isEs ? "Ej. American Airlines" : "E.g. American Airlines"} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'No. de Vuelo' : 'Flight No.'}</label>
                                <input type="text" value={vuelosData[idx]?.vuelo || ''} onChange={(e) => handleVueloChange(idx, 'vuelo', e.target.value)} placeholder={isEs ? "Ej. AA1234" : "E.g. AA1234"} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Hora de Aterrizaje' : 'Arrival Time'}</label>
                                <input type="time" value={vuelosData[idx]?.hora || ''} onChange={(e) => handleVueloChange(idx, 'hora', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* VUELO DE SALIDA + HORA DE PICK-UP */}
                        {(esSalida || esRedondo) && (
                          <div className="bg-[#fff9f0] border border-amber-100/60 rounded-2xl p-6 mb-5 last:mb-0">
                            <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2 mb-4">
                              <Plane className="-rotate-45 text-amber-600" size={18} /> {isEs ? 'Vuelo de Salida desde Aeropuerto (SJD)' : 'Departure Flight from Airport (SJD)'}
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Fecha de Salida' : 'Departure Date'}</label>
                                <input type="date" value={vuelosData[idx]?.fechaSalida ?? item.config?.fechaSalida ?? item.config?.fechaRegreso ?? ''} onChange={(e) => handleVueloChange(idx, 'fechaSalida', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Aerolínea' : 'Airline'}</label>
                                <input type="text" value={vuelosData[idx]?.aerolineaSalida || ''} onChange={(e) => handleVueloChange(idx, 'aerolineaSalida', e.target.value)} placeholder={isEs ? "Ej. Delta" : "E.g. Delta"} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'No. de Vuelo' : 'Flight No.'}</label>
                                <input type="text" value={vuelosData[idx]?.vueloSalida || ''} onChange={(e) => handleVueloChange(idx, 'vueloSalida', e.target.value)} placeholder={isEs ? "Ej. DL5678" : "E.g. DL5678"} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                              <div className="flex flex-col">
                                <label className="text-[12px] font-semibold text-slate-700 mb-1.5">{isEs ? 'Hora de Despegue' : 'Departure Time'}</label>
                                <input type="time" value={vuelosData[idx]?.horaSalida || ''} onChange={(e) => handleVueloChange(idx, 'horaSalida', e.target.value)} className="w-full p-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-600/20 focus:border-amber-600 text-slate-700 font-medium text-sm transition-all shadow-sm" />
                              </div>
                            </div>

                            {/* BLOQUE: HORA DE RECOGIDA (PICK-UP) */}
                            <div className="bg-white p-4 rounded-xl border border-amber-200/60 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
                              <div className="flex-1">
                                <p className="text-[13px] font-bold text-slate-800">{isEs ? 'Hora de Pick-up sugerida' : 'Suggested Pick-up Time'}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                                  {isEs ? 'Te recomendamos estar listos 3 horas antes de tu vuelo. El chofer te contactará para confirmar.' : 'We recommend being ready 3 hours before your flight. The driver will contact you to confirm.'}
                                </p>
                              </div>
                              <input
                                type="time"
                                value={vuelosData[idx]?.horaPickUp || ''}
                                onChange={(e) => handleVueloChange(idx, 'horaPickUp', e.target.value)}
                                className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-700 font-bold transition-all shadow-sm"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* ========================================================= */}
                  {/* CAJA DE COMENTARIOS INDEPENDIENTE Y SEPARADA */}
                  {/* ========================================================= */}
                  <div className="bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] mt-8 mb-8">
                    <div className="flex flex-col">
                      <label className="text-[12px] font-bold text-[#0f285e] mb-2 block tracking-wide">
                        {isEs ? 'Comentarios / Instrucciones / Hotel' : 'Comments / Resort / Instructions'}
                      </label>
                      <textarea name="notas" rows="3" value={formData.notas} onChange={handleChange} placeholder={isEs ? "¿Algo más que debamos saber?" : "Anything else we should know?"} className="w-full p-4 bg-white shadow-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 text-slate-700 font-medium transition-all"></textarea>
                    </div>
                  </div>
                </div>

                {/* COLUMNA DERECHA CARRITO */}
                <div className="w-full lg:w-[400px] shrink-0">
                  <div className="bg-slate-950 rounded-[2rem] p-8 text-white sticky top-32 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-800">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 border-b border-slate-800 pb-4 tracking-tight"><ShoppingBag size={20} className="text-blue-500" /> {t.totalCombo}</h3>

                    <div className="space-y-6 mb-8 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                      {combo.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-start border-b border-slate-800 pb-4">
                          <div className="pr-4">
                            <p className="font-bold text-sm tracking-tight mb-1">{item.titulo}</p>
                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-relaxed">{item.subtitulo}</p>
                            {obtenerListaExtras(item, lang).length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {obtenerListaExtras(item, lang).map((ex, i) => (
                                  <span key={i} className="text-[10px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-800 px-2 py-0.5 rounded">
                                    + {ex}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <p className="font-black text-blue-400">${(item.precio || 0).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-4">
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Subtotal</p>
                        <p className="font-bold">${(subtotal || 0).toFixed(2)}</p>
                      </div>

                      <div className="mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <div className="flex justify-between items-center mb-3">
                          <span className="flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase text-slate-400"><Ticket size={14} className="text-emerald-400" /> {isEs ? "CÓDIGO / CUPÓN" : "CODE"}</span>

                          <button onClick={() => setShowPromoModal(true)} className="text-[10px] font-bold text-blue-400 flex items-center gap-1 hover:underline transition-all">
                            <Edit3 size={12} /> {isEs ? "Añadir / Editar" : "Add"}
                          </button>
                        </div>

                        {esAgencia ? (
                      <div className="flex flex-col gap-2 mt-2">
                        <div className="flex justify-between items-center">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded bg-blue-600 text-white tracking-widest">
                            {isEs ? 'DESCUENTO ESPECIAL' : 'SPECIAL DISCOUNT'}
                            <button onClick={() => { if(handleLogout) handleLogout(); window.location.reload(); }} className="ml-2 underline hover:text-red-300">
                              (Quitar)
                            </button>
                          </span>
                          <span className="font-bold text-emerald-400 text-sm">
                            -${cantidadDescontada.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    ) : hasAnyDiscount ? (
                          <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-slate-800/50">
                            {appliedPromo && (
                              <div className="flex justify-between items-center">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300">
                                  {appliedPromo.codigo || appliedPromo.code || (isEs ? "PROMO WEB" : "WEB PROMO")}
                                </span>
                                <span className="font-bold text-emerald-400 text-sm">
                                  -${(subtotal * (descuentoPorcentajePromo / 100)).toFixed(2)}
                                </span>
                              </div>
                            )}

                            {cuponesAplicados.map((c, i) => {
                              const cantidadDescontadaCupon = subtotal * ((Number(c.descuento) || 10) / 100);
                              return (
                                <div key={i} className="flex justify-between items-center">
                                  <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300">
                                      {c.codigo || c.codigoChofer || (isEs ? 'CUPÓN CHOFER' : 'DRIVER CODE')}
                                    </span>
                                    <button onClick={() => removerCupon(c.codigo || c.codigoChofer)} className="text-slate-500 hover:text-red-400 transition-colors">
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                  <span className="font-bold text-emerald-400 text-sm">
                                    -${cantidadDescontadaCupon.toFixed(2)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-2">
                            <button onClick={() => setShowPromoModal(true)} className="text-[11px] text-slate-400 font-bold hover:text-white transition-colors underline decoration-slate-600 underline-offset-4">
                              {isEs ? "Añadir código de descuento o chofer" : "Add discount or driver code"}
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-end mt-4">
                        <div>
                          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{t.payTotal}</p>
                          <p className="text-[10px] text-slate-500 mb-0 font-medium">{t.taxesInc}</p>
                        </div>
                        <p className="text-4xl font-black tracking-tighter">${(granTotalFinal || 0).toFixed(2)}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                      <button onClick={() => { setStep(1); window.scrollTo(0, 0); }} className="px-4 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition flex items-center justify-center font-bold active:scale-95"><ChevronLeft size={20} /></button>
                      <button onClick={() => { if (isFormValid) { setStep(3); window.scrollTo(0, 0); } else { alert(t.errorForm); } }} className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center transition-all text-sm tracking-wide ${isFormValid ? 'bg-white text-slate-900 hover:bg-slate-100 active:scale-95' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                        {t.reviewPay} <ChevronRight size={18} className="ml-2" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-fade-in w-full">
              {renderStepper()}
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1">
                  <div className="bg-white border border-slate-200/60 rounded-[2rem] p-6 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                    <h2 className="text-2xl font-black text-slate-900 mb-8 border-b border-slate-100 pb-4 tracking-tight uppercase">{t.confirmTitle}</h2>
                    <div className="space-y-4">
                      {formData.paymentMethod === 'paypal' && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 relative z-0 min-h-[150px]">
                          <PayPalButtons
                            style={{ layout: "vertical", shape: "rect", color: "gold" }}
                            forceReRender={[granTotalFinal, formData.paymentMethod]}
                            createOrder={(data, actions) => {
                              const montoActual = (latestCartStateRef.current?.granTotalFinal ?? granTotalFinal) || 0;
                              return actions.order.create({ purchase_units: [{ amount: { value: montoActual.toFixed(2) } }] });
                            }}
                            onApprove={(data, actions) => actions.order.capture().then((details) => procesarConfirmacion(details, 'paypal'))}
                            onError={(err) => {
                              console.error("PayPal Cart Error:", err);
                              alert(isEs ? "Error al procesar pago." : "Payment error.");
                            }}
                          />
                        </div>
                      )}
                      {formData.paymentMethod === 'efectivo' && (
                        <button onClick={() => procesarConfirmacion(null, 'efectivo')} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black py-4 rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-lg">
                          <CheckCircle size={24} /> {t.confirmCashBtn}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-[400px] shrink-0">
                  <div className="bg-slate-950 rounded-[2rem] p-8 text-white sticky top-32 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-800">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 border-b border-slate-800 pb-4 tracking-tight"><CreditCard size={20} className="text-emerald-400" /> {t.paymentMethodTitle}</h3>

                    <div className="space-y-4 mb-8">
                      <div onClick={() => setFormData({ ...formData, paymentMethod: 'paypal' })} className={`flex items-start gap-4 p-5 rounded-2xl cursor-pointer border-2 transition-all ${formData.paymentMethod === 'paypal' ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-900 border-slate-800'}`}>
                        <div className="mt-0.5"><div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'paypal' ? 'border-blue-500' : 'border-slate-500'}`}>{formData.paymentMethod === 'paypal' && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}</div></div>
                        <div className="flex-1"><span className="font-black text-base block mb-1 text-white">{t.paypalOptionTitle}</span></div>
                      </div>

                      <div onClick={() => setFormData({ ...formData, paymentMethod: 'efectivo' })} className={`flex items-start gap-4 p-5 rounded-2xl cursor-pointer border-2 transition-all ${formData.paymentMethod === 'efectivo' ? 'bg-emerald-500/10 border-emerald-500' : 'bg-slate-900 border-slate-800'}`}>
                        <div className="mt-0.5"><div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'efectivo' ? 'border-emerald-500' : 'border-slate-500'}`}>{formData.paymentMethod === 'efectivo' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}</div></div>
                        <div className="flex-1"><span className="font-black text-base block mb-1 text-white">{t.cashOptionTitle}</span></div>
                      </div>
                    </div>

                    <div className="mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      <div className="flex justify-between items-center mb-3">
                        <span className="flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase text-slate-400"><Ticket size={14} className="text-emerald-400" /> {isEs ? "CÓDIGO / CUPÓN" : "CODE / COUPON"}</span>
                        <button onClick={() => setShowPromoModal(true)} className="text-[10px] font-bold text-blue-400 flex items-center gap-1 hover:underline transition-all">
                          <Edit3 size={12} /> {isEs ? "Añadir / Editar" : "Add"}
                        </button>
                      </div>

                      {hasAnyDiscount && (
                        <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-slate-800/50">
                          {cuponesAplicados.map((c, i) => {
                            const cantidadDescontadaCupon = subtotal * ((Number(c.descuento) || 10) / 100);
                            return (
                              <div key={i} className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded bg-slate-800 text-slate-300">
                                    {c.codigo || c.codigoChofer || (isEs ? 'CUPÓN CHOFER' : 'DRIVER CODE')}
                                  </span>
                                  <button onClick={() => removerCupon(c.codigo || c.codigoChofer)} className="text-slate-500 hover:text-red-400 transition-colors">
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                                <span className="font-bold text-emerald-400 text-sm">
                                  -${cantidadDescontadaCupon.toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-800">
                      <div><p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">{t.payTotal}</p></div>
                      <p className="text-4xl font-black tracking-tighter">${(granTotalFinal || 0).toFixed(2)}</p>
                    </div>

                    <button onClick={() => { setStep(2); window.scrollTo(0, 0); }} className="w-full mt-8 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition flex items-center justify-center font-bold"><ChevronLeft size={20} className="mr-2" /> Atrás</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="animate-fade-in w-full max-w-4xl mx-auto space-y-8">
              <div className="bg-emerald-500 rounded-[2rem] p-10 md:p-16 text-center text-white shadow-[0_20px_50px_rgba(16,185,129,0.2)] flex flex-col items-center">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-md text-emerald-500"><CheckCircle size={40} /></div>
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">{isEs ? '¡Tu Combo está Confirmado!' : 'Your Combo is Confirmed!'}</h1>
                <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl py-4 px-8 inline-block"><p className="text-3xl font-black tracking-widest">{numConfirmacion}</p></div>
              </div>
              <div className="text-center mt-12">
                <button onClick={() => { if (vaciarCombo) vaciarCombo(); router.push(`/${lang}`); }} className="bg-slate-900 text-white px-10 py-5 rounded-xl font-bold hover:bg-slate-800 transition-all text-lg shadow-md">
                  {isEs ? 'Volver al Inicio' : 'Return to Home'}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </PayPalScriptProvider>
  );
}