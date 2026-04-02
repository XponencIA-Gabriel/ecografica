import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const xlsPath = path.join(__dirname, '..', 'catalogo ecografica.xlsx');

async function migrate() {
  console.log('🚀 Iniciando Migración v2...');

  // 1. Obtener Dólar Blue actual para la conversión inicial
  let dolarBlue = 1000; // Fallback
  try {
    const response = await fetch('https://dolarapi.com/v1/dolares/blue');
    const data = await response.json();
    dolarBlue = data.venta;
    console.log(`💵 Dólar Blue detectado: $${dolarBlue}`);
  } catch (e) {
    console.warn('⚠️ No se pudo obtener el dólar real, usando fallback de $1000');
  }

  if (!fs.existsSync(xlsPath)) {
    console.error('❌ No se encontró el archivo Excel:', xlsPath);
    process.exit(1);
  }

  const fileBuffer = fs.readFileSync(xlsPath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  
  // Usaremos 'Catálogo Completo' que es la hoja que contiene la data
  const sheetName = 'Catálogo Completo';
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) {
    console.error(`❌ No se encontró la hoja "${sheetName}"`);
    process.exit(1);
  }

  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  const result = {
    config: {
      valor_dolar_blue: dolarBlue,
      porcentaje_ganancia: 15.00
    },
    categorias: [],
    productos: []
  };

  let currentCategoryId = 0;

  // Analizar filas
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const colA = row[0] ? row[0].toString().trim() : '';
    const colB = row[1] ? row[1].toString().trim() : '';
    
    if (!colA && !colB) continue;

    // Detectar Categoría (Emojis indicadores en Col A)
    const isCategory = colA.includes('\u{1F4CC}') || colA.includes('📌') || colA.includes('🖨️') || colA.includes('👕') || colA.includes('🏷️') || colA.includes('🪧');
    if (isCategory && !colB) {
      const catName = colA.replace(/[📌🖨️👕🏷️🪧\u{1F4CC}]/gu, '').trim();
      currentCategoryId++;
      result.categorias.push({
        id: currentCategoryId,
        nombre: catName,
        slug: catName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, '-'),
        tipo: 'simple'
      });
      console.log(`  📂 Categoría [${currentCategoryId}]: ${catName}`);
      continue;
    }

    // Detectar Producto (Nombre en Col B)
    if (colB && colB !== 'PRODUCTO' && currentCategoryId > 0) {
      // Estrellas a número
      const stars = row[6] ? row[6].toString() : '';
      const demanda = (stars.match(/★/g) || []).length || 5;

      // Precio: Como el Excel no tiene precios numéricos en esta hoja, 
      // pondremos un valor base de 1.00 USD para que no sea 0.
      const priceUsd = 1.00; 

      result.productos.push({
        categoria_id: currentCategoryId,
        nombre: colB,
        precio_usd: priceUsd,
        tiempo_entrega: row[5] ? row[5].toString().trim() : '3-5 días',
        demanda: demanda,
        especificaciones: row[4] ? row[4].toString().trim() : (row[2] ? row[2].toString().trim() : ''),
        activo: 1
      });
    }
  }

  const outPath = path.join(__dirname, '..', 'seed_v2.json');
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8');

  console.log(`\n✅ Migración completada exitosamente!`);
  console.log(`   - Categorías: ${result.categorias.length}`);
  console.log(`   - Productos: ${result.productos.length}`);
  console.log(`   - Archivo generado: seed_v2.json`);
}

migrate();
