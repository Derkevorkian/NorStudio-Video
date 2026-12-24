/* STYLES : la même vidéo peut changer complètement d'allure. Chargé après moteur.js.
   Un style ne change que l'habillage ; les textes, photos et durées restent ceux du projet. */
Object.assign(STYLES, {
  choc: {nom: 'Choc', but: 'Coupes sur le rythme, secousses, photos qui alternent. Le plus dynamique', choc: true, entete: 'bande', transition: 'choc', traitement: 'contraste', sous: 'contour', voile: .95, echelle: 1.12},
  affiche: {nom: 'Affiche', but: 'Noir et jaune, gros titres'},
  natif: {nom: 'Natif TikTok', but: 'Texte dans des bulles, comme monté sur téléphone', titre: 'Montserrat', texte: 'Montserrat', caps: false, centre: true, boite: true, entete: false, transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: .25, echelle: .74},
  cinema: {nom: 'Cinéma', but: 'Photo plein écran, texte fin, rythme lent', titre: 'EB Garamond', texte: 'EB Garamond', caps: false, centre: true, entete: false, transition: 'fondu', traitement: 'film', bandes: true, voile: .85, accent: '#f3d98b', fondNu: 'nuit', sous: 'simple', echelle: .92},
  archives: {nom: 'Archives', but: 'Papier, photo noir et blanc, surligneur', titre: 'Playfair Display', texte: 'Special Elite', poids: 400, caps: false, marqueur: true, papier: true, cadre: 'tirage', transition: 'fondu', traitement: 'nb', echelle: .82, sous: 'boite'},
  collage: {nom: 'Collage', but: 'Photos scotchées sur fond de couleur', cadre: 'scotch', penche: true, transition: 'coupe', traitement: 'contraste', sous: 'contour', echelle: .9, tag: 'Permanent Marker'},
  /* inspirés de vidéos vues sur Instagram le 24 décembre 2026 : les nôtres du 24 avril, puis des codes courants dans le mouvement */
  terrain: {nom: 'Terrain', but: 'Comme nos vidéos du 24 avril : nom de la ville en grand, trait fin, date dessous', coupes: true, teinte: false, titre: 'Archivo', poidsT: 900, large: 'expanded', ligne: true, ombre: true, entete: 'coins', transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: .6, accent: '#ffb21a', echelle: .8},
  communique: {nom: 'Communiqué', but: 'Titre penché, bandeau rouge puis mots jaunes, trait rouge dessous', coupes: true, teinte: false, titre: 'Archivo', poidsT: 900, large: 'condensed', ital: true, ruban: true, trait: 'droit', rouge: '#d3101b', ombre: true, transition: 'choc', traitement: 'contraste', fondNu: 'encre', sous: 'contour', voile: 1.08, echelle: 1.05},
  rouge: {nom: 'Rouge et noir', but: 'Noir et blanc, panneau rouge, coup de pinceau. Le plus combatif', coupes: true, teinte: false, panneau: true, decale: true, trait: 'pinceau', rouge: '#e4202b', accent: '#ff4b50', ombre: true, transition: 'choc', traitement: 'nb', fondNu: 'ararat', sous: 'contour', voile: 1.05, echelle: .98},
  typo: {nom: 'Mots géants', but: 'Le texte remplit l’écran, mot après mot', mots: true, entete: false, transition: 'coupe', grain: true, sous: 'boite'},
  /* tirés des vidéos qui ont le mieux marché sur les comptes AYF, voir l'analyse du 24 décembre 2026 */
  flambeaux: {nom: 'Flambeaux', but: 'La nuit, le feu, des braises, peu de mots. D’après la marche d’Erevan, 601 000 vues', braises: true, milieu: true, titre: 'Archivo', poidsT: 900, large: 'expanded', centre: true, ombre: true, entete: 'coins', transition: 'fondu', traitement: 'aucun', fondNu: 'nuit', grain: true, sous: 'simple', voile: .7, accent: '#ffa630', echelle: .7},
  appel: {nom: 'Appel à la rue', but: 'La foule en haut, un bloc rouge, bleu ou orange en bas. D’après les appels à marcher du 24 avril, 374 000 et 219 000 vues', pan: true, nsBlanc: true, hlClair: '#0033a0', coupes: true, teinte: false, titre: 'Archivo', poidsT: 900, large: 'condensed', entete: 'coins', transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: 0, accent: '#ffd23f', echelle: 1.02},
  chant: {nom: 'Chant', but: 'Le texte s’allume mot après mot, comme des paroles. D’après les chants de la Banque ottomane et de Kini Lits, 50 000 vues', chant: true, titre: 'Playfair Display', texte: 'EB Garamond', poidsT: 800, caps: false, centre: true, entete: false, transition: 'fondu', traitement: 'film', bandes: true, grain: true, voile: 1, accent: '#ffcf4d', fondNu: 'nuit', sous: 'simple', echelle: .86},
  /* deuxième repérage : médias et créateurs arméniens. On reprend une idée de mise en page, jamais un logo ni une image */
  relief: {nom: 'Relief', but: 'Lettres géantes en relief, un mot après l’autre. Idée vue sur la vidéo d’Ani de Zartonk, 576 000 vues', mots: true, relief: true, coupes: true, teinte: false, titre: 'Montserrat', entete: 'coins', transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: .3, accent: '#f5b400', echelle: .8},
  flash: {nom: 'Flash info', but: 'Image, étiquette rouge, titre sur carte blanche. Format des médias arméniens, jusqu’à 1,8 million de vues', decor: 'flash', tagDecor: true, nsBlanc: true, coupes: true, teinte: false, titre: 'Archivo', poidsT: 800, large: 'condensed', caps: false, hlClair: '#d0142c', entete: 'coins', transition: 'coupe', traitement: 'aucun', grain: false, sous: 'contour', voile: 0, echelle: .86},
  noir: {nom: 'Écran noir', but: 'Une fenêtre d’image sur fond noir, une phrase au-dessus. Idée vue chez Serj Tankian et Zartonk, 472 000 vues', decor: 'noir', titre: 'Archivo', poidsT: 500, ital: true, caps: false, centre: true, entete: false, transition: 'fondu', traitement: 'aucun', grain: true, sous: 'simple', voile: 0, accent: '#ffd76a', echelle: .62},
  vif: {nom: 'Dégradé vif', but: 'Noir et blanc repeint en rouge, bleu ou orange, titre géant', decor: 'vif', teintes: [['#ff1f35', '#e0002a', '#2a0010', 'Rouge'], ['#2f6bff', '#1033e0', '#04083a', 'Bleu'], ['#ffb300', '#ff5a00', '#3a0a00', 'Orange']], titre: 'Anton', poidsT: 400, entete: 'coins', transition: 'coupe', traitement: 'nb', grain: true, sous: 'contour', voile: 0, accent: '#ffe14a', echelle: 1.15, coupes: true, teinte: false},
  soleil: {nom: 'Soleil', but: 'Affiche crème, signe d’éternité arménien qui tourne autour de la photo', decor: 'soleil', teintes: [['#d3101b', '#d3101b', '#2a1410', 'Rouge'], ['#0b3aa8', '#0b3aa8', '#0a1436', 'Bleu'], ['#e07b00', '#e07b00', '#33200a', 'Orange']], titre: 'Anton', poidsT: 400, centre: true, entete: 'coins', transition: 'coupe', traitement: 'nb', grain: true, sous: 'contour', voile: 0, echelle: 1.12},
  duo: {nom: 'Écran partagé', but: 'Deux images, une bande de texte au milieu. Idée vue chez Kooyrigs et EVN Report', decor: 'duo', nsBlanc: true, coupes: true, teinte: false, titre: 'Archivo', poidsT: 900, large: 'condensed', hlClair: '#d3101b', centre: true, entete: 'coins', transition: 'coupe', traitement: 'contraste', grain: false, sous: 'contour', voile: 0, echelle: .84}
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
function fondChoc(c, sc, pl, i){
  const {m, k, v, n: nb} = pl, n = nb > 1 ? Math.floor(k / nb) + i + k : k + i, film = m.kind === 'video', x = film ? vue(m) : source(m), sens = n % 2 ? 1 : -1;
  const [z0, dx0, dy0] = (film ? [[1.02, 0, 0], [1.26, -.12, .04], [1.1, .1, -.03], [1.36, .03, .08]] : [[1.06, 0, 0], [1.42, -.22, .06], [1.18, .2, -.05], [1.6, .05, .12]])[nb > 1 ? n % 3 : k ? 1 + (n % 3) : 0], tenu = sc.fixe ? .12 : 1, z = 1 + (z0 - 1) * (sc.fixe ? .4 : 1), dx = dx0 * tenu, dy = dy0 * tenu, fx = clamp((sc.cx ?? 50) / 100 + dx + sens * .05 * (v - .5)), fy = clamp((sc.cy ?? 40) / 100 + dy);
  if (x){ c.save(); if (film && ST.traitement !== 'contraste') c.filter = FILTRES[ST.traitement] || 'none'; couvre(c, x.el, x.w, x.h, z * (film ? sc.zoom || 1 : 1) + .06 * v + .16 * Math.exp(-v * 11) + (!pl.ouvre && !k ? elan(sc, i, v + (sc.flash ? OUV : 0)) : 0), fx, fy); c.restore(); }
  if (ST.panneau) panneau(c, i + k, v);
  if (ST.teinte !== false && (i * 3 + k) % 5 === 3){ c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#777'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'multiply'; c.fillStyle = CH.couleurs.accent; c.fillRect(0, 0, W, H); c.restore(); }
}
/* ---------- décors des styles Terrain, Communiqué, Rouge et noir ---------- */
/* panneau rouge qui glisse sur la photo noir et blanc */
function panneau(c, n, v){ const e = outC(v / .3), w = [430, 330, 1080, 560][n % 4], g = n % 2; c.save(); c.globalCompositeOperation = 'multiply'; const d = c.createLinearGradient(0, 300, 0, 1050); d.addColorStop(0, ST.rouge); d.addColorStop(1, '#4a070b'); c.fillStyle = d; if (w === W) c.fillRect(0, 0, W, H * .5 * e); else c.fillRect(g ? 0 : W - w * e, 0, w * e, H); c.restore(); }
/* trois coups de pinceau secs */
function pinceau(c, x, y, w, p){ for (const [dx, dy, l, h, q] of [[0, 0, 1, 15, 0], [.12, 20, .8, 9, .15], [.05, -9, .55, 5, .3]]){ const e = clamp((p - q) / (1 - q)); if (e <= 0) continue; const a = x + w * dx, L = w * l * e; c.beginPath(); c.moveTo(a, y + dy + 8); c.quadraticCurveTo(a + L * .5, y + dy - 14, a + L, y + dy - 18); c.quadraticCurveTo(a + L * .55, y + dy + h - 8, a + 14, y + dy + 8 + h); c.fill(); } }
/* l'Ararat vu d'Erevan : le petit sommet à gauche, le grand à droite */
let ARARAT = null;
function ararat(c, t, i, rouge, bas){
  if (!ARARAT){ ARARAT = document.createElement('canvas'); ARARAT.width = 1200; ARARAT.height = 700; const g = ARARAT.getContext('2d'); let z = 23; const r = () => (z = z * 16807 % 2147483647) / 2147483647;
    const mont = (L, coul, neige) => { g.save(); g.beginPath(); g.moveTo(L[0][0], 700); L.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(L.at(-1)[0], 700); g.closePath(); g.clip(); g.fillStyle = coul; g.fillRect(0, 0, 1200, 700); const s = L.reduce((a, b) => b[1] < a[1] ? b : a);
      for (let k = 0; k < 900; k++){ const y = s[1] + Math.pow(r(), 1.5) * (700 - s[1]), x = s[0] + (r() - .5) * 2.2 * (y - s[1] + 20), l = 12 + r() * 60, d = x < s[0] ? -1 : 1; g.strokeStyle = r() < neige * (1 - (y - s[1]) / 420) ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.5)'; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * l * .55, y + l); g.stroke(); } g.restore(); };
    mont([[0, 560], [90, 480], [170, 400], [215, 350], [245, 340], [290, 385], [380, 470], [500, 545], [620, 600]], '#c81e28', .12);
    mont([[330, 600], [450, 520], [560, 415], [640, 300], [700, 205], [742, 160], [790, 150], [840, 178], [900, 250], [1000, 370], [1110, 470], [1200, 530]], '#6d7078', .75); }
  c.fillStyle = rouge ? '#d01822' : '#0b0d13'; c.fillRect(0, 0, W, H); c.save(); const z = 1.12 + .03 * t, w = 1200 * z, x = (W - w) * (.35 + .3 * (i % 2)) - t * 6; if (rouge){ c.globalCompositeOperation = 'multiply'; c.globalAlpha = .55; } else c.globalAlpha = .9; c.drawImage(ARARAT, x, bas ? 1180 : 420, w, 700 * z); c.restore(); if (bas) return;
  const g = c.createLinearGradient(0, 900, 0, 1260), f = rouge ? '208,24,34' : '11,13,19'; g.addColorStop(0, `rgba(${f},0)`); g.addColorStop(1, `rgba(${f},1)`); c.fillStyle = g; c.fillRect(0, 900, W, H - 900);
}
/* fond sans photo du style Communiqué : bleu nuit, bandes rouges qui glissent */
function encre(c, t, i, rouge){ const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, rouge ? '#e01924' : '#26304a'); g.addColorStop(1, rouge ? '#8d0a12' : '#080b14'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, H / 2); c.rotate(-.32); c.globalAlpha = rouge ? .16 : .5; c.fillStyle = rouge ? '#000' : ST.rouge; const d = (t * 90 + i * 210) % 1500; c.fillRect(-1400 + d, -760, 900, 26); c.fillRect(900 - d, -640, 700, 12); c.fillRect(-900 + d * .6, 820, 1100, 18); c.restore(); }
/* NS à gauche, logo officiel en couleur à droite, comme sur nos vidéos */
function coins(c, clair){ c.save(); c.globalAlpha = .92; c.fillStyle = clair ? CH.couleurs.sombre : '#fff'; c.font = '400 76px "Bebas Neue",Impact,sans-serif'; c.fillText('NS', SAFE.x, 296); c.restore(); const im = LOGO.couleur || LOGO[clair ? 'noir' : 'blanc']; if (im && CH.logo) c.drawImage(im, 846, 222, 114, 114 * im.height / im.width); }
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

/* ---------- style Flambeaux : lueur qui tremble et braises qui montent ---------- */
const BRAISES = Array.from({length: 46}, (_, k) => { const r = n => { const x = Math.sin(k * 127.1 + n * 311.7) * 43758.5; return x - Math.floor(x); }; return {x: r(1), v: .5 + r(2), p: r(3), r: 2 + 6 * r(4) ** 2, o: r(5) * 6}; });
function braises(c, t){
  c.save(); const vif = .8 + .12 * Math.sin(t * 9) + .08 * Math.sin(t * 23); let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a4a66'); g.addColorStop(.55, '#c79a78'); g.addColorStop(1, '#ffc27a'); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'screen'; g = c.createRadialGradient(540, H + 120, 60, 540, H + 120, 1150); g.addColorStop(0, `rgba(255,120,20,${.62 * vif})`); g.addColorStop(.5, `rgba(200,60,10,${.24 * vif})`); g.addColorStop(1, 'rgba(120,20,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (const b of BRAISES){ const h = (b.p + t * b.v * .16) % 1, y = H * (1.03 - h * 1.05), x = b.x * W + Math.sin(t * b.v * 2 + b.o) * 46 * h, a = Math.min(1, h * 8) * (1 - h) * (.6 + .4 * Math.sin(t * 13 + b.o)); c.globalAlpha = clamp(a); c.fillStyle = b.r > 5 ? '#ffd27a' : '#ff8a2a'; c.shadowColor = '#ff6a00'; c.shadowBlur = 16; c.beginPath(); c.ellipse(x, y, b.r, b.r * 1.7, Math.sin(t + b.o), 0, 7); c.fill(); }
  c.restore();
}
/* ---------- style Appel à la rue : l'image en haut, un bloc aux couleurs du drapeau en bas ---------- */
const BLOCS = {accroche: 930, photo: 930, appel: 830, lieu: 1040, clip: 1000, fait: 700, citation: 700, chiffre: 740, date: 640, rdv: 640, diapo: 900, liste: 420, frise: 420, versus: 420, quiz: 420}, TRIO = ['#d90012', '#0033a0', '#f2a800'];
function fondBloc(c, sc, t, i, M, apercu){
  const vu = sc.media || sc.flash || (sc.medias || []).length, y = BLOCS[sc.type]; if (!y || (sc.type === 'clip' && !sc.titre)) return fond(c, sc, t, i, M, apercu);
  const k = i % 3, haut = vu ? y : 0, p = outC(t / .28), pente = i % 2 ? 70 : -70, bas = haut + (1 - p) * 260;
  if (vu){ c.save(); c.beginPath(); c.rect(0, 0, W, Math.min(H, bas + 90)); c.clip(); const film = plan(P_COURANT?.style, sc, t, M).m?.kind === 'video'; c.translate(0, -(H - haut) * (film ? .72 : .24)); fond(c, sc, t, i, M, apercu); c.restore(); }
  const bande = (dy, coul) => { c.fillStyle = coul; c.beginPath(); c.moveTo(0, vu ? bas + dy + pente / 2 : 0); c.lineTo(W, vu ? bas + dy - pente / 2 : 0); c.lineTo(W, H); c.lineTo(0, H); c.fill(); };
  c.save(); if (vu){ bande(-44, TRIO[(k + 1) % 3]); bande(-22, TRIO[(k + 2) % 3]); } bande(0, TRIO[k]); c.globalAlpha = .13; c.strokeStyle = '#fff'; c.lineWidth = 4; c.font = fT(330); c.save(); c.beginPath(); c.rect(0, haut + 60, W, H); c.clip(); const s = 'ՆՈՐ ՍԵՐՈՒՆԴ   ', l = c.measureText(s).width; for (let x = -((t * 120) % l); x < W; x += l) c.strokeText(s, x, H - 60); c.restore(); c.restore();
  sc._photo = !!vu; sc._bloc = vu ? haut : 320; return k === 2;
}
/* ---------- style Chant : les paroles s'allument mot après mot ---------- */
const CHANTE = new Set(['accroche', 'photo', 'appel', 'lieu', 'fait', 'citation']);
function chante(c, sc, t, o){
  const tx = ['tag', 'titre', 'date', 'texte', 'auteur'].filter(k => sc[k]).map(k => sc[k]).join('\n'); if (!tx) return; const r = compose(c, tx, fT, 128, 50, SAFE.w, 760, 1.32, false), tk = r.L.flatMap(l => l.m), tot = tk.reduce((a, m) => a + m.t.length + 2, 0), D = Math.max(.5, sc.dur * .72), y0 = 1000 - r.h / 2; let a = 0;
  c.save(); c.globalAlpha = clamp(t / .2); c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 26; c.font = fT(r.s);
  r.L.forEach((l, j) => { const x0 = 510 - l.w / 2, y = y0 + j * r.lh + r.s; for (const m of l.m){ const d = (m.t.length + 2) / tot * D, q = clamp((t - a + .05) / Math.max(.12, d)); a += d; c.fillStyle = 'rgba(255,255,255,.34)'; c.fillText(m.t, x0 + m.x, y); if (q > 0){ c.save(); c.shadowBlur = 0; c.beginPath(); c.rect(x0 + m.x - 8, y - r.s * 1.2, (m.w + 16) * q, r.s * 1.7); c.clip(); c.fillStyle = m.hl ? ST.accent : '#fff'; c.fillText(m.t, x0 + m.x, y); c.restore(); } } });
  c.restore(); const e = clamp(t / D); c.save(); c.fillStyle = ST.accent; c.fillRect(510 - 130, y0 + r.h + 56, 260 * e, 5); c.restore();
}

/* ---------- décors tirés du repérage Instagram du 24 décembre 2026, deuxième tour ---------- */
const LARGES = new Set(['liste', 'frise', 'versus', 'chiffre', 'date', 'rdv', 'fait', 'citation', 'quiz']);
const teinteP = () => (ST.teintes || [])[P_COURANT?.teinte || 0] || (ST.teintes || [])[0];
const NB = 'grayscale(1) contrast(1.35) brightness(1.08)';
/* l'image de la scène dans un rectangle, avec le même mouvement que partout ailleurs */
function cadreImage(c, sc, t, i, M, [x, y, w, h], o = {}){
  const pl = plan(P_COURANT?.style, sc, t, M), LM = (sc.medias || []).map(k => M.get(k)).filter(k => k?.el), kd = LM.length ? Math.min(LM.length - 1, Math.floor(t / (sc.dur / LM.length))) : 0, m = o.m || (sc.type === 'diapo' ? LM[kd] : pl.m); if (!m?.el) return false;
  const s = m.kind === 'video' ? vue(m) : source(m); if (!s) return true; const el0 = pl.ouvre ? 0 : elan(sc, i, t) * .6, z = (o.z || 1) * (1.03 + .07 * t / sc.dur + el0 + (pl.rythme ? (pl.k % 2) * .16 + .05 * pl.v : 0)) * (m.kind === 'video' ? sc.zoom || 1 : 1), k = Math.max(w / s.w, h / s.h) * z;
  c.save(); c.beginPath(); if (o.rond) c.arc(x + w / 2, y + h / 2, w / 2, 0, 7); else c.rect(x, y, w, h); c.clip(); if (o.filtre) c.filter = m.kind === 'video' || ST.traitement !== 'nb' ? o.filtre + (o.clair ? ' brightness(1.5)' : '') : o.clair ? 'brightness(1.55)' : 'none'; if (o.miroir){ c.translate(2 * x + w, 0); c.scale(-1, 1); }
  c.drawImage(s.el, x + (w - s.w * k) * clamp((o.cx ?? sc.cx ?? 50) / 100 + main(t, i)), y + (h - s.h * k) * clamp((m.kind === 'video' && h < 1500 && sc.cy == null ? (/^ph:ns/.test(m.id) ? 74 : 46) : o.cy ?? sc.cy ?? 36) / 100), s.w * k, s.h * k); c.restore(); return true;
}
const aImage = sc => sc.media || sc.flash || (sc.medias || []).length;
/* signe d'éternité arménien : huit branches courbes qui tournent */
function eternite(c, x, y, R, a, coul){ c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = coul; for (let k = 0; k < 8; k++){ c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(R * .62, -R * .2, R * .62, -R * .92, 0, -R); c.bezierCurveTo(R * .34, -R * .72, R * .26, -R * .3, 0, 0); c.fill(); } c.restore(); }
const DECORS = {
  /* carte d'info : image, étiquette rouge, titre sur blanc, bandeau qui défile */
  flash(c, sc, t, i, M, ap){
    if (['fin', 'mur', 'avantapres', 'voix', 'quiz'].includes(sc.type) || (sc.type === 'clip' && !sc.titre)) return null; const vu = aImage(sc), y = vu ? (['liste', 'frise', 'versus', 'rdv'].includes(sc.type) ? 560 : LARGES.has(sc.type) ? 740 : 960) : 460, p = outC(t / .25), yy = y + (1 - p) * 120;
    c.fillStyle = '#121a36'; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = .5; c.fillStyle = '#1d2850'; c.beginPath(); c.moveTo(W, 0); c.lineTo(W, 520); c.lineTo(420, 0); c.fill(); c.restore(); if (vu) cadreImage(c, sc, t, i, M, [30, 0, W - 30, yy + 20]);
    c.fillStyle = '#d0142c'; c.fillRect(0, 0, 30, H); c.fillStyle = '#fff'; c.fillRect(30, yy, W - 30, 1545 - yy); c.fillStyle = '#121a36'; c.fillRect(30, 1545, W - 30, H - 1545);
    const tg = typo(sc.tag || P_COURANT?.serie || 'Nor Seround').toLocaleUpperCase('fr'); c.save(); c.font = '800 44px Archivo,"Noto Sans Armenian",Arial'; const w = Math.min(760, c.measureText(tg).width) + 90, e = outC((t - .1) / .25); c.beginPath(); c.rect(30, yy - 90, w * e, 90); c.clip(); c.fillStyle = '#d0142c'; c.beginPath(); c.moveTo(30, yy - 84); c.lineTo(30 + w - 34, yy - 84); c.lineTo(30 + w, yy); c.lineTo(30, yy); c.fill(); c.fillStyle = '#fff'; c.fillText(tg, 62, yy - 26, 760); c.restore();
    c.save(); c.font = '700 38px Archivo,"Noto Sans Armenian",Arial'; c.fillStyle = '#fff'; const s = 'FRA NOR SEROUND     ՀՅԴ ՆՈՐ ՍԵՐՈՒՆԴ     ', l = c.measureText(s).width; for (let x = 30 - (t * 130 % l); x < W; x += l) c.fillText(s, x, 1612); c.fillStyle = '#d0142c'; c.fillRect(0, 0, 30, H); c.restore();
    sc._photo = !!vu; sc._bloc = y - 14; return true;
  },
  /* fenêtre d'image sur écran noir, texte fin au-dessus */
  noir(c, sc, t, i, M, ap){
    if (['mur', 'avantapres', 'voix', 'quiz'].includes(sc.type)) return null; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (sc.type === 'fin') return false; const l = LARGES.has(sc.type), vu = aImage(sc), y = l ? 1050 : 700, h = l ? 480 : 640;
    if (vu){ c.save(); c.globalAlpha = i ? clamp(t / .25) : 1; cadreImage(c, sc, t, i, M, [0, y, W, h], {cy: sc.cy ?? 30}); c.restore(); } else { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(510 - 60, y, 120, 3); }
    c.save(); c.globalAlpha = .6; c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'italic 400 34px Archivo,"Noto Sans Armenian",Arial'; if (vu && !(P_COURANT?.sous && sc.voix)) c.fillText('FRA Nor Seround', 540, y + h + 62); c.restore();
    sc._photo = !!vu; sc._bloc = 200; sc._bas = y - 50; return false;
  },
  /* noir et blanc repeint d'une couleur vive */
  vif(c, sc, t, i, M, ap){
    if (['mur', 'avantapres', 'voix', 'quiz'].includes(sc.type)) return null; const [a, b, n] = teinteP(), vu = sc.type !== 'fin' && aImage(sc), g = c.createLinearGradient(W * (.2 + .2 * Math.sin(t)), 0, W, H); g.addColorStop(0, a); g.addColorStop(.75, b); g.addColorStop(1, n);
    if (!vu){ c.fillStyle = g; c.fillRect(0, 0, W, H); } else { c.fillStyle = '#888'; c.fillRect(0, 0, W, H); cadreImage(c, sc, t, i, M, [0, 0, W, H], {filtre: NB, clair: 1, cy: sc.cy ?? 40}); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'screen'; c.globalAlpha = .9; c.fillStyle = n; c.fillRect(0, 0, W, H); c.restore(); }
    c.save(); const d = c.createLinearGradient(0, 850, 0, 1650); d.addColorStop(0, n + '00'); d.addColorStop(1, n + 'ee'); c.fillStyle = d; c.fillRect(0, 700, W, H); c.restore();
    if (!vu && sc.type !== 'fin'){ c.save(); c.globalAlpha = .22; eternite(c, 760, 620, 620, t * .35, '#fff'); c.restore(); } sc._photo = !!vu; sc._bloc = 260; return false;
  },
  /* affiche crème, signe d'éternité et photo ronde */
  soleil(c, sc, t, i, M, ap){
    if (['mur', 'avantapres', 'voix', 'quiz'].includes(sc.type) || (sc.type === 'clip' && !sc.titre)) return null; const [a, , n] = teinteP(), vu = sc.type !== 'fin' && aImage(sc), l = LARGES.has(sc.type), R = l ? 205 : 325, y = l ? 480 : 600, e = outB((t + (i ? 0 : .2)) / .4);
    c.fillStyle = '#f4ead3'; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = .07; for (let k = 0; k < 24; k += 2){ c.fillStyle = n; c.beginPath(); c.moveTo(540, y); c.arc(540, y, 2200, k * Math.PI / 12 + t * .06, (k + 1) * Math.PI / 12 + t * .06); c.fill(); } c.restore();
    if (sc.type === 'fin'){ c.save(); c.globalAlpha = .16; eternite(c, 540, 760, 640, t * .4, a); c.restore(); return true; }
    c.save(); c.translate(540, y); c.scale(e, e); c.translate(-540, -y); eternite(c, 540, y, R * 1.42, t * .5 + i, a); c.fillStyle = a; c.beginPath(); c.arc(540, y, R * 1.04, 0, 7); c.fill(); if (vu){ cadreImage(c, sc, t, i, M, [540 - R, y - R, 2 * R, 2 * R], {rond: 1, filtre: NB, cy: sc.cy ?? 34}); } else eternite(c, 540, y, R * .9, -t * .5, '#f4ead3'); c.restore();
    c.fillStyle = a; c.fillRect(0, H - 60, W, 60); sc._photo = !!vu; sc._bloc = y + R * (l ? 1.42 : 1.36) - 30; return true;
  },
  /* deux images, une bande de texte au milieu */
  duo(c, sc, t, i, M, ap){
    if (['fin', 'mur', 'avantapres', 'voix', 'quiz'].includes(sc.type) || (sc.type === 'clip' && !sc.titre)) return null; const l = LARGES.has(sc.type), vu = aImage(sc), y = vu ? (l ? 430 : 700) : 0, b = vu ? (l ? 1420 : 1180) : H, p = i ? outC(t / .28) : 1, L = [sc.media, ...(sc.plans || [])].map(k => M.get(k)).filter(k => k?.el && k.kind !== 'video' && k.kind !== 'son'), k = Math.floor(t);
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (vu){ c.save(); c.translate(-(1 - p) * W, 0); cadreImage(c, sc, t, i, M, [0, 0, W, y]); c.restore(); c.save(); c.translate((1 - p) * W, 0); const m2 = L.length > 1 ? L[(k + 1) % L.length] : null; cadreImage(c, sc, t, i, M, [0, b, W, H - b], m2 ? {m: m2} : {z: 1.55, miroir: 1, cx: 30, cy: 30}); c.restore(); }
    const noir = i % 2; c.fillStyle = noir ? '#0a0a0a' : '#fff'; c.fillRect(0, y, W, b - y); if (vu){ c.fillStyle = noir ? CH.couleurs.accent : '#000'; c.fillRect(0, y, W * p, 10); c.fillRect(W * (1 - p), b - 10, W, 10); } sc._photo = !!vu; sc._bloc = vu ? y - 20 : 320; sc._bas = vu ? b - 46 : 1480; return !noir;
  }
};
/* ---------- lettres en relief : face claire, bord noir, épaisseur de couleur ---------- */
function relief(c, tx, x, y, s, fort){ c.save(); c.lineJoin = 'round'; const n = Math.max(4, Math.round(s * .075)), e = fort ? '#d3101b' : ST.accent; c.lineWidth = s * .1; c.strokeStyle = '#000'; c.strokeText(tx, x + n, y + n); c.fillStyle = e; for (let k = n; k > 0; k -= 2) c.fillText(tx, x + k, y + k); c.lineWidth = s * .05; c.strokeText(tx, x, y); c.fillStyle = fort ? '#ffd21f' : '#fff'; c.fillText(tx, x, y); c.restore(); }

/* ---------- texte géant, groupe de mots après groupe de mots ---------- */
function motsGeants(c, sc, t, i){
  const tx = ['tag', 'annees', 'valeur', 'date', 'titre', 'texte', 'auteur'].filter(k => sc[k]).map(k => k === 'annees' ? `Il y a *${sc[k]} ans*` : k === 'valeur' ? `*${sc[k]}*` : k === 'date' && sc.type === 'date' ? '' : sc[k]).join('\n'), tk = mots(tx), G = [];
  for (const m of tk){ const g = G.at(-1); if (m.br || !g || g.fin || g.m.length >= 3 || (g.m.at(-1).t.length > 3 && (g.m.map(x => x.t).join(' ') + ' ' + m.t).length > 13)){ if (m.br){ if (g) g.fin = true; continue; } G.push({m: [m]}); } else g.m.push(m); if (/[.!?…:]$/.test(m.t)) G.at(-1).fin = true; }
  if (!G.length) return; const p = G.map(g => g.m.map(m => m.t).join('').length + 6), tot = p.reduce((a, b) => a + b, 0), D = sc.dur - .1; let a = 0, k = 0; for (; k < G.length - 1; k++){ const d = p[k] / tot * D; if (t < a + d) break; a += d; }
  const u = t - a, g = G[k], fort = g.m.some(m => m.hl), C = CH.couleurs, photo = sc._photo, fd = photo ? null : fort ? C.accent : (k + i) % 4 === 2 ? C.clair : C.sombre, enc = photo ? (fort ? C.accent : C.clair) : fd === C.sombre ? C.clair : C.sombre;
  if (fd){ c.fillStyle = fd; c.fillRect(0, 0, W, H); }
  /* un mot par ligne si les mots sont longs, chaque ligne remplit la largeur */
  const L = g.m.length > 1 && g.m.map(m => m.t).join(' ').length <= 7 ? [g.m.map(m => m.t).join(' ')] : g.m.map(m => m.t), up = L.map(x => x.toLocaleUpperCase('fr')), sz = up.map(x => { c.font = fT(100); return Math.min(ST.relief ? 330 : 520, SAFE.w / c.measureText(x).width * 100); }), hh = sz.reduce((a, b) => a + b * 1.12, 0), r = Math.min(1, 1050 / hh), e = outB(u / .16);
  c.save(); c.translate(510, 860); c.scale(.82 + .18 * e + u * .02, .82 + .18 * e + u * .02); c.fillStyle = enc; c.textAlign = 'center'; let y = -hh * r / 2; up.forEach((x, j) => { const s = sz[j] * r; c.font = fT(s); y += s * 1.12; if (ST.relief) relief(c, x, 0, y - s * .17, s, g.m.some(m => m.hl)); else c.fillText(x, 0, y - s * .17); }); c.restore();
}

/* ---------- nouveaux types de scènes ---------- */
Object.assign(TYPES, {
  lieu: {nom: 'Ville et date', dur: 2, photo: true, champs: [['titre', 'Ville ou lieu', 'ligne'], ['date', 'Date', 'ligne']]},
  photo: {nom: 'Photo plein écran', dur: 4, photo: true, champs: [['tag', 'Étiquette', 'ligne'], ['texte', 'Texte (facultatif)', 'texte']]},
  diapo: {nom: 'Diaporama', dur: 10, multi: [2, 12], champs: [['titre', 'Titre qui reste (facultatif)', 'texte'], ['items', 'Une ligne de texte par photo', 'liste']]},
  mur: {nom: 'Mur de photos', dur: 5, multi: [3, 9], champs: [['titre', 'Titre par-dessus', 'texte']]},
  avantapres: {nom: 'Avant / après', dur: 6, multi: [2, 2], champs: [['titre', 'Titre', 'texte'], ['avant', 'Étiquette de la 1re photo', 'ligne'], ['apres', 'Étiquette de la 2e photo', 'ligne']]},
  quiz: {nom: 'Quiz', dur: 9, champs: [['question', 'Question', 'texte'], ['items', 'Réponses, une par ligne. * devant la bonne', 'liste'], ['reponse', 'Explication', 'texte']]},
  voix: {nom: 'Voix avec onde sonore', dur: 6, son: true, champs: [['titre', 'Titre', 'texte'], ['nom', 'Nom de la personne (facultatif)', 'ligne'], ['role', 'Rôle (facultatif)', 'ligne']]}
});
const lib = s => (s || '').replace(/^\*/, '').trim();
Object.assign(DESSIN, {
  lieu(c, sc, t, o){
    if (!sc.titre) return; const tx = typo(sc.titre).toLocaleUpperCase('fr'), p = outC(t / .28), coul = o.encre, y = o.bas - 150; c.save(); let s = Math.round(170 * (ST.echelle || 1)); c.font = fT(s); while (c.measureText(tx).width > SAFE.w - 110 && s > 40) c.font = fT(s -= 4); const w = c.measureText(tx).width;
    c.save(); c.beginPath(); c.rect(0, y - s * 1.3, W, s * 1.3 + 24); c.clip(); if (!o.clair){ c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 22; } c.fillStyle = coul; c.fillText(tx, SAFE.x, y + (1 - p) * s * 1.2); c.restore();
    const e = outB((t - .22) / .3); if (e > 0){ const r = 21; c.translate(SAFE.x + w + 52, y - s * .5); c.scale(e, e); c.fillStyle = '#ff2d2d'; c.beginPath(); c.arc(0, 0, r, Math.PI * .85, Math.PI * .15); c.lineTo(0, r * 2.1); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r * .4, 0, 7); c.fill(); } c.restore();
    c.save(); c.fillStyle = coul; c.fillRect(SAFE.x, y + 34, Math.max(620, Math.min(SAFE.w, w + 110)) * outC((t - .1) / .5), 5); c.restore(); if (sc.date) espace(c, sc.date, SAFE.x, y + 100, 46, clamp((t - .35) / .3), coul);
  },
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
