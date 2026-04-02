# 🖨️ Ecográfica — Sistema de Gestión Integral para Imprenta

> **Mini ERP + E-commerce + Automatización** para [Ecográfica](http://www.ecografica.com.ar), una imprenta digital ubicada en Av. Carlos Calvo 1192, Buenos Aires.

---

## 📋 Índice

- [Visión del Proyecto](#-visión-del-proyecto)
- [Problema Actual](#-problema-actual)
- [Arquitectura del Sistema](#-arquitectura-del-sistema)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Base de Datos](#-base-de-datos)
- [Stack Tecnológico](#-stack-tecnológico)
- [Flujo de Pedidos](#-flujo-de-pedidos)
- [Integraciones](#-integraciones)
- [Roadmap de Implementación](#-roadmap-de-implementación)
- [Contexto del Negocio](#-contexto-del-negocio)
- [Sitios de Referencia](#-sitios-de-referencia)

---

## 🎯 Visión del Proyecto

Transformar el negocio de una **imprenta artesanal con procesos manuales** a un **negocio organizado con sistema centralizado**.

### Objetivos principales:

1. **Automatizar tareas administrativas** mediante un sistema de gestión integral
2. **Automatizar la atención al cliente** por WhatsApp mediante agente conversacional
3. **Unificar todos los canales** (web, WhatsApp, mail, mostrador) en un solo sistema
4. **Generar métricas en tiempo real** para tomar decisiones basadas en datos

### La fórmula del negocio:

```
Más optimización de procesos
  → Mejor atención al cliente
    → Más volumen de clientes
      → Más ventas
```

---

## 🔴 Problema Actual

### Situación "as-is" (cómo funciona hoy)

```
Cliente escribe por WhatsApp
        ↓
Empleado responde manualmente
        ↓
Empleado carga pedido en sistema interno (/caja)
        ↓
Se define precio "a ojo" o manualmente
        ↓
Se produce
        ↓
Se avisa al cliente por WhatsApp (manual)
        ↓
Se cobra
```

### Dolores principales:

| Problema | Impacto |
|----------|---------|
| **Pasaje de turnos** | No se sabe qué se hizo en un turno y qué quedó pendiente |
| **Sistema /caja engorroso** | Existe pero no se usa porque es difícil de operar |
| **Precios manuales** | El campo "precio total" es editable, no se calcula automáticamente |
| **Sin integración web ↔ sistema** | Los pedidos web y WhatsApp son mundos separados |
| **Comunicación reactiva** | El operario responde consultas + opera máquinas (demasiada carga) |
| **Sin métricas** | No hay visibilidad del flujo de dinero ni desempeño |
| **Planillas de Excel ignoradas** | Existen pero nadie las completa |
| **Inventario intuitivo** | "Pedimos 10, gastamos 7, pedimos 10 más" |
| **Precios desincronizados** | La web dice una cosa, WhatsApp otra, la factura otra |

### Sistema existente (`ecografica.com/caja`):

Ya existe un sistema parcialmente implementado con módulos de:
- ✅ Caja (movimientos, cobros, gastos)
- ✅ Pedidos (campos de trabajo de imprenta)
- ✅ Clientes (tabla básica)
- ✅ Proveedores
- ✅ Calendario
- ✅ Personal
- ✅ Stock (básico)
- ✅ Estadísticas (básicas)
- ❌ Integración con WhatsApp
- ❌ Integración con la web
- ❌ Cálculo automático de precios
- ❌ Métricas avanzadas

---

## 🏗️ Arquitectura del Sistema

### Diagrama general

```
┌─────────────────────────────────────────────────────────────┐
│                     CANALES DE ENTRADA                       │
│                                                              │
│   🌐 Web (E-commerce)    📱 WhatsApp    ✉️ Mail    🏪 Mostrador │
└──────────┬───────────────────┬──────────┬──────────┬─────────┘
           │                   │          │          │
           └───────────┬───────┴──────────┴──────────┘
                       ▼
         ┌──────────────────────────┐
         │   BASE DE DATOS CENTRAL  │
         │      (PostgreSQL /       │
         │       Airtable)          │
         └────────────┬─────────────┘
                      │
        ┌─────────────┼─────────────────┐
        ▼             ▼                 ▼
  ┌──────────┐  ┌──────────┐    ┌──────────────┐
  │ SISTEMA  │  │ AGENTE   │    │  DASHBOARD   │
  │ INTERNO  │  │ WHATSAPP │    │  MÉTRICAS    │
  │ (Panel)  │  │ (IA)     │    │              │
  └──────────┘  └──────────┘    └──────────────┘
        │             │
        ▼             ▼
  ┌──────────┐  ┌──────────────────┐
  │PRODUCCIÓN│  │  NOTIFICACIONES  │
  │          │  │  AUTOMÁTICAS     │
  └──────────┘  └──────────────────┘
```

### Flujo "to-be" (objetivo)

```
Cliente (cualquier canal)
        ↓
Se genera orden de pedido AUTOMÁTICA
        ↓
Se guarda en sistema central
        ↓
Cliente recibe confirmación + nro de pedido
        ↓
Se actualiza estado del pedido
        ↓
Cliente recibe notificación automática
        ↓
Se registra pago y métricas
```

---

## 📦 Módulos del Sistema

### 1. 🛒 E-Commerce (Web)

Replicar y mejorar el e-commerce actual de [ecografica.com.ar](http://www.ecografica.com.ar) (WordPress + WooCommerce + Elementor).

**Categorías de productos:**
- Gráfica Digital (tarjetas, folletos, stickers)
- Publicidad (banners, portabanners, back de prensa)
- Equipos e Insumos (para impresoras y PC)
- Máquinas

**Funcionalidades clave:**
- Productos con **variantes configurables** (tamaño, material, cantidad, terminación)
- **Precio calculado automáticamente** según configuración
- Subida de archivos de impresión (PDF, AI, PSD, PNG)
- Carrito y checkout con compra directa (sin fricción)
- Integración con MercadoPago, transferencia, efectivo
- SEO optimizado para Google (que el cliente busque → entre → compre)

**Requisito del cliente:**
> "Que busque en Google, entre a la web, vea el precio, elija la variante y compre directo."

**Diseño:**
- Tema oscuro
- Estática (sin carrusel)
- Interactiva
- Estética profesional premium

### 2. 📋 Sistema de Pedidos (Prioridad máxima)

**Campos del pedido:**
- Número de orden (generado automáticamente, ej: `PED-2026-00124`)
- Cliente (vinculado al CRM)
- Descripción del trabajo
- Sustrato (dependiente del tipo de trabajo)
- Gramaje
- Formato (dependiente del trabajo)
- Terminación (dependiente del trabajo y sustrato)
- Tipo de impresión
- Faz (simple / doble)
- Cantidad
- Precio total (calculado automáticamente)
- Fecha de pedido
- Fecha de entrega

**Estados del pedido:**

```
Pedido recibido → En revisión → En producción → Listo → Enviado → Entregado
                                                                ↘ Cancelado
```

Cada cambio de estado dispara una notificación automática al cliente.

**Reglas inteligentes de formulario:**
- Desplegables dinámicos: el sustrato y formato dependen del tipo de trabajo
- Si es un banner → no puede aparecer "papel obra" como sustrato
- Terminación depende del trabajo y del sustrato
- Botón "+" para añadir cliente nuevo rápido
- Los datos no se borran al modificar el formulario

### 3. 👥 CRM (Gestión de Clientes)

| Campo | Descripción |
|-------|-------------|
| ID | Identificador único |
| Nombre | Nombre completo o empresa |
| Teléfono | Para WhatsApp |
| Email | Para comunicaciones por mail |
| Empresa | Razón social |
| Historial de compras | Pedidos anteriores vinculados |
| Notas | Observaciones del equipo |
| Fecha de alta | Registro automático |

**Funciones del CRM:**
- Segmentación de clientes
- Historial completo de interacciones
- Seguimiento post-venta
- Identificar clientes frecuentes vs nuevos

### 4. 💬 Automatización WhatsApp

> La mayoría de los pedidos entran por WhatsApp.

**Agente conversacional (ChatGPT / IA) conectado a WhatsApp Business:**
- Conectado a la base de datos en tiempo real
- Informar precios
- Hacer ofertas y up-selling
- Informar estado del pedido
- Seguimiento (tanto si pidió como si no)
- Enviar link de pago
- Automatizar respuestas frecuentes

**Mensajes automáticos:**

```
🔔 "Hola! Recibimos tu pedido #1452. Estado actual: En preparación. 
    Te avisamos cuando salga el envío."

🔔 "Tu pedido #1452 ya está listo para retirar."

🔔 "Tu pedido #1452 fue enviado. Muchas gracias!"
```

**Estrategias de venta integradas:**
- **Up-selling**: Si pide tarjetas en papel común → ofrecer mejor gramaje o laminado
- **Venta por volumen**: Descuentos por mayor cantidad
- **Servicios complementarios**: Si imprime catálogo → ofrecer diseño o encuadernado

### 5. ✉️ Automatización de Mail

- Órdenes por mail conectadas a la base de datos
- Mensajes automáticos por mail (confirmación, estados, seguimiento)
- Integración con el mismo sistema central

### 6. 💰 Lista de Precios Dinámica

**La complejidad de los precios de una imprenta:**

El precio depende de múltiples variables simultáneas:
- Tipo de producto
- Tamaño / formato
- Material / sustrato
- Gramaje
- Cantidad
- Tinta / color
- Máquina
- Terminación (laminado, corte, troquelado)
- Urgencia
- Desperdicio de material

**Requisitos:**
- Una sola base de precios que alimente web, WhatsApp, presupuestos
- Modificación masiva de precios
- **Ajuste automático según valor del dólar**
- Filtros y segmentación por tipo de producto
- Asociación de pesos, gramajes y terminaciones al producto
- Listado completo de productos con todas sus variantes

> Ya existe una planilla interactiva parcial. Falta conectarla con la web y completar la base de datos.

### 7. 💵 Gestión de Caja / Flujo de Dinero

**Tipos de movimientos:**
- Pedido
- Cobro OP (orden de pedido)
- Gasto
- Pago OP
- Pendiente

**Métodos de pago:**
- Efectivo
- Transferencia
- MercadoPago
- Tarjetas

**Control de:**
- Ingresos vs egresos
- Ganancias reales
- Recordatorios automáticos de gastos del negocio (impuestos, etc.)

### 8. 📊 Dashboard de Métricas

**Ventas:**
- Pedidos por día / mes
- Ticket promedio
- Productos más / menos vendidos

**Clientes:**
- Clientes frecuentes vs nuevos
- Canal que más vende (web, WhatsApp, mostrador)

**Operación:**
- Tiempos de entrega
- Cuellos de botella
- Desempeño por turno

**Financiero:**
- Flujo de dinero (ingresos / egresos)
- Rentabilidad por producto
- Costos operativos

### 9. 📦 Inventario (futuro)

- Control de stock de insumos (papel, tinta, vinilo, laminado)
- Alertas de stock bajo
- Historial de consumo
- No es la prioridad inmediata pero es necesario a mediano plazo

### 10. 🏪 Panel Interno (Mostrador)

- Interfaz simple para registrar pedidos presenciales
- Cálculo automático de precios
- Información de tiempos de entrega
- Visibilidad del estado de todos los pedidos (pasaje de turno)
- Máximo 3 clicks para cargar un pedido

### 11. ⚙️ Estandarización de Procesos

**Objetivo:** que no importa quién atienda, el resultado sea igual.

- **Precios uniformes**: el sistema calcula, no el empleado
- **Estados claros**: todos ven lo mismo, nadie pregunta "¿en qué quedó esto?"
- **Mensajes estandarizados**: comunicación clara y completa al cliente
- **Procesos documentados**: cada paso tiene un procedimiento

### 12. 🔧 Automatizaciones Complementarias

- Recordatorios automáticos de gastos (impuestos, servicios)
- Si se rompe una máquina → mensaje automático al técnico
- Informes periódicos por mail/WhatsApp al dueño
- Combos de productos sugeridos

---

## 🗄️ Base de Datos

### Modelo de datos (5 entidades principales)

```
CLIENTES
   │
   │ 1:N
   ▼
PEDIDOS ────── 1:N ────── PAGOS
   │
   │ 1:N
   ▼
ITEMS_PEDIDO
   │
   │ N:1
   ▼
PRODUCTOS
```

### Tablas principales

#### `clientes`
```sql
id              SERIAL PRIMARY KEY
nombre          VARCHAR(255)
email           VARCHAR(255)
telefono        VARCHAR(50)
empresa         VARCHAR(255)
notas           TEXT
fecha_registro  TIMESTAMP DEFAULT NOW()
```

#### `pedidos`
```sql
id              SERIAL PRIMARY KEY
numero_orden    VARCHAR(20) UNIQUE  -- PED-2026-00124
cliente_id      FK → clientes
estado          ENUM ('recibido','en_revision','en_produccion','listo','enviado','entregado','cancelado')
precio_total    DECIMAL(12,2)
fecha_pedido    TIMESTAMP DEFAULT NOW()
fecha_entrega   DATE
canal_origen    ENUM ('web','whatsapp','mail','mostrador')
metodo_pago     ENUM ('efectivo','transferencia','mercadopago','tarjeta')
notas           TEXT
```

#### `items_pedido` (detalles del trabajo)
```sql
id              SERIAL PRIMARY KEY
pedido_id       FK → pedidos
producto_id     FK → productos
sustrato        VARCHAR(100)
gramaje         VARCHAR(50)
formato         VARCHAR(100)
terminacion     VARCHAR(100)
tipo_impresion  VARCHAR(100)
faz             ENUM ('simple','doble')
cantidad        INTEGER
precio_unitario DECIMAL(12,2)
precio_subtotal DECIMAL(12,2)
archivo_url     VARCHAR(500)
```

#### `productos`
```sql
id              SERIAL PRIMARY KEY
nombre          VARCHAR(255)
categoria       VARCHAR(100)  -- grafica_digital, publicidad, insumos, maquinas
descripcion     TEXT
precio_base     DECIMAL(12,2)
imagen_url      VARCHAR(500)
activo          BOOLEAN DEFAULT TRUE
```

#### `pagos`
```sql
id              SERIAL PRIMARY KEY
pedido_id       FK → pedidos
monto           DECIMAL(12,2)
metodo          ENUM ('efectivo','transferencia','mercadopago','tarjeta')
fecha           TIMESTAMP DEFAULT NOW()
estado          ENUM ('pendiente','confirmado')
```

### Opción de base de datos recomendada

**Airtable** (para arranque rápido):
- Visual, tipo Excel con esteroides
- Interfaz de formulario para operarios (sin tocar la base maestra)
- API excelente para conectar con WhatsApp y mail
- Escalable de 5M a 50M sin cambiar arquitectura

**Alternativas:**
- Supabase (PostgreSQL, más técnico pero más potente)
- Baserow (open source)

---

## 🛠️ Stack Tecnológico

### Opción principal (desarrollo propio)

| Componente | Tecnología |
|------------|------------|
| **Frontend (Web)** | Next.js / React |
| **Backend / API** | Node.js |
| **Base de datos** | PostgreSQL (Supabase) |
| **Archivos** | Supabase Storage / S3 |
| **Pagos** | MercadoPago |
| **WhatsApp** | WhatsApp Cloud API / Twilio / WATI |
| **Mail** | SendGrid / Resend |
| **Automatizaciones** | Make (Integromat) / Zapier / n8n |
| **IA (Agente)** | OpenAI API (ChatGPT) |
| **Hosting** | Vercel |

### Sitio web actual

| Componente | Tecnología |
|------------|------------|
| CMS | WordPress |
| E-commerce | WooCommerce |
| Constructor visual | Elementor |
| Hosting | No determinado |

---

## 🔄 Flujo de Pedidos

### Por Web (E-commerce)

```
Cliente busca en Google
        ↓
Entra a página de producto
        ↓
Configura opciones (tamaño, material, cantidad)
        ↓
Ve precio calculado automáticamente
        ↓
Sube archivo de impresión
        ↓
Agrega al carrito → Checkout
        ↓
Paga (MercadoPago / transferencia)
        ↓
Se crea pedido en base de datos
        ↓
Recibe confirmación por WhatsApp + mail
        ↓
Producción recibe el trabajo
        ↓
Se actualiza estado → cliente notificado
```

### Por WhatsApp

```
Cliente escribe por WhatsApp
        ↓
Agente IA responde (precios, opciones, ofertas)
        ↓
Cliente confirma pedido
        ↓
Agente genera orden automática
        ↓
Se envía link de pago
        ↓
Se confirma pago
        ↓
Producción recibe el trabajo
        ↓
Se actualiza estado → cliente notificado
```

### Por Mostrador

```
Cliente llega al local
        ↓
Empleado usa interfaz del sistema
        ↓
Carga pedido (máx 3 clicks)
        ↓
Sistema calcula precio
        ↓
Cliente paga
        ↓
Producción recibe el trabajo
```

### Procesamiento interno (operarios)

```
Operario abre panel interno
        ↓
Ve cola de trabajos priorizada
        ↓
Toma un trabajo → estado "en producción"
        ↓
Completa → estado "listo"
        ↓
Cliente recibe notificación automática
        ↓
Siguiente turno ve exactamente qué quedó pendiente
```

---

## 🔌 Integraciones

### WhatsApp Business API
- **Función**: Agente conversacional + notificaciones automáticas
- **Conexión**: API → Base de datos (tiempo real)
- **Flujo**: cambio de estado en DB → trigger → mensaje WhatsApp

### MercadoPago
- **Función**: Procesamiento de pagos online
- **Conexión**: API → Checkout → Confirmación automática

### Mail (Gmail / SendGrid)
- **Función**: Confirmaciones, estados, marketing
- **Conexión**: Triggers automáticos por cambio de estado

### Web ↔ Sistema
- **Función**: Sincronización de pedidos y precios
- **Conexión**: API REST bidireccional

### Dólar (cotización)
- **Función**: Actualización automática de precios
- **Conexión**: API de cotización → recalculo de lista de precios

---

## 🗺️ Roadmap de Implementación

### Fase 1 — Sistema de Pedidos (MVP) ⚡
> Prioridad inmediata

- [ ] Base de datos central (clientes, pedidos, productos)
- [ ] Panel interno para cargar pedidos rápido
- [ ] Generación automática de número de orden
- [ ] Estados del pedido con visibilidad entre turnos
- [ ] Formulario inteligente con desplegables dinámicos

### Fase 2 — Automatización con Clientes
> Reducir el trabajo manual de comunicación

- [ ] Notificaciones automáticas por WhatsApp (cambios de estado)
- [ ] Notificaciones automáticas por mail
- [ ] Confirmación de pedido con número de orden

### Fase 3 — E-Commerce Mejorado
> Replicar y mejorar la tienda web

- [ ] Nuevo e-commerce con diseño premium (tema oscuro, no carrusel)
- [ ] Productos configurables (variantes dinámicas)
- [ ] Subida de archivos de impresión
- [ ] Checkout integrado con MercadoPago
- [ ] Sincronización web ↔ sistema de pedidos

### Fase 4 — Precios Dinámicos
> Una sola fuente de verdad para precios

- [ ] Motor de cálculo de precios (sustrato + gramaje + formato + cantidad)
- [ ] Ajuste automático por dólar
- [ ] Sincronización de precios en web, WhatsApp y sistema interno

### Fase 5 — CRM y Agente IA
> Atención al cliente inteligente

- [ ] CRM completo con historial
- [ ] Agente conversacional WhatsApp (IA)
- [ ] Estrategias de up-selling y venta por volumen
- [ ] Seguimiento post-venta automatizado

### Fase 6 — Métricas y Reportes
> Decisiones basadas en datos

- [ ] Dashboard de ventas
- [ ] Dashboard financiero (flujo de dinero)
- [ ] Métricas de clientes y productos
- [ ] Reportes automáticos

### Fase 7 — Inventario y Optimización
> Escalar el negocio

- [ ] Control de stock de insumos
- [ ] Recordatorios automáticos de gastos
- [ ] Alertas de mantenimiento de máquinas
- [ ] Optimización de cola de producción

---

## 🏭 Contexto del Negocio

### ¿Cómo funciona una imprenta?

Una gráfica/imprenta **no vende productos estándar, vende trabajos personalizados**. Cada pedido tiene variables únicas (tamaño, material, diseño, terminación).

#### Las 4 áreas del negocio:

| Área | Función |
|------|---------|
| **Ventas** | Toma de pedidos y presupuestos |
| **Diseño (Pre-prensa)** | Preparación de archivos para impresión |
| **Producción** | Impresión + terminaciones |
| **Entrega** | Aviso al cliente + cobro + envío/retiro |

#### Tipos de trabajo:
- Tarjetas personales
- Flyers / folletos
- Stickers / etiquetas
- Banners / lonas
- Back de prensa
- Packaging
- Catálogos
- Carteles

#### Máquinas comunes:
- **Impresión digital**: tarjetas, flyers, volantes
- **Plotter / gran formato**: lonas, vinilos, carteles
- **Serigrafía**: remeras, bolsas

#### Terminaciones:
- Corte
- Laminado (mate / brillo)
- Doblado
- Troquelado
- Encuadernado / abrochado

### Desafíos específicos del rubro:

1. **Presupuestos complejos**: el precio depende de muchas variables simultáneas
2. **Archivos de clientes**: llegan en formatos incorrectos, baja resolución, sin sangrado
3. **Cambios constantes**: el cliente cambia diseño, cantidad o material después de pedir
4. **Cola de producción**: optimizar qué se imprime primero y en qué máquina
5. **Precios volátiles**: dólar, papel, tinta cambian constantemente (especialmente en Argentina)
6. **Adopción del sistema**: el mayor desafío no es técnico, es que el equipo lo use

---

## 🌐 Sitios de Referencia

| Sitio | Descripción | Stack |
|-------|-------------|-------|
| [ecografica.com.ar](http://www.ecografica.com.ar) | Web actual (e-commerce) | WordPress + WooCommerce + Elementor |
| [brandglow-ecografica.lovable.app](https://brandglow-ecografica.lovable.app) | Prototipo landing page | Lovable (React + Supabase) |
| ecografica.com/caja | Sistema de gestión interno actual | Custom (parcialmente funcional) |

### Información de contacto del negocio:
- 📍 Av. Carlos Calvo 1192, Buenos Aires
- 🕐 Lunes a Viernes, 9 a 17 hs
- 📧 ecografica.net@gmail.com
- 📱 11 2191 8502
- 📸 [@ecografica.print](https://www.instagram.com/ecografica.print/)

---

## 🧠 Principios de Diseño del Sistema

1. **Simple primero**: si el sistema es lento o complejo, los empleados vuelven al papel
2. **Modular**: cada módulo funciona independiente pero se conecta al sistema central
3. **3 clicks máximo**: cargar un pedido no puede tomar más de 3 clicks
4. **Una sola fuente de verdad**: precios, pedidos, clientes → una sola base de datos
5. **El sistema no frena el negocio**: debe ser más rápido que el proceso manual
6. **Convivir con lo humano**: el sistema automatiza, pero el operario sigue conversando con clientes

---

## 📊 KPIs Objetivo

| Métrica | Descripción |
|---------|-------------|
| Tiempo de carga de pedido | < 2 minutos |
| Consultas manuales de estado | Reducir 80% |
| Pedidos perdidos | 0 |
| Sincronización de precios | 100% (una sola fuente) |
| Tiempo de respuesta al cliente | < 5 minutos (automatizado) |
| Visibilidad entre turnos | 100% |

---

## 📄 Licencia

Proyecto privado. Todos los derechos reservados.

---

*Desarrollado por [GH Desarrollo](https://ghdesarrollo.com)*
