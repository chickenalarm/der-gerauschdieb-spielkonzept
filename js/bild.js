// Malt, was spiel.js rechnet.
const TITEL = { name: 'Titel', licht: 'mond', saat: 19, buehne: true, karte: `
####~~##################
####~~####......########
####~~####......########
#.....####......########
##########......########
##############.#########
##############.#########
####........##.....#####
####.S......##.....#####
####........##.....#####
##############.#########
##############.#########
########################` };

const HX = 11.6;
const Bild = (() => {
  let R, szene, kam, sonne, hemi, stadt, held, wachen = [], ton, kegel = [], kugeln = [], raender = [], marke, heldLicht, lene, sonnenball, wackelt = 0, dpr = 1;
  const blickpunkt = new THREE.Vector3(), V = new THREE.Vector3(), licht = {}, B = document.getElementById('bild');
  let hoeheTitel = 2, langsam = 0, stufe = 0;

  function start() {
    R = new THREE.WebGLRenderer({ canvas: B, antialias: true, powerPreference: 'high-performance' });
    R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    kam = new THREE.PerspectiveCamera(26, 1, 2, 120); dpr = Math.min(2, window.devicePixelRatio || 1);
    addEventListener('resize', groesse); groesse();
  }
  function groesse() { const w = innerWidth, h = innerHeight; R.setPixelRatio(dpr); R.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }

  function setzeLicht(name, k = 1) {
    const L = LICHT[name], c = new THREE.Color();
    const misch = (z, hex) => z.lerp(c.copy(lin(hex)), k);
    // Hintergrund und Nebel werden erst nach der Farbumrechnung gemischt, brauchen also die rohe Farbe
    for (const z of [szene.background, szene.fog.color]) z.lerp(c.set(L.hg), k);
    misch(hemi.color, L.himmel); misch(hemi.groundColor, L.boden); misch(sonne.color, L.sonne);
    hemi.intensity += (L.hemi - hemi.intensity) * k; sonne.intensity += (L.kraft - sonne.intensity) * k;
    document.documentElement.style.setProperty('--hg', L.hg);
  }

  function baue() { // neue Szene für das geladene Viertel
    if (szene) szene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    Teilchen.leer(); Woerter.leer(); szene = new THREE.Scene(); szene.background = new THREE.Color(); szene.fog = new THREE.Fog(0, 20, 40);
    hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); sonne = new THREE.DirectionalLight(0xffffff, 1);
    sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -.0012; sonne.shadow.normalBias = .02; sonne.shadow.radius = 3;
    Object.assign(sonne.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); szene.add(hemi, sonne, sonne.target); setzeLicht(G.v.licht);
    GL.uWelle.value.set(0, 0, -9, 0);
    stadt = baueStadt(G.v, G.k); szene.add(stadt);
    held = baueHeld(); szene.add(held.g); heldLicht = new THREE.PointLight(lin('#ff8a4a'), 0, 7, 1.4); szene.add(heldLicht);
    for (const d of G.dinge) {
      const f = FORM[d.art](d, G.k); d.form = f; szene.add(f.g);
      if (!['fluss', 'glas', 'bruecke'].includes(d.art)) f.g.position.set(d.x, 0, d.z);
      f.g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = o.castShadow || false; });
    }
    wachen = G.wachen.map(w => { const f = baueWache(); szene.add(f.g); f.ruf = Woerter.sprite('!', '#ff5230', .8); szene.add(f.ruf); return f; });
    kegel = G.wachen.map(sichtkegel); kegel.forEach(k => szene.add(k));
    ton = null; if (G.ton) { ton = baueTon(); ton.g.position.set(G.ton.x, 0, G.ton.z); szene.add(ton.g); }
    kugeln = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 1), klar('#ffffff')); m.visible = false; szene.add(m); return m; });
    szene.add(Teilchen.netz()); Ringe.start(szene); raender = [0, 1, 2].map(() => Ringe.rand(szene));
    marke = new THREE.Mesh(new THREE.RingGeometry(.6, .68, 4, 1, Math.PI / 4), klar('#ffffff', .9)); marke.rotation.x = -Math.PI / 2; marke.renderOrder = 2; marke.material.depthWrite = false; szene.add(marke);
    lene = null; sonnenball = null; blickpunkt.set(Math.max(6, G.held.x), .3, Math.max(4.2, G.held.z));
    if (G.zustand === 'titel') { const r = new THREE.Raycaster(new THREE.Vector3(HX, 20, 11), new THREE.Vector3(0, -1, 0)); stadt.updateMatrixWorld(); const t = r.intersectObject(stadt)[0]; hoeheTitel = t ? t.point.y : 2; }
  }

  function sichtkegel() {
    const S = 30, N = 9, g = new THREE.BufferGeometry(), n = (S + 1) * (N + 1), I = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('k', new THREE.BufferAttribute(new Float32Array(n), 1));
    for (let i = 0; i < S; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; I.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { f: { value: new THREE.Color('#e02b3a') }, a: { value: 1 } },
      vertexShader: 'attribute float k; varying float K; void main(){ K = k; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float K; uniform vec3 f; uniform float a; void main(){ gl_FragColor = vec4(f, K * a); }' }));
    m.frustumCulled = false; m.renderOrder = 1; m.userData = { S, N }; return m;
  }
  function maleKegel(m, w, zeit) {
    m.visible = !w.blind && !w.tanzt && G.zustand !== 'finale'; if (!m.visible) return;
    const { S, N } = m.userData, P = m.geometry.attributes.position, K = m.geometry.attributes.k, extra = artVon(w) === 'knistern' ? 1.5 : 0, weit = (G.dunkel ? 6.5 : 5) + extra;
    let v = 0;
    for (let i = 0; i <= S; i++) {
      const a = w.a - .66 + 1.32 * i / S, sx = Math.sin(a), sz = Math.cos(a); let L = weit;
      for (let d = .3; d < weit; d += .16) if (dicht(Math.round(w.x + sx * d), Math.round(w.z + sz * d))) { L = d; break; }
      for (let j = 0; j <= N; j++) {
        const d = .2 + (L - .2) * j / N, x = w.x + sx * d, z = w.z + sz * d;
        let k = .46 * (1 - .55 * j / N); if (G.dunkel && d > 1.9 + extra) k = imLicht(x, z) ? .4 : .055;
        P.setXYZ(v, x, .055, z); K.setX(v, k); v++;
      }
    }
    P.needsUpdate = K.needsUpdate = true;
    m.material.uniforms.a.value = w.zustand === 'jagt' ? 1.25 + Math.sin(zeit * 18) * .3 : .72 + w.wach * .7;
  }

  function kamera(dt) {
    const h = G.held, as = kam.aspect, weit = as < 1.2 ? Math.min(1.95, Math.pow(1.2 / as, .75)) : 1; let ab = 22.5 * weit, el = .92, gier = .3;
    const f = 1 - Math.exp(-dt * 5);
    if (G.zustand === 'titel') {
      const t = G.zeit * .06, schmal = as < 1;
      V.set(schmal ? HX - .3 : HX - 2.1, hoeheTitel + (schmal ? .9 : .62), 10.6); blickpunkt.copy(V);
      ab = schmal ? 13.5 : 10; el = .3; gier = .3 + Math.sin(t) * .1;
      szene.fog.near = 9; szene.fog.far = 32;
    } else if (G.zustand === 'finale') {
      const k = Math.max(0, Math.min(1, (G.schluss.t - 4.5) / 26)), e = k * k * (3 - 2 * k);
      blickpunkt.lerp(V.set(6, .3 + e * 1.5, 4 - e * 9), f * .6); ab = 15 * weit + e * 21; el = .8 - e * .42; gier = .3 + e * .5 + Math.max(0, G.schluss.t - 30) * .006;
      szene.fog.near = 20 + e * 16; szene.fog.far = 44 + e * 26;
    } else {
      const vor = Math.min(1, h.tempo / 3) * .7;
      V.set(Math.max(6, Math.min(G.B - 6.5, h.x + Math.sin(h.a) * vor)), .3, Math.max(4.2, Math.min(G.H - 4, h.z + Math.cos(h.a) * vor + .5)));
      if (G.v.innen) V.set(h.x * .35 + 6 * .65, .3, h.z * .35 + 4 * .65);
      blickpunkt.lerp(V, f); if (G.v.innen) { ab = 15.5 * weit; el = .8; }
      if (G.zustand === 'fund') ab += Math.min(1, G.fallT / 3) * 9;
      szene.fog.near = ab + 5; szene.fog.far = ab + 24;
    }
    wackelt = Math.max(0, wackelt - dt);
    const w = wackelt * .5, x = blickpunkt.x + (Math.random() - .5) * w, z = blickpunkt.z + (Math.random() - .5) * w;
    kam.position.set(x + ab * Math.cos(el) * Math.sin(gier), blickpunkt.y + ab * Math.sin(el), z + ab * Math.cos(el) * Math.cos(gier)); kam.lookAt(x, blickpunkt.y, z); kam.updateMatrixWorld();
    if (sonnenball) { // steht immer hinter den letzten Dächern
      const w = gier - .2, hoch = Math.min(0, -.235 + Math.min(1, Math.max(0, G.schluss.t - 14) / 16) * .03); sonnenball.position.set(kam.position.x - Math.sin(w) * 90, kam.position.y + Math.tan(hoch) * 90, kam.position.z - Math.cos(w) * 90); sonnenball.lookAt(kam.position);
      sonnenball.children.forEach(m => { m.material.opacity = m.userData.a * Math.max(0, Math.min(1, (G.schluss.t - 13) / 8)); });
    }
    const sx = Math.round(blickpunkt.x), sz = Math.round(blickpunkt.z); sonne.target.position.set(sx, 0, sz); sonne.position.set(sx - 13, 24, sz + 9);
    const gross = G.zustand === 'finale' || G.zustand === 'fund' ? 24 : 15, c = sonne.shadow.camera; if (c.right !== gross) { c.left = c.bottom = -gross; c.right = c.top = gross; c.updateProjectionMatrix(); }
  }

  function zeige(dt) {
    if (!szene) return;
    const h = G.held, z = G.zeit;
    // Held
    if (G.zustand === 'titel') { held.g.position.set(HX, hoeheTitel - .05, 11); held.g.rotation.y = .62 + Math.sin(z * .4) * .12; held.g.scale.setScalar(1.35); held.zeige(dt, 0, false, titelFaecher(z), z); }
    else { held.g.position.set(h.x, h.y, h.z); held.g.rotation.y = h.a; held.g.visible = !(G.zustand === 'faellt' && G.fallT > .6); held.zeige(dt, h.tempo, h.schleicht, G.faecher, z); }
    if (G.erinnert) held.m.userData.u.uLeben.value = Math.min(1, held.m.userData.u.uLeben.value + dt * .7);
    const glueht = G.faecher.some(f => f && f.art === 'knistern'); heldLicht.position.set(h.x, 1, h.z); heldLicht.intensity += ((glueht ? (G.dunkel ? 1.5 : .5) : 0) - heldLicht.intensity) * Math.min(1, dt * 8);
    // Dinge
    for (const d of G.dinge) {
      const f = d.form; if (!['fluss', 'glas', 'bruecke'].includes(d.art)) f.g.position.set(d.x, 0, d.z);
      f.zeige(dt, d, z); if (f.stoffe) for (const m of f.stoffe) faerbe(m.userData.u, d, dt, f);
    }
    G.wachen.forEach((w, i) => {
      const f = wachen[i]; f.g.position.x = w.x; f.g.position.z = w.z; f.g.rotation.y = w.a; f.zeige(dt, w, z); faerbe(f.m.userData.u, w, dt, f, true); maleKegel(kegel[i], w, z);
      const r = w.zustand === 'jagt' ? 1 : w.wach; f.ruf.visible = r > .06 && !w.tanzt; f.ruf.position.set(w.x, 1.85, w.z); const s = .35 + r * .6; f.ruf.scale.set(s * 2.4, s, 1); f.ruf.material.opacity = Math.min(1, r * 2);
    });
    if (ton) { ton.g.visible = !G.ton.geholt; ton.zeige(dt, z); }
    // fliegende Geräusche und Köder
    kugeln.forEach(k => k.visible = false); let n = 0;
    for (const q of G.fluege) { const m = kugeln[n++]; if (!m) break; const t = Math.min(1, q.t / q.d), H = q.inst.heim; m.visible = true; m.material.color.copy(lin(KLAENGE[q.inst.art].farbe)); m.scale.setScalar(1); m.position.set(q.x + (H.x - q.x) * t, q.y + Math.sin(t * 3.14) * 2.4, q.z + (H.z - q.z) * t); if (Math.random() < dt * 50) Teilchen.los({ x: m.position.x, y: m.position.y, z: m.position.z, l: .4, s: .07, f: KLAENGE[q.inst.art].farbe }); }
    for (const q of G.koeder) { const m = kugeln[n++]; if (!m) break; m.visible = true; m.material.color.copy(lin(KLAENGE[q.inst.art].farbe)); m.position.set(q.x, .2 + Math.abs(Math.sin(z * 9)) * .14, q.z); m.scale.setScalar(1 + (2.4 - q.t) * .3 + Math.sin(z * 30) * .08); }
    // Hörweite des Rucksacks, kurz bevor er lärmt
    raender.forEach((m, i) => { const f = G.faecher[i], an = f && f.art !== 'stille' && f.t < 1.7 && G.zustand === 'spiel'; m.visible = !!an; if (!an) return; let r = KLAENGE[f.art].r; if (h.schleicht) r *= .5; if (amBrunnen()) r *= .3; m.position.set(h.x, .065, h.z); m.scale.set(r * 1.12, r * 1.12, 1); const u = m.material.uniforms; u.R.value = r; u.f.value.copy(lin(KLAENGE[f.art].farbe)); u.a.value = Math.min(1, (1.7 - f.t) * 1.4); });
    // Markierung am Ziel
    const Z = G.ziel; marke.visible = !!Z && G.zustand === 'spiel'; if (Z) { const [x, y] = ort(Z); marke.position.set(x, .075, y); const s = (Z.art === 'wache' ? .72 : 1) * (1 + Math.sin(z * 5) * .035); marke.scale.set(s, s, 1); }
    if (G.welle) GL.uWelle.value.set(G.welle.x, G.welle.z, G.welle.r, 0);
    if (G.zustand === 'titel') titelWelle(z);
    if (G.zustand === 'finale' && G.schluss.t > 5) { setzeLicht('morgen', Math.min(1, dt * .16)); for (const d of G.dinge) if (d.form.stoffe) d.form.stoffe.forEach(m => { m.userData.u.uLeben.value = Math.min(1, m.userData.u.uLeben.value + dt * .4); });
      if (!sonnenball) { sonnenball = new THREE.Group(); [['#ffd9a8', 9.5, .35], ['#ffe9c4', 7.2, .6], ['#fff6e2', 5.4, 1]].forEach(([f, r, a], i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), klar(f, a)); m.material.fog = false; m.material.transparent = true; m.material.depthWrite = false; m.position.z = i * .05; m.renderOrder = -5 + i; m.userData.a = a; sonnenball.add(m); }); szene.add(sonnenball); }
      if (!lene && G.schluss.t > 11) { lene = baueLene(); lene.g.position.set(9.1, 0, .75); szene.add(lene.g); }
      if (lene) { lene.g.position.z = Math.min(2.6, lene.g.position.z + dt * .35); lene.g.position.y = Math.abs(Math.sin(z * 5)) * .03 * (lene.g.position.z < 2.6 ? 1 : 0); lene.g.rotation.y = -.7; } }
    Teilchen.zeige(dt); Ringe.zeige(dt); Woerter.zeige(dt); kamera(dt);
    const u = GL.uHeld.value;
    if (G.zustand === 'titel' || G.zustand === 'finale' || G.v.innen) u.w = -1e9;
    else { V.set(h.x, .5, h.z); const t = V.clone().applyMatrix4(kam.matrixWorldInverse).z; V.project(kam); const H = innerHeight * dpr; u.set((V.x + 1) / 2 * innerWidth * dpr, (V.y + 1) / 2 * H, 1.15 * H / (2 * -t * Math.tan(kam.fov * Math.PI / 360)), -t); }
    R.render(szene, kam);
  }
  // Eigenes Geräusch: volle Farbe. Keins: Gips. Fremdes: dessen Farbe.
  function faerbe(u, d, dt, f, wache) {
    if (d.art === 'bett' || d.art === 'spiegel' || d.art === 'spieluhr' || d.art === 'haken') { if (G.zustand !== 'finale') u.uLeben.value = 0; return; }
    const e = Math.min(1, dt * 6), k = d.klang, wach = G.welle && G.welle.r > abst(d.x, d.z, G.welle.x, G.welle.z);
    const mech = d.dreht || (d.art === 'tor' && d.quelle && d.offen);
    const eigen = (k && (k.heim === d)) || wach || mech ? 1 : 0, fremd = k && k.heim !== d ? 1 : 0;
    u.uLeben.value += (eigen - u.uLeben.value) * e; u.uTonK.value += (fremd * .62 - u.uTonK.value) * e; if (fremd) u.uTon.value.lerp(lin(KLAENGE[k.art].farbe), .25);
    u.uGlut.value += ((fremd ? .1 + Math.sin(G.zeit * 6) * .05 : 0) - u.uGlut.value) * e;
  }
  // Titelbild: Die Stadt bekommt Farbe, und die Figur auf dem Dach saugt sie wieder auf.
  function titelWelle(z) { const t = z % 17; const r = t < 7 ? 34 * (1 - Math.pow(1 - t / 7, 2)) : t < 10 ? 34 : t < 14 ? 34 * (1 - Math.pow((t - 10) / 4, 2)) : -4; GL.uWelle.value.set(HX, 11, r, 0); }
  const TF = ['plaetschern', 'bellen', 'klirren'];
  function titelFaecher(z) { const t = z % 17; return TF.map((art, i) => t > 11.6 + i * .7 ? { art, t: 9 } : null); }

  // Bei Ruckeln stufenweise feiner Verzicht
  function wacheUeberTempo(ms) { langsam = langsam * .97 + ms * .03; if (langsam > 27 && stufe < 3 && G.zeit > 4) { stufe++; langsam = 16; if (stufe === 1) dpr = Math.min(dpr, 1.4); if (stufe === 2) dpr = 1; if (stufe === 3) { sonne.shadow.mapSize.set(1024, 1024); if (sonne.shadow.map) { sonne.shadow.map.dispose(); sonne.shadow.map = null; } } groesse(); } }

  const strahl = new THREE.Raycaster(), eb = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.05);
  return {
    start, baue, zeige, wacheUeberTempo,
    wort(t, f, x, y, z, s) { Woerter.los(szene, t, f, x, y, z, s); }, wackel(k) { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) wackelt = k; },
    boden(px, py) { strahl.setFromCamera({ x: px / innerWidth * 2 - 1, y: 1 - py / innerHeight * 2 }, kam); return strahl.ray.intersectPlane(eb, new THREE.Vector3()); },
    schirm(x, y, z) { V.set(x, y, z).project(kam); return [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; },
  };
})();
