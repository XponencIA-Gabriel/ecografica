// Genera seed_data.json desde el Excel localmente
// Uso: node scripts/generate_seed.js
import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const xlsPath = path.join(__dirname, '..', 'catalogo ecografica.xlsx');

if (!fs.existsSync(xlsPath)) {
  console.error('❌ No se encontró:', xlsPath);
  process.exit(1);
}

const fileBuffer = fs.readFileSync(xlsPath);
const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
console.log('📋 Hojas encontradas:', workbook.SheetNames);

// Tomar la primera hoja o la que contenga "precio"/"lista"
const sheetName = workbook.SheetNames.find(n =>
  n.toLowerCase().includes('precio') || n.toLowerCase().includes('lista')
) || workbook.SheetNames[0];
console.log('✅ Usando hoja:', sheetName);

const sheet = workbook.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
console.log(`📊 Total filas: ${rows.length}`);

const categorias = [];
const productos = [];

let catIdx = -1;

for (const row of rows) {
  const colA = row[0] != null ? row[0].toString().trim() : '';
  const colB = row[1];

  if (!colA) continue;

  // Detectar categoría por emoji 📌 (U+1F4CC)
  const hasPin = [...colA].some(ch => ch.codePointAt(0) === 0x1F4CC);
  if (hasPin) {
    const nombre = colA.replace(/\u{1F4CC}/gu, '').trim();
    categorias.push({ id: categorias.length + 1, nombre });
    catIdx = categorias.length - 1;
    console.log(`  📂 Categoría: "${nombre}"`);
    continue;
  }

  // Producto: tiene nombre y precio numérico
  if (colA && colB != null && !isNaN(parseFloat(colB)) && catIdx >= 0) {
    const precio = parseFloat(colB);
    const isPack = colA.toLowerCase().includes('pack') ||
                   colA.toLowerCase().includes('kit') ||
                   colA.toLowerCase().includes('promo');
    productos.push({
      categoria_id: catIdx + 1,
      nombre: colA,
      precio,
      formato: isPack ? 'Pack' : 'Individual',
    });
  }
}

const seedData = { categorias, productos };
const outPath = path.join(__dirname, '..', 'seed_data.json');
fs.writeFileSync(outPath, JSON.stringify(seedData, null, 2), 'utf8');

console.log(`\n✅ seed_data.json generado:`);
console.log(`   - ${categorias.length} categorías`);
console.log(`   - ${productos.length} productos`);
console.log(`   - Guardado en: ${outPath}`);
