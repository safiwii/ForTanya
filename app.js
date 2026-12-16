(() => {
const C = CONFIG, dev = location.search.includes('dev') || !!window.DEMO, R = document.documentElement; // demo.html и ?dev: без пароля и таймера
const $ = (s, e = document) => e.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const J = ['#e0245e', '#ffb020', '#12b886', '#3a6bff', '#9b51e0', '#19c3d6', '#ff6b4a'], N = 25;
const ld = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }, sv = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let caught = ld('sun'), seen = ld('sunv'), au; const app = $('#app');
const P = (r, a) => (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1);
const who = o => (C.people || []).find(p => p.id === o.who) || {};
const nm = o => o.from || who(o).name || '';
const col = (o, i) => who(o).color || o.color || J[i % 7];
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.500 5.800 21l1.400-7L2 9.300l7-.8z" fill="currentColor"/></svg>';

// Витражное солнце: 25 стёкол. Погасшие — только свинцовый рисунок, зажжённые светятся.
function glass() {
  const T = Math.PI / 6, p = ['<circle class="pc" cx="100" cy="100" r="20" fill="#ffcf5a"/>'];
  for (let i = 0; i < 12; i++) { const a = i * T - Math.PI / 2, b = a + T;
    p.push(`<path class="pc" fill="${J[i % 7]}" d="M${P(26, a)}L${P(54, a)}A54 54 0 0 1 ${P(54, b)}L${P(26, b)}A26 26 0 0 0 ${P(26, a)}Z"/>`);
    p.push(`<path class="pc" fill="${i % 2 ? '#ff8a4a' : '#ffcf5a'}" d="M${P(58, a + .05)}L${P(97, a + T / 2)}L${P(58, b - .05)}Z"/>`); }
  return `<svg class="glass" viewBox="0 0 200 200" aria-hidden="true">${p.join('')}</svg>`;
}
const light = (g, n, gap = 0) => { [...g.querySelectorAll('.pc')].forEach((p, i) => { p.style.transitionDelay = (i < n ? i * gap : 0) + 's'; p.classList.toggle('lit', i < n); }); R.style.setProperty('--lit', n / N); };
const rays = n => { let p = ''; const T = 2 * Math.PI / n;
  for (let i = 0; i < n; i++) { const a = i * T - Math.PI / 2, b = a + T; p += `<path class="ray" data-i="${i}" fill="${J[i % 7]}" d="M${P(30, a + .02)}L${P(95, a + T / 2)}L${P(30, b - .02)}Z"/>`; }
  return `<svg class="glass sm" viewBox="0 0 200 200"><circle cx="100" cy="100" r="24" fill="#ffcf5a"/>${p}</svg>`; };

const IC = {
  reasons: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  jar: '<path d="M8 3h8M9 3v2M15 3v2M7 8c0-2 1-3 2-3h6c1 0 2 1 2 3v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M12 11l1 2 2 .3-1.500 1.500.4 2.200-1.900-1-1.900 1 .4-2.200L9 13.300l2-.3z"/>',
  heart: '<path d="M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10z"/>',
  timeline: '<path d="M6 4h11v14a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2zM9 8h5M9 12h5"/>',
  videos: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
  openWhen: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  tickets: '<path d="M4 8h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 8v10" stroke-dasharray="1.500 2"/>',
  collection: '<path d="M12 3l1.600 5.400L19 10l-5.400 1.600L12 17l-1.600-5.400L5 10l5.400-1.600z"/>',
  cake: '<path d="M5 20h14v-6H5zM7 14v-3h10v3M12 11V8"/><path d="M12 3c1 1 1 2 0 3-1-1-1-2 0-3z"/>'
};
const OBJ = [['reasons', 'Лучи'], ['jar', 'Банка'], ['heart', 'Воспоминания'], ['timeline', 'Наша история'], ['videos', 'Видео'], ['openWhen', 'Открой, когда'], ['tickets', 'Билеты'], ['collection', 'Коллекция'], ['cake', 'Торт']];

function show(name, build) { app.innerHTML = ''; const s = el('section', 'screen ' + name); app.append(s); build(s); requestAnimationFrame(() => s.classList.add('on')); }
function music() { if (!C.music) return; au = au || new Audio(C.music); au.loop = true; au.volume = .5; au.play().catch(() => {}); }
const item = b => [
  b.title && `<h4>${esc(b.title)}${b.artist ? ' · ' + esc(b.artist) : ''}</h4>`,
  b.text && `<p class="txt">${esc(b.text)}</p>`, b.why && `<p class="txt">${esc(b.why)}</p>`,
  b.photo && `<img src="${esc(b.photo)}" alt="">`,
  b.video && `<video src="${esc(b.video)}" controls playsinline preload="none"></video>`,
  b.audio && `<audio src="${esc(b.audio)}" controls preload="none"></audio>`,
  b.url && `<a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">Открыть</a>`].filter(Boolean).join('');
function modal(h) {
  const m = el('div', 'modal', `<div class="card"><button class="x" aria-label="Закрыть">×</button>${h}</div>`);
  m.onclick = e => { if (e.target === m || e.target.classList.contains('x')) m.remove(); };
  document.body.append(m); return m;
}

function lock() { show('lock', s => {
  s.innerHTML = glass() + `<h1>Когда родилось<br>наше солнце?</h1><input id="pw" inputmode="numeric" maxlength="5" placeholder="дд.мм" autocomplete="off"><button class="btn" id="go">Войти</button><p class="err"></p>`;
  const g = $('.glass', s); let bad = 0; const go = () => {
    if (dev || $('#pw').value.replace(/\D/g, '') === C.password) { light(g, 1); setTimeout(wait, 1200); return; }
    $('.err', s).innerHTML = 'Не та дата. Попробуй ещё раз' + (++bad >= 3 ? '<br><small>День и месяц цифрами</small>' : ''); s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 500); };
  $('#pw').oninput = e => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + '.' + d.slice(2) : d; };
  $('#go').onclick = go; $('#pw').onkeydown = e => { if (e.key === 'Enter') go(); };
}); }

function wait() {
  const t = +new Date(C.unlockAt); if (dev || !C.timer || Date.now() >= t) return envelope();
  show('wait', s => {
    s.innerHTML = glass() + `<p class="small">до восхода</p><div class="timer">${['дн', 'ч', 'мин', 'сек'].map(u => `<div><b>00</b><i>${u}</i></div>`).join('')}</div><p class="small">Оставь страницу открытой: всё начнётся ровно в полночь</p>`;
    light($('.glass', s), 1); $('.glass', s).classList.add('breath');
    const f = n => String(n).padStart(2, '0'), b = s.querySelectorAll('.timer b');
    const tick = () => { const d = t - Date.now(); if (d <= 0) { clearInterval(i); return envelope(); } const S = Math.floor(d / 1e3);
      [Math.floor(S / 86400), Math.floor(S % 86400 / 3600), Math.floor(S % 3600 / 60), S % 60].forEach((v, k) => b[k].textContent = f(v)); };
    const i = setInterval(tick, 1000); tick();
  });
}

function envelope() { show('envs', s => {
  s.innerHTML = `<div class="env"><div class="beam"></div><div class="flap"></div><button class="seal" aria-label="Открыть конверт"><svg viewBox="0 0 24 24">${IC.reasons}</svg></button></div><p class="small">сломай печать</p>`;
  $('.seal', s).onclick = () => { $('.env', s).classList.add('open'); music(); navigator.vibrate?.(40); setTimeout(sunrise, 2300); };
}); }

function sunrise() { show('rise', s => {
  s.innerHTML = glass() + `<h2>С днём рождения,<br>${esc(C.name)}</h2>`;
  const g = $('.glass', s); requestAnimationFrame(() => requestAnimationFrame(() => light(g, N, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .2)));
  setTimeout(letter, 7200);
}); }

function letter() { show('letter', s => {
  s.innerHTML = `<div class="lt">${C.letter.map((p, i) => `<p style="--i:${i}">${esc(p)}</p>`).join('')}${C.letterSign ? `<p class="sign" style="--i:${C.letter.length}">${esc(C.letterSign)}</p>` : ''}${C.letterVoice ? `<button class="btn ghost" id="vc" style="--i:${C.letter.length + 1}">Послушать</button>` : ''}<button class="btn" id="nx" style="--i:${C.letter.length + 2}">Войти в комнату</button></div>`;
  const v = C.letterVoice ? new Audio(C.letterVoice) : null, vb = $('#vc'), vol = x => { if (au) au.volume = x; };
  if (v) { vb.onclick = () => { if (v.paused) { v.play(); vb.textContent = 'Пауза'; vol(.3); } else { v.pause(); vb.textContent = 'Послушать'; vol(.5); } }; v.onended = () => { vb.textContent = 'Послушать'; vol(.5); }; }
  $('#nx').onclick = () => { if (v) { v.pause(); vol(.5); } room(); };
}); }

function room() { show('room', s => {
  const n = C.bunnies.length, lt = () => n ? Math.min(N, 1 + Math.round((N - 1) * caught.length / n)) : N;
  s.innerHTML = glass() + `<p class="cnt"></p><div class="grid">${OBJ.map((o, i) => `<button class="arch${seen.includes(o[0]) ? ' seen' : ''}" data-k="${o[0]}" style="--c:${J[i % 7]}"><svg viewBox="0 0 24 24">${IC[o[0]]}</svg><span>${o[1]}</span></button>`).join('')}</div><button class="mute" aria-label="Звук">♪</button>`;
  const g = $('.glass', s), cnt = () => $('.cnt', s).textContent = n ? `поймано ${caught.length} из ${n}` : '';
  light(g, lt(), .06); cnt();
  s.querySelectorAll('.arch').forEach(b => b.onclick = () => b.dataset.k === 'cake' ? cake() : panel(b.dataset.k));
  $('.mute', s).onclick = e => { if (au) { au.muted = !au.muted; e.target.style.opacity = au.muted ? .4 : 1; } };
  C.bunnies.forEach((b, i) => { if (caught.includes(i)) return;
    const z = el('button', 'bunny'); z.setAttribute('aria-label', 'Солнечный зайчик');
    z.style.cssText = `--c:${col(b, i)};left:${6 + Math.random() * 80}%;top:${40 + Math.random() * 50}%;animation-delay:${-Math.random() * 9}s`;
    z.onclick = () => { caught.push(i); sv('sun', caught); z.remove(); light(g, lt()); cnt(); navigator.vibrate?.(30); modal(`<h3>Зайчик от ${esc(nm(b))}</h3>${item(b)}`); };
    s.append(z); });
}); }

function panel(k) {
  if (!seen.includes(k)) { seen.push(k); sv('sunv', seen); $(`[data-k=${k}]`)?.classList.add('seen'); }
  const now = Date.now(), mem = x => `<div class="mem">${x}</div>`, list = (h, a, f) => modal(`<h3>${h}</h3>${a.map(f).join('')}`);
  const X = {
    reasons: () => { const m = modal(`<h3>Почему ты — солнце</h3>${rays(C.reasons.length)}<p class="txt out">Коснись луча</p>`);
      m.querySelectorAll('.ray').forEach(r => r.onclick = () => { r.classList.add('lit'); $('.out', m).textContent = C.reasons[r.dataset.i]; }); },
    jar: () => { const m = modal(`<h3>Банка со звёздочками</h3><div class="jar"></div><div class="out"></div>`);
      C.notes.forEach((n, i) => { const b = el('button', 'star', STAR);
        b.style.cssText = `color:${col(n, i)};left:${10 + Math.random() * 66}%;top:${16 + Math.random() * 66}%;transform:rotate(${Math.random() * 70 - 35}deg)`;
        b.onclick = () => { b.classList.add('lit'); $('.out', m).innerHTML = `<div class="note">${item({ text: n.text })}<small>${esc(nm(n))}</small></div>`; };
        $('.jar', m).append(b); }); },
    heart: () => list('Уголок воспоминаний', C.memories, b => mem(item(b))),
    timeline: () => list('Наша история', C.timeline, t => mem(`<small>${esc(t.date)}</small>${item(t)}`)),
    videos: () => list('Видео', C.videos, b => mem(item(b))),
    openWhen: () => { const m = modal(`<h3>Открой, когда…</h3><div class="envl">${C.openWhen.map((o, i) => { const lk = !dev && o.unlockAt && now < +new Date(o.unlockAt);
        return `<button data-i="${i}" ${lk ? 'disabled' : ''}>${lk ? 'откроется позже · ' : ''}${esc(o.title)}</button>`; }).join('')}</div>`);
      m.querySelectorAll('.envl button').forEach(b => b.onclick = () => { const o = C.openWhen[b.dataset.i]; modal(`<h3>${esc(o.title)}</h3>${item(o)}`); }); },
    tickets: () => list('Солнечные билеты', C.tickets, t => `<div class="ticket">${esc(t)}</div>`),
    collection: () => modal(`<h3>Коллекция солнца</h3>${caught.length ? caught.map(i => mem(`<small>от ${esc(nm(C.bunnies[i]))}</small>${item(C.bunnies[i])}`)).join('') : '<p class="txt">Лови солнечных зайчиков в комнате.</p>'}`)
  };
  X[k]();
}

function cake() { show('cake', s => {
  s.innerHTML = glass() + `<div class="cakeb"><i class="flame"></i><i class="candle"></i><i class="cl l2"></i><i class="cl l1"></i></div><p class="small">загадай желание и коснись свечи</p><h2 class="fin"></h2>`;
  const g = $('.glass', s); light(g, 1);
  $('.cakeb', s).onclick = () => { s.classList.add('wish'); light(g, N, .14); navigator.vibrate?.(60);
    $('.fin', s).textContent = C.finalPhrase; $('.small', s).textContent = '';
    C.notes.forEach((n, i) => { const f = el('i', 'fly', STAR); f.style.cssText = `color:${col(n, i)};left:${6 + i * 88 / Math.max(1, C.notes.length)}%;animation-delay:${i * .25}s`; s.append(f); });
    setTimeout(() => { $('.small', s).innerHTML = '<button class="btn" id="bk">Вернуться в комнату</button>'; $('#bk').onclick = room; }, 6000); };
}); }

// Проверка заполнения (только в демо)
function check() {
  const cnt = v => typeof v === 'string' ? +v.includes('[заполни]') : v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + cnt(x), 0) : 0;
  const T = { name: 'Имя', password: 'Пароль', unlockAt: 'Время открытия', music: 'Фоновая музыка', letter: 'Письмо', letterSign: 'Подпись', letterVoice: 'Голосовое', reasons: 'Причины (лучи)', people: 'Люди', notes: 'Банка', memories: 'Воспоминания', timeline: 'История', videos: 'Видео', openWhen: 'Открой, когда', tickets: 'Билеты', bunnies: 'Зайчики' };
  const rows = Object.keys(T).map(k => { const v = C[k], n = cnt(v), len = Array.isArray(v) ? v.length : (v ? 1 : 0);
    return `<div class="mem"><b>${T[k]}</b> <small>${Array.isArray(v) ? v.length + ' шт. · ' : ''}${!len ? 'не заполнено' : n ? 'заглушек: ' + n : 'готово'}</small></div>`; }).join('');
  modal(`<h3>Что осталось заполнить</h3>${!C.timer ? '<p class="txt">Таймер выключен. Перед вручением поставь timer: true.</p>' : ''}${C.reasons.length !== C.age ? `<p class="txt">Лучей должно быть ${C.age}, сейчас ${C.reasons.length}.</p>` : ''}${rows}`);
}

// Детали: свет под пальцем, золотая пыль, пометка демо
const pg = el('div', 'pg'); document.body.append(pg);
addEventListener('pointermove', e => { pg.style.transform = `translate(${e.clientX - 140}px,${e.clientY - 140}px)`; pg.style.opacity = 1; });
for (let i = 0; i < 22; i++) { const m = el('i', 'mote'); m.style.cssText = `left:${Math.random() * 100}%;animation-duration:${14 + Math.random() * 16}s;animation-delay:${-Math.random() * 20}s;--s:${1 + Math.random() * 2.500}px`; document.body.append(m); }
if (window.DEMO) { document.body.append(el('div', 'demo', 'демо')); const c = el('button', 'chk', 'проверка'); c.onclick = check; document.body.append(c); }
lock();
})();
