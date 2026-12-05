// src/data/groceryConciergeData.js
// Arquitectura de datos y persistencia híbrida (Firebase Firestore + respaldo localStorage)
// para el servicio Cabo Grocery & Liquor Concierge (Tarifa 40% sobre ticket).

import { collection, doc, getDocs, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';

export const CONCIERGE_FEE_RATE = 0.4; // 40% sobre el ticket estimado del cliente

export const STORES = [
  { id: 'costco', label: 'Costco', labelEs: 'Costco Los Cabos', badge: 'Bulk & Villa Favorites' },
  { id: 'walmart', label: 'Walmart', labelEs: 'Walmart / Chedraui', badge: 'Everyday Essentials' },
  { id: 'liquor', label: 'Liquor & Wine', labelEs: 'Licorería y Vinos', badge: 'Top-Shelf Spirits' },
  { id: 'popular', label: 'Recently Ordered', labelEs: 'Populares en Cabo', badge: 'Popular in Cabo' }
];

export const CATEGORIES = [
  'All',
  'Tequila & Mezcal',
  'Vodka & Spirits',
  'Wine & Champagne',
  'Beer & Seltzers',
  'Produce',
  'Meat & Seafood',
  'Snacks & Pantry',
  'Breakfast & Dairy',
  'Mixers & Ice',
  'Beach & Essentials'
];

export const SUBSTITUTION_RULES = [
  {
    id: 'similar',
    labelEn: 'Replace with similar brand',
    labelEs: 'Sustituir por marca similar'
  },
  {
    id: 'whatsapp',
    labelEn: 'Message me on WhatsApp',
    labelEs: 'Escribirme por WhatsApp antes de sustituir'
  },
  {
    id: 'refund',
    labelEn: 'Refund / Do not substitute',
    labelEs: 'No sustituir / Reembolsar'
  }
];

export const INITIAL_GROCERY_CATALOG = [
  // ================= COSTCO =================
  {
    id: 'costco-pacificos-24',
    store: 'costco',
    category: 'Beer & Seltzers',
    brand: 'Pacifico Clara',
    name: 'Pacifico Clara Mexican Pilsner Cans',
    size: '24-Pack (12 oz / 355 ml)',
    priceUsd: 24.5,
    popularInCabo: true,
    orderCount: 148,
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-kirkland-margarita',
    store: 'costco',
    category: 'Tequila & Mezcal',
    brand: 'Kirkland Signature',
    name: 'Golden Margarita Ready-to-Drink',
    size: '1.75L Bottle',
    priceUsd: 16.0,
    popularInCabo: true,
    orderCount: 132,
    image: 'https://images.unsplash.com/photo-1556855810-ac404aa91e85?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-avocados',
    store: 'costco',
    category: 'Produce',
    brand: 'Michoacán Premium',
    name: 'Organic Hass Avocados Mesh Bag',
    size: '6-Count Bag (~2.5 lbs)',
    priceUsd: 11.5,
    popularInCabo: true,
    orderCount: 119,
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-ribeye',
    store: 'costco',
    category: 'Meat & Seafood',
    brand: 'Kirkland USDA Choice',
    name: 'Boneless Beef Ribeye Steaks (Grill Pack)',
    size: '4-Pack (~3.5 lbs / 1.6 kg)',
    priceUsd: 58.0,
    popularInCabo: true,
    orderCount: 94,
    image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-kirkland-water',
    store: 'costco',
    category: 'Mixers & Ice',
    brand: 'Kirkland Signature',
    name: 'Purified Drinking Water',
    size: '40-Pack (16.9 oz / 500 ml)',
    priceUsd: 7.5,
    popularInCabo: true,
    orderCount: 165,
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-tortilla-chips',
    store: 'costco',
    category: 'Snacks & Pantry',
    brand: 'Kirkland Signature',
    name: 'Organic Yellow Corn Tortilla Chips',
    size: '40 oz (1.13 kg) Party Bag',
    priceUsd: 8.5,
    popularInCabo: true,
    orderCount: 108,
    image: 'https://images.unsplash.com/photo-1613919113640-25732ec5e61f?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-whiteclaw-24',
    store: 'costco',
    category: 'Beer & Seltzers',
    brand: 'White Claw',
    name: 'Hard Seltzer Variety Pack No. 1',
    size: '24-Pack (12 oz Cans)',
    priceUsd: 34.0,
    popularInCabo: true,
    orderCount: 121,
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-shrimp-platter',
    store: 'costco',
    category: 'Meat & Seafood',
    brand: 'Kirkland Signature',
    name: 'Wild-Caught Cooked Tail-On Jumbo Shrimp',
    size: '2 lb Bag (21-25 ct)',
    priceUsd: 26.0,
    popularInCabo: false,
    orderCount: 54,
    image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-croissants',
    store: 'costco',
    category: 'Breakfast & Dairy',
    brand: 'Costco Bakery',
    name: 'All-Butter Fresh Baked Croissants',
    size: '12-Count Box',
    priceUsd: 8.9,
    popularInCabo: false,
    orderCount: 67,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'costco-coffee-beans',
    store: 'costco',
    category: 'Breakfast & Dairy',
    brand: 'Starbucks',
    name: 'Pike Place Medium Roast Whole Bean Coffee',
    size: '2.5 lb (1.13 kg) Bag',
    priceUsd: 22.0,
    popularInCabo: false,
    orderCount: 49,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80'
  },

  // ================= WALMART =================
  {
    id: 'walmart-fresh-limes',
    store: 'walmart',
    category: 'Produce',
    brand: 'Baja Fresh Produce',
    name: 'Fresh Mexican Key Limes (Limón con Semilla)',
    size: '2 lb Bag (~25 Limes)',
    priceUsd: 4.5,
    popularInCabo: true,
    orderCount: 155,
    image: 'https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-pico-de-gallo',
    store: 'walmart',
    category: 'Produce',
    brand: 'Cabo Fresh Deli',
    name: 'Fresh Handmade Pico de Gallo & Guacamole Combo',
    size: '2 x 16 oz Tubs',
    priceUsd: 11.0,
    popularInCabo: true,
    orderCount: 102,
    image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-topo-chico',
    store: 'walmart',
    category: 'Mixers & Ice',
    brand: 'Topo Chico',
    name: 'Mineral Sparkling Water Glass Bottles',
    size: '12-Pack (12 oz / 355 ml)',
    priceUsd: 16.5,
    popularInCabo: true,
    orderCount: 141,
    image: 'https://images.unsplash.com/photo-1598614187854-26a60e982dc4?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-eggs-bacon',
    store: 'walmart',
    category: 'Breakfast & Dairy',
    brand: 'San Juan / FUD',
    name: 'Large White Eggs (18 ct) + Smoked Bacon Pack',
    size: '18 Eggs + 500g Bacon',
    priceUsd: 13.5,
    popularInCabo: false,
    orderCount: 73,
    image: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-oat-milk',
    store: 'walmart',
    category: 'Breakfast & Dairy',
    brand: 'Silk',
    name: 'Unsweetened Almond & Oat Milk',
    size: '2 x 1L Cartons',
    priceUsd: 7.5,
    popularInCabo: false,
    orderCount: 58,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-ice-bags',
    store: 'walmart',
    category: 'Mixers & Ice',
    brand: 'Cabo Crystal Ice',
    name: 'Purified Cocktail Ice Cubes',
    size: '3 x 5 kg Bags (33 lbs Total)',
    priceUsd: 9.0,
    popularInCabo: true,
    orderCount: 129,
    image: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-sunscreen-reef',
    store: 'walmart',
    category: 'Beach & Essentials',
    brand: 'Sun Bum',
    name: 'Original SPF 50 Reef-Friendly Sunscreen Spray',
    size: '6 oz Bottle',
    priceUsd: 19.5,
    popularInCabo: true,
    orderCount: 88,
    image: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-berries',
    store: 'walmart',
    category: 'Produce',
    brand: 'Driscoll’s',
    name: 'Fresh Strawberries, Blueberries & Raspberries Trio',
    size: '3 Clamshells (1.5 lbs Total)',
    priceUsd: 14.0,
    popularInCabo: false,
    orderCount: 61,
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'walmart-mixers-pack',
    store: 'walmart',
    category: 'Mixers & Ice',
    brand: 'Schweppes / Squirt',
    name: 'Tonic Water, Club Soda & Grapefruit Squirt Pack',
    size: '18 Cans Mixed Pack',
    priceUsd: 15.0,
    popularInCabo: false,
    orderCount: 64,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80'
  },

  // ================= LIQUOR & WINE =================
  {
    id: 'liquor-clase-azul-repo',
    store: 'liquor',
    category: 'Tequila & Mezcal',
    brand: 'Clase Azul',
    name: 'Clase Azul Reposado 100% Blue Agave Tequila',
    size: '750 ml Ceramic Decanter',
    priceUsd: 175.0,
    popularInCabo: true,
    orderCount: 162,
    image: 'https://images.unsplash.com/photo-1516535794938-6063878f08cc?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-don-julio-1942',
    store: 'liquor',
    category: 'Tequila & Mezcal',
    brand: 'Don Julio',
    name: 'Don Julio 1942 Añejo Tequila',
    size: '750 ml Bottle',
    priceUsd: 185.0,
    popularInCabo: true,
    orderCount: 149,
    image: 'https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-casamigos-blanco',
    store: 'liquor',
    category: 'Tequila & Mezcal',
    brand: 'Casamigos',
    name: 'Casamigos Blanco Tequila',
    size: '750 ml Bottle',
    priceUsd: 54.0,
    popularInCabo: true,
    orderCount: 138,
    image: 'https://images.unsplash.com/photo-1614313511387-1436a4480ebb?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-titos-175',
    store: 'liquor',
    category: 'Vodka & Spirits',
    brand: 'Tito’s Handmade',
    name: 'Tito’s Handmade Gluten-Free Vodka',
    size: '1.75L Handle Bottle',
    priceUsd: 39.0,
    popularInCabo: true,
    orderCount: 127,
    image: 'https://images.unsplash.com/photo-1598018553943-29ace5bf9867?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-veuve-clicquot',
    store: 'liquor',
    category: 'Wine & Champagne',
    brand: 'Veuve Clicquot',
    name: 'Yellow Label Brut Champagne',
    size: '750 ml Bottle (Chilled)',
    priceUsd: 72.0,
    popularInCabo: true,
    orderCount: 115,
    image: 'https://images.unsplash.com/photo-1594372365401-3b5ff14eaaed?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-whispering-angel',
    store: 'liquor',
    category: 'Wine & Champagne',
    brand: 'Château d’Esclans',
    name: 'Whispering Angel Côtes de Provence Rosé',
    size: '750 ml Bottle',
    priceUsd: 29.0,
    popularInCabo: true,
    orderCount: 104,
    image: 'https://images.unsplash.com/photo-1558001373-7b93ee48ffa0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-modelo-24',
    store: 'liquor',
    category: 'Beer & Seltzers',
    brand: 'Modelo Especial',
    name: 'Modelo Especial Mexican Lager Bottles',
    size: '24-Pack (12 oz Bottles)',
    priceUsd: 26.0,
    popularInCabo: true,
    orderCount: 133,
    image: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'liquor-casamigos-mezcal',
    store: 'liquor',
    category: 'Tequila & Mezcal',
    brand: 'Casamigos',
    name: 'Casamigos Joven Artisanal Mezcal',
    size: '750 ml Bottle',
    priceUsd: 64.0,
    popularInCabo: false,
    orderCount: 77,
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=600&q=80'
  }
];

export const INITIAL_MOCK_ORDERS = [
  {
    id: 'CABO-GL-8492',
    createdAt: '2026-12-04T18:20:00Z',
    status: 'Pendiente', // Pendiente | Comprando | Entregado
    customer: {
      fullName: 'Ashley & Ryan Mitchell',
      email: 'ashley.mitchell@example.com',
      phone: '+1 310 555 0194',
      resort: 'Pedregal Villa — Casa del Sol #14',
      arrivalDate: '2026-12-08',
      deliveryTime: '14:00',
      preStock: true,
      notes: 'Please chill the Pacifico, Champagne and White Claw before we arrive at 3:00 PM.'
    },
    subtotal: 298.5,
    conciergeFee: 119.4,
    total: 417.9,
    items: [
      {
        id: 'costco-pacificos-24',
        store: 'costco',
        brand: 'Pacifico Clara',
        name: 'Pacifico Clara Mexican Pilsner Cans',
        size: '24-Pack (12 oz / 355 ml)',
        priceUsd: 24.5,
        qty: 2,
        isCustom: false,
        substitution: 'similar',
        shopperStatus: 'pending', // pending | found | out_of_stock
        image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'walmart-fresh-limes',
        store: 'walmart',
        brand: 'Baja Fresh Produce',
        name: 'Fresh Mexican Key Limes (Limón con Semilla)',
        size: '2 lb Bag (~25 Limes)',
        priceUsd: 4.5,
        qty: 2,
        isCustom: false,
        substitution: 'similar',
        shopperStatus: 'pending',
        image: 'https://images.unsplash.com/photo-1590502593747-42a996133562?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'liquor-clase-azul-repo',
        store: 'liquor',
        brand: 'Clase Azul',
        name: 'Clase Azul Reposado 100% Blue Agave Tequila',
        size: '750 ml Ceramic Decanter',
        priceUsd: 175.0,
        qty: 1,
        isCustom: false,
        substitution: 'whatsapp',
        shopperStatus: 'pending',
        image: 'https://images.unsplash.com/photo-1516535794938-6063878f08cc?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'custom-siete-chips',
        store: 'costco',
        brand: 'Siete',
        name: 'Siete Grain Free Sea Salt Tortilla Chips',
        size: 'Family Size 13 oz Bag',
        priceUsd: 12.0,
        qty: 2,
        isCustom: true,
        substitution: 'whatsapp',
        shopperStatus: 'pending',
        image: 'https://images.unsplash.com/photo-1613919113640-25732ec5e61f?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'custom-liquid-iv',
        store: 'costco',
        brand: 'Liquid I.V.',
        name: 'Hydration Multiplier Passion Fruit Electrolytes',
        size: '30-Stick Pack',
        priceUsd: 41.5,
        qty: 1,
        isCustom: true,
        substitution: 'similar',
        shopperStatus: 'pending',
        image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=600&q=80'
      }
    ]
  },
  {
    id: 'CABO-GL-8410',
    createdAt: '2026-12-03T15:05:00Z',
    status: 'Comprando',
    customer: {
      fullName: 'David & Sarah Brooks',
      email: 'david.brooks@example.com',
      phone: '+1 415 555 0148',
      resort: 'One&Only Palmilla — Villa 204',
      arrivalDate: '2026-12-06',
      deliveryTime: '11:30',
      preStock: true,
      notes: 'Leave with villa butler if we are still at the airport.'
    },
    subtotal: 204.5,
    conciergeFee: 81.8,
    total: 286.3,
    items: [
      {
        id: 'liquor-veuve-clicquot',
        store: 'liquor',
        brand: 'Veuve Clicquot',
        name: 'Yellow Label Brut Champagne',
        size: '750 ml Bottle (Chilled)',
        priceUsd: 72.0,
        qty: 2,
        isCustom: false,
        substitution: 'refund',
        shopperStatus: 'found',
        image: 'https://images.unsplash.com/photo-1594372365401-3b5ff14eaaed?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'walmart-topo-chico',
        store: 'walmart',
        brand: 'Topo Chico',
        name: 'Mineral Sparkling Water Glass Bottles',
        size: '12-Pack (12 oz / 355 ml)',
        priceUsd: 16.5,
        qty: 2,
        isCustom: false,
        substitution: 'similar',
        shopperStatus: 'found',
        image: 'https://images.unsplash.com/photo-1598614187854-26a60e982dc4?auto=format&fit=crop&w=600&q=80'
      },
      {
        id: 'custom-siete-chips-2',
        store: 'costco',
        brand: 'Siete',
        name: 'Siete Grain Free Sea Salt Tortilla Chips',
        size: 'Family Size 13 oz Bag',
        priceUsd: 12.0,
        qty: 2,
        isCustom: true,
        substitution: 'whatsapp',
        shopperStatus: 'pending',
        image: 'https://images.unsplash.com/photo-1613919113640-25732ec5e61f?auto=format&fit=crop&w=600&q=80'
      }
    ]
  }
];

const LS_CATALOG_KEY = 'cabo_grocery_catalog_v1';
const LS_ORDERS_KEY = 'cabo_grocery_orders_v1';
const LS_CUSTOMER_KEY = 'cabo_grocery_customer_v1';

// ================= PERSISTENCIA HÍBRIDA (FIRESTORE + LOCALSTORAGE) =================

export async function loadCatalog() {
  let local = null;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(LS_CATALOG_KEY);
      if (raw) local = JSON.parse(raw);
    } catch {}
  }

  try {
    const snap = await getDocs(collection(db, 'grocery_catalog'));
    if (!snap.empty) {
      const remote = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (typeof window !== 'undefined') {
        localStorage.setItem(LS_CATALOG_KEY, JSON.stringify(remote));
      }
      return remote;
    }
  } catch {
    // Fallback silencioso a localStorage / mock data si Firestore no tiene permisos aún
  }

  if (local && local.length > 0) return local;
  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_CATALOG_KEY, JSON.stringify(INITIAL_GROCERY_CATALOG));
  }
  return INITIAL_GROCERY_CATALOG;
}

export async function upsertCatalogItem(item) {
  const current = await loadCatalog();
  const exists = current.some((p) => p.id === item.id);
  const next = exists
    ? current.map((p) => (p.id === item.id ? item : p))
    : [item, ...current];

  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_CATALOG_KEY, JSON.stringify(next));
  }
  try {
    await setDoc(doc(db, 'grocery_catalog', item.id), item);
  } catch {}
  return next;
}

export async function bulkUpsertCatalogItems(incomingItems) {
  const current = await loadCatalog();
  const next = [...current];
  let createdCount = 0;
  let updatedCount = 0;

  for (const raw of incomingItems) {
    const normName = String(raw.name || '').trim().toLowerCase();
    const normStore = String(raw.store || 'costco').trim().toLowerCase();
    if (!normName) continue;

    const existingIdx = next.findIndex(
      (p) =>
        String(p.name || '').trim().toLowerCase() === normName &&
        String(p.store || '').trim().toLowerCase() === normStore
    );

    if (existingIdx >= 0) {
      const existing = next[existingIdx];
      const updated = {
        ...existing,
        priceUsd: Number(raw.priceUsd) || existing.priceUsd,
        brand: raw.brand?.trim() || existing.brand,
        size: raw.size?.trim() || existing.size,
        category: raw.category?.trim() || existing.category,
        image: raw.image?.trim() || existing.image
      };
      next[existingIdx] = updated;
      updatedCount += 1;
      try {
        await setDoc(doc(db, 'grocery_catalog', updated.id), updated);
      } catch {}
    } else {
      const newItem = {
        id: raw.id || `bulk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        store: normStore,
        category: raw.category?.trim() || 'Snacks & Pantry',
        brand: raw.brand?.trim() || 'Generic',
        name: raw.name.trim(),
        size: raw.size?.trim() || '1 Unit',
        priceUsd: Number(raw.priceUsd) || 10,
        popularInCabo: Boolean(raw.popularInCabo),
        orderCount: 0,
        image: raw.image?.trim() || ''
      };
      next.unshift(newItem);
      createdCount += 1;
      try {
        await setDoc(doc(db, 'grocery_catalog', newItem.id), newItem);
      } catch {}
    }
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_CATALOG_KEY, JSON.stringify(next));
  }
  return { catalog: next, createdCount, updatedCount };
}

export async function deleteCatalogItem(itemId) {
  const current = await loadCatalog();
  const next = current.filter((p) => p.id !== itemId);
  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_CATALOG_KEY, JSON.stringify(next));
  }
  try {
    await deleteDoc(doc(db, 'grocery_catalog', itemId));
  } catch {}
  return next;
}

export async function loadOrders() {
  let local = null;
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(LS_ORDERS_KEY);
      if (raw) local = JSON.parse(raw);
    } catch {}
  }

  try {
    const snap = await getDocs(collection(db, 'grocery_orders'));
    if (!snap.empty) {
      const remote = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (typeof window !== 'undefined') {
        localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(remote));
      }
      return remote;
    }
  } catch {}

  if (local && local.length > 0) return local;
  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(INITIAL_MOCK_ORDERS));
  }
  return INITIAL_MOCK_ORDERS;
}

export async function saveOrder(order) {
  const current = await loadOrders();
  const next = [order, ...current.filter((o) => o.id !== order.id)];
  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(next));
  }
  try {
    await setDoc(doc(db, 'grocery_orders', order.id), order);
  } catch {}
  return next;
}

export async function updateOrder(updatedOrder) {
  const current = await loadOrders();
  const next = current.map((o) => (o.id === updatedOrder.id ? updatedOrder : o));
  if (typeof window !== 'undefined') {
    localStorage.setItem(LS_ORDERS_KEY, JSON.stringify(next));
  }
  try {
    await setDoc(doc(db, 'grocery_orders', updatedOrder.id), updatedOrder);
  } catch {}
  return next;
}

export function getSavedCustomer() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LS_CUSTOMER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSavedCustomer(customer) {
  if (typeof window === 'undefined') return;
  if (!customer) {
    localStorage.removeItem(LS_CUSTOMER_KEY);
  } else {
    localStorage.setItem(LS_CUSTOMER_KEY, JSON.stringify(customer));
  }
}

export function getStoreLabel(storeId, lang = 'en') {
  const map = {
    costco: lang === 'es' ? 'Costco Los Cabos' : 'Costco',
    walmart: lang === 'es' ? 'Walmart' : 'Walmart',
    liquor: lang === 'es' ? 'Licorería y Vinos' : 'Liquor & Wine',
    any: lang === 'es' ? 'Cualquier Tienda' : 'Any Store'
  };
  return map[storeId] || storeId;
}

export function getSubstitutionLabel(ruleId, lang = 'en') {
  const found = SUBSTITUTION_RULES.find((r) => r.id === ruleId);
  if (!found) return ruleId;
  return lang === 'es' ? found.labelEs : found.labelEn;
}
