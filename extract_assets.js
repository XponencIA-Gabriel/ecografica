import fs from 'fs';
import path from 'path';

const mirrorRoot = 'C:\\My Web Sites\\ecografica\\ecografica.com.ar';
const destinationDir = path.join(process.cwd(), 'public', 'img', 'products');
const productMapFile = path.join(process.cwd(), 'public', 'product_assets_map.json');

// Ensure destination creates exist
if (!fs.existsSync(destinationDir)) {
  fs.mkdirSync(destinationDir, { recursive: true });
}

const products = [];
let extractedCount = 0;

function parseHtmlFile(filePath) {
  if (!fs.existsSync(filePath)) {
    console.log('File does not exist: ', filePath);
    return;
  }
  
  const html = fs.readFileSync(filePath, 'utf8');
  const liRegex = /<li class="[^"]*product[^"]*">([\s\S]*?)<\/li>/g;
  let match;
  
  while ((match = liRegex.exec(html)) !== null) {
    const block = match[1];
    const nameMatch = block.match(/<h2 class="[^"]*woocommerce-loop-product__title[^"]*">([^<]+)<\/h2>/);
    const imgMatch = block.match(/<img[^>]*src="([^"]+)"/);
    
    // Some products don't have prices or categories, but we must have name and img
    if (nameMatch && imgMatch) {
      let rawName = nameMatch[1].trim()
        .replace(/&#215;/g, 'x')
        .replace(/&#8211;/g, '-');
        
      let imgSrc = imgMatch[1];
      // Convert "../wp-content/uploads/..." to just "wp-content/uploads/..."
      let cleanSrc = imgSrc.replace(/^(\.\.\/)+/, '');
      let absImgPath = path.join(mirrorRoot, cleanSrc).replace(/\//g, '\\');
      
      let slug = rawName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      let destFilename = `${slug}.webp`; // The mirror usually has webp or jpg, let's keep original extension
      
      const extMatch = absImgPath.match(/\.([a-z0-9]+)$/i);
      if (extMatch) {
         destFilename = `${slug}.${extMatch[1]}`;
      }
      
      let finalDestPath = path.join(destinationDir, destFilename);
      
      // Copy the image if it exists
      if (fs.existsSync(absImgPath)) {
         fs.copyFileSync(absImgPath, finalDestPath);
         
         products.push({
           name: rawName,
           slug: slug,
           imagePath: `/img/products/${destFilename}` // Path for frontend routing
         });
         extractedCount++;
      } else {
         console.warn(`WARNING: Image not found at ${absImgPath}`);
      }
    }
  }
}

console.log('Starting extraction...');

// Page 1
parseHtmlFile(path.join(mirrorRoot, 'tienda', 'index.html'));

// Pages 2-7
for (let i = 2; i <= 7; i++) {
  parseHtmlFile(path.join(mirrorRoot, 'tienda', 'page', i.toString(), 'index.html'));
}

fs.writeFileSync(productMapFile, JSON.stringify(products, null, 2));

console.log(`Successfully extracted and copied ${extractedCount} products to ${destinationDir}.`);
console.log(`JSON map saved at ${productMapFile}.`);
