const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const scriptStart = content.indexOf('<script type="text/babel">');
const scriptEnd = content.lastIndexOf('</script>');
const script = content.substring(scriptStart + 26, scriptEnd);

fs.writeFileSync('temp.jsx', script);
console.log('Saved to temp.jsx');
