const fs = require('fs');
const path = require('path');

const mirrorRoot = 'c:\\My Web Sites\\ecografica\\ecografica.com.ar';
const products = [];

function parse(filePath) {
  if (!fs.existsSync(filePath)) return;
  const html = fs.readFileSync(filePath, 'utf8');
  
  // Regex to find product blocks
  const liRegex = /<li class="[^"]*product[^"]*">([\s\S]*?)<\/li>/g;
  let match;
  
  while ((match = liRegex.exec(html)) !== null) {
    const block = match[1];
    const nameMatch = block.match(/<h2 class="[^"]*woocommerce-loop-product__title[^"]*">([^<]+)<\/h2>/);
    const imgMatch = block.match(/<img[^>]*src="([^"]+)"/);
    const catMatch = block.match(/<span class="ast-woo-product-category">([^<]+)<\/span>/);
    const priceMatch = block.match(/<span class="woocommerce-Price-amount amount">([\s\S]*?)<\/span>/);

    if (nameMatch && imgMatch) {
      let imgSrc = imgMatch[1];
      // Normalize image path relative to mirror root
      let cleanSrc = imgSrc.replace(/^(\.\.\/)+/, '');
      let absImgPath = path.join(mirrorRoot, cleanSrc);
      
      products.push({
        name: nameMatch[1].trim()
              .replace(/&#215;/g, 'x')
              .replace(/&#8211;/g, '-'),
        category: catMatch ? catMatch[1].trim() : 'General',
        price: priceMatch ? priceMatch[0].replace(/<[^>]+>/g, '').replace(/&#36;/g, '').replace(/\./g, '') : '0',
        image: absImgPath,
        slug: nameMatch[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      });
    }
  }
}

// Start with page 1
parse(path.join(mirrorRoot, 'tienda', 'index.html'));

// Pages 2-7
for (let i = 2; i <= 7; i++) {
  parse(path.join(mirrorRoot, 'tienda', 'page', i.toString(), 'index.html'));
}

fs.writeFileSync('product_catalog.json', JSON.stringify(products, null, 2));
console.log(`Extracted ${products.length} products.`);
