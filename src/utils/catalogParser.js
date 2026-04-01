import * as XLSX from 'xlsx';

// Fetch from PostgreSQL backend instead of parsing Excel locally
export async function parseCatalog() {
  try {
    // 1. Fetch JSON Image Map
    let imageMap = [];
    try {
      const mapRes = await fetch('/product_assets_map.json');
      if (mapRes.ok) imageMap = await mapRes.json();
    } catch (e) {
      console.warn('Could not load image map', e);
    }

    // 2. Intentar buscar Catálogo desde Backend DB
    let apiProducts = [];
    try {
      const response = await fetch('/api?action=catalogo_get');
      if (response.ok) {
         apiProducts = await response.json();
      } else {
         throw new Error('Fallback');
      }
    } catch (e) {
      // 3. Fallback: Parsear Excel localmente si PostgreSQL / Backend está caído
      console.warn("Backend caído o sin DB. Cargando catálogo desde Excel local...");
      const xlsRes = await fetch('/catalogo ecografica.xlsx');
      const arrayBuffer = await xlsRes.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer);
      const sheet = workbook.Sheets['Lista de Precios'];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      
      let currentCategory = 'General';
      data.forEach((row) => {
        const colA = row[0] ? row[0].toString().trim() : '';
        if (colA.includes('📌')) { currentCategory = colA.replace('📌', '').trim(); return; }
        if (colA && row[1] && !isNaN(parseFloat(row[1]))) {
          const name = colA; 
          const price = parseFloat(row[1]);
          const isPack = name.toLowerCase().includes('pack') || name.toLowerCase().includes('kit') || name.toLowerCase().includes('promo');
          apiProducts.push({
            id: Math.random().toString(36).substr(2, 9),
            name, price, category: currentCategory, 
            format: isPack ? 'Pack' : 'Individual', isPack
          });
        }
      });
    }

    // 4. Mapear imágenes para Frontend
    const products = apiProducts.map(apiProd => {
      const name = apiProd.name;
      const matchedAsset = imageMap.find(asset => 
        asset.name.toLowerCase().includes(name.toLowerCase()) || 
        name.toLowerCase().includes(asset.name.toLowerCase())
      );
      return {
        ...apiProd,
        image: matchedAsset ? matchedAsset.imagePath : null 
      };
    });

    return products;
  } catch (error) {
    console.error('Error procesando catálogo:', error);
    return [];
  }
}


