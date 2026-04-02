const XLSX = require('xlsx');
const path = require('path');

const workbook = XLSX.readFile('c:\\Users\\Gabriel\\Documents\\jen-ecografica\\catalogo ecografica.xlsx');
const sheet = workbook.Sheets['Lista de Precios'];
const data = XLSX.utils.sheet_to_json(sheet, {header: 1});

let currentCategory = '';
const categories = {};

data.forEach((row, index) => {
    const colA = row[0] ? row[0].toString().trim() : '';
    
    // Check for category headers (usually start with 📌)
    if (colA.includes('📌')) {
        currentCategory = colA.replace('📌', '').trim();
        categories[currentCategory] = [];
        return;
    }

    if (currentCategory && colA && row[1]) {
        const product = {
            name: colA,
            price: row[1],
            isPack: colA.toLowerCase().includes('pack') || colA.toLowerCase().includes('kit'),
            category: currentCategory
        };
        categories[currentCategory].push(product);
    }
});

console.log(JSON.stringify(Object.keys(categories).map(cat => ({
    name: cat,
    count: categories[cat].length,
    packs: categories[cat].filter(p => p.isPack).length,
    individuals: categories[cat].filter(p => !p.isPack).length
})), null, 2));
