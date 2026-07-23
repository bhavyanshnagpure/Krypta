const fs = require('fs');
const acorn = require('acorn');
const jsx = require('acorn-jsx');

const content = fs.readFileSync('temp.jsx', 'utf8');

try {
  acorn.Parser.extend(jsx()).parse(content, { ecmaVersion: 2020 });
  console.log('JSX parsed successfully!');
} catch (e) {
  console.error('Syntax Error:', e.message);
}
