const fs = require('fs');
const path = require('path');

const srcDir = 'C:\\My Web Sites\\ecografica\\wp-content\\uploads';
const destDir = 'C:\\Users\\Gabriel\\Documents\\jen-ecografica\\public\\img\\legacy';

if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

function findAndCopyImages(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            findAndCopyImages(fullPath);
        } else if (file.match(/\.(jpg|jpeg|png|webp|svg)$/i)) {
            const fName = file.toLowerCase();
            const keywords = ['insumo', 'maquina', 'grafica', 'fly', 'banner', 'portabanner', 'back', 'prensa'];
            for (const kw of keywords) {
                if (fName.includes(kw)) {
                    // check if we already have one with this keyword to avoid overwriting unless it's a specific size
                    const destPath = path.join(destDir, file);
                    try {
                        fs.copyFileSync(fullPath, destPath);
                        console.log(`Copied ${file} (matched ${kw})`);
                    } catch (e) {
                         // ignore
                    }
                    break;
                }
            }
        }
    }
}

console.log("Starting image extraction...");
findAndCopyImages(srcDir);
console.log("Done.");
