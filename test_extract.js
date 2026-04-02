const fs = require('fs');
const content = fs.readFileSync('c:/My Web Sites/ecografica/ecografica.com.ar/tienda/index.html', 'utf8');
const productRegex = /<li class="[^"]*product[^"]*">([\s\S]*?)<\/li>/g;
let match;
const products = [];
while ((match = productRegex.exec(content)) !== null) {
    const block = match[1];
    const name = block.match(/<h2[^>]*>(.*?)<\/h2>/);
    const img = block.match(/<img[^>]*src="(.*?)"/);
    if(name && img) products.push({ name: name[1], img: img[1] });
}
fs.writeFileSync('output.json', JSON.stringify(products, null, 2));
console.log('Done:', products.length);
