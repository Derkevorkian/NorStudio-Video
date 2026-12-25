/* DEUX STYLES TIRÉS DE VIDÉOS CHOISIES (validées le 25 décembre 2026), un peu tournés à notre façon.
   GÉNÉRATIONS : la bande de photos qui défile (« Our Ranks Will Grow Eternal ») + la rafale d'images (« 136 years, 136 images »). Chez nous la bande accélère jusqu'à devenir la rafale, et l'année tourne avec les photos.
   LA FOULE : la date géante au milieu de la foule + le visage dans une bande nette, le reste flou. Chez nous : un filet rouge, le tambour qui pousse l'image, les archives d'hier entre les images d'aujourd'hui.
   Seule la façon de monter est reprise : aucune image, aucun logo, aucun texte de ces vidéos. */
const LOOKG = 'saturate(.8) contrast(1.1) sepia(.12)', LOOKV = 'saturate(.9) contrast(1.14) brightness(.94)';
/* toutes les photos ramenées à la même clarté : la rafale va vite sans faire d'éclairs */
function egal(m, look){ if (m.kind === 'video') return look; net(m, look); return `brightness(${clamp(.43 / Math.max(.05, m.lum ?? .43), .68, 1.8).toFixed(2)}) ${look}`; }
/* où en est la rafale : k = photo du moment, p = position dans la bande, plein = plein écran, v = depuis combien de temps */
function rafaleA(n, d, t){
  const T1 = d * .45, n1 = Math.max(1, Math.min(n - 1, Math.round(n * .3))), m = n - n1, reste = d - T1, tenue = Math.min(.6, reste * .16); if (t < T1){ const q = t / T1, p = (.35 * q + .65 * q * q * q) * n1; return {k: Math.min(n1 - 1, Math.round(p)), p, plein: false, v: t, q}; }
  const P = Array.from({length: m}, (_, j) => 2 - j / Math.max(1, m - 1)), tot = P.reduce((a, b) => a + b, 0); let a = T1; for (let j = 0; j < m; j++){ const l = P[j] / tot * (reste - tenue) + (j === m - 1 ? tenue : 0); if (t < a + l || j === m - 1) return {k: n1 + j, p: n1 + j, plein: true, v: t - a, l}; a += l; }
}
const coupesRafale = (n, d) => { const C = []; let av = -1; for (let t = 0; t < d; t += 1 / 60){ const r = rafaleA(n, d, t); if (r.k !== av){ av = r.k; C.push({t, plein: r.plein}); } } return C; };
/* le fond des cartes : rouge profond à facettes, nos lettres arméniennes au trait qui glissent dessus */
function facettes(c, coul, g, i){
  c.fillStyle = coul; c.fillRect(0, 0, W, H); const d = Math.sin(g * .35) * 26;
  [[[-60, -40], [760 + d, -40], [-60, 940]], [[W + 60, 120], [W + 60, 1180 + d], [330, 640]], [[-60, 1080 - d], [620, 1500], [-60, H + 40]], [[W + 60, H + 40], [420 - d, H + 40], [W + 60, 1330]], [[760 + d, -40], [W + 60, -40], [W + 60, 420]]].forEach((F, j) => { c.beginPath(); F.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = j % 2 ? 'rgba(0,0,0,.17)' : 'rgba(255,255,255,.055)'; c.fill(); });
  defile(c, FA(430), g, i, '#ffffff', .1, 60);
}
/* texte tapé lettre à lettre, dans la même mise en page que les titres */
function tapeE(c, txt, F, o){
  if (NU || !String(txt || '').replace(/[*\s]/g, '')) return; if (o.tm) return titreE(c, txt, F, o); const Z = compoE(c, txt, F, o); if (!Z) return; const tot = Z.R.reduce((s, r) => s + r.m.reduce((a, m) => a + m.t.length + 1, 0), 0), n = Math.floor(Math.max(0, o.t) * Math.max(20, tot / Math.max(.4, o.duree || 1.4))), Y = o.y + (o.h - Z.h) * (o.va ?? 0); let k = 0, cur = null; c.save(); c.font = F(200); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  for (const r of Z.R){ const v = r.sx * Z.k, x0 = o.x + (o.w - r.w0 * r.sx) * (o.al ?? 0), y = Y + r.y; for (const m of r.m){ const q = clamp(n - k, 0, m.t.length); k += m.t.length + 1; if (q <= 0) continue; const s = m.t.slice(0, q); c.save(); c.translate(x0, y); c.scale(r.sx, v); c.fillStyle = m.hl && o.hl ? o.hl : o.coul; c.fillText(s, m.x, 0); c.restore(); cur = [x0 + (m.x + c.measureText(s).width) * r.sx, y, r.cap * v]; } }
  if (cur && (n < tot || Math.floor(o.t * 2.4) % 2 === 0)){ c.fillStyle = o.hl || o.coul; c.fillRect(cur[0] + 12, cur[1] - cur[2], Math.max(8, cur[2] * .1), cur[2]); } c.restore();
}
/* la même image, agrandie et floue, pour remplir le haut et le bas */
let FLOU = null; function flouE(c, m){
  const s = m.kind === 'video' ? vue(m) : {el: m.el, w: m.w, h: m.h}; if (!s){ c.fillStyle = '#0a0a0b'; c.fillRect(0, 0, W, H); return; } FLOU ??= mk(108, 192); const g = FLOU.getContext('2d'), k = Math.max(136 / s.w, 240 / s.h); g.filter = 'blur(6px) saturate(.85)'; g.drawImage(s.el, (108 - s.w * k) / 2, (192 - s.h * k) / 2, s.w * k, s.h * k); g.filter = 'none'; c.save(); c.imageSmoothingQuality = 'high'; c.drawImage(FLOU, 0, 0, W, H); c.fillStyle = 'rgba(6,6,8,.5)'; c.fillRect(0, 0, W, H); c.restore();
}
/* une date, un nombre ou un nom de ville : il passe en géant au milieu */
const geantE = x => { const s = String(x.fixe || x.titre || '').replace(/\*/g, '').trim(); return !!s && !x.tm && !x.cit && (x.chiffre || x.lieu || s.length <= 9); };

Object.assign(ESTH, {
  generations(c, x){
    const [A, hl] = x.T, sc = x.sc, raf = sc.type === 'rafale', cadre = m => cadreDe(x, m, false), H1 = 660, G = 12;
    if (raf){
      const L = (sc.medias || []).map(k => M_COURANT.get(k)).filter(m => m?.el), AN = String(sc.items || '').split('\n').map(s => s.trim()); if (!L.length){ facettes(c, A, x.g, x.i); tapeE(c, x.titre || '[Tes photos, de la plus ancienne *à la plus récente*]', FA, {x: 60, y: 520, w: 900, h: 700, va: .5, coul: '#fff', hl, t: x.u, duree: x.d * .5}); return logoE(c, false); }
      const r = rafaleA(L.length, x.d, x.t); c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      if (r.plein) photoA(c, L[r.k], [0, 0, W, H], cadre(L[r.k]), .3 + clamp(r.v / r.l) * .5, egal(L[r.k], LOOKG), r.k % 2 ? 1 : -1);
      else [...L.map((m, k) => [m, k]), [L.at(-1), -1], [L.at(-2) || L[0], -2]].forEach(([m, k]) => { const y = 900 - H1 / 2 - (k - r.p) * (H1 + G); if (y > H || y + H1 < 0) return; photoA(c, m, [0, y, W, H1], cadre(m), clamp(.5 + (r.p - k) * .2), egal(m, LOOKG)); const o = .5 * clamp(Math.abs(k - r.p) - .25); if (o){ c.fillStyle = `rgba(0,0,0,${o})`; c.fillRect(0, y, W, H1); } });
      fonduE(c, 1080, 1560, '#050404', .86); grainE(c, x.g, .2); if (NU) return; const an = AN[r.k] || '', av = AN[r.k - 1] || '', e = !r.plein || an === av ? 1 : expo(r.v / .12); if (x.titre) petitE(c, x.titre, 64, 1200, 860, {s: 50, g: 800, max: 1, coul: '#fff', t: x.t + .3, ombre: 1});
      if (an){ c.save(); c.font = FA(270); c.beginPath(); c.rect(0, 1240, W, 300); c.clip(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 24; c.fillStyle = '#fff'; c.fillText(an, 60, 1490 + (1 - e) * 60, 880); c.restore(); } c.fillStyle = hl; c.fillRect(60, 1524, 900 * clamp((r.p + 1) / L.length), 9); return logoE(c, false);
    }
    const h = basSous(c, x), T = x.fixe || x.titre, duree = Math.min(1.5, x.d * .5);
    if (!x.m){ facettes(c, A, x.g, x.i); grainE(c, x.g, .2); if (x.sur) petitE(c, x.sur, 60, 330, 760, {s: 46, g: 800, max: 2, coul: hl, t: x.u}); tapeE(c, T, FA, {x: 60, y: 440, w: 900, h: x.bas - h - 440, va: .42, coul: '#fff', hl, t: x.u, tm: x.tm, duree, k: 1.35, kMax: 1.9, max: 5, caps: x.cit ? false : undefined}); poseSous(c, x, '#f1e4dc'); return logoE(c, false); }
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const th = Math.min(430, hautTitre(x));
    if (x.m.kind === 'video') photoA(c, x.m, [0, 0, W, H], cadre(x.m), x.t / x.d, LOOKV, x.i % 2 ? 1 : -1);
    else { const V = [x.m, ...(x.autres || []).filter(m => m !== x.m && m.kind !== 'video'), ...voisines(sc, x.i, M_COURANT).filter(m => m !== x.m)], L = [...new Set(V)], p = x.t * .2 - (x.i ? .3 : .1) * (1 - expo(x.t / .5)); for (let k = -1; k < 4; k++){ const m = L[((k % L.length) + L.length) % L.length], y = 620 - H1 / 2 - (k - p) * (H1 + G); if (y > H || y + H1 < 0) continue; photoA(c, m, [0, y, W, H1], cadre(m), .5, egal(m, LOOKG)); } }
    if (T || x.sous) fonduE(c, x.bas - h - th - 330, x.bas - h - 40, '#050404', .95); grainE(c, x.g, .2); if (x.sur) pastille(c, x.sur, 60, x.bas - h - th - 40, {fond: A, encre: '#fff', t: x.u, max: 740}); tapeE(c, T, FA, {x: 60, y: x.bas - h - th + 50, w: 900, h: th - 50, va: 1, coul: '#fff', hl, t: x.u, tm: x.tm, duree, k: 1.35, kMax: 1.9, caps: x.cit ? false : undefined}); poseSous(c, x, '#fff', {ombre: 1}); logoE(c, false);
  },
  foule(c, x){
    const [A, hl] = x.T, sc = x.sc, V = vuesDe(x, 3), m = V.m, h = basSous(c, x), geant = geantE(x), rdv = ['appel', 'rdv'].includes(sc.type), T = x.fixe || x.titre, bande = m && T && !geant && !rdv && (m.kind !== 'video' || (m.w / m.h > .9) || x.i % 2 === 1), coup = 1 + .022 * frappe(x.g, 7);
    if (!m){ c.fillStyle = '#080809'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(540, 860, 60, 540, 860, 1100); g.addColorStop(0, mixC(A, '#0a0a0b', .55).replace('rgb', 'rgba').replace(')', ',.9)')); g.addColorStop(1, 'rgba(8,8,9,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    else if (bande){
      flouE(c, m); const y0 = 370, hB = 690, e = expo((x.t + (x.i ? .05 : .4)) / .5), hh = hB * e, y = y0 + (hB - hh) / 2; c.save(); c.beginPath(); c.rect(0, y, W, hh); c.clip(); c.translate(540, y0 + hB / 2); c.scale(coup, coup); c.translate(-540, -y0 - hB / 2); photoA(c, m, [0, y0, W, hB], cadreDe(x, m, false), V.v / V.d, m.kind === 'video' ? LOOKV : egal(m, LOOKV), x.i % 2 ? 1 : -1); c.restore();
      const q = expo((x.t - .05) / .6); c.fillStyle = A; c.fillRect(0, y - 9, W * q, 9); c.fillRect(W * (1 - q), y + hh, W * q, 9);
    } else { c.save(); c.translate(540, 900); c.scale(coup, coup); c.translate(-540, -900); photoA(c, m, [0, 0, W, H], cadreDe(x, m, false), V.v / V.d, m.kind === 'video' ? LOOKV : egal(m, LOOKV), x.i % 2 ? 1 : -1); c.restore(); if (rdv){ c.fillStyle = 'rgba(6,6,8,.6)'; c.fillRect(0, 0, W, H); } }
    if (m && geant){ const g = c.createRadialGradient(540, 860, 80, 540, 860, 900); g.addColorStop(0, 'rgba(0,0,0,.46)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } else if (m && T && !bande && !rdv) fonduE(c, x.bas - h - hautTitre(x) - 260, x.bas - h, '#060608', .88); grainE(c, x.g, .18);
    if (rdv){
      const im = LOGO.blanc, p = expo(x.u / .5); if (im && CH.logo){ c.save(); c.globalAlpha = p; c.drawImage(im, 540 - 125, 300, 250, 250 * im.height / im.width); c.restore(); } const g = sc.type === 'rdv' && x.sur, b = g ? titreE(c, x.sur, FM, {x: 60, y: 640, w: 900, h: 420, al: .5, coul: hl, t: x.u, k: 1.3, kMax: 1.9, max: 2}).b : 640; c.fillStyle = A; const q = expo((x.u - .2) / .5); if (g) c.fillRect(510 - 200 * q, b + 40, 400 * q, 10);
      titreE(c, x.titre, FA, {x: 60, y: b + (g ? 90 : 0), w: 900, h: x.bas - h - b - (g ? 110 : 20), va: g ? 0 : .4, al: .5, coul: '#fff', hl, t: x.u - .15, tm: x.tm, k: 1.25, kMax: g ? 1.5 : 1.9}); return poseSous(c, x, '#fff', {al: .5, s: 50, g: 800});
    }
    if (geant){ const z = 1 + .05 * x.t / x.d; c.save(); c.translate(540, 860); c.scale(z, z); c.translate(-540, -860); titreE(c, x.titre, FM, {x: 70, y: 560, w: 900, h: 600, al: .5, va: .5, coul: '#fff', hl: x.chiffre ? '#fff' : hl, t: x.u + .1, k: 1.55, kMax: 2.4, max: 1}); c.restore(); if (x.sur) petitE(c, x.sur, 60, 470, 900, {s: 54, g: 800, max: 1, al: .5, coul: hl, t: x.u - .1, ombre: 1}); if (x.sous) petitE(c, x.sous, 110, 1240, 800, {s: 54, g: 800, al: .5, coul: '#fff', t: x.u - .3, ombre: 1}); return logoE(c, false); }
    const yT = m ? bande ? 1120 : x.bas - h - hautTitre(x) : 480; if (x.sur) pastille(c, x.sur, 60, yT - (bande ? 98 : 84), {fond: A, encre: '#fff', t: x.u, max: 740});
    titreE(c, x.titre, FA, {x: 60, y: yT + (bande ? 20 : 0), w: 900, h: x.bas - h - yT - (bande ? 20 : 0), al: bande || !m ? .5 : 0, va: m ? bande ? .3 : 1 : .45, coul: '#fff', hl, t: x.u, tm: x.tm, k: 1.3, kMax: 1.9, caps: x.cit ? false : undefined}); poseSous(c, x, '#fff', {al: bande || !m ? .5 : 0, ombre: 1}); logoE(c, false);
  }
});
const TEINTES_REF = [['#86131f', '#ffd21f', '', 'Rouge et jaune'], ['#b3121d', '#ffffff', '', 'Rouge et blanc'], ['#1d3f9e', '#ffb21a', '', 'Bleu et orange']];
Object.assign(STYLES, {
  generations: {nom: 'Générations', but: 'Des photos qui défilent de plus en plus vite, d’hier à aujourd’hui, puis une phrase tapée lettre à lettre', esth: true, teintes: TEINTES_REF},
  foule: {nom: 'La foule', but: 'Une date géante au milieu de la foule, des visages nets sur leur propre image floue. Fait pour appeler à marcher', esth: true, teintes: [['#e4202b', '#ffd21f', '', 'Rouge et jaune'], ['#e4202b', '#ffffff', '', 'Rouge et blanc'], ['#2a5fd0', '#ffb21a', '', 'Bleu et orange']]}
});
TYPES.rafale = {nom: 'Photos en rafale', dur: 9, multi: [6, 40], champs: [['titre', 'Petite ligne au-dessus de l’année (facultatif)', 'ligne'], ['items', 'Une année par photo, une par ligne (facultatif)', 'liste']]};
['b-generations', 'b-onmarche'].forEach(k => MARCHE.add(k));
