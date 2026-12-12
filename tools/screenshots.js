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

// скриншот с телефона: три экрана шириной 375 px в рамках телефонов на одной картинке
const phoneShots = [['collection', 'Коллекция'], ['code', 'Моё созвездие'], ['check', 'Проверка']];
const phonePage = path.join(os.tmpdir(), 'stardrobe-phone.html');
fs.writeFileSync(phonePage, `<!doctype html><meta charset="utf-8"><style>
  body { margin: 0; height: 100vh; display: flex; justify-content: center; align-items: center; gap: 56px;
    background: radial-gradient(120% 90% at 50% 0%, #1b3f8f, #081a44 55%, #030a1f); font: 500 15px Segoe UI, sans-serif; color: #9fd8ff; }
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 18px; }
  .phone { width: 375px; height: 780px; padding: 12px; border-radius: 52px; background: #0b1630;
    box-shadow: 0 0 0 2px #2c4a86, 0 30px 80px rgba(0, 0, 0, .55), 0 0 60px rgba(95, 168, 255, .25); }
  iframe { width: 375px; height: 780px; border: 0; border-radius: 40px; display: block; }
  figcaption { letter-spacing: .16em; text-transform: uppercase; font-size: 13px; }
</style>${phoneShots.map(([h, cap]) => `<figure><div class="phone"><iframe src="${path.basename(tmp)}#${h}-phone" scrolling="no"></iframe></div><figcaption>${cap}</figcaption></figure>`).join('')}`);
{
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'stardrobe-profile-'));
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${profile}`,
    '--window-size=1400,960', '--virtual-time-budget=8000', `--screenshot=${path.join(out, 'phone.png')}`,
    'file:///' + phonePage.replace(/\\/g, '/')], { stdio: 'ignore' });
  fs.rmSync(profile, { recursive: true, force: true });
  console.log('docs/screenshots/phone.png');
}
fs.rmSync(phonePage);
fs.rmSync(tmp);
