import { useState, useEffect } from "react";

import { Send, CheckCircle, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Opciones de configuración del formulario
const FORMATOS = ["A3", "A4", "A5", "A6", "Carta", "Oficio", "9x5cm", "8.5x5.5cm", "100x70cm", "Personalizado"];
const SUSTRATOS = ["Papel Mate", "Papel Brillante", "Papel Obra", "Vinilo Autoadhesivo", "Lona Front 440g", "Lona Backlight", "PVC Espumado", "Forex", "Canvas / Tela", "Otro (especificar)"];
const GRAMAJES_PAPEL = ["90g", "115g", "150g", "170g", "250g", "300g"];
const TERMINACIONES = ["Sin terminación", "Plastificado mate", "Plastificado brillo", "Barniz UV", "Troquelado", "Encuadernado espiral", "Encuadernado anillado", "Plegado", "Laminado soft touch", "Con ojetillos", "Refuerzo perimetral", "Bolsillo", "Otro (especificar)"];
const CANTIDADES = ["1", "10", "25", "50", "100", "250", "500", "1000", "2000", "5000", "Otra"];
const URGENCIAS = ["Normal (5-7 días hábiles)", "Urgente (2-4 días hábiles)", "Express (24-48hs, consultar disponibilidad)"];
const TIPOS_ARCHIVO = ["Ya tengo el diseño listo (PDF, AI, PSD)", "Necesito ayuda con el diseño", "Tengo una referencia / idea pero sin archivo"];
const PRODUCTOS = [
  "Tarjetas de presentación", "Flyers A5 / A4", "Folleto díptico / tríptico", "Afiche / Póster", "Stickers / Etiquetas",
  "Banner con portabanner", "Lona / Vinilo gran formato", "Roll Up", "Back de prensa",
  "Cartel PVC / Forex", "Letras corpóreas", "Señalética",
  "Remera estampada", "Buzo / Campera", "Bolsa de tela", "Taza sublimada",
  "Diseño gráfico (logo, identidad)", "Packaging", "Otro (especificar)"
];

const PRODUCT_RULES = {
  "Tarjetas de presentación": ["Papel Mate", "Papel Brillante", "Papel Obra"],
  "Flyers A5 / A4": ["Papel Mate", "Papel Brillante", "Papel Obra"],
  "Folleto díptico / tríptico": ["Papel Mate", "Papel Brillante", "Papel Obra"],
  "Afiche / Póster": ["Papel Mate", "Papel Brillante", "Papel Obra", "Vinilo Autoadhesivo"],
  "Stickers / Etiquetas": ["Vinilo Autoadhesivo", "Papel Brillante"],
  "Banner con portabanner": ["Lona Front 440g", "Vinilo Autoadhesivo"],
  "Lona / Vinilo gran formato": ["Lona Front 440g", "Lona Backlight", "Vinilo Autoadhesivo", "Canvas / Tela"],
  "Roll Up": ["Lona Front 440g", "Lona Backlight", "Vinilo Autoadhesivo"],
  "Back de prensa": ["Lona Front 440g", "Lona Backlight", "Vinilo Autoadhesivo"],
  "Cartel PVC / Forex": ["PVC Espumado", "Forex", "Vinilo Autoadhesivo"],
  "Letras corpóreas": ["PVC Espumado", "Forex"],
  "Señalética": ["PVC Espumado", "Forex", "Vinilo Autoadhesivo"],
  "Remera estampada": ["Canvas / Tela"],
  "Buzo / Campera": ["Canvas / Tela"],
  "Bolsa de tela": ["Canvas / Tela"],
  "Taza sublimada": ["Otro (especificar)"],
  "Diseño gráfico (logo, identidad)": SUSTRATOS,
  "Packaging": SUSTRATOS,
  "Otro (especificar)": SUSTRATOS,
};


const SelectWithCustom = ({ label, value, customValue, onChange, onChangeCustom, options, optional, customPlaceholder }) => {
  const isCustom = value && (value.startsWith("Otr") || value.startsWith("Perso"));
  return (
    <div>
      <label className="block text-xs font-semibold text-[#18181B] mb-1.5 uppercase tracking-wider">
        {label} {optional && <span className="text-[#6B6B6B] font-normal normal-case text-xs">(Opcional)</span>}
      </label>
      <div className="relative z-10">
        <select
          className={`w-full px-4 py-3 bg-[#FCFBF8] ${isCustom ? 'rounded-t-xl border-b-[0.5px] border-b-white/5' : 'rounded-xl'} border border-black/8 outline-none focus:border-[#39a935] transition-all text-sm appearance-none cursor-pointer pr-9`}
          value={value}
          onChange={e => onChange(e.target.value)}
        >
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={15} className={`absolute right-3 ${isCustom ? 'top-[22px]' : 'top-1/2'} -translate-y-1/2 text-[#6B6B6B] pointer-events-none`} />
      </div>
      {isCustom && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative -mt-1 z-0"
        >
          <input
            type="text"
            placeholder={customPlaceholder || "Especificar acá..."}
            className="w-full px-4 py-3 pt-4 bg-white rounded-b-xl border border-t-0 border-[#39a935]/50 outline-none focus:border-[#39a935] transition-all text-sm"
            value={customValue}
            onChange={e => onChangeCustom(e.target.value)}
            autoFocus
            required
          />
        </motion.div>
      )}
    </div>
  );
};

export default function Budget() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "", phone: "", email: "",
    product: PRODUCTOS[0], productCustom: "",
    cantidad: "100", cantidadCustom: "",
    sustrato: SUSTRATOS[0], sustratoCustom: "",
    gramaje: GRAMAJES_PAPEL[2],
    formato: FORMATOS[0], formatoCustom: "",
    terminacion: TERMINACIONES[0], terminacionCustom: "",
    urgencia: URGENCIAS[0],
    tipoArchivo: TIPOS_ARCHIVO[0],
    message: "",
  });

  const set = (key) => (val) => setFormData(prev => ({ ...prev, [key]: val }));

  // Reglas inteligentes: Producto -> Sustrato
  useEffect(() => {
    const allowed = PRODUCT_RULES[formData.product];
    if (allowed && !allowed.includes(formData.sustrato) && formData.sustrato !== "Otro (especificar)") {
      set("sustrato")(allowed[0]);
    }
  }, [formData.product]);

  useEffect(() => {
    const sVal = formData.sustrato.toLowerCase();
    const isPaperNow = sVal.includes("papel") || sVal.includes("ilustracion") || sVal.includes("vegetal") || sVal.includes("bond") || sVal.includes("satinado");
    const isLonaNow = sVal.includes("lona") || sVal.includes("canvas") || sVal.includes("tela");
    const isViniloNow = sVal.includes("vinilo");
    const isRigidoNow = sVal.includes("pvc") || sVal.includes("forex");
    
    // Si ya no es papel, limpiar gramaje
    if (!isPaperNow && formData.gramaje) {
      set("gramaje")("");
    }

    // Verificar si la terminación actual sigue siendo válida
    const termVal = formData.terminacion.toLowerCase();
    let termVisible = true;
    if (termVal !== "otro (especificar)" && termVal !== "sin terminación") {
      if (isLonaNow) {
        if (!/ojetillo|refuerzo|bolsillo/i.test(termVal)) termVisible = false;
      } else if (isPaperNow) {
        if (/ojetillo|refuerzo|bolsillo/i.test(termVal)) termVisible = false;
      } else if (isViniloNow || isRigidoNow) {
        if (!/troquelado|laminado soft touch/i.test(termVal)) termVisible = false;
      }
    }

    if (!termVisible) {
      set("terminacion")(TERMINACIONES[0]); // Reset a "Sin terminación"
    }
  }, [formData.sustrato]);


  const getFinalVal = (val, customVal) => {
    if (val && (val.startsWith("Otr") || val.startsWith("Perso"))) return customVal || "A definir";
    return val;
  };

  const sVal = formData.sustrato.toLowerCase();
  const isPaper = sVal.includes("papel") || sVal.includes("ilustracion") || sVal.includes("vegetal") || sVal.includes("bond") || sVal.includes("satinado");
  const isLona = sVal.includes("lona") || sVal.includes("canvas") || sVal.includes("tela");
  const isVinilo = sVal.includes("vinilo");
  const isRigido = sVal.includes("pvc") || sVal.includes("forex");
  
  // Filtrar sustratos según el producto
  const allowedSustratos = PRODUCT_RULES[formData.product] 
    ? [...PRODUCT_RULES[formData.product], "Otro (especificar)"] 
    : SUSTRATOS;

  const filteredSustratos = SUSTRATOS.filter(s => allowedSustratos.includes(s));

  // Filtrar terminaciones según el sustrato
  const filteredTerminaciones = TERMINACIONES.filter(t => {
    const val = t.toLowerCase();
    if (val === "otro (especificar)" || val === "sin terminación") return true;
    
    if (isLona) {
      return /ojetillo|refuerzo|bolsillo/i.test(val);
    }
    if (isPaper) {
      if (/ojetillo|refuerzo|bolsillo/i.test(val)) return false;
      return true;
    }
    if (isVinilo || isRigido) {
      return /troquelado|laminado soft touch/i.test(val);
    }
    return true;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalProduct = getFinalVal(formData.product, formData.productCustom);
    const finalCantidad = getFinalVal(formData.cantidad, formData.cantidadCustom);
    const finalSustrato = getFinalVal(formData.sustrato, formData.sustratoCustom);
    const finalFormato = getFinalVal(formData.formato, formData.formatoCustom);
    const finalTerminacion = getFinalVal(formData.terminacion, formData.terminacionCustom);

    const gramajeInfo = isPaper ? ` (${formData.gramaje})` : "";

    const lines = [
      `📋 *Presupuesto a medida — Ecográfica*`,
      ``,
      `👤 *Datos de contacto:*`,
      `Nombre: ${formData.name}`,
      formData.phone ? `WhatsApp: ${formData.phone}` : null,
      formData.email ? `Email: ${formData.email}` : null,
      ``,
      `🖨️ *Detalles del pedido:*`,
      `Producto: ${finalProduct}`,
      `Cantidad: ${finalCantidad}`,
      `Sustrato / Material: ${finalSustrato}${gramajeInfo}`,
      `Formato: ${finalFormato}`,
      `Terminación: ${finalTerminacion}`,
      `Urgencia: ${formData.urgencia}`,
      `Archivo: ${formData.tipoArchivo}`,
      formData.message ? `\n📝 Descripción adicional:\n${formData.message}` : null,
    ].filter(Boolean).join("\n");

    window.open(`https://wa.me/541121918502?text=${encodeURIComponent(lines)}`, "_blank");
    setSubmitted(true);
  };


  return (
    <div className="pt-32 pb-20 bg-[#FCFBF8] min-h-screen">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <p className="text-[#39a935] text-xs font-semibold tracking-widest uppercase mb-4">Presupuesto personalizado</p>
          <h1 className="text-4xl md:text-5xl font-sans font-bold text-[#18181B] mb-4">Presupuestá tu pedido</h1>
          <p className="text-[#6B6B6B] text-base max-w-lg mx-auto">
            Completá el formulario y te cotizamos al instante por WhatsApp. Cuanto más detalle des, más precisa será la cotización.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-12 rounded-3xl border border-black/5 shadow-xl text-center max-w-lg mx-auto"
            >
              <div className="w-20 h-20 bg-[#39a935] text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-[#39a935]/20">
                <CheckCircle size={40} />
              </div>
              <h2 className="text-3xl font-sans font-bold text-[#18181B] mb-4">¡Solicitud enviada!</h2>
              <p className="text-[#6B6B6B] mb-8 leading-relaxed">
                Te abrimos WhatsApp con todos los detalles del pedido. Si tenés archivos de diseño, podés enviárnoslos ahí.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="bg-[#39a935] text-white px-8 py-3.5 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
              >
                Solicitar otro presupuesto
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Datos de contacto */}
              <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
                <h2 className="font-bold text-[#18181B] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 bg-black/10 text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">1</div>
                  Tus datos de contacto
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-xs font-semibold text-[#18181B] mb-1.5 uppercase tracking-wider">Nombre *</label>
                    <input type="text" required placeholder="Tu nombre completo"
                      className="w-full px-4 py-3 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] transition-all text-sm"
                      value={formData.name} onChange={e => set("name")(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B] mb-1.5 uppercase tracking-wider">WhatsApp *</label>
                    <input type="tel" required placeholder="11 1234-5678"
                      className="w-full px-4 py-3 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] transition-all text-sm"
                      value={formData.phone} onChange={e => set("phone")(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#18181B] mb-1.5 uppercase tracking-wider">Email <span className="text-[#6B6B6B] font-normal normal-case text-xs">(Opcional)</span></label>
                    <input type="email" placeholder="tu@email.com"
                      className="w-full px-4 py-3 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] transition-all text-sm"
                      value={formData.email} onChange={e => set("email")(e.target.value)} />
                  </div>
                </div>
              </div>

              {/* Detalles del pedido */}
              <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
                <h2 className="font-bold text-[#18181B] mb-6 flex items-center gap-3">
                  <div className="w-8 h-8 bg-black/10 text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">2</div>
                  Detalles del pedido
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <SelectWithCustom label="¿Qué producto necesitás?" value={formData.product} customValue={formData.productCustom} onChange={set("product")} onChangeCustom={set("productCustom")} options={PRODUCTOS} customPlaceholder="Especificar nombre del producto..." />
                  </div>
                  <SelectWithCustom label="Cantidad estimada" value={formData.cantidad} customValue={formData.cantidadCustom} onChange={set("cantidad")} onChangeCustom={set("cantidadCustom")} options={CANTIDADES} customPlaceholder="Ej: 300, 1500, etc." />
                  <SelectWithCustom label="Urgencia" value={formData.urgencia} onChange={set("urgencia")} options={URGENCIAS} />
                  <SelectWithCustom label="Sustrato / Material" value={formData.sustrato} customValue={formData.sustratoCustom} onChange={set("sustrato")} onChangeCustom={set("sustratoCustom")} options={filteredSustratos} customPlaceholder="Especificar el material..." />
                  
                  <AnimatePresence>
                    {isPaper && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <SelectWithCustom 
                          label="Gramaje del papel" 
                          value={formData.gramaje} 
                          onChange={set("gramaje")} 
                          options={GRAMAJES_PAPEL} 
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <SelectWithCustom label="Formato" value={formData.formato} customValue={formData.formatoCustom} onChange={set("formato")} onChangeCustom={set("formatoCustom")} options={FORMATOS} customPlaceholder="Especificar tamaño (ej: 50x70cm)..." />
                  <SelectWithCustom label="Terminación" value={formData.terminacion} customValue={formData.terminacionCustom} onChange={set("terminacion")} onChangeCustom={set("terminacionCustom")} options={filteredTerminaciones} customPlaceholder="Especificar terminaciones, cortes o extras..." />
                  
                  <div className="md:col-span-2">
                    <SelectWithCustom label="Estado del archivo de diseño" value={formData.tipoArchivo} onChange={set("tipoArchivo")} options={TIPOS_ARCHIVO} />
                  </div>

                </div>
              </div>

              {/* Descripción libre */}
              <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
                <h2 className="font-bold text-[#18181B] mb-4 flex items-center gap-3">
                  <div className="w-8 h-8 bg-black/10 text-[#18181B] rounded-full flex items-center justify-center text-sm font-bold">3</div>
                  Descripción adicional <span className="text-[#6B6B6B] font-normal text-sm">(Opcional)</span>
                </h2>
                <textarea
                  rows="4"
                  placeholder="Añadí comentarios adicionales, links a archivos de Drive o lo que consideres importante para cotizar tu pedido o terminar de explicar las variables que seleccionaste en 'Otro'."
                  className="w-full px-5 py-4 bg-[#FCFBF8] rounded-xl border border-black/8 outline-none focus:border-[#39a935] transition-all text-sm resize-none"
                  value={formData.message}
                  onChange={e => set("message")(e.target.value)}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full bg-[#39a935] text-white py-4 rounded-full text-base font-semibold hover:opacity-80 transition-opacity flex items-center justify-center gap-2"
              >
                Enviar y cotizar por WhatsApp <Send size={18} />
              </button>
              <p className="text-center text-xs text-[#6B6B6B]">Te respondemos en menos de 2 horas en horario comercial.</p>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
