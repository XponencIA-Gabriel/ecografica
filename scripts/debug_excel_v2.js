import * as XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const xlsPath = path.join(__dirname, '..', 'catalogo ecografica.xlsx');

const fileBuffer = fs.readFileSync(xlsPath);
const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

workbook.SheetNames.forEach(sheetName => {
  console.log(`--- SHEET: ${sheetName} ---`);
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  rows.slice(0, 10).forEach((row, i) => {
    console.log(`Row ${i}: ${JSON.stringify(row)}`);
  });
});
