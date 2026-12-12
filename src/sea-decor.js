(function decor() {
  /* пейзаж: звёздное небо, луна, горы, море */
  const scene = document.createElement('div'); scene.className = 'scene';
  const MOON_X = 76;
  scene.innerHTML = `<canvas id="sky"></canvas><div class="moon" style="left:${MOON_X}%;top:26%"></div>
  <svg class="mountains" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a9ee6"/><stop offset=".55" stop-color="#24529c"/><stop offset="1" stop-color="#0c2656"/></linearGradient>
      <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5fae"/><stop offset="1" stop-color="#0a2050"/></linearGradient>
      <linearGradient id="m3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2f66"/><stop offset="1" stop-color="#071a40"/></linearGradient>
    </defs>
    <path fill="url(#m1)" d="M0 260 L0 150 L90 110 L170 140 L260 70 L330 115 L420 60 L520 125 L600 95 L700 30 L790 100 L880 75 L960 120 L1060 50 L1150 105 L1240 80 L1340 130 L1440 90 L1440 260 Z"/>
    <path fill="none" stroke="rgba(210,235,255,.45)" stroke-width="1.4" d="M0 150 L90 110 L170 140 L260 70 L330 115 L420 60 L520 125 L600 95 L700 30 L790 100 L880 75 L960 120 L1060 50 L1150 105 L1240 80 L1340 130 L1440 90"/>
    <path fill="url(#m2)" d="M0 260 L0 190 L120 140 L210 175 L320 120 L430 185 L540 150 L650 190 L760 130 L860 170 L980 115 L1090 180 L1200 145 L1310 185 L1440 150 L1440 260 Z"/>
    <path fill="url(#m3)" d="M0 260 L0 225 L150 195 L280 230 L400 200 L560 235 L700 205 L850 238 L1000 210 L1150 236 L1300 212 L1440 230 L1440 260 Z"/>
  </svg>
  <div class="sea" id="sea">
    <svg class="wave" style="top:18%" viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 20 Q75 5 150 20 T300 20 T450 20 T600 20 T750 20 T900 20 T1050 20 T1200 20" fill="none" stroke="#9fd8ff" stroke-width="1"/></svg>
    <svg class="wave" style="top:52%;animation-duration:18s" viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 20 Q100 2 200 20 T400 20 T600 20 T800 20 T1000 20 T1200 20" fill="none" stroke="#9fd8ff" stroke-width="1"/></svg>
  </div>`;
  document.body.prepend(scene);

  /* лунная дорожка и блики на воде */
  const sea = document.getElementById('sea');
  let glints = '';
  for (let i = 0; i < 46; i++) {
    const y = Math.pow(Math.random(), 1.3) * 96 + 2;
    const spread = 2 + y * 0.09;
    const onPath = Math.random() < .75;
    const x = onPath ? MOON_X + 2.5 + (Math.random() - .5) * spread * 2 : Math.random() * 100;
    const w = (onPath ? 14 : 8) + y * .5 * Math.random();
    glints += `<i style="left:${x}%;top:${y}%;width:${w}px;--t:${1.6 + Math.random() * 2.4}s;--d:-${Math.random() * 3}s;${onPath ? '' : 'opacity:.4'}"></i>`;
  }
  sea.insertAdjacentHTML('beforeend', glints);

  /* звёзды с мерцанием и падающие звёзды */
  const cv = document.getElementById('sky'), ctx = cv.getContext('2d');
  let W, H, stars = [], shoot = null, nextShoot = performance.now() + 3000;
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    const n = Math.round(innerWidth * innerHeight / 3800);
    stars = Array.from({ length: n }, () => {
      const y = Math.pow(Math.random(), 1.6) * H * .62;
      return { x: Math.random() * W, y, r: (Math.random() < .08 ? 1.6 : .5 + Math.random() * .9) * dpr, p: Math.random() * 6.28, s: .6 + Math.random() * 2.2, c: Math.random() < .2 ? '170,200,255' : (Math.random() < .15 ? '200,180,255' : '235,245,255') };
    });
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const a = .35 + .65 * (0.5 + 0.5 * Math.sin(t / 1000 * s.s + s.p)) * (1 - s.y / (H * .7));
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fillStyle = `rgba(${s.c},${a})`; ctx.fill();
      if (s.r > 1.4) { ctx.fillStyle = `rgba(${s.c},${a * .15})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, 6.283); ctx.fill(); }
    }
    if (!shoot && t > nextShoot) shoot = { x: Math.random() * W * .7 + W * .1, y: Math.random() * H * .25, v: 0, life: 0 };
    if (shoot) {
      shoot.life += 16; const k = shoot.life / 900;
      const x = shoot.x + k * W * .22, y = shoot.y + k * H * .12;
      const g = ctx.createLinearGradient(x - W * .06, y - H * .033, x, y);
      g.addColorStop(0, 'rgba(160,210,255,0)'); g.addColorStop(1, `rgba(235,248,255,${1 - k})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - W * .06, y - H * .033); ctx.lineTo(x, y); ctx.stroke();
      if (k >= 1) { shoot = null; nextShoot = t + 5000 + Math.random() * 9000; }
    }
    requestAnimationFrame(frame);
  }
  addEventListener('resize', resize); resize(); requestAnimationFrame(frame);

  /* созвездие под названием */
  const pts = [[4, 18], [30, 8], [58, 15], [84, 4], [112, 12], [140, 20], [168, 9], [196, 14]];
  const lines = pts.slice(1).map((p, i) => `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('');
  const dots = pts.map(([x, y], i) => i % 3 === 1
    ? `<path transform="translate(${x - 6} ${y - 6}) scale(.5)" d="${SYMBOLS.sparkle}" fill="#e9f6ff" style="filter:drop-shadow(0 0 4px #8fe3ff)"/>`
    : `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.2}" fill="#cfe9ff" style="filter:drop-shadow(0 0 3px #8fe3ff)"/>`).join('');
  document.getElementById('deco').innerHTML = `<svg width="210" height="26" viewBox="0 0 210 26" aria-hidden="true"><g stroke="rgba(159,216,255,.45)" stroke-width=".8">${lines}</g>${dots}</svg>`;

  /* мерцающие искры по небу */
  const F = [['sparkle', 5, 12, 22, 0, 3], ['sparkle', 92, 8, 16, 1.2, 2.6], ['star', 44, 6, 12, 2, 3.4], ['sparkle', 63, 20, 12, .6, 2.2], ['sparkle', 22, 30, 14, 1.8, 3], ['sparkle', 86, 34, 10, .3, 2.4], ['star', 12, 46, 10, 2.4, 3.2], ['sparkle', 52, 40, 18, 1, 3.6]];
  document.getElementById('floaters').innerHTML = F.map(([n, x, y, s, d, t]) => sym(n, s).replace('<svg', `<svg style="left:${x}%;top:${y}%;--t:${t}s;--d:-${d}s"`)).join('');
})();

/* ---------- «Моё созвездие»: признаки стиля как звёзды ---------- */
window.renderConstellation = function (el, S, yes, no) {
  const W = 1000, H = 540, CX = 500, CY = 222;
  const val = k => k.split(':').slice(1).join(':');
  const grp = k => k.split(':')[0];
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  const rnd = s => { let x = hash(s) || 1; return () => ((x = Math.imul(x ^ (x >>> 15), 2246822507) ^ Math.imul(x ^ (x >>> 13), 3266489909)) >>> 0) / 4294967296; };
  const escS = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* настоящие оттенки для звёзд-цветов: средний цвет твоих вещей с этим названием */
  const tint = {};
  S.mine.forEach(it => (it.colors || []).slice(0, 3).forEach(h => { const n = colorName(h), [r, g, b] = hex2rgb(h); (tint[n] ||= [0, 0, 0, 0]); tint[n][0] += r; tint[n][1] += g; tint[n][2] += b; tint[n][3]++; }));
  const tintOf = n => tint[n] ? rgb2hex(tint[n][0] / tint[n][3], tint[n][1] / tint[n][3], tint[n][2] / tint[n][3]) : null;

  const groups = GROUP_ORDER.map(g => [g, yes.filter(([k]) => grp(k) === g).slice(0, 6)]).filter(([, a]) => a.length);
  let svg = `<defs>
    <filter id="cst-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="cst-core"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#cfeaff"/><stop offset="1" stop-color="#6fb6ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="cst-hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(95,168,255,0)"/><stop offset="1" stop-color="rgba(95,168,255,.18)"/></linearGradient>
  </defs>
  <rect x="0" y="${H - 96}" width="${W}" height="96" fill="url(#cst-hz)"/>
  <line x1="40" y1="${H - 96}" x2="${W - 40}" y2="${H - 96}" stroke="rgba(159,216,255,.25)" stroke-dasharray="2 6"/>`;

  let lines = '', stars = '', labels = '', d = 0;
  const n = groups.length;
  groups.forEach(([g, arr], gi) => {
    const ang = -Math.PI / 2 + gi * 2 * Math.PI / Math.max(n, 1) + (n === 2 ? Math.PI / 2 : 0);
    const rx = n === 1 ? 0 : 320, ry = n === 1 ? 0 : 140;
    const gx = CX + Math.cos(ang) * rx, gy = CY + Math.sin(ang) * ry;
    const r = rnd(g + arr.map(a => a[0]).join());
    const pts = arr.map(([k, c], i) => {
      const a = i * 2.399 + r() * .8, dist = i === 0 ? 0 : 30 + i * 11 + r() * 14;
      return { k, c, x: Math.max(60, Math.min(W - 60, gx + Math.cos(a) * dist * 1.25)), y: Math.max(56, Math.min(H - 130, gy + Math.sin(a) * dist * .85)), s: 3 + 9 * c.pm };
    });
    // линии внутри созвездия: цепочка по кругу от самой яркой звезды
    const order = [pts[0], ...pts.slice(1).sort((p, q) => Math.atan2(p.y - gy, p.x - gx) - Math.atan2(q.y - gy, q.x - gx))];
    for (let i = 1; i < order.length; i++) lines += `<line class="cst-line" pathLength="1" style="--d:${(d += .12).toFixed(2)}s" x1="${order[i - 1].x.toFixed(1)}" y1="${order[i - 1].y.toFixed(1)}" x2="${order[i].x.toFixed(1)}" y2="${order[i].y.toFixed(1)}"/>`;
    if (n > 1) lines += `<line class="cst-ray" x1="${CX}" y1="${CY}" x2="${pts[0].x.toFixed(1)}" y2="${pts[0].y.toFixed(1)}"/>`;
    pts.forEach(p => {
      const name = val(p.k), col = g === 'color' ? (tintOf(name) || '#e9f6ff') : '#e9f6ff';
      const tip = `${escS(name)} · ${Math.round(p.c.pm * 100)}% твоих вещей`;
      const shape = p.c.pm >= .5
        ? `<path transform="translate(${(p.x - p.s * 1.3).toFixed(1)} ${(p.y - p.s * 1.3).toFixed(1)}) scale(${(p.s * 2.6 / 24).toFixed(3)})" d="${SYMBOLS.sparkle}" fill="${col}"/>`
        : `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(p.s * .6).toFixed(1)}" fill="${col}"/>`;
      stars += `<g class="cst-star" style="--t:${(2 + r() * 2.5).toFixed(2)}s;--d:-${(r() * 3).toFixed(2)}s"><title>${tip}</title>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(p.s * 2.2).toFixed(1)}" fill="${col}" opacity=".12"/>
        <g filter="url(#cst-glow)" ${g === 'color' ? 'stroke="rgba(255,255,255,.7)" stroke-width="1"' : ''}>${shape}</g>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(p.s * 2.4 + 6).toFixed(1)}" fill="transparent"/></g>`;
      labels += `<text class="cst-lbl" x="${p.x.toFixed(1)}" y="${(p.y + p.s + 14).toFixed(1)}">${escS(name)}</text>`;
    });
    // название созвездия — снаружи, дальше от центра
    const minY = Math.min(...pts.map(p => p.y - p.s * 1.3)), mx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    labels += `<text class="cst-name" x="${Math.max(90, Math.min(W - 90, mx)).toFixed(1)}" y="${Math.max(30, minY - 16).toFixed(1)}">${escS(ALL_LABEL[g])}</text>`;
  });

  // центр — ты
  if (n > 1) stars += `<g class="cst-me"><circle cx="${CX}" cy="${CY}" r="26" fill="url(#cst-core)"/><path transform="translate(${CX - 11} ${CY - 11}) scale(.92)" d="${SYMBOLS.sparkle}" fill="#fff" filter="url(#cst-glow)"/><text class="cst-name me" x="${CX}" y="${CY + 40}">я</text></g>`;

  // «не твоё» гаснет у горизонта
  const dim = no.slice(0, 12);
  dim.forEach(([k, c], i) => {
    const r = rnd(k), x = 70 + (i + .5) * (W - 140) / dim.length + (r() - .5) * 20, y = H - 62 + (r() - .5) * 22;
    stars += `<g class="cst-dim"><title>${escS(val(k))} · ${Math.round(c.pn * 100)}% не твоих вещей</title>
      <line x1="${(x - 14).toFixed(1)}" y1="${(y - 10).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(143,169,207,.25)"/>
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.8 + 3 * c.pn).toFixed(1)}" fill="#6f84a8"/>
      <text class="cst-lbl dim" x="${x.toFixed(1)}" y="${(y + 18).toFixed(1)}">${escS(val(k))}</text></g>`;
  });
  if (dim.length) labels += `<text class="cst-name dim start" x="40" y="${H - 104}">гаснет у горизонта: не твоё</text>`;

  el.className = 'panel constel';
  el.innerHTML = `<h3>${sym('sparkle', 18)} Моё созвездие</h3>
    <div class="hint">Каждая звезда — признак, который повторяется в твоих вещах. Чем ярче и крупнее звезда, тем чаще он встречается. Нажми на звезду, чтобы увидеть процент. Небо можно двигать, а приближать — колёсиком мыши или двумя пальцами.</div>
    <div class="cst-view"><svg class="cst" role="img" aria-label="Моё созвездие" preserveAspectRatio="xMidYMid meet">${svg}${lines}${stars}${labels}</svg>
      <div class="cst-zoom"><button type="button" data-z="in" aria-label="Приблизить">+</button><button type="button" data-z="out" aria-label="Отдалить">−</button><button type="button" data-z="home" aria-label="Показать всё небо">⟲</button></div>
    </div>`;

  /* камера: двигать мышью или пальцем, приближать колёсиком, двумя пальцами, двойным щелчком или кнопками */
  const view = el.querySelector('.cst-view'), sv = view.querySelector('svg');
  const cam = { x: CX, y: H / 2, z: 1 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const size = () => { const r = view.getBoundingClientRect(); return [r.width || 1, r.height || 1]; };
  const zFit = () => { const [w, h] = size(); return Math.min(w / W, h / H); };        // всё небо целиком
  const zHome = () => { const [w, h] = size(); return Math.max(zFit(), Math.min(1, w / 400)); }; // на телефоне сразу крупнее
  let zMin = zFit(), zMax = zFit() * 5;
  function apply() {
    const [w, h] = size(), vw = w / cam.z, vh = h / cam.z;
    // небо не уезжает за край: центр камеры держим внутри картинки
    cam.x = vw >= W ? CX : clamp(cam.x, vw / 2, W - vw / 2);
    cam.y = vh >= H ? H / 2 : clamp(cam.y, vh / 2, H - vh / 2);
    sv.setAttribute('viewBox', [cam.x - vw / 2, cam.y - vh / 2, vw, vh].map(v => v.toFixed(1)).join(' '));
    view.classList.toggle('zoomed', cam.z > zFit() * 1.02);
  }
  const toWorld = (px, py) => { const [w, h] = size(); return [cam.x + (px - w / 2) / cam.z, cam.y + (py - h / 2) / cam.z]; };
  function zoomAt(px, py, k) {
    const [wx, wy] = toWorld(px, py), [w, h] = size(), nz = clamp(cam.z * k, zMin, zMax);
    cam.x = wx - (px - w / 2) / nz; cam.y = wy - (py - h / 2) / nz; cam.z = nz; apply();
  }
  let anim = 0;
  function flyTo(x, y, z) {
    cancelAnimationFrame(anim);
    const a = { ...cam }, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - p, 3);
      cam.z = Math.exp(Math.log(a.z) + (Math.log(z) - Math.log(a.z)) * e);
      cam.x = a.x + (x - a.x) * e; cam.y = a.y + (y - a.y) * e; apply();
      if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  const home = (now) => { zMin = zFit(); zMax = zFit() * 5; now ? (Object.assign(cam, { x: CX, y: H / 2, z: zHome() }), apply()) : flyTo(CX, H / 2, zHome()); };
  // пока вкладка скрыта, размер окна неизвестен: начальный вид выставляем, когда небо впервые показано
  let shown = false;
  const ready = () => view.getBoundingClientRect().width > 0;
  if (ready()) { home(true); shown = true; }
  new ResizeObserver(() => {
    if (!ready()) return;
    if (!shown) { shown = true; return home(true); }
    zMin = zFit(); zMax = zFit() * 5; cam.z = clamp(cam.z, zMin, zMax); apply();
  }).observe(view);

  const ptrs = new Map(); let moved = false, pinch = null;
  const local = e => { const r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  view.addEventListener('pointerdown', e => {
    if (e.target.closest('.cst-zoom')) return;
    try { view.setPointerCapture(e.pointerId); } catch (_) {}
    cancelAnimationFrame(anim);
    const [x, y] = local(e); ptrs.set(e.pointerId, { x, y, x0: x, y0: y, target: e.target });
    if (ptrs.size === 1) moved = false;
    view.classList.add('drag');
  });
  view.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const [x, y] = local(e), dx = x - p.x, dy = y - p.y; p.x = x; p.y = y;
    if (Math.hypot(x - p.x0, y - p.y0) > 6) moved = true;
    if (ptrs.size === 1 && moved) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; apply(); }
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (pinch) { zoomAt(mx, my, d / pinch.d); cam.x -= (mx - pinch.mx) / cam.z; cam.y -= (my - pinch.my) / cam.z; apply(); }
      pinch = { d, mx, my }; moved = true;
    }
  });
  const up = e => {
    const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (!ptrs.size) view.classList.remove('drag');
    if (p && !moved && !ptrs.size && e.type === 'pointerup') showTip(document.elementFromPoint(e.clientX, e.clientY) || p.target);
  };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); const [x, y] = local(e); zoomAt(x, y, Math.exp(-e.deltaY * .0018)); }, { passive: false });
  view.addEventListener('dblclick', e => { if (e.target.closest('.cst-zoom')) return; const [x, y] = local(e), [wx, wy] = toWorld(x, y); flyTo(wx, wy, clamp(cam.z * 2, zMin, zMax)); });
  view.querySelector('.cst-zoom').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z === 'home') return home();
    flyTo(cam.x, cam.y, clamp(cam.z * (b.dataset.z === 'in' ? 1.6 : 1 / 1.6), zMin, zMax));
  });

  // подсказка по нажатию на звезду: на телефоне нет наведения
  function showTip(t) {
    view.querySelector('.cst-tip')?.remove();
    const g = t && t.closest && t.closest('.cst-star, .cst-dim'); if (!g) return;
    const tip = document.createElement('div'); tip.className = 'cst-tip';
    tip.textContent = g.querySelector('title').textContent;
    const box = view.getBoundingClientRect(), r = g.getBoundingClientRect();
    tip.style.left = clamp(r.left + r.width / 2 - box.left, 70, box.width - 70) + 'px';
    tip.style.top = Math.max(34, r.top - box.top - 8) + 'px';
    view.append(tip); setTimeout(() => tip.remove(), 2600);
  }
};
