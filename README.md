# 🖨️ Ecográfica — Gráfica Pro (v2)

> **Mini ERP + E-commerce + Sincronización de Precios Real-Time** para [Ecográfica](http://www.ecografica.com.ar). Un sistema integral que unifica la gestión de imprenta con una experiencia de usuario premium tipo SPA.

---

## 🚀 Transformación v2 (Abril 2026)

El proyecto ha evolucionado de un prototipo estático a un sistema robusto con backend centralizado y base de datos relacional.

### 💎 Características Principales:
1.  **Esquema de Base de Datos v2**: Catálogo optimizado con 5 tablas core (`categorias_producto`, `productos`, `configuracion`, `clientes`, `ordenes_pedido`).
2.  **Precios Dinámicos en USD**: Los productos se gestionan en **Dólares (USD)** para proteger la rentabilidad contra la inflación.
3.  **Dólar Blue en Tiempo Real**: Sincronización automática con `dolarapi.com` cada vez que el servidor arranca.
4.  **Fórmula de Éxito**: Los precios públicos en ARS se calculan al vuelo:
    `Precio ARS = (Precio USD × Dólar Blue) × (1 + % Margen)`
5.  **Redondeo Inteligente**: Los precios finales se redondean automáticamente a la decena más cercana (ej: $1564 -> $1560) para una estética profesional.
6.  **Panel de Control (ERP)**: Gestión completa de caja (ingresos/egresos), personal, stock, y órdenes de producción en `/caja`.

---

## 🏗️ Arquitectura Técnica

-   **Frontend**: React 18 + Vite (SPA)
-   **Backend**: Node.js + Express
-   **Base de Datos**: PostgreSQL
-   **Sincronización**: DolarAPI.com (Blue Venta)
-   **Hosting**: Render (Web Service + Managed PostgreSQL)

---

## 🗄️ Estructura del Proyecto

```text
/dist             # Assets compilados del frontend
/scripts          # Herramientas de migración y seeding
  - migrate_v2.js # Extrae datos del Excel y los convierte a USD v2
/legacy           # Documentación original y backups del sistema
server.js         # Servidor central (API + ERP + DB)
seed_v2.json      # Semilla inicial para poblar la DB v2
render.yaml       # Configuración Infrastructure-as-Code para Render
```

---

## 📋 Gestión del Catálogo

### Cómo actualizar precios:
1.  **Dólar**: El sistema se sincroniza automáticamente. Para forzar una actualización manual, accede a `/api/sync_dolar`.
2.  **Margen de Ganancia**: Se puede ajustar directamente en la tabla `configuracion` de la base de datos (por defecto: 15%).
3.  **Productos**: Los productos se cargan inicialmente desde `catalogo ecografica.xlsx` (Hoja: *Catálogo Completo*). Para re-sembrar la base de datos desde el archivo de semillas, usa el endpoint `/api/seed`.

---

## 🛠️ Desarrollo Local

1.  **Dependencias**: `npm install`
2.  **Base de Datos**: Requiere PostgreSQL corriendo con una DB llamada `grafica_pro`.
3.  **Variables de Entorno**: Configurar `DATABASE_URL` y `SESSION_SECRET` si es necesario.
4.  **Ejecución**: `npm start` (Corre la API en el puerto 3001).
5.  **Frontend**: `npm run dev` (Vite en el 5173 para desarrollo).

---

## ☁️ Despliegue en Render

El sistema está configurado mediante `render.yaml` para un despliegue "Zero Config":
1.  Subir cambios a GitHub.
2.  Render detectará el cambio y levantará el **Web Service** y la **Base de Datos PostgreSQL**.
3.  La base de datos se poblará automáticamente en el primer inicio usando `seed_v2.json`.

---

*Desarrollado por GH Desarrollo*
