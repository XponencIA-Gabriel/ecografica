import { useState, useMemo, useEffect } from 'react';
import { Search, Box, ArrowRight, X, Calculator, Clock, ChevronRight, MessageCircle, ShoppingCart, ChevronDown, LayoutGrid, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';

// ─── CATEGORÍAS ─────────────────────────────────────────────
const CATEGORY_TREE = [
  { name: 'Todas', id: 'Todas' },
  { 
    name: 'Etiquetas & Stickers', 
    id: 'STICKERS & ETIQUETAS',
    subs: ['Etiquetas', 'Stickers', 'Troquelados', 'Holográficos', 'Transparentes']
  },
  { 
    name: 'Imprenta & Digital', 
    id: 'IMPRESIÓN DIGITAL / OFFSET',
    subs: ['Tarjetas', 'Folletos', 'Flyers', 'Carpetas', 'Menús']
  },
  { 
    name: 'Cartelería & Lonas', 
    id: 'GRAN FORMATO',
    subs: ['Banners', 'Roll Ups', 'Lonas', 'Vinilos', 'Microperforados']
  },
  { name: 'Merchandising', id: 'TEXTIL & MERCHANDISING' },
  { name: 'Maquinas e Insumos', id: 'equipos' },
];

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
    if (effectiveQty <= qtys[0]) return product.pricesByQty[qtys[0]];
    if (effectiveQty >= qtys[qtys.length - 1]) {
      const lastQty = qtys[qtys.length - 1];
      const lastPrice = product.pricesByQty[lastQty];
      const ratio = effectiveQty / lastQty;
      return Math.round((lastPrice * ratio) / 100) * 100;
    }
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
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 240 }}
      >
        <div className="flex items-start justify-between p-6 pb-4 border-b border-black/5">
          <div className="flex-1 pr-4">
            <p className="text-xs font-semibold text-[#39a935] uppercase tracking-widest mb-1">{product.category}</p>
            <h2 className="font-bold text-[#18181B] text-xl leading-tight">{product.name}</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-black/5 transition-colors">
            <X size={18} className="text-[#6B6B6B]" />
          </button>
        </div>
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {product.image && (
            <div className="rounded-2xl overflow-hidden aspect-[16/7] bg-white">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-[#18181B] mb-3">Cantidad</label>
            {product.quantities && (
              <div className="flex flex-wrap gap-2">
                {product.quantities.map(q => (
                  <button key={q} onClick={() => setQty(q)} className={`px-4 py-2 rounded-full text-sm font-medium border ${qty === q ? 'bg-white text-[#18181B] border-[#18181B]' : 'bg-white text-[#18181B] border-black/15'}`}>
                    {q.toLocaleString('es-AR')} {product.unit ?? 'u'}
                  </button>
                ))}
                <button onClick={() => setQty(null)} className={`px-4 py-2 rounded-full text-sm font-medium border ${qty === null ? 'bg-white text-[#18181B] border-[#18181B]' : 'bg-white text-[#18181B] border-black/15'}`}>Otra</button>
              </div>
            )}
          </div>
        </div>
        <div className="p-6 pt-0 border-t border-black/5 mt-4">
          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-xs text-[#6B6B6B] uppercase font-semibold">Precio estimado</p>
              <p className="text-3xl font-bold text-[#18181B]">{estimatedPrice ? formatARS(estimatedPrice) : 'A cotizar'}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {estimatedPrice && <button onClick={handleAddToCart} className="col-span-2 bg-[#39a935] text-white py-3.5 rounded-full text-sm font-semibold">Agregar al presupuesto</button>}
            <button onClick={handleWhatsApp} className="col-span-2 border border-black/20 text-[#18181B] py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2"><MessageCircle size={16} /> WhatsApp</button>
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
      className="bg-white rounded-2xl overflow-hidden group border border-black/5 hover:shadow-xl transition-all duration-300 flex flex-col h-full"
    >
      <div className="aspect-[4/3] bg-white relative flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <Box className="text-[#18181B]/10" size={56} />
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-[#18181B] text-sm leading-tight mb-2 line-clamp-2">{product.name}</h3>
        <div className="mt-auto flex items-end justify-between pt-3 border-t border-black/5">
          <div>
            <span className="text-[10px] text-[#6B6B6B] uppercase block mb-0.5">{hasPrice ? 'Desde' : 'Precio'}</span>
            <span className="text-lg font-bold text-[#18181B]">{hasPrice ? formatARS(product.price) : 'Cotizar'}</span>
          </div>
          <button onClick={() => onOpenModal(product)} className="bg-[#39a935] text-white p-2.5 rounded-full hover:opacity-80 transition-opacity">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── SHOP PRINCIPAL ───────────────────────────────────────────────────────────
export default function Shop({ products, onAddToCart }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'Todas');
  const [activeSub, setActiveSub] = useState(searchParams.get('sub') || null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [sortOrder, setSortOrder] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    const cat = searchParams.get('category') || 'Todas';
    const sub = searchParams.get('sub') || null;
    setActiveCategory(cat);
    setActiveSub(sub);
    setCurrentPage(1);
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    let result = products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      
      let matchesCategory = true;
      if (activeCategory !== 'Todas') {
        const catObj = CATEGORY_TREE.find(c => c.id === activeCategory || c.name === activeCategory);
        if (catObj) {
          // Si es Cartelería & Lonas, incluimos GRAN FORMATO y CARTELERÍA
          if (catObj.id === 'GRAN FORMATO') {
            matchesCategory = p.category === 'GRAN FORMATO' || p.category === 'CARTELERÍA';
          } else {
            matchesCategory = p.category === catObj.id;
          }
        }
      }

      if (activeSub) {
        matchesCategory = matchesCategory && p.name.toLowerCase().includes(activeSub.toLowerCase());
      }

      return matchesSearch && matchesCategory;
    });

    if (sortOrder === 'price_asc') result.sort((a, b) => (a.price || 999999) - (b.price || 999999));
    else if (sortOrder === 'price_desc') result.sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sortOrder === 'name_asc') result.sort((a, b) => a.name.localeCompare(b.name));
    
    return result;
  }, [products, search, activeCategory, activeSub, sortOrder]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSetCategory = (catId, subId = null) => {
    const params = { category: catId };
    if (subId) params.sub = subId;
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pt-28 pb-20 bg-[#FCFBF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row gap-10">
        
        {/* SIDEBAR */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="sticky top-24">
            <h2 className="text-2xl font-serif font-bold text-[#18181B] mb-6">Categorías</h2>
            <div className="flex flex-col gap-2">
              {CATEGORY_TREE.map(cat => {
                const isCatActive = activeCategory === cat.name || activeCategory === cat.id;
                return (
                  <div key={cat.id} className="flex flex-col gap-1">
                    <button
                      onClick={() => handleSetCategory(cat.id)}
                      className={`w-full text-left px-5 py-3 rounded-full text-sm font-bold transition-all border ${
                        isCatActive && !activeSub
                          ? 'bg-[#18181B] text-white border-[#18181B]'
                          : 'bg-white text-[#18181B] border-black/5 hover:border-[#39a935] hover:text-[#39a935]'
                      }`}
                    >
                      {cat.name}
                    </button>
                    {cat.subs && isCatActive && (
                      <div className="flex flex-col gap-1 pl-4 mt-1 border-l border-black/5 ml-5">
                        {cat.subs.map(sub => (
                          <button
                            key={sub}
                            onClick={() => handleSetCategory(cat.id, sub)}
                            className={`text-left px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                              activeSub === sub
                                ? 'bg-[#39a935] text-white'
                                : 'text-[#6B6B6B] hover:text-[#39a935]'
                            }`}
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="flex-1 min-w-0">
          <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-4xl font-serif font-bold text-[#18181B]">
                {activeSub || (activeCategory === 'Todas' ? 'Productos' : (CATEGORY_TREE.find(c => c.id === activeCategory || c.name === activeCategory)?.name || 'Tienda'))}
              </h1>
              <p className="text-[#6B6B6B] text-sm mt-1">{filteredProducts.length} resultados encontrados</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#18181B]/20" size={16} />
                <input
                  type="text"
                  placeholder="Buscar..."
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-black/5 rounded-full outline-none focus:border-[#39a935] text-sm"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
                className="bg-white border border-black/5 rounded-full px-4 py-2.5 text-xs font-bold outline-none cursor-pointer"
              >
                <option value="default">Relevancia</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
              </select>
            </div>
          </div>

          {paginatedProducts.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-3xl border border-black/5">
              <Box size={40} className="mx-auto text-black/10 mb-4" />
              <p className="font-bold text-[#18181B]">No hay productos en esta selección</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {paginatedProducts.map(p => (
                  <ProductCard key={p.id} product={p} onOpenModal={setSelectedProduct} />
                ))}
              </div>

              {/* PAGINATION */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center gap-2">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentPage(i + 1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-10 h-10 rounded-full text-sm font-bold border transition-all ${
                        currentPage === i + 1
                          ? 'bg-[#39a935] text-white border-[#39a935]'
                          : 'bg-white text-[#18181B] border-black/10 hover:border-[#39a935]'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  {currentPage < totalPages && (
                    <button
                      onClick={() => {
                        setCurrentPage(prev => prev + 1);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-10 h-10 rounded-full bg-white border border-black/10 flex items-center justify-center hover:border-[#39a935] transition-all"
                    >
                      <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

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

