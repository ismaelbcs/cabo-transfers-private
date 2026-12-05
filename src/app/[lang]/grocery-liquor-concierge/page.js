// src/app/[lang]/grocery-liquor-concierge/page.js
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  Upload,
  CheckCircle2,
  Sparkles,
  Store,
  Wine,
  Clock,
  Calendar,
  MapPin,
  User,
  RotateCcw,
  X,
  ChevronRight,
  ShieldCheck,
  Image as ImageIcon,
  MessageCircle,
  Lock
} from 'lucide-react';
import {
  CONCIERGE_FEE_RATE,
  STORES,
  CATEGORIES,
  SUBSTITUTION_RULES,
  loadCatalog,
  loadOrders,
  saveOrder,
  getSavedCustomer,
  setSavedCustomer,
  getStoreLabel,
  getSubstitutionLabel
} from '../../../data/groceryConciergeData';

export default function GroceryLiquorConciergePage({ params }) {
  const resolvedParams = React.use(params);
  const lang = resolvedParams?.lang || 'en';

  // Data state
  const [catalog, setCatalog] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Navigation & Filters
  const [activeStore, setActiveStore] = useState('costco');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Modals
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Customer Auth (Simple Email Sign-In for "My Orders")
  const [customer, setCustomer] = useState(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');

  // Custom Item Form State
  const [customForm, setCustomForm] = useState({
    store: 'costco',
    brand: '',
    name: '',
    size: '',
    qty: 1,
    estimatedPrice: '',
    substitution: 'whatsapp',
    image: ''
  });

  // Checkout Delivery Form State
  const [deliveryForm, setDeliveryForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    resort: '',
    arrivalDate: '',
    deliveryTime: '14:00',
    preStock: true,
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [catData, ordData] = await Promise.all([loadCatalog(), loadOrders()]);
      if (!mounted) return;
      setCatalog(catData);
      setOrders(ordData);
      const savedCust = getSavedCustomer();
      if (savedCust) {
        setCustomer(savedCust);
        setDeliveryForm((prev) => ({
          ...prev,
          fullName: prev.fullName || savedCust.name || '',
          email: prev.email || savedCust.email || ''
        }));
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return catalog.filter((item) => {
      const matchesStore =
        activeStore === 'popular' ? Boolean(item.popularInCabo) : item.store === activeStore;
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.size.toLowerCase().includes(q);
      return matchesStore && matchesCategory && matchesSearch;
    });
  }, [catalog, activeStore, activeCategory, searchQuery]);

  // Cart helpers
  const addToCart = (product, qtyToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qtyToAdd } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          store: product.store,
          brand: product.brand,
          name: product.name,
          size: product.size,
          priceUsd: Number(product.priceUsd) || 0,
          qty: qtyToAdd,
          isCustom: Boolean(product.isCustom),
          substitution: product.substitution || 'similar',
          image: product.image || '',
          shopperStatus: 'pending'
        }
      ];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const getCartQty = (id) => cart.find((i) => i.id === id)?.qty || 0;

  // Cart totals (40% Concierge Fee)
  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.qty, 0), [cart]);
  const subtotal = useMemo(
    () => cart.reduce((acc, i) => acc + (Number(i.priceUsd) || 0) * i.qty, 0),
    [cart]
  );
  const conciergeFee = useMemo(() => subtotal * CONCIERGE_FEE_RATE, [subtotal]);
  const grandTotal = subtotal + conciergeFee;

  // Cart grouped by store
  const cartByStore = useMemo(() => {
    const groups = {};
    cart.forEach((item) => {
      const key = item.store || 'any';
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  }, [cart]);

  // Handle Custom Item Image Upload (converts to compressed DataURL for instant preview & Firestore storage)
  const handleCustomImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCustomForm((prev) => ({ ...prev, image: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomItem = (e) => {
    e.preventDefault();
    if (!customForm.brand.trim() || !customForm.name.trim()) return;

    const newItem = {
      id: `custom-${Date.now()}`,
      store: customForm.store,
      brand: customForm.brand.trim(),
      name: customForm.name.trim(),
      size: customForm.size.trim() || 'Standard Size',
      priceUsd: Number(customForm.estimatedPrice) > 0 ? Number(customForm.estimatedPrice) : 15,
      qty: Math.max(1, Number(customForm.qty) || 1),
      isCustom: true,
      substitution: customForm.substitution,
      image: customForm.image || '',
      shopperStatus: 'pending'
    };

    addToCart(newItem, newItem.qty);
    setCustomForm({
      store: 'costco',
      brand: '',
      name: '',
      size: '',
      qty: 1,
      estimatedPrice: '',
      substitution: 'whatsapp',
      image: ''
    });
    setCustomModalOpen(false);
    setCartOpen(true);
  };

  // Checkout submission
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);

    const orderId = `CABO-GL-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Pendiente',
      customer: {
        fullName: deliveryForm.fullName.trim(),
        email: deliveryForm.email.trim().toLowerCase(),
        phone: deliveryForm.phone.trim(),
        resort: deliveryForm.resort.trim(),
        arrivalDate: deliveryForm.arrivalDate,
        deliveryTime: deliveryForm.deliveryTime,
        preStock: deliveryForm.preStock,
        notes: deliveryForm.notes.trim()
      },
      subtotal: Number(subtotal.toFixed(2)),
      conciergeFee: Number(conciergeFee.toFixed(2)),
      total: Number(grandTotal.toFixed(2)),
      items: cart.map((i) => ({ ...i, shopperStatus: 'pending' }))
    };

    const updatedOrders = await saveOrder(newOrder);
    setOrders(updatedOrders);

    // Auto sign-in customer so they can immediately view "My Orders"
    const custProfile = {
      email: newOrder.customer.email,
      name: newOrder.customer.fullName
    };
    setCustomer(custProfile);
    setSavedCustomer(custProfile);

    setCart([]);
    setSubmitting(false);
    setCartOpen(false);
    setConfirmedOrder(newOrder);
  };

  // Customer Sign-In for My Orders
  const handleCustomerLogin = (e) => {
    e.preventDefault();
    if (!authEmail.trim()) return;
    const profile = {
      email: authEmail.trim().toLowerCase(),
      name: authName.trim() || authEmail.split('@')[0]
    };
    setCustomer(profile);
    setSavedCustomer(profile);
    setDeliveryForm((prev) => ({
      ...prev,
      email: profile.email,
      fullName: prev.fullName || profile.name
    }));
  };

  const handleDemoCustomerLogin = () => {
    const demo = {
      email: 'ashley.mitchell@example.com',
      name: 'Ashley & Ryan Mitchell'
    };
    setCustomer(demo);
    setSavedCustomer(demo);
    setAuthEmail(demo.email);
    setAuthName(demo.name);
  };

  const customerOrders = useMemo(() => {
    if (!customer?.email) return [];
    return orders.filter(
      (o) => o.customer?.email?.toLowerCase() === customer.email.toLowerCase()
    );
  }, [orders, customer]);

  const handleReorderAll = (order) => {
    order.items.forEach((item) => {
      addToCart(item, item.qty);
    });
    setOrdersModalOpen(false);
    setCartOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#0F2942] pt-24 pb-24">
      {/* ================= HERO COASTAL LUXURY ================= */}
      <section className="relative bg-[#0F2942] text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-25 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=80')"
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2942]/95 via-[#0F2942]/85 to-[#0F2942]/60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-[#F3D5C0] text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-5">
              <Sparkles size={14} />
              Los Cabos Private Villa &amp; Resort Provisioning
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
              Cabo Grocery &amp; Liquor Concierge
            </h1>
            <p className="mt-4 text-slate-200 text-base sm:text-lg leading-relaxed max-w-2xl">
              Skip the supermarket lines and start your vacation the moment you land. Shop exact
              brands from <strong className="text-white">Costco</strong>,{' '}
              <strong className="text-white">Walmart</strong>, and{' '}
              <strong className="text-white">Top-Shelf Liquor Stores</strong> — chilled, stocked,
              and delivered right to your villa or resort in Cabo San Lucas &amp; San José del Cabo.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="inline-flex items-center gap-2 bg-[#C86D51] hover:bg-[#B45B40] text-white font-bold text-sm px-5 py-3 rounded-xl shadow-lg transition-all active:scale-95"
              >
                <Plus size={18} />
                Request Custom Item
              </button>

              <button
                type="button"
                onClick={() => setOrdersModalOpen(true)}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-sm px-5 py-3 rounded-xl transition-all"
              >
                <User size={17} />
                {customer ? `My Orders (${customerOrders.length})` : 'My Orders / Sign In'}
              </button>

              <Link
                href={`/${lang}/grocery-liquor-concierge/admin`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white px-3 py-2.5 rounded-xl border border-white/15 hover:border-white/30 transition-all ml-auto"
              >
                <Lock size={13} />
                Shopper / Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRANSPARENT FEE & TRUST BAR ================= */}
      <div className="bg-white border-b border-[#E8E2D9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm font-semibold text-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#C86D51] shrink-0" />
            <span>Transparent 40% Concierge &amp; Delivery Fee on Store Receipt</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={18} className="text-[#0F2942] shrink-0" />
            <span>Pre-Stock Before Arrival Available</span>
          </div>
          <div className="flex items-center gap-2">
            <Wine size={18} className="text-[#C86D51] shrink-0" />
            <span>Chilled Beer, Wine &amp; Top-Shelf Tequila</span>
          </div>
        </div>
      </div>

      {/* ================= MAIN SHOPPING AREA ================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* STORE NAVIGATION TABS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {STORES.map((store) => {
            const isActive = activeStore === store.id;
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => {
                  setActiveStore(store.id);
                  setActiveCategory('All');
                }}
                className={`text-left p-4 rounded-2xl border-2 transition-all ${
                  isActive
                    ? 'bg-[#0F2942] text-white border-[#0F2942] shadow-lg'
                    : 'bg-white text-[#0F2942] border-[#E8E2D9] hover:border-[#C86D51]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <Store
                    size={18}
                    className={isActive ? 'text-[#F3D5C0]' : 'text-[#C86D51]'}
                  />
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/15 text-[#F3D5C0]'
                        : 'bg-[#FAF8F5] text-slate-500 border border-[#E8E2D9]'
                    }`}
                  >
                    {store.badge}
                  </span>
                </div>
                <div className="font-black text-base sm:text-lg tracking-tight">
                  {store.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* SEARCH BAR + CATEGORY FILTERS */}
        <div className="bg-white rounded-2xl border border-[#E8E2D9] p-4 sm:p-5 mb-8 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exact brand, bottle, or grocery item (e.g., Clase Azul, Pacifico, Avocados)..."
                className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl pl-10 pr-4 py-3 text-sm font-medium text-[#0F2942] focus:bg-white focus:border-[#0F2942] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setCustomModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 bg-[#FAF8F5] hover:bg-[#0F2942] text-[#0F2942] hover:text-white border border-[#0F2942]/20 font-bold text-xs sm:text-sm px-4 py-3 rounded-xl transition-colors shrink-0"
            >
              <Upload size={16} />
              Can’t find it? Custom Item Request
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeCategory === cat
                    ? 'bg-[#C86D51] text-white shadow-sm'
                    : 'bg-[#FAF8F5] text-slate-600 hover:bg-[#EFEAE2] border border-[#E8E2D9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* PRODUCT GRID */}
        {loading ? (
          <div className="text-center py-20 text-slate-500 font-semibold">
            Loading Cabo Concierge Catalog...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E8E2D9] rounded-3xl p-12 text-center">
            <p className="text-lg font-bold text-[#0F2942]">
              No catalog items matched your search.
            </p>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Need a specific brand, gluten-free snack, or rare bottle? Add it as a Custom Item
              Request and our personal shoppers will find it for you.
            </p>
            <button
              type="button"
              onClick={() => setCustomModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#C86D51] hover:bg-[#B45B40] text-white font-bold text-sm px-6 py-3 rounded-xl"
            >
              <Plus size={18} />
              Add Custom Item Request
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const qtyInCart = getCartQty(product.id);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl border border-[#E8E2D9] overflow-hidden shadow-[0_4px_20px_rgba(15,41,66,0.04)] hover:shadow-[0_12px_30px_rgba(15,41,66,0.08)] transition-all flex flex-col"
                >
                  <div className="relative h-44 bg-[#FAF8F5] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="bg-[#0F2942]/90 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        {getStoreLabel(product.store, 'en')}
                      </span>
                    </div>
                    {product.popularInCabo && (
                      <span className="absolute top-3 right-3 bg-[#C86D51] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Popular
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#C86D51]">
                        {product.brand}
                      </p>
                      <h3 className="text-sm sm:text-base font-black text-[#0F2942] leading-snug mt-0.5">
                        {product.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 mt-1">
                        Size: <span className="text-slate-700">{product.size}</span>
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F0EAE1] flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] font-bold uppercase text-slate-400">
                          Est. Price
                        </span>
                        <span className="text-lg font-black text-[#0F2942]">
                          ${Number(product.priceUsd).toFixed(2)}{' '}
                          <span className="text-[10px] font-bold text-slate-400">USD</span>
                        </span>
                      </div>

                      {qtyInCart === 0 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          className="inline-flex items-center gap-1.5 bg-[#0F2942] hover:bg-[#193C5E] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all active:scale-95"
                        >
                          <Plus size={15} />
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-[#FAF8F5] border border-[#0F2942]/20 rounded-xl p-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            className="w-7 h-7 rounded-lg bg-white hover:bg-slate-100 text-[#0F2942] flex items-center justify-center border border-[#E8E2D9]"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center text-sm font-black text-[#0F2942]">
                            {qtyInCart}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            className="w-7 h-7 rounded-lg bg-[#0F2942] hover:bg-[#193C5E] text-white flex items-center justify-center"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ================= FLOATING CART BAR ================= */}
      {cartCount > 0 && (
        <div className="fixed bottom-5 right-5 left-5 sm:left-auto z-50">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full sm:w-auto bg-[#0F2942] hover:bg-[#193C5E] text-white rounded-2xl px-6 py-4 shadow-[0_15px_40px_rgba(15,41,66,0.35)] border border-white/15 flex items-center justify-between sm:justify-start gap-5 transition-all active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="relative bg-[#C86D51] p-2.5 rounded-xl">
                <ShoppingBag size={20} />
                <span className="absolute -top-2 -right-2 bg-white text-[#0F2942] text-[11px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow">
                  {cartCount}
                </span>
              </div>
              <div className="text-left">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#F3D5C0]">
                  View Concierge Cart
                </span>
                <span className="block text-sm font-black">
                  Est. Total: ${grandTotal.toFixed(2)} USD
                </span>
              </div>
            </div>
            <ChevronRight size={20} className="text-[#F3D5C0]" />
          </button>
        </div>
      )}

      {/* ================= CUSTOM ITEM REQUEST MODAL ================= */}
      {customModalOpen && (
        <div
          className="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCustomModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E8E2D9] shadow-2xl p-6 sm:p-8 relative"
          >
            <button
              type="button"
              onClick={() => setCustomModalOpen(false)}
              className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0F2942] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              Close <X size={15} />
            </button>

            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C86D51]">
              Special Request
            </span>
            <h2 className="text-2xl font-black text-[#0F2942] mt-0.5">
              Custom Item Request
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-6">
              Add any brand, dietary item, or specific bottle not listed in our catalog. Upload a
              photo or screenshot so our personal shoppers grab the exact item.
            </p>

            <form onSubmit={handleAddCustomItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Preferred Store *
                  </label>
                  <select
                    value={customForm.store}
                    onChange={(e) => setCustomForm({ ...customForm, store: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:border-[#0F2942]"
                  >
                    <option value="costco">Costco</option>
                    <option value="walmart">Walmart</option>
                    <option value="liquor">Liquor Store</option>
                    <option value="any">Any Store</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Siete, Kirkland, Casamigos"
                    value={customForm.brand}
                    onChange={(e) => setCustomForm({ ...customForm, brand: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:border-[#0F2942]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Exact Product Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Grain-Free Sea Salt Tortilla Chips"
                  value={customForm.name}
                  onChange={(e) => setCustomForm({ ...customForm, name: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:border-[#0F2942]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Size / Weight
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 1.75L / 13 oz"
                    value={customForm.size}
                    onChange={(e) => setCustomForm({ ...customForm, size: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:border-[#0F2942]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    required
                    value={customForm.qty}
                    onChange={(e) => setCustomForm({ ...customForm, qty: e.target.value })}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2.5 text-sm font-bold text-center text-[#0F2942] outline-none focus:border-[#0F2942]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Est. USD
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    placeholder="$15"
                    value={customForm.estimatedPrice}
                    onChange={(e) =>
                      setCustomForm({ ...customForm, estimatedPrice: e.target.value })
                    }
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3 py-2.5 text-sm font-bold text-[#0F2942] outline-none focus:border-[#0F2942]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  If Out of Stock (Substitution Preference) *
                </label>
                <select
                  value={customForm.substitution}
                  onChange={(e) => setCustomForm({ ...customForm, substitution: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0F2942] outline-none focus:border-[#0F2942]"
                >
                  {SUBSTITUTION_RULES.map((rule) => (
                    <option key={rule.id} value={rule.id}>
                      {rule.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Upload Product Photo or Screenshot (Optional)
                </label>
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#D8CFC2] hover:border-[#C86D51] rounded-2xl p-4 bg-[#FAF8F5] cursor-pointer transition-colors">
                  {customForm.image ? (
                    <div className="flex items-center gap-3 w-full">
                      <img
                        src={customForm.image}
                        alt="Preview"
                        className="w-16 h-16 rounded-xl object-cover border border-[#E8E2D9]"
                      />
                      <div className="text-left flex-1">
                        <p className="text-xs font-bold text-[#0F2942]">Photo attached!</p>
                        <p className="text-[11px] text-slate-500">Click to replace image</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <ImageIcon size={24} className="text-[#C86D51] mb-1.5" />
                      <span className="text-xs font-bold text-[#0F2942]">
                        Tap to upload photo or screenshot
                      </span>
                      <span className="text-[11px] text-slate-400">JPG, PNG or WEBP</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="w-full bg-[#0F2942] hover:bg-[#193C5E] text-white font-black py-3.5 rounded-xl text-sm shadow-lg transition-all"
              >
                Add Custom Item to Cart
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= CART & CABO CHECKOUT DRAWER ================= */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-xs flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col"
          >
            <div className="sticky top-0 z-20 bg-white border-b border-[#E8E2D9] px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-[#0F2942]">Your Cabo Provisioning Cart</h2>
                <p className="text-xs text-slate-500 font-medium">
                  Grouped by store · 40% Concierge &amp; Delivery Fee
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="px-3 py-1.5 rounded-full bg-[#0F2942] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                Close <X size={15} />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-slate-500">
                  <ShoppingBag size={40} className="mx-auto text-slate-300 mb-3" />
                  <p className="font-bold text-[#0F2942]">Your cart is empty</p>
                  <p className="text-xs mt-1">
                    Browse Costco, Walmart, or Liquor &amp; Wine to start stocking your Cabo stay.
                  </p>
                </div>
              ) : (
                <>
                  {/* SUMMARY GROUPED BY STORE */}
                  <div className="space-y-4">
                    {Object.entries(cartByStore).map(([storeKey, items]) => (
                      <div
                        key={storeKey}
                        className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4"
                      >
                        <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E8E2D9]">
                          <span className="text-xs font-black uppercase tracking-wider text-[#0F2942] flex items-center gap-1.5">
                            <Store size={14} className="text-[#C86D51]" />
                            {getStoreLabel(storeKey, 'en')}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {items.reduce((a, b) => a + b.qty, 0)} items
                          </span>
                        </div>

                        <div className="space-y-3">
                          {items.map((item) => (
                            <div
                              key={item.id}
                              className="bg-white rounded-xl p-3 border border-[#E8E2D9] flex items-center gap-3"
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#E8E2D9]"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-[#FAF8F5] flex items-center justify-center shrink-0 border border-[#E8E2D9] text-slate-400">
                                  <ShoppingBag size={18} />
                                </div>
                              )}

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[10px] font-bold uppercase text-[#C86D51]">
                                    {item.brand}
                                  </span>
                                  {item.isCustom && (
                                    <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                      Custom
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-bold text-[#0F2942] truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {item.size} · ${(item.priceUsd * item.qty).toFixed(2)} USD
                                </p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.id, -1)}
                                  className="w-6 h-6 rounded-md bg-[#FAF8F5] border border-[#E8E2D9] flex items-center justify-center text-[#0F2942]"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="w-5 text-center text-xs font-black">
                                  {item.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(item.id, 1)}
                                  className="w-6 h-6 rounded-md bg-[#0F2942] text-white flex items-center justify-center"
                                >
                                  <Plus size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeFromCart(item.id)}
                                  className="ml-1 text-slate-400 hover:text-red-500"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* TOTALS BREAKDOWN WITH 40% CONCIERGE FEE */}
                  <div className="bg-[#0F2942] text-white rounded-2xl p-5 space-y-2.5">
                    <div className="flex justify-between text-sm text-slate-300">
                      <span>Estimated Grocery &amp; Liquor Ticket</span>
                      <span className="font-bold text-white">${subtotal.toFixed(2)} USD</span>
                    </div>
                    <div className="flex justify-between text-sm text-[#F3D5C0]">
                      <span>Concierge Shopping &amp; Delivery Fee (40%)</span>
                      <span className="font-bold">${conciergeFee.toFixed(2)} USD</span>
                    </div>
                    <div className="border-t border-white/15 pt-2.5 flex justify-between items-baseline">
                      <span className="text-sm font-bold uppercase tracking-wider">
                        Estimated Total
                      </span>
                      <span className="text-2xl font-black">${grandTotal.toFixed(2)} USD</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug pt-1">
                      * Original store receipts are always provided upon delivery. Final concierge
                      fee is 40% of the actual store receipt.
                    </p>
                  </div>

                  {/* CABO DELIVERY DETAILS FORM */}
                  <form onSubmit={handlePlaceOrder} className="space-y-4 pt-2">
                    <h3 className="text-base font-black text-[#0F2942] flex items-center gap-2">
                      <MapPin size={18} className="text-[#C86D51]" />
                      Los Cabos Delivery Details
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Ashley Mitchell"
                          value={deliveryForm.fullName}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, fullName: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Email *
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="you@email.com"
                          value={deliveryForm.email}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, email: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          WhatsApp / Mobile Phone *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="+1 (310) 555-0194"
                          value={deliveryForm.phone}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, phone: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Resort / Villa / Airbnb Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Pedregal Villa, Montage, Waldorf"
                          value={deliveryForm.resort}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, resort: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Arrival Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={deliveryForm.arrivalDate}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, arrivalDate: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Preferred Delivery Time *
                        </label>
                        <input
                          type="time"
                          required
                          value={deliveryForm.deliveryTime}
                          onChange={(e) =>
                            setDeliveryForm({ ...deliveryForm, deliveryTime: e.target.value })
                          }
                          className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                        />
                      </div>
                    </div>

                    <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E2D9] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deliveryForm.preStock}
                        onChange={(e) =>
                          setDeliveryForm({ ...deliveryForm, preStock: e.target.checked })
                        }
                        className="mt-1 w-4 h-4 accent-[#0F2942]"
                      />
                      <div>
                        <span className="block text-sm font-bold text-[#0F2942]">
                          Pre-stock before arrival
                        </span>
                        <span className="block text-xs text-slate-500">
                          Coordinate with your villa concierge or property manager so drinks are
                          chilled and kitchen is stocked before check-in.
                        </span>
                      </div>
                    </label>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Delivery Notes / Property Manager Contact (Optional)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Gate code, villa butler name, chill preferences..."
                        value={deliveryForm.notes}
                        onChange={(e) =>
                          setDeliveryForm({ ...deliveryForm, notes: e.target.value })
                        }
                        className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#C86D51] hover:bg-[#B45B40] text-white font-black py-4 rounded-xl text-sm shadow-lg transition-all disabled:opacity-50"
                    >
                      {submitting
                        ? 'Submitting Concierge Order...'
                        : `Submit Concierge Order · Est. $${grandTotal.toFixed(2)} USD`}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MY ORDERS (CUSTOMER HISTORY) MODAL ================= */}
      {ordersModalOpen && (
        <div
          className="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOrdersModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-[#E8E2D9] shadow-2xl p-6 sm:p-8 relative"
          >
            <button
              type="button"
              onClick={() => setOrdersModalOpen(false)}
              className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0F2942] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              Close <X size={15} />
            </button>

            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C86D51]">
              Returning Guests
            </span>
            <h2 className="text-2xl font-black text-[#0F2942] mt-0.5">My Orders &amp; Reorder</h2>

            {!customer ? (
              <div className="mt-5 space-y-4">
                <p className="text-sm text-slate-600">
                  Sign in with your email to view your past Cabo grocery &amp; liquor lists and
                  reorder your favorites in one click.
                </p>
                <form onSubmit={handleCustomerLogin} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Your Name (Optional)"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-[#0F2942]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-[#0F2942]"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#0F2942] hover:bg-[#193C5E] text-white font-bold py-3 rounded-xl text-sm"
                  >
                    Continue with Email
                  </button>
                </form>

                <div className="pt-3 border-t border-[#E8E2D9] text-center">
                  <button
                    type="button"
                    onClick={handleDemoCustomerLogin}
                    className="text-xs font-bold text-[#C86D51] hover:underline"
                  >
                    Try Demo Account (ashley.mitchell@example.com) →
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                <div className="flex items-center justify-between bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-4 py-3">
                  <div>
                    <p className="text-xs font-bold text-[#0F2942]">{customer.name}</p>
                    <p className="text-[11px] text-slate-500">{customer.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomer(null);
                      setSavedCustomer(null);
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-red-600"
                  >
                    Sign Out
                  </button>
                </div>

                {customerOrders.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-8">
                    No previous orders found for {customer.email}. Your next order will appear here
                    for easy one-click reordering!
                  </p>
                ) : (
                  customerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="border border-[#E8E2D9] rounded-2xl p-4 space-y-3 bg-[#FAF8F5]/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E8E2D9]">
                        <div>
                          <span className="text-xs font-black text-[#0F2942]">{ord.id}</span>
                          <span className="text-xs text-slate-500 ml-2">
                            {ord.customer?.resort} · {ord.customer?.arrivalDate}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReorderAll(ord)}
                          className="inline-flex items-center gap-1.5 bg-[#0F2942] hover:bg-[#193C5E] text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                        >
                          <RotateCcw size={13} />
                          Reorder All
                        </button>
                      </div>

                      <div className="space-y-2">
                        {ord.items.map((item, idx) => (
                          <div
                            key={`${ord.id}-${idx}`}
                            className="bg-white rounded-xl p-2.5 border border-[#E8E2D9] flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#0F2942] truncate">
                                {item.qty}x {item.brand} — {item.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.size} · {getStoreLabel(item.store, 'en')}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => addToCart(item, 1)}
                              className="text-xs font-bold text-[#C86D51] hover:bg-[#FAF8F5] border border-[#E8E2D9] px-2.5 py-1.5 rounded-lg shrink-0"
                            >
                              + Add
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= ORDER CONFIRMATION MODAL ================= */}
      {confirmedOrder && (
        <div
          className="fixed inset-0 z-[140] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl border border-[#E8E2D9] shadow-2xl p-8 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-2xl font-black text-[#0F2942]">Order Received!</h2>
            <p className="text-sm text-slate-600 mt-2">
              Order <strong className="text-[#0F2942]">{confirmedOrder.id}</strong> has been sent
              to our Los Cabos personal shoppers.
            </p>

            <div className="bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4 my-5 text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Location:</span>
                <span className="font-bold text-[#0F2942]">{confirmedOrder.customer.resort}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Arrival / Delivery:</span>
                <span className="font-bold text-[#0F2942]">
                  {confirmedOrder.customer.arrivalDate} at {confirmedOrder.customer.deliveryTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Est. Total (incl. 40% fee):</span>
                <span className="font-black text-[#C86D51]">
                  ${confirmedOrder.total.toFixed(2)} USD
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <a
                href={`https://wa.me/526121943286?text=${encodeURIComponent(
                  `Hi Ballard Tours Concierge! I just submitted Grocery & Liquor order ${confirmedOrder.id} for ${confirmedOrder.customer.resort}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm"
              >
                <MessageCircle size={18} />
                Confirm via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="w-full bg-[#FAF8F5] hover:bg-[#EFEAE2] text-[#0F2942] font-bold py-3 rounded-xl text-sm"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
