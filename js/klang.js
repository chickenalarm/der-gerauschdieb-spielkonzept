// Alle Töne werden live erzeugt, es gibt keine Audiodateien.
const Klang = (() => {
  let ac = null, haupt, effekte, musik, hallEin, rausch, wasser, feuer, wind, stumm = false;

  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    haupt = ac.createGain(); haupt.gain.value = stumm ? 0 : .8;
    const begrenzer = ac.createDynamicsCompressor();
    begrenzer.threshold.value = -14; begrenzer.ratio.value = 6;
    haupt.connect(begrenzer).connect(ac.destination);
    effekte = ac.createGain(); effekte.connect(haupt);
    musik = ac.createGain(); musik.connect(haupt);

    rausch = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = rausch.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // Hall: abklingendes Rauschen als Raumantwort
    const n = ac.sampleRate * 2.4 | 0, raum = ac.createBuffer(2, n, ac.sampleRate);
    for (let k = 0; k < 2; k++) {
      const r = raum.getChannelData(k);
      for (let i = 0; i < n; i++) r[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
    }
    hallEin = ac.createConvolver(); hallEin.buffer = raum;
    const hallAus = ac.createGain(); hallAus.gain.value = .32;
    hallEin.connect(hallAus).connect(haupt);
    effekte.connect(hallEin); musik.connect(hallEin);

    wasser = dauer(620, .9, 'bandpass');
    feuer = dauer(240, .6, 'lowpass');
    wind = dauer(210, .7, 'lowpass');
    wind.gain.value = .035;
  }

  function dauer(hz, q, art) {
    const s = ac.createBufferSource(); s.buffer = rausch; s.loop = true;
    const f = ac.createBiquadFilter(); f.type = art; f.frequency.value = hz; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = 0;
    s.connect(f).connect(g).connect(effekte); s.start();
    return g;
  }

  // Ausgang mit Lautstärke und Richtung für einen einzelnen Laut
  function ziel(vol, pan) {
    const g = ac.createGain(); g.gain.value = vol;
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      g.connect(p).connect(effekte);
    } else g.connect(effekte);
    return g;
  }
  function sinus(aus, t, hz, hz2, dauer, vol, form = 'sine', an = .004) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = form; o.frequency.setValueAtTime(hz, t);
    if (hz2) o.frequency.exponentialRampToValueAtTime(hz2, t + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + an);
    g.gain.exponentialRampToValueAtTime(.0004, t + dauer);
    o.connect(g).connect(aus); o.start(t); o.stop(t + dauer + .03);
  }
  function stoss(aus, t, hz, q, dauer, vol, art = 'bandpass', hz2 = 0, an = .003) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = rausch; f.type = art; f.Q.value = q; f.frequency.setValueAtTime(hz, t);
    if (hz2) f.frequency.exponentialRampToValueAtTime(hz2, t + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + an);
    g.gain.exponentialRampToValueAtTime(.0004, t + dauer);
    s.connect(f).connect(g).connect(aus); s.start(t, Math.random()); s.stop(t + dauer + .03);
  }

  let tackt = 0;
  const LAUTE = {
    plaetschern(a, t) { for (let i = 0; i < 7; i++) { const s = t + i * .05 + Math.random() * .06, h = 380 + Math.random() * 520; sinus(a, s, h, h * 1.9, .09, .22); } stoss(a, t, 900, .8, .4, .25, 'bandpass', 500, .05); },
    klirren(a, t) { [1, 1.47, 1.93, 2.56, 3.21, 4.1].forEach((m, i) => sinus(a, t + i * .012, 1980 * m * (1 + Math.random() * .02), 0, .75 - i * .09, .11)); stoss(a, t, 5200, .7, .1, .3, 'highpass'); },
    bellen(a, t) {
      for (const s of [0, .23]) {
        const f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter();
        f.type = 'bandpass'; f.frequency.value = 760; f.Q.value = 1.6; f2.type = 'lowpass'; f2.frequency.value = 2400;
        f.connect(f2).connect(a);
        sinus(f, t + s, 330, 150, .15, 1.5, 'sawtooth', .012); stoss(f, t + s, 900, .7, .12, .8);
      }
    },
    schnarchen(a, t) {
      const f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = .5; l.type = 'sawtooth'; l.frequency.value = 24; lg.gain.value = .5;
      l.connect(lg).connect(g.gain); f.connect(g).connect(a); l.start(t); l.stop(t + 1.1);
      sinus(f, t, 86, 118, .95, .9, 'sawtooth', .35); stoss(f, t, 500, .6, .95, 1, 'bandpass', 800, .4);
      sinus(a, t + 1.15, 720, 420, .5, .05, 'sine', .15);
    },
    schritte(a, t) { for (const s of [0, .26]) { sinus(a, t + s, 120, 55, .09, .55); stoss(a, t + s, 1100, .8, .05, .3); } },
    schritt(a, t) { sinus(a, t, 105, 52, .08, .5); stoss(a, t, 900, .8, .04, .25); },
    ticken(a, t) { const h = (tackt ^= 1) ? 1900 : 1420; sinus(a, t, h, h * .8, .045, .3, 'triangle', .001); stoss(a, t, h * 1.6, 3, .02, .4); },
    knistern(a, t) { for (let i = 0; i < 13; i++) stoss(a, t + Math.random() * .7, 1500 + Math.random() * 4200, 2.5, .012 + Math.random() * .025, .2 + Math.random() * .5); },
    stille() { const g = haupt.gain, t = ac.currentTime; if (stumm) return; g.cancelScheduledValues(t); g.setValueAtTime(.8, t); g.linearRampToValueAtTime(.03, t + .15); g.setValueAtTime(.03, t + .8); g.linearRampToValueAtTime(.8, t + 1.5); },
    scherben(a, t) { for (let i = 0; i < 16; i++) { const s = t + Math.random() * Math.random() * .7; sinus(a, s, 1600 + Math.random() * 4200, 0, .12 + Math.random() * .35, .13); } stoss(a, t, 2600, .5, .3, .9, 'highpass'); sinus(a, t, 160, 50, .2, .8); },
    platsch(a, t) { stoss(a, t, 1400, .5, .7, .9, 'lowpass', 300, .01); for (let i = 0; i < 8; i++) sinus(a, t + .1 + Math.random() * .5, 300 + Math.random() * 400, 900, .09, .2); },
    feuerauf(a, t) { stoss(a, t, 300, .5, 1.1, .9, 'lowpass', 1400, .2); LAUTE.knistern(a, t + .2); },
    klau(a, t) { stoss(a, t, 420, 2.4, .42, .55, 'bandpass', 4200, .3); sinus(a, t + .05, 300, 1300, .36, .16, 'triangle', .28); stoss(a, t + .42, 1800, 1, .05, .35); },
    setz(a, t) { stoss(a, t, 3600, 2.2, .3, .4, 'bandpass', 380, .02); sinus(a, t + .2, 260, 130, .22, .4, 'triangle'); },
    heim(a, t) { sinus(a, t, 900, 420, .5, .12, 'triangle', .02); stoss(a, t, 2600, 2, .5, .18, 'bandpass', 700, .1); },
    frage(a, t) { sinus(a, t, 330, 350, .12, .22, 'triangle'); sinus(a, t + .14, 440, 520, .2, .22, 'triangle'); },
    pfiff(a, t) { for (let i = 0; i < 9; i++) sinus(a, t + i * .05, i % 2 ? 2350 : 2180, 0, .07, .22, 'square', .004); },
    halt(a, t) { sinus(a, t, 523, 0, .16, .25, 'triangle'); sinus(a, t + .1, 698, 0, .34, .25, 'triangle'); },
    gefangen(a, t) { [392, 370, 349, 262].forEach((h, i) => sinus(a, t + i * .17, h, h * .97, .3, .3, 'triangle')); },
    tock(a, t) { sinus(a, t, 210, 170, .07, .35, 'triangle', .001); stoss(a, t, 700, 2, .03, .3); },
    kette(a, t) { for (let i = 0; i < 7; i++) stoss(a, t + i * .06, 1400 + (i % 2) * 500, 5, .04, .5); sinus(a, t + .42, 90, 50, .2, .6); },
    stein(a, t) { for (let i = 0; i < 4; i++) { sinus(a, t + i * .28, 82, 44, .2, .9); stoss(a, t + i * .28, 420, .8, .16, .6, 'lowpass'); } },
    klick(a, t) { sinus(a, t, 620, 540, .05, .12, 'triangle', .001); },
  };

  function laut(name, vol = 1, pan = 0) {
    if (!ac || !LAUTE[name] || vol < .01) return;
    LAUTE[name](ziel(vol, pan), ac.currentTime + .005);
  }

  // Spieluhr-Zunge
  function ton(hz, t, vol = .3, aus = musik) {
    [[1, 1, 1.6], [2.01, .32, .8], [3.98, .16, .4], [6.7, .06, .18]].forEach(([m, v, d]) => sinus(aus, t, hz * m, 0, d, vol * v, 'sine', .002));
  }
  // Das Motiv mit allen gefundenen Tönen. Wo einer fehlt, klopft nur die Walze.
  function motiv(hat, pause = false, tempo = .36, vol = .3) {
    if (!ac) return 0;
    const t0 = ac.currentTime + .1;
    MELODIE.forEach((m, i) => {
      const t = t0 + i * tempo;
      if (m && hat.includes(i)) ton(m.hz, t, vol);
      else if (!(i === 3 && pause)) LAUTE.tock(musik, t);
    });
    return tempo * 8;
  }
  function einzeln(i, vol = .1) { if (ac && MELODIE[i]) ton(MELODIE[i].hz, ac.currentTime + .02, vol); }

  // Das ganze Stück: achttaktige Strophe, bei jeder Runde kommt etwas dazu
  let laeuft = null;
  function stueck() {
    if (!ac) return;
    halt();
    const N = { G2: 98, A2: 110, B2: 123.47, C3: 130.81, D3: 146.83, E3: 164.81, F3: 185, G3: 196, A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63, F4: 369.99, G4: 392, A4: 440, B4: 493.88, D5: 587.33, E5: 659.25, F5: 739.99, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66 };
    const lied = [
      ['D5', 'G5', 'B5', 0, 'A5', 'G5', 'E5', 'D5'], ['D5', 'G5', 'B5', 0, 'D6', 'B5', 'A5', 'G5'],
      ['E5', 'G5', 'C6', 0, 'B5', 'A5', 'G5', 'E5'], ['D5', 'G5', 'B5', 0, 'A5', 'B5', 'G5', 0]];
    const bass = [['G2', 'C3'], ['E3', 'D3'], ['C3', 'E3'], ['G2', 'D3']];
    const akk = [['B3', 'D4', 'G4'], ['C4', 'E4', 'G4'], ['B3', 'E4', 'G4'], ['A3', 'D4', 'F4'], ['C4', 'E4', 'G4'], ['B3', 'E4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F4']];
    const s = .3; let takt = 0, t = ac.currentTime + .2;
    function plan() {
      while (t < ac.currentTime + 1.2) {
        const runde = takt / 4 | 0, z = takt % 4, voll = Math.min(3, runde);
        lied[z].forEach((n, i) => {
          if (!n) return;
          ton(N[n], t + i * s, .24);
          if (voll >= 2) { sinus(musik, t + i * s, N[n] / 2, 0, s * 1.5, .07, 'triangle', .03); }
          if (voll >= 3) sinus(musik, t + i * s, N[n], 0, s * 1.3, .035, 'sawtooth', .05);
        });
        if (voll >= 1) for (let h = 0; h < 2; h++) {
          const c = akk[z * 2 + h], b = t + h * 4 * s;
          sinus(musik, b, N[bass[z][h]], 0, s * 2.6, .34, 'triangle', .01);
          for (const o of [1, 3]) c.forEach(n => { sinus(musik, b + o * s, N[n], 0, s * .9, .05, 'sawtooth', .02); sinus(musik, b + o * s, N[n] * 1.004, 0, s * .9, .04, 'square', .02); });
          if (voll >= 2) { stoss(musik, b, 160, .7, .12, .5, 'lowpass'); for (const o of [1, 2, 3]) stoss(musik, b + o * s, 6500, .8, .05, .09, 'highpass'); }
        }
        t += 8 * s; takt++;
      }
    }
    plan(); laeuft = setInterval(plan, 250);
  }
  function halt() { if (laeuft) clearInterval(laeuft); laeuft = null; }

  return {
    start, laut, motiv, einzeln, stueck, halt,
    umgebung(w, f) { if (!ac) return; wasser.gain.setTargetAtTime(w * .2, ac.currentTime, .12); feuer.gain.setTargetAtTime(f * .22, ac.currentTime, .12); },
    schalte() { stumm = !stumm; if (ac) { haupt.gain.cancelScheduledValues(ac.currentTime); haupt.gain.setTargetAtTime(stumm ? 0 : .8, ac.currentTime, .03); } return stumm; },
    get stumm() { return stumm; }, set stumm(v) { stumm = v; if (ac) haupt.gain.value = v ? 0 : .8; },
  };
})();
