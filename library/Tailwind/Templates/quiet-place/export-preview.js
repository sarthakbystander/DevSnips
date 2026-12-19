const { readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const read = (path) => readFileSync(join(__dirname, path), 'utf8');
const source = read('pages/index.html');
const stylesheetLink = '<link rel="stylesheet" href="../tailwind.css">';
if (!source.includes(stylesheetLink)) {
  throw new Error('The page must link to the bundled Tailwind stylesheet.');
}

const preview = source.replace(stylesheetLink, () => `<style>${read('tailwind.css').trim()}</style>`);
writeFileSync(join(__dirname, 'preview.html'), preview);
