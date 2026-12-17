// Модуль «Дверь и пароль»: зимний ночной порог, имя на двери, кодовая панель (день и месяц).
(() => {
  const G = Gift, C = G.C, app = document.getElementById('app');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const LANT = `<svg class="lantern" viewBox="0 0 70 130"><defs><radialGradient id="lg" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff6d0"/><stop offset=".6" stop-color="#ffc25a"/><stop offset="1" stop-color="#d9831f"/></radialGradient></defs><path d="M66 58H42" stroke="#0a0705" stroke-width="4"/><path d="M30 3l13 15H17z" fill="#0a0705"/><circle cx="30" cy="5" r="2.5" fill="#0a0705"/><path d="M19 19h22l4 58H15z" fill="url(#lg)" stroke="#0a0705" stroke-width="3"/><path d="M30 19v58M17 48h26" stroke="#0a0705" stroke-width="1.6"/><path d="M13 77h34l-5 9H18z" fill="#0a0705"/><path d="M30 86v8" stroke="#0a0705" stroke-width="3"/></svg>`;
  const BR = ['M330 30C270 50 230 38 180 78C140 108 100 112 40 150', 'M255 44C250 90 228 112 205 150', 'M200 70C205 110 190 140 168 178', 'M150 98C130 90 100 96 70 84', 'M110 112C100 140 80 160 50 176'];
  const TREE = `<svg class="tree" viewBox="0 0 320 210"><g fill="none" stroke-linecap="round">${BR.map((d, i) => `<path d="${d}" stroke="#090605" stroke-width="${[6, 3.6, 3.2, 3, 2.6][i]}"/>`).join('')}<path d="M205 150l-18 22M205 150l10 26M168 178l-14 18M70 84l-20-10" stroke="#090605" stroke-width="2"/>${BR.map(d => `<path d="${d}" transform="translate(0 -3)" stroke="#d9e1ee" stroke-width="2" stroke-dasharray="24 16 10 10" opacity=".85"/>`).join('')}</g>${[[187, 172], [215, 176], [168, 178], [154, 196], [50, 176], [70, 84], [205, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#7e1b25"/><circle cx="${x - 1.2}" cy="${y - 1.4}" r="1.4" fill="#d4545c" opacity=".8"/>`).join('')}</svg>`;
  const DRIFT = `<svg class="drift" viewBox="0 0 400 100" preserveAspectRatio="none"><defs><linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6b84"/><stop offset="1" stop-color="#0d1320"/></linearGradient></defs><path d="M0 58C60 28 120 50 190 40S330 20 400 45V100H0Z" fill="url(#sn)"/><path d="M0 80C80 55 150 75 230 62S350 55 400 70V100H0Z" fill="#0b101b" opacity=".9"/></svg>`;
  const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'сброс', 0, '←'];
  const name = C.nameEn || C.name;

  app.innerHTML = `<div class="door-root"><div class="scene"><div class="stage">
    <div class="wall"></div><div class="plaster"></div><div class="soffit"></div>
    <div class="frame"><div class="inside"></div><div class="d3"><div class="leaf"><i class="pn p1"></i><i class="pn p2"></i><i class="pn p3"></i><b class="plate">${name}</b><u class="knob"></u><s class="key"></s></div></div></div>
    <div class="win"><i class="h1"></i><i class="h2"></i><i class="v"></i><i class="coat"></i><i class="plant"></i></div>
    <div class="mat"></div><div class="bench"></div>
    ${DRIFT}<div class="warmsnow"></div>${LANT}<div class="glow"></div><div class="shaft s1"></div><div class="shaft s2"></div>${TREE}
  </div><canvas class="snow"></canvas><div class="vig"></div></div>
  <div class="ui"><p class="q">Когда родилось наше солнце?</p><div class="slots"><i></i><i></i><b>.</b><i></i><i></i></div><p class="hint"></p>
  <div class="pad">${KEYS.map(k => `<button data-k="${k}"${typeof k === 'string' && k.length > 1 ? ' class="sm"' : ''}>${k}</button>`).join('')}</div></div><div class="flood"></div></div>`;

  const root = $('.door-root'), hint = $('.hint'), slots = $$('.slots i');
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('on')));

  // Снег
  const cv = $('.snow'), x = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H; const dpr = Math.min(devicePixelRatio || 1, 2);
  const fit = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); addEventListener('resize', fit);
  const F = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), r: .5 + Math.random() * 2.1, s: .08 + Math.random() * .35, p: Math.random() * 6.28 }));
  (function loop(t) { x.clearRect(0, 0, W, H);
    F.forEach(f => { if (!still) { f.y += f.s / 400; f.x += Math.sin(t / 1800 + f.p) / 2500; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } }
      x.beginPath(); x.arc(f.x * W, f.y * H, f.r, 0, 6.28); x.fillStyle = `rgba(255,243,220,${.25 + f.r / 4})`; x.fill(); });
    if (!still) requestAnimationFrame(loop); })(0);
  Snd.wind;

  // Код
  let code = '', bad = 0, locked = false;
  const draw = () => slots.forEach((s, i) => { s.textContent = code[i] || ''; s.classList.toggle('on', i === code.length); });
  draw();
  $('.pad').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || locked) return; Snd.init(); Snd.wind();
    const k = b.dataset.k; navigator.vibrate?.(15); Snd.key();
    if (k === 'сброс') code = ''; else if (k === '←') code = code.slice(0, -1); else if (code.length < 4) code += k;
    draw(); hint.textContent = ''; if (code.length === 4) { locked = true; setTimeout(check, 280); } });

  function check() { if (G.dev || code === C.password) return success(); wrong(); }
  function wrong() {
    Snd.err(); navigator.vibrate?.([30, 40, 30]); root.classList.add('shake'); bad++;
    hint.textContent = bad >= 3 ? 'День и месяц цифрами' : 'Не та дата. Попробуй ещё раз';
    [3, 2, 1, 0].forEach((n, i) => setTimeout(() => { code = code.slice(0, n); draw(); }, 140 * (i + 1)));
    setTimeout(() => { root.classList.remove('shake'); locked = false; }, 800);
  }
  function success() {
    Snd.lock(); $('.key').classList.add('lit'); navigator.vibrate?.(40);
    const t = +new Date(C.unlockAt);
    if (C.timer && !G.dev && Date.now() < t) {           // до полуночи дверь закрыта; полные часы с отсчётом появятся в блоке 18
      root.classList.add('waiting'); const f = n => String(n).padStart(2, '0');
      const tick = () => { const d = t - Date.now(); if (d <= 0) { clearInterval(iv); hint.textContent = ''; return open(); }
        const S = Math.floor(d / 1e3); hint.textContent = `Дверь откроется в полночь · ${f(Math.floor(d / 36e5))}:${f(Math.floor(S % 3600 / 60))}:${f(S % 60)}`; };
      const iv = setInterval(tick, 1000); tick(); return;
    }
    setTimeout(open, 700);
  }
  function open() { root.classList.add('open'); Snd.creak(); setTimeout(Snd.chime, 1100); setTimeout(() => G.emit('door:opened'), 4300); }
})();
