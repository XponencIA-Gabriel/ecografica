# 🖨️ Ecográfica — Brandglow E-commerce SPA

> **Marketing-First E-commerce + Automated Budgeting** for [Ecográfica](http://www.ecografica.com.ar). A high-performance Single Page Application (SPA) built with Vite + React, replicating the premium "Brandglow" aesthetic.

---

## 🚀 Recent Transformation (April 2026)

The project has transitioned from a legacy WordPress/Static architecture to a modern **React SPA**.

### Key Features:
1. **Brandglow Design System**: Pixel-perfect implementation of the Ivory (`#FCFBF8`), Gold (`#C2913A`), and Charcoal (`#18181B`) palette.
2. **Dynamic Catalog Engine**: Powered directly by the local `catalogo ecografica.xlsx`. 
3. **Multi-Dimensional Taxonomy**: 
    - **Industry Sector**: e.g., Gráfica Digital, Insumos.
    - **Product Format**: Individual vs. Packs (Auto-detected).
    - **Marketing Promotions**: Featured kit collections.
4. **Slide-out Cart & Checkout**: Seamless WhatsApp order generation with product summaries.
5. **Interactive Budgeting**: Custom request module with file-upload placeholders and one-click WhatsApp redirection.
6. **Smooth Animations**: Integrated `framer-motion` for organic scroll animations (fade-in, slide-up, spring dynamics) exactly as seen in modern templates.
7. **TailwindCSS V4 Integration**: Upgraded configuration using new CSS variables standard (`@theme`) for a robust build process without legacy config overhead.

> 📝 **Note on Images**: The placeholders in the application use high-quality dynamic Unsplash placeholders to reflect the premium aesthetic of the original template. Traditional spider downloads (like HTTrack) do not capture images loaded via React Javascript chunks, so placeholders were utilized to reconstruct the 1:1 identical wireframes.

---

## 🏗️ Architecture

- **Frontend**: Vite + React 18
- **Styling**: Vanilla CSS (Premium Design Tokens)
- **State Management**: React Hooks (Cart & Products)
- **Data Source**: `xlsx` parser for local price lists
- **Animations**: Framer Motion (Glassmorphism & Page Transitions)

---

## 📋 Project Structure

```text
/src
  /components     # Global UI components (Navbar, Footer, Hero)
  /pages          # Page modules (Home, Shop, Budget)
  /utils          # Data helper (Excel Parser)
  /index.css      # Core Design System (Tokens & Utilities)
/legacy           # Original system files (Backups)
catalogo.xlsx     # Source of truth for products & prices
```

---

## ⚙️ How to Update the Catalog

To update prices or products in the web store:
1. Open `catalogo ecografica.xlsx`.
2. Edit the names, prices, or categories.
3. **Note**: If the product name contains "Pack", "Kit", or "Promo", the SPA will automatically move it to the "Packs" filter.
4. Save the file and the web catalog will update automatically in the next session.

---

## 🛠️ Local Development

1. **Install Dependencies**: `npm install`
2. **Run Dev Server**: `npm run dev`
3. **Build for Production**: `npm run build`

---

## ☁️ Despliegue en Producción (Render)

El proyecto está pre-configurado para desplegarse fácilmente y de manera gratuita como un sitio estático en **[Render](https://render.com)**.

### Pasos de Despliegue:
1. Subí este repositorio a tu cuenta de **GitHub**.
2. Ingresá a tu panel de Render.
3. Hacé click en el botón **"New"** y seleccioná **"Static Site"**.
4. Conectá el repositorio recién subido.
5. Render leerá automáticamente el archivo `render.yaml` y configurará lo siguiente:
   - **Environment:** `Static Site`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `./dist`
6. Presioná **"Create Static Site"**. 
Tu aplicación estará disponible online en un par de minutos.

---

## 📋 Status Tracker (Task.md)

- [x] Create modern SPA infrastructure
- [x] Build multi-dimensional Catalog Parser
- [x] Implement pixel-perfect Brandglow design
- [x] Integrate Slide-out Shopping Cart
- [x] Build WhatsApp Budget Module
- [x] Consolidate project documentation

---

*Desarrollado por GH Desarrollo*
