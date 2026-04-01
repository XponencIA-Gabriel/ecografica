
import pg from 'pg';
import * as XLSX from 'xlsx';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize PostgreSQL client
const cl = new pg.Client({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/grafica_pro',
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('onrender') ? { rejectUnauthorized: false } : false
});

async function run() {
  try {
    await cl.connect();
    console.log('🔗 Conectado a PostgreSQL');

    // Módulos para extraer
    const filePath = path.join(__dirname, '..', 'catalogo ecografica.xlsx');
    if (!fs.existsSync(filePath)) {
      throw new Error(`No se encontró el archivo Excel en: ${filePath}`);
    }

    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets['Lista de Precios'];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    console.log('🧹 Limpiando tablas viejas de productos...');
    await cl.query('DELETE FROM items_catalogo');
    await cl.query('DELETE FROM productos');
    await cl.query('DELETE FROM categorias_producto');

    let currentCategoryId = null;

    console.log('📦 Insertando catálogo desde Excel...');

    for (const row of data) {
      const colA = row[0] ? row[0].toString().trim() : '';
      
      // Categoría
      if (colA.includes('📌')) {
        const catName = colA.replace('📌', '').trim();
        // Insert category
        const catRes = await cl.query(
          'INSERT INTO categorias_producto (nombre) VALUES ($1) RETURNING id',
          [catName]
        );
        currentCategoryId = catRes.rows[0].id;
        console.log(`\n📂 Categoría: ${catName}`);
        continue;
      }

      // Producto válido (Tiene Nombre colA y Precio colB válido)
      if (colA && row[1] && !isNaN(parseFloat(row[1])) && currentCategoryId) {
        const name = colA;
        const price = parseFloat(row[1]);
        
        // Formato (Pack / Individual)
        const isPack = name.toLowerCase().includes('pack') || 
                       name.toLowerCase().includes('kit') || 
                       name.toLowerCase().includes('promo');
        const formatStr = isPack ? 'Pack' : 'Individual';

        // 1. Insert into productos
        const prodRes = await cl.query(
          'INSERT INTO productos (categoria_id, nombre) VALUES ($1, $2) RETURNING id',
          [currentCategoryId, name]
        );
        const prodId = prodRes.rows[0].id;

        // 2. Insert into items_catalogo (precio, formato)
        await cl.query(
          'INSERT INTO items_catalogo (producto_id, formato, precio) VALUES ($1, $2, $3)',
          [prodId, formatStr, price]
        );

        console.log(`  ➕ ${name} -> $${price}`);
      }
    }

    console.log('\n✅ ¡Catálogo migrado exitosamente a la Base de Datos!');
  } catch (error) {
    console.error('❌ Error migrando catálogo:', error);
  } finally {
    await cl.end();
  }
}

run();
