/* ESTHÉTIQUE : les huit styles de la nouvelle collection. Repris des affiches de NorStudio photo (sujet détouré, titre étiré sur
   toute la largeur, grain, une couleur franche) et du reel arfhem « We shall return » : plans longs, une image forte, un texte qui s'écrit.
   Une scène = une affiche qui bouge. Rien ne clignote, rien ne tremble. */
const expo = p => (p = clamp(p)) >= 1 ? 1 : 1 - Math.pow(2, -10 * p), mixC = (a, b, p) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * p)).join(',')})`; };
const CREME = '#f4efe3', NUITE = '#0d0b0a';
const FA = s => `400 ${s}px Anton,"Noto Sans Armenian",Impact,sans-serif`, FS = s => `400 ${s}px "Instrument Serif","Noto Serif Armenian",Georgia,serif`, FM = s => `800 ${s}px "Big Shoulders Display","Noto Sans Armenian","Arial Narrow",Impact,sans-serif`, FP = (s, w = 700) => `${w} ${s}px Archivo,"Noto Sans Armenian",Arial,sans-serif`;

/* ---------- sujets détourés ---------- */
const LOOKS = {nb: 'grayscale(1) contrast(1.22) brightness(1.08)', doux: 'saturate(.72) contrast(1.12) brightness(1.03)', sombre: 'brightness(.6) contrast(1.14) saturate(.9)'};
/* avant de dessiner : contours de la bibliothèque, puis découpe sur place des photos et des vidéos de l'utilisateur */
/* une police arrivée après coup change les largeurs : on recompose */
document.fonts.addEventListener('loadingdone', () => { COMPO.clear(); CACHE.clear(); });
const policesE = () => Promise.race([Promise.all([FA(40), FS(40), FM(40), FP(40, 800), FC(40), FB(40)].flatMap(f => [document.fonts.load(f, 'Aé'), document.fonts.load(f, 'Ա')])), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
/* photos de la bibliothèque qui ont un contour propre */
const AVEC = new Set('assemblee bourbon stepanakert refugiee capitole aliyev aliyev2 vardanyan char2 clocher tehlirian talaat njdeh njdeh2 njdehprison papken garo aram fondateurs serob chardos aliyevotan erdogan2 ani ani2 affiche18 volontaire sevres aharonian vratsian katchaznouni khatissian kevork antranik yeprem mikaelian louise manouchian tatev2 parisarm anjar'.split(' '));
async function prepSujets(ids, refais){
  await policesE();
  await Promise.all([chargeLot('decoupes'), prepCartes()]);
  for (const id of ids){ const m = M.get(id); if (!m?.el || m.kind === 'son' || m.sujet !== undefined) continue; m.sujet = null;
    if (id.startsWith('ph:')){ const D = m.kind === 'photo' && window.DECOUPES?.[id.slice(3)]; if (D){ const i = new Image(); i.src = D.d; try { await i.decode(); m.sujet = {mask: i, b: D.b, g: D.g}; } catch {} } }
    else if (m.kind === 'photo') makeCut(m.el, 'auto').then(r => { if (r){ m.sujet = {mask: r.mask, b: [r.box.x, r.box.y, r.box.w, r.box.h], g: r.kind}; refais?.(); } }).catch(() => {});
    else if (!m.vif) m.vif = videoVive(m).then(r => { if (r){ m.sujet = r; refais?.(); } }).catch(() => {});
  }
}
/* vidéo : y a-t-il quelqu'un, seul et bien visible, du début à la fin ? Alors son contour est calculé image par image. */
const MV = mk(256, 256);
function masqueVif(m){
  const seg = SEG.ok, el = vue(m); if (!seg || !el) return null; const t = m.el.readyState >= 2 && !m.el.seeking ? m.el.currentTime : -1; if (m.masque && (t < 0 || Math.abs(m.masque.t - t) < .004)) return m.masque;
  MV.getContext('2d').drawImage(el.el, 0, 0, 256, 256); const r = seg.segment(MV), k = r.confidenceMasks.at(-1), d = k.getAsFloat32Array(), w = k.width, h = k.height, q = m.masque || {cv: mk(w, h)}, g = q.cv.getContext('2d'), I = g.createImageData(w, h); let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < d.length; i++){ let a = clamp((d[i] - .32) / .42); a = a * a * (3 - 2 * a); I.data[i * 4 + 3] = a * 255; if (a > .6){ n++; const x = i % w, y = i / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  g.putImageData(I, 0, 0); r.close?.(); q.t = t; q.part = n / d.length; q.b = [x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h]; return m.masque = q;
}
async function videoVive(m){
  if (!SEG.ok) SEG.ok = await loadSeg(); if (!SEG.ok) return null; const D = m.el.duration, B = [1, 1, 0, 0]; let bon = 0;
  for (const p of [.12, .4, .65, .88]){ await caleVideo(m, D * p); const q = masqueVif(m); if (q && q.part > .08 && q.part < .8){ bon++; B[0] = Math.min(B[0], q.b[0]); B[1] = Math.min(B[1], q.b[1]); B[2] = Math.max(B[2], q.b[0] + q.b[2]); B[3] = Math.max(B[3], q.b[1] + q.b[3]); } }
  m.el.currentTime = 0; return bon >= 3 ? {vif: true, g: 'perso', b: [B[0], B[1], B[2] - B[0], B[3] - B[1]]} : null;
}
/* le sujet seul, dans un canvas : {cv, b} */
function sujetE(m, look){
  const s = m.sujet; if (!s) return null;
  if (s.vif){ const v = vue(m), k = masqueVif(m); if (!v || !k) return null; const q = Math.min(1, 1280 / Math.max(v.w, v.h)), cv = m.svif ??= mk(v.w * q, v.h * q), g = cv.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height); g.filter = LOOKS[look]; g.drawImage(v.el, 0, 0, cv.width, cv.height); g.globalCompositeOperation = 'destination-in'; g.filter = `blur(${Math.round(cv.width / 260)}px)`; g.imageSmoothingQuality = 'high'; g.drawImage(k.cv, 0, 0, cv.width, cv.height); g.filter = 'none'; return {cv, b: s.b, vif: true}; }
  const c = s.pret ??= {}; if (c[look]) return c[look]; const q = Math.min(1, 1700 / Math.max(m.w, m.h)), cv = mk(m.w * q, m.h * q), g = cv.getContext('2d'); g.filter = LOOKS[look]; g.drawImage(m.el, 0, 0, cv.width, cv.height); g.filter = 'none'; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'destination-in'; g.drawImage(s.mask, 0, 0, cv.width, cv.height);
  /* épaules coupées par le bord de la photo : elles s'estompent */
  g.globalCompositeOperation = 'destination-out'; const w = cv.width, h = cv.height, f = (a, b2, x, y) => { const G = g.createLinearGradient(a, b2, x, y); G.addColorStop(0, '#000'); G.addColorStop(.4, 'rgba(0,0,0,.6)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, w, h); }; if (s.g === 'perso'){ if (s.b[0] < .02) f(0, 0, w * .1, 0); if (s.b[0] + s.b[2] > .98) f(w, 0, w * .9, 0); }
  return c[look] = {cv, b: s.b};
}
/* place du sujet, debout au bas de la boîte */
function placeE(S, [x, y, w, h], ov = 1, al = .5){
  const iw = S.cv.width, ih = S.cv.height, bw = S.b[2] * iw, bh = S.b[3] * ih, wk = w * (S.b[1] + S.b[3] > .97 || ov === 1 ? ov : 1) / bw, large = S.b[0] < .03 && S.b[0] + S.b[2] > .97; let k = Math.min(wk, h / bh); if (large && bh * wk < h * 1.25) k = wk; if (large && bw * k < w) k = Math.min(wk, k * 1.35);
  const X = x + (w - bw * k) * al, Y = Math.max(y, y + h - bh * k); return {x: X - S.b[0] * iw * k, y: Y - S.b[1] * ih * k, w: iw * k, h: ih * k, haut: Y, g: X, bw: bw * k, bh: bh * k};
}
const TEINTS = new Map(); function teint(cv, coul, vif){ const cle = coul + (cv._n ??= 'c' + ++teint.n); let r = TEINTS.get(cle); if (!r || vif){ r ??= mk(cv.width / 2, cv.height / 2); const g = r.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, r.width, r.height); g.drawImage(cv, 0, 0, r.width, r.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = coul; g.fillRect(0, 0, r.width, r.height); if (TEINTS.size > 60) TEINTS.clear(); TEINTS.set(cle, r); } return r; } teint.n = 0;

/* ---------- images ---------- */
/* image entière dans une boîte, avec un lent mouvement d'appareil */
function imgE(c, x, [bx, by, bw, bh], o = {}){
  const m = o.m || x.m; if (!m?.el) return false; let s; const look = LOOKS[o.look] || o.look || 'none';
  if (m.kind === 'video'){ s = vue(m); if (!s) return true; } else { const f = m.fx ??= {}; if (!f[look]){ const q = Math.min(1, 2100 / Math.max(m.w, m.h)), cv = mk(m.w * q, m.h * q), g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.filter = look; g.drawImage(m.el, 0, 0, cv.width, cv.height); f[look] = cv; const K = Object.keys(f); if (K.length > 4) delete f[K[0]]; } s = {el: f[look], w: f[look].width, h: f[look].height}; }
  const p = x.t / x.d, sens = x.i % 2 ? 1 - p : p, z = (o.z || 1) * (1.03 + .09 * sens) * (m.kind === 'video' ? x.sc.zoom || 1 : 1), k = Math.max(bw / s.w, bh / s.h) * z, fx = clamp((x.sc.cx ?? 50) / 100 + (p - .5) * (x.i % 2 ? -.1 : .1)), fy = clamp((x.sc.cy ?? o.cy ?? 38) / 100);
  c.save(); c.beginPath(); c.rect(bx, by, bw, bh); c.clip(); if (m.kind === 'video' && look !== 'none') c.filter = look; c.drawImage(s.el, bx + (bw - s.w * k) * fx, by + (bh - s.h * k) * fy, s.w * k, s.h * k); c.restore(); return true;
}
/* deux tons : les blancs prennent une couleur, les noirs une autre */
function deuxTons(c, clair, sombre, [x, y, w, h] = [0, 0, W, H]){ c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = clair; c.fillRect(x, y, w, h); c.globalCompositeOperation = 'lighten'; c.fillStyle = sombre; c.fillRect(x, y, w, h); c.restore(); }
function fonduE(c, y0, y1, coul, a = 1, a0 = 0){ const r = [1, 3, 5].map(i => parseInt(coul.slice(i, i + 2), 16)).join(','), g = c.createLinearGradient(0, y0, 0, y1); for (let k = 0; k <= 6; k++){ const p = k / 6; g.addColorStop(p, `rgba(${r},${a0 + (a - a0) * p * p * (3 - 2 * p)})`); } c.fillStyle = g; y1 > y0 ? c.fillRect(0, y0, W, H) : c.fillRect(0, 0, W, y0); }
let GR = null; function grainE(c, t, a = .3, b){
  if (!GR){ GR = mk(400, 400); const g = GR.getContext('2d'), d = g.createImageData(400, 400); let z = 99; for (let i = 0; i < d.data.length; i += 4){ z = z * 16807 % 2147483647; const v = 128 + ((z / 2147483647) + ((z * 48271 % 2147483647) / 2147483647) - 1) * 175; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }
  const f = Math.floor(t * 10); c.save(); if (b){ c.beginPath(); c.rect(...b); c.clip(); } c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.translate(-(f * 137 % 400), -(f * 89 % 400)); c.scale(1.5, 1.5); c.fillStyle = c.createPattern(GR, 'repeat'); c.fillRect(0, 0, W, H / 1.5 + 400); c.restore();
}

/* ---------- titres d'affiche : chaque ligne remplit la largeur, la hauteur suit ---------- */
const COMPO = new Map();
function lignesE(w, n, larg){ if (n >= w.length) return w.map(x => [x]); let a = 0, b = larg(w); const f = m => { const L = [[]]; for (const x of w){ const l = L.at(-1); if (l.length && larg([...l, x]) > m) L.push([x]); else l.push(x); } return L; }; for (let i = 0; i < 16; i++){ const m = (a + b) / 2; f(m).length > n ? a = m : b = m; } return f(b); }
function compoE(c, txt, F, o){
  const cle = [txt, F(9), o.w, o.h, o.k, o.kMax, o.max, o.caps].join('¦'); if (COMPO.has(cle)) return COMPO.get(cle);
  const tk = mots(o.caps === false ? txt : String(txt).toLocaleUpperCase('fr')), P = [[]]; for (const m of tk) m.br ? P.push([]) : P.at(-1).push(m); const Q = P.filter(p => p.length); if (!Q.length) return null;
  const T = Q.flat(); T.forEach((m, i) => m.i = i); c.save(); c.textAlign = 'left'; c.letterSpacing = '0px'; c.font = F(200); const cap0 = c.measureText('H').actualBoundingBoxAscent || 146, lg = a => c.measureText(a.map(m => m.t).join(' ')).width, gap = (o.gap ?? .03) * o.w, kId = o.k ?? 1.3, kMin = .8, kMax = o.kMax ?? 1.95; let best = null;
  const C = Q.length > 1 ? [Q] : Array.from({length: Math.min(o.max || 5, T.length)}, (_, n) => lignesE(T, n + 1, lg));
  for (const L of C){
    const R = L.map(a => { const t = a.map(m => m.t).join(' '), m = c.measureText(t), cap = /[Ա-֏]/.test(t) ? c.measureText('Ա').actualBoundingBoxAscent || cap0 : cap0; return {a, t, w0: m.width, cap, sx: Math.min(o.w / m.width, o.h * .62 / cap / kMin), up: Math.max(0, m.actualBoundingBoxAscent - cap), dn: Math.max(0, m.actualBoundingBoxDescent)}; });
    const H0 = k => R.reduce((s, r, i) => s + r.cap * r.sx * k + (i ? gap + r.sx * k * (r.up + R[i - 1].dn) * .85 : r.up * r.sx * k), 0) + R.at(-1).dn * R.at(-1).sx * k * .8;
    let a = .15, b = 8; for (let i = 0; i < 22; i++){ const m = (a + b) / 2; H0(m) > o.h ? b = m : a = m; } const ws = R.map(r => r.sx), sc = Math.abs(Math.log(a / kId)) + (a < kMin ? 3 : 0) + .35 * Math.log(Math.max(...ws) / Math.min(...ws)); if (!best || sc < best.sc) best = {R, k: clamp(a, .15, kMax), sc, H0};
  }
  let y = 0; best.R.forEach((r, i) => { const s = r.sx * best.k; y += i ? gap + s * r.up * .85 + best.R[i - 1].dn * best.R[i - 1].sx * best.k * .85 : s * r.up; y += r.cap * s; r.y = y; let x = 0; r.m = r.a.map((m, j) => { const w = c.measureText(m.t).width, z = {...m, x: c.measureText(r.a.slice(0, j).map(q => q.t).join(' ') + (j ? ' ' : '')).width, w}; return z; }); });
  best.h = best.H0(best.k); c.restore(); if (COMPO.size > 300) COMPO.clear(); COMPO.set(cle, best); return best;
}
/* o : {x, y, w, h, al, va, coul, hl, t, tm (instant de chaque mot), k, kMax, max, caps, contour} → {y, b, h} */
function titreE(c, txt, F, o){
  if (!String(txt || '').replace(/[*\s]/g, '')) return {y: o.va ? o.y + o.h : o.y, b: o.va ? o.y + o.h : o.y, h: 0}; const Z = compoE(c, txt, F, o), Y = o.y + (o.h - Z.h) * (o.va ?? 0); c.save(); c.font = F(200); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  Z.R.forEach((r, j) => {
    const s = r.sx, v = s * Z.k, lw = r.w0 * s, x0 = o.x + (o.w - lw) * (o.al ?? 0), y = Y + r.y, ch = r.cap * v, p = o.tm || o.t == null ? 1 : expo((o.t - j * .09) / .62); if (p <= 0) return;
    c.save(); c.beginPath(); c.rect(x0 - 30, y - ch - r.up * v - 12, lw + 60, ch + r.up * v + r.dn * v + 24); if (!o.contour) c.clip(); c.translate(x0, y + (1 - p) * ch * 1.15); c.scale(s, v);
    for (const m of r.m){ let q = 1; if (o.tm){ const u = (o.t - (o.tm[m.i] ?? 0) + .06) / .22; if (u <= 0) continue; q = expo(u); } c.globalAlpha = (o.alpha ?? 1) * clamp(q * 1.6); const dy = (1 - q) * r.cap * .35; if (o.contour){ c.lineWidth = 5 / Math.min(s, v); c.strokeStyle = o.coul; c.strokeText(m.t, m.x, dy); } else { c.fillStyle = m.hl && o.hl ? o.hl : o.coul; c.fillText(m.t, m.x, dy); } }
    c.restore();
  }); c.restore(); return {y: Y, b: Y + Z.h, h: Z.h};
}
/* petit texte : renvoie sa hauteur ; sans t, ne dessine pas */
function petitE(c, txt, x, y, w, o = {}){
  const tx = typo(String(txt || '').replace(/\*/g, '')).trim(); if (!tx) return 0; c.save(); let s = o.s || 44, L; const F = o.F || FP; for (;; s -= 2){ c.font = F(s, o.g); L = [[]]; for (const q of tx.split(/[ \n]+/)){ if (L.at(-1).length && c.measureText([...L.at(-1), q].join(' ')).width > w) L.push([q]); else L.at(-1).push(q); } if (L.length <= (o.max || 3) && L.every(l => c.measureText(l.join(' ')).width <= w) || s <= 26) break; }
  const lh = s * 1.24; if (o.t != null){ c.fillStyle = o.coul || '#fff'; c.textAlign = o.al === .5 ? 'center' : o.al === 1 ? 'right' : 'left'; if (o.ombre){ c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; } L.forEach((l, i) => { const p = expo((o.t - i * .07) / .5); c.globalAlpha = p; c.fillText(l.join(' '), x + w * (o.al || 0), y + s * .82 + i * lh + (1 - p) * 26); }); } c.restore(); return L.length * lh;
}
const logoE = (c, noir, y = 232) => { const im = LOGO[noir ? 'noir' : 'blanc']; if (im && CH.logo){ c.save(); c.globalAlpha = .9; c.drawImage(im, 862, y, 98, 98 * im.height / im.width); c.restore(); } };

/* ---------- ce que dit la scène à l'instant t ---------- */
function motsParlés(sc, t){
  const G = []; for (const m of motsDe(sc)){ const g = G.at(-1), s = g?.map(x => x[2]).join(' ') || ''; if (!g || g.length >= 6 || (s + ' ' + m[2]).length > 30 || /[.!?…]$/.test(s) || (/[,;:]$/.test(s) && g.length > 2) || m[0] - g.at(-1)[1] > .7) G.push([m]); else g.push(m); }
  if (G.length > 1 && G.at(-1).length === 1 && G.at(-1)[0][2].length < 7) G.at(-2).push(...G.pop()); let k = G.findIndex((g, j) => t < (G[j + 1]?.[0][0] ?? 1e9) - .06); const g = G[k]; if (!g || t < g[0][0] - .1 || t > g.at(-1)[1] + 1.1) return null;
  /* le mot le plus long, s'il porte du sens, prend la couleur */
  const lourd = g.reduce((a, m) => m[2].replace(/[^\p{L}\d]/gu, '').length > a[2].replace(/[^\p{L}\d]/gu, '').length ? m : a, g[0]), T = g.map(m => typo(m[2]).replace(/\*/g, '')); return {titre: T.map((x, i) => g[i] === lourd && g.length > 1 && x.length > 4 ? `*${x}*` : x).join(' '), tm: g.map(m => Math.max(0, m[0] - g[0][0])), u: t - g[0][0] + .06, cap: true, n: k};
}
function texteE(sc, t, P){
  const L = lignes(sc.items), d = +sc.dur, tour = (n, f) => { const e = d / Math.max(1, n), k = Math.min(n - 1, Math.floor(t / e)); return {...f(k), u: t - k * e, n: k}; };
  switch (sc.type){
    case 'carte': return {sur: sc.date, titre: sc.titre, sous: sc.texte};
    case 'fait': return {sur: sc.tag, titre: sc.titre, sous: sc.texte};
    case 'chiffre': { if (!String(sc.valeur || '').trim()) return {sur: sc.tag, titre: sc.texte}; const f = typo(sc.valeur), m = f.match(/\d[\d\u00a0]*/); let v = f; if (m && +m[0].replace(/\D/g, '') > 9){ const e = m[0].trim().includes('\u00a0'), n = Math.round(+m[0].replace(/\D/g, '') * expo(t / .9)); v = f.replace(m[0].trimEnd(), e ? n.toLocaleString('fr').replace(/\s/g, '\u00a0') : String(n)); } return {sur: sc.tag, titre: `*${v}*`, fixe: `*${f}*`, sous: sc.texte, chiffre: 1}; }
    case 'date': return {sur: sc.date, titre: `*${sc.annees} ans*`, sous: sc.texte, chiffre: 1};
    case 'citation': return {titre: `«\u00a0${String(sc.texte || '').trim()}\u00a0»`, sous: sc.auteur, cit: 1};
    case 'lieu': return {sur: sc.date, titre: sc.titre, lieu: 1};
    case 'rdv': return {sur: sc.date, titre: sc.titre, sous: sc.lieu};
    case 'appel': return {titre: sc.titre, sous: sc.texte};
    case 'liste': return L.length ? tour(L.length, k => ({sur: sc.titre, titre: L[k]})) : {titre: sc.titre};
    case 'frise': return L.length ? tour(L.length, k => { const [a, ...b] = L[k].split('|'); return {sur: sc.titre, titre: `*${a.trim()}*`, sous: b.join('|').trim(), chiffre: 1}; }) : {titre: sc.titre};
    case 'versus': return tour(2, k => k ? {sur: 'La réalité', titre: sc.vrai} : {sur: 'Ce qu’on entend', titre: `«\u00a0${sc.faux}\u00a0»`});
    case 'quiz': { const b = lib(L.find(x => x[0] === '*') || L[0]); return t < d * .55 ? {sur: 'À toi de répondre', titre: sc.question, sous: L.map(lib).join('  ·  ')} : {sur: 'Réponse', titre: `*${b}*`, sous: sc.reponse, u: t - d * .55, n: 1}; }
    case 'diapo': return tour(Math.max(1, (sc.medias || []).length), k => ({sur: sc.titre, titre: L[k]}));
    case 'mur': case 'rafale': return {titre: sc.titre};
    case 'avantapres': return tour(2, k => ({sur: k ? sc.apres : sc.avant, titre: sc.titre}));
    case 'clip': case 'voix': if (sc.titre && !(sc.mots?.length && t > 2.2)) return {sur: sc.tag, titre: sc.titre, sous: sc.nom ? sc.nom + (sc.role ? ', ' + sc.role : '') : ''}; return {...(P.sous && sc.voix ? motsParlés(sc, t) : null), qui: sc.nom ? [sc.nom, sc.role] : null};
    case 'fin': return {titre: '', sous: sc.texte};
    default: if (!sc.texte && sc.voix && P.sous) return {...motsParlés(sc, t)}; return {sur: sc.tag, titre: sc.texte};
  }
}

/* ---------- les styles ---------- */
const arche = (c, cx, base, w, h) => { const e = base - h + w * .56; c.beginPath(); c.moveTo(cx - w / 2, base); c.lineTo(cx - w / 2, e); c.bezierCurveTo(cx - w / 2, e - w * .33, cx - w * .2, base - h + w * .07, cx, base - h); c.bezierCurveTo(cx + w * .2, base - h + w * .07, cx + w / 2, e - w * .33, cx + w / 2, e); c.lineTo(cx + w / 2, base); c.closePath(); };
function rubanE(c, y, r, h, txt, fond, encre, g, v){ c.save(); c.translate(540, y); c.rotate(r); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 10; c.fillStyle = fond; c.fillRect(-720, -h / 2, 1440, h); c.shadowColor = 'transparent'; c.font = FA(h * .66); c.fillStyle = encre; c.textBaseline = 'alphabetic'; const s = txt + '   ✹   ', l = c.measureText(s).width, d = ((g * v) % l + l) % l; for (let x = -720 - d; x < 720; x += l) c.fillText(s, x, h * .27); c.restore(); }
let ETOFFE = {}; function etoffe(coul){ if (ETOFFE[coul]) return ETOFFE[coul]; const cv = mk(12, 12), g = cv.getContext('2d'); g.fillStyle = coul; g.fillRect(0, 0, 12, 12); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 0, 12, 3); g.fillRect(6, 6, 6, 3); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 3, 12, 2); g.fillRect(0, 9, 12, 2); return ETOFFE[coul] = cv; }
let TAPIS = {}; function bordure(T){ /* étoiles à huit branches, point par point */
  const k = T[0]; if (TAPIS[k]) return TAPIS[k]; const q = 6, n = 20, e = n * q, cv = mk(W, H), g = cv.getContext('2d'), [r, , f] = T, or = '#dfa347', cr = '#efe4cc', st = mk(e, e), s = st.getContext('2d');
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const a = Math.abs(x - 9.5), b = Math.abs(y - 9.5), d1 = Math.max(a, b), d2 = a + b; let v = r; if (d1 <= 5.5 || d2 <= 8) v = cr; if (d1 <= 4.5 || d2 <= 6.8) v = f; if (d2 <= 5) v = or; if (d2 <= 3) v = r; if (d2 <= 1) v = cr; if (d2 >= 17) v = or; if (d2 >= 18) v = f; s.fillStyle = v; s.fillRect(x * q, y * q, q, q); s.fillStyle = 'rgba(0,0,0,.13)'; s.fillRect(x * q, y * q + q - 2, q, 2); }
  g.fillStyle = f; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += e) for (const x of [0, W - e]) g.drawImage(st, x, y); for (let x = 0; x < W; x += e) for (const y of [0, H - e]) g.drawImage(st, x, y); const dent = (x, y, c1) => { g.fillStyle = c1; g.fillRect(x, y, q, q); };
  for (let z = 0; z < H / q; z++) for (const [x, m] of [[e, 1], [W - e - q, -1]]){ dent(x, z * q, cr); dent(x + m * q, z * q, z % 4 < 2 ? r : cr); dent(x + m * 2 * q, z * q, z % 4 < 2 ? r : or); } for (let z = 20; z < W / q - 20; z++) for (const [y, m] of [[e, 1], [H - e - q, -1]]){ dent(z * q, y, cr); dent(z * q, y + m * q, z % 4 < 2 ? r : cr); dent(z * q, y + m * 2 * q, z % 4 < 2 ? r : or); }
  g.clearRect(e + 3 * q, e + 3 * q, W - 2 * e - 6 * q, H - 2 * e - 6 * q); return TAPIS[k] = cv;
}
/* trame d'imprimeur : l'image en points d'encre */
const RT = {}; function trame(c, x, box, encre, pas, dx, dy, lum){
  const [bx, by, bw, bh] = box, q = .5, A = RT[encre + 'a'] ??= mk(540, 960), B = RT[encre + 'b'] ??= mk(540, 960), w = Math.round(bw * q), h = Math.round(bh * q), a = A.getContext('2d'), b = B.getContext('2d'); a.save(); a.setTransform(q, 0, 0, q, -bx * q, -by * q); imgE(a, x, box, {look: `grayscale(1) contrast(1.15) brightness(${lum})`}); a.restore();
  const P = RT['p' + pas] ??= (() => { const p = mk(pas, pas), g = p.getContext('2d'), G = g.createRadialGradient(pas / 2, pas / 2, 0, pas / 2, pas / 2, pas * .72); G.addColorStop(0, '#000'); G.addColorStop(1, '#fff'); g.fillStyle = G; g.fillRect(0, 0, pas, pas); return p; })();
  a.save(); a.globalCompositeOperation = 'source-over'; a.globalAlpha = .5; a.beginPath(); a.rect(0, 0, w, h); a.clip(); a.rotate(.4); a.fillStyle = a.createPattern(P, 'repeat'); a.fillRect(-600, -600, 2400, 2400); a.restore();
  b.save(); b.globalCompositeOperation = 'source-over'; b.filter = 'contrast(11)'; b.drawImage(A, 0, 0); b.filter = 'none'; b.globalCompositeOperation = 'lighten'; b.fillStyle = encre; b.fillRect(0, 0, 540, 960); b.restore(); c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(B, 0, 0, w, h, bx + dx, by + dy, bw, bh); c.restore();
}
/* sur-titre en haut à gauche, comme sur les affiches */
const surE = (c, x, coul, y = 262) => { if (x.sur) petitE(c, x.sur, 60, y, 760, {s: 42, g: 800, max: 2, coul, t: x.u}); };
/* bas d'affiche : titre puis petit texte, calés sur le bas. Renvoie le haut du titre */
function basE(c, x, F, o){
  const hs = petitE(c, x.sous, 60, 0, 900, {s: o.ss || 46, max: 3, g: 600}), b = x.bas - (hs ? hs + 26 : 0), r = titreE(c, x.titre, F, {x: 60, w: 900, y: b - o.h, h: o.h, va: 1, k: 1.35, kMax: 1.9, t: x.u, tm: x.tm, caps: x.cit ? false : undefined, ...o}); if (hs) petitE(c, x.sous, 60, b + 26, 900, {s: o.ss || 46, max: 3, g: 600, al: o.al, coul: o.cs || CREME, t: x.u - .22}); return r;
}
const hautTitre = x => { const n = String(x.fixe || x.titre || '').replace(/\*/g, '').length; return n < 14 ? 330 : n < 30 ? 370 : n < 60 ? 470 : 590; };
function finE(c, x, noir, hl){ const im = LOGO[noir ? 'noir' : 'blanc'], p = expo(x.u / .7), coul = noir ? '#141210' : CREME; if (im && CH.logo){ c.save(); c.globalAlpha = p; c.translate(540, 700); const s = .92 + .08 * p + .02 * x.t / x.d; c.scale(s, s); c.drawImage(im, -210, -210, 420, 420 * im.height / im.width); c.restore(); }
  const r = titreE(c, x.sig || 'NOR SEROUND', x.F || FA, {x: 110, y: 985, w: 800, h: 210, k: 1.3, coul, t: x.u - .12}); let y = r.b + 34; if (x.sous) y += petitE(c, x.sous, 110, y, 800, {s: 44, al: .5, coul, t: x.u - .3}) + 14; petitE(c, CH.compteInsta, 110, y, 800, {s: 42, g: 800, al: .5, coul: hl, t: x.u - .4}); }

const ESTH = {
  /* le fond noir où le nom arménien défile */
  defile(c, x){
    const A = x.T[0], v = 70; c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (x.fin){ defile(c, FA(430), x.g, 0, '#fff', .34, v); return finE(c, {...x, sig: CH.signature}, false, A); }
    const e = expo((x.t + (x.i ? 0 : .5)) / .7);
    if (x.m && !x.S){ imgE(c, x, [0, 300, W, 900], {look: 'nb'}); fonduE(c, 560, 300, '#000000', 1); fonduE(c, 760, 1200, '#000000', 1); }
    defile(c, FA(430), x.g, 0, '#fff', x.m && !x.S ? .38 : .34, v);
    if (x.S){ const o = placeE(x.S, [-10, 330, W + 20, 1180], 1.12), z = 1 + .035 * x.t / x.d; c.save(); c.translate(540, 1510 + (1 - e) * 110); c.scale(z, z); c.translate(-540, -1510); c.shadowColor = '#000'; c.shadowBlur = 60; c.drawImage(x.S.cv, o.x, o.y, o.w, o.h); c.restore(); fonduE(c, x.bas - hautTitre(x) - 300, x.bas - 60, '#000000', 1); c.save(); c.beginPath(); c.rect(0, x.bas - 60, W, H); c.clip(); defile(c, FA(430), x.g, 0, '#fff', .34, v); c.restore(); }
    basE(c, x.m ? x : {...x, bas: x.st && !x.tm ? 1230 : 1290}, FA, {h: x.m ? hautTitre(x) : Math.min(760, hautTitre(x) * 1.6), coul: '#fff', hl: A, k: 1.4, kMax: 2}); surE(c, x, '#fff');
  },
  /* reel « We shall return » : une image sombre, longue, et les mots qui s'écrivent */
  manifeste(c, x){
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); if (x.m && !x.fin){ imgE(c, x, [0, 0, W, H], {look: 'sombre', cy: 45}); if (!x.face) fonduE(c, 1150, 150, '#000000', .86); fonduE(c, x.face ? 700 : 1250, x.face ? 1300 : H, '#000000', x.face ? .82 : .6); }
    else { const g = c.createRadialGradient(540 + 160 * Math.sin(x.g * .4), 1250, 40, 540, 1150, 1100); g.addColorStop(0, x.T[1]); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (x.fin) return finE(c, {...x, F: FM}, false, x.T[0]);
    const T = mots(String(x.titre || '').toLocaleUpperCase('fr')); if (T.length){ const w = 880, hM = x.face ? 400 : 640; let s = x.chiffre ? 380 : 212, L; c.save(); c.textAlign = 'left'; for (;; s -= 4){ c.font = FM(s); L = [[]]; for (const m of T){ if (m.br){ L.push([]); continue; } if (L.at(-1).length && c.measureText([...L.at(-1), m].map(q => q.t).join(' ')).width > w) L.push([m]); else L.at(-1).push(m); } if ((L.length * s * 1.02 <= hM && L.every(l => c.measureText(l.map(q => q.t).join(' ')).width <= w)) || s <= 64) break; }
      const tot = T.reduce((n, m) => n + (m.t?.length || 0) + 1, 0), cps = Math.max(19, tot / Math.max(.6, x.d * .5)); let n = 0, j = 0, cur = null; const y0 = x.face ? x.bas - L.length * s * 1.02 : 350, u = x.u + (x.i === 0 && !x.tm ? .16 : 0);
      const vus = m => { const k = j++, n0 = n; n += m.t.length + 1; return x.tm ? clamp((u - (x.tm[k] ?? 0)) * 24, 0, m.t.length) : clamp(u * cps - n0, 0, m.t.length); };
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 20; L.forEach((l, q) => { const V = l.map(m => ({...m, v: Math.floor(vus(m))})).filter(m => m.v > 0); if (!V.length) return; const D = V.map(m => m.t.slice(0, m.v)), lw = c.measureText(D.join(' ')).width; let X = 510 - lw / 2; const Y = y0 + s * .86 + q * s * 1.02; V.forEach((m, z) => { c.fillStyle = m.hl ? x.T[0] : '#fff'; c.fillText(D[z], X, Y); X += c.measureText(D[z] + ' ').width; }); cur = [510 + lw / 2 + s * .07, Y]; });
      const fini = x.tm ? u > x.tm.at(-1) + .5 : u * cps > tot; if (cur && (!fini || x.u * 1.8 % 1 < .55)){ c.shadowBlur = 0; c.fillStyle = '#fff'; c.fillRect(cur[0], cur[1] - s * .86, Math.max(6, s * .045), s * .98); } c.restore();
      const yb = y0 + L.length * s * 1.02 + 30, tf = x.tm ? 0 : tot / cps, q = [x.sur, x.sous].filter(Boolean).join(x.sous && x.sur ? '\u00a0: ' : ''); if (q && !x.face) petitE(c, q, 90, yb, 840, {s: 46, al: .5, g: 600, coul: 'rgba(255,255,255,.88)', ombre: 1, t: x.u - Math.min(tf, x.d * .5)}); }
    grainE(c, x.g, .2);
  },
  /* fond flou, bloc de couleur, la personne devant, le titre sur la poitrine */
  heros(c, x){
    const A = x.T[0]; c.fillStyle = '#171412'; c.fillRect(0, 0, W, H); if (x.m && !x.fin) imgE(c, x, [0, 0, W, H], {look: 'saturate(.4) brightness(.62) blur(22px)', z: 1.1}); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .7; c.fillStyle = x.T[1]; c.fillRect(0, 0, W, H); c.restore();
    if (x.fin){ c.fillStyle = A; c.fillRect(0, 0, W, H); grainE(c, x.g, .4); return finE(c, x, false, CREME); }
    const th = hautTitre(x), e = expo((x.t + (x.i ? 0 : .5)) / .7), S = x.S, by = S ? 420 : 330, bh = 980; c.fillStyle = A; if (S) c.fillRect(140, by + bh * (1 - e), 800, bh * e + 200); else c.fillRect(100, by, 880 * e, bh); grainE(c, x.g, .34, [100, by, 880, bh + 220]);
    if (S){ const o = placeE(S, [-10, 330, W + 20, 1180], 1.12), p = (1 - e) * 130 - 26 * x.t / x.d, z = 1 + .035 * x.t / x.d; c.save(); c.translate(540, 1500 + p); c.scale(z, z); c.translate(-540, -1500); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 40; c.shadowOffsetX = 14; c.drawImage(S.cv, o.x, o.y, o.w, o.h); c.restore(); }
    else if (x.m) imgE(c, x, [140, 400, 800, 1000], {look: 'doux'}); else { c.save(); c.globalAlpha = .5; eternite(c, 540, 800, 420, x.g * .3, x.T[1]); c.restore(); } fonduE(c, x.bas - th - 330, x.bas - 40, NUITE, .97); surE(c, x, CREME); logoE(c, false);
    basE(c, x, FA, {h: th, al: .5, coul: CREME, hl: x.T[2]});
  },
  /* dégradé granuleux, titre géant derrière la tête, échos de couleur */
  degrade(c, x){
    const [a, b, d, , e0] = x.T; c.fillStyle = b; c.fillRect(0, 0, W, H); [[a, 220 + 260 * Math.sin(x.g * .5), 420 + 200 * Math.cos(x.g * .38), 900], [d, 900 + 200 * Math.cos(x.g * .42), 1500 + 180 * Math.sin(x.g * .5), 1050], [e0, 160 + 200 * Math.sin(x.g * .33 + 2), 1700, 720]].forEach(([q, X, Y, r]) => { const g = c.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, q); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.globalAlpha = .92; c.fillRect(0, 0, W, H); }); c.globalAlpha = 1; grainE(c, x.g, .42);
    if (x.fin) return finE(c, x, false, CREME); const e = expo((x.t + (x.i ? 0 : .5)) / .8), S = x.S, n = String(x.titre || '').length, lire = x.cap;
    const tH = S ? (n < 14 ? 420 : n < 34 ? 500 : 560) : x.m ? 440 : 820, ti = q => titreE(c, x.titre, FA, {x: 44, y: 345, w: 936, h: tH * q, coul: CREME, hl: x.T[5], t: x.u + (x.i ? 0 : .3), tm: x.tm, k: 1.6, kMax: 2.5, max: x.m ? 4 : 5, caps: x.cit ? false : undefined});
    if (S){ const r = lire ? {b: 700} : ti(1), couvre = r.b - 345, o = placeE(S, [-10, Math.max(lire ? 400 : 560, r.b - Math.min(150, couvre * .28)), W + 20, H - Math.max(lire ? 400 : 560, r.b - Math.min(150, couvre * .28))]), z = 1 + .04 * x.t / x.d; c.save(); c.translate(540, H + (1 - e) * 200); c.scale(z, z); c.translate(-540, -H); [[3, x.T[5], .5], [2, d, .75], [1, a, .85]].forEach(([k, q, al]) => { c.globalAlpha = al; c.drawImage(teint(S.cv, q, S.vif), o.x + k * 52 * e, o.y + k * 10, o.w, o.h); }); c.globalAlpha = 1; c.drawImage(S.cv, o.x, o.y, o.w, o.h); c.restore(); fonduE(c, 1120, 1560, NUITE, .82); if (lire) titreE(c, x.titre, FA, {x: 60, y: x.bas - 330, w: 900, h: 330, va: 1, al: .5, coul: CREME, hl: x.T[5], t: x.u, tm: x.tm, max: 3}); }
    else if (x.m){ const y = 850, h = 560, q = 1 - e; [[2, x.T[5], .6], [1, d, .9]].forEach(([k, col, al]) => { c.globalAlpha = al; c.fillStyle = col; c.fillRect(70 + k * 30 * e, y + q * 160 + k * 30 * e, 850, h); }); c.globalAlpha = 1; c.save(); c.translate(0, q * 160); imgE(c, x, [70, y, 850, h], {look: 'nb'}); c.restore(); ti(1); } else ti(1);
    surE(c, x, CREME); logoE(c, false); if (x.sous){ const hs = petitE(c, x.sous, 60, 0, 840, {s: 46, g: 800}), p = expo((x.u - .2) / .5), y = x.bas - hs - 20; c.save(); c.beginPath(); c.rect(0, 0, 60 + 900 * p, H); c.clip(); c.fillStyle = d; c.fillRect(60, y, 900, hs + 44); petitE(c, x.sous, 84, y + 22, 840, {s: 46, g: 800, coul: CREME, t: 9}); c.restore(); }
  },
  /* portes emboîtées : on avance vers la lumière */
  portail(c, x){
    const [a, cl, so] = x.T, base = x.fin ? 1500 : x.st ? 1010 : 1090, N = 7, f = x.g * .22 % 1; c.fillStyle = so; c.fillRect(0, 0, W, H); for (let k = N; k >= 0; k--){ const q = clamp((k + f) / N), w = 470 + q * q * 1150 + q * 160, h = 640 + q * 620 + q * q * 700; c.save(); arche(c, 540, base, w, h); c.fillStyle = q < .5 ? mixC(cl, a, q * 2) : mixC(a, so, q * 2 - 1); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke(); c.restore(); }
    if (x.fin){ c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(0, 0, W, H); grainE(c, x.g, .36); return finE(c, x, false, cl); } const e = expo((x.t + (x.i ? 0 : .5)) / .8);
    if (x.S){ grainE(c, x.g, .36); const o = placeE(x.S, [90, 300, 900, base - 300]), z = .96 + .04 * e + .04 * x.t / x.d; c.save(); c.beginPath(); c.rect(0, 0, W, base); c.clip(); c.translate(540, base + (1 - e) * 150); c.scale(z, z); c.translate(-540, -base); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 46; c.drawImage(x.S.cv, o.x, o.y, o.w, o.h); c.restore(); }
    else if (x.m){ c.save(); arche(c, 540, base, 650 + 40 * e, 800 + 40 * e); c.clip(); imgE(c, x, [180, base - 850, 720, 850], {look: 'doux'}); c.restore(); c.save(); arche(c, 540, base, 650 + 40 * e, 800 + 40 * e); c.lineWidth = 7; c.strokeStyle = cl; c.stroke(); c.restore(); grainE(c, x.g, .34); } else { const L = c.createRadialGradient(540, base - 300, 20, 540, base - 300, 520); L.addColorStop(0, 'rgba(255,250,235,.95)'); L.addColorStop(1, 'rgba(255,250,235,0)'); c.save(); arche(c, 540, base, 520, 700); c.clip(); c.fillStyle = L; c.fillRect(0, 0, W, H); c.restore(); grainE(c, x.g, .36); }
    c.fillStyle = so; c.fillRect(0, base, W, H); c.fillStyle = a; c.fillRect(0, base, W, 6); const hs = petitE(c, x.sous, 60, 0, 900, {s: 42, max: 2, g: 600}), r = titreE(c, x.titre, FA, {x: 60, w: 900, y: base + 46, h: x.bas - base - 46 - (hs ? hs + 22 : 0), al: .5, va: x.st ? 0 : .3, coul: CREME, hl: cl, t: x.u, tm: x.tm, k: 1.3, kMax: 1.8, max: 3, caps: x.cit ? false : undefined}); if (hs) petitE(c, x.sous, 60, r.b + 24, 900, {s: 42, max: 2, g: 600, al: .5, coul: cl, t: x.u - .25}); surE(c, x, CREME); logoE(c, false);
  },
  /* couverture de magazine */
  une(c, x){
    const A = x.T[0], p = '#ece6da'; c.fillStyle = A; c.fillRect(0, 0, W, H); if (x.fin){ grainE(c, x.g, .3); return finE(c, {...x, F: FS}, false, CREME); }
    c.save(); c.beginPath(); c.rect(34, 34, W - 68, H - 68); c.clip(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p); g.addColorStop(1, '#c9b9b0'); c.fillStyle = g; c.fillRect(0, 0, W, H); const plein = x.m && !x.S, e = expo((x.t + (x.i ? 0 : .5)) / .8); if (plein){ imgE(c, x, [34, 34, W - 68, H - 68], {look: 'doux'}); fonduE(c, 760, 330, '#0d0b0a', .8); }
    const enc = plein ? CREME : '#1b1715'; petitE(c, x.sur || 'Politique et combat', 76, 226, 560, {s: 32, g: 800, max: 1, coul: enc, t: 9}); petitE(c, 'F.R.A. NOR SEROUND', 600, 226, 340, {s: 30, g: 800, al: 1, max: 1, coul: enc, t: 9}); c.fillStyle = enc; c.fillRect(76, 272, 864, 3); titreE(c, 'NOR\u2009SEROUND', FS, {x: 66, y: 296, w: 900, h: 270, coul: plein ? CREME : A, k: 1.75, kMax: 2.2, max: 1});
    if (x.S){ const o = placeE(x.S, [20, 440, W - 40, H - 440], 1.4), z = 1 + .04 * x.t / x.d; c.save(); c.translate(540, H + (1 - e) * 120); c.scale(z, z); c.translate(-540, -H); c.shadowColor = 'rgba(40,20,10,.35)'; c.shadowBlur = 34; c.drawImage(x.S.cv, o.x, o.y, o.w, o.h); c.restore(); }
    if (x.m) fonduE(c, x.bas - hautTitre(x) - 260, x.bas - 60, NUITE, .93); grainE(c, x.g, .24); basE(c, {...x, bas: x.bas - 10}, FS, {h: hautTitre(x) * (x.m ? .95 : 1.7), x: 70, w: 880, coul: x.m ? CREME : '#1b1715', hl: x.m ? x.T[2] : A, cs: x.m ? CREME : '#1b1715', k: 1.6, kMax: 2.1}); c.restore();
  },
  /* sérigraphie : deux encres volontairement décalées */
  riso(c, x){
    const [a, n] = x.T; c.fillStyle = '#f0eadb'; c.fillRect(0, 0, W, H); if (x.fin){ c.fillStyle = a; c.fillRect(0, 0, W, H); grainE(c, x.g, .4); return finE(c, x, a !== '#3b7bff', a === '#3b7bff' ? '#f0eadb' : n); }
    const e = expo((x.t + (x.i ? 0 : .5)) / .7), hs = petitE(c, x.sous, 60, 0, 900, {s: 46, g: 700}), th = x.m ? hautTitre(x) * 1.05 : 900, b = x.bas - (hs ? hs + 24 : 0), Z = String(x.titre || '').trim() ? compoE(c, x.fixe || x.titre, FA, {w: 948, h: th, k: 1.5, kMax: 2.3, max: 4, caps: x.cit ? false : undefined}).h : 0, yT = b - Z;
    if (x.m){ const box = [48, 200, 984, Math.max(520, (Z ? yT - 40 : 1500) - 200)]; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .3; c.fillStyle = a; c.fillRect(box[0] - 14 * e, box[1] - 8, box[2], box[3]); c.restore(); trame(c, x, box, a, 13, -16 * e, -10 * e, 1.12); trame(c, x, box, n, 7, 10 * e, 8 * e, 1.5); }
    const o = {x: 48, y: b - th, w: 948, h: th, va: 1, k: 1.5, kMax: 2.3, max: 4, t: x.u, tm: x.tm, caps: x.cit ? false : undefined}; c.save(); c.globalCompositeOperation = 'multiply'; c.translate(-15 * e, -11 * e); titreE(c, x.titre, FA, {...o, coul: a}); c.translate(15 * e, 11 * e); titreE(c, x.titre, FA, {...o, coul: n}); c.restore(); if (hs) petitE(c, x.sous, 48, b + 24, 900, {s: 46, g: 700, coul: n, t: x.u - .25});
    if (x.sur){ c.save(); c.font = FP(42, 800); const w = Math.min(780, c.measureText(typo(x.sur)).width) + 44; c.fillStyle = n; c.fillRect(48, 232, w * expo(x.u / .4), 72); c.restore(); petitE(c, x.sur, 70, 248, w - 40, {s: 42, g: 800, max: 1, coul: '#f0eadb', t: x.u - .1}); } if (x.m) logoE(c, true); c.strokeStyle = n; c.lineWidth = 3; for (const [X, Y] of [[1044, 180], [30, 180], [30, H - 40]]){ c.beginPath(); c.arc(X, Y, 11, 0, 7); c.moveTo(X - 19, Y); c.lineTo(X + 19, Y); c.moveTo(X, Y - 19); c.lineTo(X, Y + 19); c.stroke(); } grainE(c, x.g, .34);
  },
  /* un tapis arménien : bordure tissée, le sujet dans le champ */
  tapis(c, x){
    const f = x.T[2], m = 144; c.fillStyle = c.createPattern(etoffe(f), 'repeat'); c.fillRect(0, 0, W, H); const e = expo((x.t + (x.i ? 0 : .5)) / .8), hs = petitE(c, x.sous, m + 30, 0, W - 2 * m - 60, {s: 40, g: 600}), n = String(x.titre || '').length, tenu = x.fin ? 0 : x.m ? (n < 14 ? 240 : n < 34 ? 330 : 420) : 760; let y = 236;
    if (!x.fin){ if (x.sur) y += petitE(c, x.sur, m + 30, y, W - 2 * m - 60, {s: 38, g: 800, al: .5, max: 2, coul: '#e6b25a', t: x.u}) + 20; const T = q => titreE(c, x.titre, FS, {x: m + 34, w: W - 2 * m - 68, y: x.cap ? x.bas - 300 : y, h: x.cap ? 300 : tenu, va: x.cap ? 1 : x.m ? 0 : .3, al: .5, coul: CREME, hl: '#f3c46c', t: q, tm: x.tm, k: 1.45, kMax: 2, max: 5, caps: x.cit ? false : undefined}), r = x.cap ? {b: 260} : T(null) && {b: 0}; let yb = y; if (!x.cap && n){ const Z = compoE(c, x.titre, FS, {w: W - 2 * m - 68, h: tenu, k: 1.45, kMax: 2, max: 5, caps: x.cit ? false : undefined}); yb = y + Z.h + (hs && x.m ? hs + 40 : 20); } c.fillStyle = c.createPattern(etoffe(f), 'repeat'); c.fillRect(m, 0, W - 2 * m, H); if (x.sur) petitE(c, x.sur, m + 30, 236, W - 2 * m - 60, {s: 38, g: 800, al: .5, max: 2, coul: '#e6b25a', t: x.u});
      if (x.S){ const o = placeE(x.S, [m - 10, yb + 10, W - 2 * m + 20, H - m - yb], 1.3), z = 1 + .035 * x.t / x.d; c.save(); c.beginPath(); c.rect(m, 0, W - 2 * m, H - m); c.clip(); c.translate(540, H - m + (1 - e) * 140); c.scale(z, z); c.translate(-540, -(H - m)); c.drawImage(x.S.cv, o.x, o.y, o.w, o.h); c.restore(); }
      else if (x.m){ const yi = yb + 30, hi = H - m - yi; imgE(c, x, [m, yi, W - 2 * m, hi], {look: 'doux'}); const g = c.createLinearGradient(0, yi, 0, yi + 170); const R = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16)).join(','); g.addColorStop(0, `rgba(${R},1)`); g.addColorStop(1, `rgba(${R},0)`); c.fillStyle = g; c.fillRect(m, yi - 2, W - 2 * m, 172); }
      if (x.cap) fonduE(c, x.bas - 480, x.bas, f, .94); T(x.u); if (hs) petitE(c, x.sous, m + 30, x.m ? y + (yb - y - hs - 20) : Math.min(1400, y + 800), W - 2 * m - 60, {s: 40, g: 600, al: .5, coul: CREME, t: x.u - .25}); }
    grainE(c, x.g, .16); c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.drawImage(bordure(x.T), 0, 0); c.restore(); c.save(); c.globalCompositeOperation = 'soft-light'; const L = c.createLinearGradient(0, 0, W, H), z = x.g * .22 % 1.4 - .2; [[z - .18, 0], [z, .5], [z + .18, 0]].forEach(([q, al]) => { if (q >= 0 && q <= 1) L.addColorStop(q, `rgba(255,255,255,${al})`); }); c.fillStyle = L; if (z > .2 && z < .8) c.fillRect(0, 0, W, H); c.restore(); c.strokeStyle = '#e6b25a'; c.lineWidth = 3; c.strokeRect(m + 12, m + 12, W - 2 * m - 24, H - 2 * m - 24); if (x.fin) finE(c, {...x, F: FS}, false, '#e6b25a');
  },
  /* noir et blanc barré de rubans qui défilent */
  rubans(c, x){
    const [A, , n] = x.T; c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, W, H); if (x.m && !x.fin) imgE(c, x, [0, 0, W, H], x.S ? {look: 'grayscale(1) contrast(1.1) brightness(.6) blur(16px)', z: 1.25} : {look: 'grayscale(1) contrast(1.2) brightness(.92)'}); fonduE(c, 900, H, '#000000', .8); if (x.fin){ rubanE(c, 420, -.06, 92, 'ՆՈՐ ՍԵՐՈՒՆԴ', A, CREME, x.g, 120); rubanE(c, 1440, .05, 92, 'NOR SEROUND', CREME, '#111', x.g, -120); grainE(c, x.g, .3); return finE(c, x, false, x.T[1]); }
    const mot = typo(String(x.sur || CH.signature)).replace(/\*/g, '').toLocaleUpperCase('fr'), e = expo((x.t + (x.i ? 0 : .5)) / .7), D = (1 - e) * 900; const nuV = x.m && !x.S; c.save(); c.translate(-D, 0); rubanE(c, nuV ? 235 : 470, nuV ? .04 : .075, 84, mot, CREME, '#111', x.g, 90); c.translate(2 * D, 0); rubanE(c, nuV ? 1640 : 660, nuV ? .03 : -.09, 92, 'ՆՈՐ ՍԵՐՈՒՆԴ', A, CREME, x.g, -130); c.restore(); if (x.S) { c.save(); c.translate(-D, 0); rubanE(c, 860, .04, 76, mot, '#0c0c0c', CREME, x.g, 110); c.restore(); const o = placeE(x.S, [-10, 330, W + 20, H - 330], 1.3), z = 1 + .035 * x.t / x.d; c.save(); c.translate(540, H); c.scale(z, z); c.translate(-540, -H); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40; c.drawImage(x.S.cv, o.x, o.y, o.w, o.h); c.restore(); }
    const hs = petitE(c, x.sous, 60, 0, 900, {s: 46, g: 700}), th = hautTitre(x) * .92, b = x.bas - (hs ? hs + 60 : 30), Z = String(x.titre || '').trim() ? compoE(c, x.fixe || x.titre, FA, {w: 880, h: th, k: 1.25, kMax: 1.8, max: 4, caps: x.cit ? false : undefined}).h : 0; if (Z){ c.save(); c.translate(510, b - Z / 2); c.rotate(-.04); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 34; c.fillStyle = A; c.fillRect(-760, -Z / 2 - 42, 1600 * expo((x.i || x.n ? x.u : x.u + .5) / .5), Z + 84); c.shadowColor = 'transparent'; titreE(c, x.titre, FA, {x: -440, y: -Z / 2 - (th - Z), w: 880, h: th, va: 1, al: .5, coul: CREME, hl: x.T[1], t: x.u, tm: x.tm, k: 1.25, kMax: 1.8, max: 4, caps: x.cit ? false : undefined}); c.restore(); }
    if (hs) petitE(c, x.sous, 60, b + 52, 900, {s: 46, g: 700, coul: CREME, ombre: 1, t: x.u - .25}); grainE(c, x.g, .32); logoE(c, false);
  }
};
const R1 = ['#c22a22', '#8f1f1a', '#ffb24a', 'Rouge'], B1 = ['#1f4fc4', '#142f7a', '#ffd23c', 'Bleu'], A1 = ['#dd7a14', '#8a4308', '#fff06a', 'Orange'];
Object.assign(STYLES, {
  manifeste: {nom: 'Manifeste', but: 'Une image sombre et longue, les mots s’écrivent au rythme de la voix. Inspiré du reel « We shall return »', teintes: [['#ff4d3d', '#3a0d0a', '', 'Rouge'], ['#6fa8ff', '#0b1c46', '', 'Bleu'], ['#ffc046', '#3d2306', '', 'Orange']]},
  defile: {nom: 'Lettres arméniennes', but: 'Fond noir, Հ.Յ.Դ. ՆՈՐ ՍԵՐՈՒՆԴ qui défile en lettres au trait', etroit: 1, look: 'nb', teintes: [['#fffa00', '', '', 'Jaune'], ['#ff3b30', '', '', 'Rouge'], ['#ff9d1c', '', '', 'Orange']]},
  heros: {nom: 'Portrait de héros', but: 'La personne détourée devant un bloc de couleur, le titre sur la poitrine', etroit: 1, look: 'doux', teintes: [R1, B1, A1]},
  degrade: {nom: 'Dégradé', etroit: 1, but: 'Dégradé granuleux, titre géant derrière la tête, échos de couleur', look: 'nb', teintes: [['#ff9a5c', '#ec4a3a', '#a80f3c', 'Corail', '#4d0828', '#ffe3b0'], ['#79b8ff', '#2459e8', '#14239a', 'Bleu', '#080d3d', '#ffe14a'], ['#ffcf5a', '#ef8a17', '#c93d0c', 'Abricot', '#4d1006', '#fff6c8']]},
  portail: {nom: 'Portail', but: 'Des portes d’église qui s’ouvrent vers la lumière, le sujet sur le seuil', look: 'nb', teintes: [['#c8331f', '#ffd9b0', '#2c0509', 'Rouge'], ['#2a5fd0', '#cfe2ff', '#060c26', 'Bleu'], ['#dd7a14', '#fff0c4', '#331303', 'Orange']]},
  une: {nom: 'La Une', but: 'Couverture de magazine, la tête devant le titre', etroit: 1, look: 'doux', teintes: [R1, B1, A1]},
  riso: {nom: 'Sérigraphie', but: 'Photo et vidéo imprimées en deux encres décalées', teintes: [['#f0523a', '#17244a', '', 'Corail'], ['#3b7bff', '#8f1420', '', 'Bleu'], ['#f5a800', '#3a0f3d', '', 'Orange']]},
  tapis: {nom: 'Tapis arménien', but: 'Bordure tissée d’étoiles à huit branches, l’image dans le champ', etroit: 1, look: 'doux', teintes: [['#a3261f', '', '#17264a', 'Rouge'], ['#1f3f86', '', '#5a1518', 'Bleu'], ['#c4701a', '', '#4c1516', 'Orange']]},
  rubans: {nom: 'Rubans', but: 'Noir et blanc, rubans qui défilent derrière la personne', etroit: 1, look: 'nb', teintes: [['#c22a22', '#ffe14a', '', 'Rouge'], ['#1f4fc4', '#ffe14a', '', 'Bleu'], ['#dd7a14', '#fff6c8', '', 'Orange']]}
});
for (const k in ESTH) STYLES[k].esth = true;
/* image complète. Rend vrai quand les sous-titres sont déjà dans l'affiche */
function dessineE(c, P, sc, i, u, g){
  const st = ST.esth ? ST : STYLES.atlas, LM = (sc.medias || []).map(k => M_COURANT.get(k)).filter(k => k?.el), d = +sc.dur, sous = P.sous && sc.voix && sc.type !== 'fin', tx = texteE(sc, u, P) || {}, T = P.palm && st.tr ? P.palm : st.teintes[P.teinte || 0] || st.teintes[0];
  let m = sc.type === 'voix' && !sc.media ? null : plan(P.style, sc, u, M_COURANT).m; if (LM.length) m = LM[sc.type === 'mur' ? Math.min(LM.length - 1, Math.floor(u / d * LM.length)) : Math.min(LM.length - 1, tx.n || 0)]; if (!m?.el) m = null;
  const x = {sc, t: u, d, i, g, T, m, fin: sc.type === 'fin', face: sc.type === 'clip' && !!m, u, ...tx, bas: sous && !tx.cap ? 1310 : 1470, st: sous}; if (i === 0 && x.u === u && !x.tm) x.u = u + .35; x.S = m && st.look && !x.fin ? sujetE(m, st.look) : null; if (x.S && !x.S.vif && st.etroit && x.S.b[2] * x.S.cv.width > (P.style === 'heros' ? 1.35 : 1.02) * x.S.b[3] * x.S.cv.height) x.S = null; /* un visage à l'écran : le texte passe dessous, jamais dessus */
  if (P.style === 'manifeste' && m?.sujet?.b && m.sujet.g === 'perso' && m.sujet.b[2] * m.w < 1.05 * m.sujet.b[3] * m.h && m.sujet.b[1] < .45) x.face = true;
  if (P.style === 'atlas') x.L = lieuDe(P, i); if (x.m && sc.flash === m.id && sc.media && sc.media !== m.id && ST.tr){ const q = M_COURANT.get(sc.media); if (q?.el && q.kind !== 'video') x.propre = q; } if (x.m) x.autres = (sc.plans || []).map(k => M_COURANT.get(k)).filter(k => k?.el); if (P.style === 'rubans' && x.S && !sous) x.bas = 1590; c.save(); (x.fin ? ESTH.defile : sc.type === 'carte' ? ESTH.atlas : sc.type === 'rafale' ? ESTH.generations : ESTH[P.style])(c, x.fin && P.style !== 'defile' ? {...x, T: [CH.couleurs.accent || '#fffa00']} : sc.type === 'rafale' && P.style !== 'generations' ? {...x, T: ['#86131f', CH.couleurs.accent || '#ffd21f']} : x); c.restore();
  if (P.melange && !NU) passage(c, i, u, T, g);
  if (x.qui && u > .4 && u < 4.5){ c.save(); const p = expo((u - .4) / .5); c.globalAlpha = p * clamp((4.5 - u) * 3); const [qx, qy] = {une: [76, 630], tapis: [176, 200], rubans: [60, 350]}[P.style] || [60, 246]; c.fillStyle = T[0]; c.fillRect(qx, qy + 4, 8, 104 * p); petitE(c, x.qui[0], qx + 30, qy, 700, {s: 52, g: 800, max: 1, coul: CREME, ombre: 1, t: 9}); if (x.qui[1]) petitE(c, x.qui[1], qx + 30, qy + 62, 700, {s: 38, g: 600, max: 1, coul: CREME, ombre: 1, t: 9}); c.restore(); }
  sc._photo = !!m; return P.style === 'discours' || !!tx.cap || !sous;
}
