/* STYLES : la même vidéo peut changer complètement d'allure. Chargé après moteur.js.
   Un style ne change que l'habillage ; les textes, photos et durées restent ceux du projet. */
Object.assign(STYLES, {
  choc: {nom: 'Choc', but: 'Coupes sur le rythme, secousses, photos qui alternent. Le plus dynamique', choc: true, entete: 'bande', transition: 'choc', traitement: 'contraste', sous: 'contour', voile: .95, echelle: 1.12},
  affiche: {nom: 'Affiche', but: 'Noir et jaune, gros titres'},
  natif: {nom: 'Natif TikTok', but: 'Texte dans des bulles, comme monté sur téléphone', titre: 'Montserrat', texte: 'Montserrat', caps: false, centre: true, boite: true, entete: false, transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: .25, echelle: .74},
  cinema: {nom: 'Cinéma', but: 'Photo plein écran, texte fin, rythme lent', titre: 'EB Garamond', texte: 'EB Garamond', caps: false, centre: true, entete: false, transition: 'fondu', traitement: 'film', bandes: true, voile: .85, accent: '#f3d98b', fondNu: 'nuit', sous: 'simple', echelle: .92},
  archives: {nom: 'Archives', but: 'Papier, photo noir et blanc, surligneur', titre: 'Playfair Display', texte: 'Special Elite', poids: 400, caps: false, marqueur: true, papier: true, cadre: 'tirage', transition: 'fondu', traitement: 'nb', echelle: .82, sous: 'boite'},
  collage: {nom: 'Collage', but: 'Photos scotchées sur fond de couleur', cadre: 'scotch', penche: true, transition: 'coupe', traitement: 'contraste', sous: 'contour', echelle: .9, tag: 'Permanent Marker'},
  typo: {nom: 'Mots géants', but: 'Le texte remplit l’écran, mot après mot', mots: true, entete: false, transition: 'coupe', grain: true, sous: 'boite'}
});

/* ---------- fonds propres aux styles ---------- */
let PAPIER = null;
function papier(c){
  if (!PAPIER){ PAPIER = document.createElement('canvas'); PAPIER.width = 540; PAPIER.height = 960; const g = PAPIER.getContext('2d'); g.fillStyle = '#ece4d2'; g.fillRect(0, 0, 540, 960); let z = 11; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++){ g.fillStyle = r() > .5 ? `rgba(90,60,20,${r() * .09})` : `rgba(255,255,255,${r() * .22})`; g.fillRect(r() * 540, r() * 960, 1 + r() * 2, 1 + r() * 2); }
    for (let i = 0; i < 5; i++){ const x = r() * 540, y = r() * 960, q = 90 + r() * 200, h = g.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, 'rgba(120,80,30,.09)'); h.addColorStop(1, 'rgba(120,80,30,0)'); g.fillStyle = h; g.fillRect(0, 0, 540, 960); }
    const v = g.createRadialGradient(270, 480, 300, 270, 480, 620); v.addColorStop(0, 'rgba(80,50,10,0)'); v.addColorStop(1, 'rgba(80,50,10,.3)'); g.fillStyle = v; g.fillRect(0, 0, 540, 960); }
  c.drawImage(PAPIER, 0, 0, W, H);
}
function nuit(c, t){ const g = c.createRadialGradient(540, 760 + Math.sin(t * .5) * 60, 80, 540, 900, 1250); g.addColorStop(0, '#3a2f22'); g.addColorStop(.5, '#17130f'); g.addColorStop(1, '#050403'); c.fillStyle = g; c.fillRect(0, 0, W, H); }

/* photo posée comme un objet : tirage encadré ou photo scotchée. p : apparition de 0 à 1 */
function objetPhoto(c, m, x, y, w, h, rot, p, genre, sc, zoom = 1){
  const e = outB(p); if (p <= 0) return; c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.scale(.7 + .3 * e, .7 + .3 * e); c.globalAlpha = clamp(p * 3);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 16; c.fillStyle = genre === 'scotch' ? '#fff' : '#f7f2e6'; c.fillRect(-w / 2, -h / 2, w, h); c.restore();
  const b = genre === 'mur' ? 0 : genre === 'scotch' ? 20 : 16, iw = w - 2 * b, ih = h - 2 * b, src = source(m), s = Math.max(iw / src.w, ih / src.h) * zoom; c.beginPath(); c.rect(-iw / 2, -ih / 2, iw, ih); c.clip();
  c.drawImage(src.el, -iw / 2 + (iw - src.w * s) * ((sc?.cx ?? 50) / 100), -ih / 2 + (ih - src.h * s) * ((sc?.cy ?? 40) / 100), src.w * s, src.h * s); c.restore();
  if (genre === 'scotch'){ c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot); c.globalAlpha = .82 * clamp(p * 2 - 1); c.translate(0, -h / 2); c.rotate(-rot * 1.8 - .05); c.fillStyle = '#f1e6b8'; c.fillRect(-95, -28, 190, 56); c.restore(); }
}

/* ---------- style Choc : tout tombe sur un temps, 120 battements par minute ---------- */
const TEMPS = .5, frappe = (t, v = 9) => Math.exp(-(t % TEMPS) * v);
/* la photo change de cadrage, ou de photo, toutes les secondes */
function fondChoc(c, sc, t, i, M){
  const L = [sc.media, ...(sc.plans || [])].map(x => M.get(x)).filter(x => x?.kind === 'photo'), k = Math.floor((t + .001) / (2 * TEMPS)), v = t - k * 2 * TEMPS, m = L[k % L.length], n = L.length > 1 ? Math.floor(k / L.length) + i + k : k + i;
  const [z, dx, dy] = [[1.06, 0, 0], [1.42, -.22, .06], [1.18, .2, -.05], [1.6, .05, .12]][L.length > 1 ? n % 3 : k ? 1 + (n % 3) : 0], cv = traite(m), sens = n % 2 ? 1 : -1, fx = clamp((sc.cx ?? 50) / 100 + dx + sens * .05 * (v - .5)), fy = clamp((sc.cy ?? 40) / 100 + dy);
  couvre(c, cv, cv.width, cv.height, z + .06 * v + .16 * Math.exp(-v * 11), fx, fy);
  if ((i * 3 + k) % 5 === 3){ c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#777'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.fillStyle = CH.couleurs.accent; c.fillRect(0, 0, W, H); c.restore(); }
}
/* bandeau qui défile, avec le logo noir posé dessus */
function bandeau(c, P, t, i, u){
  const C = CH.couleurs, y = 220, h = 66, im = LOGO.noir, s = [P.serie, P.scenes.find(x => x.tag)?.tag, CH.signature].filter(Boolean).map(x => typo(x).toLocaleUpperCase('fr')), tx = [...new Set(s)].join('   /   ') + '   /   '; c.save();
  c.fillStyle = C.accent; c.fillRect(0, y, W, h); c.fillStyle = C.sombre; c.font = `400 40px "${CH.policeTitre}","Noto Sans Armenian",Impact,sans-serif`; c.beginPath(); c.rect(im && CH.logo ? 142 : 0, y, W, h); c.clip(); const l = c.measureText(tx).width; for (let x = -((t * 150) % l); x < W; x += l) c.fillText(tx, x, y + 48); c.restore();
  if (im && CH.logo) c.drawImage(im, 66, y + 4, 58, 58 * im.height / im.width);
  if (CH.barre){ c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(0, y + h, W, 8); c.fillStyle = C.alerte; c.fillRect(0, y + h, W * t / duree(P), 8); }
}
/* coupe : l'image déjà dessinée est reprise et déformée. k va de 0 à 1 avant la coupe, puis de 1 à 0 après */
function coupeChoc(c, k, avant, n){
  const cv = c.canvas; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  if (n % 3 === 0){ for (let j = 1; j <= 4; j++){ const z = 1 + k * .11 * j; c.globalAlpha = .42; c.drawImage(cv, (W - W * z) / 2, (H - H * z) / 2, W * z, H * z); } }
  else if (n % 3 === 1){ const d = Math.round(W * .8 * k * k) * (avant ? -1 : 1); if (d){ c.drawImage(cv, d, 0); c.drawImage(cv, d + (d < 0 ? W : -W), 0); for (let j = 1; j <= 4; j++){ c.globalAlpha = .3; c.drawImage(cv, j * 46 * k, 0); } } }
  else { let z = Math.floor(k * 9) * 7919 + n * 131 + 17; const r = () => (z = z * 16807 % 2147483647) / 2147483647; for (let j = 0; j < 14 && k > .08; j++){ const y = Math.floor(r() * H), h = 24 + Math.floor(r() * 150), d = (r() - .5) * 420 * k; c.drawImage(cv, 0, y, W, Math.min(h, H - y), d, y, W, Math.min(h, H - y)); } }
  if (!avant && n % 2 === 0){ c.globalAlpha = .55 * k; c.fillStyle = CH.couleurs.clair; c.fillRect(0, 0, W, H); } c.restore();
}

/* ---------- texte géant, groupe de mots après groupe de mots ---------- */
function motsGeants(c, sc, t, i){
  const tx = ['tag', 'annees', 'valeur', 'date', 'titre', 'texte', 'auteur'].filter(k => sc[k]).map(k => k === 'annees' ? `Il y a *${sc[k]} ans*` : k === 'valeur' ? `*${sc[k]}*` : k === 'date' && sc.type === 'date' ? '' : sc[k]).join('\n'), tk = mots(tx), G = [];
  for (const m of tk){ const g = G.at(-1); if (m.br || !g || g.fin || g.m.length >= 3 || (g.m.at(-1).t.length > 3 && (g.m.map(x => x.t).join(' ') + ' ' + m.t).length > 13)){ if (m.br){ if (g) g.fin = true; continue; } G.push({m: [m]}); } else g.m.push(m); if (/[.!?…:]$/.test(m.t)) G.at(-1).fin = true; }
  if (!G.length) return; const p = G.map(g => g.m.map(m => m.t).join('').length + 6), tot = p.reduce((a, b) => a + b, 0), D = sc.dur - .1; let a = 0, k = 0; for (; k < G.length - 1; k++){ const d = p[k] / tot * D; if (t < a + d) break; a += d; }
  const u = t - a, g = G[k], fort = g.m.some(m => m.hl), C = CH.couleurs, photo = sc._photo, fd = photo ? null : fort ? C.accent : (k + i) % 4 === 2 ? C.clair : C.sombre, enc = photo ? (fort ? C.accent : C.clair) : fd === C.sombre ? C.clair : C.sombre;
  if (fd){ c.fillStyle = fd; c.fillRect(0, 0, W, H); }
  /* un mot par ligne si les mots sont longs, chaque ligne remplit la largeur */
  const L = g.m.length > 1 && g.m.map(m => m.t).join(' ').length <= 7 ? [g.m.map(m => m.t).join(' ')] : g.m.map(m => m.t), up = L.map(x => x.toLocaleUpperCase('fr')), sz = up.map(x => { c.font = fT(100); return Math.min(520, SAFE.w / c.measureText(x).width * 100); }), hh = sz.reduce((a, b) => a + b * 1.12, 0), r = Math.min(1, 1050 / hh), e = outB(u / .16);
  c.save(); c.translate(510, 860); c.scale(.82 + .18 * e + u * .02, .82 + .18 * e + u * .02); c.fillStyle = enc; c.textAlign = 'center'; let y = -hh * r / 2; up.forEach((x, j) => { const s = sz[j] * r; c.font = fT(s); y += s * 1.12; c.fillText(x, 0, y - s * .17); }); c.restore();
}

/* ---------- nouveaux types de scènes ---------- */
Object.assign(TYPES, {
  photo: {nom: 'Photo plein écran', dur: 4, photo: true, champs: [['tag', 'Étiquette', 'ligne'], ['texte', 'Texte (facultatif)', 'texte']]},
  diapo: {nom: 'Diaporama', dur: 10, multi: [2, 12], champs: [['titre', 'Titre qui reste (facultatif)', 'texte'], ['items', 'Une ligne de texte par photo', 'liste']]},
  mur: {nom: 'Mur de photos', dur: 5, multi: [3, 9], champs: [['titre', 'Titre par-dessus', 'texte']]},
  avantapres: {nom: 'Avant / après', dur: 6, multi: [2, 2], champs: [['titre', 'Titre', 'texte'], ['avant', 'Étiquette de la 1re photo', 'ligne'], ['apres', 'Étiquette de la 2e photo', 'ligne']]},
  quiz: {nom: 'Quiz', dur: 9, champs: [['question', 'Question', 'texte'], ['items', 'Réponses, une par ligne. * devant la bonne', 'liste'], ['reponse', 'Explication', 'texte']]},
  voix: {nom: 'Voix avec onde sonore', dur: 6, son: true, champs: [['titre', 'Titre', 'texte'], ['nom', 'Nom de la personne (facultatif)', 'ligne'], ['role', 'Rôle (facultatif)', 'ligne']]}
});
const lib = s => (s || '').replace(/^\*/, '').trim();
Object.assign(DESSIN, {
  photo(c, sc, t, o){
    if (!sc.texte && !sc.tag) return; const b = bloc(c, sc.texte, {x: SAFE.x, y: o.haut + 60, w: SAFE.w, h: o.bas - o.haut - 60, max: 118, min: 48, ancre: 1, color: o.encre, fondClair: o.clair, t}); etiquette(c, sc.tag, SAFE.x, b.y - 14, t, o);
  },
  diapo(c, sc, t, o){
    const n = Math.max(1, (sc.medias || []).length || lignes(sc.items).length), d = sc.dur / n, k = Math.min(n - 1, Math.floor(t / d)), u = t - k * d, L = lignes(sc.items);
    if (sc.titre){ const a = bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: 230, max: 84, min: 44, color: o.encre, fondClair: o.clair, t}); o = {...o, haut: a.b}; }
    if (L[k]){ const b = bloc(c, L[k], {x: SAFE.x, y: o.bas - 360, w: SAFE.w, h: 360, max: 104, min: 46, ancre: 1, color: o.encre, fondClair: o.clair, t: u + .12}); if (n > 1) etiquette(c, `${k + 1} / ${n}`, SAFE.x, b.y - 14, u + .15, o); }
  },
  mur(c, sc, t, o){
    if (!sc.titre) return; const t2 = Math.min(1.4, sc.dur * .35); if (t < t2) return; c.save(); c.globalAlpha = .72 * clamp((t - t2) / .3); c.fillStyle = CH.couleurs.sombre; c.fillRect(0, 0, W, H); c.restore();
    bloc(c, sc.titre, {x: SAFE.x, y: o.haut + 60, w: SAFE.w, h: o.bas - o.haut - 120, max: 170, min: 60, ancre: .5, color: CH.couleurs.clair, t: t - t2});
  },
  avantapres(c, sc, t, o){
    if (sc.titre) bloc(c, sc.titre, {x: SAFE.x, y: o.bas - 300, w: SAFE.w, h: 300, max: 100, min: 46, ancre: 1, color: o.encre, fondClair: o.clair, t});
    const x = rideau(sc, t); if (x > .55) etiquette(c, sc.avant || 'Avant', SAFE.x, o.haut + 80, t, o); if (x < .45) etiquette(c, sc.apres || 'Après', SAFE.x, o.haut + 80, t - sc.dur * .5, {...o, alerte: false});
  },
  quiz(c, sc, t, o){
    const L = lignes(sc.items), rev = sc.dur * .58, ok = t >= rev, C = CH.couleurs, acc = o.clair ? C.sombre : C.accent, a = bloc(c, sc.question, {x: SAFE.x, y: o.haut + 20, w: SAFE.w, h: 420, max: 130, min: 56, color: o.encre, fondClair: o.clair, t: t + .25}), y0 = a.b + 50, hh = Math.min(150, (o.bas - (sc.reponse ? 230 : 40) - y0) / Math.max(1, L.length));
    L.forEach((x, i) => { const u = t - .35 - i * .16; if (u <= 0) return; const bon = /^\*/.test(x), y = y0 + i * hh, p = outC(u / .3), w = SAFE.w * p; c.save(); c.globalAlpha = ok && !bon ? .35 : 1; c.fillStyle = ok && bon ? '#17a34a' : o.clair ? 'rgba(0,0,0,.9)' : 'rgba(255,255,255,.95)'; c.beginPath(); c.roundRect(SAFE.x, y, w, hh - 20, 18); c.fill(); c.clip();
      c.fillStyle = ok && bon ? '#fff' : o.clair ? '#fff' : '#000'; let s = Math.min(56, hh * .42); c.font = fB(s); const tx = 'ABCDEF'[i] + '.  ' + typo(lib(x)); while (c.measureText(tx).width > SAFE.w - 60 && s > 26) c.font = fB(s -= 2); c.fillText(tx, SAFE.x + 30, y + (hh - 20) / 2 + s * .35); c.restore(); });
    const yb = y0 + L.length * hh + 10; if (!ok){ const q = clamp((t - .9) / (rev - .9)); c.save(); c.globalAlpha = .25; c.fillStyle = o.encre; c.fillRect(SAFE.x, yb, SAFE.w, 16); c.globalAlpha = 1; c.fillStyle = acc; c.fillRect(SAFE.x, yb, SAFE.w * (1 - q), 16); c.restore(); }
    else if (sc.reponse) bloc(c, sc.reponse, {titre: false, x: SAFE.x, y: yb + 10, w: SAFE.w, h: 200, max: 54, min: 32, color: o.encre, fondClair: o.clair, t: t - rev});
  },
  voix(c, sc, t, o){
    const m = M_COURANT?.get(sc.audio), C = CH.couleurs, acc = o.clair ? C.sombre : ST.accent || C.accent, cy = 860, R = 210, niv = k => { if (!m?.buf) return .25 + .2 * Math.sin(k * 1.7 + t * 6) * Math.sin(k * .6 + t * 2); const e = enveloppe(m); return e[Math.round(((sc.da || 0) + t) * 50) + k] || 0; };
    const a = sc.titre ? bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: 260, max: 96, min: 44, color: o.encre, fondClair: o.clair, t: t + .2}) : null;
    c.save(); c.fillStyle = acc; const v = niv(0); c.globalAlpha = .25; c.beginPath(); c.arc(510, cy, R + 26 + v * 90, 0, 7); c.fill(); c.globalAlpha = 1; for (let k = -16; k <= 16; k++){ const h = 14 + Math.pow(niv(k), .8) * 210 * (1 - Math.abs(k) / 26); if (Math.abs(k * 27) < R + 30) continue; c.beginPath(); c.roundRect(510 + k * 27 - 8, cy - h / 2, 16, h, 8); c.fill(); }
    c.beginPath(); c.arc(510, cy, R + 10, 0, 7); c.fill(); c.beginPath(); c.arc(510, cy, R, 0, 7); c.clip(); const im = sc.media && M_COURANT?.get(sc.media); if (im?.kind === 'photo'){ const s = source(im), z = Math.max(2 * R / s.w, 2 * R / s.h); c.drawImage(s.el, 510 - R + (2 * R - s.w * z) * ((sc.cx ?? 50) / 100), cy - R + (2 * R - s.h * z) * ((sc.cy ?? 30) / 100), s.w * z, s.h * z); } else { c.fillStyle = C.sombre; c.fillRect(0, 0, W, H); const l = LOGO.blanc; if (l) c.drawImage(l, 510 - 165, cy - 165, 330, 330 * l.height / l.width); } c.restore();
    if (sc.nom){ const b = bloc(c, sc.nom, {x: SAFE.x, y: cy + R + 50, w: SAFE.w, h: 90, max: 70, min: 40, centre: true, color: o.encre, t}); if (sc.role) bloc(c, sc.role, {titre: false, x: SAFE.x, y: b.b + 4, w: SAFE.w, h: 60, max: 40, min: 28, centre: true, color: o.encre, t}); }
  }
});
function rideau(sc, t){ return 1 - inOut((t / sc.dur - .32) / .3); }
