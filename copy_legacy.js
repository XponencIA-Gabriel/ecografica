const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\My Web Sites\\ecografica\\ecografica.com.ar\\wp-content\\uploads';
const targetDir = path.join(__dirname, 'public', 'img', 'legacy');

const keywords = {
    'insumos': [],
    'maquinas': [],
    'grafica': [],
    'digital': [],
    'fly': [],
    'banner': [],
    'portabanner': [],
    'back': [],
    'prensa': []
};

// Flatten to list of terms we actually care about returning first hits for.
const specificProducts = [
    'insumos',
    'maquina',
    'grafica',
    'fly-banner',
    'fly_banner',
    'flybanner',
    'portabanner',
    'back-de-prensa',
    'back_de_prensa',
    'back'
];

function findFiles(dir, filesList = []) {
    if (!fs.existsSync(dir)) return filesList;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            findFiles(fullPath, filesList);
        } else {
            if (/\.(jpg|jpeg|png|webp)$/i.test(fullPath)) {
                filesList.push(fullPath);
            }
        }
    }
    return filesList;
}

const allImages = findFiles(sourceDir);

// Filter images based on simple filename rules
const foundImages = {};

specificProducts.forEach(term => {
    // Find the first image that matches the criteria roughly
    const match = allImages.find(img => img.toLowerCase().includes(term));
    if (match) {
        const ext = path.extname(match);
        const newName = `${term.replace(/-/g, '_')}${ext}`;
        const destPath = path.join(targetDir, newName);
        fs.copyFileSync(match, destPath);
        foundImages[term] = `/img/legacy/${newName}`;
        console.log(`Copied ${match} -> ${destPath}`);
    }
});

fs.writeFileSync(path.join(__dirname, 'public', 'legacy_map.json'), JSON.stringify(foundImages, null, 2));
console.log("Done.");
