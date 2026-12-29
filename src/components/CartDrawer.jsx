// src/components/CartDrawer.jsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Drawer } from 'vaul';
import {
  ShoppingBag,
  Trash2,
  Palmtree,
  Plus,
  Car,
  ChevronRight,
  ChevronLeft,
  ShoppingCart,
  X,
  Calendar,
  Users,
  PlaneLanding
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useBooking } from '../context/BookingContext';
import { toursData } from '../data/seoData';

export default function CartDrawer({ lang = 'es' }) {
  const router = useRouter();
  const cart = useCart() || {};
  const {
    combo = [],
    isCartOpen = false,
    setIsCartOpen = () => {},
    eliminarDelCombo,
    vaciarCombo
  } = cart;
  const carrito = combo || [];

  const {
    setServicioSeleccionado,
    setSubCategoria,
    setVistaEspecial,
    setReserva,
    setImagenTourDestacada,
    setPaso
  } = useBooking();

  const [isMounted, setIsMounted] = useState(false);
  const [upsellTab, setUpsellTab] = useState('tours');
  const [isDesktop, setIsDesktop] = useState(false);
  const upsellScrollRef = useRef(null);

  useEffect(() => {
    setIsMounted(true);
    const media = window.matchMedia('(min-width: 768px)');
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(media.matches);
    if (media.addEventListener) {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  const isEs = lang === 'es';

  const SERVICIOS_ESPECIALES = [
    { id: 'cenas', title: { es: 'Cenas y Restaurantes', en: 'Dinner Transfers' }, price: '120', img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=500' },
    { id: 'nightlife', title: { es: 'Nightlife', en: 'Nightlife' }, price: '200', img: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?q=80&w=500' },
    { id: 'hotel', title: { es: 'Hotel a Hotel', en: 'Hotel to Hotel' }, price: '50', img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=500' },
    { id: 'golf', title: { es: 'Campos de Golf', en: 'Golf Transfers' }, price: '60', img: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?q=80&w=500' }
  ];

  const carritoSubtotal = carrito.reduce((acc, item) => acc + Number(item.precioBase || item.precio || 0), 0);
  const carritoTotal = carrito.reduce((acc, item) => acc + Number(item.precio || 0), 0);
  const carritoDescuento = Math.max(0, carritoSubtotal - carritoTotal);

  const scrollUpsell = (dir) => {
    if (upsellScrollRef.current) {
      upsellScrollRef.current.scrollBy({ left: dir * 220, behavior: 'smooth' });
    }
  };

  const getItemIcon = (item) => {
    if (item.tipoEspecial && item.tipoEspecial !== 'aeropuerto') {
      return <Car size={18} className="text-slate-700" />;
    }
    if (item.servicio === 'tours' || item.tipo === 'tour') {
      return <Palmtree size={18} className="text-emerald-700" />;
    }
    return <PlaneLanding size={18} className="text-slate-900" />;
  };

  const procederAlPago = () => {
    setIsCartOpen(false);
    router.push(`/${lang}/cart?step=2`);
  };

  if (!isMounted) return null;

  return (
    <Drawer.Root open={isCartOpen} onOpenChange={setIsCartOpen} direction={isDesktop ? 'right' : 'bottom'}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-[100]" />
        <Drawer.Content
          className={
            isDesktop
              ? 'bg-white flex flex-col fixed top-0 right-0 bottom-0 z-[101] w-full max-w-[460px] lg:max-w-[500px] h-full rounded-l-3xl shadow-2xl outline-none overflow-hidden border-l border-slate-200/70'
              : 'bg-white flex flex-col rounded-t-[1.75rem] mt-16 h-[88dvh] fixed bottom-0 left-0 right-0 z-[101] w-full max-w-lg mx-auto shadow-2xl outline-none overflow-hidden'
          }
        >
          {/* Manija de arrastre solo en móvil */}
          {!isDesktop && (
            <div className="pt-3 pb-1 bg-white rounded-t-[1.75rem] flex justify-center shrink-0">
              <div className="w-11 h-1.5 bg-slate-300 rounded-full" />
            </div>
          )}

          {/* Header del carrito */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900">
                <ShoppingBag size={20} />
              </div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-none tracking-tight">
                  {isEs ? 'Mi Combo' : 'My Combo'}
                </h2>
                {carrito.length > 0 && (
                  <span className="text-[11px] font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                    {carrito.length}{' '}
                    {carrito.length === 1
                      ? isEs ? 'servicio' : 'item'
                      : isEs ? 'servicios' : 'items'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {carrito.length > 1 && vaciarCombo && (
                <button
                  type="button"
                  onClick={() => vaciarCombo()}
                  className="text-xs font-semibold text-slate-400 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                  {isEs ? 'Vaciar' : 'Clear'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label={isEs ? 'Cerrar carrito' : 'Close cart'}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Cuerpo scrollable */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 sm:px-6 py-5 bg-slate-50/70 custom-scrollbar">
            {carrito.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                  <ShoppingCart size={36} className="text-slate-400" />
                </div>
                <p className="text-slate-600 font-semibold max-w-[240px]">
                  {isEs ? 'Tu combo está vacío. ¡Añade algunos servicios!' : 'Your combo is empty. Add some services!'}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 shadow-md transition-all active:scale-95"
                >
                  {isEs ? 'Armar mi combo' : 'Build my combo'}
                </button>
              </div>
            ) : (
              <>
                {/* 🛒 LISTA DE SERVICIOS EN EL COMBO */}
                <div className="space-y-3">
                  {carrito.map((item) => {
                    const hasDiscount = item.precioBase && Number(item.precioBase) > Number(item.precio);
                    const fechaInicio = item.config?.fechaLlegada || item.config?.charterDate || item.config?.fecha || item.fecha;
                    const fechaFin = item.config?.fechaSalida;
                    const fechaLabel = fechaInicio
                      ? fechaFin
                        ? `${fechaInicio} → ${fechaFin}`
                        : fechaInicio
                      : null;
                    const paxCount = item.config?.pasajeros || item.config?.guests || item.pasajeros || null;

                    return (
                      <div
                        key={item.id}
                        className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 hover:border-slate-300 transition-colors relative overflow-hidden"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-900" />
                        <div className="flex items-start gap-3 pl-1">
                          <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                            {getItemIcon(item)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug tracking-tight">
                                {item.titulo}
                              </h4>
                              <button
                                type="button"
                                onClick={() => eliminarDelCombo(item.id)}
                                aria-label={isEs ? 'Eliminar' : 'Remove'}
                                title={isEs ? 'Eliminar' : 'Remove'}
                                className="p-1.5 -mt-1 -mr-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>

                            {item.subtitulo && (
                              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.subtitulo}</p>
                            )}

                            {/* Metadatos útiles (fecha / pasajeros) */}
                            {(fechaLabel || paxCount) && (
                              <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-600">
                                {fechaLabel && (
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                                    <Calendar size={11} className="text-slate-700" />
                                    {fechaLabel}
                                  </span>
                                )}
                                {paxCount && (
                                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
                                    <Users size={11} className="text-slate-700" />
                                    {paxCount} pax
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Extras seleccionados */}
                            {(item.config?.carSeat > 0 ||
                              item.config?.babySeat > 0 ||
                              item.config?.boosterSeat > 0 ||
                              item.config?.shoppingStop ||
                              item.config?.paradaCompras ||
                              item.config?.rosas ||
                              item.config?.vino ||
                              item.config?.vinoEspumoso ||
                              item.detalles?.extras?.rosas ||
                              item.detalles?.extras?.vino ||
                              item.detalles?.extras?.vinoEspumoso) && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {item.config?.carSeat > 0 && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    + {item.config.carSeat}x Car Seat
                                  </span>
                                )}
                                {item.config?.babySeat > 0 && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    + {item.config.babySeat}x Baby Seat
                                  </span>
                                )}
                                {item.config?.boosterSeat > 0 && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    + {item.config.boosterSeat}x Booster Seat
                                  </span>
                                )}
                                {(item.config?.shoppingStop || item.config?.paradaCompras) && (
                                  <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                                    + {isEs ? 'Parada de Compras' : 'Shopping Stop'}
                                  </span>
                                )}
                                {(item.config?.rosas || item.detalles?.extras?.rosas) && (
                                  <span className="text-[10px] font-bold text-pink-700 bg-pink-50 border border-pink-200 px-2 py-0.5 rounded-full">
                                    + 🌹 {isEs ? 'Rosas' : 'Roses'}
                                  </span>
                                )}
                                {(item.config?.vino || item.detalles?.extras?.vino) && (
                                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                                    + 🍷 {isEs ? 'Vino' : 'Wine'}
                                  </span>
                                )}
                                {(item.config?.vinoEspumoso || item.detalles?.extras?.vinoEspumoso) && (
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                    + 🥂 {isEs ? 'Vino Espumoso' : 'Sparkling Wine'}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Precio del servicio */}
                            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
                              <span className="text-[11px] font-medium text-slate-400">
                                {isEs ? 'Subtotal servicio' : 'Item subtotal'}
                              </span>
                              <div className="flex items-baseline gap-2">
                                {hasDiscount && (
                                  <span className="text-xs text-slate-400 line-through">
                                    ${Number(item.precioBase).toFixed(2)}
                                  </span>
                                )}
                                <span className="font-extrabold text-base text-slate-900 tracking-tight">
                                  ${Number(item.precio || 0).toFixed(2)}{' '}
                                  <span className="text-[10px] font-semibold text-slate-400">USD</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* ✨ SECCIÓN COMPACTA DE CROSS-SELLING CON TABS */}
                <div className="mt-6 pt-5 border-t border-slate-200/80">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5 tracking-tight">
                      <Palmtree className="text-blue-600" size={16} />
                      {isEs ? 'Completa tu experiencia' : 'Complete your experience'}
                    </h4>

                    {/* Botones de scroll en PC */}
                    <div className="hidden sm:flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => scrollUpsell(-1)}
                        aria-label="Scroll left"
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollUpsell(1)}
                        aria-label="Scroll right"
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Selector de pestaña Tours / Transporte Especial */}
                  <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-xl mb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setUpsellTab('tours');
                        if (upsellScrollRef.current) upsellScrollRef.current.scrollLeft = 0;
                      }}
                      className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        upsellTab === 'tours'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Palmtree size={13} />
                      Tours
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUpsellTab('special');
                        if (upsellScrollRef.current) upsellScrollRef.current.scrollLeft = 0;
                      }}
                      className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        upsellTab === 'special'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Car size={13} />
                      {isEs ? 'Transporte Especial' : 'Special Transfers'}
                    </button>
                  </div>

                  {/* Carrusel horizontal limpio */}
                  <div
                    ref={upsellScrollRef}
                    className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 -mx-5 sm:-mx-6 px-5 sm:px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']"
                    onWheel={(e) => {
                      if (e.deltaY !== 0) {
                        e.currentTarget.scrollLeft += e.deltaY;
                      }
                    }}
                  >
                    {upsellTab === 'tours'
                      ? toursData
                          .filter((tr) => tr.activo)
                          .map((tr) => (
                            <div
                              key={tr.id}
                              onClick={() => {
                                setIsCartOpen(false);
                                setServicioSeleccionado('tours');
                                setSubCategoria('tours');
                                setReserva((prev) => ({
                                  ...prev,
                                  tourId: tr.id,
                                  pasajeros: Math.max(prev.pasajeros || 1, tr.minPax),
                                  shoppingStop: false
                                }));
                                setImagenTourDestacada(tr.imagenUrl || tr.imageUrl);
                                setPaso(2);
                                router.push(`/${lang}#zonas`);
                              }}
                              className="snap-start shrink-0 w-[160px] sm:w-[172px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer group hover:border-slate-400 hover:shadow-md transition-all"
                            >
                              <div className="h-24 relative overflow-hidden bg-slate-100">
                                <img
                                  src={`/${tr.imagenUrl}`}
                                  alt={tr.nombre[lang]}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent flex items-end p-2.5">
                                  <span className="text-white text-xs font-bold leading-tight line-clamp-2 drop-shadow-md">
                                    {tr.nombre[lang]}
                                  </span>
                                </div>
                              </div>
                              <div className="px-3 py-2.5 flex justify-between items-center bg-white group-hover:bg-slate-50 transition-colors">
                                <span className="text-[11px] font-extrabold text-slate-900 flex items-center gap-1 uppercase tracking-wide">
                                  <Plus size={12} strokeWidth={3} /> {isEs ? 'Añadir' : 'Add'}
                                </span>
                                <span className="text-xs font-black text-slate-900">${tr.precioPx}</span>
                              </div>
                            </div>
                          ))
                      : SERVICIOS_ESPECIALES.map((sp) => (
                          <div
                            key={sp.id}
                            onClick={() => {
                              setIsCartOpen(false);
                              setServicioSeleccionado('tours');
                              setSubCategoria('especiales');
                              setVistaEspecial(sp.id);
                              setPaso(2);
                              router.push(`/${lang}#zonas`);
                            }}
                            className="snap-start shrink-0 w-[160px] sm:w-[172px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer group hover:border-slate-400 hover:shadow-md transition-all"
                          >
                            <div className="h-24 relative overflow-hidden bg-slate-100">
                              <img
                                src={sp.img}
                                alt={sp.title[lang]}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent flex items-end p-2.5">
                                <span className="text-white text-xs font-bold leading-tight line-clamp-2 drop-shadow-md">
                                  {sp.title[lang]}
                                </span>
                              </div>
                            </div>
                            <div className="px-3 py-2.5 flex justify-between items-center bg-white group-hover:bg-slate-50 transition-colors">
                              <span className="text-[11px] font-extrabold text-slate-900 flex items-center gap-1 uppercase tracking-wide">
                                <Plus size={12} strokeWidth={3} /> {isEs ? 'Añadir' : 'Add'}
                              </span>
                              <span className="text-xs font-black text-slate-900">${sp.price}+</span>
                            </div>
                          </div>
                        ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer fijo: Total y botones con estilo caboprivateairporttransfers.com */}
          {carrito.length > 0 && (
            <div className="border-t border-slate-200/80 px-5 sm:px-6 py-4 bg-white shadow-[0_-8px_20px_-6px_rgba(0,0,0,0.06)] shrink-0">
              {carritoDescuento > 0 && (
                <div className="space-y-1 mb-3 pb-3 border-b border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-semibold">${carritoSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>{isEs ? 'Descuento' : 'Discount'}</span>
                    <span>-${carritoDescuento.toFixed(2)}</span>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-3.5">
                <div>
                  <p className="text-sm font-bold text-slate-700">
                    {isEs ? 'Total del Combo' : 'Combo Total'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {isEs ? 'USD · Impuestos incluidos' : 'USD · Taxes included'}
                  </p>
                </div>
                <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tighter">
                  ${carritoTotal.toFixed(2)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={procederAlPago}
                  className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all tracking-wide text-sm"
                >
                  {isEs ? 'Proceder al Checkout' : 'Proceed to Checkout'} <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full py-2.5 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  {isEs ? 'Seguir armando mi combo' : 'Continue building my combo'}
                </button>
              </div>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
