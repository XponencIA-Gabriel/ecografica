import { useState } from 'react';
import { Upload, Send, FileText, CheckCircle, PenTool } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Budget() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    product: 'Etiquetas autoadhesivas en plano',
    message: '',
  });

  const products = [
    "Etiquetas autoadhesivas en plano",
    "Etiquetas autoadhesivas en rollo",
    "Tags para ropa",
    "Stickers",
    "Folletos",
    "Tarjetas",
    "Gigantografías",
    "Posters",
    "Remeras",
    "Impresiones color y b/n",
    "Talonarios AFIP",
    "Libros",
    "Otro"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    const message = `Hola! Solicito presupuesto para:\nProducto: ${formData.product}\nNombre: ${formData.name}\nMensaje: ${formData.message}`;
    window.open(`https://wa.me/541121918502?text=${encodeURIComponent(message)}`, '_blank');
    setSubmitted(true);
  };

  return (
    <div className="pt-32 pb-20 bg-[#FCFBF8] min-h-screen">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#18181B] mb-4">Presupuesto a medida</h1>
          <p className="text-[#6B6B6B] text-lg max-w-xl mx-auto">
            Completá el formulario para trabajos personalizados o especiales. Nos contactaremos con vos a la brevedad.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
             <motion.div 
               key="success"
               initial={{ scale: 0.95, opacity: 0 }} 
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.95, opacity: 0 }}
               className="bg-white p-12 rounded-3xl border border-black/5 shadow-xl text-center max-w-lg mx-auto"
             >
               <div className="w-20 h-20 bg-[#C2913A] text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-[#C2913A]/20">
                 <CheckCircle size={40} />
               </div>
               <h2 className="text-3xl font-serif font-bold text-[#18181B] mb-4">¡Solicitud enviada!</h2>
               <p className="text-[#6B6B6B] mb-8 leading-relaxed">
                 Te redirigimos a WhatsApp para coordinar los detalles. Si tenés archivos de diseño, allí nos los podés enviar.
               </p>
               <button 
                 onClick={() => setSubmitted(false)} 
                 className="bg-[#18181B] text-white px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
               >
                 Solicitar otro presupuesto
               </button>
             </motion.div>
          ) : (
            <motion.div 
               key="form"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="grid md:grid-cols-[1fr_1.5fr] gap-8 items-start"
            >
              <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
                <h3 className="font-bold text-[#18181B] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#ECEAE3] flex items-center justify-center">
                    <FileText size={16} className="text-[#18181B]" />
                  </div>
                  Tus datos
                </h3>
                <div className="space-y-4">
                  <div>
                    <input 
                      type="text" 
                      placeholder="Nombre completo" 
                      className="w-full px-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/5 outline-none focus:border-[#C2913A] focus:ring-1 focus:ring-[#C2913A] transition-all text-sm"
                      required
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <input 
                      type="email" 
                      placeholder="Correo electrónico" 
                      className="w-full px-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/5 outline-none focus:border-[#C2913A] focus:ring-1 focus:ring-[#C2913A] transition-all text-sm"
                      required
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <input 
                      type="tel" 
                      placeholder="WhatsApp (con código de área)" 
                      className="w-full px-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/5 outline-none focus:border-[#C2913A] focus:ring-1 focus:ring-[#C2913A] transition-all text-sm"
                      required
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
                <h3 className="font-bold text-[#18181B] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#ECEAE3] flex items-center justify-center">
                    <PenTool size={16} className="text-[#18181B]" />
                  </div>
                  Detalles de producción
                </h3>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#18181B] mb-2">¿Qué producto necesitás?</label>
                    <select 
                      className="w-full px-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/5 outline-none focus:border-[#C2913A] focus:ring-1 focus:ring-[#C2913A] transition-all text-sm appearance-none cursor-pointer"
                      value={formData.product}
                      onChange={e => setFormData({...formData, product: e.target.value})}
                    >
                      {products.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#18181B] mb-2">Especificaciones</label>
                    <textarea 
                      rows="4"
                      placeholder="Contanos sobre tu proyecto: medidas, cantidades estimadas, tipo de material que buscás, etc..."
                      className="w-full px-5 py-3.5 bg-[#FCFBF8] rounded-xl border border-black/5 outline-none focus:border-[#C2913A] focus:ring-1 focus:ring-[#C2913A] transition-all text-sm resize-none"
                      onChange={e => setFormData({...formData, message: e.target.value})}
                      required
                    ></textarea>
                  </div>
                  
                  <div className="p-8 border-2 border-dashed border-black/10 rounded-2xl text-center hover:border-[#C2913A]/40 hover:bg-[#C2913A]/5 transition-all cursor-pointer bg-[#FCFBF8]">
                    <Upload className="mx-auto mb-3 text-[#C2913A]" size={28} />
                    <p className="text-sm font-medium text-[#18181B]">Subir archivos de diseño (Opcional)</p>
                    <p className="text-xs text-[#6B6B6B] mt-1">Soporta PDF, AI, JPG (Máx. 50MB)</p>
                  </div>

                  <button type="submit" className="w-full bg-[#18181B] text-white py-4 rounded-full text-base font-semibold hover:opacity-80 transition-opacity flex items-center justify-center gap-2 mt-4">
                    Continuar por WhatsApp <Send size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
