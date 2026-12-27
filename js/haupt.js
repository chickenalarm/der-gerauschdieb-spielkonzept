// Oberfläche, Eingabe, Ablauf.
{
const $ = id => document.getElementById(id);
const grob = matchMedia('(pointer: coarse)').matches;
document.documentElement.classList.toggle('grob', grob);
let frei = 0; try { frei = Math.min(8, +localStorage.getItem('geraeuschdieb') || 0); if (localStorage.getItem('geraeuschdieb-stumm')) Klang.stumm = true; } catch (e) {}
let sagtBis = 0, tippNr = 0, zielKey = '', fachKey = ['', '', ''];

// Text mit {Taste} in echte Elemente verwandeln
function setze(el, text) {
  el.textContent = '';
  text.split(/(\{[^}]+\})/).forEach(s => {
    if (s[0] !== '{') return el.append(s);
    const t = s.slice(1, -1), k = document.createElement('kbd');
    k.textContent = grob ? { E: 'Klauen', Shift: 'Zuhalten' }[t] || 'Fach ' + t : t; el.append(k);
  });
}
function karte(o) { // Brief, Fund, Rückblick
  $('kTitel').textContent = o.titel || ''; $('kTitel').hidden = !o.titel; $('kText').textContent = '';
  o.text.forEach(t => { const p = document.createElement('p'); p.textContent = t; $('kText').append(p); });
  $('kGruss').hidden = !o.gruss; $('kNoten').hidden = !o.noten; if (o.noten) maleNoten($('kNoten'), true);
  $('kWeiter').textContent = o.knopf; $('karte').className = o.art || 'brief'; $('karte').hidden = false; $('kWeiter').onclick = () => { Klang.laut('klick'); $('karte').hidden = true; o.weiter(); }; $('kWeiter').focus({ preventScroll: true });
}
function maleNoten(svg, gross) {
  const S = 'http://www.w3.org/2000/svg', el = (n, a) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
  svg.textContent = ''; for (let i = 0; i < 5; i++) el('line', { x1: 4, x2: 236, y1: 14 + i * 8, y2: 14 + i * 8, class: 'linie' });
  MELODIE.forEach((m, i) => {
    const x = 24 + i * 27.4;
    if (!m) { if (G.stilleDrin) el('path', { d: `M${x - 3} 17 l6 8 q-6 5 0 10 q-9 -3 -4 5`, class: 'pause' }); return; }
    const hat = G.gefunden.includes(i), y = 30 + m.y * 4, g = el('g', { class: hat ? 'hat' : 'fehlt' });
    const e = document.createElementNS(S, 'ellipse'); Object.entries({ cx: x, cy: y, rx: 6, ry: 4.3, transform: `rotate(-20 ${x} ${y})` }).forEach(([k, v]) => e.setAttribute(k, v)); g.append(e);
    const l = document.createElementNS(S, 'line'); Object.entries({ x1: x + 5.4, x2: x + 5.4, y1: y - 1, y2: y - 22 }).forEach(([k, v]) => l.setAttribute(k, v)); g.append(l);
  });
}

window.UI = {
  sage(text, dauer) { setze($('sagt'), text); $('sagt').classList.toggle('da', !!text); sagtBis = G.zeit + (dauer || 3.2 + text.length / 19); },
  noten() { maleNoten($('noten')); },
  blende(t, u) { $('blende').hidden = !t; if (t) { $('bTitel').textContent = t; $('bText').textContent = u; } },
  merke(n) { frei = Math.max(frei, n); try { localStorage.setItem('geraeuschdieb', frei); } catch (e) {} },
  fundKarte() { const n = G.gefunden.length, m = MELODIE[STELLE[G.nr]]; karte({ art: 'fund', titel: `Der Ton ${m.name} ist zurück`, text: [G.v.fund], noten: true, knopf: G.nr < 6 ? 'Ins nächste Viertel' : 'Nach Hause gehen', weiter: () => viertel(G.nr + 1) }); $('kGruss').hidden = true; },
  szene(texte, fertig) { let i = 0; const w = () => { if (i >= texte.length) return fertig(); const t = texte[i++]; karte({ art: 'rueckblick', text: [t], knopf: i < texte.length ? 'Weiter erinnern' : 'Die Augen öffnen', weiter: w }); }; w(); },
  finale() { document.body.classList.add('finale'); },
  schlussSatz(n) {
    const e = $('schluss'); if (n < SCHLUSS.length) { e.hidden = false; e.classList.remove('da'); setTimeout(() => { $('sSatz').textContent = SCHLUSS[n]; e.classList.add('da'); }, 500); }
    else if (n === SCHLUSS.length) { e.classList.remove('da'); setTimeout(() => { $('ende').hidden = false; $('sSatz').textContent = ''; }, 600); }
  },
};

function viertel(nr) {
  G.nr = nr; const v = VIERTEL[nr]; G.gefunden = STELLE.slice(0, Math.min(nr, 7)); Klang.halt();
  document.body.classList.remove('finale', 'titelbild'); $('titel').hidden = $('ende').hidden = $('schluss').hidden = $('menue').hidden = true; UI.blende(null); UI.sage('');
  G.zustand = 'pause'; ladeKarte(v); Bild.baue(); UI.noten(); $('hud').hidden = false; $('ort').textContent = v.name; tippNr = 0; UI.merke(nr);
  if (window.claude?.hot?.snapshot) window.claude.hot.snapshot(() => ({ viertel: G.nr }));
  karte({ art: 'brief', titel: v.name, text: v.brief, gruss: !v.briefOhne, knopf: v.innen ? 'Eintreten' : 'Losschleichen', weiter: () => { G.zustand = 'spiel'; } });
}
function titel() {
  Klang.halt(); G.zustand = 'titel'; G.nr = -1; G.zeit = 0; G.gefunden = []; ladeKarte(TITEL); Bild.baue(); document.body.classList.remove('finale'); document.body.classList.add('titelbild');
  $('hud').hidden = $('menue').hidden = $('karte').hidden = $('ende').hidden = $('schluss').hidden = true; UI.blende(null); $('titel').hidden = false;
  $('tWeiter').hidden = !(frei > 0); if (frei > 0) $('tWeiter').textContent = `Weiter: ${VIERTEL[Math.min(7, frei)].name}`; $('tNeu').textContent = frei > 0 ? 'Von vorn beginnen' : 'Losschleichen'; $('tNeu').classList.toggle('zart', frei > 0);
}
function menue(auf) {
  if (auf === undefined) auf = $('menue').hidden;
  if (auf && G.zustand !== 'spiel') return; if (!auf && $('menue').hidden) return;
  $('menue').hidden = !auf; G.zustand = auf ? 'pause' : 'spiel'; G.tasten.clear();
  if (auf) { const l = $('mListe'); l.textContent = ''; VIERTEL.forEach((v, i) => { const b = document.createElement('button'); b.textContent = i <= frei ? v.name : 'Noch unentdeckt'; b.disabled = i > frei; if (i === G.nr) b.setAttribute('aria-current', 'true'); b.onclick = () => { $('menue').hidden = true; viertel(i); }; l.append(b); }); $('mWeiter').focus({ preventScroll: true }); }
}
function tipp() { if (G.zustand !== 'spiel') return; const t = G.v.tipps; UI.sage(t[tippNr % t.length], 11); tippNr++; }
function stumm() { const s = Klang.schalte(); try { s ? localStorage.setItem('geraeuschdieb-stumm', 1) : localStorage.removeItem('geraeuschdieb-stumm'); } catch (e) {} zeigeStumm(); }
function zeigeStumm() { $('ton').textContent = Klang.stumm ? 'Ton an' : 'Ton aus'; }

// ---------- Eingabe ----------
const TASTE = { KeyW: 'o', ArrowUp: 'o', KeyS: 'u', ArrowDown: 'u', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 's', ShiftRight: 's' };
const halten = [null, null, null];
function fachAb(i) { if (halten[i]) return; halten[i] = { t: performance.now(), los: false }; }
function fachAuf(i) { const h = halten[i]; halten[i] = null; if (h && !h.los) fach(i); }
const rollt = () => ['karte', 'menue'].some(i => !$(i).hidden && $(i).scrollHeight > $(i).clientHeight);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; Klang.start();
  // Eingebettet (z. B. auf itch.io) würden diese Tasten sonst die umgebende Seite scrollen
  if ((e.code.startsWith('Arrow') || (e.code === 'Space' && !e.target.closest?.('button'))) && !rollt()) e.preventDefault();
  if (TASTE[e.code] && G.zustand !== 'pause') { G.tasten.add(TASTE[e.code]); return; }
  if (e.repeat) return;
  if (e.code === 'Escape' || e.code === 'KeyP') return menue();
  if (e.code === 'KeyM') return stumm();
  if (G.zustand !== 'spiel') return;
  if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); aktion(); }
  else if (/^(Digit|Numpad)[123]$/.test(e.code)) fachAb(+e.code.slice(-1) - 1);
  else if (e.code === 'KeyH') tipp();
});
addEventListener('keyup', e => { if (TASTE[e.code]) G.tasten.delete(TASTE[e.code]); if (/^(Digit|Numpad)[123]$/.test(e.code)) fachAuf(+e.code.slice(-1) - 1); });
addEventListener('blur', () => { G.tasten.clear(); halten.fill(null); });
let zieht = false, letzt = 0;
const hin = e => { const p = Bild.boden(e.clientX, e.clientY); if (p) geheNach(p.x, p.z); };
$('bild').addEventListener('pointerdown', e => { Klang.start(); if (G.zustand !== 'spiel') return; zieht = true; hin(e); try { $('bild').setPointerCapture(e.pointerId); } catch (x) {} });
$('bild').addEventListener('pointermove', e => { if (zieht && G.zustand === 'spiel' && performance.now() - letzt > 130) { letzt = performance.now(); hin(e); } });
for (const n of ['pointerup', 'pointercancel']) $('bild').addEventListener(n, () => { zieht = false; });
for (let i = 0; i < 3; i++) {
  const b = $('f' + i); b.addEventListener('pointerdown', () => { Klang.start(); fachAb(i); }); b.addEventListener('pointerup', () => { fachAuf(i); b.blur(); }); b.addEventListener('pointerleave', () => { halten[i] = null; });
  b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.code === 'Enter') { e.preventDefault(); fach(i); } });
}
$('zKnopf').onclick = $('aktion').onclick = e => { aktion(); e.currentTarget.blur(); };
$('zuhalten').onclick = e => { G.zuhalten = !G.zuhalten; e.currentTarget.setAttribute('aria-pressed', G.zuhalten); };
$('tipp').onclick = e => { tipp(); e.currentTarget.blur(); }; $('ton').onclick = e => { Klang.start(); stumm(); e.currentTarget.blur(); }; $('mAuf').onclick = e => { e.currentTarget.blur(); menue(true); };
$('mWeiter').onclick = () => menue(false); $('mNeu').onclick = () => { $('menue').hidden = true; viertel(G.nr); }; $('mTitel').onclick = titel;
$('tNeu').onclick = () => { Klang.start(); Klang.laut('klau', .7); viertel(0); }; $('tWeiter').onclick = () => { Klang.start(); viertel(Math.min(7, frei)); }; $('eNochmal').onclick = titel;

// ---------- Anzeige ----------
function anzeige() {
  if (sagtBis && G.zeit > sagtBis && G.zustand !== 'pause') { $('sagt').classList.remove('da'); sagtBis = 0; }
  halten.forEach((h, i) => { if (h && !h.los && performance.now() - h.t > 480 && G.faecher[i] && !G.ziel) { h.los = true; loslassen(i); } });
  const Z = G.zustand === 'spiel' ? G.ziel : null, el = $('ziel');
  el.hidden = !Z;
  let verb = 'Klauen';
  if (Z) {
    const a = artVon(Z), bes = besonders(Z), K = a && KLAENGE[a], still = Z.art === 'spiegel' && G.eingesetzt && !G.erinnert, voll = G.faecher.some(f => f);
    verb = bes ? (still ? 'Klauen' : Z.art === 'spieluhr' ? (voll ? 'Einsetzen' : G.eingesetzt ? 'Abspielen' : 'Töne einsetzen') : 'Ansehen') : zerbrechlich(Z) ? 'Zerschlagen' : 'Klauen';
    const key = [Z.art, Z.nr, Z.id, a, verb, still, voll].join();
    if (key !== zielKey) {
      zielKey = key; const k = still ? KLAENGE.stille : K;
      $('zName').textContent = bes ? { spieluhr: 'Spieluhr', spiegel: still ? 'Du' : 'Spiegel', bett: 'Kinderbett', haken: 'Haken' }[Z.art] : DINGE[Z.art].name;
      $('zKlang').hidden = bes && !still; $('zKlang').textContent = k ? `${k.name}: ${k.eig}` : 'stumm'; $('zKlang').style.setProperty('--c', k ? k.farbe : '#c9cdca');
      $('zVerb').textContent = verb; $('zKnopf').hidden = !bes && !a; $('zHilfe').hidden = !(voll && !bes); $('zHilfe').textContent = a ? 'oder mit einem Fach tauschen' : 'Fach wählen zum Einsetzen';
    }
    const [x, z] = ort(Z), [px, py] = Bild.schirm(x, Z.art === 'uhr' || Z.art === 'wache' ? 2 : ['fluss', 'glas'].includes(Z.art) ? .5 : 1.7, z), b = el.offsetWidth / 2 + 8;
    el.style.transform = `translate(${Math.round(Math.max(b, Math.min(innerWidth - b, px)))}px, ${Math.round(Math.max(150, py))}px) translate(-50%, -100%)`;
  } else zielKey = '';
  $('aktion').firstChild.textContent = verb; $('aktion').disabled = !Z || $('zKnopf').hidden;
  G.faecher.forEach((f, i) => {
    const b = $('f' + i), tun = f ? (Z && !besonders(Z) ? (Z.klang ? 'tauschen' : 'einsetzen') : KLAENGE[f.art].eig) : 'leer', key = f ? f.art + tun : 'leer';
    if (key !== fachKey[i]) { fachKey[i] = key; b.classList.toggle('voll', !!f); b.classList.toggle('kann', !!f && !!Z); b.style.setProperty('--c', f ? KLAENGE[f.art].farbe : 'transparent'); b.querySelector('b').textContent = f ? KLAENGE[f.art].name : 'Fach ' + (i + 1); b.querySelector('small').textContent = tun; }
    b.style.setProperty('--t', f ? 1 - f.t / f.T : 0); b.classList.toggle('gleich', !!f && f.t < 1.2);
  });
}

let alt = 0;
function bilder(t) {
  const roh = t - alt, dt = Math.min(.05, roh / 1000 || 0); alt = t;
  if (!G.hand) { tick(dt); Bild.zeige(dt); anzeige(); if (!document.hidden) Bild.wacheUeberTempo(Math.min(100, roh)); }
  requestAnimationFrame(bilder);
}
window.Spiel = { viertel, titel, anzeige, tipp }; // für Tests

let laeuft = true;
try { Bild.start(); } catch (e) { laeuft = false; $('titel').querySelector('p').textContent = 'Dieser Browser zeigt gerade kein 3D an. Versuch es mit einem anderen Browser oder schalte die Hardwarebeschleunigung ein.'; $('tNeu').hidden = true; }
if (laeuft) { zeigeStumm(); titel(); requestAnimationFrame(bilder); }
document.fonts?.load('40px Federo').then(() => Woerter.leer()).catch(() => {});
window.claude?.hot?.ready?.(d => { if (laeuft && d && d.viertel >= 0 && G.zustand === 'titel') viertel(d.viertel); });
}
