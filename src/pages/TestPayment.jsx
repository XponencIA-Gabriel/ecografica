import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CreditCard, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function TestPayment() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTestPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/mp/create_preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{
            id: 'PROD-TEST-100',
            title: 'Producto de prueba (100 ARS)',
            quantity: 1,
            unit_price: 100
          }],
          cliente: {
            nombre: 'Tester Ecográfica',
            email: 'test@ecografica.com.ar',
            telefono: '1122334455'
          },
          total: 100
        })
      });

      const data = await response.json();
      if (data.init_point) {
        window.location.href = data.init_point;
      } else if (data.demo) {
        window.location.href = data.init_point; // Redirect to WhatsApp in demo mode
      } else {
        throw new Error(data.error || 'Error al crear la preferencia');
      }
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF8] pt-32 pb-20 px-6">
      <div className="max-w-xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl shadow-black/5 border border-black/5"
        >
          <div className="w-16 h-16 bg-[#39a935]/10 rounded-2xl flex items-center justify-center mb-8">
            <Sparkles className="text-[#39a935]" size={32} />
          </div>
          
          <h1 className="font-serif text-4xl font-bold text-[#18181B] mb-4">
            Entorno de <em className="italic text-[#39a935]">Pruebas</em>
          </h1>
          
          <p className="text-[#6B6B6B] mb-10 leading-relaxed">
            Esta página permite probar la integración con Mercado Pago sin navegar por toda la tienda. 
            Se generará un pago por <strong>$100 ARS</strong>.
          </p>

          <div className="space-y-4 mb-10">
            <div className="flex items-start gap-4 p-4 bg-[#FCFBF8] rounded-2xl border border-black/5">
              <div className="mt-1 text-[#39a935]"><Zap size={18} /></div>
              <div>
                <p className="text-sm font-bold text-[#18181B]">Producto de Prueba</p>
                <p className="text-xs text-[#6B6B6B]">ID: 6 | Cantidad: 1</p>
              </div>
              <div className="ml-auto font-bold text-[#18181B]">$100</div>
            </div>
            
            <div className="flex items-center gap-3 text-xs text-[#6B6B6B] px-2">
              <ShieldCheck size={14} className="text-[#39a935]" />
              <span>Transacción segura vía Mercado Pago</span>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          <button
            onClick={handleTestPayment}
            disabled={loading}
            className="w-full bg-[#18181B] text-white py-4 rounded-full font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {loading ? 'Procesando...' : (
              <>
                <CreditCard size={18} />
                Proceder al pago de prueba
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>

          <p className="text-center text-[10px] text-[#6B6B6B] mt-6 px-4">
            Al hacer clic, serás redirigido a la pasarela de Mercado Pago. Una vez aprobado, el pedido aparecerá automáticamente en la caja.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
