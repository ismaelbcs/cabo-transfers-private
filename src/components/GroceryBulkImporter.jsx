// src/components/GroceryBulkImporter.jsx
'use client';

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload,
  Download,
  Search,
  CheckCircle2,
  Trash2,
  Image as ImageIcon,
  RefreshCw,
  X,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { CATEGORIES, bulkUpsertCatalogItems } from '../data/groceryConciergeData';

// ================= MAPEO INTELIGENTE DE TIENDAS Y CATEGORÍAS =================
function normalizeStore(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s.includes('costco')) return 'costco';
  if (s.includes('walmart') || s.includes('chedraui') || s.includes('soriana')) return 'walmart';
  if (s.includes('liquor') || s.includes('licor') || s.includes('vino') || s.includes('wine')) return 'liquor';
  return 'costco';
}

function normalizeCategory(raw) {
  const c = String(raw || '').trim().toLowerCase();
  if (!c) return 'Snacks & Pantry';
  if (c.includes('carne') || c.includes('jamon') || c.includes('jamón') || c.includes('salchicha') || c.includes('meat') || c.includes('seafood')) {
    return 'Meat & Seafood';
  }
  if (c.includes('agua') || c.includes('mixer') || c.includes('hielo') || c.includes('ice')) {
    return 'Mixers & Ice';
  }
  if (c.includes('queso') || c.includes('pan') || c.includes('dairy') || c.includes('breakfast') || c.includes('leche') || c.includes('huevo')) {
    return 'Breakfast & Dairy';
  }
  if (c.includes('pastel') || c.includes('aceite') || c.includes('snack') || c.includes('pantry')) {
    return 'Snacks & Pantry';
  }
  if (c.includes('fruta') || c.includes('verdura') || c.includes('produce')) {
    return 'Produce';
  }
  if (c.includes('tequila') || c.includes('mezcal')) return 'Tequila & Mezcal';
  if (c.includes('vodka') || c.includes('spirit') || c.includes('whisky') || c.includes('rum')) return 'Vodka & Spirits';
  if (c.includes('vino') || c.includes('wine') || c.includes('champagne')) return 'Wine & Champagne';
  if (c.includes('cerveza') || c.includes('beer') || c.includes('seltzer')) return 'Beer & Seltzers';
  if (c.includes('beach') || c.includes('playa') || c.includes('sun')) return 'Beach & Essentials';
  // Si ya coincide exactamente con alguna categoría estándar
  const exact = CATEGORIES.find((cat) => cat.toLowerCase() === c);
  return exact || 'Snacks & Pantry';
}

// ================= PARSER UNIVERSAL (EXCEL .XLSX / .XLS Y CSV COMA O PUNTO Y COMA) =================
function normalizeHeaderCell(val) {
  return String(val || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function parseMatrixRows(matrix, convertMxnToUsd = false, mxnRate = 19.5) {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];

  // Buscar la fila de encabezados dentro de las primeras 10 filas (por si el Excel tiene título arriba)
  let headerRowIndex = -1;
  let colIdx = { name: -1, brand: -1, size: -1, store: -1, category: -1, price: -1, image: -1 };

  for (let r = 0; r < Math.min(10, matrix.length); r++) {
    const normalized = (matrix[r] || []).map(normalizeHeaderCell);
    const nIdx = normalized.findIndex((h) => ['name_en', 'name', 'nombre', 'producto', 'articulo'].includes(h));
    const pIdx = normalized.findIndex((h) =>
      ['price_usd', 'price', 'precio', 'precio estimado', 'precio_usd', 'precio mxn'].includes(h) ||
      h.includes('precio') ||
      h.includes('price')
    );

    if (nIdx >= 0 && pIdx >= 0) {
      headerRowIndex = r;
      colIdx = {
        name: nIdx,
        brand: normalized.findIndex((h) => ['brand', 'marca'].includes(h)),
        size: normalized.findIndex((h) => ['size', 'tamano', 'presentacion', 'peso'].includes(h)),
        store: normalized.findIndex((h) => ['store', 'tienda'].includes(h)),
        category: normalized.findIndex((h) => ['category', 'categoria'].includes(h)),
        price: pIdx,
        image: normalized.findIndex((h) => ['image_url', 'image', 'imagen', 'foto'].includes(h))
      };
      break;
    }
  }

  if (headerRowIndex < 0) return [];

  const rows = [];
  for (let i = headerRowIndex + 1; i < matrix.length; i++) {
    const cols = matrix[i] || [];
    const rawName = String(cols[colIdx.name] ?? '').trim();
    const rawPriceVal = cols[colIdx.price];
    const cleanedPrice =
      typeof rawPriceVal === 'number'
        ? rawPriceVal
        : Number(String(rawPriceVal ?? '').replace(/[^0-9.]/g, ''));

    // Ignorar filas de totales, resúmenes o sin precio numérico válido
    if (!rawName || !cleanedPrice || isNaN(cleanedPrice) || cleanedPrice <= 0) continue;
    if (rawName.toUpperCase().startsWith('TOTAL') || rawName.toUpperCase().startsWith('CATÁLOGO') || rawName.toUpperCase().startsWith('CATALOGO')) {
      continue;
    }

    const finalPriceUsd = convertMxnToUsd
      ? Number((cleanedPrice / (Number(mxnRate) || 19.5)).toFixed(2))
      : Number(cleanedPrice.toFixed(2));

    rows.push({
      _rowId: `row-${i}-${Date.now()}`,
      name: rawName,
      brand: String((colIdx.brand >= 0 ? cols[colIdx.brand] : '') ?? '').trim() || 'Kirkland Signature',
      size: String((colIdx.size >= 0 ? cols[colIdx.size] : '') ?? '').trim() || '1 Unit',
      store: normalizeStore(colIdx.store >= 0 ? cols[colIdx.store] : 'Costco'),
      category: normalizeCategory(colIdx.category >= 0 ? cols[colIdx.category] : ''),
      priceUsd: finalPriceUsd,
      image: String((colIdx.image >= 0 ? cols[colIdx.image] : '') ?? '').trim()
    });
  }
  return rows;
}

// ================= PLANTILLA CSV DE 10 PRODUCTOS REALES =================
const SAMPLE_CSV_CONTENT = [
  'name_en,brand,size,store,category,price_usd,image_url',
  '"Purified Drinking Water","Kirkland Signature","40-Pack (500 ml)",Costco,"Mixers & Ice",7.50,""',
  '"Casamigos Blanco Tequila","Casamigos","750 ml Bottle",Liquor,"Tequila & Mezcal",54.00,""',
  '"Pacifico Clara Mexican Pilsner Cans","Pacifico","24-Pack (12 oz)",Costco,"Beer & Seltzers",24.50,""',
  '"Organic Hass Avocados","Michoacan Premium","6-Count Bag",Costco,"Produce",11.50,""',
  '"Don Julio 1942 Anejo Tequila","Don Julio","750 ml Bottle",Liquor,"Tequila & Mezcal",185.00,""',
  '"White Claw Hard Seltzer Variety Pack","White Claw","24-Pack (12 oz)",Costco,"Beer & Seltzers",34.00,""',
  '"Topo Chico Mineral Sparkling Water","Topo Chico","12-Pack Glass Bottles",Walmart,"Mixers & Ice",16.50,""',
  '"USDA Choice Boneless Ribeye Steaks","Kirkland Signature","4-Pack (1.8 kg)",Costco,"Meat & Seafood",58.00,""',
  '"Yellow Label Brut Champagne","Veuve Clicquot","750 ml Bottle",Liquor,"Wine & Champagne",72.00,""',
  '"Original SPF 50 Reef-Friendly Sunscreen","Sun Bum","6 oz Spray",Walmart,"Beach & Essentials",19.50,""'
].join('\n');

// ================= MODAL BUSCADOR DE FOTOS (OPEN FOOD FACTS API) =================
export function OpenFoodFactsPhotoModal({ product, onSelectPhoto, onClose }) {
  const [query, setQuery] = useState(`${product?.brand || ''} ${product?.name || ''}`.trim());
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runSearch = async (searchText) => {
    const q = String(searchText || '').trim();
    if (!q) return;
    setSearching(true);
    setErrorMsg('');
    setSearchedOnce(true);

    try {
      const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        q
      )}&search_simple=1&action=process&json=1&page_size=12`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Error de red al consultar Open Food Facts');
      const data = await res.json();
      const withImages = (data.products || [])
        .map((p) => ({
          id: p.code || p._id || Math.random().toString(),
          name: p.product_name || p.product_name_en || p.product_name_es || 'Producto',
          brand: p.brands || '',
          image: p.image_front_url || p.image_url || p.image_front_small_url || ''
        }))
        .filter((p) => p.image && p.image.startsWith('http'))
        .slice(0, 3);

      setResults(withImages);
    } catch (err) {
      setErrorMsg('No se pudo conectar con Open Food Facts. Intenta de nuevo o simplifica el nombre.');
    } finally {
      setSearching(false);
    }
  };

  React.useEffect(() => {
    if (product) {
      runSearch(`${product.brand || ''} ${product.name || ''}`.trim());
    }
  }, [product]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-[160] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-2xl rounded-3xl border border-[#E8E2D9] shadow-2xl p-6 sm:p-8 relative"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-[#0F2942] text-white text-xs font-bold inline-flex items-center gap-1"
        >
          Cerrar <X size={14} />
        </button>

        <span className="text-[10px] font-black uppercase tracking-widest text-[#C86D51]">
          Open Food Facts API (Gratuita)
        </span>
        <h3 className="text-xl font-black text-[#0F2942] mt-0.5">
          Buscar Foto Automáticamente
        </h3>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Producto: <strong className="text-[#0F2942]">{product.brand} — {product.name}</strong>
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query);
          }}
          className="flex gap-2 mb-5"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ej. Kirkland Water, Topo Chico, Philadelphia..."
            className="flex-1 bg-[#FAF8F5] border border-[#E8E2D9] rounded-xl px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#0F2942]"
          />
          <button
            type="submit"
            disabled={searching}
            className="bg-[#0F2942] hover:bg-[#193C5E] text-white font-bold text-xs px-4 py-2.5 rounded-xl inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Search size={15} />
            {searching ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-xl mb-4">
            {errorMsg}
          </div>
        )}

        {searching ? (
          <div className="py-12 text-center text-sm font-semibold text-slate-500">
            Buscando fotos reales en Open Food Facts...
          </div>
        ) : results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {results.map((opt) => (
              <div
                key={opt.id}
                className="border border-[#E8E2D9] rounded-2xl p-3 bg-[#FAF8F5] flex flex-col justify-between"
              >
                <div className="h-36 bg-white rounded-xl overflow-hidden border border-[#E8E2D9] flex items-center justify-center p-2 mb-2.5">
                  <img
                    src={opt.image}
                    alt={opt.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <p className="text-xs font-bold text-[#0F2942] line-clamp-2 mb-2">
                  {opt.name}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPhoto(opt.image)}
                  className="w-full bg-[#C86D51] hover:bg-[#B45B40] text-white text-xs font-bold py-2 rounded-xl transition"
                >
                  Elegir esta foto
                </button>
              </div>
            ))}
          </div>
        ) : searchedOnce ? (
          <div className="py-10 text-center text-sm text-slate-500 bg-[#FAF8F5] rounded-2xl border border-[#E8E2D9]">
            <p className="font-bold text-[#0F2942]">No se encontraron fotos con ese término exacto.</p>
            <p className="text-xs mt-1">
              Tip: intenta buscar solo con la marca y una palabra clave en inglés (ej. &quot;Kirkland
              Water&quot; o &quot;Casamigos Tequila&quot;).
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ================= COMPONENTE PRINCIPAL: CARGA MASIVA CSV / EXCEL =================
export default function GroceryBulkImporter({ existingCatalog = [], onImportComplete }) {
  const [previewRows, setPreviewRows] = useState([]);
  const [convertMxn, setConvertMxn] = useState(true);
  const [mxnRate, setMxnRate] = useState(19.5);
  const [saving, setSaving] = useState(false);
  const [resultBanner, setResultBanner] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [photoModalRow, setPhotoModalRow] = useState(null);

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plantilla_catalogo_cabo_concierge.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setResultBanner(null);
    setUploadError('');

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        let allParsed = [];

        // Recorrer todas las hojas del Excel/CSV para extraer productos válidos
        for (const sheetName of workbook.SheetNames) {
          const sheet = workbook.Sheets[sheetName];
          const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          const parsed = parseMatrixRows(matrix, convertMxn, mxnRate);
          if (parsed.length > 0) {
            allParsed = allParsed.concat(parsed);
          }
        }

        if (allParsed.length === 0) {
          setUploadError(
            'No se encontraron productos válidos en el archivo. Verifica que tenga columnas de Nombre y Precio (ej. Nombre, Marca, Tamaño, Tienda, Categoría, Precio estimado).'
          );
        } else {
          setPreviewRows(allParsed);
        }
      } catch (err) {
        setUploadError('No se pudo leer el archivo. Asegúrate de que sea un archivo Excel (.xlsx / .xls) o .csv válido.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const isDuplicateInCatalog = (row) => {
    const normName = String(row.name || '').trim().toLowerCase();
    const normStore = String(row.store || '').trim().toLowerCase();
    return existingCatalog.some(
      (p) =>
        String(p.name || '').trim().toLowerCase() === normName &&
        String(p.store || '').trim().toLowerCase() === normStore
    );
  };

  const updatePreviewRow = (rowId, field, value) => {
    setPreviewRows((prev) =>
      prev.map((r) => (r._rowId === rowId ? { ...r, [field]: value } : r))
    );
  };

  const removePreviewRow = (rowId) => {
    setPreviewRows((prev) => prev.filter((r) => r._rowId !== rowId));
  };

  const handleConfirmImport = async () => {
    if (previewRows.length === 0) return;
    setSaving(true);
    const { catalog, createdCount, updatedCount } = await bulkUpsertCatalogItems(previewRows);
    setSaving(false);
    setPreviewRows([]);
    setResultBanner({ createdCount, updatedCount });
    if (onImportComplete) onImportComplete(catalog);
  };

  return (
    <div className="space-y-6">
      {/* CABECERA Y PLANTILLA DESCARGABLE */}
      <div className="bg-white border border-[#E8E2D9] rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8E2D9]">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#C86D51]">
              Herramienta de Productividad
            </span>
            <h2 className="text-2xl font-black text-[#0F2942] mt-0.5">
              Carga Masiva de Catálogo (CSV / Excel)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Sube tu archivo <code className="bg-[#FAF8F5] px-1.5 py-0.5 rounded font-bold">.csv</code>{' '}
              con columnas <code className="text-xs">name_en, brand, size, store, category, price_usd, image_url</code>{' '}
              (o tu Excel de Costco guardado como CSV en español). Si un producto ya existe en la
              misma tienda, actualiza su precio sin duplicarlo.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center justify-center gap-2 bg-[#FAF8F5] hover:bg-[#0F2942] text-[#0F2942] hover:text-white border border-[#0F2942]/25 font-bold text-xs px-4 py-3 rounded-xl transition shrink-0"
          >
            <Download size={16} />
            Descargar plantilla CSV de ejemplo (10 productos)
          </button>
        </div>

        {/* CONFIGURACIÓN DE CONVERSIÓN MXN → USD + ZONA DE SUBIDA */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-5 bg-[#FAF8F5] border border-[#E8E2D9] rounded-2xl p-4 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={convertMxn}
                onChange={(e) => setConvertMxn(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#0F2942]"
              />
              <div>
                <span className="block text-xs font-black text-[#0F2942]">
                  Convertir precios de Pesos (MXN) a Dólares (USD)
                </span>
                <span className="block text-[11px] text-slate-500">
                  Actívalo si tu archivo CSV de Costco/Walmart tiene precios en MXN. Desactívalo si
                  ya están en USD.
                </span>
              </div>
            </label>

            {convertMxn && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs font-bold text-slate-600">Tipo de cambio:</span>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={mxnRate}
                  onChange={(e) => setMxnRate(Number(e.target.value) || 19.5)}
                  className="w-24 bg-white border border-[#E8E2D9] rounded-lg px-2.5 py-1.5 text-xs font-black text-[#0F2942]"
                />
                <span className="text-xs text-slate-500">MXN = 1 USD</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#D8CFC2] hover:border-[#C86D51] rounded-2xl p-6 bg-[#FAF8F5] cursor-pointer transition">
              <Upload size={28} className="text-[#C86D51] mb-2" />
              <span className="text-sm font-black text-[#0F2942]">
                Haz clic para seleccionar tu archivo Excel (.xlsx) o .CSV
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Soporta directamente archivos de Excel (.xlsx, .xls) y .csv
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {uploadError && (
          <div className="mt-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 flex items-center gap-3 text-xs sm:text-sm font-bold">
            <AlertCircle size={20} className="shrink-0 text-red-600" />
            <span>{uploadError}</span>
          </div>
        )}

        {resultBanner && (
          <div className="mt-5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 flex items-center gap-3 text-sm font-bold">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-600" />
            <span>
              ¡Carga masiva completada! Se agregaron{' '}
              <strong>{resultBanner.createdCount} productos nuevos</strong> y se actualizaron{' '}
              <strong>{resultBanner.updatedCount} productos existentes</strong> sin duplicados.
            </span>
          </div>
        )}
      </div>

      {/* VISTA PREVIA EN TABLA EDITABLE ANTES DE GUARDAR */}
      {previewRows.length > 0 && (
        <div className="bg-white border border-[#E8E2D9] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-[#0F2942]">
                Vista Previa antes de Guardar ({previewRows.length} productos detectados)
              </h3>
              <p className="text-xs text-slate-500">
                Revisa o corrige cualquier dato directamente en la tabla y busca fotos automáticas
                antes de confirmar.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewRows([])}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                Descartar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleConfirmImport}
                className="px-5 py-2.5 rounded-xl bg-[#0F2942] hover:bg-[#193C5E] text-white font-black text-xs shadow-md disabled:opacity-50"
              >
                {saving
                  ? 'Guardando en base de datos...'
                  : `Confirmar y Guardar ${previewRows.length} Productos`}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-[#E8E2D9] rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-slate-500 uppercase font-extrabold border-b border-[#E8E2D9]">
                <tr>
                  <th className="p-3">Acción</th>
                  <th className="p-3">Foto</th>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Marca</th>
                  <th className="p-3">Tamaño</th>
                  <th className="p-3">Tienda</th>
                  <th className="p-3">Categoría</th>
                  <th className="p-3">USD</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE1]">
                {previewRows.map((row) => {
                  const willUpdate = isDuplicateInCatalog(row);
                  return (
                    <tr key={row._rowId} className="hover:bg-[#FAF8F5]/50">
                      <td className="p-2.5 whitespace-nowrap">
                        {willUpdate ? (
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                            <RefreshCw size={10} /> Actualizar
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                            Nuevo
                          </span>
                        )}
                      </td>
                      <td className="p-2.5">
                        {row.image ? (
                          <img
                            src={row.image}
                            alt={row.name}
                            onClick={() => setPhotoModalRow(row)}
                            className="w-10 h-10 rounded-lg object-cover border border-[#E8E2D9] cursor-pointer"
                            title="Cambiar foto"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPhotoModalRow(row)}
                            className="inline-flex items-center gap-1 bg-[#FAF8F5] hover:bg-[#0F2942] text-[#0F2942] hover:text-white border border-[#E8E2D9] text-[10px] font-bold px-2 py-1.5 rounded-lg whitespace-nowrap transition"
                          >
                            <Sparkles size={11} /> Buscar foto
                          </button>
                        )}
                      </td>
                      <td className="p-2.5 min-w-[180px]">
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) => updatePreviewRow(row._rowId, 'name', e.target.value)}
                          className="w-full bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5 font-bold text-[#0F2942]"
                        />
                      </td>
                      <td className="p-2.5 min-w-[130px]">
                        <input
                          type="text"
                          value={row.brand}
                          onChange={(e) => updatePreviewRow(row._rowId, 'brand', e.target.value)}
                          className="w-full bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5"
                        />
                      </td>
                      <td className="p-2.5 min-w-[120px]">
                        <input
                          type="text"
                          value={row.size}
                          onChange={(e) => updatePreviewRow(row._rowId, 'size', e.target.value)}
                          className="w-full bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5"
                        />
                      </td>
                      <td className="p-2.5">
                        <select
                          value={row.store}
                          onChange={(e) => updatePreviewRow(row._rowId, 'store', e.target.value)}
                          className="bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5 font-bold"
                        >
                          <option value="costco">Costco</option>
                          <option value="walmart">Walmart</option>
                          <option value="liquor">Liquor</option>
                        </select>
                      </td>
                      <td className="p-2.5">
                        <select
                          value={row.category}
                          onChange={(e) =>
                            updatePreviewRow(row._rowId, 'category', e.target.value)
                          }
                          className="bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5"
                        >
                          {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2.5 w-24">
                        <input
                          type="number"
                          step="0.5"
                          value={row.priceUsd}
                          onChange={(e) =>
                            updatePreviewRow(row._rowId, 'priceUsd', Number(e.target.value) || 0)
                          }
                          className="w-20 bg-white border border-[#E8E2D9] rounded-lg px-2 py-1.5 font-black text-[#0F2942]"
                        />
                      </td>
                      <td className="p-2.5">
                        <button
                          type="button"
                          onClick={() => removePreviewRow(row._rowId)}
                          className="text-slate-400 hover:text-red-600 p-1"
                          title="Quitar fila"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL OPEN FOOD FACTS */}
      {photoModalRow && (
        <OpenFoodFactsPhotoModal
          product={photoModalRow}
          onSelectPhoto={(imgUrl) => {
            updatePreviewRow(photoModalRow._rowId, 'image', imgUrl);
            setPhotoModalRow(null);
          }}
          onClose={() => setPhotoModalRow(null)}
        />
      )}
    </div>
  );
}
