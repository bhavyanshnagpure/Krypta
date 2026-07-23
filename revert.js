const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

// Replace accent variables
code = code.replace(/var\(--accent-(purple|orange|cyan)\)/g, 'var(--accent-green)');

// Replace RGB values used for glowing/borders
code = code.replace(/177\s*,\s*0\s*,\s*255/g, '0,255,65');
code = code.replace(/255\s*,\s*81\s*,\s*0/g, '0,255,65');
code = code.replace(/0\s*,\s*229\s*,\s*255/g, '0,255,65');
code = code.replace(/0\s*,\s*240\s*,\s*255/g, '0,255,65');

// Update body background
code = code.replace(/background-image: linear-gradient[^;]+;/, '');
code = code.replace(/background-size: cover;/, '');
code = code.replace(/background-position: center;/, '');
code = code.replace(/background-attachment: fixed;/, '');

fs.writeFileSync('index.html', code);
console.log('Replaced colors and background');
