// Оболочка: общие события и загрузка модулей. Каждый модуль живёт в modules/<имя>/ со своим кодом и стилем.
(() => {
  const C = CONFIG, bus = {};
  window.Gift = {
    C, dev: location.search.includes('dev') || !!window.DEMO,
    on: (e, f) => (bus[e] = bus[e] || []).push(f),
    emit: (e, d) => (bus[e] || []).forEach(f => f(d)),
    load(name) {   // ищем файлы модуля в modules/<имя>/, а если там нет, в корне
      return new Promise((res, rej) => {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `modules/${name}/${name}.css`;
        l.onerror = () => { l.onerror = null; l.href = `${name}.css`; }; document.head.append(l);
        const js = (p, alt) => { const s = document.createElement('script'); s.src = p; s.onload = res;
          s.onerror = () => { s.remove(); alt ? js(alt) : rej(new Error(`modules/${name}/${name}.js`)); }; document.body.append(s); };
        js(`modules/${name}/${name}.js`, `${name}.js`);
      });
    }
  };
  Gift.on('door:opened', () => {   // дальше будет блок 2: загрузка-восход
    document.getElementById('app').innerHTML = '<div class="stub"><div>Дверь открыта<small>Дальше: загрузка-восход (блок 2)</small></div></div>';
  });
  const fail = m => { document.getElementById('app').innerHTML = `<div class="stub"><div>${m}<small>Открой check.html: он покажет, чего не хватает</small></div></div>`; };
  Gift.load('door').catch(e => fail(`Не найден файл ${e.message}`));
})();
