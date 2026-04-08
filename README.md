# 🖨️ Gráfica Pro — Sistema de Gestión Integral (v2.5)

> **"Transformar una imprenta artesanal con procesos manuales en un negocio organizado, escalable y automatizado."**

Bienvenido al repositorio central de **Ecográfica**. Este sistema (Gráfica Pro v2.5) es el motor que unifica la gestión interna (ERP), la atención al cliente inteligente y la experiencia de e-commerce premium.

---

## 🚀 Avances Recientes (v2.5)

En esta versión se ha completado la **integración financiera total** entre el e-commerce y el sistema de gestión:

1.  **Sincronización de Alta Disponibilidad**: Implementación de un **Auto-Recuperador silente** (Polling de 30s) que garantiza la conciliación de pagos incluso si Mercado Pago falla en enviar notificaciones.
2.  **Trazabilidad Completa (Observability)**: Monitoreo en tiempo real de intentos de compra y telemetría detallada de Webhooks (`raw`, `debug`, `error`) en el Log de Actividades.
3.  **Priorización de Transferencia**: Reestructuración del Checkout para favorecer el pago por CBU (ahorro de comisiones), relegando Mercado Pago a opción secundaria.
4.  **Automatización de Pedidos**: Los pagos aprobados (vía Webhook o Recuperador) crean automáticamente el cliente en el CRM y la OP en el ERP sin intervención manual.
5.  **Correcciones Críticas**: Normalización ISO 8601 de fechas y reparación del renderizado de iconos en el Log de Actividades.

---

## 🏗️ Arquitectura de Canales

El sistema centraliza múltiples entradas en una sola Base de Datos PostgreSQL:

```text
🌐 Web (SPA)  ──┐
📱 WhatsApp IA ──┼───> [ DB v2 CORE ] ───> [ PANEL ERP / CAJA ]
🏪 Mostrador   ──┘           │                │
                             └───────────────> [ PRODUCCIÓN & AVISOS ]
```

---

## 📦 Los 12 Módulos del Sistema (Status Actualizado)

| # | Módulo | Descripción | Estado |
|---|--------|-------------|--------|
| 1 | **🛒 E-Commerce SPA** | Checkout con Mercado Pago y Transferencia Bancaria. | ✅ Operativo |
| 2 | **📋 Sistema de Pedidos** | Generación de OPs automáticas desde Webhooks. | ✅ Operativo |
| 3 | **👥 CRM / Clientes** | Registro automático de clientes desde ventas web. | ✅ Operativo |
| 4 | **💬 WhatsApp** | Botón de consulta y envío de comprobantes. | ✅ Operativo |
| 5 | **💰 Precios Dinámicos** | Sincronización Real-Time con Dolar Blue. | ✅ Operativo |
| 6 | **💵 Gestión de Caja** | Control de ingresos **Netos** vs Brutos. | ✅ Operativo |
| 7 | **📊 Dashboards** | Métricas de ventas y comisiones agregadas. | ✅ Operativo |
| 8 | **📦 Inventario** | Alertas de stock bajo de sustratos e insumos. | ⚠️ Básico |
| 9 | **🏪 Panel de Mostrador** | Carga rápida de pedidos presenciales. | ✅ Operativo |
| 10| **⚙️ Procesos** | Estandarización de materiales y terminaciones. | ✅ Implementado |
| 11| **✉️ Automatización** | Recuperación silente cada 30s y gatillo en nuevas órdenes. | ✅ Implementado |
| 12| **🔧 Avisos de Gastos** | Recordatorios de vencimientos externos. | ⚠️ Básico |

---

## 💳 Integración de Pagos & Finanzas

### Mercado Pago (Alta Disponibilidad)
- **Webhooks + Auto-Recovery**: El sistema no depende solo de que MP avise. Un proceso en segundo plano (Poller de 30s) busca órdenes impagas y las concilia automáticamente.
- **Gatillos de Sincronización**: Al crear una orden nueva, el sistema dispara una limpieza instantánea de órdenes previas "atascadas".
- **Cálculo de Neto**: Se registra el `monto_bruto` y la `comision_mp` por separado. El dashboard muestra: `Monto - Comisiones = Neto`.
- **Manual Override**: El endpoint `/api/admin/recover_mp` permite forzar una recuperación masiva instantánea ante cualquier duda administrativa.

### Transferencia Bancaria (Prioridad #1)
- Opción privilegiada en el checkout para fomentar el ahorro en comisiones de pasarela.
- Se crea una OP en estado **"Presupuestado"** automáticamente para control administrativo.
- El cliente recibe los datos de CBU/Alias al finalizar y el link de WhatsApp para el comprobante.

---

## 💰 Modelo de Precios USD-Based

El catálogo se gestiona en **USD** para proteger la rentabilidad contra la inflación.
`ARS = (Precio_USD × Cotización_Blue) × (1 + %_Margen)`

- **Sincronización**: Consulta automática a `dolarapi.com`.
- **Redondeo**: A la decena más cercana para un look profesional.

---

## 🧠 Lógica Inteligente de Formularios (Error-Proof)

Para asegurar la integridad de las órdenes de producción y evitar el ingreso de datos "basura" (ej. *Lona Front de 90g con Encuadernado Espiral*), se ha implementado un filtro inteligente bidireccional tanto en el e-Commerce (formulario web) como en el ERP interno (carga manual):

1. **Formatos Unificados**: Los cortes (`A3, A4, 9x5cm, etc.`) están espejados entre las consultas al público y la base de producción.
2. **Gramaje Dinámico**: El campo de gramaje (`90g, 300g, etc.`) sólo es visible y requerido si el usuario/operador selecciona como sustrato la familia de Papeles (`Papel, Vegetal, Bond, Satinado`).
3. **Filtro de Terminaciones de Industria**:
   - **Lonas (`Lona, Canvas, Tela`)**: Excluye acabados de papel. Filtra estrictamente a los estándares de gigantografía: `Con ojetillos`, `Refuerzo perimetral`, `Bolsillo`, o `Sin terminación`.
   - **Papeles**: Excluye ojetillos y dobleces de lona. Permite: `Plastificado`, `Barniz UV`, `Troquelado`, `Encuadernado`, `Plegado`.
   - **Vinilos & Rígidos (`PVC, Forex, Vinilo`)**: Limita a `Troquelado` (corte contorno / router) y `Laminado soft touch`.
4. **Relación Producto → Sustrato**: Se ha implementado un mapeo técnico que restringe los materiales según el producto (ej. si se elige "Tarjetas", se desactivan las lonas; si se elige "Cartel", se habilitan materiales rígidos). Esto incluye una **auto-corrección activa** que resetea el material si el usuario cambia el producto por uno incompatible.

---

## 🗄️ Esquema de Base de Datos (v2.5)

- **`ordenes_web`**: Registro de intenciones de compra (MP o Transferencia).
- **`movimientos`**: Incluye columna `comision_mp` para trazabilidad contable.
- **`ops`**: Vinculadas a pedidos web mediante `external_reference`.
- **`configuracion`**: Ahora editable desde el panel de opciones.

---

## 🛠️ Stack Tecnológico

- **Frontend**: Vite + React 18 + Framer Motion (Aesthetic Premium).
- **Backend**: Node.js + Express (API REST).
- **Base de Datos**: PostgreSQL (Render).
- **Integraciones**: Mercado Pago API v2.

---

## 🚀 Despliegue & Configuración

### Variables de Entorno Críticas (Render)
Para el correcto funcionamiento del sistema, configurar:
- `MP_ACCESS_TOKEN`: Token de producción de Mercado Pago.
- `APP_BASE_URL`: URL base (ej: `https://ecografica.onrender.com`).
- `BANK_NAME`, `BANK_HOLDER`, `BANK_CBU`, `BANK_ALIAS`: Datos para transferencias.

### Pasos de Instalación:
1. `npm install`
2. `npm run build` (genera la carpeta `dist` que sirve el backend)
3. `node server.js`

---

---

*Desarrollado por **Gabriel Gonzalez** para Ecográfica — 2026*
