// Собирает stardrobe.html — один файл, который работает без интернета.
// Запуск из корня репозитория: node src/build.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

let html = read('src/app.html');
const font = fs.readFileSync(path.join(root, 'fonts/stezhok.otf')).toString('base64');
const css = read('src/sea.css').replace('__FONT__', 'data:font/otf;base64,' + font);
html = html.replace(/<style>[\s\S]*?<\/style>/, () => '<style>\n' + css + '</style>');

const a = html.indexOf('(function decor() {'), b = html.indexOf('})();', a) + 5;
if (a < 0) throw new Error('decor not found');
html = html.slice(0, a) + read('src/sea-decor.js') + html.slice(b);

html = html.replace('<title>Мой код вещей</title>', '<title>Stardrobe</title>');
html = html.replace('<h1 class="logo">Мой код вещей</h1>', '<h1 class="logo" title="Stardrobe">Стардроб</h1>');
html = html.replace('a.download = `мой-код-', 'a.download = `stardrobe-');

fs.writeFileSync(path.join(root, 'stardrobe.html'), html);
console.log('stardrobe.html', Math.round(html.length / 1024), 'KB');
