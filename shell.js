// Оболочка: общие события и загрузка модулей. Каждый модуль живёт в modules/<имя>/ со своим кодом и стилем.
(() => {
  const C = CONFIG, bus = {};
  window.Gift = {
    C, dev: location.search.includes('dev') || !!window.DEMO,
    on: (e, f) => (bus[e] = bus[e] || []).push(f),
    emit: (e, d) => (bus[e] || []).forEach(f => f(d)),
    load(name) {
      return new Promise((res, rej) => {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `modules/${name}/${name}.css`; document.head.append(l);
        const s = document.createElement('script'); s.src = `modules/${name}/${name}.js`; s.onload = res; s.onerror = () => rej(new Error(`modules/${name}/${name}.js`)); document.body.append(s);
      });
    }
  };
  Gift.on('door:opened', () => {   // дальше будет блок 2: загрузка-восход
    document.getElementById('app').innerHTML = '<div class="stub"><div>Дверь открыта<small>Дальше: загрузка-восход (блок 2)</small></div></div>';
  });
  const fail = m => { document.getElementById('app').innerHTML = `<div class="stub"><div>${m}<small>Открой check.html: он покажет, чего не хватает</small></div></div>`; };
  Gift.load('door').catch(e => fail(`Не найден файл ${e.message}`));
})();
