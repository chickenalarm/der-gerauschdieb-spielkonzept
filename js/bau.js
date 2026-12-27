// Geometrie-Baukasten. Jede Fläche hat zwei Farben: Gips (stumm) und ihre echte Farbe (klingend).
const _lin = new Map();
function lin(hex) {
  if (!_lin.has(hex)) _lin.set(hex, new THREE.Color(hex).convertSRGBToLinear());
  return _lin.get(hex);
}
const KREIDE = lin('#efece6');
function gips(hex) {
  const c = lin(hex), l = .2126 * c.r + .7152 * c.g + .0722 * c.b, s = .5 + .52 * Math.sqrt(l);
  return new THREE.Color(KREIDE.r * s, KREIDE.g * s, KREIDE.b * s);
}
function wuerfel(saat) { // reproduzierbarer Zufall
  let a = saat >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// Gemeinsame Werte für alle Stoffe: Klangwelle, die der Stadt Farbe gibt, und Guckloch um die Figur
const GL = {
  uWelle: { value: new THREE.Vector4(0, 0, -9, 0) }, // x, z, Radius
  uHeld: { value: new THREE.Vector4(0, 0, 1, -1e9) }, // Bildpunkt x, y, Radius, Tiefe
};

function stoff({ stadt = false, durchsichtig = 1 } = {}) {
  const u = { uLeben: { value: 0 }, uTon: { value: new THREE.Color(1, 1, 1) }, uTonK: { value: 0 }, uGlut: { value: 0 } };
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: durchsichtig < 1, opacity: durchsichtig });
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, GL);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aFarbe; attribute float aGlut; varying vec3 vFarbe; varying float vGlut; varying vec3 vWelt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFarbe = aFarbe; vGlut = aGlut; vWelt = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vFarbe; varying float vGlut; varying vec3 vWelt;
        uniform vec4 uWelle, uHeld; uniform vec3 uTon; uniform float uLeben, uTonK, uGlut; float klangK;`)
      .replace('#include <color_fragment>', `
        ${stadt ? `if (vWelt.y > .3 && vViewPosition.z < uHeld.w - .7) {
          float r = distance(gl_FragCoord.xy, uHeld.xy) / uHeld.z;
          if (r < 1.) { vec2 g = mod(gl_FragCoord.xy, 2.); if (r < .72 || g.x + g.y < 1.5) discard; }
        }` : ''}
        float dW = distance(vWelt.xz, uWelle.xy);
        float kW = ${stadt ? 'smoothstep(uWelle.z, uWelle.z - 2.2, dW)' : '0.'};
        klangK = max(kW, uLeben);
        vec3 grund = mix(vColor, vFarbe, klangK);
        grund = mix(grund, uTon * (.55 + .5 * dot(vColor, vec3(.333))), uTonK);
        diffuseColor.rgb *= grund;`)
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance += vFarbe * vGlut * klangK + uTon * uGlut;
        ${stadt ? 'float rW = uWelle.z - dW; if (uWelle.z > 0. && rW > 0.) totalEmissiveRadiance += vFarbe * .55 * smoothstep(3., 0., rW);' : ''}`);
  };
  m.customProgramCacheKey = () => stadt ? 'stadt' : 'ding';
  return m;
}

class Bau {
  constructor() { this.p = []; this.n = []; this.c = []; this.f = []; this.g = []; this.M = new THREE.Matrix4(); this._v = [0, 1, 2, 3].map(() => new THREE.Vector3()); }
  // Lage für alles, was danach kommt
  lage(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.M.makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z); return this;
  }
  // Dreieck oder Viereck, gegen den Uhrzeigersinn von außen gesehen. ab = Helligkeit je Ecke
  flaeche(ecken, o, ab) {
    const v = ecken.map((e, i) => this._v[i].set(...e).applyMatrix4(this.M));
    const n = new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[v.length - 1], v[0])).normalize();
    const f = lin(o.f), k = o.k ? lin(o.k) : gips(o.f), h = o.h || 1;
    const folge = v.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of folge) {
      const a = (ab ? ab[i] : 1) * h;
      this.p.push(v[i].x, v[i].y, v[i].z); this.n.push(n.x, n.y, n.z);
      this.c.push(k.r * a, k.g * a, k.b * a); this.f.push(f.r * a, f.g * a, f.b * a); this.g.push(o.g || 0);
    }
  }
  kiste(x, y, z, w, h, d, o) {
    const a = x - w / 2, b = x + w / 2, u = y, t = y + h, v = z - d / 2, r = z + d / 2, s = o.fuss ?? .8, S = [s, s, 1, 1];
    this.flaeche([[a, t, r], [b, t, r], [b, t, v], [a, t, v]], o);
    this.flaeche([[a, u, r], [b, u, r], [b, t, r], [a, t, r]], o, S);
    this.flaeche([[b, u, r], [b, u, v], [b, t, v], [b, t, r]], o, S);
    this.flaeche([[b, u, v], [a, u, v], [a, t, v], [b, t, v]], o, S);
    this.flaeche([[a, u, v], [a, u, r], [a, t, r], [a, t, v]], o, S);
    if (o.unten) this.flaeche([[a, u, v], [b, u, v], [b, u, r], [a, u, r]], o);
  }
  dach(x, y, z, w, h, d, quer, o, wand) { // Satteldach, First entlang x (quer=false) oder z
    const a = x - w / 2, b = x + w / 2, v = z - d / 2, r = z + d / 2, t = y + h;
    if (!quer) {
      this.flaeche([[a, y, r], [b, y, r], [b, t, z], [a, t, z]], o); this.flaeche([[b, y, v], [a, y, v], [a, t, z], [b, t, z]], o);
      this.flaeche([[b, y, r], [b, y, v], [b, t, z]], wand); this.flaeche([[a, y, v], [a, y, r], [a, t, z]], wand);
    } else {
      this.flaeche([[b, y, r], [b, y, v], [x, t, v], [x, t, r]], o); this.flaeche([[a, y, v], [a, y, r], [x, t, r], [x, t, v]], o);
      this.flaeche([[a, y, r], [b, y, r], [x, t, r]], wand); this.flaeche([[b, y, v], [a, y, v], [x, t, v]], wand);
    }
  }
  kegel(x, y, z, r0, r1, h, n, o) {
    const s = o.fuss ?? .85;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, A = [Math.sin(a), Math.cos(a)], B = [Math.sin(b), Math.cos(b)];
      const u0 = [x + A[0] * r0, y, z + A[1] * r0], u1 = [x + B[0] * r0, y, z + B[1] * r0], t0 = [x + A[0] * r1, y + h, z + A[1] * r1], t1 = [x + B[0] * r1, y + h, z + B[1] * r1];
      if (r1 > .001) { this.flaeche([u0, u1, t1, t0], o, [s, s, 1, 1]); this.flaeche([[x, y + h, z], t0, t1], o); }
      else this.flaeche([u0, u1, [x, y + h, z]], o, [s, s, 1]);
      if (o.unten) this.flaeche([[x, y, z], u1, u0], o, [s, s, s]);
    }
  }
  kugel(x, y, z, r, o, sy = 1, sx = 1, sz = 1, n = 8, m = 6) {
    const P = (i, j) => { const a = i / n * 6.28319, b = j / m * Math.PI; return [x + r * sx * Math.sin(b) * Math.sin(a), y + r * sy * Math.cos(b), z + r * sz * Math.sin(b) * Math.cos(a)]; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const A = P(i, j), B = P(i, j + 1), C = P(i + 1, j + 1), D = P(i + 1, j);
      if (j === 0) this.flaeche([A, B, C], o); else if (j === m - 1) this.flaeche([A, B, D], o); else this.flaeche([A, B, C, D], o);
    }
  }
  netz(material, schatten = true) {
    const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); F('aFarbe', this.f, 3); F('aGlut', this.g, 1);
    const m = new THREE.Mesh(g, material); m.castShadow = schatten; m.receiveShadow = true; return m;
  }
}

// ---------- Die Stadt ----------
const PUTZ = ['#e8b05c', '#dc8878', '#86b4c6', '#eedcb4', '#c98154', '#d9a0a8', '#f0c987'];
const ZIEGEL = ['#b8432f', '#cc5a3a', '#8f3a47', '#4d6477', '#a8502f'];
const RAND = 13;

// Zeichen an einer Stelle, auch außerhalb der Karte: Flüsse und Gräben laufen unter den Häusern weiter
function weitZeichen(k, x, z) {
  const B = k[0].length, H = k.length;
  if (x >= 0 && z >= 0 && x < B && z < H) return k[z][x];
  if (x >= 0 && x < B) { const c = k[z < 0 ? 0 : H - 1][x]; if (c === '~' || c === ':') return c; }
  return '#';
}

function haus(b, x, z, w, d, h, r, rnd, giebel) {
  const putz = PUTZ[rnd() * PUTZ.length | 0], ziegel = ZIEGEL[rnd() * ZIEGEL.length | 0], y = 0, W = w - .06, D = d - .06;
  const hell = .94 + rnd() * .1;
  b.lage();
  b.kiste(x, y, z, W, h, D, { f: putz, h: hell, fuss: .62 });
  b.kiste(x, y, z, W + .06, .16, D + .06, { f: '#8d8077', h: .92 });
  const quer = giebel ? false : d > w || (d === w && rnd() > .5);
  const rh = Math.min(giebel ? 1.6 : .95, (quer ? w : d) * (.42 + rnd() * .2));
  const flach = rnd() < .12 && !giebel;
  if (flach) {
    b.kiste(x, h, z, W + .14, .1, D + .14, { f: '#a59a90' });
    b.kiste(x + (rnd() - .5) * .4, h + .1, z, .34, .3, .34, { f: ziegel });
  } else {
    b.dach(x, h, z, W + .2, rh, D + .2, quer, { f: ziegel, h: hell }, { f: putz, h: hell });
    // Ziegelreihen als feine Stufen
    const n = giebel ? 8 : 3, sp = quer ? D + .22 : W + .22;
    for (let i = 1; i <= n; i++) for (const s of [-1, 1]) {
      const t = i / (n + 1), off = (quer ? W : D) / 2 * (1 - t) + .1 * (1 - t), yy = h + rh * t;
      if (quer) b.kiste(x + s * off, yy - .012, z, .05, .035, sp, { f: ziegel, h: .84 }); else b.kiste(x, yy - .012, z + s * off, sp, .035, .05, { f: ziegel, h: .84 });
    }
    const sx = x + (rnd() - .5) * w * .5, sz = z + (rnd() - .5) * d * .5;
    b.kiste(sx, h + rh * .25, sz, .2, rh * .75 + .22, .2, { f: '#9b5a45' }); b.kiste(sx, h + rh + .22, sz, .26, .06, .26, { f: '#6d5b55' });
  }
  // Fenster nach Süden und Osten, dort schaut die Kamera hin
  const reihe = Math.max(1, Math.floor((h - .25) / .62));
  const fenster = (fx, fy, fz, sued) => {
    const an = rnd() < .72, gl = { f: an ? '#ffc65c' : '#3f5a68', k: '#4a555c', g: an ? .85 : 0 };
    const e = .012, bw = .11, bh = .17;
    if (sued) {
      b.kiste(fx, fy - .03, fz + .01, bw * 2 + .1, bh * 2 + .08, .03, { f: '#f6ead2' });
      b.flaeche([[fx - bw, fy, fz + .03 + e], [fx + bw, fy, fz + .03 + e], [fx + bw, fy + bh * 2, fz + .03 + e], [fx - bw, fy + bh * 2, fz + .03 + e]], gl);
    } else {
      b.kiste(fx + .01, fy - .03, fz, .03, bh * 2 + .08, bw * 2 + .1, { f: '#f6ead2' });
      b.flaeche([[fx + .03 + e, fy, fz + bw], [fx + .03 + e, fy, fz - bw], [fx + .03 + e, fy + bh * 2, fz - bw], [fx + .03 + e, fy + bh * 2, fz + bw]], gl);
    }
  };
  for (let s = 0; s < reihe; s++) {
    const fy = .32 + s * .62;
    if (fy + .36 > h) break;
    for (let i = 0; i < w; i++) { const fx = x - w / 2 + .5 + i; if (s === 0 && i === 0 && rnd() < .6) tuer(b, fx, z + D / 2, rnd); else fenster(fx, fy, z + D / 2, true); }
    for (let i = 0; i < d; i++) fenster(x + W / 2, fy, z - d / 2 + .5 + i, false);
  }
}
function tuer(b, x, z, rnd) {
  const f = ['#2f6f73', '#8c2f3c', '#6b4a2f', '#2f4a7a'][rnd() * 4 | 0];
  b.kiste(x, 0, z + .01, .38, .68, .04, { f: '#f6ead2' }); b.kiste(x, 0, z + .03, .28, .6, .03, { f, k: '#8f8c88' }); b.kiste(x, 0, z + .08, .44, .07, .16, { f: '#a59a90' });
}
function turm(b, x, z, h, rnd) {
  b.lage(); b.kiste(x, 0, z, 1.1, h, 1.1, { f: '#e6cfa4', fuss: .6 }); b.kiste(x, h, z, 1.3, .14, 1.3, { f: '#b9aa94' });
  b.kiste(x, h + .14, z, .86, .7, .86, { f: '#eedcb4' }); b.kegel(x, h + .84, z, .74, 0, 1.7, 8, { f: '#3f7f74' }); b.kugel(x, h + 2.55, z, .09, { f: '#ffd45e', g: .4 });
  for (const s of [-.2, .2]) { b.kiste(x + s, h + .3, z + .44, .2, .42, .02, { f: '#ffc65c', k: '#4a555c', g: .8 }); b.kiste(x + .44, h + .3, z + s, .02, .42, .2, { f: '#ffc65c', k: '#4a555c', g: .8 }); }
}

function baueStadt(v, k) {
  const rnd = wuerfel(v.saat), b = new Bau(), B = k[0].length, H = k.length;
  const Z = (x, z) => weitZeichen(k, x, z), fest = c => c === '#' || c === ' ';
  const innen = v.innen;
  const x0 = -RAND, x1 = B + RAND, z0 = -RAND, z1 = H + RAND - 3;

  if (!innen) {
    // Häuser: jedes Feld gehört zu genau einem Haus. Wo nördlich Platz ist, bleibt das Haus niedrig.
    const weg = new Set(), key = (x, z) => x + ',' + z;
    const luft = (x, z) => { for (let n = 0; n < 4; n++) if (!fest(Z(x, z - 1 - n)) || !fest(Z(x - 1, z - 1 - n))) return n; return 4; };
    const drin = (x, z) => x >= 0 && z >= 0 && x < B && z < H;
    if (v.buehne) { // Titelbild: ein großes Dach im Vordergrund, davor nichts
      for (let z = 9; z < z1; z++) for (let x = x0; x < x1; x++) if (z > 12 || (x > 4 && x < 15)) weg.add(key(x, z));
      haus(b, 9.5, 11, 10, 4, 2.7, 1, rnd, true);
    }
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
      if (weg.has(key(x, z)) || !fest(Z(x, z))) continue;
      let w = 1 + (rnd() * 3 | 0), d = 1 + (rnd() * 2 | 0);
      const l0 = luft(x, z);
      const ok = (X, Y) => !weg.has(key(X, Y)) && fest(Z(X, Y)) && X < x1 && Y < z1 && Math.abs(luft(X, Y) - l0) <= 1;
      let bw = 1; while (bw < w && ok(x + bw, z)) bw++;
      let bd = 1; if (d === 2) { let alle = true; for (let i = 0; i < bw; i++) if (!ok(x + i, z + 1)) alle = false; if (alle) bd = 2; }
      let l = 9; for (let i = 0; i < bw; i++) for (let j = 0; j < bd; j++) { weg.add(key(x + i, z + j)); l = Math.min(l, luft(x + i, z + j)); }
      const cx = x + (bw - 1) / 2, cz = z + (bd - 1) / 2;
      const h = .8 + l * .48 + rnd() * .32 + (l >= 4 ? rnd() * .8 : 0);
      if (l >= 4 && bw === 1 && bd === 1 && rnd() < .16 && !drin(x, z)) turm(b, cx, cz, h + 1, rnd);
      else haus(b, cx, cz, bw, bd, h, l, rnd);
    }
  }

  // Straßen, Ufer, Gräben
  const pflaster = ['#a79c94', '#9f958f', '#b0a399', '#988f8b'];
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) {
    const c = Z(x, z);
    if (fest(c)) continue;
    b.lage();
    if (c === '~' || c === ':') {
      const t = c === '~' ? -.62 : -2.1, f = c === '~' ? '#2b6f86' : '#253a44';
      b.flaeche([[x - .5, t, z + .5], [x + .5, t, z + .5], [x + .5, t, z - .5], [x - .5, t, z - .5]], { f, k: c === '~' ? '#8d979a' : '#2c3a40' });
      const wand = (e, f2) => b.flaeche(e, { f: '#8f8279', h: f2 }, c === '~' ? [.7, .7, .95, .95] : [.16, .16, .85, .85]);
      const land = (X, Y) => { const q = Z(X, Y); return q !== '~' && q !== ':'; };
      const a = x - .5, d = x + .5, v0 = z - .5, r = z + .5;
      if (land(x - 1, z)) wand([[a, t, r], [a, t, v0], [a, 0, v0], [a, 0, r]].map(e => [e[0] + .001, e[1], e[2]]), 1);
      if (land(x + 1, z)) wand([[d, t, v0], [d, t, r], [d, 0, r], [d, 0, v0]], .8);
      if (land(x, z - 1)) wand([[a, t, v0], [d, t, v0], [d, 0, v0], [a, 0, v0]], .95);
      if (land(x, z + 1)) wand([[d, t, r], [a, t, r], [a, 0, r], [d, 0, r]], .8);
      continue;
    }
    if (innen) { // Dielen
      for (let i = 0; i < 3; i++) b.kiste(x, -.1, z - .333 + i * .333, .985, .1, .32, { f: ['#b98a5c', '#a97b50', '#c4966a'][rnd() * 3 | 0], h: .95 + rnd() * .1 });
      continue;
    }
    b.flaeche([[x - .5, -.03, z + .5], [x + .5, -.03, z + .5], [x + .5, -.03, z - .5], [x - .5, -.03, z - .5]], { f: '#6e655f', k: '#9b9893' });
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++)
      b.kiste(x - .25 + i * .5 + (rnd() - .5) * .02, -.05, z - .25 + j * .5, .455, .05 + rnd() * .018, .455, { f: pflaster[rnd() * 4 | 0], h: .95 + rnd() * .1 });
    // Kantsteine am Wasser
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([i, j]) => {
      const q = Z(x + i, z + j);
      if (q === '~' || q === ':') b.kiste(x + i * .43, -.02, z + j * .43, i ? .17 : 1, .075, j ? .17 : 1, { f: '#c9bdb0' });
    });
    if (c === 'x') kistenstapel(b, x, z, rnd);
    if (c === 't') baum(b, x, z, rnd);
  }
  if (innen) baueStube(b, B, H, rnd);
  return b.netz(stoff({ stadt: true }));
}

function kistenstapel(b, x, z, rnd) {
  const a = (rnd() - .5) * .3;
  b.lage(x, 0, z, a);
  if (rnd() < .5) {
    b.kiste(0, 0, 0, .8, .74, .78, { f: '#b57a44' });
    for (const y of [.06, .34, .62]) { b.kiste(0, y, .4, .84, .07, .03, { f: '#8a5a30' }); b.kiste(.41, y, 0, .03, .07, .82, { f: '#8a5a30' }); }
    b.kiste(-.08, .74, .04, .46, .4, .44, { f: '#c98d54' }); b.kiste(-.08, .9, .27, .5, .06, .02, { f: '#8a5a30' });
  } else {
    for (const [i, j, h] of [[-.2, .14, .72], [.22, .2, .66], [.02, -.22, .84]]) {
      b.kegel(i, 0, j, .19, .23, h / 2, 9, { f: '#a86c3a' }); b.kegel(i, h / 2, j, .23, .19, h / 2, 9, { f: '#a86c3a', fuss: 1 });
      b.kegel(i, h * .22, j, .222, .228, .05, 9, { f: '#4d5a60' }); b.kegel(i, h * .7, j, .222, .216, .05, 9, { f: '#4d5a60' });
    }
  }
}
function baum(b, x, z, rnd) {
  b.lage(x, 0, z, rnd() * 3);
  b.kiste(0, 0, 0, .7, .3, .7, { f: '#b5673f' }); b.kiste(0, .3, 0, .6, .03, .6, { f: '#5b4636' });
  b.kegel(0, .3, 0, .07, .05, .4, 6, { f: '#6d4c34' });
  b.kugel(0, .92, 0, .4, { f: '#4f9a4e' }, .95); b.kugel(.17, 1.2, .08, .25, { f: '#63b05a' }); b.kugel(-.16, 1.14, -.08, .24, { f: '#57a452' });
}

// Die Dachkammer: ein aufgeschnittenes Zimmer über dem Dächermeer
function baueStube(b, B, H, rnd) {
  const wand = { f: '#e2b48c', fuss: .7 }, holz = { f: '#8a5a38' };
  b.lage();
  b.kiste((B - 1) / 2, 0, 0, B, 1.9, .3, wand); // Nordwand
  b.kiste(0, 0, (H - 1) / 2, .3, 1.35, H, wand); b.kiste(B - 1, 0, (H - 1) / 2, .3, .5, H, wand); b.kiste((B - 1) / 2, 0, H - 1, B, .18, .3, wand);
  b.kiste((B - 1) / 2, .02, .17, B - .6, .16, .05, holz); b.kiste(.17, .02, (H - 1) / 2, .05, .16, H - .6, holz);
  for (const x of [1.4, 4.4, 7.4, 10.6]) { b.kiste(x, 0, .2, .16, 1.95, .16, holz); }
  b.kiste((B - 1) / 2, 1.85, .12, B + .2, .14, .3, holz); b.kiste(0, 1.3, (H - 1) / 2, .36, .12, H + .2, holz);
  for (const x of [2.9, 5.9]) { // Fenster mit Blick auf die Stadt
    b.kiste(x, .62, .16, .98, .9, .06, { f: '#f6ead2' });
    for (const s of [-.22, .22]) for (const t of [.68, 1.1]) b.kiste(x + s, t, .2, .38, .36, .02, { f: '#ffd98a', k: '#8fa3ad', g: .7 });
  }
  b.kiste(9.1, 0, .2, 1, 1.55, .08, { f: '#7a4a30' }); b.kiste(9.1, 0, .26, .78, 1.42, .05, { f: '#a4623c' }); b.kugel(8.82, .7, .32, .05, { f: '#ffd45e' }); // Tür
  b.kiste(5.5, 0, 4, 4.4, .012, 3, { f: '#b8433f' }); b.kiste(5.5, .004, 4, 3.8, .014, 2.4, { f: '#e8b05c' }); // Teppich
  b.kiste(10.9, 0, 5.8, .7, 1.1, 1.4, holz); for (let i = 0; i < 9; i++) b.kiste(10.72, .35 + (i % 3) * .3, 5.3 + (i / 3 | 0) * .42, .3, .2, .3, { f: PUTZ[rnd() * 7 | 0] }); // Regal
  // Das Haus darunter und das Dächermeer
  b.kiste((B - 1) / 2, -4, (H - 1) / 2, B + .2, 3.88, H + .2, { f: '#dc8878', fuss: .5 });
  for (let z = -RAND - 3; z < H + RAND; z += 2) for (let x = -RAND - 4; x < B + RAND + 4; x += 2) {
    if (x > -3 && x < B + 1 && z > -3 && z < H + 1) continue;
    const p = b.p.length, h = 1.4 + rnd() * 1.7;
    if (rnd() < .05) turm(b, x, z, h + 1.6, rnd); else haus(b, x + rnd() * .2, z, 2, 2, h, 4, rnd);
    for (let i = p + 1; i < b.p.length; i += 3) b.p[i] -= 4.2;
  }
}
