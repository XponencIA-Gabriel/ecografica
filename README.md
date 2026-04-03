# 🖨️ Gráfica Pro — Sistema de Gestión Integral (v2.5)

> **"Transformar una imprenta artesanal con procesos manuales en un negocio organizado, escalable y automatizado."**

Bienvenido al repositorio central de **Ecográfica**. Este sistema (Gráfica Pro v2.5) es el motor que unifica la gestión interna (ERP), la atención al cliente inteligente y la experiencia de e-commerce premium.

---

## 🚀 Avances Recientes (v2.5)

En esta versión se ha completado la **integración financiera total** entre el e-commerce y el sistema de gestión:

1.  **Trazabilidad de Comisiones**: El sistema ahora calcula y descuenta automáticamente la comisión de Mercado Pago (5.5%) en cada movimiento, permitiendo ver el **Ingreso Neto** real.
2.  **Omnicanalidad de Pagos**: Se implementó "Transferencia Bancaria Directa" con asignación automática de OPs y datos bancarios configurables por entorno.
3.  **Automatización de Pedidos**: Los pagos aprobados en la web crean automáticamente el cliente en el CRM y la Orden de Pedido (OP) en el ERP sin intervención manual.
4.  **Correcciones Críticas (Hotfix)**:
    - **Compatibilidad Webhook MP**: Sincronización robusta que abarca formatos IPN y Webhooks estándar. Se solucionó el crash que dejaba operaciones trabadas.
    - **Parseo de Fechas**: Normalización completa a ISO 8601 en el Log de Actividad ("Invalid Date").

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
| 11| **✉️ Automatización** | Simulación de Webhooks para contingencias. | ✅ Implementado |
| 12| **🔧 Avisos de Gastos** | Recordatorios de vencimientos externos. | ⚠️ Básico |

---

## 💳 Integración de Pagos & Finanzas

### Mercado Pago (Automatizado)
- **Webhooks**: El servidor escucha notificaciones de MP y activa el flujo: `Confirmar Pago → Crear/Buscar Cliente → Generar OP → Registrar Movimiento de Caja`.
- **Cálculo de Neto**: Se registra el `monto_bruto` y la `comision_mp` por separado. El dashboard muestra: `Monto - Comisiones = Neto`.
- **Herramienta de Debug**: `/api/admin/simulate_webhook/:id` permite forzar la aprobación de una orden en caso de fallos en el servicio de notificaciones.

### Transferencia Bancaria (Manual/Directo)
- El cliente recibe los datos de CBU/Alias al finalizar.
- Se crea una OP en estado **"Presupuestado"** automáticamente para control administrativo.
- Datos bancarios protegidos mediante variables de entorno en el servidor.

---

## 💰 Modelo de Precios USD-Based

El catálogo se gestiona en **USD** para proteger la rentabilidad contra la inflación.
`ARS = (Precio_USD × Cotización_Blue) × (1 + %_Margen)`

- **Sincronización**: Consulta automática a `dolarapi.com`.
- **Redondeo**: A la decena más cercana para un look profesional.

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

*Desarrollado para Ecográfica — 2026*
