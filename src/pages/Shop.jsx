import { useState, useMemo } from 'react';
import { Search, Box, ArrowRight, X, Calculator, Clock, ChevronRight, MessageCircle, ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── CATEGORÍAS CON ICONOS EMOJI ─────────────────────────────────────────────
const CATEGORY_META = {
  'Todas': { emoji: '✦', color: '#18181B' },
  'IMPRESIÓN DIGITAL / OFFSET': { emoji: '🖨️', color: '#2563EB' },
  'GRAN FORMATO': { emoji: '🪟', color: '#7C3AED' },
  'STICKERS & ETIQUETAS': { emoji: '🏷️', color: '#D97706' },
  'CARTELERÍA': { emoji: '🪧', color: '#059669' },
  'TEXTIL & MERCHANDISING': { emoji: '👕', color: '#DB2777' },
};

// ─── FORMAT DE PRECIO EN ARS ─────────────────────────────────────────────────
const formatARS = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);

// ─── MODAL DE COTIZACIÓN ──────────────────────────────────────────────────────
function QuotationModal({ product, onClose, onAddToCart }) {
  const isLegacy = product.source === 'legacy';

  const defaultQty = isLegacy
    ? (product.quantities?.[0] ?? 1)
    : null;

  const [qty, setQty] = useState(defaultQty);
  const [material, setMaterial] = useState(product.materiales?.[0] ?? '');
  const [terminacion, setTerminacion] = useState(product.terminaciones?.[0] ?? '');
  const [customQty, setCustomQty] = useState('');

  const effectiveQty = qty ?? Number(customQty) ?? 1;

  const estimatedPrice = useMemo(() => {
    if (!isLegacy) return null;
    if (!product.pricesByQty) return product.basePrice ?? null;

    const qtys = Object.keys(product.pricesByQty).map(Number).sort((a, b) => a - b);
    // Interpolación simple: encontramos el rango más cercano
    if (effectiveQty <= qtys[0]) return product.pricesByQty[qtys[0]];
    if (effectiveQty >= qtys[qtys.length - 1]) {
      const lastQty = qtys[qtys.length - 1];
      const lastPrice = product.pricesByQty[lastQty];
      const ratio = effectiveQty / lastQty;
      return Math.round((lastPrice * ratio) / 100) * 100;
    }
    // Extrapolación lineal entre los dos puntos más cercanos
    for (let i = 0; i < qtys.length - 1; i++) {
      if (effectiveQty >= qtys[i] && effectiveQty <= qtys[i + 1]) {
        const q1 = qtys[i], q2 = qtys[i + 1];
        const p1 = product.pricesByQty[q1], p2 = product.pricesByQty[q2];
        const t = (effectiveQty - q1) / (q2 - q1);
        return Math.round((p1 + t * (p2 - p1)) / 100) * 100;
      }
    }
    return product.basePrice;
  }, [isLegacy, effectiveQty, product]);

  const handleAddToCart = () => {
    onAddToCart({
      ...product,
      price: estimatedPrice ?? 0,
      quantity: 1,
      specs: {
        cantidad: effectiveQty,
        material: material || 'Estándar',
        terminacion: terminacion || 'Sin terminación',
        unidad: product.unit ?? 'u',
      },
      displayName: `${product.name}${material ? ` — ${material}` : ''}`,
    });
    onClose();
  };

  const handleWhatsApp = () => {
    const specs = `*Producto:* ${product.name}\n*Cantidad:* ${effectiveQty} ${product.unit ?? 'u'}\n*Material:* ${material || 'Estándar'}\n*Terminación:* ${terminacion || 'Sin terminación'}\n${estimatedPrice ? `*Precio estimado:* ${formatARS(estimatedPrice)}` : '*Precio:* A cotizar'}`;
    const msg = `Hola! Quiero consultar:\n\n${specs}`;
    window.open(`https://wa.me/541121918502?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4 border-b border-black/5">
          <div className="flex-1 pr-4">
            <p className="text-xs font-semibold text-[#C2913A] uppercase tracking-widest mb-1">{product.category}</p>
            <h2 className="font-bold text-[#18181B] text-xl leading-tight">{product.name}</h2>
            {product.especificaciones && (
              <p className="text-[#6B6B6B] text-sm mt-1">{product.especificaciones}</p>
            )}
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 transition-colors shrink-0">
            <X size={18} className="text-[#6B6B6B]" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Imagen si tiene */}
          {product.image && (
            <div className="rounded-2xl overflow-hidden aspect-[16/7] bg-[#ECEAE3]">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
          )}

          {/* CANTIDAD */}
          <div>
            <label className="block text-sm font-semibold text-[#18181B] mb-3">
              <Calculator size={14} className="inline mr-2 text-[#C2913A]" />
              Cantidad
            </label>
            {product.quantities && product.quantities.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {product.quantities.map(q => (
                  <button
                    key={q}
                    onClick={() => setQty(q)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      qty === q
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-white text-[#18181B] border-black/15 hover:border-[#18181B]'
                    }`}
                  >
                    {q.toLocaleString('es-AR')} {product.unit ?? 'u'}
                  </button>
                ))}
                <button
                  onClick={() => setQty(null)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                    qty === null
                      ? 'bg-[#18181B] text-white border-[#18181B]'
                      : 'bg-white text-[#18181B] border-black/15 hover:border-[#18181B]'
                  }`}
                >
                  Otra
                </button>
              </div>
            ) : null}
            {qty === null && (
              <input
                type="number"
                min="1"
                placeholder="Ingresá la cantidad..."
                className="mt-3 w-full px-4 py-3 rounded-xl border border-black/15 text-sm outline-none focus:border-[#C2913A] transition-colors"
                value={customQty}
                onChange={e => setCustomQty(e.target.value)}
              />
            )}
          </div>

          {/* MATERIAL / SUSTRATO */}
          {product.materiales && product.materiales.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-[#18181B] mb-3">Sustrato / Material</label>
              <div className="flex flex-wrap gap-2">
                {product.materiales.map(m => (
                  <button
                    key={m}
                    onClick={() => setMaterial(m)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      material === m
                        ? 'bg-[#C2913A] text-white border-[#C2913A]'
                        : 'bg-white text-[#18181B] border-black/15 hover:border-[#C2913A]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TERMINACIÓN */}
          {product.terminaciones && product.terminaciones.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-[#18181B] mb-3">Terminación</label>
              <div className="flex flex-wrap gap-2">
                {product.terminaciones.map(t => (
                  <button
                    key={t}
                    onClick={() => setTerminacion(t)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      terminacion === t
                        ? 'bg-[#18181B]/10 text-[#18181B] border-[#18181B]'
                        : 'bg-white text-[#6B6B6B] border-black/15 hover:border-[#18181B]/40'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TIEMPO DE ENTREGA */}
          {product.entrega && (
            <div className="flex items-center gap-2 text-sm text-[#6B6B6B] bg-[#FCFBF8] rounded-xl px-4 py-3">
              <Clock size={14} className="text-[#C2913A] shrink-0" />
              <span>Tiempo de entrega estimado: <strong className="text-[#18181B]">{product.entrega}</strong></span>
            </div>
          )}
        </div>

        {/* Footer con precio y acción */}
        <div className="p-6 pt-0 border-t border-black/5">
          {/* Precio estimado */}
          <div className="flex items-center justify-between mb-4 pt-4">
            <div>
              <p className="text-xs text-[#6B6B6B] uppercase tracking-widest font-semibold mb-0.5">
                {isLegacy && estimatedPrice ? 'Precio estimado' : 'Precio'}
              </p>
              {isLegacy && estimatedPrice ? (
                <p className="text-3xl font-bold text-[#18181B] font-sans tracking-tight">
                  {formatARS(estimatedPrice)}
                  <span className="text-sm font-normal text-[#6B6B6B] ml-2">ARS</span>
                </p>
              ) : (
                <p className="text-xl font-bold text-[#18181B] font-sans">A cotizar</p>
              )}
              {isLegacy && estimatedPrice && (
                <p className="text-[10px] text-[#6B6B6B] mt-0.5">Precio orientativo. Confirmar al momento del pedido.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {isLegacy && estimatedPrice ? (
              <button
                onClick={handleAddToCart}
                className="col-span-2 bg-[#18181B] text-white py-3.5 rounded-full text-sm font-semibold hover:opacity-80 transition-opacity flex items-center justify-center gap-2"
              >
                <ShoppingCart size={16} /> Agregar al presupuesto
              </button>
            ) : null}
            <button
              onClick={handleWhatsApp}
              className={`${isLegacy && estimatedPrice ? 'col-span-2' : 'col-span-2'} border border-[#18181B]/20 text-[#18181B] py-3.5 rounded-full text-sm font-semibold hover:bg-black/5 transition-colors flex items-center justify-center gap-2`}
            >
              <MessageCircle size={16} /> Consultar por WhatsApp
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function ProductCard({ product, onOpenModal }) {
  const hasPrice = product.price != null && product.price > 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="bg-white rounded-2xl overflow-hidden group border border-black/5 hover:shadow-xl transition-all duration-300 flex flex-col"
    >
      {/* Imagen o placeholder */}
      <div className="aspect-[4/3] bg-[#ECEAE3] relative flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <Box className="text-black/10 transition-transform duration-500 group-hover:scale-110" size={56} />
        )}
        {/* Badge categoría */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-[#18181B] text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm">
            {(CATEGORY_META[product.category]?.emoji ?? '•')} {product.category.split(' ')[0]}
          </span>
        </div>
        {/* Badge "Con foto" indicator */}
        {product.source === 'legacy' && (
          <div className="absolute top-3 right-3">
            <span className="px-2 py-0.5 bg-[#C2913A] text-white text-[9px] font-bold uppercase tracking-wider rounded-full">
              Stock
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-[#18181B] text-base leading-tight mb-1 line-clamp-2">
          {product.name}
        </h3>
        {product.especificaciones && (
          <p className="text-[10px] text-[#6B6B6B] uppercase tracking-widest mb-auto mt-1 line-clamp-1">
            {product.especificaciones}
          </p>
        )}

        <div className="flex items-end justify-between mt-4 pt-3 border-t border-black/5">
          <div>
            <span className="text-[10px] text-[#6B6B6B] uppercase tracking-widest font-semibold block mb-0.5">
              {hasPrice ? 'Desde' : 'Precio'}
            </span>
            {hasPrice ? (
              <span className="text-xl font-bold text-[#18181B] font-sans tracking-tight">
                {formatARS(product.price)}
                <span className="text-xs font-normal text-[#6B6B6B] ml-1">ARS</span>
              </span>
            ) : (
              <span className="text-base font-bold text-[#18181B] font-sans">Cotizar</span>
            )}
          </div>
          <button
            onClick={() => onOpenModal(product)}
            className="flex items-center gap-1.5 bg-[#18181B] text-white px-4 py-2.5 rounded-full text-xs font-semibold hover:opacity-80 transition-opacity"
          >
            {hasPrice ? 'Cotizar' : 'Ver más'}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── SHOP PRINCIPAL ───────────────────────────────────────────────────────────
export default function Shop({ products, onAddToCart }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todas');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Categorías disponibles
  const categories = useMemo(() => {
    const cats = ['Todas', ...new Set(products.map(p => p.category).filter(Boolean))];
    const order = ['Todas', 'IMPRESIÓN DIGITAL / OFFSET', 'GRAN FORMATO', 'STICKERS & ETIQUETAS', 'CARTELERÍA', 'TEXTIL & MERCHANDISING'];
    return order.filter(c => cats.includes(c));
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.especificaciones ?? '').toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'Todas' || p.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, activeCategory]);

  // Agrupar por categoría cuando se muestra "Todas"
  const groupedProducts = useMemo(() => {
    if (activeCategory !== 'Todas' || search) {
      return { [activeCategory !== 'Todas' ? activeCategory : 'Resultados']: filteredProducts };
    }
    const groups = {};
    filteredProducts.forEach(p => {
      if (!groups[p.category]) groups[p.category] = [];
      groups[p.category].push(p);
    });
    return groups;
  }, [filteredProducts, activeCategory, search]);

  return (
    <div className="pt-28 pb-20 bg-[#FCFBF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* ── HEADER ─────────────────────────────────────────────────────── */}
        <div className="mb-10">
          <div className="mb-8">
            <p className="text-[#C2913A] text-xs font-semibold tracking-widest uppercase mb-3">Catálogo completo</p>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#18181B] mb-3">Productos</h1>
            <p className="text-[#6B6B6B] text-lg max-w-lg">
              Elegí el producto, seleccioná el sustrato y la cantidad, y cotizá al instante.
            </p>
          </div>

          {/* Buscador */}
          <div className="relative max-w-md mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" size={17} />
            <input
              type="text"
              placeholder="Buscar producto…"
              className="pl-11 pr-5 py-3.5 bg-white border border-black/10 rounded-full outline-none focus:border-[#C2913A] focus:ring-2 focus:ring-[#C2913A]/10 w-full text-sm transition-all"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2">
                <X size={15} className="text-[#6B6B6B]" />
              </button>
            )}
          </div>

          {/* ── TABS DE CATEGORÍAS ─────────────────────────────────────── */}
          <div className="flex gap-2 flex-wrap">
            {categories.map(cat => {
              const meta = CATEGORY_META[cat] ?? { emoji: '•', color: '#18181B' };
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
                    isActive
                      ? 'bg-[#18181B] text-white border-[#18181B] shadow-md'
                      : 'bg-white text-[#18181B] border-black/10 hover:border-[#18181B]/40 hover:shadow-sm'
                  }`}
                >
                  <span>{meta.emoji}</span>
                  <span className="hidden sm:inline">
                    {cat === 'Todas' ? 'Todas' : cat.split('/')[0].trim().replace('IMPRESIÓN DIGITAL', 'Digital/Offset').replace('GRAN FORMATO', 'Gran Formato').replace('STICKERS & ETIQUETAS', 'Stickers').replace('CARTELERÍA', 'Cartelería').replace('TEXTIL & MERCHANDISING', 'Textil')}
                  </span>
                  <span className="sm:hidden">
                    {cat === 'Todas' ? 'Todas' : cat.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── GRILLA DE PRODUCTOS ─────────────────────────────────────────── */}
        {Object.keys(groupedProducts).length === 0 ? (
          <div className="py-32 text-center bg-white rounded-3xl border border-black/5">
            <Box size={48} className="mx-auto text-black/20 mb-4" />
            <p className="text-[#18181B] text-xl font-bold mb-2">Sin resultados</p>
            <p className="text-[#6B6B6B]">Probá con otras palabras o quitá el filtro.</p>
          </div>
        ) : (
          Object.entries(groupedProducts).map(([cat, prods]) => (
            <div key={cat} className="mb-14">
              {/* Separador de categoría (solo en vista "Todas") */}
              {activeCategory === 'Todas' && !search && (
                <div className="flex items-center gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#18181B] flex items-center gap-2">
                      <span>{CATEGORY_META[cat]?.emoji ?? '•'}</span>
                      <span>{cat}</span>
                    </h2>
                    <p className="text-xs text-[#6B6B6B] mt-0.5">{prods.length} productos</p>
                  </div>
                  <div className="flex-1 h-px bg-black/5" />
                  <button
                    onClick={() => setActiveCategory(cat)}
                    className="text-xs text-[#C2913A] font-semibold flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    Ver todos <ArrowRight size={12} />
                  </button>
                </div>
              )}

              <AnimatePresence mode="popLayout">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                  {prods.map(product => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenModal={setSelectedProduct}
                    />
                  ))}
                </div>
              </AnimatePresence>
            </div>
          ))
        )}
      </div>

      {/* ── MODAL DE COTIZACIÓN ──────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedProduct && (
          <QuotationModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={onAddToCart}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
