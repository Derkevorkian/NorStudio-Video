/* MOTEUR VIDÉO : dessine n'importe quel instant d'un projet sur un canvas 1080 × 1920, mixe le son, encode le MP4.
   Le dessin ne dépend que du temps t : l'aperçu et l'export donnent exactement la même vidéo. */
const W = 1080, H = 1920, FPS = 30;
const SAFE = {x: 60, y: 220, w: 900, h: 1280};
let CH = structuredClone(window.CHARTE_DEFAUT);
const LOGO = {}, STYLES = {};
let ST = {}, M_COURANT = null, P_COURANT = null; /* style et fichiers de l'image en cours */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const outC = p => 1 - Math.pow(1 - clamp(p), 3);
const outB = p => { p = clamp(p); const c = 1.4; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const inOut = p => { p = clamp(p); return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
const fT = s => `${ST.ital ? 'italic ' : ''}${ST.poidsT || (ST.titre ? 800 : 400)}${ST.large ? ' ' + ST.large : ''} ${s}px "${ST.titre || CH.policeTitre}","Noto Sans Armenian",Impact,sans-serif`;
const fB = (s, w = 800) => `${ST.poids || w} ${s}px "${ST.texte || CH.policeTexte}","Noto Sans Armenian",Arial,sans-serif`;

/* ---------- types de scènes : champs affichés dans l'éditeur ---------- */
/* [clé, nom, genre, indication] ; genre : ligne, texte, liste */
const TYPES = {
  accroche: {nom: 'Accroche', dur: 3, champs: [['tag', 'Étiquette', 'ligne'], ['texte', 'Phrase d’accroche', 'texte', '12 mots au plus. *mot* = jaune']]},
  date: {nom: 'Il y a … ans', dur: 4, champs: [['annees', 'Nombre d’années', 'ligne'], ['date', 'Date', 'ligne'], ['texte', 'Événement', 'texte']]},
  fait: {nom: 'Un fait', dur: 6, champs: [['tag', 'Étiquette', 'ligne'], ['titre', 'Titre', 'texte'], ['texte', 'Texte', 'texte'], ['source', 'Source, pour la légende seulement', 'ligne']]},
  chiffre: {nom: 'Un chiffre', dur: 5, champs: [['tag', 'Étiquette', 'ligne'], ['valeur', 'Chiffre', 'ligne'], ['texte', 'Ce qu’il veut dire', 'texte'], ['source', 'Source, pour la légende seulement', 'ligne']]},
  citation: {nom: 'Citation', dur: 6, champs: [['texte', 'Citation exacte', 'texte'], ['auteur', 'Auteur', 'ligne'], ['source', 'Source, pour la légende seulement', 'ligne']]},
  liste: {nom: 'Liste', dur: 8, champs: [['titre', 'Titre', 'texte'], ['items', 'Points, un par ligne', 'liste']]},
  frise: {nom: 'Frise', dur: 8, champs: [['titre', 'Titre', 'texte'], ['items', 'Étapes, une par ligne : date | fait', 'liste']]},
  versus: {nom: 'Faux / Vrai', dur: 7, champs: [['faux', 'Ce qu’on entend', 'texte'], ['vrai', 'La réalité', 'texte'], ['source', 'Source, pour la légende seulement', 'ligne']]},
  clip: {nom: 'Clip filmé', dur: 8, media: true, champs: [['tag', 'Étiquette', 'ligne'], ['titre', 'Titre à l’écran (facultatif)', 'texte'], ['nom', 'Nom de la personne (facultatif)', 'ligne'], ['role', 'Rôle (facultatif)', 'ligne']]},
  rdv: {nom: 'Rendez-vous', dur: 5, champs: [['titre', 'Quoi', 'texte'], ['date', 'Date et heure', 'ligne'], ['lieu', 'Lieu', 'ligne']]},
  appel: {nom: 'Appel à agir', dur: 4, champs: [['titre', 'Ce qu’on demande', 'texte'], ['texte', 'Comment faire', 'texte']]},
  fin: {nom: 'Signature', dur: 2.5, champs: [['texte', 'Dernière phrase (facultatif)', 'ligne']]}
};
const FACULT = new Set(['nom', 'role']);

/* ---------- texte ---------- */
function typo(s){
  return String(s ?? '').replace(/ ([:;!?»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u00a0');
}
function mots(txt){
  const out = []; let hl = false;
  typo(txt).split('\n').forEach((l, i) => {
    if (i) out.push({br: true});
    for (let w of l.split(/[ \t]+/).filter(Boolean)){
      if (w[0] === '*'){ hl = true; w = w.slice(1); }
      const fin = w.includes('*'); if (fin) w = w.replace('*', '');
      if (w) out.push({t: w, hl}); if (fin) hl = false;
    }
  });
  return out;
}
const CACHE = new Map();
function compose(c, txt, font, max, min, w, h, lh, caps){
  const k = [txt, font === fT, max, min, w, h, caps, fT(1), fB(1)].join('¦');
  if (CACHE.has(k)) return CACHE.get(k);
  const tk = mots(caps ? String(txt ?? '').toLocaleUpperCase('fr') : txt); let r;
  for (let s = max; ; s = Math.max(min, s - 4)){
    c.font = font(s); const sp = c.measureText(' ').width, L = [{m: [], w: 0}]; let trop = false;
    for (const t of tk){
      if (t.br){ L.push({m: [], w: 0}); continue; }
      const tw = c.measureText(t.t).width; if (tw > w) trop = true;
      let l = L[L.length - 1]; if (l.m.length && l.w + sp + tw > w) L.push(l = {m: [], w: 0});
      const x = l.m.length ? l.w + sp : 0; l.m.push({t: t.t, hl: t.hl, x, w: tw}); l.w = x + tw;
    }
    r = {L, s, lh: s * lh, n: tk.length, h: L.length * s * lh, w: Math.max(...L.map(l => l.w))};
    if ((!trop && r.h <= h) || s <= min) break;
  }
  if (CACHE.size > 400) CACHE.clear();
  CACHE.set(k, r); return r;
}
/* bloc de texte animé mot à mot ; ancre : 0 haut, .5 milieu, 1 bas de la boîte. Rend le haut et le bas occupés */
/* couleur des mots clés : noire quand le fond est déjà rouge */
let SURROUGE = false, TAGBAS = false, RANG = 0;
const hlC = () => ST.hlClair || (ST.decor === 'soleil' ? teinteP()[0] : null), teinteCle = () => SURROUGE ? CH.couleurs.sombre : ST.accent || CH.couleurs.accent;
const q0 = (l, m) => l.m.indexOf(m);
function bloc(c, txt, o){
  if (!String(txt ?? '').trim()) return {y: o.ancre === 1 ? o.y + o.h : o.y, b: o.ancre === 1 ? o.y + o.h : o.y, h: 0};
  const titre = o.titre !== false, ech = titre ? ST.echelle || 1 : Math.max(.9, ST.echelle || 1), cen = o.centre ?? ST.centre, bul = ST.boite && !o.nu;
  const choc = ST.choc && titre && o.t != null, r = compose(c, txt, titre ? fT : fB, Math.round(o.max * ech), Math.min(o.min, Math.round(o.max * ech)), o.w - (bul ? 60 : 0), o.h, bul ? 1.42 : titre ? 1.2 : 1.28, o.caps ?? (titre && ST.caps !== false));
  const y0 = o.y + (o.h - r.h) * (o.ancre ?? 0), pas = choc ? Math.min(.1, .9 / Math.max(1, r.n)) : Math.min(.09, 1.1 / Math.max(1, r.n)); let i = 0, grp = -1, avantHl = false;
  c.save(); c.font = (titre ? fT : fB)(r.s); c.textBaseline = 'alphabetic';
  r.L.forEach((l, j) => {
    const lx = o.x + (cen ? (o.w - l.w) / 2 : bul ? 30 : 0) + (ST.decale && titre && j % 2 ? Math.min(90, Math.max(0, o.w - l.w)) : 0), by = y0 + j * r.lh + r.s * (titre ? .98 : .95);
    if (bul && l.m.length){ const p = o.t == null ? 1 : clamp((o.t - (o.t0 || 0) - i * pas) / .18); if (p > 0){ const hl = l.m.every(m => m.hl); c.globalAlpha = (o.alpha ?? 1) * p; c.fillStyle = hl ? (o.fondClair ? '#000' : CH.couleurs.accent) : '#fff'; c.beginPath(); c.roundRect(lx - 28, by - r.s * 1.06, l.w + 56, r.s * 1.44, 20); c.fill(); } }
    for (const [q, m] of l.m.entries()){
      if (m.hl && !avantHl) grp++; avantHl = m.hl;
      const p = o.t == null ? 1 : clamp((o.t - (choc ? (o.t0 || 0) * .5 : o.t0 || 0) - i++ * pas) / (choc ? .16 : .3)); if (p <= 0) continue;
      c.globalAlpha = (o.alpha ?? 1) * clamp(p * 2);
      const dy = choc ? 0 : (1 - outC(p)) * r.s * .55;
      if (choc){ const z = 1 + .9 * (1 - outC(p)) + (m.hl && p >= 1 ? .035 * frappe(o.t) : 0), mx = lx + m.x + m.w / 2, my = by - r.s * .36; c.save(); c.translate(mx, my); c.scale(z, z); c.rotate((1 - outC(p)) * (i % 2 ? .06 : -.06)); c.translate(-mx, -my); }
      if (bul) c.fillStyle = !m.hl ? '#000' : !l.m.every(x => x.hl) ? '#d40000' : o.fondClair ? CH.couleurs.accent : '#000';
      else if (m.hl && ST.ruban && titre){ /* bandeau rouge, puis texte jaune, en alternance */
        if ((grp + RANG) % 2 === 0 || o.fondClair){ c.fillStyle = SURROUGE ? CH.couleurs.sombre : ST.rouge; const s = r.s; c.fillRect(lx + m.x - s * .12, by - s * .87, ((l.m[q + 1]?.hl && p > .9 ? l.m[q + 1].x - m.x : m.w) + s * .24) * outC(p), s * 1.04); c.fillStyle = '#fff'; } else c.fillStyle = CH.couleurs.accent; }
      else if (m.hl && ST.marqueur){ c.fillStyle = CH.couleurs.accent; c.fillRect(lx + m.x - r.s * .06, by + dy - r.s * .62, ((l.m[q + 1]?.hl && p > .9 ? l.m[q + 1].x - m.x : m.w) + r.s * .12) * outC(p), r.s * .74); c.fillStyle = CH.couleurs.sombre; }
      else if (m.hl && o.fondClair && !hlC()){ const ht = l.m.some(x => x.hl && /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/.test(x.t.toUpperCase())) ? 1.13 : .92; c.fillStyle = CH.couleurs.sombre; c.fillRect(lx + m.x - r.s * .08, by + dy - r.s * ht, (l.m[q + 1]?.hl && p > .9 ? l.m[q + 1].x - m.x : m.w) + r.s * .16, r.s * (ht + .18)); c.fillStyle = CH.couleurs.accent; }
      else c.fillStyle = m.hl ? (o.fondClair && hlC() || teinteCle()) : o.color;
      if (ST.ombre && titre && !o.fondClair && !(SURROUGE && m.hl)){ c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = r.s * .16; c.shadowOffsetY = r.s * .05; }
      c.fillText(m.t, lx + m.x, by + dy); c.shadowColor = 'transparent'; c.shadowBlur = c.shadowOffsetY = 0;
      if (ST.censure && titre && m.hl && o.t != null){ /* le mot fort est barré, puis la barre saute */ const q = expo((o.t - (o.t0 || 0) - i * pas - .55) / .3), hh = r.s * 1.02, sui = l.m[q0(l, m) + 1]?.hl ? l.m[q0(l, m) + 1].x - m.x : m.w; if (q < 1){ c.globalAlpha = 1; c.fillStyle = teinteCle(); c.fillRect(lx + m.x - r.s * .05 + (sui + r.s * .1) * q, by - r.s * .88, (sui + r.s * .1) * (1 - q), hh); } }
      if (choc) c.restore();
    }
    if (o.barre > 0){ c.globalAlpha = 1; c.fillStyle = CH.couleurs.alerte; c.fillRect(lx, by - r.s * .42, l.w * outC(o.barre * r.L.length - j), 12); }
  });
  if (titre && ST.trait && !cen && r.n > 1 && o.max >= 100 && !o.barre){ const p = o.t == null ? 1 : outC((o.t - (o.t0 || 0) - r.n * pas - .1) / .35), y = y0 + r.h - r.lh + r.s * (ST.ruban ? 1.3 : 1.24); c.globalAlpha = o.alpha ?? 1; c.fillStyle = SURROUGE ? CH.couleurs.sombre : ST.rouge; if (ST.trait === 'pinceau') pinceau(c, o.x, y, Math.min(o.w, r.w * .9), p); else c.fillRect(o.x, y, Math.min(r.w, 330) * p, 9); }
  c.restore(); return {y: y0, b: y0 + r.h, h: r.h, s: r.s, w: r.w};
}
function etiquette(c, txt, x, bas, t, sc){
  if (TAGBAS || ST.tagDecor || !String(txt || '').trim()) return bas;
  if (ST.ligne){ espace(c, txt, x, bas - 18, 40, clamp(t / .3), sc.encre || '#fff'); return bas - 70; }
  const p = outC(t / .3), s = 38; c.save(); c.font = ST.tag ? `400 44px "${ST.tag}","Noto Sans Armenian",cursive` : fB(s, 800); const s2 = typo(txt), w = Math.min(c.measureText(s2).width, SAFE.w - 48) + 48, h = 66; if (ST.centre) x = 510 - w / 2;
  if (ST.entete === false && ST.accent){ c.globalAlpha = p; c.fillStyle = ST.accent; c.textAlign = 'center'; c.font = fB(46); c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 14; c.fillText(s2, 510, bas - 20, SAFE.w); c.restore(); return bas - h - 10; }
  if (ST.penche){ c.translate(x, bas); c.rotate(-.035); c.translate(-x, -bas); }
  c.beginPath(); c.rect(x, bas - h, w * p, h); c.clip();
  c.fillStyle = sc.alerte ? ST.rouge || CH.couleurs.alerte : sc.clair ? CH.couleurs.sombre : ST.panneau ? '#fff' : CH.couleurs.accent; c.fillRect(x, bas - h, w, h);
  c.fillStyle = sc.alerte ? CH.couleurs.clair : sc.clair ? CH.couleurs.accent : CH.couleurs.sombre; c.fillText(s2, x + 24, bas - 20, SAFE.w - 48); c.restore();
  return bas - h - 22;
}

/* petites capitales très espacées, comme la date sous le nom de la ville */
function espace(c, txt, x, y, s, p, coul){
  const tx = typo(txt).toLocaleUpperCase('fr'); c.save(); c.globalAlpha = p; c.fillStyle = coul; c.textAlign = 'left'; c.letterSpacing = s * .24 + 'px'; c.font = `500 ${s}px "Archivo","Noto Sans Armenian",Arial,sans-serif`; while (c.measureText(tx).width > SAFE.w && s > 22){ s -= 2; c.letterSpacing = s * .24 + 'px'; c.font = `500 ${s}px "Archivo","Noto Sans Armenian",Arial,sans-serif`; }
  if (coul !== CH.couleurs.sombre){ c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 12; } c.fillText(tx, x, y); c.letterSpacing = '0px'; c.restore();
}
/* trait puis texte espacé, sous le titre */
function sousLigne(c, txt, y, t, coul, w = 720){ const p = outC(t / .5); c.save(); c.fillStyle = coul; c.globalAlpha = .9; c.fillRect(SAFE.x, y, w * p, 5); c.restore(); espace(c, txt, SAFE.x, y + 62, 40, clamp((t - .25) / .3), coul); }

/* ---------- plans : ce que la scène montre à l'instant u ----------
   Dans les styles rythmés, l'image change chaque seconde : autre photo, autre vidéo, ou autre moment de la même vidéo.
   Rend le fichier m et, pour une vidéo, l'instant s à montrer. Lecture, export et dessin passent tous par ici. */
/* ouverture : les 7 premiers dixièmes montrent toujours une vidéo, puis la photo arrive avec un coup de zoom */
const OUV = .7, elan = (sc, i, t) => i === 0 && !sc.boucle ? (sc.fixe ? .14 : .5) * Math.exp(-Math.max(0, t - (sc.flash ? OUV : 0)) * 4.5) : sc.boucle ? .3 * clamp(t / sc.dur) ** 3 : 0, main = (t, k) => Math.sin(t * 1.7 + k) * .012 + Math.sin(t * 4.3 + k * 2) * .005;
const PAS = 1, alterne = st => !!(st?.choc || st?.coupes);
function plan(style, sc, u, M){
  const fl = sc.flash && M.get(sc.flash); if (STYLES[style]?.esth){ if (style !== 'atlas' && !STYLES[style].fixe && fl?.kind === 'video' && fl.el && !M.get(sc.media)?.sujet && M.get(sc.media)?.kind !== 'video') return {m: fl, s: Math.min((+sc.flashDe || 0) + u, Math.max(0, (fl.el.duration || 9) - .06)), k: 0, v: u, n: 1}; } else if (fl?.kind === 'video' && fl.el){ if (u < OUV) return {m: fl, s: Math.min((+sc.flashDe || 0) + u, Math.max(0, (fl.el.duration || 9) - .06)), k: 0, v: u, n: 1, ouvre: true}; u -= OUV; }
  const base = sc.media && M.get(sc.media), st = STYLES[style] || {}, d0 = base?.kind === 'video' ? base.el.duration || 0 : 0, suite = (d, dep, t) => d > 1.2 ? (dep + t) % (d - .1) : Math.min(t, d);
  const simple = {m: base, s: sc.auto ? suite(d0, +sc.debut || 0, u) : (+sc.debut || 0) + u, k: 0, v: u, n: 1};
  if (!base?.el || !alterne(st) || ['clip', 'voix'].includes(sc.type) || TYPES[sc.type].multi) return simple;
  const L = [base, ...(sc.plans || []).map(x => M.get(x))].filter(x => x?.el && x.kind !== 'son'), k = Math.floor((u + .001) / PAS), v = u - k * PAS, m = L[k % L.length], n = L.length;
  if (n < 2 && m.kind === 'video' && !sc.auto) return simple;
  if (m.kind !== 'video') return {m, k, v, n, rythme: true};
  if (m === base && !sc.auto) return {m, s: simple.s, k, v, n, rythme: true}; /* le son du clip continue, l'image revient dessus */
  const d = m.el.duration || 0, dep = m === base ? +sc.debut || 0 : +sc.departs?.[m.id] || 0, j = Math.floor(k / n);
  return {m, s: d > 2 ? (dep + j * Math.max(1.7, d * .13)) % (d - PAS - .05) + v : Math.min(v, d), k, v, n, rythme: true};
}
/* avant un saut dans la vidéo, on garde la dernière image : pas d'éclair noir pendant la lecture */
function saute(m, s){ if (m.el.readyState >= 2){ const c = m.fige ??= document.createElement('canvas'), q = Math.min(1, 1280 / Math.max(m.w, m.h)); c.width = m.w * q; c.height = m.h * q; c.getContext('2d').drawImage(m.el, 0, 0, c.width, c.height); } m.el.currentTime = s; }
/* lecture en temps réel : cale la vidéo du plan en cours et met les autres en pause */
function suis(P, sc, u, M){ const x = plan(styleDe(P, sc), sc, u, M), act = x.m?.kind === 'video' ? x.m : null; M.forEach(m => { if (m.kind === 'video' && m !== act && !m.el.paused) m.el.pause(); }); if (act && x.s < act.el.duration){ if (Math.abs(act.el.currentTime - x.s) > .3 && !act.el.seeking) saute(act, x.s); if (act.el.paused) act.el.play().catch(() => {}); } }

/* ---------- fonds ---------- */
let GRAIN = null;
function grain(c, t){
  if (!GRAIN){ GRAIN = document.createElement('canvas'); GRAIN.width = GRAIN.height = 256; const g = GRAIN.getContext('2d'), d = g.createImageData(256, 256); let z = 7; for (let i = 0; i < d.data.length; i += 4){ z = Math.imul(z ^ z >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; const v = (z ^ z >>> 13) & 255; d.data[i] = d.data[i+1] = d.data[i+2] = v; d.data[i+3] = 20; } g.putImageData(d, 0, 0); }
  const f = Math.floor(t * 12), ox = (f * 97) % 256, oy = (f * 61) % 256; c.save(); c.globalCompositeOperation = 'overlay';
  c.translate(-ox, -oy); c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, W + 256, H + 256); c.restore();
}
const FILTRES = {nb: 'grayscale(1) contrast(1.2)', contraste: 'contrast(1.1) saturate(.9)', film: 'sepia(.22) contrast(1.08) saturate(.85) brightness(.92)'};
const vue = m => m.el.readyState >= 2 ? {el: m.el, w: m.w, h: m.h} : m.fige ? {el: m.fige, w: m.fige.width, h: m.fige.height} : null;
const source = m => { if (m.kind === 'video') return vue(m) || {el: m.el, w: m.w, h: m.h}; const cv = traite(m); return {el: cv, w: cv.width, h: cv.height}; };
function traite(m){ /* image fixe préparée une seule fois */
  const k = ST.traitement || CH.traitement; if (m.prep?.k === k) return m.prep.cv;
  const f = Math.max(W * 1.18 / m.w, H * 1.18 / m.h), q = Math.min(1, f), cv = document.createElement('canvas');
  cv.width = Math.round(m.w * q); cv.height = Math.round(m.h * q); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  g.filter = FILTRES[k] || 'none';
  g.drawImage(m.el, 0, 0, cv.width, cv.height); m.prep = {k, cv}; return cv;
}
function couvre(c, src, sw, sh, z, fx, fy){
  const s = Math.max(W / sw, H / sh) * z, w = sw * s, h = sh * s; c.drawImage(src, (W - w) * fx, (H - h) * fy, w, h);
}
function fond(c, sc, t, i, M, apercu){
  const C = CH.couleurs, p = t / sc.dur, LM = (sc.medias || []).map(x => M.get(x)).filter(x => x?.el), nd = LM.length, kd = sc.type === 'diapo' && nd ? Math.min(nd - 1, Math.floor(t / (sc.dur / nd))) : 0, ud = nd && sc.type === 'diapo' ? t - kd * sc.dur / nd : t;
  const pl = plan(P_COURANT?.style, sc, t, M); let m = sc.type === 'voix' ? null : sc.type === 'diapo' ? LM[kd] : pl.m;
  const nu = () => { if (ST.fondNu === 'ararat'){ SURROUGE = sc.fond === 'jaune' || sc.fond === 'rouge'; ararat(c, t, i, SURROUGE, sc.type === 'fin'); return false; } if (ST.fondNu === 'encre'){ if (sc.fond === 'jaune' || sc.fond === 'blanc') return null; SURROUGE = sc.fond === 'rouge'; encre(c, t, i, SURROUGE); return false; } if (ST.papier){ papier(c); return true; } if (ST.fondNu === 'nuit'){ nuit(c, t); return false; } return null; };
  if (sc.type === 'avantapres' && nd){ c.fillStyle = C.sombre; c.fillRect(0, 0, W, H); const x = rideau(sc, t), A = source(LM[0]), B = source(LM[1] || LM[0]), xx = W * x; couvre(c, B.el, B.w, B.h, 1.04 + .05 * p, .5, .4); c.save(); c.beginPath(); c.rect(0, 0, xx, H); c.clip(); couvre(c, A.el, A.w, A.h, 1.04 + .05 * p, .5, .4); c.restore(); if (x > 0 && x < 1){ c.fillStyle = C.accent; c.fillRect(xx - 6, 0, 12, H); } voile(c, .75); return false; }
  if (sc.type === 'mur' && nd){ const cl = nu(); if (cl == null){ c.fillStyle = C.sombre; c.fillRect(0, 0, W, H); } const col = nd <= 3 ? 1 : 2, lig = Math.ceil(nd / col), w = W / col, h = H / lig; LM.forEach((x, j) => { const der = nd % col && j === nd - 1; objetPhoto(c, x, (j % col) * w + 5, Math.floor(j / col) * h + 5, (der ? W : w) - 10, h - 10, 0, (t - j * Math.min(.22, 1.2 / nd)) / .3, 'mur', null, 1.02 + .06 * p); }); return cl ?? false; }
  if (m?.el && ST.cadre && sc.type !== 'clip'){ /* photo posée sur un fond, texte dessous */
    const cl = nu(); let clair = cl; if (cl == null){ const f = {jaune: C.accent, blanc: C.clair, rouge: C.alerte, noir: i % 2 ? C.accent : '#e9e4da'}[sc.fond] || C.accent; clair = f !== C.alerte; c.fillStyle = f; c.fillRect(0, 0, W, H); }
    const seul = !(sc.texte || sc.titre || sc.items || sc.valeur || sc.question), h = seul ? 980 : ['date', 'chiffre'].includes(sc.type) ? 400 : 560, r = [-.035, .03, -.02, .04][(i + kd) % 4] * (ST.cadre === 'scotch' ? 1.5 : .6);
    if (sc.type === 'diapo' && kd > 0) objetPhoto(c, LM[kd - 1], 130, 380, 760, h, [-.035, .03, -.02, .04][(i + kd - 1) % 4] * 1.5, 1, ST.cadre, sc);
    objetPhoto(c, m, 130, 380, 760, h, r, (ud + (i ? .02 : .14)) / .28, ST.cadre, sc, 1.02 + .07 * (sc.type === 'diapo' ? ud / (sc.dur / nd) : p)); sc._cadre = h; return clair;
  }
  if (m?.el){
    c.fillStyle = C.sombre; c.fillRect(0, 0, W, H);
    const ouvre = (i === 0 || sc.boucle) && !pl.ouvre, el0 = ouvre ? elan(sc, i, t) : 0, bouge = ouvre && !sc.fixe ? 1 : 0, fx = clamp((sc.cx ?? 50) / 100 + bouge * main(t, 0) * 2), fy = clamp((sc.cy ?? 40) / 100 + bouge * main(t, 2));
    if (pl.rythme && sc.type !== 'diapo') fondChoc(c, sc, pl, i);
    else if (m.kind === 'video'){ const x = vue(m); if (x){ c.save(); c.filter = FILTRES[ST.traitement === 'contraste' ? '' : ST.traitement] || 'none'; if (sc.entier) entier(c, m); else couvre(c, x.el, x.w, x.h, (sc.zoom || 1) * (1 + .025 * p), fx, fy); c.restore(); } if (ST.panneau && sc.type !== 'clip') panneau(c, i, t); }
    else { const cv = traite(m), q = nd ? ud / (sc.dur / nd) : p, pop = nd && sc.type === 'diapo' ? .08 * (1 - outC(ud / .25)) : 0; couvre(c, cv, cv.width, cv.height, ((i + kd) % 2 ? 1.16 - .1 * q : 1.04 + (ouvre && !sc.fixe ? .2 : .1) * q) + pop + el0, clamp(fx + (q - .5) * .06), fy); if (ST.panneau) panneau(c, i, t); }
    sc._photo = true; if (ST.mots){ voile(c, ST.voile ?? 1); return false; } if (ST.voile != null){ if (sc.type !== 'clip') voile(c, ST.voile); return false; }
    if (sc.type !== 'clip'){
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.2, 'rgba(0,0,0,.12)'); g.addColorStop(.42, 'rgba(0,0,0,.18)'); g.addColorStop(.72, 'rgba(0,0,0,.84)'); g.addColorStop(1, 'rgba(0,0,0,.94)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    return false;
  }
  const cl = nu(); if (cl != null) return cl;
  const clair = sc.fond === 'jaune' || sc.fond === 'blanc', base = {jaune: C.accent, blanc: C.clair, rouge: C.alerte}[sc.fond] || C.sombre, enc = clair ? C.sombre : C.clair;
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  /* sans photo : grandes lignes de lettres qui défilent en filigrane */
  defile(c, fT(430), t, i, enc, clair ? .16 : .2, ST.choc ? 260 : 46);
  if (apercu && (TYPES[sc.type].media || TYPES[sc.type].multi || TYPES[sc.type].photo || sc.veutPhoto)){
    const clip = TYPES[sc.type].media || TYPES[sc.type].multi || TYPES[sc.type].photo; c.save(); c.strokeStyle = c.fillStyle = enc; c.lineWidth = 5; c.setLineDash([20, 14]); c.textAlign = 'center'; c.font = fB(clip ? 44 : 30);
    if (clip){ c.strokeRect(150, 480, 720, 380); c.fillText(TYPES[sc.type].media ? 'Ton clip ici' : TYPES[sc.type].multi ? 'Tes photos ici' : 'Ta photo ici', 510, 660); c.font = fB(32, 600); c.fillText('Bouton sous l’aperçu de la scène', 510, 720); } else { c.lineWidth = 4; c.strokeRect(740, 258, 216, 72); c.fillText('+ photo', 848, 304); } c.restore();
  }
  return clair;
}

/* ---------- scènes ---------- */
const DESSIN = {
  accroche(c, sc, t, o){
    const z = 1 + .035 * t / sc.dur; c.save(); c.translate(510, 900); c.scale(z, z); c.translate(-510, -900);
    const b = bloc(c, sc.texte, {x: SAFE.x, y: o.haut + (sc.tag ? 100 : 0), w: SAFE.w, h: o.bas - o.haut - (sc.tag ? 160 : 60), max: 190, min: 70, ancre: ST.milieu ? .6 : o.media ? 1 : .55, color: o.encre, fondClair: o.clair, t: t + .28});
    etiquette(c, sc.tag, SAFE.x, b.y - 14, t + .2, o); c.restore();
  },
  date(c, sc, t, o){
    const n = parseInt(String(sc.annees).replace(/\D/g, '')), v = isNaN(n) ? sc.annees : Math.round(n * outC(t / 1.1));
    const b = bloc(c, sc.texte, {x: SAFE.x, y: o.bas - (o.bas - o.haut) * .42, w: SAFE.w, h: (o.bas - o.haut) * .42, max: 110, min: 44, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .7});
    const y = etiquette(c, sc.date, SAFE.x, b.y - 14, t - .5, o);
    c.save(); c.fillStyle = o.clair ? CH.couleurs.sombre : CH.couleurs.accent; let s = Math.min(420, (y - 40 - o.haut) * .72); c.font = fT(s); const tx = String(v ?? ''); while (c.measureText(tx).width > 620 && s > 90) c.font = fT(s -= 20);
    if (ST.accent) c.fillStyle = ST.accent; const w = c.measureText(tx).width, pt = Math.max(54, s * .28), f1 = c.font; c.font = fT(pt); const ans = ST.caps === false ? 'ans' : 'ANS', ilya = ST.caps === false ? 'Il y a' : 'IL Y A', wa = c.measureText(ans).width, wi = c.measureText(ilya).width, x0 = ST.centre ? 510 - (w + 26 + wa) / 2 : SAFE.x - 6;
    if (ST.boite){ c.save(); c.fillStyle = CH.couleurs.accent; c.beginPath(); c.roundRect(x0 - 34, y - 40 - s * .86, w + wa + 94, s * 1.02, 28); c.fill(); c.restore(); c.fillStyle = '#000'; }
    c.font = f1; c.fillText(tx, x0, y - 40); c.fillStyle = ST.boite ? '#000' : o.encre; c.font = fT(pt); c.fillText(ans, x0 + w + 26, y - 40); c.fillStyle = o.encre; if (ST.boite){ c.fillStyle = '#fff'; c.beginPath(); c.roundRect(510 - wi / 2 - 26, y - 60 - s * .95 - pt * .92, wi + 52, pt * 1.24, 18); c.fill(); c.fillStyle = '#000'; } c.fillText(ilya, ST.centre ? 510 - wi / 2 : SAFE.x, y - 60 - s * .95); c.restore();
  },
  fait(c, sc, t, o){
    let bas = o.bas; bas = src(c, sc.source, bas, t, o);
    const b = bloc(c, sc.texte, {titre: false, x: SAFE.x, y: bas - 420, w: SAFE.w, h: 420, max: 54, min: 36, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .55});
    const a = bloc(c, sc.titre, {x: SAFE.x, y: o.haut + 90, w: SAFE.w, h: b.y - (ST.trait && sc.texte ? 54 : 26) - o.haut - 90, max: 140, min: 54, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .12});
    etiquette(c, sc.tag, SAFE.x, a.y - 14, t, o);
  },
  chiffre(c, sc, t, o){
    let bas = src(c, sc.source, o.bas, t, o);
    const b = bloc(c, sc.texte, {titre: false, x: SAFE.x, y: bas - 380, w: SAFE.w, h: 380, max: 62, min: 38, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .9});
    const full = typo(sc.valeur), m = full.match(/\d[\d\u00a0]*/); let tx = full;
    if (m){ const esp = m[0].trim().includes('\u00a0'), n = Math.round(+m[0].replace(/\D/g, '') * outC(t / 1.2)); tx = full.replace(m[0].trimEnd(), esp ? n.toLocaleString('fr').replace(/\s/g, '\u00a0') : String(n)); }
    c.save(); let s = Math.min(460, (b.y - 60 - o.haut) * .8); c.font = fT(s); while (c.measureText(full.toLocaleUpperCase('fr')).width > SAFE.w && s > 80) c.font = fT(s -= 10);
    c.fillStyle = o.clair ? CH.couleurs.sombre : CH.couleurs.accent; if (ST.accent) c.fillStyle = SURROUGE ? '#fff' : ST.accent; const lw = c.measureText(full.toLocaleUpperCase('fr')).width, lx = ST.centre ? 510 - lw / 2 : SAFE.x; if (ST.boite){ c.fillStyle = CH.couleurs.accent; c.beginPath(); c.roundRect(lx - 30, b.y - 50 - s * .88, lw + 60, s * 1.04, 28); c.fill(); c.fillStyle = '#000'; } c.fillText(tx.toLocaleUpperCase('fr'), lx, b.y - 50); c.restore();
    etiquette(c, sc.tag, SAFE.x, b.y - 50 - s * 1.02, t, o);
  },
  citation(c, sc, t, o){
    let bas = src(c, sc.source, o.bas, t, o);
    const a = bloc(c, sc.auteur, {titre: false, x: SAFE.x + 40, y: bas - 130, w: SAFE.w - 40, h: 130, max: 50, min: 34, ancre: 1, color: o.clair ? CH.couleurs.sombre : CH.couleurs.accent, t, t0: 1});
    const b = bloc(c, sc.texte, {x: SAFE.x + 40, y: o.haut + 150, w: SAFE.w - 40, h: a.y - 40 - o.haut - 150, max: 118, min: 48, ancre: 1, caps: false, color: o.encre, fondClair: o.clair, t, t0: .2});
    if (ST.boite) return; c.save(); c.fillStyle = ST.accent || (o.clair ? CH.couleurs.sombre : CH.couleurs.accent); if (ST.centre){ c.font = fT(220); c.textAlign = 'center'; c.fillText('«', 510, b.y - 10); c.restore(); return; } c.fillRect(SAFE.x, b.y + 8, 10, (a.b - b.y - 8) * outC(t / .8)); c.font = fT(260); c.fillText('«', SAFE.x + 30, b.y - 6); c.restore();
  },
  liste(c, sc, t, o){
    const L = lignes(sc.items), a = bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: 300, max: 110, min: 52, color: o.encre, fondClair: o.clair, t});
    const y0 = a.b + 40, h = Math.min(260, (o.bas - y0) / Math.max(1, L.length));
    L.forEach((x, i) => { const u = t - .5 - i * (sc.dur - 2) / Math.max(1, L.length); if (u <= 0) return; const p = outB(u / .35), y = y0 + i * h, r = Math.min(120, h - 26);
      c.save(); c.translate(SAFE.x + r / 2, y + r / 2); c.scale(p, p); c.fillStyle = o.clair ? CH.couleurs.sombre : CH.couleurs.accent; c.fillRect(-r / 2, -r / 2, r, r); c.fillStyle = o.clair ? CH.couleurs.accent : CH.couleurs.sombre; c.font = fT(r * .72); c.textAlign = 'center'; c.fillText(i + 1, 0, r * .28); c.restore();
      bloc(c, x, {titre: false, x: SAFE.x + r + 30, y, w: SAFE.w - r - 30, h: h - 22, max: 54, min: 30, ancre: 0, color: o.encre, fondClair: o.clair, t: u}); });
  },
  frise(c, sc, t, o){
    const L = lignes(sc.items), a = bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: 260, max: 100, min: 50, color: o.encre, fondClair: o.clair, t});
    const y0 = a.b + 46, h = Math.min(270, (o.bas - y0) / Math.max(1, L.length)), acc = o.clair ? CH.couleurs.sombre : CH.couleurs.accent, av = clamp((t - .4) / (sc.dur - 1.8));
    c.fillStyle = acc; c.fillRect(SAFE.x + 14, y0 + 20, 8, Math.max(0, (L.length - 1) * h) * av);
    L.forEach((x, i) => { const u = (av - i / Math.max(1, L.length)) * (sc.dur - 1.8); if (u <= 0 && i) return; const [d, ...r] = x.split('|'), y = y0 + i * h;
      c.save(); c.fillStyle = acc; c.beginPath(); c.arc(SAFE.x + 18, y + 26, 18 * outB((u + .1) / .3), 0, 7); c.fill(); c.restore();
      const b = bloc(c, d, {x: SAFE.x + 64, y: y - 22, w: SAFE.w - 64, h: 90, max: 72, min: 40, color: acc, t: u + .2});
      bloc(c, r.join('|'), {titre: false, x: SAFE.x + 64, y: b.b, w: SAFE.w - 64, h: h - (b.b - y) - 18, max: 46, min: 28, color: o.encre, fondClair: o.clair, t: u}); });
  },
  versus(c, sc, t, o){
    const bas = src(c, sc.source, o.bas, t, o), mid = o.haut + (bas - o.haut) * .42, t2 = Math.max(1.6, sc.dur * .38), k = clamp((t - t2) / .3);
    etiquette(c, 'Ce qu’on entend', SAFE.x, o.haut + 66, t, {...o, alerte: true});
    bloc(c, sc.faux, {x: SAFE.x, y: o.haut + 86, w: SAFE.w, h: mid - o.haut - 110, max: 100, min: 44, color: o.encre, fondClair: o.clair, t, alpha: 1 - .55 * k, barre: k});
    if (k > 0){       etiquette(c, 'La réalité', SAFE.x, mid + 86, t - t2, o); bloc(c, sc.vrai, {x: SAFE.x, y: mid + 106, w: SAFE.w, h: bas - mid - 116, max: 116, min: 46, color: o.encre, fondClair: o.clair, t: t - t2, t0: .15}); }
  },
  clip(c, sc, t, o){
    let bas = o.bas; if (sc.nom){ const p = outC((t - .5) / .4); c.save(); c.beginPath(); c.rect(SAFE.x, bas - 150, SAFE.w * p, 150); c.clip(); c.font = fT(62); const w = Math.max(c.measureText(sc.nom.toLocaleUpperCase('fr')).width, (c.font = fB(36, 600), c.measureText(sc.role || '').width)) + 48;
      c.fillStyle = CH.couleurs.accent; c.fillRect(SAFE.x, bas - 150, w, 92); c.fillStyle = CH.couleurs.sombre; c.font = fT(62); c.fillText(sc.nom.toLocaleUpperCase('fr'), SAFE.x + 24, bas - 82); if (sc.role){ c.fillRect(SAFE.x, bas - 58, w, 58); c.fillStyle = CH.couleurs.clair; c.font = fB(36, 600); c.fillText(typo(sc.role), SAFE.x + 24, bas - 17); } c.restore(); bas -= 180; }
    const a = bloc(c, sc.titre, {x: SAFE.x, y: o.haut + (sc.tag ? 90 : 0), w: SAFE.w, h: 380, max: 112, min: 50, ancre: 0, color: o.encre, fondClair: o.clair, t});
    etiquette(c, sc.tag, SAFE.x, (sc.titre ? a.y : o.haut + 80) - 14, t, o);
  },
  rdv(c, sc, t, o){
    const acc = o.clair ? CH.couleurs.sombre : CH.couleurs.accent;
    const l = bloc(c, sc.lieu, {titre: false, x: SAFE.x, y: o.bas - 200, w: SAFE.w, h: 200, max: 64, min: 38, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .9});
    const d = bloc(c, sc.date, {x: SAFE.x, y: l.y - 330, w: SAFE.w, h: 310, max: 170, min: 60, ancre: 1, color: acc, t, t0: .5});
    bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: d.y - 40 - o.haut, max: 150, min: 56, ancre: 1, color: o.encre, fondClair: o.clair, t});
  },
  appel(c, sc, t, o){
    const b = bloc(c, sc.texte, {titre: false, x: SAFE.x, y: o.bas - 300, w: SAFE.w, h: 300, max: 58, min: 38, ancre: 1, color: o.encre, fondClair: o.clair, t, t0: .6});
    bloc(c, sc.titre, {x: SAFE.x, y: o.haut, w: SAFE.w, h: b.y - (ST.trait && sc.texte ? 58 : 34) - o.haut, max: 180, min: 60, ancre: 1, color: o.encre, fondClair: o.clair, t});
  },
  fin(c, sc, t, o){
    const im = LOGO[o.clair ? 'noir' : 'blanc'], p = outB(t / .5), s = 470; if (im && CH.logo){ c.save(); c.translate(540, 760); c.scale(p, p); c.drawImage(im, -s / 2, -s / 2, s, s * im.height / im.width); c.restore(); }
    const a = bloc(c, CH.signature, {x: 90, y: 1050, w: 870 + 30, h: 130, max: 110, min: 50, centre: true, color: o.encre, t, t0: .25});
    const b = bloc(c, sc.texte, {titre: false, x: 90, y: a.b + 16, w: 900, h: 130, max: 50, min: 32, centre: true, color: o.encre, fondClair: o.clair, t, t0: .5});
    const cpt = [CH.compteInsta, CH.compteTiktok !== CH.compteInsta && !/\[/.test(CH.compteTiktok) ? CH.compteTiktok : ''].filter(Boolean).join('  ·  ');
    bloc(c, cpt, {titre: false, x: 90, y: b.b + 24, w: 900, h: 80, max: 46, min: 28, centre: true, color: o.clair ? CH.couleurs.sombre : teinteCle(), t, t0: .7});
  }
};
function voile(c, f){ const g = c.createLinearGradient(0, 0, 0, H); [[0, .5], [.2, .12], [.45, .2], [.75, .8], [1, .92]].forEach(([p, a]) => g.addColorStop(p, `rgba(0,0,0,${a * f})`)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
/* une ligne de lettres au trait, dessinée une fois : contour extérieur seul, sans les traits qui se croisent dans les lettres arméniennes */
const TRAITS = new Map();
function ligneTrait(c, s, police, coul){
  c.font = police; const l = c.measureText(s + '   ').width, k = [s, police, coul, Math.round(l)].join('¦'); let v = TRAITS.get(k); if (!v){ v = document.createElement('canvas'); v.width = Math.ceil(l) + 20; v.height = 640; const g = v.getContext('2d'); g.font = police; g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = coul; g.strokeText(s, 10, 470); g.globalCompositeOperation = 'destination-out'; g.fillText(s, 10, 470); if (TRAITS.size > 12) TRAITS.clear(); TRAITS.set(k, v); } return {v, l};
}
/* « Հ.Յ.Դ. ՆՈՐ ՍԵՐՈՒՆԴ » en lettres au trait, trois lignes qui glissent en sens contraire */
function defile(c, police, t, i, coul, force, vitesse){
  c.save(); c.globalAlpha = force;
  [CH.signatureHy, 'NOR SEROUND', CH.signatureHy].forEach((s, j) => { const {v, l} = ligneTrait(c, s, police, coul), d = ((t * vitesse + i * 300 + j * 500) % l), y = 560 + j * 600; for (let x = j % 2 ? d - l : -d; x < W; x += l) c.drawImage(v, x - 10, y - 470); }); c.restore();
}
let MINI = null; /* clip horizontal montré en entier, sur sa propre image floue */
function entier(c, m){ MINI ??= document.createElement('canvas'); MINI.width = 108; MINI.height = 192; const g = MINI.getContext('2d'), s = Math.max(130 / m.w, 230 / m.h); g.filter = 'blur(7px)'; g.drawImage(m.el, (108 - m.w * s) / 2, (192 - m.h * s) / 2, m.w * s, m.h * s); c.imageSmoothingQuality = 'high'; c.drawImage(MINI, 0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, H); const z = Math.min(W / m.w, H / m.h), h = m.h * z; c.drawImage(m.el, (W - m.w * z) / 2, (H - h) * .42, m.w * z, h); }
const lignes = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 12);
function src(c, s, bas){ return bas; } /* la source ne s'affiche pas : elle part dans la légende */
function srcAffichee(c, s, bas, t, o){
  if (!String(s || '').trim()) return bas; c.save(); c.globalAlpha = .85 * clamp((t - .8) / .4); c.fillStyle = o.encre; c.font = fB(34, 600); c.fillText('Source : ' + typo(s), SAFE.x, bas - 8, SAFE.w); c.restore(); return bas - 58;
}

/* ---------- image complète ---------- */
const duree = P => P.scenes.reduce((s, x) => s + (+x.dur || 0), 0);
function ou(P, t){ let a = 0; for (let i = 0; i < P.scenes.length; i++){ const d = +P.scenes[i].dur; if (t < a + d || i === P.scenes.length - 1) return {i, a, u: clamp(t - a, 0, d)}; a += d; } return {i: 0, a: 0, u: 0}; }
function sousTitre(c, sc, u){
  if (ST.sous && ST.sous !== 'boite' || sc.mots?.length) return sousMots(c, sc, u);
  const v = typo(sc.voix).trim(); if (!v) return;
  const g = []; for (const w of v.split(/\s+/)){ const l = g[g.length - 1]; if (!l || l.length >= 5 || (l.join(' ') + ' ' + w).length > 28 || /[.!?…]$/.test(l[l.length - 1])) g.push([w]); else l.push(w); }
  const n = g.map(x => x.join(' ').length + 4), tot = n.reduce((a, b) => a + b, 0), D = sc.dur - .15; let a = 0, k = 0; for (; k < g.length - 1; k++){ const d = n[k] / tot * D; if (u < a + d) break; a += d; }
  const p = clamp((u - a) / (n[k] / tot * D)), ws = g[k]; c.save(); let s = 60; c.font = fB(s); while (c.measureText(ws.join(' ')).width > SAFE.w - 60) c.font = fB(s -= 2);
  const w = c.measureText(ws.join(' ')).width, x0 = 510 - w / 2, y = 1460; c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(x0 - 28, y - s - 8, w + 56, s * 1.5);
  const L = ws.map(q => q.length + 1), S = L.reduce((q, r) => q + r, 0); let x = x0, z = 0; ws.forEach((q, j) => { const on = p >= z / S && p < (z + L[j]) / S; c.fillStyle = on ? CH.couleurs.accent : '#fff'; c.fillText(q, x, y); x += c.measureText(q + ' ').width; z += L[j]; }); c.restore();
}
/* sous-titres calés mot à mot : mots = [[début, fin, mot]] dans la scène */
function motsDe(sc){
  if (sc.mots?.length) return sc.mots; const w = typo(sc.voix).trim().split(/ +|\n+/).filter(Boolean), tot = w.reduce((n, x) => n + x.length + 3, 0), D = sc.dur - .15; let k = 0; return w.map(x => { const a = k / tot * D; k += x.length + 3; return [a, k / tot * D, x]; });
}
function sousMots(c, sc, u){
  const L = motsDe(sc), G = []; if (!L.length) return; const gros = ST.sous === 'contour', maxi = gros ? 17 : 26;
  for (const m of L){ const g = G.at(-1); if (!g || (g.map(x => x[2]).join(' ') + ' ' + m[2]).length > maxi || /[.!?…]$/.test(g.at(-1)[2]) || m[0] - g.at(-1)[1] > .6) G.push([m]); else g.push(m); }
  let k = G.findIndex((g, j) => u < (G[j + 1]?.[0][0] ?? 1e9) - .04); const g = G[k]; if (u < g[0][0] - .08 || u > g.at(-1)[1] + .5) return;
  const C = CH.couleurs, up = gros && ST.titre !== 'Montserrat', T = g.map(m => up ? typo(m[2]).toLocaleUpperCase('fr') : typo(m[2])), f = s => gros ? (ST.titre === 'Montserrat' ? `800 ${s}px "Montserrat","Noto Sans Armenian",sans-serif` : fT(s)) : fB(s); let s = gros ? 92 : 60; c.save(); c.font = f(s); while (c.measureText(T.join(' ')).width > SAFE.w - 40 && s > 34) c.font = f(s -= 2);
  const sp = c.measureText(' ').width, w = c.measureText(T.join(' ')).width, e = gros ? .86 + .14 * outB((u - g[0][0] + .08) / .16) : 1, y = 1450; c.translate(510, y); c.scale(e, e); let x = -w / 2;
  if (ST.sous !== 'simple' && !gros){ c.fillStyle = 'rgba(0,0,0,.82)'; c.fillRect(x - 28, -s - 8, w + 56, s * 1.5); }
  g.forEach((m, j) => { const on = u >= m[0] - .04 && u < (g[j + 1]?.[0] ?? m[1] + .5) - .04; if (gros || ST.sous === 'simple'){ c.lineJoin = 'round'; c.lineWidth = gros ? s * .2 : 8; c.strokeStyle = gros ? '#000' : 'rgba(0,0,0,.6)'; c.strokeText(T[j], x, 0); } c.fillStyle = on ? ST.accent || C.accent : '#fff'; c.fillText(T[j], x, 0); x += c.measureText(T[j]).width + sp; }); c.restore();
}
/* NU : la vidéo sans aucun texte ni en-tête, pour l'export CapCut */
let NU = false;
const sansTexte = sc => { const v = {tag: '', texte: '', nom: '', role: '', auteur: '', voix: '', mots: null}; if (sc.type === 'fin' || sc.type === 'carte') return sc; return {...sc, ...v, titre: '', date: '', type: ['clip', 'voix', 'diapo', 'mur', 'avantapres', 'rafale'].includes(sc.type) ? sc.type : 'accroche'}; };
function dessine(c, P, t, M, apercu){
  M_COURANT = M; SURROUGE = TAGBAS = false; const {i, a, u} = ou(P, t); let sc = P.scenes[i]; const sy = styleDe(P, sc); if (sy !== P.style) P = {...P, style: sy, melange: STYLES[P.style]?.mix ? 1 : 0, ...(STYLES[P.style]?.mixte ? palMixte(P) : {})}; P_COURANT = P; if (sc.cm && P.melange && P.style === 'atlas'){ sc = {...sc, texte: '', date: '', ...sc.cm, type: 'carte'}; } if (NU && !STYLES[P.style]?.esth) sc = sansTexte(sc); ST = STYLES[P.style] || STYLES.affiche || {}; sc._photo = sc._cadre = sc._bloc = sc._bas = false; RANG = i; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (ST.brut){ dessineBrut(c, P, sc, u, i, M); c.restore(); return {i, a, u}; }
  if (ST.esth || sc.type === 'carte' || sc.type === 'rafale'){ if (!dessineE(c, P, sc, i, u, t)){ const s0 = ST; ST = {...ST, sous: P.style === 'riso' || ST.boite ? 'boite' : 'simple', accent: '#ffe14a'}; sousTitre(c, sc, u); ST = s0; } if (P.brouillon){ c.save(); c.translate(510, 860); c.rotate(-.5); c.globalAlpha = .5; c.textAlign = 'center'; c.font = FA(230); c.fillStyle = '#ff0000'; c.fillText('BROUILLON', 0, 80); c.restore(); } c.restore(); return {i, a, u}; }
  if (ST.choc){ const e = Math.exp(-u * 9), z = 1.03 + .05 * e + .008 * frappe(t); c.save(); c.translate(W / 2 + Math.sin(u * 95 + i) * 13 * e, H / 2 + Math.cos(u * 83 + i * 2) * 15 * e); c.rotate(Math.sin(u * 60 + i) * .008 * e); c.scale(z, z); c.translate(-W / 2, -H / 2); } c.textAlign = 'left'; c.globalAlpha = 1;
  const clair = ST.pan ? fondBloc(c, sc, u, i, M, apercu) : DECORS[ST.decor]?.(c, sc, u, i, M, apercu) ?? fond(c, sc, u, i, M, apercu), aMedia = !!sc._photo, st = P.sous && sc.voix && sc.type !== 'fin';
  const o = {clair, media: aMedia, encre: clair ? CH.couleurs.sombre : CH.couleurs.clair, alerte: sc.alerte && !clair, haut: sc.type === 'fin' ? SAFE.y : sc._bloc ? sc._bloc + 60 : sc._cadre ? 425 + sc._cadre : ST.entete === false ? 300 : ST.choc ? 330 : 380, bas: sc._bas || (st ? 1335 : 1480)};
  if (ST.braises && sc.type !== 'clip') braises(c, t);
  if (ST.grain ?? CH.grain) grain(c, t);
  if (ST.bandes){ c.fillStyle = '#000'; c.fillRect(0, 0, W, 150); c.fillRect(0, H - 150, W, 150); }
  const tb = ST.ligne && sc.tag && ['accroche', 'photo', 'fait', 'chiffre'].includes(sc.type), basT = o.bas; if (tb){ TAGBAS = true; o.bas -= 120; }
  if (NU && sc.type !== 'fin'); else if (ST.mots && !['fin', 'clip', 'voix', 'quiz', 'mur', 'avantapres', 'liste', 'frise', 'versus', 'diapo'].includes(sc.type)) motsGeants(c, sc, u, i); else if (ST.chant && CHANTE.has(sc.type)) chante(c, sc, u, o); else DESSIN[sc.type]?.(c, sc, u, o);
  TAGBAS = false; if (tb) sousLigne(c, sc.tag, basT - 92, u - .2, o.encre);
  if (ST.choc) c.restore();
  if (st) sousTitre(c, sc, u);
  if (NU){ c.restore(); return {i, a, u}; }
  if (sc.type !== 'fin' && ST.entete === 'bande') bandeau(c, P, t, i, u);
  else if (sc.type !== 'fin' && ST.entete === 'coins') coins(c, ST.nsBlanc ? false : clair);
  else if (sc.type !== 'fin' && ST.entete !== false){
    if (CH.barre && P.scenes.length > 9){ c.fillStyle = o.encre; c.globalAlpha = .28; c.fillRect(SAFE.x, SAFE.y, SAFE.w, 7); c.globalAlpha = 1; c.fillStyle = clair ? CH.couleurs.sombre : SURROUGE ? '#fff' : ST.panneau ? ST.accent : CH.couleurs.accent; c.fillRect(SAFE.x, SAFE.y, SAFE.w * t / duree(P), 7); }
    else if (CH.barre){ const n = P.scenes.length, g = 8, w = (SAFE.w - g * (n - 1)) / n; for (let j = 0; j < n; j++){ c.fillStyle = o.encre; c.globalAlpha = .28; c.fillRect(SAFE.x + j * (w + g), SAFE.y, w, 7); c.globalAlpha = 1; c.fillStyle = clair ? CH.couleurs.sombre : SURROUGE ? '#fff' : ST.panneau ? ST.accent : CH.couleurs.accent; c.fillRect(SAFE.x + j * (w + g), SAFE.y, w * (j < i ? 1 : j > i ? 0 : u / sc.dur), 7); } }
    const im = LOGO[clair ? 'noir' : 'blanc']; let x = SAFE.x; if (im && CH.logo){ c.drawImage(im, x, 248, 96, 96 * im.height / im.width); x += 114; }
    c.fillStyle = o.encre; c.font = fT(38); c.fillText(String(P.serie || CH.signature).toLocaleUpperCase('fr'), x, 312, 780);
  }
  const cr = ''; if (cr){ c.globalAlpha = .75; c.fillStyle = o.encre; c.font = fB(22, 600); c.fillText('Photo : ' + cr, SAFE.x, 370, SAFE.w); c.globalAlpha = 1; }
  /* transition posée à cheval sur la coupe */
  const T = ST.transition || CH.transition, d = .22, C = CH.couleurs; let k = null;
  if (i < P.scenes.length - 1 && !P.scenes[i + 1].coupe && sc.dur - u < d) k = 1 - (sc.dur - u) / d; else if (i > 0 && !sc.coupe && u < d) k = 1 + u / d;
  if (T === 'choc'){ const d1 = .1, d2 = .14; if (i < P.scenes.length - 1 && !P.scenes[i + 1].coupe && sc.dur - u < d1) coupeChoc(c, 1 - (sc.dur - u) / d1, true, i); else if (i > 0 && !sc.coupe && u < d2) coupeChoc(c, 1 - u / d2, false, i - 1); }
  else if (k != null && T !== 'coupe'){
    if (T === 'volet'){ const e = k < 1 ? inOut(k) : inOut(k - 1); c.fillStyle = C.accent; if (k < 1) c.fillRect(0, H * (1 - e), W, H * e); else c.fillRect(0, 0, W, H * (1 - e)); }
    else { c.globalAlpha = k < 1 ? k : 2 - k; c.fillStyle = T === 'flash' ? C.clair : C.sombre; c.fillRect(0, 0, W, H); }
  }
  if (P.brouillon){ c.save(); c.translate(510, 860); c.rotate(-.5); c.globalAlpha = .5; c.textAlign = 'center'; c.font = fT(230); c.fillStyle = C.alerte; c.fillText('BROUILLON', 0, 80); c.restore(); }
  c.restore(); return {i, a, u};
}
/* repères : ce que TikTok et Instagram recouvrent */
function reperes(c){
  c.save(); c.fillStyle = 'rgba(255,0,80,.22)'; c.fillRect(0, 0, W, SAFE.y); c.fillRect(0, SAFE.y + SAFE.h, W, H); c.fillRect(0, SAFE.y, SAFE.x, SAFE.h); c.fillRect(SAFE.x + SAFE.w, SAFE.y, W, SAFE.h);
  c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 6; c.font = '700 30px Archivo,Arial'; const w = (s, x, y) => { c.strokeText(s, x, y); c.fillText(s, x, y); };
  w('Onglets et recherche', 60, 120); w('Nom du compte, légende, musique', 60, 1640); c.textAlign = 'center'; [['J’aime', 900], ['Avis', 1040], ['Garder', 1180], ['Envoyer', 1320]].forEach(([s, y]) => { c.beginPath(); c.arc(1020, y, 42, 0, 7); c.stroke(); c.fill(); c.font = '700 22px Archivo,Arial'; w(s, 1020, y + 76); }); c.restore();
}

/* ---------- son ---------- */
async function mixe(P, M){
  for (const s of P.scenes){ const m = s.media && M.get(s.media); if (m?.kind === 'video' && !s.muet && !m.buf && m.sonDe){ m.buf = await m.sonDe(); m.sonDe = null; } }
  const D = duree(P), R = 48000, off = new OfflineAudioContext(2, Math.max(1, Math.ceil(D * R)), R); let n = 0;
  const pose = (buf, at, from, dur, vol, boucle, fondu, doux) => { const s = off.createBufferSource(), g = off.createGain(); s.buffer = buf; s.loop = boucle; g.gain.value = vol; if (fondu && dur > 2){ g.gain.setValueAtTime(vol, Math.max(0, at + dur - 1.2)); g.gain.linearRampToValueAtTime(0, at + dur); } else if (doux && dur > .05){ g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .012); g.gain.setValueAtTime(vol, at + dur - .012); g.gain.linearRampToValueAtTime(0, at + dur); } s.connect(g).connect(off.destination); s.start(at, from, dur); n++; };
  const mu = M.get(P.musique), vo = M.get(P.voixOff); const avec = !P.sansMus; if (avec && mu?.buf) pose(mu.buf, 0, clamp(+P.musDe || 0, 0, Math.max(0, mu.buf.duration - 1)), D, (P.volMusique ?? 18) / 100, true, !P.scenes.at(-1)?.boucle);
  const parle = !!vo?.buf || P.scenes.some(s => s.audio || (!s.muet && M.get(s.media)?.kind === 'video' && M.get(s.media).buf));
  const ch = avec && !mu?.buf && chantDe(P), chB = ch && await chantBuf(ch); if (chB) pose(chB, 0, 0, D, (P.volMusique ?? 60) / 100 * (parle ? .28 : 1), true, !P.scenes.at(-1)?.boucle);
  if (avec && !mu?.buf && BANDES[P.bande]){ const b = await bandeSon(P); pose(b, 0, 0, D, (P.volMusique ?? 60) / 100 * (parle ? .32 : 1), false, !P.scenes.at(-1)?.boucle); }
  if (vo?.buf){ const de = clamp(+P.voixDe || 0, 0, vo.buf.duration - .05); pose(vo.buf, 0, de, Math.min(D, vo.buf.duration - de), (P.volVoix ?? 100) / 100); }
  const file = [], ajoute = (buf, at, f, dur, vol) => { const l = file.at(-1); if (l && l.buf === buf && l.vol === vol && Math.abs(l.at + l.dur - at) < .005 && Math.abs(l.f + l.dur - f) < .005) l.dur += dur; else file.push({buf, at, f, dur, vol}); };
  let a = 0; for (const sc of P.scenes){ const m = sc.media && M.get(sc.media); if (m?.kind === 'video' && m.buf && !sc.muet){ const f = +sc.debut || 0; if (f < m.buf.duration) ajoute(m.buf, a, f, Math.min(+sc.dur, m.buf.duration - f), sc.vol ?? 1); }
    const au = sc.audio && M.get(sc.audio); if (au?.buf && !(m?.kind === 'video' && m === au)){ const f = +sc.da || 0; if (f < au.buf.duration) ajoute(au.buf, a, f, Math.min(+sc.dur, au.buf.duration - f), sc.vol ?? 1); } a += +sc.dur; }
  for (const x of file) pose(x.buf, x.at, x.f, x.dur, x.vol, false, false, true);
  return n ? off.startRendering() : null;
}

/* ---------- export ---------- */
function caleVideo(m, s){
  return new Promise(ok => { const v = m.el, x = clamp(s + .012, 0, Math.max(0, (v.duration || 0) - .05)); if (Math.abs(v.currentTime - x) < .004 && v.readyState >= 2) return ok(); let f = false; const z = () => { if (!f){ f = true; v.removeEventListener('seeked', z); ok(); } }; v.addEventListener('seeked', z); v.currentTime = x; setTimeout(z, 3000); });
}
/* o : {de, a} pour une partie seulement, nu pour l'image sans texte ni son */
async function exporte(P, M, prog, stop, o = {}){
  if (!window.VideoEncoder || !window.Mp4Muxer) throw new Error('nav');
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', {alpha: false}), F0 = Math.round((o.de || 0) * FPS), N = Math.round((o.a ?? duree(P)) * FPS) - F0;
  let conf = null; for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']){ const k = {codec, width: W, height: H, bitrate: 9e6, framerate: FPS}; try { if ((await VideoEncoder.isConfigSupported(k)).supported){ conf = k; break; } } catch {} }
  if (!conf) throw new Error('codec');
  const son = o.a == null ? await mixe(P, M) : null; let ac = null;
  if (son && window.AudioEncoder) for (const [codec, nom] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]){ const k = {codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000}; try { if ((await AudioEncoder.isConfigSupported(k)).supported){ ac = {k, nom}; break; } } catch {} }
  if (son && !ac) throw new Error('son');
  const cible = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({target: cible, video: {codec: 'avc', width: W, height: H, frameRate: FPS}, ...(ac ? {audio: {codec: ac.nom, numberOfChannels: 2, sampleRate: 48000}} : {}), fastStart: 'in-memory'});
  let err = null; const enc = new VideoEncoder({output: (k, m) => mux.addVideoChunk(k, m), error: e => { err = e; }}); enc.configure(conf);
  try {
    for (let f = 0; f < N; f++){
      if (err) throw err; if (stop()) throw new Error('stop');
      const t = (F0 + f) / FPS, {i, u} = ou(P, t), x = plan(styleDe(P, P.scenes[i]), P.scenes[i], u, M); if (x.m?.kind === 'video') await caleVideo(x.m, x.s);
      NU = !!o.nu; try { dessine(c, P, t, M, false); } finally { NU = false; } const vf = new VideoFrame(cv, {timestamp: Math.round(f * 1e6 / FPS), duration: Math.round(1e6 / FPS)}); enc.encode(vf, {keyFrame: f % 60 === 0}); vf.close();
      while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 4));
      if (f % 6 === 0){ prog(f / N); await new Promise(r => setTimeout(r)); }
    }
    await enc.flush();
    if (ac){
      const ae = new AudioEncoder({output: (k, m) => mux.addAudioChunk(k, m), error: e => { err = e; }}); ae.configure(ac.k); const L = son.getChannelData(0), Q = son.getChannelData(1), B = 4800;
      for (let p = 0; p < son.length; p += B){ const n = Math.min(B, son.length - p), d = new Float32Array(n * 2); d.set(L.subarray(p, p + n)); d.set(Q.subarray(p, p + n), n); const ad = new AudioData({format: 'f32-planar', sampleRate: 48000, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(p / 48000 * 1e6), data: d}); ae.encode(ad); ad.close(); }
      await ae.flush(); ae.close();
    }
    if (err) throw err;
  } finally { if (enc.state !== 'closed') enc.close(); }
  mux.finalize(); prog(1); return new Blob([cible.buffer], {type: 'video/mp4'});
}
