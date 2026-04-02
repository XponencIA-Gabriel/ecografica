import fs from 'fs';
import https from 'https';
import path from 'path';

const bundleFile = 'C:/My Web Sites/ecografica-lovable/brandglow-ecografica.lovable.app/assets/index-qDTj9e25.js';
const outputDir = path.join(process.cwd(), 'lovable_images');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

const content = fs.readFileSync(bundleFile, 'utf8');

// The regex will look for Unsplash URLs which Lovable usually uses
// Let's grab all http/https urls that end in .jpg/.png or are unsplash images
const unsplashRegex = /https:\/\/images\.unsplash\.com\/photo-[a-z0-9-]+[?a-zA-Z0-9=&_-]+/g;
// also match generic image urls
const imageRegex = /https:\/\/[^"'\s)]+\.(?:jpg|jpeg|png|webp)/g;

let matches = [...content.matchAll(unsplashRegex)].map(m => m[0]);
let imgMatches = [...content.matchAll(imageRegex)].map(m => m[0]);

const allUrls = Array.from(new Set([...matches, ...imgMatches]));

console.log(`Encontradas ${allUrls.length} imágenes en el código original.`);

allUrls.forEach((url, i) => {
  const filename = `lovable_image_${i}.jpg`;
  const dest = path.join(outputDir, filename);

  https.get(url, (res) => {
    if (res.statusCode === 200) {
      const fileStream = fs.createWriteStream(dest);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        console.log(`Descargada: ${filename}`);
      });
    } else {
      console.log(`Failed to download ${url}: ${res.statusCode}`);
    }
  }).on('error', (err) => {
    console.error(`Error downloading ${url}:`, err.message);
  });
});

fs.writeFileSync(path.join(outputDir, 'sources.json'), JSON.stringify(allUrls, null, 2));
