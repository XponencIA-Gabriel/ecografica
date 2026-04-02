import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const xlsPath = path.join(__dirname, '..', 'catalogo ecografica.xlsx');

const fileBuffer = fs.readFileSync(xlsPath);
const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
const sheetName = 'Lista de Precios';
const sheet = workbook.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

console.log('--- ALL SHEETS ---');
console.log(workbook.SheetNames);

console.log('--- FIRST 50 ROWS (FULL) ---');
rows.slice(0, 50).forEach((row, i) => {
  console.log(`Row ${i}: ${JSON.stringify(row)}`);
});
