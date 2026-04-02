# 🖨️ Gráfica Pro — Sistema de Gestión Integral (v2)

> **"Transformar una imprenta artesanal con procesos manuales en un negocio organizado, escalable y automatizado."**

Bienvenido al repositorio central de **Ecográfica**. Este sistema (Gráfica Pro v2) es el motor que unifica la gestión interna (ERP), la atención al cliente inteligente y la experiencia de e-commerce premium.

---

## 🎯 Visión del Proyecto (Legacy Integration)

Nuestra misión es eliminar la fricción operativa mediante la automatización. 

### Objetivos principales:
1.  **Automatizar tareas administrativas**: Unificar pedidos de mostrador, web y WhatsApp en un solo flujo.
2.  **Precios Dinámicos**: Eliminar los precios "a ojo" mediante una base USD sincronizada con el mercado real.
3.  **Comunicación Proactiva**: Notificaciones automáticas de cambio de estado (`Producción → Listo → Entregado`).
4.  **Métricas en Tiempo Real**: Visibilidad total del flujo de caja y desempeño del negocio.

---

## 🏗️ Arquitectura de Canales (v2 Engine)

El sistema centraliza múltiples entradas en una sola Base de Datos PostgreSQL:

```text
🌐 Web (SPA)  ──┐
📱 WhatsApp IA ──┼───> [ DB v2 CORE ] ───> [ PANEL ERP / CAJA ]
🏪 Mostrador   ──┘           │                │
                             └───────────────> [ PRODUCCIÓN & AVISOS ]
```

---

## 📦 Los 12 Módulos del Sistema (Roadmap & Status)

| # | Módulo | Descripción | Estado |
|---|--------|-------------|--------|
| 1 | **🛒 E-Commerce SPA** | Experiencia premium con Brandglow aesthetic. | ✅ Operativo (v2) |
| 2 | **📋 Sistema de Pedidos** | Generación de OPs automáticas y seguimiento. | ✅ Operativo (v2) |
| 3 | **👥 CRM / Clientes** | Historial completo y perfiles de cliente/empresa. | ✅ Operativo (v2) |
| 4 | **💬 WhatsApp Presupuestador** | Botón para pre-armar pedido por WhatsApp desde SPA. | ✅ Operativo |
| 5 | **💰 Precios Dinámicos** | Sincronización Real-Time con Dolar Blue. | ✅ Operativo (v2) |
| 6 | **💵 Gestión de Caja** | Control de ingresos, egresos y cierres de turno. | ✅ Operativo (v2) |
| 7 | **📊 Dashboards** | Métricas de ventas, rentabilidad y tiempos. | 🏗️ En Desarrollo |
| 8 | **📦 Inventario** | Alertas de stock bajo de sustratos e insumos. | ⚠️ Básico |
| 9 | **🏪 Panel de Mostrador** | Carga rápida (<3 clicks) de pedidos presenciales. | ✅ Operativo (v1.5) |
| 10| **⚙️ Procesos** | Estandarización de gramajes, sustratos y terminaciones. | ✅ Implementado |
| 11| **✉️ Automatización Mail** | Envío de comprobantes y notificaciones por correo. | 🏗️ Pendiente |
| 12| **🔧 Avisos de Gastos** | Recordatorios automáticos de vencimientos externos. | ⚠️ Básico |

---

## 💰 Modelo de Precios v2 (USD-Based)

Para proteger la rentabilidad, el catálogo se gestiona en **USD** y se convierte dinámicamente a **ARS**.

### Fórmula Dinámica:
`ARS = (Precio_USD × Cotización_Blue) × (1 + %_Margen)`

- **Sincronización**: El servidor consulta `dolarapi.com` al iniciar y permite actualización manual vía `/api/sync_dolar`.
- **Redondeo Profesional**: Los precios finales se redondean a la decena más cercana (ej: $1564 -> $1560).
- **Consistencia Total**: El mismo precio figura en la Web, el ERP y WhatsApp.

---

## 🗄️ Esquema de Base de Datos (v2)

El sistema migró a un esquema relacional optimizado:
- **`configuracion`**: Dólar Blue actual, Margen de ganancia, Config. global.
- **`categorias_producto`**: Clasificación del catálogo (Gráfica Digital, Cartelería, etc.).
- **`productos`**: Catálogo base con `precio_usd`, `demanda` y `especificaciones`.
- **`clientes`**: CRM extendido con WhatsApp y razón social.
- **`ordenes_pedido`**: Tabla puente para pedidos e-commerce.

---

## 🔄 Flujo de Producción y Estados

Cada pedido en el sistema transiciona por los siguientes estados definidos en el legacy:
1.  **Recibido**: Pedido nuevo sin procesar.
2.  **En Revisión**: Archivos verificados por el diseñador.
3.  **En Producción**: En proceso de impresión/terminación.
4.  **Listo**: Pedido terminado aguardando entrega.
5.  **Entregado / Enviado**: Finalización del ciclo.

---

## 🛠️ Stack Tecnológico

- **Frontend**: Vite + React 18 (Estética premium Light Mode con acentos verdes Ecográfica).
- **Backend**: Node.js + Express (ESM).
- **Base de Datos**: PostgreSQL (Relacional robusto).
- **Pre-procesado**: Scripts en Node.js para limpieza de Excel (`scripts/`).

---

## 🚀 Cómo Empezar (Despliegue)

El proyecto está diseñado para desplegarse en **Render** (Web Service + Managed Postgres) mediante el archivo `render.yaml`. 

### Pasos Iniciales:
1.  **DB Inicial**: El sistema utiliza `seed_v2.json` (extraído del Excel original) para poblar las 5 tablas del catálogo automáticamente si el sistema detecta que está vacío.
2.  **Despliegue Recomendado**: Servidor **VPS dedicado (Ubuntu + Nginx + PM2)**. Existe una guía extendida y automatizada: `vps_deployment_guide.md`
3.  **Ambiente Dev**: Si usas un puerto local o web service como Render, simplemente instala dependencias y corre `npm run dev`.

---

*Desarrollado para Ecográfica*
