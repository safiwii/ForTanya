(() => {
const C = CONFIG, dev = location.search.includes('dev'); // ?dev — без пароля и таймера, для твоей проверки
const $ = (s, e = document) => e.querySelector(s);
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const app = $('#app');
const store = { get() { try { return JSON.parse(localStorage.getItem('sun') || '[]'); } catch (e) { return []; } }, set(v) { try { localStorage.setItem('sun', JSON.stringify(v)); } catch (e) {} } };
let caught = store.get(), au;

function show(name, build) { app.innerHTML = ''; const s = el('section', 'screen ' + name); app.append(s); build(s); requestAnimationFrame(() => s.classList.add('on')); }
function music() { if (!C.music) return; au = au || new Audio(C.music); au.loop = true; au.volume = .5; au.play().catch(() => {}); }

const item = b => [
  b.title && `<h4>${esc(b.title)}${b.artist ? ' — ' + esc(b.artist) : ''}</h4>`,
  b.text && `<p class="txt">${esc(b.text)}</p>`, b.why && `<p class="txt">${esc(b.why)}</p>`,
  b.photo && `<img src="${esc(b.photo)}" alt="">`,
  b.video && `<video src="${esc(b.video)}" controls playsinline preload="none"></video>`,
  b.audio && `<audio src="${esc(b.audio)}" controls preload="none"></audio>`,
  b.url && `<a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">Открыть</a>`
].filter(Boolean).join('');

function modal(h) {
  const m = el('div', 'modal', `<div class="card"><button class="x" aria-label="Закрыть">×</button>${h}</div>`);
  m.onclick = e => { if (e.target === m || e.target.classList.contains('x')) m.remove(); };
  document.body.append(m); return m;
}

// 1. Замок
function lock() { show('lock', s => {
  s.innerHTML = `<div class="stars"></div><h1>Когда родилось<br>наше солнце?</h1><input id="pw" inputmode="numeric" placeholder="ДД.ММ.ГГГГ" autocomplete="off"><button class="btn" id="go">Открыть</button><p class="err"></p>`;
  const go = () => {
    if (dev || $('#pw').value.replace(/\D/g, '') === C.password) return wait();
    $('.err', s).textContent = 'Не та дата. Попробуй ещё раз ☀';
    s.classList.add('shake'); setTimeout(() => s.classList.remove('shake'), 500);
  };
  $('#go').onclick = go; $('#pw').onkeydown = e => e.key === 'Enter' && go();
}); }

// 2. Ночь и таймер до 00:00
function wait() {
  const t = +new Date(C.unlockAt);
  if (dev || Date.now() >= t) return envelope();
  show('wait', s => {
    s.innerHTML = `<div class="stars"></div><p>Солнце взойдёт через</p><div class="timer"></div><p class="small">Оставь страницу открытой: всё случится ровно в полночь ✨</p>`;
    const f = n => String(n).padStart(2, '0');
    const tick = () => { const d = t - Date.now(); if (d <= 0) { clearInterval(i); return envelope(); }
      const S = Math.floor(d / 1e3);
      $('.timer', s).textContent = `${f(Math.floor(S / 86400))} д  ${f(Math.floor(S % 86400 / 3600))}:${f(Math.floor(S % 3600 / 60))}:${f(S % 60)}`; };
    const i = setInterval(tick, 1000); tick();
  });
}

// 3. Конверт
function envelope() { show('env', s => {
  s.innerHTML = `<div class="stars"></div><div class="envelope"><div class="paper"></div><div class="flap"></div><div class="pocket"></div></div><p class="small">Коснись конверта</p>`;
  $('.envelope', s).onclick = function () { this.classList.add('open'); s.classList.add('burst'); music(); setTimeout(sunrise, 1900); };
}); }

// 4. Восход (он же загрузка)
function sunrise() { show('rise', s => {
  s.innerHTML = `<div class="sun"></div><h2>С днём рождения,<br>${esc(C.name)}</h2><div class="bar"><i></i></div>`;
  setTimeout(letter, 5600);
}); }

// 5. Письмо
function letter() { show('letter', s => {
  s.innerHTML = `<div class="paperc">${C.letter.map((p, i) => `<p style="--i:${i}">${esc(p)}</p>`).join('')}<button class="btn" id="nx" style="--i:${C.letter.length}">Дальше ☀</button></div>`;
  $('#nx').onclick = room;
}); }

// 6. Комната
const OBJ = [['reasons', '☀️', 'Лучи'], ['jar', '🫙', 'Банка'], ['heart', '💛', 'Воспоминания'], ['timeline', '📜', 'Наша история'], ['videos', '🎞', 'Видео'], ['openWhen', '💌', 'Открой, когда…'], ['tickets', '🎟', 'Билеты'], ['collection', '🧺', 'Коллекция'], ['cake', '🎂', 'Торт']];
function room() { show('room', s => {
  s.innerHTML = `<div class="top"><span class="cnt"></span><button class="mute" aria-label="Звук">🔊</button></div><h2>Твоя комната</h2><div class="grid">${OBJ.map(o => `<button data-k="${o[0]}"><b>${o[1]}</b>${o[2]}</button>`).join('')}</div><div class="dim"></div>`;
  s.querySelectorAll('.grid button').forEach(b => b.onclick = () => b.dataset.k === 'cake' ? cake() : panel(b.dataset.k));
  $('.mute', s).onclick = e => { if (au) { au.muted = !au.muted; e.target.textContent = au.muted ? '🔇' : '🔊'; } };
  const n = C.bunnies.length;
  const update = () => { $('.cnt', s).textContent = n ? `☀ ${caught.length} из ${n}` : ''; $('.dim', s).style.opacity = n ? .7 * (1 - caught.length / n) : 0; };
  C.bunnies.forEach((b, i) => {
    if (caught.includes(i)) return;
    const z = el('button', 'bunny'); z.setAttribute('aria-label', 'Солнечный зайчик');
    z.style.cssText = `left:${8 + Math.random() * 78}%;top:${14 + Math.random() * 68}%;animation-delay:${-Math.random() * 8}s`;
    z.onclick = () => { caught.push(i); store.set(caught); z.remove(); update(); modal(`<h3>Зайчик от ${esc(b.from)}</h3>${item(b)}`); };
    s.append(z);
  });
  update();
}); }

// 7. Панели
function panel(k) {
  const now = Date.now(), list = (h, a, fn) => modal(`<h3>${h}</h3>${a.map(fn).join('')}`), mem = x => `<div class="mem">${x}</div>`;
  const P = {
    reasons: () => { const m = modal(`<h3>Почему ты — солнце</h3><div class="sunr"></div><p class="txt out">Коснись луча</p>`), n = C.reasons.length;
      C.reasons.forEach((t, i) => { const a = i / n * 2 * Math.PI - Math.PI / 2, b = el('button', 'ray', i + 1);
        b.style.cssText = `left:${50 + 42 * Math.cos(a)}%;top:${50 + 42 * Math.sin(a)}%`;
        b.onclick = () => { $('.out', m).textContent = t; b.classList.add('lit'); }; $('.sunr', m).append(b); }); },
    jar: () => { const m = modal(`<h3>Банка со звёздочками</h3><div class="jar"></div><div class="out"></div>`);
      C.notes.forEach(n => { const b = el('button', 'star', '★');
        b.style.cssText = `color:${n.color || '#ffb703'};left:${8 + Math.random() * 74}%;top:${6 + Math.random() * 72}%;transform:rotate(${Math.random() * 60 - 30}deg)`;
        b.onclick = () => { b.classList.add('lit'); $('.out', m).innerHTML = `<div class="note">${item({ text: n.text })}<small>— ${esc(n.from)}</small></div>`; };
        $('.jar', m).append(b); }); },
    heart: () => list('Уголок воспоминаний', C.memories, b => mem(item(b))),
    timeline: () => list('Наша история', C.timeline, t => mem(`<small>${esc(t.date)}</small>${item(t)}`)),
    videos: () => list('Видео', C.videos, b => mem(item(b))),
    openWhen: () => { const m = modal(`<h3>Открой, когда…</h3><div class="env">${C.openWhen.map((o, i) => { const lk = !dev && o.unlockAt && now < +new Date(o.unlockAt);
        return `<button data-i="${i}" ${lk ? 'disabled' : ''}>${lk ? '🔒' : o.icon || '💌'} ${esc(o.title)}</button>`; }).join('')}</div>`);
      m.querySelectorAll('.env button').forEach(b => b.onclick = () => { const o = C.openWhen[b.dataset.i]; modal(`<h3>${esc(o.title)}</h3>${item(o)}`); }); },
    tickets: () => list('Солнечные билеты', C.tickets, t => `<div class="ticket">🎟 ${esc(t)}</div>`),
    collection: () => modal(`<h3>Коллекция солнца</h3>${caught.length ? caught.map(i => mem(`<small>от ${esc(C.bunnies[i].from)}</small>${item(C.bunnies[i])}`)).join('') : '<p class="txt">Лови солнечных зайчиков в комнате ✨</p>'}`)
  };
  P[k]();
}

// 8. Финал
function cake() { show('cake', s => {
  s.innerHTML = `<div class="stars"></div><div class="cakeb"><div class="flame"></div><div class="candle"></div><div class="cl l2"></div><div class="cl l1"></div></div><p class="small">Загадай желание и коснись свечи</p><h2 class="fin"></h2>`;
  $('.cakeb', s).onclick = () => {
    s.classList.add('wish'); $('.fin', s).textContent = C.finalPhrase; $('.small', s).textContent = '';
    C.notes.forEach((n, i) => { const f = el('i', 'fly', '★'); f.style.cssText = `color:${n.color || '#ffb703'};left:${6 + i * 88 / Math.max(1, C.notes.length)}%;animation-delay:${i * .25}s`; s.append(f); });
    setTimeout(() => { $('.small', s).innerHTML = '<button class="btn" id="bk">В комнату</button>'; $('#bk').onclick = room; }, 4500);
  };
}); }

lock();
})();
