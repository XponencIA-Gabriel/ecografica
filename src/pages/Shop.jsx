import { useState, useMemo } from 'react';
import { Search, Filter, Box, LayoutGrid, Package, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Shop({ products, onAddToCart }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [formatFilter, setFormatFilter] = useState('Todos');

  const categories = useMemo(() => {
    return ['Todas', ...new Set(products.map(p => p.category))];
  }, [products]);

  const formats = ['Todos', 'Individual', 'Pack'];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === 'Todas' || p.category === categoryFilter;
      const matchesFormat = formatFilter === 'Todos' || p.format === formatFilter;
      return matchesSearch && matchesCategory && matchesFormat;
    });
  }, [products, search, categoryFilter, formatFilter]);

  return (
    <div className="pt-32 pb-20 bg-[#FCFBF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div>
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#18181B] mb-4">Catálogo</h1>
            <p className="text-[#6B6B6B] text-lg max-w-lg">
              Explorá nuestra gran variedad de productos y armá tu marca.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" size={18} />
              <input 
                type="text" 
                placeholder="Buscar producto..." 
                className="pl-12 pr-6 py-3.5 bg-white border border-black/10 rounded-full outline-none focus:border-[#C2913A] w-full md:w-64 text-sm"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white border border-black/10 rounded-full text-sm">
              <LayoutGrid size={16} className="text-[#6B6B6B]" />
              <select 
                className="bg-transparent outline-none pr-2 text-[#18181B] font-medium appearance-none cursor-pointer"
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="w-px h-4 bg-black/10 mx-2" />
              <Package size={16} className="text-[#6B6B6B]" />
              <select 
                className="bg-transparent outline-none pr-2 text-[#18181B] font-medium appearance-none cursor-pointer"
                value={formatFilter}
                onChange={e => setFormatFilter(e.target.value)}
              >
                {formats.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                key={product.id}
                className="bg-white rounded-2xl overflow-hidden group border border-black/5 hover:shadow-xl transition-all duration-300"
              >
                <div className="aspect-[4/3] bg-[#ECEAE3] relative flex items-center justify-center overflow-hidden">
                   {product.image ? (
                     <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
                   ) : (
                     <Box className="text-black/10 transition-transform duration-500 group-hover:scale-110" size={64} />
                   )}
                   <div className="absolute top-4 left-4 flex flex-col gap-2">
                     <span className="px-3 py-1 bg-white text-[#18181B] text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm">
                       {product.category}
                     </span>
                     {product.isPack && (
                       <span className="px-3 py-1 bg-[#18181B] text-white text-[10px] font-bold uppercase tracking-wider rounded-full shadow-sm">
                         Pack
                       </span>
                     )}
                   </div>
                </div>
                <div className="p-6 flex flex-col h-[180px]">
                  <h3 className="font-bold text-[#18181B] text-lg mb-2 line-clamp-2 leading-tight">{product.name}</h3>
                  <div className="mt-auto">
                    <div className="flex items-end justify-between">
                      <div>
                        <span className="text-xs text-[#6B6B6B] uppercase tracking-widest font-semibold block mb-1">Precio</span>
                        <span className="text-2xl font-serif font-bold text-[#18181B]">${product.price.toLocaleString('es-AR')}</span>
                      </div>
                      <button 
                        onClick={() => onAddToCart(product)}
                        className="w-12 h-12 bg-[#18181B] text-white rounded-full flex items-center justify-center hover:opacity-80 transition-opacity"
                        aria-label="Agregar al carrito"
                      >
                        <ArrowRight size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredProducts.length === 0 && (
          <div className="py-32 text-center bg-white rounded-3xl border border-black/5 mt-8">
            <Package size={48} className="mx-auto text-black/20 mb-4" />
            <p className="text-[#18181B] text-xl font-bold mb-2">No encontramos nada</p>
            <p className="text-[#6B6B6B]">Intentá buscar con otras palabras clave o quitando los filtros.</p>
          </div>
        )}
      </div>
    </div>
  );
}
