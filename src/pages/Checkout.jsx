import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, User, Mail, Phone, CreditCard, CheckCircle, XCircle, Clock, ArrowLeft, Shield, Zap } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const fmtARS = (n) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n || 0);

// ─── CHECKOUT PAGE ────────────────────────────────────────────────────────────
export function CheckoutPage({ cart, onClearCart }) {
  const [step, setStep] = useState('form'); // form | processing | done | error
  const [mpConfig, setMpConfig] = useState({ enabled: false, publicKey: '' });
  const [cliente, setCliente] = useState({ nombre: '', email: '', telefono: '' });
  const [error, setError] = useState('');
  const [initPoint, setInitPoint] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('transfer'); // transfer | mp
  const [bankConfig, setBankConfig] = useState(null);
  const [transferOrderId, setTransferOrderId] = useState(null);

  const total = cart.reduce((s, i) => s + (i.price ?? 0) * i.quantity, 0);
  const hasUnpriced = cart.some(i => !i.price || i.price === 0);

  useEffect(() => {
    fetch('/api/mp/config')
      .then(r => r.json())
      .then(setMpConfig)
      .catch(() => setMpConfig({ enabled: false, publicKey: '' }));
    
    fetch('/api/checkout/config')
      .then(r => r.json())
      .then(d => setBankConfig(d.bank))
      .catch(() => {});
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cliente.nombre) return setError('Tu nombre es requerido.');
    setError('');
    setStep('processing');

    const items = cart.map(item => ({
      id: item.id,
      title: item.displayName ?? item.name,
      quantity: item.quantity,
      unit_price: item.price || 0,
      specs: item.specs,
    }));

    try {
      const endpoint = paymentMethod === 'mp' ? '/api/mp/create_preference' : '/api/checkout/transfer';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, cliente, total }),
      });
      const data = await res.json();

      if (data.demo) {
        setIsDemo(true);
        setInitPoint(data.init_point);
        setStep('done');
        return;
      }
      if (data.error) {
        setError(data.error);
        setStep('form');
        return;
      }

      if (paymentMethod === 'transfer') {
        onClearCart?.();
        setTransferOrderId(data.orden_id);
        setStep('done');
        return;
      }

      // Redirigir al checkout de Mercado Pago
      onClearCart?.();
      window.location.href = data.init_point;
    } catch (e) {
      setError('Error de conexión. Intentá de nuevo.');
      setStep('form');
    }
  };

  if (cart.length === 0 && step === 'form') {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-[#FCFBF8] flex items-center justify-center">
        <div className="text-center max-w-sm">
          <ShoppingCart size={64} className="mx-auto text-[#18181B]/15 mb-6" />
          <h1 className="font-serif text-3xl font-bold text-[#18181B] mb-3">Tu carrito está vacío</h1>
          <p className="text-[#6B6B6B] mb-8">Explorá el catálogo y cotizá tus productos.</p>
          <Link to="/productos" className="bg-white text-[#18181B] px-8 py-3.5 rounded-full text-sm font-semibold hover:opacity-80 transition-opacity">
            Ver catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 min-h-screen bg-[#FCFBF8]">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        
        <div className="mb-10">
          <Link to="/productos" className="inline-flex items-center gap-2 text-sm text-[#6B6B6B] hover:text-[#18181B] transition-colors mb-6">
            <ArrowLeft size={16} /> Volver al catálogo
          </Link>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-[#18181B] mb-2">Checkout</h1>
          <p className="text-[#6B6B6B]">Revisá tu pedido y completá tus datos para pagar.</p>
        </div>

        <AnimatePresence mode="wait">
          {step === 'processing' && (
            <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
              <div className="w-16 h-16 border-4 border-[#39a935]/30 border-t-[#39a935] rounded-full animate-spin mx-auto mb-6" />
              <p className="font-bold text-[#18181B] text-xl">Procesando tu pedido…</p>
              <p className="text-[#6B6B6B] text-sm mt-2">Conectando con Mercado Pago</p>
            </motion.div>
          )}

          {step === 'done' && transferOrderId && (
            <motion.div key="transfer" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-10 border border-[#1a3d6e]/10 text-center max-w-2xl mx-auto shadow-xl">
              <div className="w-20 h-20 bg-[#1a3d6e]/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle size={36} className="text-[#1a3d6e]" />
              </div>
              <h2 className="font-serif text-3xl font-bold text-[#18181B] mb-3">¡Pedido registrado!</h2>
              <p className="text-[#6B6B6B] mb-8">Tu pedido <strong>#{transferOrderId}</strong> se guardó correctamente. Tu orden no se procesará hasta que hayamos recibido el importe en nuestra cuenta.</p>
              
              <div className="bg-[#FCFBF8] border border-black/5 rounded-2xl p-6 text-left mb-8">
                <h3 className="font-bold text-[#18181B] mb-4 text-sm uppercase tracking-wider">Datos para la transferencia</h3>
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-black/5 pb-2">
                    <span className="text-[#6B6B6B] text-sm">Banco:</span>
                    <span className="text-[#18181B] font-semibold text-sm">{bankConfig?.name}</span>
                  </div>
                  <div className="flex justify-between border-b border-black/5 pb-2">
                    <span className="text-[#6B6B6B] text-sm">Titular:</span>
                    <span className="text-[#18181B] font-semibold text-sm">{bankConfig?.holder}</span>
                  </div>
                  <div className="flex justify-between border-b border-black/5 pb-2">
                    <span className="text-[#6B6B6B] text-sm">CBU:</span>
                    <span className="text-[#18181B] font-mono font-bold text-sm">{bankConfig?.cbu}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6B6B6B] text-sm">Alias:</span>
                    <span className="text-[#18181B] font-bold text-sm text-[#39a935]">{bankConfig?.alias}</span>
                  </div>
                </div>
                <div className="mt-5 p-3 bg-[#1a3d6e]/5 rounded-xl text-[11px] text-[#1a3d6e]">
                  💡 <strong>Importante:</strong> Usá el número de pedido <strong>#{transferOrderId}</strong> como referencia de pago.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href={`https://wa.me/541121918502?text=${encodeURIComponent(`Hola! Acabo de realizar el pedido #${transferOrderId} por transferencia bancaria. Adjunto el comprobante.`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="bg-[#25D366] text-white px-8 py-3.5 rounded-full font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                  <Phone size={18} /> Enviar comprobante
                </a>
                <Link to="/productos" className="bg-[#18181B] text-white px-8 py-3.5 rounded-full font-semibold hover:opacity-90 transition-opacity text-center">
                  Seguir comprando
                </Link>
              </div>
            </motion.div>
          )}

          {step === 'done' && isDemo && !transferOrderId && (
            <motion.div key="demo" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-3xl p-10 border border-[#39a935]/20 text-center max-w-lg mx-auto shadow-xl">
              <div className="w-20 h-20 bg-[#39a935]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Zap size={36} className="text-[#39a935]" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#18181B] mb-3">Modo sin pagos configurados</h2>
              <p className="text-[#6B6B6B] mb-2 text-sm">Mercado Pago no está configurado aún en el servidor.</p>
              <p className="text-[#6B6B6B] mb-6 text-sm">Tu pedido fue registrado. Vas a ser redirigido a WhatsApp para coordinar el pago.</p>
              <a href={initPoint} target="_blank" rel="noopener noreferrer"
                className="bg-[#25D366] text-[#18181B] px-8 py-3.5 rounded-full font-semibold hover:opacity-80 transition-opacity inline-flex items-center gap-2">
                Continuar por WhatsApp
              </a>
            </motion.div>
          )}

          {step === 'form' && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-[1.2fr_1fr] gap-8 items-start">
              
              {/* ── Formulario datos cliente ── */}
              <form onSubmit={handleCheckout} className="space-y-5">
                <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
                  <h2 className="font-bold text-[#18181B] text-lg mb-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-white text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">1</div>
                    Tus datos
                  </h2>
                  <div className="space-y-4">
                    <div className="relative">
                      <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" />
                      <input type="text" placeholder="Nombre completo *" required
                        className="w-full pl-11 pr-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] focus:ring-2 focus:ring-[#39a935]/10 transition-all text-sm"
                        value={cliente.nombre} onChange={e => setCliente(p => ({ ...p, nombre: e.target.value }))} />
                    </div>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" />
                      <input type="email" placeholder="Email (Opcional — para recibir confirmación)"
                        className="w-full pl-11 pr-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] focus:ring-2 focus:ring-[#39a935]/10 transition-all text-sm"
                        value={cliente.email} onChange={e => setCliente(p => ({ ...p, email: e.target.value }))} />
                    </div>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B6B6B]" />
                      <input type="tel" placeholder="WhatsApp (para coordinar la entrega)"
                        className="w-full pl-11 pr-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] focus:ring-2 focus:ring-[#39a935]/10 transition-all text-sm"
                        value={cliente.telefono} onChange={e => setCliente(p => ({ ...p, telefono: e.target.value }))} />
                    </div>
                  </div>
                </div>

                {/* ── Selección de Pago ── */}
                <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
                  <h2 className="font-bold text-[#18181B] text-lg mb-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-white text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">2</div>
                    Método de pago
                  </h2>
                  <div className="space-y-3">
                    <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${paymentMethod === 'transfer' ? 'border-[#1a3d6e] bg-[#1a3d6e]/5' : 'border-black/5 hover:border-black/10'}`}>
                      <input type="radio" name="payment" className="hidden" checked={paymentMethod === 'transfer'} onChange={() => setPaymentMethod('transfer')} />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'transfer' ? 'border-[#1a3d6e]' : 'border-[#6B6B6B]'}`}>
                        {paymentMethod === 'transfer' && <div className="w-2.5 h-2.5 bg-[#1a3d6e] rounded-full" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#18181B]">Transferencia bancaria directa</p>
                        <p className="text-[11px] text-[#6B6B6B]">Te daremos los datos del CBU al finalizar el pedido.</p>
                      </div>
                    </label>

                    {paymentMethod === 'transfer' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-4 bg-[#FCFBF8] border border-black/5 rounded-2xl">
                         <p className="text-xs text-[#6B6B6B] leading-relaxed">
                          Realizá tu pago directamente en nuestra cuenta bancaria. Por favor, usá el número del pedido como referencia de pago. Tu pedido no se procesará hasta que se haya recibido el importe en nuestra cuenta.
                         </p>
                      </motion.div>
                    )}

                    <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all cursor-pointer ${paymentMethod === 'mp' ? 'border-[#39a935] bg-[#39a935]/5' : 'border-black/5 hover:border-black/10'}`}>
                      <input type="radio" name="payment" className="hidden" checked={paymentMethod === 'mp'} onChange={() => setPaymentMethod('mp')} />
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'mp' ? 'border-[#39a935]' : 'border-[#6B6B6B]'}`}>
                        {paymentMethod === 'mp' && <div className="w-2.5 h-2.5 bg-[#39a935] rounded-full" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#18181B]">Pagar con Mercado Pago</p>
                        <p className="text-[11px] text-[#6B6B6B]">Tarjetas, efectivo (Rapipago/Pagofácil) o saldo en cuenta.</p>
                      </div>
                      <img src="https://logotyp.us/files/mercadopago.svg" alt="MP" className="h-4 opacity-70" />
                    </label>
                  </div>
                </div>

                {/* Resumen mobile */}
                <div className="md:hidden bg-white rounded-3xl p-6 border border-black/5 shadow-sm">
                  <h2 className="font-bold text-[#18181B] mb-4">Resumen</h2>
                  {cart.map(item => (
                    <div key={item.id} className="flex justify-between text-sm py-2 border-b border-black/5">
                      <span className="text-[#18181B] font-medium truncate mr-4">
                        {item.displayName ?? item.name} ×{item.quantity}
                      </span>
                      <span className="font-bold font-sans shrink-0">
                        {item.price ? fmtARS(item.price * item.quantity) : 'Cotizar'}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold text-lg mt-3">
                    <span>Total</span>
                    <span className="font-sans">{fmtARS(total)}</span>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 flex items-center gap-2">
                    <XCircle size={16} /> {error}
                  </div>
                )}

                {hasUnpriced && (
                  <div className="bg-[#39a935]/10 border border-[#39a935]/20 rounded-xl px-4 py-3 text-sm text-[#39a935]">
                    ⚠️ Algunos productos requieren cotización. Serán confirmados por WhatsApp.
                  </div>
                )}

                <button type="submit"
                  className={`w-full text-white py-4 rounded-full font-bold text-base hover:opacity-90 transition-opacity flex items-center justify-center gap-3 ${paymentMethod === 'mp' ? 'bg-[#39a935]' : 'bg-[#18181B]'}`}>
                  {paymentMethod === 'mp' ? <CreditCard size={20} /> : <CheckCircle size={20} />}
                  {paymentMethod === 'mp' ? (mpConfig.enabled ? 'Pagar con Mercado Pago' : 'Confirmar pedido') : 'Confirmar pedido por transferencia'}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-[#6B6B6B]">
                  <Shield size={12} /> {mpConfig.enabled ? 'Pago 100% seguro con Mercado Pago' : 'Coordinamos el pago por WhatsApp'}
                </div>
              </form>

              {/* ── Resumen del pedido (desktop) ── */}
              <div className="hidden md:block sticky top-28">
                <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-sm">
                  <h2 className="font-bold text-[#18181B] text-lg mb-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-white text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">3</div>
                    Revisá tu pedido
                  </h2>
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="flex gap-3">
                        {item.image ? (
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-white shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-white shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#18181B] leading-tight line-clamp-2">
                            {item.displayName ?? item.name}
                          </p>
                          {item.specs && (
                            <p className="text-[10px] text-[#6B6B6B] mt-0.5">
                              {item.specs.cantidad?.toLocaleString('es-AR')} {item.specs.unidad}
                              {item.specs.material && item.specs.material !== 'Estándar' ? ` · ${item.specs.material}` : ''}
                            </p>
                          )}
                          <p className="text-sm font-bold font-sans text-[#18181B] mt-1">
                            {item.price ? fmtARS(item.price * item.quantity) : <span className="text-[#6B6B6B] font-normal text-xs">A cotizar</span>}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-black/5 mt-6 pt-5">
                    <div className="flex justify-between items-center">
                      <span className="text-[#6B6B6B] text-sm">Total estimado</span>
                      <span className="font-bold text-2xl font-sans text-[#18181B]">{fmtARS(total)}</span>
                    </div>
                    {hasUnpriced && (
                      <p className="text-[10px] text-[#39a935] mt-2">⚠️ Sujeto a confirmación por WhatsApp</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── PAYMENT RESULT PAGE ──────────────────────────────────────────────────────
export function PaymentResultPage({ type }) {
  const [params] = useSearchParams();
  const ordenId = params.get('orden');
  const [orden, setOrden] = useState(null);

  useEffect(() => {
    if (ordenId) {
      fetch(`/api/mp/order/${ordenId}`)
        .then(r => r.json())
        .then(setOrden)
        .catch(() => {});
    }
  }, [ordenId]);

  const configs = {
    success: {
      icon: <CheckCircle size={48} className="text-[#18181B]" />,
      bg: 'bg-[#059669]',
      title: '¡Pago aprobado!',
      subtitle: 'Tu pedido fue recibido y ya está en producción.',
      message: 'Te contactaremos por WhatsApp para confirmar los detalles de entrega.',
    },
    failure: {
      icon: <XCircle size={48} className="text-[#18181B]" />,
      bg: 'bg-red-500',
      title: 'Pago rechazado',
      subtitle: 'Tu pago no pudo procesarse.',
      message: 'Podés intentar de nuevo o contactarnos por WhatsApp.',
    },
    pending: {
      icon: <Clock size={48} className="text-[#18181B]" />,
      bg: 'bg-[#39a935]',
      title: 'Pago pendiente',
      subtitle: 'Tu pago está siendo procesado.',
      message: 'Te notificaremos cuando se confirme. También podés consultar por WhatsApp.',
    },
  };

  const cfg = configs[type] || configs.pending;

  return (
    <div className="pt-32 pb-20 min-h-screen bg-[#FCFBF8] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-4"
      >
        <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-black/5">
          <div className={`${cfg.bg} p-10 flex flex-col items-center text-center`}>
            <div className="w-20 h-20 bg-black/20 rounded-full flex items-center justify-center mb-5">
              {cfg.icon}
            </div>
            <h1 className="text-[#18181B] font-serif text-3xl font-bold mb-2">{cfg.title}</h1>
            <p className="text-[#18181B]/80 text-sm">{cfg.subtitle}</p>
          </div>
          <div className="p-8 text-center">
            {ordenId && (
              <p className="text-xs text-[#6B6B6B] mb-4">Pedido #{ordenId}</p>
            )}
            <p className="text-[#6B6B6B] mb-6">{cfg.message}</p>
            <div className="flex flex-col gap-3">
              <Link to="/productos"
                className="bg-white text-[#18181B] py-3.5 rounded-full font-semibold text-sm hover:opacity-80 transition-opacity text-center">
                Seguir comprando
              </Link>
              <a href="https://wa.me/541121918502"
                className="border border-black/15 text-[#18181B] py-3.5 rounded-full font-semibold text-sm hover:bg-black/5 transition-colors text-center">
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
