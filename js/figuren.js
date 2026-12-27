// Figuren und Gegenstände. Jede Funktion baut ein Objekt { g: Gruppe, stoffe: [...], zeige(dt, ding) }.

function gruppe(...netze) { const g = new THREE.Group(); netze.forEach(n => g.add(n)); return g; }
function teil(stoffM, bauen, schatten = true) { const b = new Bau(); bauen(b); return b.netz(stoffM, schatten); }
function klar(hex, deck = 1) { return new THREE.MeshBasicMaterial({ color: lin(hex).clone(), transparent: deck < 1, opacity: deck }); }

function baueHeld() {
  const m = stoff(), dunkel = '#2f5563', g = new THREE.Group();
  const rumpf = teil(m, b => {
    b.kegel(0, .17, 0, .25, .15, .42, 9, { f: '#e8a526', k: dunkel });
    b.kegel(0, .55, 0, .17, .13, .09, 9, { f: '#d8343f', k: '#e9e6de' });
    b.lage(0, .72, 0); b.kugel(0, 0, 0, .175, { f: '#e8a526', k: '#3a6474' }, 1.02);
    b.lage(0, .8, -.09, 0, -1.0); b.kegel(0, 0, 0, .13, 0, .27, 7, { f: '#e8a526', k: '#3a6474' });
    b.lage(0, .71, .062); b.kugel(0, 0, 0, .128, { f: '#f3cdb0', k: '#f1eee6' }, 1.02, 1, .95);
    for (const s of [-1, 1]) b.kugel(s * .046, .012, .118, .02, { f: '#1c2024', k: '#1c2024' }, 1.35, 1, .5, 6, 4);
  });
  const schal = teil(m, b => { b.kiste(0, -.3, 0, .1, .3, .035, { f: '#d8343f', k: '#e9e6de', fuss: .9 }); });
  schal.position.set(.13, .63, -.12);
  const beine = [-1, 1].map(s => { const n = teil(m, b => b.kiste(0, -.2, .02, .1, .2, .15, { f: '#4a3426', k: '#1c3640' })); n.position.set(s * .09, .21, 0); return n; });
  const sack = new THREE.Group();
  sack.add(teil(m, b => { b.kiste(0, 0, 0, .34, .36, .17, { f: '#9a6236', k: '#8b979b' }); b.kiste(0, .3, -.015, .37, .1, .21, { f: '#7c4b28', k: '#6f7c81' }); b.kegel(0, .4, 0, .035, .035, .05, 6, { f: '#7c4b28', k: '#4b5256' }); }));
  const taschen = [[-.115, .05], [0, .05], [.115, .05]].map(([x, y]) => {
    const mt = klar('#343c40'), n = new THREE.Mesh(new THREE.BoxGeometry(.095, .19, .07), mt);
    n.position.set(x, y + .1, -.115); n.castShadow = true; sack.add(n); return n;
  });
  sack.position.set(0, .25, -.23);
  g.add(rumpf, schal, sack, ...beine); g.scale.setScalar(1.14);
  let phase = 0;
  return { g, m, taschen, sack, zeige(dt, tempo, schleicht, faecher, zeit) {
    phase += dt * tempo * 4.4;
    const s = Math.min(1, tempo / 2.5);
    beine[0].rotation.x = Math.sin(phase) * .8 * s; beine[1].rotation.x = -Math.sin(phase) * .8 * s;
    const h = schleicht ? -.07 : 0;
    rumpf.position.y += (h + Math.abs(Math.sin(phase)) * .035 * s - rumpf.position.y) * Math.min(1, dt * 14);
    rumpf.rotation.x += ((schleicht ? .3 : .1 * s) - rumpf.rotation.x) * Math.min(1, dt * 9);
    sack.position.y = .25 + rumpf.position.y; sack.rotation.x = rumpf.rotation.x;
    schal.position.y = .63 + rumpf.position.y; schal.rotation.x = .15 + s * .9 + Math.sin(zeit * 5) * .1; schal.rotation.z = Math.sin(zeit * 3.3) * .12;
    taschen.forEach((t, i) => {
      const f = faecher[i], c = f ? lin(KLAENGE[f.art].farbe) : lin('#343c40');
      t.material.color.lerp(c, Math.min(1, dt * 12));
      const nah = f ? Math.max(0, 1 - f.t / 1.2) : 0;
      t.scale.setScalar((f ? 1.12 : .92) + nah * (.28 + Math.sin(zeit * 40) * .12));
    });
  } };
}

function baueWache() {
  const m = stoff(), g = new THREE.Group(), rot = '#cf2f3d', tief = '#232a3a';
  const rumpf = teil(m, b => {
    b.kegel(0, .3, 0, .27, .19, .52, 9, { f: rot }); b.kegel(0, .26, 0, .285, .275, .09, 9, { f: '#f0e6d2' });
    b.kegel(0, .8, 0, .2, .12, .1, 9, { f: '#e8c04a' });
    b.lage(0, .55, 0, 0, 0, .62); b.kiste(0, -.27, 0, .06, .56, .43, { f: '#f4efe4' });
  });
  const kopf = teil(m, b => {
    b.kugel(0, .1, 0, .145, { f: '#f0c6a6' }); b.kiste(0, .045, .13, .16, .035, .05, { f: '#6b4630' });
    for (const s of [-1, 1]) b.kugel(s * .05, .125, .128, .018, { f: '#1c2024', k: '#33393c' }, 1.2, 1, .5, 6, 4);
    b.kegel(0, .17, 0, .165, .15, .34, 9, { f: tief, k: '#8b8d92' }); b.kegel(0, .165, .03, .2, .19, .03, 9, { f: '#12161f', k: '#6f7276' });
    b.kiste(0, .26, .155, .09, .1, .02, { f: '#ffd45e' }); b.kugel(0, .57, .06, .06, { f: '#f4efe4' }, 1.6);
  });
  kopf.position.y = .88;
  const arm = teil(m, b => {
    b.kiste(0, -.3, 0, .1, .32, .11, { f: rot }); b.kugel(0, -.32, .02, .06, { f: '#f4efe4' });
    b.kegel(0, -.68, .05, .022, .022, 1.55, 6, { f: '#7c5434' });
    b.kiste(.05, .7, .05, .17, .17, .03, { f: '#c9d2d6' }); b.lage(0, .87, .05); b.kegel(0, 0, 0, .05, 0, .24, 5, { f: '#dfe6e8' });
  });
  arm.position.set(.27, .74, .02);
  const beine = [-1, 1].map(s => { const n = teil(m, b => { b.kiste(0, -.3, 0, .13, .32, .14, { f: '#f0e6d2' }); b.kiste(0, -.32, .03, .14, .15, .21, { f: tief }); }); n.position.set(s * .1, .33, 0); return n; });
  g.add(rumpf, kopf, arm, ...beine);
  m.userData.u.uLeben.value = 1;
  let phase = 0, schlaf = 0;
  return { g, m, kopf, zeige(dt, w, zeit) {
    const v = w.tempo || 0, s = Math.min(1, v / 1.4), art = w.klang && w.klang.art;
    phase += dt * v * 3.6;
    beine[0].rotation.x = Math.sin(phase) * .7 * s; beine[1].rotation.x = -Math.sin(phase) * .7 * s;
    arm.rotation.x = Math.sin(phase) * .12 * s;
    const sz = art === 'schnarchen' ? 1 : 0; schlaf += (sz - schlaf) * Math.min(1, dt * 5);
    const atem = Math.sin(zeit * 2.1) * .5 + .5;
    kopf.rotation.x = schlaf * (.5 + atem * .22); kopf.rotation.y = v < .1 && !sz && art !== 'klirren' ? Math.sin(zeit * .9 + w.nr) * .25 : 0;
    rumpf.position.y = Math.abs(Math.sin(phase)) * .04 * s - schlaf * .14; kopf.position.y = .88 + rumpf.position.y + schlaf * atem * .03;
    rumpf.rotation.x = schlaf * .16; beine.forEach(b => { b.position.y = .33 - schlaf * .02; });
    arm.position.y = .74 + rumpf.position.y; arm.rotation.z = schlaf * -.12;
    g.rotation.z = art === 'klirren' ? Math.sin(zeit * 47) * .012 : art === 'bellen' ? Math.max(0, Math.sin(zeit * 2.1)) * .08 : 0;
    if (w.tanzt) { g.position.y = Math.abs(Math.sin(zeit * 5.2 + w.nr)) * .16; g.rotation.z = Math.sin(zeit * 5.2 + w.nr) * .13; } else g.position.y = 0;
  } };
}

function baueLene() {
  const m = stoff(); m.userData.u.uLeben.value = 1;
  const n = teil(m, b => {
    b.kegel(0, 0, 0, .21, .1, .48, 9, { f: '#f7f1e4' }); b.kegel(0, .24, 0, .2, .15, .24, 9, { f: '#3f9fae' });
    b.kugel(0, .6, 0, .14, { f: '#f3cdb0' }); b.kugel(0, .635, -.03, .155, { f: '#a3502c' }, .95);
    for (const s of [-1, 1]) { b.kugel(s * .15, .54, -.02, .055, { f: '#a3502c' }, 1.9); b.kugel(s * .045, .6, .13, .017, { f: '#1c2024' }, 1.3, 1, .5, 6, 4); }
  });
  return { g: gruppe(n), m };
}

// ---------- Gegenstände ----------
const FORM = {
  fluss(d, k) {
    // Wasserfläche aus vielen kleinen Vierecken. Ihre Wellen laufen nur, solange der Fluss plätschert.
    const T = 3, zellen = [], H = k.length;
    for (let z = -RAND; z < H + RAND - 3; z++) for (let x = 0; x < k[0].length; x++) if (weitZeichen(k, x, z) === '~' && (z < 0 || z >= H || d.felder.some(f => f[0] === x && f[1] === z))) zellen.push([x, z]);
    const n = zellen.length * T * T * 6, P = new Float32Array(n * 3), C = new Float32Array(n * 3), basis = [];
    zellen.forEach(([x, z]) => { for (let i = 0; i < T; i++) for (let j = 0; j < T; j++) { const a = x - .5 + i / T, b = z - .5 + j / T, e = 1 / T; for (const q of [[a, b + e], [a + e, b + e], [a + e, b], [a, b + e], [a + e, b], [a, b]]) basis.push(q); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const netz = new THREE.Mesh(geo, mat); netz.receiveShadow = true; netz.frustumCulled = false;
    const tief = lin('#0f86c9'), hell = lin('#55c7f2'), schaum = lin('#f2fbff'), eisA = lin('#dfe2e0'), eisB = lin('#ffffff'), brand = lin('#ff5230'), brandB = lin('#ffd45e');
    let t = 0, fluss = 1, hoch = -.13, ton = new THREE.Color(), tonK = 0; const c = new THREE.Color(), e = new THREE.Color();
    return { g: gruppe(netz), zeige(dt, D, zeit) {
      const art = D.klang && D.klang.art, fl = art === 'plaetschern' ? 1 : art === 'knistern' ? .8 : 0;
      fluss += (fl - fluss) * Math.min(1, dt * 4.5);
      if (fluss < .004 && D._still && art === D._art) return; // eingefroren: nichts zu tun
      D._still = fluss < .004 && Math.abs(hoch - (art === 'schritte' ? -.52 : art === 'ticken' && !D.ebbe ? -.02 : -.1)) < .01; D._art = art;
      t += dt * fluss * 1.6;
      hoch += ((art === 'schritte' ? -.52 : art === 'ticken' && !D.ebbe ? -.02 : -.1) - hoch) * Math.min(1, dt * 6);
      if (art && art !== 'plaetschern') ton.lerp(lin(KLAENGE[art].farbe), .2);
      tonK += ((art && art !== 'plaetschern' ? .5 : 0) - tonK) * Math.min(1, dt * 4);
      for (let i = 0; i < basis.length; i++) {
        const [x, z] = basis[i], w = Math.sin(z * 2.1 - t * 3 + x * 1.3) * .045 + Math.sin(z * 4.3 - t * 5.1 - x * 2.7) * .03 + Math.sin(x * 5 + z * 1.1 + t * 1.7) * .018;
        P[i * 3] = x; P[i * 3 + 1] = hoch + w * 1.1; P[i * 3 + 2] = z;
        const h = Math.max(0, Math.min(1, w * 8 + .45));
        if (art === 'knistern') c.copy(brand).lerp(brandB, h); else { c.copy(tief).lerp(hell, h); if (w > .052) c.lerp(schaum, .8); }
        e.copy(eisA).lerp(eisB, h); if (tonK > .01) e.lerp(ton, tonK);
        c.lerp(e, 1 - fluss);
        C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b;
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    } };
  },
  glas(d) {
    const m = stoff({ durchsichtig: .8 }), r = stoff(), x0 = Math.min(...d.felder.map(f => f[0])), x1 = Math.max(...d.felder.map(f => f[0])), z = d.felder[0][1], L = x1 - x0 + 1, mx = (x0 + x1) / 2;
    const platte = teil(m, b => { for (const [x] of d.felder) for (let i = 0; i < 2; i++) b.kiste(x - .25 + i * .5, -.06, z, .47, .06, .86, { f: '#ff9fd2', k: '#ffffff', g: .12, fuss: 1 }); }, false);
    const rahmen = teil(r, b => { for (const s of [-1, 1]) b.kiste(mx, -.1, z + s * .47, L + .1, .13, .07, { f: '#7a6a72' }); for (let i = 0; i <= L; i++) b.kiste(x0 - .5 + i, -.12, z, .06, .06, .94, { f: '#7a6a72' }); });
    const pkt = []; const rnd = wuerfel(5); for (const [x] of d.felder) for (let i = 0; i < 5; i++) { let a = x + (rnd() - .5) * .8, c = z + (rnd() - .5) * .7; for (let j = 0; j < 3; j++) { const a2 = a + (rnd() - .5) * .5, c2 = c + (rnd() - .5) * .5; pkt.push(a, .012, c, a2, .012, c2); a = a2; c = c2; } }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pkt, 3));
    const risse = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: lin('#ffffff').clone(), transparent: true }));
    return { g: gruppe(platte, rahmen, risse), stoffe: [m, r], zeige(dt, D) {
      const kl = D.klang && D.klang.art === 'klirren' ? 1 : 0;
      platte.visible = risse.visible = !(D.scherben > 0);
      m.opacity += ((kl ? .5 : .97) - m.opacity) * Math.min(1, dt * 6); risse.material.opacity += (kl * .9 - risse.material.opacity) * Math.min(1, dt * 6);
      platte.position.y = D.klang && D.klang.art === 'plaetschern' ? -.35 + Math.sin(performance.now() / 300) * .04 : 0;
    } };
  },
  mauer(d) {
    const m = stoff(), rnd = wuerfel(9);
    const n = teil(m, b => {
      b.kiste(0, 0, 0, .9, 1.06, 1, { f: '#8d7a70' });
      for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
        const o = (r % 2 ? .17 : 0) - .33 + i * .33; if (Math.abs(o) > .45) continue;
        b.kiste(s * .46, .02 + r * .21, o, .1, .185, .3, { f: ['#b9614a', '#a85642', '#c97058'][rnd() * 3 | 0], h: .9 + rnd() * .16, fuss: 1 });
      }
      for (let i = 0; i < 3; i++) b.kiste(0, 1.05, -.33 + i * .33, 1.04, .12, .3, { f: '#cbb9a8' });
    });
    return { g: gruppe(n), stoffe: [m], zeige(dt, D) { zerfall(n, D); } };
  },
  tor(d) {
    const m = stoff(), s = stoff();
    const bogen = teil(s, b => { for (const q of [-1, 1]) b.kiste(0, 0, q * .56, .5, 1.5, .2, { f: '#b3a294' }); b.kiste(0, 1.42, 0, .56, .24, 1.34, { f: '#c9bdb0' }); b.kugel(0, 1.8, 0, .13, { f: '#e8c04a' }); });
    const gitter = teil(m, b => { for (let i = 0; i < 5; i++) { b.kiste(0, .06, -.36 + i * .18, .07, 1.28, .06, { f: '#4b5d68', k: '#8b9296' }); b.lage(0, .07, -.36 + i * .18, 0, Math.PI); b.kegel(0, 0, 0, .05, 0, .1, 4, { f: '#4b5d68', k: '#8b9296' }); b.lage(); } for (const y of [.3, .75, 1.18]) b.kiste(0, y, 0, .09, .07, .9, { f: '#5c707c', k: '#a0a7aa' }); });
    let o = d.offen ? 1 : 0;
    return { g: gruppe(bogen, gitter), stoffe: [m, s], zeige(dt, D) { o += ((D.offen ? 1 : 0) - o) * Math.min(1, dt * 9); gitter.position.y = o * 1.12; gitter.scale.y = 1 - o * .72; zerfall(gitter, D, o * 1.12); if (D.weg) gitter.visible = false; } };
  },
  hecke(d) {
    const m = stoff(), rnd = wuerfel(3);
    const n = teil(m, b => { for (let i = 0; i < 34; i++) { b.lage((rnd() - .5) * .8, rnd() * .75, (rnd() - .5) * .8, rnd() * 6, (rnd() - .5) * 1.9, (rnd() - .5) * 1.9); b.kegel(0, 0, 0, .13 + rnd() * .08, 0, .34 + rnd() * .35, 5, { f: ['#3f7f45', '#4f9350', '#356b3c'][rnd() * 3 | 0], h: .85 + rnd() * .3 }); } b.lage(); for (let i = 0; i < 8; i++) b.kugel((rnd() - .5) * .85, .3 + rnd() * .7, .4 + rnd() * .08, .055, { f: '#e8475a' }, 1, 1, 1, 6, 4); });
    return { g: gruppe(n), stoffe: [m], zeige(dt, D) { if (D.brennt > 0) { n.scale.y = .25 + .75 * D.brennt / 1.6; m.userData.u.uGlut.value = .5; } n.visible = !D.weg; } };
  },
  statue(d) {
    const m = stoff(), sockel = stoff(), g = new THREE.Group();
    const fuss = teil(sockel, b => { b.kiste(0, 0, 0, .82, .16, .82, { f: '#9d948c' }); b.kiste(0, .16, 0, .66, .3, .66, { f: '#b5aca3' }); b.kiste(0, .46, 0, .76, .07, .76, { f: '#c5bcb2' }); b.kiste(0, .22, .34, .3, .14, .02, { f: '#e8c04a' }); });
    const figur = new THREE.Group();
    const st = { f: '#7fa394', k: '#c9c7c0' };
    const rumpf = teil(m, b => {
      b.kegel(0, .22, 0, .2, .15, .4, 8, st); b.kegel(0, .3, 0, .24, .21, .08, 8, st); b.kugel(0, .76, 0, .13, st); b.kiste(0, .72, .12, .12, .04, .06, st);
      b.lage(0, .86, 0); b.kiste(0, 0, 0, .46, .06, .2, st); b.kiste(0, .05, 0, .26, .1, .17, st);
      b.lage(.18, .55, .06, 0, -1.0, -.3); b.kiste(0, 0, 0, .08, .36, .09, st); b.lage(-.19, .32, 0, 0, 0, -.1); b.kiste(0, 0, 0, .09, .34, .1, st);
      b.lage(.1, .78, .3, 0, 1.2); b.kegel(0, 0, 0, .03, .03, .22, 6, { f: '#e8c04a', k: '#dcd9d0' }); b.kegel(0, .2, 0, .03, .11, .14, 8, { f: '#e8c04a', k: '#dcd9d0' });
    });
    const beine = [-1, 1].map(s => { const n = teil(m, b => { b.kiste(0, -.26, 0, .11, .28, .12, st); b.kiste(0, -.27, .04, .12, .07, .19, st); }); n.position.set(s * .09, .26, 0); return n; });
    figur.add(rumpf, ...beine); figur.position.y = .53; g.add(fuss, figur);
    g.rotation.y = d.blick !== undefined ? d.blick : 0;
    let ph = 0;
    return { g, stoffe: [m, sockel], zeige(dt, D, zeit) {
      if (D.geht > 0) { ph += dt * 9; beine[0].rotation.x = Math.sin(ph) * .8; beine[1].rotation.x = -Math.sin(ph) * .8; figur.position.y = .53 + Math.abs(Math.sin(ph)) * .08; g.rotation.z = Math.sin(ph) * .06; }
      else { beine.forEach(b => b.rotation.x *= .8); figur.position.y = .53; g.rotation.z = 0; }
      const art = D.klang && D.klang.art;
      rumpf.rotation.z = art === 'bellen' ? Math.max(0, Math.sin(zeit * 2.1)) * .12 : art === 'schnarchen' ? Math.sin(zeit * 2) * .06 : 0;
      zerfall(g, D);
    } };
  },
  hund(d) {
    const m = stoff(), fell = { f: '#c77a34' }, hell = { f: '#f2ddbd' };
    const huette = teil(stoff(), b => { b.lage(.75, 0, 0, Math.PI / 2); b.kiste(0, 0, 0, .7, .5, .7, { f: '#a9503c' }); b.dach(0, .5, 0, .86, .32, .8, true, { f: '#4d6477' }, { f: '#a9503c' }); b.kiste(0, 0, -.36, .34, .38, .02, { f: '#2a2024', k: '#3c4245' }); });
    const leib = teil(m, b => { b.kiste(0, .18, -.05, .26, .24, .5, fell); b.kiste(0, .16, .12, .2, .12, .18, hell); for (const [x, z] of [[-.09, .13], [.09, .13], [-.09, -.24], [.09, -.24]]) b.kiste(x, 0, z, .08, .2, .09, fell); b.kegel(0, .36, .2, .11, .1, .06, 7, { f: '#d8343f' }); });
    const kopf = teil(m, b => { b.kiste(0, 0, 0, .25, .22, .22, fell); b.kiste(0, -.01, .16, .14, .12, .14, hell); b.kugel(0, .09, .24, .035, { f: '#1c2024' }); for (const s of [-1, 1]) { b.kiste(s * .13, .04, -.02, .05, .2, .11, { f: '#7d4420' }); b.kugel(s * .065, .15, .11, .02, { f: '#1c2024' }, 1.2, 1, .6, 6, 4); } });
    kopf.position.set(0, .4, .27);
    const schwanz = teil(m, b => b.kiste(0, 0, 0, .06, .26, .06, fell)); schwanz.position.set(0, .38, -.28); schwanz.rotation.x = -.6;
    const tier = new THREE.Group(); tier.add(leib, kopf, schwanz); tier.rotation.y = d.blick || 0;
    let lieg = 0;
    return { g: gruppe(huette, tier), stoffe: [m], zeige(dt, D, zeit) {
      const art = D.klang && D.klang.art, wach = art === 'bellen';
      lieg += ((wach || art === 'schritte' ? 0 : 1) - lieg) * Math.min(1, dt * 4);
      tier.position.y = -lieg * .13; schwanz.rotation.z = Math.sin(zeit * (art === 'ticken' ? 5.4 : wach ? 3 : 15)) * (art === 'klirren' ? 0 : .6);
      kopf.position.y = .4 - (art === 'schnarchen' ? .12 : 0); kopf.rotation.x = D.bellt > 0 ? -.5 : wach && D.miss > 0 ? -.2 : 0;
      if (art === 'schritte') { tier.rotation.y += dt * 4; tier.position.x = Math.sin(tier.rotation.y) * .1; }
    } };
  },
  uhr(d) {
    const m = stoff();
    const kasten = teil(m, b => {
      b.kiste(0, 0, 0, .82, .22, .66, { f: '#6d4a33' }); b.kiste(0, .22, 0, .62, 1.0, .5, { f: '#8b5e3c' }); b.kiste(0, .34, .25, .36, .74, .03, { f: '#f0d9a8', k: '#5b6266' });
      b.kiste(0, 1.22, 0, .86, .8, .6, { f: '#a06c44' }); b.dach(0, 2.02, 0, .96, .34, .7, true, { f: '#6d4a33' }, { f: '#8b5e3c' }); b.kugel(0, 2.42, 0, .07, { f: '#ffd45e' });
      b.lage(0, 1.62, .31, 0, Math.PI / 2); b.kegel(0, 0, 0, .33, .33, .03, 20, { f: '#ffd02e' }); b.kegel(0, .03, 0, .29, .29, .015, 20, { f: '#fdf6e3' });
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.lage(Math.sin(a) * .24, 1.62 + Math.cos(a) * .24, .36); b.kiste(0, -.02, 0, .025, .04, .01, { f: '#2a2024', k: '#3c4245' }); }
    });
    const zeiger = (l, w) => { const n = teil(m, b => b.kiste(0, -.02, 0, w, l, .015, { f: '#2a2024', k: '#2c3235' })); n.position.set(0, 1.62, .37); return n; };
    const gross = zeiger(.24, .03), klein = zeiger(.15, .045), pendel = teil(m, b => { b.kiste(0, -.5, 0, .025, .5, .02, { f: '#e8c04a' }); b.lage(0, -.5, 0, 0, Math.PI / 2); b.kegel(0, 0, 0, .1, .1, .03, 12, { f: '#ffd02e' }); });
    pendel.position.set(0, 1.04, .29); gross.position.z = .385;
    let t = 0;
    klein.rotation.z = -1.66; gross.rotation.z = -1.05;
    return { g: gruppe(kasten, gross, klein, pendel), stoffe: [m], zeige(dt, D) { const an = D.klang && D.klang.art === 'ticken'; if (an) { t += dt; pendel.rotation.z = Math.sin(t * Math.PI / TAKT) * .28; gross.rotation.z -= dt * .5; klein.rotation.z -= dt * .042; } } };
  },
  getriebe(d) {
    const m = stoff(), rad = (r, n, f) => teil(m, b => { b.lage(0, 0, 0, 0, Math.PI / 2); b.kegel(0, -.05, 0, r, r, .1, 14, { f, unten: true }); b.kegel(0, .05, 0, r * .3, r * .3, .06, 8, { f: '#5c707c' }); for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.lage(Math.sin(a) * r, Math.cos(a) * r, 0, 0, 0, -a); b.kiste(0, -.04, 0, .09, .13, .1, { f }); } });
    const kasten = teil(m, b => { b.kiste(0, 0, -.18, .92, .7, .42, { f: '#6d4a33' }); b.kiste(0, .7, -.18, 1, .07, .5, { f: '#8b5e3c' }); b.kegel(.36, .77, -.18, .05, .05, .42, 7, { f: '#7a6a72' }); b.kugel(.36, 1.2, -.18, .085, { f: '#ffd45e' }); });
    const a = rad(.26, 9, '#e8b23c'), c = rad(.17, 6, '#c9803a'); a.position.set(-.16, .36, .1); c.position.set(.27, .5, .1);
    return { g: gruppe(kasten, a, c), stoffe: [m], zeige(dt, D) { if (D.klang && D.klang.art === 'ticken') { a.rotation.z += dt * 2; c.rotation.z -= dt * 3; } else if (D.klang && D.klang.art === 'schritte') { a.rotation.z += Math.sin(performance.now() / 90) * .04; } } };
  },
  bruecke(d) {
    const m = stoff(), x0 = Math.min(...d.felder.map(f => f[0])), L = d.felder.length, z = d.felder[0][1];
    const klappe = teil(m, b => { for (let i = 0; i < L * 4; i++) b.kiste(.125 + i * .25, -.08, 0, .225, .09, .92, { f: i % 2 ? '#a9743f' : '#b9824a', unten: true }); for (const s of [-1, 1]) b.kiste(L / 2, -.02, s * .46, L, .1, .06, { f: '#5c707c' }); });
    klappe.position.set(x0 - .5, .02, z);
    const pfosten = teil(stoff(), b => { for (const s of [-1, 1]) { b.kiste(x0 - .62, 0, z + s * .62, .2, 1.1, .2, { f: '#6d4a33' }); b.kugel(x0 - .62, 1.18, z + s * .62, .12, { f: '#e8c04a' }); } });
    let p = d.unten ? 0 : 1;
    return { g: gruppe(klappe, pfosten), stoffe: [m], frei: true, zeige(dt, D) { p += ((D.unten ? 0 : 1) - p) * Math.min(1, dt * 14); klappe.rotation.z = p * 1.2; } };
  },
  feuer(d) {
    const m = stoff(), flamme = new THREE.Group();
    const schale = teil(m, b => { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; b.lage(Math.sin(a) * .16, 0, Math.cos(a) * .16, a, .28); b.kiste(0, 0, 0, .06, .56, .06, { f: '#4b4a52' }); } b.lage(); b.kegel(0, .48, 0, .16, .34, .2, 10, { f: '#5b5661', unten: true }); b.kegel(0, .66, 0, .29, .27, .03, 10, { f: '#ff8a3c', k: '#4b4f52', g: .4 }); });
    const lagen = [['#ff5230', .24, .62], ['#ff9a2e', .17, .46], ['#ffe27a', .1, .3]].map(([f, r, h], i) => { const n = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), klar(f)); n.position.y = h / 2; n.userData.h = h; flamme.add(n); n.position.z = i * .1; n.position.x = i * .04; return n; });
    flamme.position.y = .68;
    const schein = new THREE.Mesh(new THREE.CircleGeometry(LICHTKREIS, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; uniform float a; void main(){ float r = length(u); gl_FragColor = vec4(1., .74, .3, a * (.16 + .5 * smoothstep(.955, .985, r))); }' }));
    schein.rotation.x = -Math.PI / 2; schein.position.y = .03; schein.renderOrder = 1;
    const licht = new THREE.PointLight(lin('#ffc06a'), 0, LICHTKREIS * 1.7, 1.4); licht.position.y = 1.5;
    let k = 0;
    return { g: gruppe(schale, flamme, schein, licht), stoffe: [m], zeige(dt, D, zeit) {
      const an = D.klang && D.klang.art === 'knistern' ? 1 : 0; k += (an - k) * Math.min(1, dt * 7);
      flamme.visible = k > .02;
      lagen.forEach((n, i) => { const f = .85 + Math.sin(zeit * (11 + i * 4) + i) * .13 + Math.sin(zeit * 23 + i * 2) * .07; n.scale.set(k * (1.1 - f * .15), k * f, k * (1.1 - f * .15)); n.position.y = n.userData.h * k * f / 2; });
      licht.intensity = k * (G.dunkel ? 1.9 : .8) * (.93 + Math.sin(zeit * 13) * .05); schein.visible = G.dunkel; schein.material.uniforms.a.value = k * .75;
    } };
  },
  brunnen(d) {
    const m = stoff();
    const n = teil(m, b => { b.kegel(0, 0, 0, .5, .5, .34, 12, { f: '#a59a90' }); b.kegel(0, .34, 0, .53, .53, .06, 12, { f: '#c9bdb0' }); b.kegel(0, .4, 0, .13, .1, .5, 8, { f: '#a59a90' }); b.kegel(0, .86, 0, .12, .27, .1, 10, { f: '#c9bdb0', unten: true }); b.kugel(0, 1.08, 0, .1, { f: '#e8c04a' }, 1.3); });
    const wm = klar('#1ba3e8'), w = new THREE.Mesh(new THREE.CircleGeometry(.45, 14), wm); w.rotation.x = -Math.PI / 2; w.position.y = .405;
    const leer = lin('#e8e8e4'), voll = lin('#2fb0ee');
    return { g: gruppe(n, w), stoffe: [m], zeige(dt, D, zeit) { const an = D.klang && D.klang.art === 'plaetschern'; wm.color.lerp(an ? voll : leer, Math.min(1, dt * 5)); if (an && Math.random() < dt * 34) { const a = Math.random() * 6.283; Teilchen.los({ x: D.x + Math.sin(a) * .22, y: .97, z: D.z + Math.cos(a) * .22, vx: Math.sin(a) * .5, vy: .7, vz: Math.cos(a) * .5, g: 4.6, l: .5, s: .05, f: '#7fd4ff' }); } } };
  },
  scheibe(d) {
    const m = stoff(), gm = stoff({ durchsichtig: .8 });
    const rahmen = teil(m, b => { b.kiste(0, 0, -.12, .98, .3, .5, { f: '#2f6f73' }); for (const s of [-1, 1]) b.kiste(s * .46, .3, .1, .08, .95, .1, { f: '#2f6f73' }); b.kiste(0, 1.22, .1, 1.04, .1, .14, { f: '#2f6f73' }); b.kiste(0, .3, -.32, .98, .95, .08, { f: '#e8c987' });
      for (let i = 0; i < 6; i++) b.flaeche([[-.52 + i * .1733, 1.12, .52], [-.52 + (i + 1) * .1733, 1.12, .52], [-.52 + (i + 1) * .1733, 1.36, .12], [-.52 + i * .1733, 1.36, .12]], { f: i % 2 ? '#d8343f' : '#f7f1e4' });
      b.kugel(-.2, .46, -.1, .12, { f: '#5fb7a6' }, 1.3); b.kegel(-.2, .6, -.1, .04, .05, .1, 6, { f: '#5fb7a6' }); b.kugel(.16, .42, -.08, .1, { f: '#e8475a' }); b.kegel(.18, .5, -.08, .025, .025, .16, 6, { f: '#e8475a' }); });
    const glas = teil(gm, b => b.kiste(0, .32, .12, .86, .9, .03, { f: '#ff9fd2', k: '#ffffff', g: .1 }), false);
    return { g: gruppe(rahmen, glas), stoffe: [m, gm], zeige(dt, D) { const kl = D.klang && D.klang.art === 'klirren'; gm.opacity += ((kl ? .42 : .72) - gm.opacity) * Math.min(1, dt * 5); } };
  },
  muehle(d) {
    const m = stoff(), rad = new THREE.Group();
    const h = teil(m, b => { b.kiste(.08, 0, 0, .8, 1.05, .92, { f: '#b98552' }); for (const y of [.25, .55, .85]) b.kiste(.08, y, .47, .82, .03, .02, { f: '#8a5a30' }); b.dach(.08, 1.05, 0, 1, .5, 1.08, true, { f: '#b8432f' }, { f: '#b98552' }); b.kiste(.14, .3, .47, .22, .3, .03, { f: '#ffc65c', k: '#4a555c', g: .8 }); });
    rad.add(teil(m, b => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; b.lage(0, Math.cos(a) * .3, Math.sin(a) * .3, 0, a); b.kiste(0, -.3, 0, .07, .62, .05, { f: '#8a5a30' }); b.kiste(0, .28, 0, .3, .12, .05, { f: '#a9743f', unten: true }); } b.lage(0, 0, 0, 0, 0, Math.PI / 2); b.kegel(0, -.2, 0, .09, .09, .5, 8, { f: '#5c707c', unten: true }); }));
    rad.position.set(-.56, .42, 0);
    let v = 0;
    return { g: gruppe(h, rad), stoffe: [m], zeige(dt, D) { v += ((D.dreht ? 1 : 0) - v) * Math.min(1, dt * 3); rad.rotation.x += dt * v * 2.4; } };
  },
  bett(d) {
    const m = stoff(); m.userData.u.uLeben.value = 0;
    const n = teil(m, b => { b.kiste(0, .12, 0, 1.9, .2, .86, { f: '#8a5a38' }); b.kiste(-.96, 0, 0, .08, .75, .92, { f: '#7a4a30' }); b.kiste(.96, 0, 0, .08, .5, .92, { f: '#7a4a30' }); b.kiste(0, .32, 0, 1.82, .1, .8, { f: '#f7f1e4' }); b.kiste(.28, .4, 0, 1.24, .06, .86, { f: '#3f9fae' }); b.kiste(-.66, .42, 0, .36, .12, .56, { f: '#ffffff' }); b.kiste(-.96, .75, .3, .05, .16, .03, { f: '#d8343f' }); });
    return { g: gruppe(n), stoffe: [m], mitte: true, zeige() {} };
  },
  haken(d) {
    const m = stoff();
    const n = teil(m, b => { b.lage(-.34, 0, 0); b.kiste(0, .5, 0, .03, .55, .7, { f: '#f3d9bd', k: '#ffffff' }); for (let i = -1; i < 2; i++) b.kiste(.01, .54, i * .21, .03, .26, .16, { f: '#fff3dc', k: '#cfd0cc' }); b.kiste(.05, 1.12, 0, .1, .05, .05, { f: '#4b5d68' }); b.kiste(.1, 1.12, 0, .04, .14, .05, { f: '#4b5d68' }); });
    return { g: gruppe(n), stoffe: [m], zeige() {} };
  },
  spiegel(d) {
    const m = stoff();
    const oval = (r, y) => { const s = new THREE.Shape(); s.absellipse(0, y, r * .58, r, 0, Math.PI * 2); return new THREE.ShapeGeometry(s, 28); };
    const n = teil(m, b => { for (const s of [-1, 1]) { b.kiste(s * .4, 0, 0, .07, 1.15, .07, { f: '#e8c04a' }); b.kiste(s * .4, 0, 0, .1, .06, .5, { f: '#e8c04a' }); b.kugel(s * .4, 1.2, 0, .06, { f: '#ffd45e' }); } });
    const rahmen = new THREE.Mesh(oval(.66, .82), klar('#c99a34')), glas = new THREE.Mesh(oval(.59, .82), klar('#b9d3da')); rahmen.position.z = .02; glas.position.z = .03;
    const bild = new THREE.Group(); // der Schatten im Spiegel
    const f = klar('#22383f'), k = new THREE.Shape(); k.moveTo(-.2, .24); k.lineTo(-.13, .68); k.quadraticCurveTo(-.16, .98, 0, 1.0); k.quadraticCurveTo(.16, .98, .13, .68); k.lineTo(.2, .24); k.closePath();
    const leib = new THREE.Mesh(new THREE.ShapeGeometry(k), f), ge = new THREE.Mesh(new THREE.CircleGeometry(.095, 18), klar('#f1eee6')); ge.position.set(0, .81, .003); bild.add(leib, ge);
    for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CircleGeometry(.014, 10), klar('#1c2024')); a.position.set(s * .034, .82, .006); a.scale.y = 1.4; bild.add(a); }
    const farbe = [f, ge.material]; bild.position.z = .035;
    return { g: gruppe(n, rahmen, glas, bild), stoffe: [m], zeige(dt, D) { const dx = G.held.x - D.x; bild.position.x = Math.max(-.14, Math.min(.14, dx * .12)); const nah = Math.max(.72, 1.05 - Math.max(0, G.held.z - D.z) * .07); bild.scale.set(nah, nah, 1); bild.position.y = .82 * (1 - nah) * .8; if (G.erinnert) farbe[0].color.lerp(lin('#e8a526'), Math.min(1, dt * 2)); } };
  },
  spieluhr(d) {
    const m = stoff(); const n = teil(m, b => {
      b.kiste(0, .52, 0, .98, .07, .8, { f: '#8a5a38' }); for (const [x, z] of [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]]) b.kiste(x, 0, z, .08, .52, .08, { f: '#7a4a30' });
      b.kiste(0, .59, 0, .74, .16, .5, { f: '#b8432f' }); b.kiste(0, .75, -.24, .74, .4, .04, { f: '#cc5a3a' }); b.kiste(0, .8, -.21, .6, .28, .02, { f: '#ffe2a0' }); });
    const walze = new THREE.Group(); walze.add(teil(m, b => { b.lage(-.3, 0, 0, 0, 0, -Math.PI / 2); b.kegel(0, 0, 0, .085, .085, .6, 12, { f: '#e8c04a' }); b.lage(.34, -.02, 0); b.kiste(0, 0, .04, .03, .03, .14, { f: '#5c707c' }); b.kugel(0, .015, .13, .035, { f: '#2a2024' }); }));
    walze.position.set(0, .8, .03);
    const stifte = MELODIE.map((t, i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(.045, .06, .045), klar('#59646a')); s.position.set(-.25 + i * .072, .1, 0); walze.add(s); return s; });
    return { g: gruppe(n, walze), stoffe: [m], stifte, zeige(dt, D, zeit) {
      if (D.spielt) walze.rotation.x += dt * 1.3;
      stifte.forEach((s, i) => { const an = G.eingesetzt && (i !== 3 || G.stilleDrin); s.material.color.lerp(lin(an ? (i === 3 ? '#ffffff' : '#ffd45e') : '#59646a'), Math.min(1, dt * 4)); s.scale.y = an ? 1.7 : i === 3 && G.eingesetzt ? .3 : 1; });
    } };
  },
};
function zerfall(n, D, y0 = 0) { // zerfließen oder verschwinden
  if (D.zerfall > 0) { const k = D.zerfall / 1; n.scale.set(1 + (1 - k) * .35, Math.max(.02, k), 1 + (1 - k) * .35); n.position.y = y0; }
  if (D.weg) n.visible = false;
}

function baueTon() {
  const g = new THREE.Group(), mat = klar('#ffffff');
  const kopf = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 9), mat); kopf.scale.set(1.2, .82, .8); kopf.rotation.z = .35;
  const hals = new THREE.Mesh(new THREE.BoxGeometry(.045, .62, .045), mat); hals.position.set(.17, .36, 0);
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.05, -.16, .22, -.24); s.quadraticCurveTo(.27, -.36, .2, -.46); s.quadraticCurveTo(.22, -.32, 0, -.2); s.closePath();
  const fahne = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }), mat); fahne.position.set(.18, .67, -.015);
  const note = new THREE.Group(); note.add(kopf, hals, fahne); note.children.forEach(c => c.castShadow = true); note.position.y = .7;
  const strahl = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 5, 20, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float h; void main(){ gl_FragColor = vec4(1., .97, .86, .34 * pow(1. - h, 1.6)); }' }));
  strahl.position.y = 2.5; g.add(note, strahl);
  return { g, zeige(dt, zeit) { note.rotation.y = Math.sin(zeit * 1.3) * .7; note.position.y = .72 + Math.sin(zeit * 2.2) * .08; mat.color.setHSL(zeit * .12 % 1, .85, .62).convertSRGBToLinear(); } };
}

// ---------- Teilchen, Ringe, Wörter ----------
const Teilchen = (() => {
  const N = 460, liste = []; let netz; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler();
  return {
    netz() { netz = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), N); netz.frustumCulled = false; netz.count = 0; netz.setColorAt(0, new THREE.Color(1, 1, 1)); return netz; },
    los(o) { if (liste.length < N) liste.push({ vx: 0, vy: 0, vz: 0, g: 0, l: 1, s: .06, f: '#ffffff', d: Math.random() * 6, a: 0, ...o }); },
    splitter(x, y, z, farben, n, kraft = 2.4) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = kraft * (.3 + Math.random()); this.los({ x: x + (Math.random() - .5) * .7, y: y + (Math.random() - .3) * .7, z: z + (Math.random() - .5) * .7, vx: Math.sin(a) * v, vy: 1 + Math.random() * 2.8, vz: Math.cos(a) * v, g: 9, l: .7 + Math.random() * .6, s: .05 + Math.random() * .09, f: farben[i % farben.length], boden: true }); } },
    // Band aus Klang, das von A nach B fließt. ziel ist eine Funktion, weil sich die Figur bewegt.
    band(von, ziel, farbe, n = 26, dauer = .5) { for (let i = 0; i < n; i++) this.los({ x: von[0] + (Math.random() - .5) * .7, y: von[1] + (Math.random() - .5) * .5, z: von[2] + (Math.random() - .5) * .7, l: dauer * (.6 + i / n * .7), s: .05 + Math.random() * .06, f: farbe, ziel }); },
    leer() { liste.length = 0; },
    zeige(dt) {
      let k = 0;
      for (let i = liste.length - 1; i >= 0; i--) {
        const p = liste[i]; p.a += dt;
        if (p.a >= p.l) { liste.splice(i, 1); continue; }
        if (p.ziel) { const z = p.ziel(), t = p.a / p.l, e = Math.min(1, dt * (2 + t * t * 26)); p.x += (z[0] - p.x) * e; p.y += (z[1] + Math.sin(t * 3.14) * .5 - p.y) * e; p.z += (z[2] - p.z) * e; }
        else { p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.boden && p.y < .04) { p.y = .04; p.vy *= -.3; p.vx *= .5; p.vz *= .5; } }
      }
      for (const p of liste) {
        const r = p.a / p.l, s = p.s * (r > .6 ? (1 - r) / .4 : 1);
        M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.d + p.a * 5, p.d * 2 + p.a * 4, 0)), S.set(s, s, s));
        netz.setMatrixAt(k, M); netz.setColorAt(k, lin(p.f)); k++;
      }
      netz.count = k; netz.instanceMatrix.needsUpdate = true; netz.instanceColor.needsUpdate = true;
    },
  };
})();

const Ringe = (() => {
  const pool = []; const geo = new THREE.PlaneGeometry(2, 2);
  const mat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { r: { value: 0 }, f: { value: new THREE.Color() }, a: { value: 1 }, n: { value: 8 }, z: { value: 0 }, R: { value: 1 }, still: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float r, a, n, z, R, still; uniform vec3 f;
      void main(){ float d = length(u) * 1.12, w = atan(u.y, u.x); d += (abs(fract(w * n / 6.28318) - .5) - .25) * z * 2.;
        float b = .10 / R, s = 0.;
        for (int i = 0; i < 3; i++) { float q = r - float(i) * .13; if (q > 0.) s = max(s, smoothstep(b, b * .5, abs(d - q)) * (1. - float(i) * .3)); }
        float fl = step(d, r) * .13 * (1. - still);
        if (still > .5) s = smoothstep(b * .8, b * .35, abs(d - 1.)) * step(.42, fract(w * 14. / 6.28318 * max(1., R * .5)));
        gl_FragColor = vec4(f, (s + fl) * a);
        #include <encodings_fragment>
      }` });
  function neu(szene) { const m = new THREE.Mesh(geo, mat()); m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.visible = false; szene.add(m); return m; }
  return {
    start(szene) { pool.length = 0; for (let i = 0; i < 18; i++) pool.push({ m: neu(szene), t: 9, d: 1 }); },
    rand(szene) { const m = neu(szene); m.material.uniforms.still.value = 1; m.material.uniforms.r.value = 1; return m; },
    los(x, z, R, art, a = 1) {
      const p = pool.find(q => q.t >= q.d) || pool[0], k = KLAENGE[art] || { farbe: art, zack: 0, amp: 0 }, u = p.m.material.uniforms;
      p.t = 0; p.d = .5 + R * .09; p.a = a; p.m.visible = true; p.m.position.set(x, .07, z); p.m.scale.set(R * 1.12, R * 1.12, 1);
      u.f.value.copy(lin(k.farbe)); u.n.value = k.zack; u.z.value = k.amp; u.R.value = R;
    },
    zeige(dt) { for (const p of pool) { if (p.t >= p.d) { p.m.visible = false; continue; } p.t += dt; const k = Math.min(1, p.t / p.d); p.m.material.uniforms.r.value = 1 - Math.pow(1 - k, 2); p.m.material.uniforms.a.value = p.a * (k > .5 ? (1 - k) * 2 : 1); } },
  };
})();

const Woerter = (() => {
  const bild = new Map(), aktiv = [];
  function tafel(text, farbe) {
    const key = text + farbe; if (bild.has(key)) return bild.get(key);
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 384; c.height = 160;
    x.font = '92px Federo, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#14262c'; x.strokeText(text, 192, 84); x.fillStyle = farbe; x.fillText(text, 192, 84);
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; bild.set(key, t); return t;
  }
  function sprite(text, farbe, s) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tafel(text, farbe), transparent: true, depthTest: false })); m.scale.set(s * 2.4, s, 1); m.renderOrder = 9; return m; }
  return {
    sprite,
    los(szene, text, farbe, x, y, z, s = .55) { const m = sprite(text, farbe, s); m.position.set(x, y, z); szene.add(m); aktiv.push({ m, t: 0, s, y, szene }); },
    zeige(dt) { for (let i = aktiv.length - 1; i >= 0; i--) { const a = aktiv[i]; a.t += dt; const k = a.t / 1.15; if (k >= 1) { a.szene.remove(a.m); a.m.material.dispose(); aktiv.splice(i, 1); continue; } const p = Math.min(1, a.t * 7), q = a.s * (p + Math.sin(p * 3.14) * .35); a.m.scale.set(q * 2.4, q, 1); a.m.position.y = a.y + a.t * .55; a.m.material.opacity = k > .6 ? (1 - k) / .4 : 1; a.m.material.rotation = Math.sin(a.t * 9) * .06; } },
    leer() { aktiv.forEach(a => a.szene.remove(a.m)); aktiv.length = 0; bild.clear(); },
  };
})();
