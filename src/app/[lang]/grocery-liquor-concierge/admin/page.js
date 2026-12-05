// src/app/[lang]/grocery-liquor-concierge/admin/page.js
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Lock,
  LogOut,
  ClipboardList,
  Package,
  Sparkles,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Store,
  Plus,
  Trash2,
  Edit3,
  ZoomIn,
  X,
  ArrowLeft,
  Clock,
  MapPin,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import GroceryBulkImporter, {
  OpenFoodFactsPhotoModal
} from '../../../../components/GroceryBulkImporter';
import {
  CATEGORIES,
  loadCatalog,
  upsertCatalogItem,
  deleteCatalogItem,
  loadOrders,
  updateOrder,
  getStoreLabel,
  getSubstitutionLabel
} from '../../../../data/groceryConciergeData';

const ORDER_STATUSES = ['Pendiente', 'Comprando', 'Entregado'];

export default function GroceryAdminShopperPage({ params }) {
  const resolvedParams = React.use(params);
  const lang = resolvedParams?.lang || 'es';

  // Auth
  const [isLogged, setIsLogged] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Data
  const [orders, setOrders] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [activeTab, setActiveTab] = useState('pedidos'); // pedidos | catalogo | custom
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [photoSearchProduct, setPhotoSearchProduct] = useState(null);

  // Catalog form
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState({
    store: 'costco',
    category: 'Tequila & Mezcal',
    brand: '',
    name: '',
    size: '',
    priceUsd: '',
    image: '',
    popularInCabo: false
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('cabo_grocery_admin') === '1') {
      setIsLogged(true);
    }
  }, []);

  useEffect(() => {
    if (!isLogged) return;
    (async () => {
      const [ordData, catData] = await Promise.all([loadOrders(), loadCatalog()]);
      setOrders(ordData);
      setCatalog(catData);
      if (ordData.length > 0 && !selectedOrderId) {
        setSelectedOrderId(ordData[0].id);
      }
    })();
  }, [isLogged]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (
      (username.trim().toLowerCase() === 'admin' && password === 'titan748') ||
      (username.trim().toLowerCase() === 'shopper' && password === 'cabo2026')
    ) {
      setIsLogged(true);
      setAuthError('');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('cabo_grocery_admin', '1');
      }
    } else {
      setAuthError('Usuario o contraseña incorrectos.');
    }
  };

  const handleLogout = () => {
    setIsLogged(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('cabo_grocery_admin');
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'Todos') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || null,
    [orders, selectedOrderId, filteredOrders]
  );

  // Agrupar lista de surtido por tienda
  const pickingListByStore = useMemo(() => {
    if (!selectedOrder) return {};
    const groups = {};
    (selectedOrder.items || []).forEach((item, idx) => {
      const key = item.store || 'any';
      if (!groups[key]) groups[key] = [];
      groups[key].push({ ...item, _idx: idx });
    });
    return groups;
  }, [selectedOrder]);

  // Cambiar estatus del pedido (Pendiente / Comprando / Entregado)
  const handleOrderStatusChange = async (order, nextStatus) => {
    const updated = { ...order, status: nextStatus };
    const nextList = await updateOrder(updated);
    setOrders(nextList);
  };

  // Marcar artículo individual como Encontrado / Agotado / Pendiente
  const handleItemShopperStatus = async (order, itemIndex, newStatus) => {
    const nextItems = order.items.map((it, idx) =>
      idx === itemIndex
        ? { ...it, shopperStatus: it.shopperStatus === newStatus ? 'pending' : newStatus }
        : it
    );
    const updated = { ...order, items: nextItems };
    const nextList = await updateOrder(updated);
    setOrders(nextList);
  };

  // Analizar artículos CUSTOM más pedidos
  const topCustomItems = useMemo(() => {
    const map = {};
    orders.forEach((ord) => {
      (ord.items || []).forEach((item) => {
        if (!item.isCustom) return;
        const key = `${(item.brand || '').toLowerCase()}__${(item.name || '').toLowerCase()}`;
        if (!map[key]) {
          map[key] = {
            key,
            brand: item.brand,
            name: item.name,
            size: item.size,
            store: item.store || 'costco',
            priceUsd: item.priceUsd || 15,
            image: item.image || '',
            timesOrdered: 0,
            totalUnits: 0
          };
        }
        map[key].timesOrdered += 1;
        map[key].totalUnits += Number(item.qty) || 1;
        if (!map[key].image && item.image) map[key].image = item.image;
      });
    });
    return Object.values(map).sort((a, b) => b.timesOrdered - a.timesOrdered);
  }, [orders]);

  // Promover un artículo Custom al catálogo fijo con 1 clic
  const handlePromoteCustomToCatalog = async (customItem) => {
    const newCatalogItem = {
      id: `cat-${Date.now()}`,
      store: customItem.store === 'any' ? 'costco' : customItem.store,
      category: 'Snacks & Pantry',
      brand: customItem.brand,
      name: customItem.name,
      size: customItem.size || 'Presentación estándar',
      priceUsd: Number(customItem.priceUsd) || 15,
      popularInCabo: true,
      orderCount: customItem.totalUnits || 1,
      image:
        customItem.image ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
    };
    const nextCat = await upsertCatalogItem(newCatalogItem);
    setCatalog(nextCat);
    alert(`"${customItem.brand} ${customItem.name}" fue agregado al catálogo fijo.`);
  };

  // Guardar / Editar producto del catálogo
  const handleSaveCatalogProduct = async (e) => {
    e.preventDefault();
    if (!productForm.brand.trim() || !productForm.name.trim()) return;

    const item = {
      id: editingId || `cat-${Date.now()}`,
      store: productForm.store,
      category: productForm.category,
      brand: productForm.brand.trim(),
      name: productForm.name.trim(),
      size: productForm.size.trim() || '1 Unidad',
      priceUsd: Number(productForm.priceUsd) || 10,
      popularInCabo: Boolean(productForm.popularInCabo),
      orderCount: 1,
      image:
        productForm.image.trim() ||
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80'
    };

    const nextCat = await upsertCatalogItem(item);
    setCatalog(nextCat);
    setEditingId(null);
    setProductForm({
      store: 'costco',
      category: 'Tequila & Mezcal',
      brand: '',
      name: '',
      size: '',
      priceUsd: '',
      image: '',
      popularInCabo: false
    });
  };

  const handleEditCatalogProduct = (item) => {
    setEditingId(item.id);
    setProductForm({
      store: item.store,
      category: item.category,
      brand: item.brand,
      name: item.name,
      size: item.size,
      priceUsd: String(item.priceUsd),
      image: item.image || '',
      popularInCabo: Boolean(item.popularInCabo)
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCatalogProduct = async (id) => {
    if (!confirm('¿Eliminar este producto del catálogo fijo?')) return;
    const nextCat = await deleteCatalogItem(id);
    setCatalog(nextCat);
  };

  const cleanPhoneForWhatsApp = (phone) => String(phone || '').replace(/[^\d]/g, '');

  // ================= PANTALLA DE LOGIN PROTEGIDA =================
  if (!isLogged) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] pt-28 pb-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E8E2D9] shadow-xl p-8">
          <div className="w-14 h-14 rounded-2xl bg-[#0F2942] text-white flex items-center justify-center mx-auto mb-5">
            <Lock size={26} />
          </div>
          <h1 className="text-2xl font-black text-center text-[#0F2942]">
            Panel Admin &amp; Shoppers
          </h1>
          <p className="text-xs text-slate-500 text-center mt-1 mb-6">
            Grocery &amp; Liquor Concierge — Los Cabos (Acceso restringido)
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Usuario
              </label>
              <input
                type="text"
                required
                placeholder="admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#0F2942]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Contraseña
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-[#0F2942]"
              />
            </div>

            {authError && (
              <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#0F2942] hover:bg-[#193C5E] text-white font-black py-3.5 rounded-xl text-sm shadow-md"
            >
              Entrar al Panel de Surtido
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E8E2D9] text-center">
            <Link
              href={`/${lang}/grocery-liquor-concierge`}
              className="text-xs font-bold text-[#C86D51] hover:underline inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} /> Volver a la tienda pública (Inglés)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ================= PANEL PRINCIPAL EN ESPAÑOL =================
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F2942] pt-24 pb-20">
      {/* HEADER ADMIN */}
      <div className="bg-[#0F2942] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F3D5C0]">
              Ballard Tours · Concierge Los Cabos
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Panel de Administrador y Shoppers
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={`/${lang}/grocery-liquor-concierge`}
              className="text-xs font-bold bg-white/10 hover:bg-white/20 px-4 py-2.5 rounded-xl border border-white/20 transition"
            >
              Ver Tienda Pública (EN)
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-bold bg-red-500/20 hover:bg-red-500/30 text-red-100 px-3.5 py-2.5 rounded-xl border border-red-400/30 transition"
            >
              <LogOut size={15} /> Salir
            </button>
          </div>
        </div>
      </div>

      {/* TABS DE NAVEGACIÓN */}
      <div className="bg-white border-b border-[#E8E2D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-3">
          <button
            type="button"
            onClick={() => setActiveTab('pedidos')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'pedidos'
                ? 'bg-[#0F2942] text-white shadow'
                : 'bg-[#FAF8F5] text-slate-600 hover:bg-[#EFEAE2]'
            }`}
          >
            <ClipboardList size={16} />
            Pedidos y Lista de Surtido ({orders.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('catalogo')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'catalogo'
                ? 'bg-[#0F2942] text-white shadow'
                : 'bg-[#FAF8F5] text-slate-600 hover:bg-[#EFEAE2]'
            }`}
          >
            <Package size={16} />
            Catálogo Fijo ({catalog.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('carga_masiva')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'carga_masiva'
                ? 'bg-[#0F2942] text-white shadow'
                : 'bg-[#FAF8F5] text-slate-600 hover:bg-[#EFEAE2]'
            }`}
          >
            <Upload size={16} />
            Carga Masiva (CSV / Excel)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              activeTab === 'custom'
                ? 'bg-[#C86D51] text-white shadow'
                : 'bg-[#FAF8F5] text-slate-600 hover:bg-[#EFEAE2]'
            }`}
          >
            <Sparkles size={16} />
            Artículos Custom Más Pedidos ({topCustomItems.length})
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* ==================== TAB 1: PEDIDOS Y LISTA DE SURTIDO ==================== */}
        {activeTab === 'pedidos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* COLUMNA IZQUIERDA: LISTA DE PEDIDOS */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-1.5 flex-wrap">
                {['Todos', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                      statusFilter === st
                        ? 'bg-[#0F2942] text-white'
                        : 'bg-white border border-[#E8E2D9] text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredOrders.length === 0 ? (
                  <div className="bg-white border border-[#E8E2D9] rounded-2xl p-6 text-center text-sm text-slate-500">
                    No hay pedidos en este estatus.
                  </div>
                ) : (
                  filteredOrders.map((ord) => {
                    const isSelected = selectedOrder?.id === ord.id;
                    const foundCount = (ord.items || []).filter(
                      (i) => i.shopperStatus === 'found'
                    ).length;
                    const totalItems = (ord.items || []).length;

                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => setSelectedOrderId(ord.id)}
                        className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                          isSelected
                            ? 'bg-white border-[#0F2942] shadow-md'
                            : 'bg-white/80 border-[#E8E2D9] hover:border-[#C86D51]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-black text-[#0F2942]">{ord.id}</span>
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                              ord.status === 'Entregado'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.status === 'Comprando'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {ord.status}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#0F2942]">
                          {ord.customer?.fullName}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          {ord.customer?.resort}
                        </p>
                        <div className="mt-2.5 pt-2 border-t border-[#F0EAE1] flex items-center justify-between text-xs">
                          <span className="text-slate-500 font-semibold">
                            Surtido: {foundCount}/{totalItems}
                          </span>
                          <span className="font-black text-[#C86D51]">
                            ${Number(ord.total || 0).toFixed(2)} USD
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* COLUMNA DERECHA: DETALLE DEL PEDIDO Y LISTA DE SURTIDO */}
            <div className="lg:col-span-8">
              {!selectedOrder ? (
                <div className="bg-white border border-[#E8E2D9] rounded-3xl p-12 text-center text-slate-500">
                  Selecciona un pedido de la izquierda para ver su Lista de Surtido.
                </div>
              ) : (
                <div className="bg-white border border-[#E8E2D9] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                  {/* CABECERA DEL PEDIDO */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E8E2D9]">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-2xl font-black text-[#0F2942]">
                          {selectedOrder.id}
                        </h2>
                        {selectedOrder.customer?.preStock && (
                          <span className="text-[10px] font-black uppercase bg-[#C86D51] text-white px-2.5 py-1 rounded-full">
                            Pre-Stock antes de llegar
                          </span>
                        )}
                      </div>
                      <p className="text-base font-bold text-slate-800 mt-1">
                        {selectedOrder.customer?.fullName}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1.5 font-medium">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-[#C86D51]" />
                          {selectedOrder.customer?.resort}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} className="text-[#0F2942]" />
                          Entrega: {selectedOrder.customer?.arrivalDate} a las{' '}
                          {selectedOrder.customer?.deliveryTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* BOTÓN DIRECTO WHATSAPP CON EL CLIENTE */}
                      <a
                        href={`https://wa.me/${cleanPhoneForWhatsApp(
                          selectedOrder.customer?.phone
                        )}?text=${encodeURIComponent(
                          `Hi ${selectedOrder.customer?.fullName}! This is your Ballard Tours Personal Shopper in Los Cabos regarding your Grocery & Liquor order ${selectedOrder.id}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition"
                      >
                        <MessageCircle size={16} />
                        WhatsApp al Cliente
                      </a>

                      {/* SELECTOR DE ESTATUS */}
                      <select
                        value={selectedOrder.status}
                        onChange={(e) =>
                          handleOrderStatusChange(selectedOrder, e.target.value)
                        }
                        className="bg-[#FAF8F5] border-2 border-[#0F2942] rounded-xl px-3 py-2 text-xs font-black text-[#0F2942] outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            Estatus: {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* NOTAS Y RESUMEN FINANCIERO (40%) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4 text-xs space-y-1">
                      <p className="font-black uppercase text-slate-400 text-[10px]">
                        Notas del Cliente
                      </p>
                      <p className="text-slate-700 font-medium">
                        {selectedOrder.customer?.notes || 'Sin notas adicionales.'}
                      </p>
                      <p className="text-slate-500 pt-1">
                        Tel: <strong>{selectedOrder.customer?.phone}</strong> · Email:{' '}
                        <strong>{selectedOrder.customer?.email}</strong>
                      </p>
                    </div>

                    <div className="bg-[#0F2942] text-white rounded-2xl p-4 text-xs space-y-1.5">
                      <div className="flex justify-between text-slate-300">
                        <span>Ticket Estimado de Tiendas:</span>
                        <span className="font-bold text-white">
                          ${Number(selectedOrder.subtotal || 0).toFixed(2)} USD
                        </span>
                      </div>
                      <div className="flex justify-between text-[#F3D5C0]">
                        <span>Tarifa Concierge (40%):</span>
                        <span className="font-bold">
                          +${Number(selectedOrder.conciergeFee || 0).toFixed(2)} USD
                        </span>
                      </div>
                      <div className="border-t border-white/15 pt-1.5 flex justify-between text-sm font-black">
                        <span>Total a Cobrar (Est.):</span>
                        <span>${Number(selectedOrder.total || 0).toFixed(2)} USD</span>
                      </div>
                    </div>
                  </div>

                  {/* LISTA DE SURTIDO AGRUPADA POR TIENDA */}
                  <div className="space-y-5">
                    <h3 className="text-lg font-black text-[#0F2942]">
                      Lista de Surtido (Agrupada por Tienda)
                    </h3>

                    {Object.entries(pickingListByStore).map(([storeKey, items]) => (
                      <div
                        key={storeKey}
                        className="border border-[#E8E2D9] rounded-2xl overflow-hidden"
                      >
                        <div className="bg-[#FAF8F5] px-4 py-3 border-b border-[#E8E2D9] flex items-center justify-between">
                          <span className="text-sm font-black text-[#0F2942] flex items-center gap-2">
                            <Store size={16} className="text-[#C86D51]" />
                            {getStoreLabel(storeKey, 'es')}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {items.length} artículos
                          </span>
                        </div>

                        <div className="divide-y divide-[#F0EAE1]">
                          {items.map((item) => {
                            const isFound = item.shopperStatus === 'found';
                            const isOut = item.shopperStatus === 'out_of_stock';

                            return (
                              <div
                                key={`${selectedOrder.id}-${item._idx}`}
                                className={`p-4 flex flex-col sm:flex-row sm:items-center gap-4 transition ${
                                  isFound
                                    ? 'bg-emerald-50/50'
                                    : isOut
                                      ? 'bg-red-50/50'
                                      : 'bg-white'
                                }`}
                              >
                                {/* FOTO CON VISTA AMPLIADA */}
                                <div className="relative shrink-0">
                                  {item.image ? (
                                    <button
                                      type="button"
                                      onClick={() => setLightboxImage(item.image)}
                                      className="group relative w-16 h-16 rounded-xl overflow-hidden border border-[#E8E2D9] block"
                                      title="Ver foto ampliada"
                                    >
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                      <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                                        <ZoomIn size={18} />
                                      </div>
                                    </button>
                                  ) : (
                                    <div className="w-16 h-16 rounded-xl bg-[#FAF8F5] border border-[#E8E2D9] flex items-center justify-center text-slate-400 text-[10px] font-bold">
                                      Sin foto
                                    </div>
                                  )}
                                </div>

                                {/* DETALLES EXACTOS */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-black bg-[#0F2942] text-white px-2 py-0.5 rounded-md">
                                      x{item.qty}
                                    </span>
                                    <span className="text-xs font-bold uppercase text-[#C86D51]">
                                      {item.brand}
                                    </span>
                                    {item.isCustom && (
                                      <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                                        Custom Cliente
                                      </span>
                                    )}
                                  </div>
                                  <p
                                    className={`text-sm font-bold mt-1 ${
                                      isFound
                                        ? 'line-through text-emerald-800'
                                        : isOut
                                          ? 'line-through text-red-700'
                                          : 'text-[#0F2942]'
                                    }`}
                                  >
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Presentación: <strong className="text-slate-700">{item.size}</strong> ·
                                    Est. ${(Number(item.priceUsd) * item.qty).toFixed(2)} USD
                                  </p>
                                  <p className="text-[11px] font-bold text-slate-600 mt-1">
                                    Si está agotado:{' '}
                                    <span className="text-[#0F2942]">
                                      {getSubstitutionLabel(item.substitution, 'es')}
                                    </span>
                                  </p>
                                </div>

                                {/* BOTONES ENCONTRADO / AGOTADO */}
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleItemShopperStatus(selectedOrder, item._idx, 'found')
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                                      isFound
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                        : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                                    }`}
                                  >
                                    <CheckCircle2 size={15} />
                                    Encontrado
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleItemShopperStatus(
                                        selectedOrder,
                                        item._idx,
                                        'out_of_stock'
                                      )
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                                      isOut
                                        ? 'bg-red-600 text-white border-red-600 shadow-sm'
                                        : 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                                    }`}
                                  >
                                    <XCircle size={15} />
                                    Agotado
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 2: GESTIÓN DEL CATÁLOGO ==================== */}
        {activeTab === 'catalogo' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* FORMULARIO AGREGAR / EDITAR */}
            <div className="lg:col-span-4 bg-white border border-[#E8E2D9] rounded-3xl p-6 shadow-sm sticky top-28">
              <h2 className="text-lg font-black text-[#0F2942] mb-4">
                {editingId ? 'Editar Producto' : 'Agregar Producto al Catálogo'}
              </h2>
              <form onSubmit={handleSaveCatalogProduct} className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Tienda
                    </label>
                    <select
                      value={productForm.store}
                      onChange={(e) =>
                        setProductForm({ ...productForm, store: e.target.value })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      <option value="costco">Costco</option>
                      <option value="walmart">Walmart</option>
                      <option value="liquor">Licorería y Vinos</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Categoría
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm({ ...productForm, category: e.target.value })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-xs font-bold"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Marca *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Clase Azul, Kirkland"
                    value={productForm.brand}
                    onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Nombre Exacto (en Inglés para el turista) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Pacifico Clara 24-Pack Cans"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Presentación / Tamaño
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. 1.75L Bottle"
                      value={productForm.size}
                      onChange={(e) => setProductForm({ ...productForm, size: e.target.value })}
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                      Precio Est. (USD) *
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      required
                      placeholder="24.50"
                      value={productForm.priceUsd}
                      onChange={(e) =>
                        setProductForm({ ...productForm, priceUsd: e.target.value })
                      }
                      className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    URL de Imagen
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2 text-xs font-medium"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-bold text-[#0F2942] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.popularInCabo}
                    onChange={(e) =>
                      setProductForm({ ...productForm, popularInCabo: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C86D51]"
                  />
                  Destacar en &quot;Recently Ordered (Popular in Cabo)&quot;
                </label>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-[#0F2942] hover:bg-[#193C5E] text-white font-bold py-3 rounded-xl text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <Plus size={15} />
                    {editingId ? 'Guardar Cambios' : 'Agregar Producto'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setProductForm({
                          store: 'costco',
                          category: 'Tequila & Mezcal',
                          brand: '',
                          name: '',
                          size: '',
                          priceUsd: '',
                          image: '',
                          popularInCabo: false
                        });
                      }}
                      className="px-4 py-3 rounded-xl bg-slate-100 text-slate-600 font-bold text-xs"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* LISTA DE PRODUCTOS DEL CATÁLOGO */}
            <div className="lg:col-span-8 bg-white border border-[#E8E2D9] rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-black text-[#0F2942] mb-4">
                Productos Activos ({catalog.length})
              </h2>
              <div className="divide-y divide-[#F0EAE1]">
                {catalog.map((item) => (
                  <div key={item.id} className="py-3.5 flex items-center gap-3">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover border border-[#E8E2D9] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-[#FAF8F5] border border-dashed border-[#D8CFC2] flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon size={18} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-[#C86D51]">
                          {getStoreLabel(item.store, 'es')}
                        </span>
                        <span className="text-[10px] text-slate-400">· {item.category}</span>
                      </div>
                      <p className="text-sm font-bold text-[#0F2942] truncate">
                        {item.brand} — {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.size} · <strong>${Number(item.priceUsd).toFixed(2)} USD</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {!item.image && (
                        <button
                          type="button"
                          onClick={() => setPhotoSearchProduct(item)}
                          className="inline-flex items-center gap-1 bg-amber-50 hover:bg-[#0F2942] text-amber-900 hover:text-white border border-amber-200 text-[11px] font-bold px-2.5 py-1.5 rounded-lg transition"
                          title="Buscar foto automáticamente en Open Food Facts"
                        >
                          <Sparkles size={13} />
                          Buscar foto automáticamente
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleEditCatalogProduct(item)}
                        className="p-2 rounded-lg bg-[#FAF8F5] hover:bg-slate-200 text-[#0F2942]"
                        title="Editar"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCatalogProduct(item.id)}
                        className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                        title="Eliminar"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB: CARGA MASIVA CSV / EXCEL ==================== */}
        {activeTab === 'carga_masiva' && (
          <GroceryBulkImporter
            existingCatalog={catalog}
            onImportComplete={(updatedCatalog) => setCatalog(updatedCatalog)}
          />
        )}

        {/* ==================== TAB 3: ARTÍCULOS CUSTOM MÁS PEDIDOS ==================== */}
        {activeTab === 'custom' && (
          <div className="bg-white border border-[#E8E2D9] rounded-3xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-black text-[#0F2942]">
              Artículos &quot;Custom&quot; Más Pedidos por Turistas
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              Detecta qué productos fuera del catálogo piden más tus clientes y agrégalos al
              catálogo fijo con un solo clic.
            </p>

            {topCustomItems.length === 0 ? (
              <p className="text-sm text-slate-500 py-10 text-center">
                Aún no hay solicitudes personalizadas registradas.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {topCustomItems.map((item) => (
                  <div
                    key={item.key}
                    className="border border-[#E8E2D9] rounded-2xl p-4 bg-[#FAF8F5]/70 flex items-center gap-4"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        onClick={() => setLightboxImage(item.image)}
                        className="w-16 h-16 rounded-xl object-cover border border-[#E8E2D9] cursor-pointer shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-white border border-[#E8E2D9] flex items-center justify-center text-xs text-slate-400 shrink-0">
                        Custom
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-black uppercase text-[#C86D51]">
                        Pedido {item.timesOrdered} veces ({item.totalUnits} uds.) ·{' '}
                        {getStoreLabel(item.store, 'es')}
                      </span>
                      <p className="text-sm font-black text-[#0F2942] truncate">
                        {item.brand} — {item.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.size} · Est. ${Number(item.priceUsd).toFixed(2)} USD
                      </p>
                      <button
                        type="button"
                        onClick={() => handlePromoteCustomToCatalog(item)}
                        className="mt-2.5 inline-flex items-center gap-1.5 bg-[#0F2942] hover:bg-[#193C5E] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                      >
                        <Plus size={14} />
                        Agregar al Catálogo Fijo (1 clic)
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL OPEN FOOD FACTS PARA PRODUCTOS SIN FOTO DEL CATÁLOGO */}
      {photoSearchProduct && (
        <OpenFoodFactsPhotoModal
          product={photoSearchProduct}
          onSelectPhoto={async (imgUrl) => {
            const updated = { ...photoSearchProduct, image: imgUrl };
            const nextCat = await upsertCatalogItem(updated);
            setCatalog(nextCat);
            setPhotoSearchProduct(null);
          }}
          onClose={() => setPhotoSearchProduct(null)}
        />
      )}

      {/* LIGHTBOX PARA VER FOTO AMPLIADA QUE SUBIÓ EL CLIENTE */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[150] bg-slate-950/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-5 right-5 px-4 py-2 rounded-full bg-white text-[#0F2942] font-bold text-xs inline-flex items-center gap-1.5 shadow-lg"
          >
            Cerrar <X size={16} />
          </button>
          <img
            src={lightboxImage}
            alt="Foto del producto"
            className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl border border-white/15 object-contain"
          />
        </div>
      )}
    </div>
  );
}
