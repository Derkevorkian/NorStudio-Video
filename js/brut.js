/* BRUT : cinq ou six clips du téléphone entrent, un montage tout simple sort. Un petit titre, le son du direct, rien d'autre. */
STYLES.brut = {nom: 'Brut', but: 'Tes clips tels quels : un petit titre au début, le son du direct, aucun effet', brut: true, entete: false, transition: 'coupe', traitement: 'aucun', grain: false, sous: 'simple', titre: 'Archivo', texte: 'Archivo'};
/* v : secondes gardées par clip ; parle : on garde toute la prise de parole */
const FORMATS_B = {
  journee: {nom: 'La journée', but: 'Cinq ou six moments, dans l’ordre où tu les as filmés.', v: 4.6},
  section: {nom: 'La section entre elle', but: 'La préparation, les rires, la fatigue. Le son du direct.', v: 4},
  relais: {nom: 'On se relaie', but: 'Trois ou quatre personnes, une phrase chacune.', parle: 14},
  dehors: {nom: 'On demande dehors', but: 'Une question, quatre ou cinq réponses entières.', parle: 16},
  plan: {nom: 'Un seul plan', but: 'Une personne, 30 à 60 secondes, sans coupe.', parle: 60, un: 1}
};
const BRUT = {f: 'journee', L: [], titre: '', nom: '', plan: null, idee: null, marche: false, stop: false, sous: 'non'};
/* heure de tournage : écrite dans le MP4, sinon la date du fichier */
async function heureDe(f){
  try { let o = 0; const lis = async (a, n) => new DataView(await f.slice(a, a + n).arrayBuffer()); for (let i = 0; i < 40 && o + 16 <= f.size; i++){ const D = await lis(o, 16); let n = D.getUint32(0); const t = String.fromCharCode(...[4, 5, 6, 7].map(k => D.getUint8(k))); if (n === 1) n = Number(D.getBigUint64(8)); if (n === 0) n = f.size - o; if (t === 'moov'){ const V = await lis(o, Math.min(n, 4096)); for (let k = 8; k < V.byteLength - 24; k++) if (V.getUint32(k) === 0x6d766864){ const s = V.getUint8(k + 4) ? Number(V.getBigUint64(k + 8)) : V.getUint32(k + 8); if (s > 3e9) return (s - 2082844800) * 1e3; break; } break; } if (n < 8) break; o += n; } } catch {} return f.lastModified || 0;
}
/* bouge : à quel point l'image change, seconde par seconde ; c'est là que le téléphone monte, descend ou tremble */
async function bougeDe(m, D){
  const c = mk(36, 64), g = c.getContext('2d', {willReadFrequently: true}), pas = Math.max(.4, D / 45), B = []; let av = null; for (let t = 0; t < D - .05; t += pas){ if (BRUT.stop) throw new Error('stop'); await caleVideo(m, t); try { g.drawImage(m.el, 0, 0, 36, 64); } catch { return null; } const I = g.getImageData(0, 0, 36, 64).data, G = new Uint8Array(2304); let s = 0, l = 0; for (let i = 0; i < 2304; i++){ G[i] = (I[i * 4] * 2 + I[i * 4 + 1] * 5 + I[i * 4 + 2]) >> 3; l += G[i]; if (av) s += Math.abs(G[i] - av[i]); } B.push([t, s / 2304, l / 2304]); av = G; } if (B.length > 1) B[0][1] = B[1][1]; return B;
}
/* le meilleur passage d'un clip : stable, éclairé, avec du son */
async function passageDe(m, fmt){
  const D = m.el.duration, F = FORMATS_B[fmt]; if (F.parle && m.buf){ const Q = passages(await mono16(m.buf)); if (Q.length){ const a = Math.max(0, Q[0][0] - .25), b = Math.min(D, Q.at(-1)[1] + .4); if (b - a > .8) return [a, Math.min(b - a, F.parle)]; } }
  const v = Math.min(F.v || F.parle, D); if (D <= v + .6) return [0, D - .04]; const B = await bougeDe(m, D); if (!B) return [Math.min(.6, D - v), v];
  const med = [...B].map(x => x[1]).sort((a, b) => a - b)[B.length >> 1] || 1, env = m.buf ? enveloppe(m) : null; let mieux = null; const deb = D > v + 1.6 ? .5 : 0, fin = D - v - (D > v + 1.6 ? .6 : 0);
  for (let a = deb; a <= fin + .01; a += Math.max(.25, (fin - deb) / 40)){ const X = B.filter(x => x[0] >= a - .2 && x[0] <= a + v); if (!X.length) continue; const mv = X.reduce((s, x) => s + Math.min(4, x[1] / med), 0) / X.length, max = Math.max(...X.map(x => Math.min(6, x[1] / med))), noir = X.filter(x => x[2] < 14).length / X.length; let son = 0; if (env){ const i = Math.floor(a * 50), n = Math.floor(v * 50); for (let j = i; j < i + n; j++) son += env[j] || 0; son /= n; } const s = son * 1.6 - mv * .35 - max * .18 - noir * 2; if (!mieux || s > mieux[0]) mieux = [s, a]; }
  return [mieux?.[1] ?? deb, v];
}
/* même volume d'un clip à l'autre */
function volumeDe(m, a, d){ if (!m.buf) return 1; const C = m.buf.getChannelData(0), R = m.buf.sampleRate, i = Math.floor(a * R), n = Math.min(C.length, Math.floor((a + d) * R)); let e = 0, p = 1e-4, k = 0; for (let j = i; j < n; j += 3){ e += C[j] * C[j]; k++; const x = Math.abs(C[j]); if (x > p) p = x; } const r = Math.sqrt(e / Math.max(1, k)); return r < .002 ? 1 : +clamp(Math.min(.11 / r, .95 / p), .3, 6).toFixed(2); }
async function monteBrut(o, dis){
  const Q = {...projetVide('actu', o.nom || FORMATS_B[o.f].nom), modele: 'brut', style: 'brut', serie: '', sous: false, legende: '', tags: '#FRANorSeround', scenes: []}; delete Q.bande; const L = FORMATS_B[o.f].un ? o.L.slice(0, 1) : o.L;
  for (const [i, x] of L.entries()){ dis(`Clip ${i + 1} sur ${L.length} : je cherche le meilleur passage…`, i / L.length); if (BRUT.stop) throw new Error('stop'); const m = x.m, [a, d] = await passageDe(m, o.f), s = S('clip', {media: m.id, debut: +a.toFixed(2), dur: +Math.max(.8, d).toFixed(2), vol: volumeDe(m, a, d)}); if (!i && o.titre) s.tag = o.titre;
    if (o.sous === 'oui' && m.buf){ try { const pcm = (await mono16(m.buf)).slice(Math.floor(a * 16000), Math.floor((a + d) * 16000)); if (passages(pcm).length){ const W = await ecoute(pcm, 'french', OREILLES.rapide[0], t => dis(t, i / L.length), () => BRUT.stop); if (W.length){ s.mots = W; s.voix = W.map(w => w[2]).join(' '); Q.sous = true; } } } catch (e){ if (e.message === 'stop') throw e; console.warn('sous-titres', e.message); Q.sansT = 1; } }
    Q.scenes.push(s); } m0Video(); return Q;
}
const m0Video = () => M.forEach(m => m.kind === 'video' && m.el.pause());
/* l'image : le clip plein cadre, un petit texte en bas, les sous-titres s'il y en a */
function dessineBrut(c, P, sc, u, i, M){
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const x = plan(P.style, sc, u, M), m = x.m; if (m?.el && m.w){ if (m.w / m.h > .85) entier(c, m); else { const z = Math.max(W / m.w, H / m.h); c.imageSmoothingQuality = 'high'; c.drawImage(m.el, (W - m.w * z) * (sc.cx ?? 50) / 100, (H - m.h * z) * (sc.cy ?? 50) / 100, m.w * z, m.h * z); } } if (NU) return;
  c.save(); c.fillStyle = '#fff'; c.textAlign = 'left'; const a = Math.min(clamp((u + (i ? 0 : .3)) / .3), clamp((3.2 - u) / .4)), petit = [[sc.tag, 50, 700], [sc.nom, 46, 700], [sc.role, 36, 500]].filter(l => l[0]); c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 18;
  if (['clip', 'photo'].includes(sc.type)){ if (a > 0){ c.globalAlpha = a; let y = P.sous && sc.voix ? 1290 : 1440; for (const [t, s, g] of [...petit].reverse()){ c.font = `${g} ${s}px Archivo,"Noto Sans Armenian",sans-serif`; c.fillText(typo(String(t)), SAFE.x, y, SAFE.w); y -= s * 1.3; } } const t = typo(String(sc.titre || (sc.type === 'photo' ? sc.texte : '') || '')).replace(/\*/g, ''); if (t){ c.globalAlpha = 1; c.font = '700 60px Archivo,"Noto Sans Armenian",sans-serif'; ligneB(c, t, SAFE.w).forEach((l, k) => c.fillText(l, SAFE.x, 420 + k * 72)); } }
  else { const t = typo(sc.type === 'fin' ? sc.texte || CH.signature : [sc.valeur, sc.titre, sc.texte].filter(Boolean).join(' ')).replace(/\*/g, ''); c.font = '700 64px Archivo,"Noto Sans Armenian",sans-serif'; const L = ligneB(c, t, SAFE.w); L.forEach((l, k) => c.fillText(l, SAFE.x, 960 - L.length * 38 + k * 76)); }
  c.restore(); if (P.sous && sc.voix && sc.type !== 'fin'){ const s0 = ST; ST = {...ST, sous: 'simple', accent: '#fff'}; sousTitre(c, sc, u); ST = s0; }
  if (P.brouillon){ c.save(); c.translate(510, 860); c.rotate(-.5); c.globalAlpha = .5; c.textAlign = 'center'; c.font = FA(230); c.fillStyle = '#ff0000'; c.fillText('BROUILLON', 0, 80); c.restore(); }
}
function ligneB(c, t, w){ const L = []; let l = ''; for (const m of t.split(/[ \n]+/)){ const n = l ? l + ' ' + m : m; if (l && c.measureText(n).width > w){ L.push(l); l = m; } else l = n; } if (l) L.push(l); return L.slice(0, 7); }

/* ---------- la page « J'ai des clips » ---------- */
function brutPour(o = {}){ BRUT.f = o.f || 'journee'; BRUT.idee = o.idee || null; BRUT.nom = o.nom || ''; BRUT.plan = o.plan || null; onglet('brut'); }
function pageBrut(){
  const B = $('t-brut'), F = FORMATS_B[BRUT.f], L = BRUT.L, info = el('p', {class: 'aide', 'aria-live': 'polite'}, BRUT.info || ''); BRUT.info = '';
  const ajoute1 = async files => { if (BRUT.marche) return; const V = files.filter(estVideo), pl = 10 - L.length; if (!V.length) return info.textContent = 'Choisis des vidéos : MP4 ou MOV.'; BRUT.marche = true; const ko = []; for (const [i, f] of V.slice(0, pl).entries()){ info.textContent = `J’ouvre le clip ${i + 1} sur ${Math.min(V.length, pl)}…`; try { const m = await importe(f); L.push({m, h: await heureDe(f), n: f.name}); } catch (e){ ko.push(`${f.name} : ${e.message}`); } } BRUT.marche = false; L.sort((a, b) => a.h - b.h); BRUT.info = [V.length > pl && 'Dix clips au plus : les suivants sont laissés de côté.', ...ko].filter(Boolean).join(' '); if (!BRUT.titre && L[0]?.h) BRUT.titre = dateFr(iso(new Date(L[0].h))); pageBrut(); };
  const depot = el('label', {class: 'depot'}, el('b', {}, L.length ? 'Ajouter d’autres clips' : 'Mets tes clips ici'), el('span', {class: 'aide'}, F.un ? 'Un seul clip, filmé debout' : 'Cinq ou six, dix au plus. L’appli les range par heure.'), el('input', {type: 'file', id: 'clipsB', accept: 'video/*', multiple: true, onchange(e){ const f = [...e.target.files]; e.target.value = ''; ajoute1(f); }}));
  depot.ondragover = e => { e.preventDefault(); depot.classList.add('sur'); }; depot.ondragleave = () => depot.classList.remove('sur'); depot.ondrop = e => { e.preventDefault(); depot.classList.remove('sur'); ajoute1([...e.dataTransfer.files]); };
  const bouge = (i, d) => { [L[i], L[i + d]] = [L[i + d], L[i]]; pageBrut(); }, pr = el('progress', {max: 1, value: 0}), av = el('div', {class: 'pile', hidden: true}, pr, el('div', {}, el('button', {onclick(){ BRUT.stop = true; }}, 'Arrêter')));
  const go = el('button', {class: 'fort gros', id: 'goB', disabled: !L.length, async onclick(){
    if (BRUT.marche || !L.length) return; BRUT.marche = true; BRUT.stop = false; go.disabled = true; av.hidden = false; pause();
    try { const Q = await monteBrut({f: BRUT.f, L, titre: BRUT.titre.trim(), nom: BRUT.nom || BRUT.titre, sous: BRUT.sous}, (t, k) => { info.textContent = t; pr.value = k; }), pl = BRUT.plan && PLAN.find(p => p.id === BRUT.plan), sansT = Q.sansT; delete Q.sansT; if (pl){ pl.pr = Q.id; avance(pl); gardePlan(); } BRUT.L = []; BRUT.titre = BRUT.nom = ''; BRUT.idee = BRUT.plan = null; BRUT.marche = false; await ouvre(Q); onglet('video'); toast(sansT ? 'Monté, mais les sous-titres n’ont pas marché ici.' : `Monté : ${Q.scenes.length} clip${Q.scenes.length > 1 ? 's' : ''}, ${Math.round(duree(Q))} secondes. Change l’ordre ou la durée si tu veux.`); return; }
    catch (e){ if (e.message !== 'stop') console.error(e); info.textContent = e.message === 'stop' ? 'Montage arrêté.' : 'Le montage n’a pas marché avec ces clips.'; } BRUT.marche = false; go.disabled = false; av.hidden = true; }}, 'Monter');
  const V = L.map((x, i) => { const v = el('video', {src: x.m.url + '#t=0.5', muted: true, playsInline: true, preload: 'metadata'}); return el('li', {}, v, el('div', {class: 'pile'}, el('b', {class: 'num'}, `${i + 1}. ${dureeTxt(x.m.el.duration)}`), el('span', {class: 'aide num'}, x.h ? new Date(x.h).toLocaleString('fr', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : ''), el('div', {class: 'ligne'}, el('button', {disabled: !i, 'aria-label': `Avancer le clip ${i + 1}`, onclick(){ bouge(i, -1); }}, '←'), el('button', {disabled: i === L.length - 1, 'aria-label': `Reculer le clip ${i + 1}`, onclick(){ bouge(i, 1); }}, '→'), el('button', {'aria-label': `Retirer le clip ${i + 1}`, onclick(){ L.splice(i, 1); pageBrut(); }}, 'Retirer')))); });
  B.replaceChildren(el('div', {}, el('button', {class: 'lien', onclick(){ BRUT.idee = BRUT.plan = null; BRUT.nom = ''; onglet('creer'); }}, '← Retour')), el('div', {class: 'carte pile'}, el('h2', {}, BRUT.nom || 'J’ai des clips'),
    BRUT.idee && el('div', {}, el('p', {}, BRUT.idee.q), el('ul', {class: 'regles2'}, BRUT.idee.plans.map(x => el('li', {}, x)))),
    el('div', {class: 'filtres', role: 'group', 'aria-label': 'Format'}, Object.entries(FORMATS_B).map(([k, f]) => el('button', {'aria-pressed': k === BRUT.f, onclick(){ BRUT.f = k; pageBrut(); }}, f.nom))), el('p', {class: 'aide'}, F.but), depot, info, L.length ? el('ol', {class: 'clipsB'}, V) : '',
    el('div', {class: 'deux'}, champ('Petit titre, 3 secondes au début', el('input', {id: 'titreB', value: BRUT.titre, placeholder: 'Lyon, 24 avril 2026', oninput(e){ BRUT.titre = e.target.value; }})), F.parle ? champ('Sous-titres', choix({non: 'Non', oui: 'Oui, écrits tout seuls'}, BRUT.sous, v => { BRUT.sous = v; })) : ''),
    av, el('div', {}, go), el('p', {class: 'aide'}, 'Demande l’accord des gens qu’on reconnaît. Pour un mineur, il faut celui des parents.')));
}
