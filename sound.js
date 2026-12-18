// Звук, сделанный кодом (файлы не нужны). Позже сюда переедет твой звуковой движок из прежнего сайта.
const Snd = (() => {
  let c, muted = false, wind;
  const ctx = () => { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; c = new A(); } if (c.state === 'suspended') c.resume(); return c; };
  const tone = (f, at, d, v, type = 'sine') => { const x = ctx(); if (!x || muted) return; const o = x.createOscillator(), g = x.createGain(), t = x.currentTime + at;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(x.destination); o.start(t); o.stop(t + d + .05); };
  const noiseBuf = x => { const b = x.createBuffer(1, x.sampleRate * 2, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  const sweep = (d, f0, f1, v) => { const x = ctx(); if (!x || muted) return; const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), t = x.currentTime;
    s.buffer = noiseBuf(x); f.type = 'bandpass'; f.Q.value = 6; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); s.connect(f).connect(g).connect(x.destination); s.start(t); s.stop(t + d); };
  return {
    init: ctx, mute: v => { muted = v; if (wind) wind.gain.value = v ? 0 : .035; },
    key: () => tone(850 + Math.random() * 250, 0, .06, .04, 'triangle'),
    err: () => tone(170, 0, .3, .07, 'sawtooth'),
    lock: () => { tone(520, 0, .09, .07, 'square'); tone(330, .1, .12, .06, 'square'); },
    creak: () => sweep(1.6, 260, 900, .16),
    chime: () => [1318, 1568, 1976].forEach((f, i) => tone(f, i * .13, 1.4, .05)),
    wind: () => { const x = ctx(); if (!x || wind) return; const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain();
      s.buffer = noiseBuf(x); s.loop = true; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = muted ? 0 : .035; s.connect(f).connect(g).connect(x.destination); s.start(); wind = g; }
  };
})();
