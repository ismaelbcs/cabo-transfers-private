// src/context/CartContext.jsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [combo, setCombo] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false); // Para evitar problemas de hidratación en Next.js

  // 1. Al cargar la página, buscamos si ya había un carrito guardado
  const normalizarItemCombo = (item) => {
    if (!item || typeof item !== 'object') return null;
    const titulo = item.titulo || item.nombre;
    if (!titulo) return null;

    if (item.titulo && item.config) return item;

    const det = item.detalles || {};
    const cfg = item.config || {};
    const esYate = item.tipo === 'yate' || item.tipoEspecial === 'yacht' || Boolean(det.embarcacion);

    const subtitulo =
      item.subtitulo ||
      [
        item.pasajeros ? `${item.pasajeros} Pax` : null,
        item.horario || null,
        item.fecha ? `Fecha: ${item.fecha}` : null,
        det.incluyeTransporte && det.hotelOrigen ? `Traslado: ${det.hotelOrigen.split('|')[0]}` : null
      ]
        .filter(Boolean)
        .join(' | ');

    return {
      ...item,
      titulo,
      subtitulo,
      tipoEspecial: item.tipoEspecial || (esYate ? 'yacht' : item.tipo || 'especiales'),
      config: {
        ...cfg,
        ...(esYate
          ? {
              yachtName: cfg.yachtName || det.embarcacion || titulo,
              packageName: cfg.packageName || det.paqueteBase || '',
              guests: cfg.guests || item.pasajeros || '',
              charterDate: cfg.charterDate || item.fecha || '',
              groundTransportation: cfg.groundTransportation ?? Boolean(det.incluyeTransporte),
              transportHotel: cfg.transportHotel || (det.hotelOrigen ? det.hotelOrigen.split('|')[0] : ''),
              hotelPickupTime: cfg.hotelPickupTime || det.horaIda || item.horario || '',
              marinaReturnTime: cfg.marinaReturnTime || det.horaVuelta || ''
            }
          : {
              fecha: cfg.fecha || item.fecha || det.fecha || '',
              fechaLlegada: cfg.fechaLlegada || item.fecha || det.fecha || '',
              pasajeros: cfg.pasajeros || item.pasajeros || det.pasajeros || ''
            })
      }
    };
  };

  useEffect(() => {
    const savedCart = localStorage.getItem('cabo_cart_items');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        const validItems = Array.isArray(parsedCart)
          ? parsedCart.map(normalizarItemCombo).filter(Boolean)
          : [];
        setCombo(validItems);
      } catch (error) {
        console.error("Error leyendo el carrito:", error);
      }
    }
    setIsLoaded(true);
  }, []);

  // 2. Cada vez que el carrito cambie (agregues o elimines algo), lo guardamos
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('cabo_cart_items', JSON.stringify(combo));
    }
  }, [combo, isLoaded]);

  const agregarAlCombo = (item) => {
    const normalized = normalizarItemCombo(item);
    if (!normalized) return;
    setCombo((prev) => [...prev, normalized]);
    setIsCartOpen(true);
  };

  const eliminarDelCombo = (idOrIndex) => {
    setCombo((prev) =>
      prev.filter((item, index) => {
        if (typeof idOrIndex === 'number' && !prev.some((p) => p.id === idOrIndex)) {
          return index !== idOrIndex;
        }
        return item.id !== idOrIndex;
      })
    );
  };

  const vaciarCombo = () => {
    setCombo([]);
    localStorage.removeItem('cabo_cart_items');
  };

  return (
    <CartContext.Provider value={{ combo, agregarAlCombo, eliminarDelCombo, vaciarCombo, isCartOpen, setIsCartOpen, isLoaded }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);