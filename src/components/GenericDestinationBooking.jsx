'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ShieldCheck, Car, Users, PlaneLanding, PlaneTakeoff, RefreshCcw } from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { hotelesBase } from '../app/[lang]/destinations/[slug]/page';
import TrustBadges from './TrustBadges';
import UrgencyBanner from './UrgencyBanner';

export default function GenericDestinationBooking({ lang = 'es', locationName = 'Los Cabos' }) {
  const router = useRouter();
  const { setReserva, setPaso, setBusquedaHotelPrincipal, setServicioSeleccionado } = useBooking();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeHotelName, setActiveHotelName] = useState('');
  const [activeZona, setActiveZona] = useState(null);
  
  const [vehiculo, setVehiculo] = useState('suburban');
  const [fechaLlegada, setFechaLlegada] = useState('');
  const [pasajeros, setPasajeros] = useState(1);
  
  const filteredHotels = useMemo(() => {
    if (!searchTerm) return hotelesBase;
    return hotelesBase.filter(h => 
      searchTerm.toLowerCase().split(' ').every(w => h.nombre.toLowerCase().includes(w))
    );
  }, [searchTerm]);

  const puedeContinuarTransporte = Boolean(
    activeHotelName &&
    String(activeHotelName).trim() !== '' &&
    fechaLlegada &&
    String(fechaLlegada).trim() !== '' &&
    Number(pasajeros) >= 1
  );

  const handleContinue = (tipoServicio) => {
    if (!puedeContinuarTransporte) {
      alert(
        lang === 'es'
          ? 'Por favor selecciona tu hotel, fecha de llegada y número de pasajeros para continuar.'
          : 'Please select your hotel, arrival date, and number of passengers to continue.'
      );
      return;
    }
    
    setReserva(prev => ({
      ...prev,
      servicio: 'aeropuerto',
      tipoViaje: tipoServicio,
      vehiculo: vehiculo,
      fechaLlegada: fechaLlegada,
      pasajeros: pasajeros,
      hotelId: activeHotelName,
      lugarDestino: activeHotelName,
      lugarDestinoNombre: activeHotelName,
      zonaId: activeZona,
    }));
    
    if (setServicioSeleccionado) setServicioSeleccionado(tipoServicio);
    if (setBusquedaHotelPrincipal) setBusquedaHotelPrincipal(activeHotelName);
    
    if (setPaso) setPaso(2); 
    router.push(`/${lang}/booking`);
    window.scrollTo(0, 0);
  };

  const getTarifa = (vehiculoType) => {
    if (!activeZona) return lang === 'es' ? 'Elige destino' : 'Select dest';
    const tarifas = {
      1: { suburban: 80, sprinter: 110 },
      2: { suburban: 90, sprinter: 120 },
      3: { suburban: 110, sprinter: 140 },
      4: { suburban: 140, sprinter: 160 },
      5: { suburban: 300, sprinter: 380 },
      6: { suburban: 500, sprinter: 600 }
    };
    const t = tarifas[activeZona]?.[vehiculoType];
    return t ? `$${t}` : '--';
  };

  return (
    <div className="relative">
      <UrgencyBanner lang={lang} locationName={locationName} />
      <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-[2rem] shadow-2xl shadow-slate-200/50">
        
        {/* Cabecera del Widget */}
        <div className="flex flex-col gap-3.5 mb-8 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <MapPin className="text-blue-600" size={24} />
            <h3 className="text-xl font-black text-slate-900 tracking-tight">
              {lang === 'es' ? 'Detalles de tu Reserva' : 'Booking Details'}
            </h3>
          </div>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <img src="/datos-seguros.png" alt="Secure Data" className="h-7 w-auto object-contain" />
              <div className="flex flex-col justify-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                  {lang === 'es' ? 'Datos Protegidos' : 'Protected Data'}
                </span>
                <span className="text-xs font-black text-slate-700 leading-none">
                  {lang === 'es' ? 'Pago Seguro' : 'Secure Checkout'}
                </span>
              </div>
            </div>
            <img src="/pago-tarjetas.png" alt="Métodos de Pago" className="h-8 md:h-9 w-auto object-contain" />
          </div>
        </div>

        {/* SELECCIONA TU HOTEL */}
        <div className="mb-6 relative">
          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
            {lang === 'es' ? 'Selecciona tu hotel' : 'Select your hotel'}
          </label>
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
              if (activeHotelName && e.target.value !== activeHotelName) {
                setActiveHotelName('');
                setActiveZona(null);
              }
            }}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 200)} 
            placeholder={lang === 'es' ? 'Escribe para buscar tu hotel...' : 'Type to search your hotel...'} 
            className="w-full border border-slate-200 rounded-xl p-4 text-slate-700 bg-white font-medium focus:outline-none focus:border-blue-900 transition-colors" 
          />
          
          {showDropdown && searchTerm && (
            <ul className="absolute z-50 w-full bg-white border border-slate-200 shadow-xl max-h-60 overflow-y-auto rounded-xl mt-1 top-full left-0">
              {filteredHotels.length > 0 ? (
                filteredHotels.map(h => (
                  <li 
                    key={h.id || h.nombre} 
                    onMouseDown={() => {
                      setSearchTerm(h.nombre);
                      setActiveHotelName(h.nombre);
                      setActiveZona(h.zona); 
                      setShowDropdown(false);
                    }} 
                    className="p-3 hover:bg-slate-50 cursor-pointer text-sm text-slate-700 border-b border-slate-50 last:border-0"
                  >
                    {h.nombre}
                  </li>
                ))
              ) : (
                <li className="p-3 text-sm text-slate-400">
                  {lang === 'es' ? 'No se encontraron hoteles' : 'No hotels found'}
                </li>
              )}
            </ul>
          )}
        </div>

        {/* TIPO DE VEHÍCULO */}
        <div className="mb-6">
          <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
            {lang === 'es' ? 'Tipo de Vehículo' : 'Vehicle Type'}
          </label>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            <button 
              onClick={() => setVehiculo('suburban')} 
              className={`border rounded-xl p-4 text-left flex flex-col justify-between transition-all ${vehiculo === 'suburban' ? 'border-blue-900 shadow-md ring-1 ring-blue-900 bg-blue-50/20' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
            >
              <div className="flex justify-between items-start w-full mb-2">
                <span className="font-bold text-slate-900">Luxury SUV</span>
                <Car size={18} className={vehiculo === 'suburban' ? 'text-blue-900' : 'text-slate-400'} />
              </div>
              <p className="text-[10px] text-slate-500 mb-4 leading-tight">
                {lang === 'es' ? 'Elegancia y confort para familias o grupos pequeños.' : 'Elegance and comfort for families or small groups.'}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold">
                  <Users size={12} /> {lang === 'es' ? 'MÁX 6 PAX' : 'MAX 6 PAX'}
                </div>
                <span className="font-black text-slate-900 text-sm">{getTarifa('suburban')}</span>
              </div>
            </button>

            <button 
              onClick={() => setVehiculo('sprinter')} 
              className={`border rounded-xl p-4 text-left flex flex-col justify-between transition-all ${vehiculo === 'sprinter' ? 'border-blue-900 shadow-md ring-1 ring-blue-900 bg-blue-50/20' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
            >
              <div className="flex justify-between items-start w-full mb-2">
                <span className="font-bold text-slate-900">Van</span>
                <Car size={18} className={vehiculo === 'sprinter' ? 'text-blue-900' : 'text-slate-400'} />
              </div>
              <p className="text-[10px] text-slate-500 mb-4 leading-tight">
                {lang === 'es' ? 'Amplitud y lujo para grupos grandes.' : 'Spaciousness and luxury for large groups.'}
              </p>
              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1 text-slate-400 text-[10px] font-bold">
                  <Users size={12} /> {lang === 'es' ? 'MÁX 10 PAX' : 'MAX 10 PAX'}
                </div>
                <span className="font-black text-slate-900 text-sm">{getTarifa('sprinter')}</span>
              </div>
            </button>
          </div>
        </div>

        {/* FECHA Y PASAJEROS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
              {lang === 'es' ? 'Fecha de Llegada' : 'Arrival Date'}
            </label>
            <div className="relative">
              <input 
                type="date" 
                value={fechaLlegada}
                onChange={(e) => setFechaLlegada(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-4 text-slate-700 bg-white font-medium focus:outline-none focus:border-blue-900 text-sm" 
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
              {lang === 'es' ? 'Pasajeros' : 'Passengers'}
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-4 text-slate-400 pointer-events-none"><Users size={16} /></div>
              <input 
                type="number" 
                min="1" 
                value={pasajeros}
                onChange={(e) => setPasajeros(e.target.value)}
                className="w-full border border-slate-200 rounded-xl p-4 pl-12 text-slate-700 bg-white font-medium focus:outline-none focus:border-blue-900 text-sm" 
              />
            </div>
          </div>
        </div>

        {/* BOTONES DE CONTINUAR */}
        <div className="text-center mb-3">
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
            {lang === 'es' ? 'Elige un servicio para continuar' : 'Choose a service to continue'}
          </span>
          {!puedeContinuarTransporte && (
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 inline-block mt-2">
              {lang === 'es'
                ? 'Completa Hotel, Fecha y Pasajeros para habilitar los botones'
                : 'Fill in Hotel, Date & Passengers to enable buttons'}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            type="button"
            disabled={!puedeContinuarTransporte}
            onClick={() => handleContinue('aeropuerto_hotel')} 
            className={`border rounded-xl py-4 px-2 flex flex-col items-center justify-center transition-colors ${
              !puedeContinuarTransporte
                ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                : 'border-slate-200 hover:border-blue-900 hover:bg-slate-50 bg-white group cursor-pointer'
            }`}
          >
            <PlaneLanding size={24} className={`mb-2 transition-colors ${!puedeContinuarTransporte ? 'text-slate-300' : 'text-slate-400 group-hover:text-blue-900'}`} />
            <span className={`text-xs font-bold text-center ${!puedeContinuarTransporte ? 'text-slate-400' : 'text-slate-800'}`}>
              {lang === 'es' ? 'Aeropuerto → Hotel' : 'Airport → Hotel'}
            </span>
          </button>
          
          <button 
            type="button"
            disabled={!puedeContinuarTransporte}
            onClick={() => handleContinue('hotel_aeropuerto')} 
            className={`border rounded-xl py-4 px-2 flex flex-col items-center justify-center transition-colors ${
              !puedeContinuarTransporte
                ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                : 'border-slate-200 hover:border-blue-900 hover:bg-slate-50 bg-white group cursor-pointer'
            }`}
          >
            <PlaneTakeoff size={24} className={`mb-2 transition-colors ${!puedeContinuarTransporte ? 'text-slate-300' : 'text-slate-400 group-hover:text-blue-900'}`} />
            <span className={`text-xs font-bold text-center ${!puedeContinuarTransporte ? 'text-slate-400' : 'text-slate-800'}`}>
              {lang === 'es' ? 'Hotel → Aeropuerto' : 'Hotel → Airport'}
            </span>
          </button>

          <button 
            type="button"
            disabled={!puedeContinuarTransporte}
            onClick={() => handleContinue('redondo')} 
            className={`col-span-2 border rounded-xl py-4 px-2 flex flex-col items-center justify-center transition-colors ${
              !puedeContinuarTransporte
                ? 'border-slate-200 bg-slate-50 opacity-50 cursor-not-allowed'
                : 'border-slate-200 hover:border-blue-900 hover:bg-slate-50 bg-white group cursor-pointer'
            }`}
          >
            <RefreshCcw size={24} className={`mb-2 transition-colors ${!puedeContinuarTransporte ? 'text-slate-300' : 'text-slate-400 group-hover:text-blue-900'}`} />
            <span className={`text-xs font-bold text-center ${!puedeContinuarTransporte ? 'text-slate-400' : 'text-slate-800'}`}>
              {lang === 'es' ? 'Viaje Redondo' : 'Round Trip'}
            </span>
          </button>
        </div>

        <div className="mt-6">
          <TrustBadges lang={lang} showFlightMonitoring={true} />
        </div>
      </div>
    </div>
  );
}
