import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, X, ChevronDown, Package, Box, ShoppingBag, Sparkles, User, Store, Calendar, ArrowRight, CheckCircle, Zap, HeartHandshake, Star } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { parseCatalog } from './utils/catalogParser'
import Shop from './pages/Shop'
import Budget from './pages/Budget'
import { CheckoutPage, PaymentResultPage } from './pages/Checkout'
import TestPayment from './pages/TestPayment'

// ─── NAVBAR ────────────────────────────────────────────────────────────────────
const Navbar = ({ cartCount, onOpenCart }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const categories = [
    { name: 'Etiquetas & Stickers', id: 'STICKERS & ETIQUETAS', sub: ['Etiquetas', 'Stickers', 'Troquelados'] },
    { name: 'Imprenta & Digital', id: 'IMPRESIÓN DIGITAL / OFFSET', sub: ['Tarjetas', 'Folletos', 'Flyers'] },
    { name: 'Cartelería & Lonas', id: 'GRAN FORMATO', sub: ['Banners', 'Roll Ups', 'Lonas'] },
    { name: 'Merchandising', id: 'TEXTIL & MERCHANDISING' },
    { name: 'Maquinas e Insumos', id: 'equipos' }
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#FCFBF8]/90 backdrop-blur-md border-b border-black/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <img src="/assets/logo.svg?v=3" alt="Ecográfica Logo" className="h-[42px]" />
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm text-[#18181B]">
          <div 
            className="relative h-full flex items-center"
            onMouseEnter={() => setIsDropdownOpen(true)}
            onMouseLeave={() => setIsDropdownOpen(false)}
          >
            <Link 
              to="/tienda" 
              className="hover:opacity-60 transition-opacity flex items-center gap-1 py-4"
            >
              Tienda <ChevronDown size={14} className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </Link>
            
            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 w-64 bg-white border border-black/10 shadow-xl rounded-b-2xl py-4 z-[60]"
                >
                  {categories.map((cat, i) => (
                    <div key={i} className="group px-4">
                      <Link 
                        to={`/tienda?category=${encodeURIComponent(cat.id || cat.name)}`}
                        className="block py-2 text-sm font-bold hover:text-[#39a935] transition-colors flex items-center justify-between"
                      >
                        {cat.name}
                        {cat.sub && <ChevronDown size={12} className="-rotate-90 text-[#18181B]/20 group-hover:text-[#39a935]" />}
                      </Link>
                      {cat.sub && (
                        <div className="pl-4 pb-2 space-y-1 hidden group-hover:block">
                          {cat.sub.map((sub, j) => (
                            <Link 
                              key={j}
                              to={`/tienda?category=${encodeURIComponent(cat.id || cat.name)}&sub=${encodeURIComponent(sub)}`}
                              className="block py-1 text-xs text-[#6B6B6B] hover:text-[#39a935] border-l border-black/5 pl-3 transition-colors"
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link to="/#como-funciona" className="hover:opacity-60 transition-opacity">Cómo funciona</Link>
          <Link to="/#gremio" className="hover:opacity-60 transition-opacity">Gremio</Link>
          <Link to="/#faq" className="hover:opacity-60 transition-opacity">FAQ</Link>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={onOpenCart} className="relative p-2 hover:opacity-70 transition-opacity">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#39a935] text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}

// ─── ANIMATION WRAPPER ─────────────────────────────────────────────────────────
const FadeIn = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, delay }}
    className={className}
  >
    {children}
  </motion.div>
)

// ─── HERO ──────────────────────────────────────────────────────────────────────
const Hero = () => (
  <section className="min-h-screen bg-[#FCFBF8] flex items-center pt-16">
    <div className="max-w-7xl mx-auto px-6 w-full grid md:grid-cols-[1fr_1.1fr] gap-12 lg:gap-20 items-center py-20">
      <div>
        <FadeIn delay={0.1}>
          <p className="text-[#39a935] text-xs font-semibold tracking-widest uppercase mb-6">Tu partner de impresión</p>
        </FadeIn>
        <FadeIn delay={0.2}>
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-[#18181B] leading-[1.1] mb-6">
            Hacé que tu marca<br />se vea <em className="text-[#39a935] italic font-bold font-serif">profesional</em>
          </h1>
        </FadeIn>
        <FadeIn delay={0.3}>
          <p className="text-[#6B6B6B] text-lg mb-10 max-w-md leading-relaxed">
            Diseñamos y producimos productos impresos para marcas, emprendedores y eventos.
          </p>
        </FadeIn>
        <FadeIn delay={0.4}>
          <div className="flex flex-wrap gap-4">
            <Link to="/tienda" className="bg-white text-[#18181B] px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-80 transition-opacity">
              Ver productos
            </Link>
            <Link to="/presupuesto" className="border border-black/20 text-[#18181B] px-8 py-3.5 rounded-full text-sm font-medium hover:bg-black/5 transition-colors">
              Armar mi pack
            </Link>
          </div>
        </FadeIn>
      </div>
      <FadeIn delay={0.3} className="relative">
        <div className="rounded-2xl overflow-hidden aspect-square md:aspect-[4/5] bg-[#E8E4DC] shadow-2xl shadow-black/5">
          <img
            src="/img/hero.png?v=3"
            alt="Packaging premium personalizado"
            className="w-full h-full object-cover"
          />
        </div>
      </FadeIn>
    </div>
  </section>
)

// ─── FEATURES ──────────────────────────────────────────────────────────────────
const Features = () => {
  const items = [
    { icon: <Package size={22} className="text-[#39a935]" />, title: 'Packaging personalizado', desc: 'Cajas, bolsas y envoltorios con tu marca.' },
    { icon: <Sparkles size={22} className="text-[#39a935]" />, title: 'Stickers y etiquetas', desc: 'En todos los tamaños y materiales.' },
    { icon: <ShoppingBag size={22} className="text-[#39a935]" />, title: 'Kits para emprendedores', desc: 'Todo lo que necesitás en un solo pedido.' },
    { icon: <Calendar size={22} className="text-[#39a935]" />, title: 'Material para eventos', desc: 'Invitaciones, tags, merch y más.' },
  ]
  return (
    <section className="bg-white py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] mb-4">Todo lo que necesitás para tu marca</h2>
          <p className="text-[#6B6B6B] text-lg max-w-xl mx-auto">Presentá tu marca como una marca real. Profesional, consistente y memorable.</p>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((item, i) => (
            <FadeIn key={i} delay={i * 0.1} className="h-full">
              <div className="bg-white rounded-2xl p-8 hover:shadow-md transition-shadow h-full flex flex-col">
                <div className="w-10 h-10 bg-[#ECEAE3] rounded-full flex shrink-0 items-center justify-center mb-6">
                  {item.icon}
                </div>
                <h3 className="font-bold text-[#18181B] text-base mb-2">{item.title}</h3>
                <p className="text-[#6B6B6B] text-sm leading-relaxed mt-auto">{item.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── PRODUCTS GRID ─────────────────────────────────────────────────────────────
const ProductsGrid = () => {
  const products = [
    {
      title: 'Packs para emprendedores',
      desc: 'Todo para arrancar con tu marca. Stickers, tarjetas, packaging y más.',
      image: '/img/promo_emprendedores.png',
    },
    {
      title: 'Kits de branding',
      desc: 'Identidad visual completa impresa. Papelería, sobres, tarjetas personales.',
      image: '/img/promo_branding.png',
    },
    {
      title: 'Productos individuales',
      desc: 'Stickers, etiquetas, tags y más. Pedí solo lo que necesitás.',
      image: '/img/promo_stickers.png',
    },
    {
      title: 'Packs para eventos',
      desc: 'Invitaciones, menús, tags y material personalizado para tu evento.',
      image: '/img/promo_eventos.png',
    },
  ]
  return (
    <section className="bg-[#FCFBF8] py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
        {products.map((p, i) => (
          <FadeIn key={i} delay={i * 0.1}>
            <div className="bg-white rounded-2xl overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow">
              <div className="aspect-[16/9] overflow-hidden">
                <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-6">
                <h3 className="font-serif font-bold text-[#18181B] text-xl mb-2">{p.title}</h3>
                <p className="text-[#6B6B6B] text-sm mb-4">{p.desc}</p>
                <Link to="/productos" className="text-[#39a935] text-sm font-medium inline-flex items-center gap-1 hover:gap-2 transition-all">
                  Ver más →
                </Link>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  )
}

// ─── HOW IT WORKS ──────────────────────────────────────────────────────────────
const HowItWorks = () => {
  const benefits = [
    { icon: <CheckCircle size={22} className="text-[#39a935]" />, title: 'Producción de alta calidad', desc: 'Materiales y procesos que elevan tu imagen.' },
    { icon: <Zap size={22} className="text-[#39a935]" />, title: 'Pedidos simples', desc: 'De la idea al pedido en pocos pasos.' },
    { icon: <HeartHandshake size={22} className="text-[#39a935]" />, title: 'Asistencia personalizada', desc: 'Te acompañamos en todo el proceso.' },
    { icon: <Star size={22} className="text-[#39a935]" />, title: 'Resultados que elevan', desc: 'Tu marca al siguiente nivel.' },
  ]
  const steps = [
    { n: '01', title: 'Elegís productos o pack', desc: 'Explorá el catálogo y elegí lo que necesitás.' },
    { n: '02', title: 'Enviás tu diseño', desc: 'Subí tu arte o te ayudamos a crearlo.' },
    { n: '03', title: 'Producimos y entregamos', desc: 'Nos encargamos de la producción y el envío.' },
  ]
  return (
    <section id="como-funciona" className="bg-white py-28 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-32">
          {benefits.map((b, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="bg-white rounded-2xl p-8 h-full">
                <div className="mb-4">
                  {b.icon}
                </div>
                <h3 className="font-bold text-[#18181B] mb-2">{b.title}</h3>
                <p className="text-[#6B6B6B] text-sm leading-relaxed">{b.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
        
        <div className="max-w-3xl mx-auto flex flex-col items-center md:items-start text-center md:text-left">
          <FadeIn className="mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] mb-4">¿Cómo funciona?</h2>
            <p className="text-[#6B6B6B] text-xl">Sin complicaciones. Sin vueltas.</p>
          </FadeIn>
          
          <div className="flex flex-col gap-16 w-full text-left">
            {steps.map((s, i) => (
              <FadeIn key={i} delay={i * 0.1} className="flex gap-8 items-start">
                <span className="font-serif text-[#39a935] text-7xl font-bold leading-[0.8] shrink-0">{s.n}</span>
                <div className="-mt-1">
                  <h3 className="font-serif text-2xl font-bold text-[#18181B] mb-2">{s.title}</h3>
                  <p className="text-[#6B6B6B] text-lg">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── REVIEWS ───────────────────────────────────────────────────────────────────
const Reviews = () => {
  const reviews = [
    { text: '"Mis productos ahora se ven mucho más profesionales. El packaging hace toda la diferencia."', name: 'Camila R.', role: 'Emprendedora — @camilastore' },
    { text: '"Pedí un kit de branding completo y superó mis expectativas. Rápido, simple y de gran calidad."', name: 'Martín L.', role: 'Fundador de Brava Studio' },
    { text: '"El material para los eventos queda espectacular. Mis clientes siempre quedan encantados."', name: 'Lucía D.', role: 'Event planner' },
  ]
  return (
    <section className="bg-white py-28 px-6 border-t border-black/5">
      <div className="max-w-7xl mx-auto">
        <FadeIn>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] text-center mb-16">Lo que dicen nuestros clientes</h2>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.map((r, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="bg-white rounded-2xl p-8 h-full">
                <div className="flex gap-1 mb-5">
                  {[...Array(5)].map((_, j) => <span key={j} className="text-[#39a935] text-sm">★</span>)}
                </div>
                <p className="text-[#18181B] italic mb-6 leading-relaxed">{r.text}</p>
                <div>
                  <p className="font-bold text-[#18181B] text-sm">{r.name}</p>
                  <p className="text-[#6B6B6B] text-xs">{r.role}</p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── FOR WHO ───────────────────────────────────────────────────────────────────
const ForWho = () => {
  const targets = [
    { icon: <ShoppingBag size={22} className="text-[#39a935]" />, title: 'Emprendedores', desc: 'Elevá la presentación de tus productos y generá más ventas.' },
    { icon: <User size={22} className="text-[#39a935]" />, title: 'Marcas personales', desc: 'Materiales que reflejan tu identidad y profesionalismo.' },
    { icon: <Store size={22} className="text-[#39a935]" />, title: 'Tiendas online', desc: 'Packaging que tus clientes van a querer compartir.' },
    { icon: <Calendar size={22} className="text-[#39a935]" />, title: 'Eventos', desc: 'Cumpleaños, bodas, corporativos — todo personalizado.' },
  ]
  return (
    <section className="bg-white py-28 px-6 border-t border-black/5">
      <div className="max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] mb-4">¿Para quién es?</h2>
          <p className="text-[#6B6B6B] text-lg">Si necesitás que tu marca se vea profesional, es para vos.</p>
        </FadeIn>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {targets.map((t, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="bg-white rounded-2xl p-8 flex flex-col items-center text-center h-full">
                <div className="w-12 h-12 bg-[#ECEAE3] rounded-full flex items-center justify-center mb-5">
                  {t.icon}
                </div>
                <h3 className="font-bold text-[#18181B] mb-2">{t.title}</h3>
                <p className="text-[#6B6B6B] text-sm">{t.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── GREMIO (DARK) ─────────────────────────────────────────────────────────────
const Gremio = () => (
  <section id="gremio" className="bg-white py-28 px-6 overflow-hidden">
    <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
      <div>
        <FadeIn>
          <p className="text-[#39a935] text-xs font-semibold tracking-widest uppercase mb-6">Servicios gráficos</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] leading-tight mb-6">
            Servicios de impresión para el gremio
          </h2>
        </FadeIn>
        <FadeIn delay={0.1}>
          <p className="text-[#18181B]/60 text-lg mb-10 leading-relaxed">
            Calidad industrial, plazos confiables y precios competitivos para imprentas, diseñadores y agencias.
          </p>
        </FadeIn>
        <FadeIn delay={0.2}>
          <Link to="/presupuesto" className="inline-block bg-white text-[#18181B] px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
            Contactanos
          </Link>
        </FadeIn>
      </div>
      <FadeIn delay={0.3} className="rounded-2xl overflow-hidden aspect-video bg-black/5">
        <img
          src="/img/gremio.png"
          alt="Impresora plotter gran formato gremio"
          className="w-full h-full object-cover opacity-70 hover:scale-105 transition-transform duration-700"
        />
      </FadeIn>
    </div>
  </section>
)

// ─── FAQ ───────────────────────────────────────────────────────────────────────
const FAQ = () => {
  const [open, setOpen] = useState(null)
  const faqs = [
    { q: '¿Necesito tener un diseño?', a: 'No es necesario. Podemos ayudarte a crear tu diseño o adaptar lo que ya tenés.' },
    { q: '¿Hay cantidades mínimas?', a: 'Depende del producto. Muchos tienen cantidades mínimas accesibles desde 50 unidades.' },
    { q: '¿Cuánto tarda la producción?', a: 'El tiempo promedio es de 5 a 10 días hábiles dependiendo del producto y la cantidad.' },
    { q: '¿Hacen envíos?', a: 'Sí, hacemos envíos a todo el país por correo o mediante servicio de mensajería.' },
    { q: '¿Puedo armar un pack personalizado?', a: 'Sí. Podés combinar productos y armar tu pack a medida desde la sección de presupuesto.' },
  ]
  return (
    <section id="faq" className="bg-white py-28 px-6">
      <div className="max-w-3xl mx-auto">
        <FadeIn>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] text-center mb-16">Preguntas frecuentes</h2>
        </FadeIn>
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <FadeIn key={i} delay={i * 0.05}>
              <div className="bg-white rounded-2xl overflow-hidden">
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  className="w-full flex items-center justify-between px-7 py-5 text-left"
                >
                  <span className="font-medium text-[#18181B]">{f.q}</span>
                  <ChevronDown size={18} className={`text-[#6B6B6B] transition-transform ${open === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="px-7 pb-5 text-[#6B6B6B] text-sm leading-relaxed">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── CTA FINAL ─────────────────────────────────────────────────────────────────
const CTAFinal = () => (
  <section className="bg-white py-36 px-6 text-center border-t border-black/5">
    <div className="max-w-3xl mx-auto">
      <FadeIn>
        <h2 className="font-serif text-5xl md:text-6xl font-bold text-[#18181B] leading-[1.1] mb-6">
          Tu marca merece<br />verse <em className="text-[#39a935] italic font-bold font-serif">profesional</em>
        </h2>
      </FadeIn>
      <FadeIn delay={0.1}>
        <p className="text-[#6B6B6B] text-lg mb-10">Esto es lo que le falta a tu marca. Empezá hoy.</p>
      </FadeIn>
      <FadeIn delay={0.2}>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/tienda" className="bg-white text-[#18181B] px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-80 transition-opacity">
            Ver productos
          </Link>
          <Link to="/presupuesto" className="border border-black/20 text-[#18181B] px-8 py-3.5 rounded-full text-sm font-medium hover:bg-black/5 transition-colors">
            Armar mi pack
          </Link>
        </div>
      </FadeIn>
    </div>
  </section>
)

// ─── FOOTER ────────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer className="bg-[#FCFBF8] border-t border-black/5 py-8 px-6">
    <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
      <img src="/assets/logo.svg?v=3" alt="Ecográfica Logo" className="h-6" />
      <p className="text-[#6B6B6B] text-sm">
        © 2026 Ecográfica. Desarrollado por <strong>Gabriel Gonzalez</strong>.
      </p>
    </div>
  </footer>
)

// ─── HOME ──────────────────────────────────────────────────────────────────────
const Home = () => (
  <>
    <Hero />
    <Features />
    <ProductsGrid />
    <HowItWorks />
    <Reviews />
    <ForWho />
    <Gremio />
    <FAQ />
    <CTAFinal />
    <Footer />
  </>
)

// ─── FORMAT ARS ──────────────────────────────────────────────────────────────
const fmtARS = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)

// ─── CART PANEL ────────────────────────────────────────────────────────────────
const CartPanel = ({ cart, isOpen, onClose, onRemove, onUpdateQty }) => {
  const total = cart.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0)
  const hasUnpricedItems = cart.some(i => !i.price || i.price === 0)

  const checkout = () => {
    const lines = cart.map(i => {
      const specs = i.specs
        ? `\n    • Cant: ${i.specs.cantidad} ${i.specs.unidad} | Material: ${i.specs.material} | Terminación: ${i.specs.terminacion}`
        : ''
      const precio = i.price ? ` — ${fmtARS(i.price)}` : ' — A cotizar'
      return `- ${i.displayName ?? i.name}${precio}${specs}`
    })
    const totalLine = hasUnpricedItems
      ? `\n⚠️ Algunos productos requieren cotización adicional.`
      : `\nTotal estimado: ${fmtARS(total)}`
    const msg = `Hola! Quiero hacer un pedido:\n\n${lines.join('\n')}${totalLine}`
    window.open(`https://wa.me/541121918502?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="fixed inset-0 z-[60] flex justify-end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/30" onClick={onClose} />
          <motion.div
            className="relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
          >
            <div className="flex items-center justify-between p-6 border-b border-black/5">
              <h2 className="font-serif text-2xl font-bold">Mi presupuesto</h2>
              <button onClick={onClose} className="p-2 hover:opacity-60 transition-opacity"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <ShoppingCart size={48} className="text-[#18181B]/20 mb-4" />
                  <p className="font-semibold text-[#18181B] mb-1">Tu presupuesto está vacío</p>
                  <p className="text-[#6B6B6B] text-sm mb-8">Explorá el catálogo, elegí el material y la cantidad</p>
                  <Link to="/tienda" onClick={onClose} className="bg-white text-[#18181B] px-6 py-3 rounded-full text-sm font-medium">
                    Ver catálogo
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item, idx) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, delay: idx * 0.05 }}
                      key={item.id}
                      className="p-4 bg-[#ECEAE3] rounded-xl"
                    >
                      <div className="flex gap-3">
                        {item.image ? (
                          <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-white">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center shrink-0">
                            <Box size={18} className="text-[#6B6B6B]" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <p className="text-sm font-semibold text-[#18181B] leading-tight">{item.displayName ?? item.name}</p>
                            <button onClick={() => onRemove(item.id)} className="shrink-0 text-[#18181B]/30 hover:text-[#18181B]/60"><X size={13} /></button>
                          </div>
                          {/* Specs del ítem */}
                          {item.specs && (
                            <div className="mt-1.5 space-y-0.5">
                              <p className="text-[10px] text-[#6B6B6B]">
                                <span className="font-semibold">Cant:</span> {item.specs.cantidad?.toLocaleString('es-AR')} {item.specs.unidad}
                                {item.specs.material && item.specs.material !== 'Estándar' && (
                                  <> · <span className="font-semibold">Mat:</span> {item.specs.material}</>
                                )}
                              </p>
                              {item.specs.terminacion && item.specs.terminacion !== 'Sin terminación' && (
                                <p className="text-[10px] text-[#6B6B6B]"><span className="font-semibold">Terminación:</span> {item.specs.terminacion}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5">
                        <div className="flex items-center gap-2 text-sm">
                          <button onClick={() => onUpdateQty(item.id, -1)} className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-100 text-[#18181B]">−</button>
                          <span className="font-medium text-[#18181B] w-4 text-center">{item.quantity}</span>
                          <button onClick={() => onUpdateQty(item.id, 1)} className="w-6 h-6 rounded-full border flex items-center justify-center hover:bg-gray-100 text-[#18181B]">+</button>
                        </div>
                        <span className="text-sm font-bold font-sans text-[#18181B]">
                          {item.price ? fmtARS(item.price * item.quantity) : <span className="text-[#6B6B6B] font-normal">A cotizar</span>}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-6 border-t border-black/5">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[#6B6B6B] text-sm">Subtotal estimado</span>
                  <span className="font-bold text-xl font-sans">{fmtARS(total)}</span>
                </div>
                {hasUnpricedItems && (
                  <p className="text-[10px] text-[#39a935] mb-4">⚠️ Algunos ítems requieren confirmación de precio.</p>
                )}
                {!hasUnpricedItems && <div className="mb-4" />}
                <Link to="/checkout" onClick={onClose}
                  className="w-full bg-white text-[#18181B] py-3.5 rounded-full text-sm font-semibold hover:opacity-80 transition-opacity flex items-center justify-center gap-2 mb-3">
                  Finalizar pedido <ArrowRight size={16} />
                </Link>
                <button onClick={checkout} className="w-full border border-black/15 text-[#18181B] py-3 rounded-full text-sm font-medium hover:bg-black/5 transition-colors flex items-center justify-center gap-2">
                  Enviar por WhatsApp
                </button>
                <p className="text-center text-[10px] text-[#6B6B6B] mt-3">Precios orientativos. Se confirman al recibir tu pedido.</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ─── UTILS ──────────────────────────────────────────────────────────────────────
const ScrollToHashElement = () => {
  const { pathname, hash } = useLocation();
  
  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const id = hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          const yOffset = -80; // offset for fixed navbar
          const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

// ─── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [products, setProducts] = useState([])

  useEffect(() => {
    parseCatalog().then(setProducts).catch(() => setProducts([]))
  }, [])

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) return prev.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { ...product, quantity: 1 }]
    })
    setIsCartOpen(true)
  }

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id))
  const updateQty = (id, delta) => setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  const clearCart = () => setCart([])
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  return (
    <Router>
      <ScrollToHashElement />
      <div className="min-h-screen bg-[#FCFBF8]">
        <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tienda" element={<><Shop products={products} onAddToCart={addToCart} /><Footer /></>} />
          <Route path="/presupuesto" element={<><Budget /><Footer /></>} />
          <Route path="/checkout" element={<><CheckoutPage cart={cart} onClearCart={() => setCart([])} /><Footer /></>} />
          <Route path="/pago/success" element={<><PaymentResultPage type="success" /><Footer /></>} />
          <Route path="/pago/failure" element={<><PaymentResultPage type="failure" /><Footer /></>} />
          <Route path="/pago/pending" element={<><PaymentResultPage type="pending" /><Footer /></>} />
          <Route path="/test-pago" element={<><TestPayment /><Footer /></>} />
        </Routes>
        <CartPanel
          cart={cart}
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQty={updateQty}
        />
      </div>
    </Router>
  )
}
