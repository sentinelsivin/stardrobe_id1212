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
    <div class="hint">Каждая звезда — признак, который повторяется в твоих вещах. Чем ярче и крупнее звезда, тем чаще он встречается. Наведи на звезду или нажми на неё, чтобы увидеть процент.</div>
    <div class="cst-scroll"><svg viewBox="0 0 ${W} ${H}" class="cst" role="img" aria-label="Моё созвездие">${svg}${lines}${stars}${labels}</svg></div><div class="cst-swipe">листай небо в сторону →</div>`;
  // подсказка по нажатию: на телефоне нет наведения
  el.onclick = e => {
    el.querySelector('.cst-tip')?.remove();
    const g = e.target.closest('.cst-star, .cst-dim'); if (!g) return;
    const tip = document.createElement('div'); tip.className = 'cst-tip';
    tip.textContent = g.querySelector('title').textContent;
    const box = el.getBoundingClientRect(), r = g.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(box.width - 8, r.left + r.width / 2 - box.left)) + 'px';
    tip.style.top = (r.top - box.top - 8) + 'px';
    el.append(tip); setTimeout(() => tip.remove(), 2600);
  };
};
