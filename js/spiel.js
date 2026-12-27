// Spiellogik. Läuft ohne Bild: tick(dt) rechnet, zeige(dt) in bild.js malt.
const TAKT = 1.15, LICHTKREIS = 4.2, REICHWEITE = .85, RADIUS = .27;
const BLICK = { S: 0, O: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 };
const RICHT = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

const G = {
  zustand: 'titel', nr: -1, v: null, k: null, B: 0, H: 0, dinge: [], wachen: [], belegt: [], fluege: [], koeder: [],
  held: { x: 0, z: 0, y: 0, a: 0, tempo: 0, schleicht: false }, faecher: [null, null, null], gefunden: [],
  zeit: 0, takt: 0, pfad: null, ziel: null, dunkel: false, welle: null, tasten: new Set(), zuhalten: false,
  erinnert: false, eingesetzt: false, stilleDrin: false, erwischt: 0,
};
const abst = (a, b, c, d) => Math.hypot(a - c, b - d);
const dreh = (a, b, s) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + Math.max(-s, Math.min(s, d)); };
const winkel = (a, b) => { let d = Math.abs(a - b) % 6.28319; return d > Math.PI ? 6.28319 - d : d; };
const artVon = d => d && d.klang ? d.klang.art : null;

// ---------- Aufbau ----------
function ladeKarte(v) {
  const zeilen = v.karte.trim().split('\n').map(z => z.split(''));
  G.v = v; G.B = zeilen[0].length; G.H = zeilen.length; G.dunkel = !!v.dunkel;
  G.dinge = []; G.wachen = []; G.fluege = []; G.koeder = []; G.belegt = new Array(G.B * G.H).fill(null);
  G.pfad = G.ziel = G.welle = G.ton = null; G.faecher = [null, null, null]; G.takt = 0; G.erwischt = 0; G.gesagt = new Set();
  G.erinnert = G.eingesetzt = G.stilleDrin = false; G.schluss = null; G.takte = 0;
  const sammeln = {};
  zeilen.forEach((r, z) => r.forEach((c, x) => {
    if (c === 'S') { G.start = [x, z]; r[x] = '.'; }
    else if (c === 'T') { G.ton = { x, z }; r[x] = '.'; }
    else if (c === '~') (sammeln['~'] = sammeln['~'] || []).push([x, z]);
    else if (v.dinge && v.dinge[c]) { (sammeln[c] = sammeln[c] || []).push([x, z]); r[x] = v.dinge[c].grund || '.'; }
  }));
  G.k = zeilen.map(r => r.join(''));
  for (const c in sammeln) {
    const def = c === '~' ? { art: 'fluss', klang: 'plaetschern' } : v.dinge[c], f = sammeln[c];
    const d = { ...def, felder: f, x: f.reduce((s, q) => s + q[0], 0) / f.length, z: f.reduce((s, q) => s + q[1], 0) / f.length, klang: null, zerfall: 0, brennt: 0, geht: 0, uhr: 0, bellt: 0, miss: 0 };
    d.id = def.id || (c === '~' ? 'fluss' : c); d.blick = def.blick !== undefined ? BLICK[def.blick] : 0;
    if (def.klang) d.klang = { art: def.klang, heim: d };
    if (d.art === 'bruecke') d.unten = !def.oben;
    G.dinge.push(d); f.forEach(([x, z]) => G.belegt[z * G.B + x] = d);
  }
  (v.wachen || []).forEach((w, i) => {
    const o = { ...w, art: 'wache', nr: i, blicke: (w.blicke || ['S']).map(b => BLICK[b]), wach: 0, pfad: null, idx: 0, t: 0, tempo: 0, zustand: 'route', uhr: 0 };
    o.klang = { art: 'schritte', heim: o };
    if (w.schlaeft) { o.darunter = o.klang; o.klang = { art: 'schnarchen', heim: o }; }
    G.wachen.push(o); stelleWache(o);
  });
  Object.assign(G.held, { x: G.start[0], z: G.start[1], y: 0, a: Math.PI / 2, tempo: 0, schleicht: false });
  G.sicher = [...G.start]; quellen(0);
}
function stelleWache(w) {
  const p = w.posten && (!w.route || artVon(w) === 'schnarchen') ? w.posten : w.route[0];
  w.x = p[0]; w.z = p[1]; w.pfad = null; w.idx = 0; w.wach = 0; w.t = 0; w.ziel = null; w.a = w.blicke[0]; w.zustand = 'route';
}

// ---------- Karte befragen ----------
const zeichen = (x, z) => x < 0 || z < 0 || x >= G.B || z >= G.H ? '#' : G.k[z][x];
const dingAuf = (x, z) => x < 0 || z < 0 || x >= G.B || z >= G.H ? null : G.belegt[z * G.B + x];
const flussTraegt = d => { const a = artVon(d); return !(a === 'plaetschern' || a === 'knistern' || (a === 'ticken' && !d.ebbe)); };
function blockiert(x, z, wer) {
  if (x <= 0 || z <= 0 || x >= G.B - 1 || z >= G.H - 1) return true;
  const c = zeichen(x, z), d = dingAuf(x, z);
  if (c === '#' || c === 'x' || c === 't') return true;
  if (d && !d.weg) {
    if (d.art === 'fluss') return wer === 'wache' || !flussTraegt(d);
    if (d.art === 'glas') return wer === 'wache' || artVon(d) === 'plaetschern' || d.scherben > 0;
    if (d.art === 'bruecke') return wer === 'wache' || !d.unten;
    if (d.art === 'tor') return !d.offen;
    return true;
  }
  return c === ':';
}
function dicht(x, z) { // versperrt die Sicht
  const c = zeichen(x, z); if (c === '#' || c === 'x' || c === 't') return true;
  const d = dingAuf(x, z);
  return !!d && !d.weg && ['mauer', 'hecke', 'statue', 'uhr', 'getriebe', 'scheibe', 'muehle', 'brunnen'].includes(d.art);
}
function freieSicht(x0, z0, x1, z1) {
  const L = abst(x0, z0, x1, z1), n = Math.ceil(L / .14), a = Math.round(x1), b = Math.round(z1);
  for (let i = 1; i < n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), z = Math.round(z0 + (z1 - z0) * i / n); if (x === a && z === b) return true; if (dicht(x, z)) return false; }
  return true;
}
// Breitensuche über die Felder; liefert Entfernungen und Vorgänger
function flut(sx, sz, wer, meiden) {
  const D = new Float32Array(G.B * G.H).fill(1e9), V = new Int16Array(G.B * G.H).fill(-1), Q = [[sx, sz]]; D[sz * G.B + sx] = 0;
  for (let i = 0; i < Q.length; i++) {
    const [x, z] = Q[i], d = D[z * G.B + x];
    for (const [a, b] of RICHT) {
      const X = x + a, Z = z + b, j = Z * G.B + X, n = d + (a && b ? 1.42 : 1);
      if (blockiert(X, Z, wer) || (a && b && (blockiert(x + a, z, wer) || blockiert(x, z + b, wer))) || (meiden && meiden(X, Z))) continue;
      if (n < D[j] - .01) { D[j] = n; V[j] = z * G.B + x; Q.push([X, Z]); }
    }
  }
  return { D, V };
}
function pfadZu(F, x, z) { const p = []; let j = z * G.B + x; if (F.D[j] >= 1e9) return null; while (F.V[j] >= 0) { p.unshift([j % G.B, j / G.B | 0]); j = F.V[j]; } return p; }
function naechstes(F, x, z, taugt) { // erreichbares Feld, das (x, z) am nächsten liegt
  let best = null, bw = 1e9;
  for (let Z = 0; Z < G.H; Z++) for (let X = 0; X < G.B; X++) { const d = F.D[Z * G.B + X]; if (d >= 1e9 || (taugt && !taugt(X, Z))) continue; const w = abst(X, Z, x, z) * 10 + d * .1; if (w < bw) { bw = w; best = [X, Z]; } }
  return best;
}
const imLicht = (x, z) => G.dinge.some(d => d.art === 'feuer' && artVon(d) === 'knistern' && abst(x, z, d.x, d.z) < LICHTKREIS);
const heldHell = () => !G.dunkel || G.faecher.some(f => f && f.art === 'knistern') || imLicht(G.held.x, G.held.z);
const amBrunnen = () => G.dinge.some(d => d.art === 'brunnen' && artVon(d) === 'plaetschern' && abst(d.x, d.z, G.held.x, G.held.z) < 2.9);

// ---------- Lärm ----------
function hoerbar(x, z) { const d = abst(x, z, G.held.x, G.held.z); return [Math.max(0, 1 - d / 13) ** 1.6, (x - G.held.x) / 9]; }
function laerm(x, z, r, art, o = {}) {
  let R = r;
  if (o.rucksack) { if (G.held.schleicht) R *= .5; if (amBrunnen()) R *= .3; }
  const K = KLAENGE[art], [v, p] = hoerbar(x, z);
  Ringe.los(x, z, R, art); Klang.laut(o.laut || art, (o.rucksack ? .55 * (R / r) + .1 : 1) * v, p);
  if (o.wort !== '') Bild.wort(o.wort || K.wort, K.farbe, x, (o.hoehe || 1.5), z);
  for (const w of G.wachen) if (abst(w.x, w.z, x, z) <= R) hoert(w, x, z, o.ding);
  return R;
}
function hoert(w, x, z, ding) {
  const a = artVon(w);
  if (a === 'schnarchen' || a === 'bellen' || a === 'plaetschern' || w.zustand === 'jagt' || w.zustand === 'erwacht' || ding === w) return;
  if (ding && w.ding === ding && (w.zustand === 'schaut' || w.zustand === 'hin' || w.zustand === 'horcht')) { if (w.zustand === 'schaut') w.t = 4; return; }
  w.zustand = 'horcht'; w.t = .5; w.quelle = [x, z]; w.ding = ding || null; w.ziel = null; w.pfad = null;
  Bild.wort('?', '#ffd02e', w.x, 2.1, w.z, .8); const [v, p] = hoerbar(w.x, w.z); Klang.laut('frage', v, p);
}

// ---------- Klauen, Einsetzen, Tauschen ----------
function zielSuchen() {
  const h = G.held; let best = null, bw = 1e9;
  const pruefe = (d, px, pz, extra) => {
    const e = abst(px, pz, h.x, h.z); if (e > REICHWEITE + extra) return;
    const richt = e < .05 ? 0 : ((px - h.x) * Math.sin(h.a) + (pz - h.z) * Math.cos(h.a)) / e, w = e - extra - .35 * richt + (e < .05 ? .5 : 0);
    if (w < bw) { bw = w; best = d; }
  };
  for (const d of G.dinge) {
    if (d.weg || d.zerfall > 0 || d.brennt > 0 || d.geht > 0 || d.art === 'bruecke' || d.art === 'muehle') continue;
    for (const [x, z] of d.felder) pruefe(d, Math.max(x - .5, Math.min(x + .5, h.x)), Math.max(z - .5, Math.min(z + .5, h.z)), 0);
  }
  for (const w of G.wachen) pruefe(w, w.x, w.z, .45);
  return best;
}
const besonders = d => ['spieluhr', 'spiegel', 'bett', 'haken'].includes(d.art);
const zerbrechlich = d => artVon(d) === 'klirren' && ['mauer', 'tor', 'statue'].includes(d.art);
const ort = d => { if (d.felder && d.felder.length > 1) { let b = d.felder[0], w = 1e9; for (const f of d.felder) { const e = abst(f[0], f[1], G.held.x, G.held.z); if (e < w) { w = e; b = f; } } return b; } return [d.x, d.z]; };
const rucksack = () => [G.held.x - Math.sin(G.held.a) * .25, .55 + G.held.y, G.held.z - Math.cos(G.held.a) * .25];

function aktion() {
  if (G.zustand !== 'spiel') return;
  const d = G.ziel; if (!d) return UI.sage('Hier ist nichts in Reichweite.');
  if (besonders(d)) return stubenAktion(d);
  if (zerbrechlich(d)) return zerschlagen(d);
  if (!d.klang) return UI.sage(G.faecher.some(f => f) ? 'Hier ist kein Geräusch zu holen. Aber eins einsetzen könntest du.' : 'Hier ist kein Geräusch zu holen.');
  const i = G.faecher.findIndex(f => !f);
  if (i < 0) return UI.sage('Dein Rucksack ist voll. Wähl ein Fach, um zu tauschen.');
  klauen(d, i);
}
function klauen(d, i) {
  const inst = d.klang; d.klang = d.darunter || null; d.darunter = null;
  fuelle(i, inst); const [x, z] = ort(d), K = KLAENGE[inst.art];
  Teilchen.band([x, .7, z], rucksack, K.farbe); Klang.laut('klau', .8); Ringe.los(x, z, 1.1, inst.art, .8);
  wechsel(d, inst.art);
}
function fuelle(i, inst) { const K = KLAENGE[inst.art]; G.faecher[i] = { inst, art: inst.art, t: K.alle, T: K.alle, neu: true }; }
function fach(i) { // Taste 1 bis 3 oder Tippen auf ein Fach
  if (G.zustand !== 'spiel') return;
  const d = G.ziel, f = G.faecher[i];
  if (d && besonders(d)) { if (f && d.art === 'spieluhr') return stilleEinsetzen(i); return stubenAktion(d); }
  if (!f) { if (d && d.klang) return klauen(d, i); return; }
  if (!d) return UI.sage(`Kein Ziel in Reichweite. Halte {${i + 1}} gedrückt, um das ${KLAENGE[f.art].name} loszulassen.`);
  const alt = d.klang, [x, z] = ort(d), K = KLAENGE[f.art];
  d.klang = f.inst; G.faecher[i] = null;
  if (alt) { fuelle(i, alt); Teilchen.band([x, .7, z], rucksack, KLAENGE[alt.art].farbe, 18); }
  Teilchen.band(rucksack(), () => [x, .6, z], K.farbe, 26, .4); Klang.laut('setz', .8); Ringe.los(x, z, 1.3, f.art, .9);
  wechsel(d, alt ? alt.art : null);
}
function loslassen(i) { // Köder: macht nach kurzer Zeit Lärm und fliegt dann heim
  const f = G.faecher[i]; if (!f || G.zustand !== 'spiel' || f.art === 'stille') return;
  G.faecher[i] = null; G.koeder.push({ inst: f.inst, x: G.held.x, z: G.held.z, t: 2.4 }); Klang.laut('setz', .5);
  UI.sage(`Du lässt das ${KLAENGE[f.art].name} los. Gleich macht es Krach, dann fliegt es nach Hause.`);
}
function zerschlagen(d) {
  const inst = d.klang, [x, z] = [d.x, d.z]; d.weg = true; d.klang = null;
  Teilchen.splitter(x, .6, z, ['#ff6fbd', '#ffffff', '#ffd0ea', '#c97058'], 70); Klang.laut('scherben', 1); Bild.wackel(.25);
  laerm(x, z, 7, 'klirren', { wort: 'KLIRR!', laut: 'klirren' }); heimkehr(inst, x, .8, z);
  UI.sage(d.art === 'statue' ? 'Der General zerspringt. Es gibt schlimmere Nachrufe.' : `${DINGE[d.art].name === 'Tor' ? 'Das Tor' : 'Die Mauer'} zerspringt. Das hat die halbe Stadt gehört.`);
}
// Was ein neues oder fehlendes Geräusch mit einem Ding macht
function wechsel(d, alt) {
  const a = artVon(d), T = DINGE[d.art];
  d.uhr = a === 'bellen' ? (d.art === 'hund' ? 0 : 2.4) : 0; // Vorsprung, bevor es losbellt
  if (d.art === 'wache') {
    d.wach = 0; d.pfad = null; d.ziel = null; d.ding = null;
    if (alt === 'schnarchen' && a === 'schritte') { d.zustand = 'erwacht'; d.t = 2.2; UI.sage(T.geweckt); return; }
    d.zustand = 'route';
  }
  UI.sage(a ? T[a] : T.leer);
  if (d.art === 'fluss' && a === 'plaetschern') Klang.laut('platsch', .4);
  if (a === 'plaetschern' && ['mauer', 'tor', 'statue'].includes(d.art)) { d.zerfall = 1; Klang.laut('platsch', .8); }
  if (a === 'knistern' && d.art === 'hecke') { d.brennt = 1.6; Klang.laut('feuerauf', 1); laerm(d.x, d.z, 3.4, 'knistern', { ding: d }); }
  if (a === 'knistern' && d.art === 'feuer') { Klang.laut('feuerauf', .7); if (G.dunkel) laerm(d.x, d.z, 14, 'knistern', { ding: d, wort: 'fauch' }); }
  if (a === 'schritte' && d.art === 'statue' && d.nach) {
    const [x, z] = d.felder[0], n = d.nach, von = [x, z];
    G.belegt[z * G.B + x] = null; G.belegt[n[1] * G.B + n[0]] = d; d.felder = [[...n]]; d.nach = von; d.von = von; d.geht = 1.5; Klang.laut('stein', .9);
  }
}
function heimkehr(inst, x, y, z) { G.fluege.push({ inst, x, y, z, t: 0, d: .5 + abst(x, z, inst.heim.x, inst.heim.z) * .05 }); Klang.laut('heim', .6); }
function ankunft(inst) {
  const o = inst.heim, da = o.klang;
  if (!da) o.klang = inst;
  else if (da.heim === o) { if (inst.art === 'schnarchen') { o.darunter = da; o.klang = inst; } else o.darunter = inst; }
  else { o.klang = inst; ankunft(da); }
  o.uhr = 0; if (o.art === 'wache') { o.zustand = 'route'; o.pfad = null; o.wach = 0; }
}

// ---------- Takt: Quellen treiben Tore und Brücken ----------
function quellen(dt) {
  const laeuft = id => { const d = G.dinge.find(q => q.id === id); return d && ((d.art === 'fluss' && artVon(d) === 'plaetschern') || artVon(d) === 'ticken'); };
  for (const d of G.dinge) {
    if (d.art === 'muehle') d.dreht = laeuft(d.quelle);
    if (d.art === 'tor' && d.quelle && !d.weg && artVon(d) !== 'ticken') { const o = laeuft(d.quelle); if (d.offen !== undefined && o !== d.offen) Klang.laut('kette', hoerbar(d.x, d.z)[0] + .15); d.offen = o; }
  }
}
function schlag() {
  let tickt = null;
  for (const d of [...G.dinge, ...G.wachen]) {
    if (d.weg || artVon(d) !== 'ticken') continue;
    if (!tickt || abst(d.x, d.z, G.held.x, G.held.z) < abst(tickt.x, tickt.z, G.held.x, G.held.z)) tickt = d;
    Ringe.los(d.x, d.z, 1.1, 'ticken', .55);
    if (d.treibt) for (const b of G.dinge) if (b.id === d.treibt) b.unten = !b.unten;
    if (d.art === 'tor') { d.offen = !d.offen; }
    if (d.art === 'fluss') d.ebbe = !d.ebbe;
    if (d.art === 'wache') d.soll = (d.soll === undefined ? d.a : d.soll) + Math.PI / 2;
  }
  if (tickt) { const [v, p] = hoerbar(tickt.x, tickt.z); Klang.laut('ticken', v * .9, p); if (tickt.art !== 'uhr' || tickt.treibt) Klang.laut('kette', v * .16, p); }
}

// ---------- Figur ----------
function passt(x, z) {
  const hx = Math.round(G.held.x), hz = Math.round(G.held.z);
  for (let Z = Math.round(z - .5); Z <= Math.round(z + .5); Z++) for (let X = Math.round(x - .5); X <= Math.round(x + .5); X++) {
    if (!blockiert(X, Z, 'held') || (X === hx && Z === hz)) continue;
    const nx = Math.max(X - .5, Math.min(X + .5, x)), nz = Math.max(Z - .5, Math.min(Z + .5, z));
    if (abst(nx, nz, x, z) < RADIUS) return false;
  }
  return true;
}
function bewege(dx, dz) {
  const h = G.held, x0 = h.x, z0 = h.z;
  if (dx && passt(h.x + dx, h.z)) h.x += dx;
  else if (dx && Math.abs(dz) < .3 * Math.abs(dx)) { const c = Math.round(h.z); if (!blockiert(Math.round(h.x) + Math.sign(dx), c, 'held')) { const s = Math.max(-Math.abs(dx), Math.min(Math.abs(dx), c - h.z)); if (passt(h.x, h.z + s)) h.z += s; } }
  if (dz && passt(h.x, h.z + dz)) h.z += dz;
  else if (dz && Math.abs(dx) < .3 * Math.abs(dz)) { const c = Math.round(h.x); if (!blockiert(c, Math.round(h.z) + Math.sign(dz), 'held')) { const s = Math.max(-Math.abs(dz), Math.min(Math.abs(dz), c - h.x)); if (passt(h.x + s, h.z)) h.x += s; } }
  return abst(x0, z0, h.x, h.z);
}
function geheNach(x, z) { // Klick oder Tippen
  const h = G.held, X = Math.round(x), Z = Math.round(z);
  const F = flut(Math.round(h.x), Math.round(h.z), 'held', (a, b) => { const d = dingAuf(a, b); return d && ((d.art === 'glas' || d.art === 'fluss') && artVon(d) === 'klirren'); });
  const n = naechstes(F, X, Z); if (!n) return;
  G.pfad = pfadZu(F, n[0], n[1]) || [];
  G.pfadBlick = n[0] === X && n[1] === Z ? null : [x, z];
  if (!G.pfad.length && G.pfadBlick) { h.a = Math.atan2(x - h.x, z - h.z); G.pfad = null; }
}
function heldTick(dt) {
  const h = G.held, T = G.tasten;
  let dx = (T.has('r') ? 1 : 0) - (T.has('l') ? 1 : 0), dz = (T.has('u') ? 1 : 0) - (T.has('o') ? 1 : 0);
  h.schleicht = T.has('s') || G.zuhalten;
  const v = (h.schleicht ? 1.75 : 3.35) * dt;
  let weit = 0;
  if (dx || dz) { G.pfad = null; const l = Math.hypot(dx, dz); h.soll = Math.atan2(dx, dz); weit = bewege(dx / l * v, dz / l * v); }
  else if (G.pfad) {
    if (!G.pfad.length) { if (G.pfadBlick) h.soll = Math.atan2(G.pfadBlick[0] - h.x, G.pfadBlick[1] - h.z); G.pfad = null; }
    else {
      const [x, z] = G.pfad[0], e = abst(x, z, h.x, h.z);
      if (blockiert(x, z, 'held')) G.pfad = null;
      else if (e < .06) G.pfad.shift();
      else { const s = Math.min(1, v / e); h.soll = Math.atan2(x - h.x, z - h.z); const a = bewege((x - h.x) * s, (z - h.z) * s); weit = a; if (a < v * .1) { G.klemmt = (G.klemmt || 0) + dt; if (G.klemmt > .4) { G.pfad = null; G.klemmt = 0; } } else G.klemmt = 0; }
    }
  }
  if (h.soll !== undefined) h.a = dreh(h.a, h.soll, dt * 13);
  h.tempo += (weit / dt - h.tempo) * Math.min(1, dt * 14);

  const X = Math.round(h.x), Z = Math.round(h.z), d = dingAuf(X, Z), a = artVon(d);
  if (!d || !['fluss', 'glas', 'bruecke'].includes(d.art)) G.sicher = [X, Z];
  else if (a === 'klirren' && d.art !== 'bruecke') faellt(d, true);
  else if (blockiert(X, Z, 'held')) faellt(d, false);
  if (d && d.art === 'tor' && !d.offen && !d.weg) { // Tor schließt sich über der Figur: sanft hinausschieben
    const s = h.x < d.x ? -1 : 1; h.x = d.x + s * .8;
  }
  if (G.erinnert && h.tempo > .8) { G.schrittT = (G.schrittT || 0) + dt * h.tempo; if (G.schrittT > 1.15) { G.schrittT = 0; Klang.laut('schritt', .8); Ringe.los(h.x, h.z, .9, 'schritte', .7); } }
}
function faellt(d, bricht) {
  G.zustand = 'faellt'; G.fallT = 0; G.pfad = null; const h = G.held;
  if (bricht) { Klang.laut('scherben', .9); Teilchen.splitter(h.x, 0, h.z, ['#ff9fd2', '#ffffff', '#ff6fbd'], 46, 1.6); laerm(h.x, h.z, 5, 'klirren', { wort: 'KLIRR!' }); d.scherben = 2.2; UI.sage(d.art === 'glas' ? 'Glas bleibt Glas, solange es klirren kann.' : 'Das war zu dünn.'); }
  else { Klang.laut('platsch', d.art === 'fluss' ? 1 : .4); if (d.art === 'fluss') Teilchen.splitter(h.x, 0, h.z, ['#7fd4ff', '#ffffff', '#1ba3e8'], 40, 1.8); UI.sage(d.art === 'fluss' ? 'Der Fluss fließt wieder. Und du mit ihm, ein Stück.' : 'Die Brücke hat ihren eigenen Takt.'); }
}

// ---------- Wachen ----------
function sieht(w) {
  const h = G.held, d = abst(w.x, w.z, h.x, h.z), art = artVon(w);
  let R = G.dunkel ? (heldHell() ? 6.5 : 1.9) : 5; if (art === 'knistern') R += 1.5;
  if (d > R) return 0;
  if (d > .55 && winkel(Math.atan2(h.x - w.x, h.z - w.z), w.a) > .66) return 0;
  if (!freieSicht(w.x, w.z, h.x, h.z)) return 0;
  return (d < 1.5 ? 5 : 2.7 - 1.5 * d / R) * (h.schleicht ? .6 : 1);
}
function geheZu(w, x, z, tempo, dt) {
  const key = x + ',' + z;
  if (!w.pfad || w.pfadKey !== key) { const F = flut(Math.round(w.x), Math.round(w.z), 'wache'), n = naechstes(F, x, z); w.pfad = n ? pfadZu(F, n[0], n[1]) || [] : []; w.pfadKey = key; }
  if (!w.pfad.length) return true;
  const [X, Z] = w.pfad[0], e = abst(X, Z, w.x, w.z), v = tempo * dt;
  if (blockiert(X, Z, 'wache')) { w.pfad = null; return false; }
  const richt = Math.atan2(X - w.x, Z - w.z); w.a = dreh(w.a, richt, dt * 7);
  const f = Math.max(.15, Math.cos(Math.min(1.5, winkel(w.a, richt))));
  if (e <= v) { w.x = X; w.z = Z; w.pfad.shift(); } else { w.x += (X - w.x) / e * v * f; w.z += (Z - w.z) / e * v * f; }
  w.tempo = tempo * f;
  return !w.pfad.length;
}
function wacheTick(w, dt) {
  const art = artVon(w), h = G.held; w.tempo = 0; w.zeit = (w.zeit || 0) + dt;
  const geht = art === 'schritte' || art === 'knistern';
  w.blind = art === 'schnarchen' || art === 'bellen' || art === 'plaetschern' || w.zustand === 'erwacht';
  if (art === 'bellen') { w.uhr -= dt; if (w.uhr <= 0) { w.uhr = 3; laerm(w.x, w.z, 7, 'bellen', { ding: w, hoehe: 2 }); } }
  if (art === 'schnarchen') { w.wach = 0; w.uhr -= dt; if (w.uhr <= 0) { w.uhr = 3; const [v, p] = hoerbar(w.x, w.z); Klang.laut('schnarchen', v * .6, p); Ringe.los(w.x, w.z, 1.2, 'schnarchen', .5); Bild.wort('z', '#9478ff', w.x + .3, 1.6, w.z, .4); } return; }
  if (art === 'plaetschern') return;
  const s = w.blind || G.zustand !== 'spiel' ? 0 : sieht(w);
  if (s) { w.wach = Math.min(1, w.wach + dt * s); w.zuletzt = [h.x, h.z]; w.ohne = 0; } else { w.wach = Math.max(0, w.wach - dt * .5); w.ohne = (w.ohne || 0) + dt; }
  if (w.wach >= 1 && w.zustand !== 'jagt') {
    const [v, p] = hoerbar(w.x, w.z); Klang.laut('pfiff', v, p); Klang.laut('halt', v * .6, p); Bild.wort('Halt!', '#ff5230', w.x, 2.2, w.z, .85);
    if (geht) { w.zustand = 'jagt'; w.pfad = null; w.neu = 0; }
    else { w.wach = .2; for (const o of G.wachen) if (o !== w && abst(o.x, o.z, w.x, w.z) < 9) hoert(o, h.x, h.z); }
  }
  if (!geht && w.zustand !== 'erwacht') {
    if (w.zustand === 'horcht') { w.a = dreh(w.a, Math.atan2(w.quelle[0] - w.x, w.quelle[1] - w.z), dt * 3); w.t -= dt; if (w.t < -1.5) w.zustand = 'route'; }
    else if (art === 'ticken' && w.soll !== undefined) w.a = dreh(w.a, w.soll, dt * 8);
    return;
  }
  switch (w.zustand) {
    case 'erwacht': w.t -= dt; w.a += Math.sin(w.zeit * 5) * dt; if (w.t <= 0) { w.zustand = 'route'; w.idx = 0; w.pfad = null; Bild.wort('Hä?', '#ffd02e', w.x, 2.1, w.z, .7); Klang.laut('frage', hoerbar(w.x, w.z)[0]); } break;
    case 'jagt':
      w.neu -= dt; if (w.neu <= 0) { w.neu = .22; w.pfad = null; }
      geheZu(w, Math.round(w.zuletzt[0]), Math.round(w.zuletzt[1]), 3.05, dt);
      if (s && abst(w.x, w.z, h.x, h.z) < 1.6) w.a = dreh(w.a, Math.atan2(h.x - w.x, h.z - w.z), dt * 6);
      if (abst(w.x, w.z, h.x, h.z) < .74 && G.zustand === 'spiel') return erwischt(w);
      if (w.ohne > 1.7) { w.zustand = 'hin'; w.quelle = w.zuletzt; w.ding = null; w.ziel = null; w.wach = .4; Bild.wort('?', '#ffd02e', w.x, 2.1, w.z, .7); }
      break;
    case 'horcht':
      w.a = dreh(w.a, Math.atan2(w.quelle[0] - w.x, w.quelle[1] - w.z), dt * 6); w.t -= dt; if (w.t <= 0) w.zustand = 'hin'; break;
    case 'hin':
      if (!w.ziel) {
        const F = flut(Math.round(w.x), Math.round(w.z), 'wache'), frei = (X, Z) => !G.wachen.some(o => o !== w && o.ziel && o.ziel[0] === X && o.ziel[1] === Z), [qx, qz] = w.quelle;
        const nah = w.ding && naechstesPfad(F, (X, Z) => frei(X, Z) && abst(X, Z, qx, qz) < 1.7);
        w.ziel = nah || naechstes(F, qx, qz, frei) || [Math.round(w.x), Math.round(w.z)]; w.pfad = null;
      }
      if (geheZu(w, w.ziel[0], w.ziel[1], 2.35, dt)) { w.zustand = 'schaut'; w.t = w.ding ? 4 : 2.6; w.basis = Math.atan2(w.quelle[0] - w.x, w.quelle[1] - w.z); if (abst(w.x, w.z, ...w.quelle) < .4) w.basis = w.a; }
      break;
    case 'schaut':
      w.t -= dt; w.a = dreh(w.a, w.basis + (w.ding ? 0 : Math.sin(w.t * 2.4) * .95), dt * 5);
      if (w.t <= 0) { w.zustand = 'zurueck'; w.pfad = null; w.ding = null; w.ziel = null; } break;
    case 'zurueck': {
      const p = w.route ? w.route[w.idx] : w.posten; if (geheZu(w, p[0], p[1], 1.8, dt)) { w.zustand = 'route'; w.t = 0; } break; }
    default:
      if (w.route) {
        if (w.t > 0) { w.t -= dt; w.a = dreh(w.a, w.schau + Math.sin(w.t * 4) * .4, dt * 2.5); break; }
        const p = w.route[w.idx]; if (geheZu(w, p[0], p[1], 1.55, dt)) { w.idx = (w.idx + 1) % w.route.length; w.t = .7; w.schau = w.a; w.pfad = null; }
      } else {
        w.t += dt; const D = w.dauer || 4, i = Math.floor(w.t / D) % w.blicke.length; w.a = dreh(w.a, w.blicke[i] + Math.sin(w.t * 1.1) * .1, dt * 2.6);
      }
  }
}
function naechstesPfad(F, taugt) { let b = null, w = 1e9; for (let Z = 0; Z < G.H; Z++) for (let X = 0; X < G.B; X++) { const d = F.D[Z * G.B + X]; if (d < w && taugt(X, Z)) { w = d; b = [X, Z]; } } return b; }
function erwischt() {
  G.zustand = 'erwischt'; G.fallT = 0; G.erwischt++; G.pfad = null; Klang.laut('gefangen', .9); UI.blende('Erwischt', 'Die Wache leert deinen Rucksack. Alles, was drin war, fliegt nach Hause.');
}
function nachErwischt() {
  for (let i = 0; i < 3; i++) if (G.faecher[i]) { ankunft(G.faecher[i].inst); G.faecher[i] = null; }
  for (const f of G.fluege) ankunft(f.inst); G.fluege = []; for (const k of G.koeder) ankunft(k.inst); G.koeder = [];
  G.wachen.forEach(stelleWache); Object.assign(G.held, { x: G.start[0], z: G.start[1], y: 0, tempo: 0, soll: Math.PI / 2 }); G.sicher = [...G.start]; G.zustand = 'spiel'; UI.blende(null);
}

// ---------- Hauptschritt ----------
function tick(dt) {
  G.zeit += dt;
  if (G.zustand === 'titel' || G.zustand === 'pause') return;
  if (G.welle) G.welle.r += dt * G.welle.v;
  if (G.zustand === 'spiel') {
    heldTick(dt);
    if (G.zustand === 'spiel') {
      G.ziel = zielSuchen();
      faecherTick(dt); hinweise();
      if (G.ton && abst(G.ton.x, G.ton.z, G.held.x, G.held.z) < .62) return fund();
    }
  } else G.ziel = null;
  if (G.zustand === 'faellt') { G.fallT += dt; G.held.y = -Math.min(1.4, G.fallT * G.fallT * 5); G.held.tempo = 0; if (G.fallT > .85) { G.held.x = G.sicher[0]; G.held.z = G.sicher[1]; G.held.y = 0; G.zustand = 'spiel'; } }
  if (G.zustand === 'erwischt') { G.fallT += dt; if (G.fallT > 1.9) nachErwischt(); return; }
  if (G.zustand === 'fund') { G.fallT += dt; if (G.fallT > 3.9 && !G.karteDa) { G.karteDa = true; UI.fundKarte(); } }
  if (G.zustand === 'finale') return finaleTick(dt);
  welt(dt);
}
function welt(dt) {
  G.takt += dt; if (G.takt >= TAKT) { G.takt -= TAKT; schlag(); }
  quellen(dt);
  let w = 0, f = 0;
  for (const d of G.dinge) {
    const a = artVon(d);
    if (d.scherben > 0) d.scherben -= dt;
    if (d.bellt > 0) d.bellt -= dt;
    if (d.geht > 0) { d.geht -= dt; const k = Math.max(0, d.geht / 1.5), n = d.felder[0]; d.x = n[0] + (d.von[0] - n[0]) * k; d.z = n[1] + (d.von[1] - n[1]) * k; }
    if (d.zerfall > 0) { d.zerfall -= dt; if (d.zerfall <= 0) { d.weg = true; const i = d.klang; d.klang = null; if (i) heimkehr(i, d.x, .3, d.z); } }
    if (d.brennt > 0) { d.brennt -= dt; if (Math.random() < dt * 40) Teilchen.los({ x: d.x + Math.random() - .5, y: Math.random() * .9, z: d.z + Math.random() - .5, vy: 1.8, l: .7, s: .13, f: ['#ff5230', '#ff9a2e', '#ffe27a'][Math.random() * 3 | 0] }); if (d.brennt <= 0) { d.weg = true; const i = d.klang; d.klang = null; if (i) heimkehr(i, d.x, .5, d.z); UI.sage('Die Hecke ist Asche. Das Knistern fliegt zurück in seine Schale.'); } }
    if (d.art === 'hund') {
      if (a === 'bellen' && G.zustand === 'spiel' && abst(d.x, d.z, G.held.x, G.held.z) < 3 && freieSicht(d.x, d.z, G.held.x, G.held.z)) { d.miss += dt; d.uhr -= dt; if (d.miss > .95 && d.uhr <= 0) { d.uhr = 1.5; d.bellt = .5; laerm(d.x, d.z, 7, 'bellen', { ding: d }); } } else d.miss = Math.max(0, d.miss - dt);
    } else if (a === 'bellen') { d.uhr -= dt; if (d.uhr <= 0) { d.uhr = 3; laerm(d.x, d.z, 8, 'bellen', { ding: d, hoehe: 1.9 }); } }
    if (a === 'schnarchen' && d.art !== 'wache') { d.uhr -= dt; if (d.uhr <= 0) { d.uhr = 3.2; const [v, p] = hoerbar(d.x, d.z); Klang.laut('schnarchen', v * .6, p); Ringe.los(d.x, d.z, 1.3, 'schnarchen', .5); } }
    if (a === 'klirren' && Math.random() < dt * .16) { const [x, z] = d.felder[Math.random() * d.felder.length | 0], [v, p] = hoerbar(x, z); Klang.laut('klirren', v * .22, p); Ringe.los(x, z, .8, 'klirren', .5); }
    if (a === 'plaetschern') { const [x, z] = ort(d); w = Math.max(w, hoerbar(x, z)[0]); }
    if (a === 'knistern') { const v = hoerbar(d.x, d.z); f = Math.max(f, v[0]); if (Math.random() < dt * .7) Klang.laut('knistern', v[0] * .3, v[1]); }
  }
  Klang.umgebung(w, f);
  for (const q of G.wachen) if (!q.tanzt) wacheTick(q, dt);
  for (let i = G.koeder.length - 1; i >= 0; i--) { const k = G.koeder[i]; k.t -= dt; if (k.t <= 0) { G.koeder.splice(i, 1); laerm(k.x, k.z, Math.max(5.5, KLAENGE[k.inst.art].r * 1.4), k.inst.art); heimkehr(k.inst, k.x, .5, k.z); } }
  for (let i = G.fluege.length - 1; i >= 0; i--) { const q = G.fluege[i]; q.t += dt; if (q.t >= q.d) { G.fluege.splice(i, 1); ankunft(q.inst); Ringe.los(q.inst.heim.x, q.inst.heim.z, 1.2, q.inst.art, .7); } }
  // ab und zu klingt ein geretteter Ton leise nach
  if (G.gefunden.length && Math.random() < dt * .05 * G.gefunden.length) Klang.einzeln(G.gefunden[Math.random() * G.gefunden.length | 0], .035);
}
function faecherTick(dt) {
  G.faecher.forEach((f, i) => {
    if (!f) return; f.t -= dt; if (f.t > 0) return;
    f.T = f.t = KLAENGE[f.art].alle * (.85 + Math.random() * .4);
    if (f.art === 'stille') { Klang.laut('stille'); Ringe.los(G.held.x, G.held.z, 4, 'stille', .8); return; }
    const vorher = G.wachen.map(w => w.zustand);
    laerm(G.held.x, G.held.z, KLAENGE[f.art].r, f.art, { rucksack: true });
    if (!G.gesagt.has('laerm') && G.nr > 0) { G.gesagt.add('laerm'); if (G.wachen.some((w, j) => w.zustand === 'horcht' && vorher[j] !== 'horcht')) UI.sage('Eine Wache hat deinen Rucksack gehört. Geh weg von hier, sie sieht gleich nach.'); }
  });
}
function hinweise() {
  for (const [i, h] of (G.v.hinweise || []).entries()) {
    if (G.gesagt.has(i) || abst(h.x, h.z, G.held.x, G.held.z) > h.r) continue;
    if (h.hat && !G.faecher.some(f => f && f.art === h.hat)) continue;
    G.gesagt.add(i); UI.sage(h.text, 9); return;
  }
}
function fund() {
  G.zustand = 'fund'; G.fallT = 0; G.karteDa = false; G.held.tempo = 0; G.pfad = null; const i = STELLE[G.nr];
  if (!G.gefunden.includes(i)) G.gefunden.push(i);
  G.welle = { x: G.ton.x, z: G.ton.z, r: 0, v: 11 }; G.ton.geholt = true; UI.noten(i);
  G.wachen.forEach(w => { w.wach = 0; w.tanzt = true; w.klang = w.klang || { art: 'schritte', heim: w }; });
  for (let k = 0; k < 3; k++) if (G.faecher[k]) { heimkehr(G.faecher[k].inst, G.held.x, .6, G.held.z); G.faecher[k] = null; }
  Klang.einzeln(i, .5); setTimeout(() => Klang.motiv(G.gefunden), 900); UI.merke(G.nr + 1);
}

// ---------- Gerbergasse 3 ----------
function stubenAktion(d) {
  if (d.art === 'bett') return UI.sage('Ein Kinderbett, frisch bezogen. Auf dem Nachttisch steht kalter Lindenblütentee. Er riecht genau wie der erste Ton.', 9);
  if (d.art === 'haken') return UI.sage('Ein leerer Haken. Darunter drei helle Flecken an der Wand, genau so breit wie die Fächer in deinem Rucksack.', 9);
  if (d.art === 'spieluhr') {
    if (G.faecher.some(f => f)) return stilleEinsetzen(G.faecher.findIndex(f => f));
    if (!G.eingesetzt) { G.eingesetzt = true; UI.noten(-1); }
    d.spielt = true; const t = Klang.motiv(STELLE) || 3; G.spielbar = G.zeit + t; setTimeout(() => { d.spielt = false; }, t * 1000);
    return UI.sage('Sieben Töne, acht Stellen. An der vierten bleibt die Walze hängen. Dort fehlt etwas, das kein Ton ist.', 10);
  }
  if (d.art === 'spiegel') {
    if (G.erinnert) return UI.sage('Im Spiegel steht jemand, den du kennst.');
    if (!G.eingesetzt) return UI.sage('Im Spiegel steht jemand mit drei Fächern im Rucksack. Du nickst. Der Spiegel nickt lautlos zurück.', 9);
    G.erinnert = true; fuelle(0, { art: 'stille', heim: d }); Teilchen.band([G.held.x, .7, G.held.z], rucksack, '#f4f2ec', 50, .9); Klang.laut('klau', 1); Klang.laut('stille');
    Ringe.los(G.held.x, G.held.z, 6, 'stille'); G.zustand = 'pause'; setTimeout(() => UI.szene(RUECKBLICK, () => { G.zustand = 'spiel'; UI.sage('Deine Schritte. Du hörst sie zum ersten Mal. Jetzt weißt du auch, was in die vierte Stelle gehört.', 12); }), G.schnell ? 0 : 1500);
  }
}
function stilleEinsetzen(i) {
  const f = G.faecher[i]; if (!f || f.art !== 'stille') return;
  const d = G.dinge.find(q => q.art === 'spieluhr'); G.faecher[i] = null; G.stilleDrin = true; d.spielt = true; UI.noten(3);
  Teilchen.band(rucksack(), () => [d.x, .9, d.z], '#f4f2ec', 50, .8); Klang.laut('setz', 1);
  G.zustand = 'finale'; G.schluss = { t: 0, satz: -1, lied: false }; G.ziel = null; UI.finale(true); UI.sage('');
}
function finaleTick(dt) {
  const s = G.schluss, d = G.dinge.find(q => q.art === 'spieluhr'); s.t += dt; G.held.tempo *= .9;
  G.held.a = dreh(G.held.a, 0, dt * 2);
  if (!s.motiv && s.t > 1) { s.motiv = true; Klang.motiv([...STELLE], true, .42, .34); }
  if (!s.lied && s.t > 5.2) { s.lied = true; Klang.stueck(); G.welle = { x: d.x, z: d.z, r: 0, v: 3.4 }; }
  const n = Math.floor((s.t - 6.5) / 6.4); if (n > s.satz && n >= 0) { s.satz = n; UI.schlussSatz(n); }
}
