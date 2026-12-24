/* NOUVEAUX STYLES, sur la base qui plaît : capitales géantes, image forte, coupe sur le temps, deux ou trois couleurs. */
Object.assign(STYLES, {
  tranchant: {nom: 'Tranchant', but: 'Une lame rouge coupe la photo en deux et change d’angle à chaque temps', decor: 'tranchant', coupes: true, teinte: false, decale: true, trait: 'pinceau', rouge: '#e4202b', accent: '#ff4b50', ombre: true, transition: 'choc', traitement: 'nb', fondNu: 'ararat', sous: 'contour', voile: 1, echelle: 1.06},
  decoupe: {nom: 'Bandes décalées', but: 'La photo arrive en bandes qui se remettent en place sur le temps, une bande en jaune', decor: 'decoupe', ombre: true, coupes: true, teinte: false, entete: 'bande', transition: 'choc', traitement: 'nb', sous: 'contour', voile: 1, echelle: 1.12},
  pellicule: {nom: 'Pellicule', but: 'Un film noir avance d’une image par seconde, comme une archive qu’on déroule', decor: 'pellicule', coupes: true, teinte: false, rouge: '#e4202b', accent: '#ff4b50', ombre: true, transition: 'coupe', traitement: 'nb', fondNu: 'ararat', sous: 'contour', voile: 1, echelle: 1.04, entete: 'coins'},
  projecteur: {nom: 'Projecteur', but: 'Fond noir, lettres arméniennes en jaune, un faisceau de lumière cherche la photo', decor: 'projecteur', coupes: true, teinte: false, transition: 'choc', traitement: 'nb', sous: 'contour', voile: 1, echelle: 1.1, entete: 'coins', ombre: true},
  affiches: {nom: 'Mur d’affiches', but: 'La même image collée en série, rouge, jaune et noire, les couleurs tournent sur le temps', decor: 'affiches', coupes: true, teinte: false, transition: 'choc', traitement: 'nb', sous: 'contour', voile: 1, echelle: 1.12, entete: 'coins', ombre: true},
  censure: {nom: 'Censuré', but: 'Des barres noires cachent l’image et le mot fort, puis sautent. Pour les sujets de négation', decor: 'censure', ombre: true, censure: true, coupes: true, teinte: false, entete: 'bande', transition: 'coupe', traitement: 'nb', sous: 'contour', voile: 1, echelle: 1.12}
});
const lerp = (a, b, p) => a + (b - a) * p;
const SANSDECOR = (sc, t, M) => ['fin', 'mur', 'avantapres', 'voix', 'quiz'].includes(sc.type) || (sc.type === 'clip' && !sc.titre) || !((sc.medias || []).length || plan(P_COURANT?.style, sc, t, M).m?.el);
const basNoir = (c, y = 760, f = .95) => { const h = c.createLinearGradient(0, 0, 0, 420); h.addColorStop(0, 'rgba(0,0,0,.6)'); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.fillRect(0, 0, W, 420); const g = c.createLinearGradient(0, y, 0, 1500); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.6, `rgba(0,0,0,${f * .78})`); g.addColorStop(1, `rgba(0,0,0,${f})`); c.fillStyle = g; c.fillRect(0, y, W, H - y); };
const repeint = (c, coul, x, y, w, h, clair = 0) => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = coul; c.fillRect(x, y, w, h); if (clair){ c.globalCompositeOperation = 'screen'; c.globalAlpha = clair; c.fillRect(x, y, w, h); } c.restore(); };
/* les images voisines, pour la pellicule */
const voisines = (sc, i, M) => { const S = P_COURANT.scenes, L = [], a = k => { const m = M.get(k); if (m?.el && m.kind !== 'son' && m.kind !== 'video' && !L.includes(m)) L.push(m); }; [sc.media, ...(sc.plans || [])].forEach(a); for (let d = 1; d < S.length && L.length < 6; d++) for (const s of [S[i + d], S[i - d]]) if (s) [s.media, ...(s.plans || [])].forEach(a); return L; };
Object.assign(DECORS, {
  tranchant(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; const b = Math.floor(t / .5), v = expo((t % .5) / .28), pos = n => [[.2, .62], [.78, .3], [.36, .9], [.95, .5]][((n % 4) + 4) % 4], A = pos(b + i - 1), B = pos(b + i), a = lerp(A[0], B[0], b || i ? v : 1) * W, d = lerp(A[1], B[1], b || i ? v : 1) * W, cote = i % 2;
    cadreImage(c, sc, t, i, M, [0, 0, W, H], {filtre: NB}); c.save(); c.beginPath(); c.moveTo(a, 0); c.lineTo(d, H); c.lineTo(cote ? 0 : W, H); c.lineTo(cote ? 0 : W, 0); c.closePath(); c.clip(); cadreImage(c, sc, t, i, M, [0, 0, W, H], {filtre: NB, z: 1.32, cx: (sc.cx ?? 50) + (cote ? 12 : -12)}); repeint(c, '#ff1f2d', 0, 0, W, H); c.restore();
    c.save(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(a, -10); c.lineTo(d, H + 10); c.stroke(); c.restore(); basNoir(c, 700); sc._photo = true; return false;
  },
  decoupe(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; const b = Math.floor(t / 1), v = t % 1, n = 7, h = H / n, e = Math.exp(-v * 7) * (b || i ? 1 : .35), j0 = (b * 3 + i * 2 + 1) % 4; c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    for (let j = 0; j < n; j++){ const d = Math.sin(j * 2.4 + b * 1.7 + i) * 620 * e + (j === j0 ? (j % 2 ? 34 : -34) : 0); c.save(); c.beginPath(); c.rect(0, j * h, W, h + 1); c.clip(); c.translate(d, 0); cadreImage(c, sc, t, i, M, [-40, 0, W + 80, H], {filtre: NB}); c.restore(); if (j === j0) repeint(c, CH.couleurs.accent, 0, j * h, W, h + 1); if (e > .04){ c.fillStyle = `rgba(0,0,0,${Math.min(1, e * 2)})`; c.fillRect(0, j * h - 3, W, 6); } }
    basNoir(c, 420, .97); sc._photo = true; return false;
  },
  pellicule(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; const L = voisines(sc, i, M), propres = [sc.media, ...(sc.plans || [])].map(k => M.get(k)).filter(m => m?.el && m.kind !== 'son' && m.kind !== 'video'), np = propres.length, vid = M.get(sc.media)?.kind === 'video' || !L.length, b = Math.floor(t), p = b + (b ? 0 : 0) - 1 + expo((t % 1) / .3), h = 640, g = 34, larg = 800, x0 = (W - larg) / 2; c.fillStyle = '#0a0a0b'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W / 2, 640); c.rotate(-.045); c.scale(1.12, 1.12); c.translate(-W / 2, -640); c.fillStyle = '#000'; c.fillRect(x0 - 100, -500, larg + 200, H + 1000); const dec = (i ? p : Math.max(0, p)) * (h + g);
    for (let k = b - 2; k <= b + 3; k++){ const y = 640 - h / 2 + k * (h + g) - dec, act = k === b, m = vid && act ? null : np && k >= 0 && k < sc.dur ? propres[k % np] : L[((k % L.length) + L.length) % L.length]; if (y > H + 300 || y < -h - 300) continue; if (!m && !act) continue; cadreImage(c, sc, t, i, M, [x0, y, larg, h], {filtre: NB, ...(m ? {m} : {})}); if (!act){ c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, y, larg, h); repeint(c, '#ff2b36', x0, y, larg, h); } c.fillStyle = '#ff4b50'; c.font = fT(30); c.fillText(String(12 + i * 3 + k) + ' A', x0 - 82, y + 40); }
    c.fillStyle = '#e9e5da'; const pas = 84, o = ((dec % pas) + pas) % pas; for (let y = -420 - o; y < H + 400; y += pas) for (const x of [x0 - 78, x0 + larg + 32]){ c.globalAlpha = .9; c.beginPath(); c.roundRect(x, y + 60, 46, 34, 8); c.fill(); } c.restore();
    basNoir(c, 820, 1); sc._photo = true; return false;
  },
  projecteur(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; const s = i % 2 ? 1 : -1, q = lisse(clamp((t + (i ? 0 : .35)) / .9)), x = 540 + s * (1 - q) * 760 + Math.sin(t * 1.3 + i) * 34, y = 690 + Math.cos(t * 1.1 + i) * 24 - (1 - q) * 200, R = 560 + 30 * Math.exp(-(t % .5) * 7); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    defile(c, fT(430), t, i, CH.couleurs.accent, .95, 90); c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); cadreImage(c, sc, t, i, M, [0, 60, W, 1330], {filtre: NB}); c.restore();
    const g = c.createRadialGradient(x, y, R * .72, x, y, R + 3); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); c.save(); c.beginPath(); c.arc(x, y, R + 2, 0, 7); c.fillStyle = g; c.fill(); c.restore();
    c.save(); c.globalCompositeOperation = 'screen'; const f = c.createLinearGradient(s < 0 ? 0 : W, -60, x, y); f.addColorStop(0, 'rgba(255,250,150,.42)'); f.addColorStop(1, 'rgba(255,250,150,.03)'); c.fillStyle = f; const ax = s < 0 ? -40 : W + 40, an = Math.atan2(y + 60, x - ax) + Math.PI / 2; c.beginPath(); c.moveTo(ax, -60); c.lineTo(x + Math.cos(an) * R, y + Math.sin(an) * R); c.lineTo(x - Math.cos(an) * R, y - Math.sin(an) * R); c.fill(); c.restore(); basNoir(c, 860); sc._photo = true; return false;
  },
  affiches(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; const b = Math.floor(t / .5), w = 380, h = 520, C = ['#ff1f2d', CH.couleurs.accent, '#ffffff'], z = 1.16 + .06 * Math.exp(-(t % .5) * 8) * (b ? 1 : 0); c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, W, H); c.save(); c.translate(540, 760); c.rotate(-.07); c.scale(z, z); c.translate(-540, -760 - (t * 46 % (h + 14)));
    for (let r = -1; r < 5; r++) for (let k = -1; k < 4; k++){ const x = k * (w + 14) - 60 + (r % 2 ? -120 : 0), y = r * (h + 14) - 80, n = (r * 2 + k * 1 + i + b + 12) % 3; cadreImage(c, sc, t, i, M, [x, y, w, h], {filtre: NB}); repeint(c, C[n], x, y, w, h); }
    c.restore(); basNoir(c, 640, .97); sc._photo = true; return false;
  },
  censure(c, sc, t, i, M){
    if (SANSDECOR(sc, t, M)) return null; cadreImage(c, sc, t, i, M, [0, 0, W, H], {filtre: NB}); basNoir(c, 420, .97); const L = [[90, 420, 700, 74], [330, 560, 750, 74], [0, 700, 520, 74], [430, 840, 560, 74]];
    L.forEach(([x, y, w, h], j) => { const q = clamp((t + (i ? 0 : .1) - .25 - j * .25) / .16), g = j % 2; if (q >= 1) return; c.fillStyle = '#000'; c.fillRect(g ? x : x + w * q, y, w * (1 - q), h); }); sc._photo = true; return false;
  }
});
