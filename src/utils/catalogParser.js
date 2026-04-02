import { buildUnifiedCatalog } from '../data/legacyProducts';

// Usa el catálogo unificado (legacy WP + Excel) directamente.
// Intenta enriquecer con precios del backend si está disponible.
export async function parseCatalog() {
  try {
    const unified = buildUnifiedCatalog();

    // Intentar obtener cotización dólar blue del backend para actualizar precios
    try {
      const res = await fetch('/api?action=config_get', { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const config = await res.json();
        const blue = config.valor_dolar_blue || 1405;
        const margen = 1 + (config.porcentaje_ganancia || 15) / 100;
        // Solo actualizar productos que NO tienen precio propio (los del catálogo Excel)
        return unified.map(p => {
          if (p.source === 'catalog' && p.precio_usd && p.precio_usd > 1) {
            const ars = Math.round((p.precio_usd * blue * margen) / 10) * 10;
            return { ...p, price: ars };
          }
          return p;
        });
      }
    } catch (_) {
      // Backend no disponible — usar catálogo local tal cual
    }

    return unified;
  } catch (error) {
    console.error('Error cargando catálogo:', error);
    return [];
  }
}
