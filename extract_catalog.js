const fs = require('fs');
const path = require('path');

const productMap = [];
const mirrorRoot = 'c:/My Web Sites/ecografica/ecografica.com.ar';

function extractFromPage(filePath, isRoot) {
    if (!fs.existsSync(filePath)) {
        console.log(`Missing: ${filePath}`);
        return;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const productRegex = /<li class="[^"]*product[^"]*">([\s\S]*?)<\/li>/g;
    let match;
    let count = 0;
    while ((match = productRegex.exec(content)) !== null) {
        const block = match[1];
        const nameMatch = block.match(/<h2 class="[^"]*woocommerce-loop-product__title[^"]*">([^<]+)<\/h2>/);
        const imgMatch = block.match(/<img[^>]*src="([^"]+)"/);
        const categoryMatch = block.match(/<span class="ast-woo-product-category">([^<]+)<\/span>/);
        const priceMatch = block.match(/<span class="woocommerce-Price-amount amount">([\s\S]*?)<\/span>/);

        if (nameMatch && imgMatch) {
            let imgUrl = imgMatch[1];
            // Resolve relative path to absolute mirror local path
            // e.g. ../wp-content/uploads/...
            let relativeToMirror = imgUrl.replace(/^(\.\.\/)+/, '');
            let absoluteImgPath = path.join(mirrorRoot, relativeToMirror).replace(/\\/g, '/');

            productMap.push({
                name: nameMatch[1].trim()
                    .replace(/&#215;/g, 'x')
                    .replace(/&#8211;/g, '-'),
                category: categoryMatch ? categoryMatch[1].trim() : 'General',
                price: priceMatch ? priceMatch[0].replace(/<[^>]+>/g, '').replace(/&#36;/g, '').replace(/\./g, '').trim() : '0',
                originalImagePath: absoluteImgPath,
                slug: nameMatch[1].trim().toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/(^-|-$)/g, '')
            });
            count++;
        }
    }
    console.log(`Page ${filePath} -> found ${count} products`);
}

// Page 1
extractFromPage(path.join(mirrorRoot, 'tienda/index.html'), true);
// Pages 2-7
for (let i = 2; i <= 7; i++) {
    extractFromPage(path.join(mirrorRoot, `tienda/page/${i}/index.html`), false);
}

fs.writeFileSync('product_assets_map.json', JSON.stringify(productMap, null, 2));
console.log(`Total extracted: ${productMap.length}`);
