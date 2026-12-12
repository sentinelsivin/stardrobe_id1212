// Снимает скриншоты для README: node tools/screenshots.js
// Нужен установленный Chrome или Edge. Данные — примерная коллекция, ваши вещи не затрагиваются.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const browser = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
if (!browser) throw new Error('Не найден Chrome или Edge');

const app = fs.readFileSync(path.join(root, 'stardrobe.html'), 'utf8');
const seed = fs.readFileSync(path.join(__dirname, 'screenshot-seed.js'), 'utf8');
const tmp = path.join(os.tmpdir(), 'stardrobe-shot.html');
// без окна браузер подвешивает IndexedDB, поэтому копия для скриншотов хранит вещи в памяти
const memOnly = '<script>Object.defineProperty(window, \'indexedDB\', { value: { open() { throw new Error(\'off\'); } } });</script>';
fs.writeFileSync(tmp, app.replace('<head>', '<head>' + memOnly).replace('</body>', `<script>${seed}</script>\n</body>`));

const out = path.join(root, 'docs/screenshots');
fs.mkdirSync(out, { recursive: true });
const scenes = [['collection', 1400, 980], ['code', 1400, 1500], ['check', 1400, 1180], ['item', 1400, 980], ['empty', 1400, 760]];
for (const [name, w, h] of scenes) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'stardrobe-profile-'));
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`,
    `--window-size=${w},${h}`, '--virtual-time-budget=6000', `--screenshot=${path.join(out, name + '.png')}`,
    'file:///' + tmp.replace(/\\/g, '/') + '#' + name], { stdio: 'ignore' });
  fs.rmSync(profile, { recursive: true, force: true });
  console.log('docs/screenshots/' + name + '.png');
}
fs.rmSync(tmp);
