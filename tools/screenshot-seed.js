/* Подкладывает примерную коллекцию и открывает нужный экран для скриншотов README.
   Подключается только к временной копии приложения (см. tools/screenshots.js). */
(async function () {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(400);
  await wait(300);

  function picture(shape, color, bg) {
    const c = document.createElement('canvas'); c.width = 480; c.height = 600;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, bg); g.addColorStop(1, shade(bg, -18));
    x.fillStyle = g; x.fillRect(0, 0, 480, 600);
    x.fillStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.ellipse(240, 520, 150, 22, 0, 0, 6.3); x.fill();
    x.fillStyle = color; x.strokeStyle = shade(color, -25); x.lineWidth = 3;
    const P = pts => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); x.stroke(); };
    if (shape === 'shirt' || shape === 'sweater') {
      P([[170, 120], [205, 105], [240, 130], [275, 105], [310, 120], [400, 190], [370, 250], [330, 220], [330, 500], [150, 500], [150, 220], [110, 250], [80, 190]]);
      if (shape === 'shirt') { x.strokeStyle = shade(color, -35); x.beginPath(); x.moveTo(240, 130); x.lineTo(240, 500); x.stroke(); for (let y = 170; y < 480; y += 55) { x.fillStyle = shade(color, -40); x.beginPath(); x.arc(250, y, 4, 0, 6.3); x.fill(); } }
      else { x.strokeStyle = shade(color, -20); x.lineWidth = 2; for (let i = 160; i < 330; i += 12) { x.beginPath(); x.moveTo(i, 470); x.lineTo(i, 500); x.stroke(); } }
    } else if (shape === 'top') {
      P([[190, 140], [215, 140], [225, 200], [255, 200], [265, 140], [290, 140], [320, 260], [330, 480], [150, 480], [160, 260]]);
      x.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(165 + Math.random() * 150, 230 + Math.random() * 240, 2.5, 0, 6.3); x.fill(); }
    } else if (shape === 'bowl') {
      x.beginPath(); x.ellipse(240, 330, 160, 40, 0, 0, 6.3); x.fillStyle = shade(color, -30); x.fill();
      x.beginPath(); x.moveTo(80, 330); x.bezierCurveTo(90, 480, 390, 480, 400, 330); x.fillStyle = color; x.fill(); x.stroke();
    } else if (shape === 'cup') {
      x.lineWidth = 16; x.strokeStyle = color; x.beginPath(); x.arc(340, 340, 50, -1.2, 1.2); x.stroke(); x.lineWidth = 3;
      x.strokeStyle = shade(color, -25); P([[150, 220], [330, 220], [320, 470], [160, 470]]);
      x.fillStyle = shade(color, -45); x.beginPath(); x.ellipse(240, 222, 90, 16, 0, 0, 6.3); x.fill();
    } else if (shape === 'bottle') {
      x.fillStyle = shade(color, -40); x.fillRect(205, 130, 70, 70);
      x.fillStyle = color; x.beginPath(); x.roundRect(150, 200, 180, 280, 26); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(170, 220, 18, 230);
      x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(190, 320, 100, 50);
    } else if (shape === 'vase') {
      x.beginPath(); x.moveTo(205, 140); x.lineTo(275, 140); x.bezierCurveTo(270, 220, 380, 280, 330, 480); x.lineTo(150, 480); x.bezierCurveTo(100, 280, 210, 220, 205, 140); x.fill(); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(200, 330, 14, 70, .2, 0, 6.3); x.fill();
    } else if (shape === 'cloth') {
      P([[90, 200], [390, 200], [410, 470], [70, 470]]);
      x.strokeStyle = shade(color, -18); x.lineWidth = 1.5; for (let i = 0; i < 26; i++) { x.beginPath(); x.moveTo(90 + i * 12, 200); x.lineTo(70 + i * 13, 470); x.stroke(); }
    }
    return c.toDataURL('image/jpeg', .85);
  }
  function shade(hex, p) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, v + p * 2.55)); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(f(v)).toString(16).padStart(2, '0')).join(''); }

  const items = [
    ['Льняная рубашка', 'clothes', 'mine', 'shirt', '#d8c7a8', '#efe9dc', { mat: ['лён'], tex: ['матовая'], form: ['строгая'], det: ['без деталей'] }],
    ['Шерстяной кардиган', 'clothes', 'mine', 'sweater', '#8a6a4a', '#e8e2d6', { mat: ['шерсть'], tex: ['мягкая', 'матовая'], form: ['объёмная'], det: ['без деталей'] }],
    ['Синий свитер', 'clothes', 'mine', 'sweater', '#2b3f66', '#d9d4ca', { mat: ['шерсть'], tex: ['вязаная', 'матовая'], form: ['объёмная'], det: ['без деталей'] }],
    ['Деревянная чаша', 'object', 'mine', 'bowl', '#7a5534', '#e4dccd', { mat: ['дерево'], tex: ['матовая'], form: ['округлая'], det: ['ручная работа'] }],
    ['Керамическая кружка', 'object', 'mine', 'cup', '#c4b49c', '#5a4636', { mat: ['керамика'], tex: ['шершавая', 'матовая'], form: ['округлая'], det: ['ручная работа'] }],
    ['Льняная скатерть', 'interior', 'mine', 'cloth', '#e6dccb', '#a8b4bf', { mat: ['лён'], tex: ['шершавая', 'матовая'], form: ['плавная'], det: ['ручная работа'] }],
    ['Древесный аромат', 'scent', 'mine', 'bottle', '#b89a72', '#ece4d8', { notes: ['древесные', 'мускусные'], sound: ['тёплый', 'средний'] }],
    ['Морская соль', 'scent', 'mine', 'bottle', '#9cc3d6', '#e8eef0', { notes: ['водные', 'древесные'], sound: ['свежий', 'чистый'] }],
    ['Блестящий топ', 'clothes', 'not', 'top', '#e23a8a', '#ffffff', { mat: ['синтетика'], tex: ['блестящая'], form: ['облегающая'], det: ['декор'] }],
    ['Глянцевая ваза', 'object', 'not', 'vase', '#3fa0ff', '#ffffff', { mat: ['пластик'], tex: ['глянцевая'], form: ['геометричная'], det: ['логотип'] }],
    ['Сладкий парфюм', 'scent', 'not', 'bottle', '#ff8fc0', '#fff4f8', { notes: ['сладкие', 'фруктовые'], sound: ['сладкий', 'лёгкий'] }],
    ['Неоновая ваза', 'object', 'not', 'vase', '#c6ff3a', '#ffffff', { mat: ['пластик'], tex: ['глянцевая'], form: ['геометричная'], det: ['логотип', 'декор'] }],
  ];
  let t = Date.now();
  for (const [name, cat, verdict, shape, c1, bg, tags] of items) {
    const it = { id: 'demo' + (t++), name, cat, verdict, photo: picture(shape, c1, bg), colors: [c1, bg], tags, note: '', created: t };
    await DB.put(it); ITEMS.push(it);
  }
  renderAll();

  const phone = location.hash.endsWith('-phone');           // кадр для скриншота с телефона
  const scene = location.hash.slice(1).replace('-phone', '');
  const click = sel => document.querySelector(sel).click();
  if (scene === 'code') click('[data-tab=code]');
  if (scene === 'item') openItem(ITEMS.find(i => i.name === 'Льняная рубашка'));
  if (scene === 'check') {
    click('[data-tab=check]');
    checkState.name = 'Льняной пиджак';
    const blob = await (await fetch(picture('shirt', '#a9825c', '#f2efe8'))).blob();
    checkState._setPhoto(new File([blob], 'p.jpg', { type: 'image/jpeg' }));
    await wait(500);
    document.getElementById('e-name').value = 'Льняной пиджак';
    for (const v of ['лён', 'матовая', 'строгая', 'без деталей']) [...document.querySelectorAll('#checkEditor .chips button')].find(b => b.dataset.v === v)?.click();
  }
  if (phone && scene === 'code') { await wait(300); document.getElementById('constel')?.scrollIntoView({ block: 'start' }); }
  if (phone && scene === 'check') { await wait(400); document.querySelector('#tab-check .result')?.scrollIntoView({ block: 'start' }); }
  if (scene === 'empty') { for (const it of ITEMS) await DB.del(it.id); ITEMS.length = 0; renderAll(); }
})();
