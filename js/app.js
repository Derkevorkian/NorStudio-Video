/* INTERFACE : atelier vidéo, calendrier, thèmes, charte. Tout est gardé dans le navigateur. */
const $ = id => document.getElementById(id);
function el(tag, o = {}, ...k){
  const n = document.createElement(tag);
  for (const [a, v] of Object.entries(o)){ if (v == null || v === false) continue; if (a.startsWith('on')) n.addEventListener(a.slice(2), v); else if (a === 'class') n.className = v; else if (['value', 'checked', 'textContent', 'disabled'].includes(a)) n[a] = v; else n.setAttribute(a, v === true ? (a.startsWith('aria-') ? 'true' : '') : v); }
  n.append(...k.flat().filter(x => x != null && x !== false)); return n;
}
const store = {get(k, d){ try { return JSON.parse(localStorage.getItem('norv.' + k)) ?? d; } catch { return d; } }, set(k, v){ try { localStorage.setItem('norv.' + k, JSON.stringify(v)); return true; } catch { return false; } }};
let tt; function toast(txt, act, fn){ const t = $('toast'); t.replaceChildren(el('span', {}, txt), act ? el('button', {onclick(){ t.hidden = true; fn(); }}, act) : ''); t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, act ? 8000 : 4000); }

/* ---------- fichiers importés : gardés dans IndexedDB ---------- */
const M = new Map();
const base = new Promise(ok => { try { const r = indexedDB.open('norstudio-video', 1); r.onupgradeneeded = () => { r.result.createObjectStore('medias'); r.result.createObjectStore('polices'); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
async function idb(table, mode, fn){ const d = await base; if (!d) return null; return new Promise(ok => { try { const t = d.transaction(table, mode), r = fn(t.objectStore(table)); t.oncomplete = () => ok(r.result ?? null); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }); }
async function ouvreMedia(id, blob, o = {}){
  const m = {id, nom: o.nom || '', credit: o.credit || '', url: URL.createObjectURL(blob)}, ty = blob.type || '';
  const sonDe = async () => { try { return await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await blob.arrayBuffer()); } catch { return null; } };
  if (ty.startsWith('audio')){ m.kind = 'son'; m.buf = await sonDe(); if (!m.buf) throw new Error('Ce fichier son ne se lit pas. Essaie en MP3, M4A ou WAV.'); }
  else if (ty.startsWith('video')){
    const v = m.el = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = m.url;
    await new Promise((ok, ko) => { v.onloadeddata = ok; v.onerror = () => ko(0); setTimeout(() => ko(0), 20000); }).catch(() => { throw new Error('Ce clip ne se lit pas dans ce navigateur. Convertis-le en MP4 H.264. Sur iPhone : Réglages, Appareil photo, Formats, Le plus compatible.'); });
    if (!Number.isFinite(v.duration)){ await new Promise(ok => { v.ondurationchange = () => Number.isFinite(v.duration) && ok(); v.currentTime = 1e7; setTimeout(ok, 4000); }); v.ondurationchange = null; await new Promise(ok => { v.onseeked = ok; v.currentTime = 0; setTimeout(ok, 1500); }); v.onseeked = null; } /* une vidéo filmée dans le navigateur n'annonce pas sa durée */
    m.kind = 'video'; m.w = v.videoWidth; m.h = v.videoHeight; if (!m.w) throw new Error('Ce clip ne se lit pas dans ce navigateur. Convertis-le en MP4 H.264.'); if (o.leger) m.sonDe = sonDe; else if (blob.size < 4e8) m.buf = await sonDe();
  } else {
    const i = m.el = new Image(); i.src = m.url; try { await i.decode(); } catch { throw new Error('Cette image ne se lit pas. Essaie en JPG ou PNG.'); }
    m.kind = 'photo'; m.w = i.naturalWidth; m.h = i.naturalHeight;
  }
  M.set(id, m); return m;
}
async function importe(blob, o = {}){ const id = uid(), m = await ouvreMedia(id, blob, {nom: blob.name, ...o}); await idb('medias', 'readwrite', s => s.put({blob, nom: m.nom, credit: m.credit}, id)); return m; }
/* bibliothèque de photos : un gros fichier, chargé la première fois qu'une vidéo en a besoin */
const LOTS = {}, chargeLot = f => LOTS[f] ??= new Promise(ok => { const s = el('script', {src: `js/${f}.js`}); s.onload = () => ok(1); s.onerror = () => { delete LOTS[f]; ok(0); }; document.head.append(s); });
/* trois lots : on ne charge que celui de l'image demandée. BIBLIO donne le lot des images ajoutées ; les autres sont dans photos.js */
const bibliotheque = async () => { await Promise.all(['photos', 'photos2', 'clips', 'clipsns'].map(chargeLot)); return {...window.CLIPSNS, ...window.CLIPS, ...window.PHOTOS2, ...window.PHOTOS}; };
async function photoBiblio(k){ const id = 'ph:' + k; if (M.has(id)) return M.get(id); const lot = window.BIBLIO[k]?.[0] || 'photos'; await chargeLot(lot); const x = window[{photos: 'PHOTOS', photos2: 'PHOTOS2', clips: 'CLIPS', clipsns: 'CLIPSNS'}[lot]]?.[k]; if (!x) return null; const b = atob(x.d.slice(x.d.indexOf(',') + 1)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return ouvreMedia(id, new Blob([u], {type: x.d.slice(5, x.d.indexOf(';'))}), {nom: x.n, credit: x.c, leger: 1}); }
const idsDe = p => [...p.scenes.flatMap(s => [s.media, s.flash, s.audio, ...(s.medias || []), ...(s.plans || [])]), p.musique, p.voixOff].filter(Boolean);
async function chargeMedias(p){ for (const id of idsDe(p)) if (!M.has(id) && id.startsWith('ph:')) await photoBiblio(id.slice(3)).catch(() => {}); else if (!M.has(id)){ const r = await idb('medias', 'readonly', s => s.get(id)); if (r?.blob) await ouvreMedia(id, r.blob, r).catch(() => {}); } await prepSujets(idsDe(p), () => { if (p === P && !joue){ vignettes(); styles(); peins(); } }); }

/* ---------- mes photos et vidéos : gardées sur l'appareil, mises toutes seules dans les nouvelles vidéos ---------- */
/* x = {id, r: rayon, n: nom, c: crédit, l: 'Ville, date', v: 1 si vidéo, d: durée} */
let MIENNES = store.get('miennes', []);
const RAYONS = {mob: ['Mobilisations, militants', ['nsparis1', 'nsparis2', 'nsparis3', 'nsparis4', 'nsparis5', 'nslyon2', 'nslyon3', 'nsmarseille1', 'nsmarseille2', 'nsalfo1', 'nsalfo2', 'nsalfo3', 'nstorche', 'manif', 'drapeau', 'jeunesse', 'manifparis', 'marchela', 'filmfeu1', 'filmfeu2', 'filmtorche', 'filmhaut1', 'filmhaut2', 'filmtambour', 'filmdrapeaux', 'filmplace']], mem: ['24 avril, mémoire', ['memorial', 'flamme', 'file24', 'procession', 'manifparis', 'marchela', 'filmflamme', 'filmlanternes', 'filmbougies', 'filmmemorial']], autre: ['Autre : je choisis moi-même', []]};
window.mesVideos = () => MIENNES.filter(x => x.v && x.r !== 'autre' && x.d > .8);
/* chaque emploi d'une même vidéo montre un autre moment */
function moments(){ const ou = {}; return (id, dur) => { const x = MIENNES.find(m => m.id === id), libre = Math.max(0, (x?.d || 0) - dur), p = ou[id] ?? 0; ou[id] = p + Math.max(dur, 2.3); return libre ? +(p % libre).toFixed(2) : 0; }; }
function poseMienne(s, id, moment){ s.media = id; delete s.auto; if (MIENNES.find(m => m.id === id)?.v){ s.debut = moment(id, +s.dur); s.muet = true; s.auto = 1; } return s; }
/* à la place d'une photo d'ambiance seulement : une photo qui montre un fait précis (l'Assemblée, la cathédrale) reste */
function mesImages(p){
  /* les vidéos d'abord : elles bougent */
  const dans = r => MIENNES.filter(x => x.r === r).sort((a, b) => (b.v || 0) - (a.v || 0)), F = {mob: dans('mob'), mem: dans('mem')}; if (!F.mob.length && !F.mem.length) return;
  const n = {mob: 0, mem: 0}, moment = moments(), prend = id => { const k = String(id).slice(3), r = ['mob', 'mem'].find(r => F[r].length && RAYONS[r][1].includes(k)); return r ? F[r][n[r]++ % F[r].length].id : id; };
  for (const s of p.scenes){ if (s.type === 'voix' || TYPES[s.type].multi) continue; if (String(s.media).startsWith('ph:')){ const id = prend(s.media); if (id !== s.media) poseMienne(s, id, moment); }
    if (s.plans){ s.plans = [...new Set(s.plans.map(prend))].filter(x => x !== s.media); for (const id of s.plans) if (MIENNES.find(m => m.id === id)?.v) (s.departs ??= {})[id] = moment(id, 2); } }
}
/* modèle « Retour en images » : une scène par fichier, avec la ville et la date données dans Mes photos et vidéos */
function scenesRetour(){
  const L = MIENNES.filter(x => x.r !== 'autre').sort((a, b) => (b.v || 0) - (a.v || 0)).slice(0, 8), moment = moments(); if (!L.length) return null; const vus = new Set();
  return [poseMienne(S('accroche', {dur: 3, texte: '[Ce qu’on a dit *dans la rue*, en une phrase]'}), L[0].id, moment), ...L.map(x => { const [v, ...d] = String(x.l || '').split(','), neuf = v.trim() && !vus.has(x.l); vus.add(x.l); return poseMienne(neuf ? S('lieu', {dur: 2.5, titre: v.trim(), date: d.join(',').trim()}) : S('photo', {dur: 2, tag: '', texte: ''}), x.id, moment); }), S('appel', {dur: 3, titre: 'La prochaine fois, *viens*', texte: '[Date ou contact]'}), S('fin', {dur: 2.5})];
}
async function allege(f){ const i = await createImageBitmap(f), k = Math.min(1, 2160 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)); }
/* petite image d'une vidéo : la liste s'affiche sans rouvrir les gros fichiers */
async function vignetteVideo(m){ await caleVideo(m, Math.min(1, m.el.duration / 3)); const c = document.createElement('canvas'), k = 360 / Math.max(m.w, m.h); c.width = Math.round(m.w * k); c.height = Math.round(m.h * k); c.getContext('2d').drawImage(m.el, 0, 0, c.width, c.height); return new Promise(ok => c.toBlob(ok, 'image/jpeg', .8)); }
const estVideo = f => f.type.startsWith('video') || /\.(mp4|mov|m4v|webm)$/i.test(f.name);
async function ajouteMiennes(files, r, credit, lieu){
  const n = [0, 0], ko = []; let i = 0; for (const f of files){ $('nbMiennes').textContent = `Ajout ${++i} sur ${files.length}…`; const id = 'moi:' + uid(); try {
    const x = {id, r, n: f.name.replace(/\.[^.]+$/, ''), c: credit, l: lieu}; let rec;
    if (estVideo(f)){ const b = f.type.startsWith('video') ? f : new Blob([f], {type: 'video/mp4'}), m = await ouvreMedia(id, b, {nom: x.n, credit, leger: 1}); if (!isFinite(m.el.duration)) throw new Error('Durée illisible. Convertis ce clip en MP4.'); x.v = 1; x.d = +m.el.duration.toFixed(2); rec = {blob: b, nom: x.n, credit, leger: 1, vig: await vignetteVideo(m)}; }
    else { const b = await allege(f).catch(() => { throw new Error('Photo illisible. Essaie en JPG ou PNG.'); }); await ouvreMedia(id, b, {nom: x.n, credit}); rec = {blob: b, nom: x.n, credit}; }
    if (await idb('medias', 'readwrite', s => s.put(rec, id)) == null) throw new Error('Le navigateur n’a pas pu le garder. Libère de la place ou quitte la navigation privée.'); MIENNES.push(x); n[x.v ? 1 : 0]++;
  } catch (e){ M.delete(id); ko.push(`${f.name} : ${e.message}`); } }
  store.set('miennes', MIENNES); await miennes(); $('koMiennes').textContent = ko.join('\n'); toast([n[1] && `${n[1]} vidéo${n[1] > 1 ? 's ajoutées' : ' ajoutée'}`, n[0] && `${n[0]} photo${n[0] > 1 ? 's ajoutées' : ' ajoutée'}`, ko.length && `${ko.length} fichier${ko.length > 1 ? 's refusés' : ' refusé'}`].filter(Boolean).join('. '));
}
async function mienne(x){ if (!M.has(x.id)){ const r = await idb('medias', 'readonly', s => s.get(x.id)); if (r?.blob) await ouvreMedia(x.id, r.blob, r).catch(() => {}); } return M.get(x.id); }
const VIG = new Map(); async function vigDe(x){ if (VIG.has(x.id)) return VIG.get(x.id); const r = await idb('medias', 'readonly', s => s.get(x.id)), u = r?.vig || r?.blob ? URL.createObjectURL(r.vig || r.blob) : null; if (u) VIG.set(x.id, u); return u; }
const dureeTxt = d => `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, '0')}`;
async function miennes(){
  const g = $('miennes'); if (!g) return; const L = []; for (const x of MIENNES){ const u = await vigDe(x); if (u) L.push([x, u]); } const sauve = () => store.set('miennes', MIENNES);
  g.replaceChildren(...L.map(([x, u]) => el('div', {class: 'mienne'}, el('div', {class: 'mi'}, el('img', {src: u, alt: x.n}), x.v && el('span', {class: 'num'}, 'Vidéo ' + dureeTxt(x.d))), el('select', {'aria-label': 'Rayon de ' + x.n, onchange(e){ x.r = e.target.value; sauve(); }}, ...Object.entries(RAYONS).map(([k, r]) => { const o = el('option', {value: k}, r[0]); o.selected = k === x.r; return o; })), el('input', {value: x.l || '', placeholder: 'Ville, date', 'aria-label': 'Ville et date de ' + x.n, onchange(e){ x.l = e.target.value.trim(); sauve(); }}), el('button', {onclick(){ const i = MIENNES.indexOf(x); MIENNES.splice(i, 1); sauve(); miennes(); toast(x.v ? 'Vidéo retirée' : 'Photo retirée', 'Annuler', () => { MIENNES.splice(i, 0, x); sauve(); miennes(); }); }}, 'Retirer'))));
  const v = L.filter(([x]) => x.v).length, p = L.length - v; $('nbMiennes').textContent = L.length ? [v && `${v} vidéo${v > 1 ? 's' : ''}`, p && `${p} photo${p > 1 ? 's' : ''}`].filter(Boolean).join(' et ') + ' sur cet appareil.' : 'Rien pour l’instant.';
}

/* ---------- état ---------- */
let PL = store.get('projets', []).filter(p => p?.scenes?.length), P, cur = 0, T = 0, joue = null, occupe = false, plein = false;
let PERSO = store.get('themes', []).map(t => MODELES[t.m] ? t : {...t, m: 'actu'}), PLAN = store.get('plan', null);
/* un titre corrigé dans buzz.js se corrige aussi dans le calendrier déjà enregistré */
PLAN?.forEach(p => { const b = p.b && BUZZ_DE(p.b); if (b && !p.pr) p.t = b.t; });
/* vidéos écrites avec Claude et rangées ici : elles vivent à côté des vidéos prêtes */
function chargeCrees(){ for (let i = BUZZ.length; i--;) if (BUZZ[i].cree != null) BUZZ.splice(i, 1); store.get('crees', []).forEach(b => { if (b?.s?.every(s => TYPES[s.type])){ BUZZ.push(b); if (b.bcl) window.BOUCLES[b.id] = b.bcl; } }); }
chargeCrees();
const tousThemes = () => [...PERSO, ...THEMES];
Object.assign(CH, store.get('charte', {})); CH.couleurs = {...window.CHARTE_DEFAUT.couleurs, ...CH.couleurs};
let ts; function garde(){ clearTimeout(ts); ts = setTimeout(gardeVite, 300); }
function gardeVite(){ clearTimeout(ts); P.maj = Date.now(); if (!store.set('projets', PL) && !plein){ plein = true; toast('La mémoire du navigateur est pleine : fais une sauvegarde dans l’onglet Charte.'); } }
addEventListener('pagehide', () => P && gardeVite());

/* ---------- aperçu ---------- */
const cx = $('cv').getContext('2d', {alpha: false}), mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function peins(){
  dessine(cx, P, T, M, true); if ($('zones').checked) reperes(cx);
  const D = duree(P); $('barre').max = D; $('barre').value = T; $('chrono').textContent = `${mm(T)} / ${mm(D)}`;
}
let vaTok = 0;
async function va(t){ const k = ++vaTok; T = clamp(t, 0, Math.max(0, duree(P) - .01)); const {i, u} = ou(P, T), x = plan(styleDe(P, P.scenes[i]), P.scenes[i], u, M); if (x.m?.kind === 'video') await caleVideo(x.m, x.s); if (k === vaTok && !joue) peins(); }
function pause(){ if (!joue) return; if (P.voixIA) taitIA(); cancelAnimationFrame(joue.raf); try { joue.src?.stop(); } catch {} joue = null; M.forEach(m => m.kind === 'video' && m.el.pause()); $('lire').textContent = 'Lire'; }
let AC;
async function lire(){
  if (joue || occupe) return pause(); const J = joue = {}; $('lire').textContent = 'Son…'; if (T >= duree(P) - .1) T = 0;
  const buf = await mixe(P, M).catch(() => null); if (joue !== J) return; $('lire').textContent = 'Pause';
  if (buf) try { AC ??= new AudioContext(); AC.resume(); J.src = AC.createBufferSource(); J.src.buffer = buf; J.src.connect(AC.destination); J.src.start(0, T); } catch {}
  const t0 = performance.now() - T * 1000;
  const pas = () => {
    if (joue !== J) return; T = (performance.now() - t0) / 1000; const D = duree(P); if (T >= D){ T = D - .01; pause(); peins(); return; }
    const {i, u} = ou(P, T); suis(P, P.scenes[i], u, M); if (P.voixIA && !aVoix(P) && J.vi !== i){ J.vi = i; parleIA(P.scenes[i]); }
    peins(); J.raf = requestAnimationFrame(pas);
  }; pas();
}
$('lire').onclick = $('cv').onclick = lire;
$('barre').oninput = e => { pause(); const t = +e.target.value; va(t); const {i} = ou(P, t); if (i !== cur){ cur = i; marque(); formScene(); } };
$('zones').onchange = () => joue || peins();
/* sous-titres : oui, mots forts seulement (style Discours), ou aucun */
const etatSous = p => p.sous === false ? 'non' : p.forts && p.style === 'discours' ? 'forts' : 'oui';
const boutonsSous = (p, fn) => el('div', {class: 'choixS', role: 'group', 'aria-label': 'Sous-titres'}, el('b', {}, 'Sous-titres'), el('div', {class: 'filtres'}, [['oui', 'Oui'], ...(p.style === 'discours' ? [['forts', 'Mots forts']] : []), ['non', 'Non']].map(([k, n]) => el('button', {'aria-pressed': etatSous(p) === k, onclick(){ fn(k); }}, n))));
const peinsSous = () => $('sousT').replaceChildren(...(P.scenes.some(s => (s.voix || '').trim()) ? [boutonsSous(P, poseSousT)] : []));
function poseSousT(v){ P.sous = v !== 'non'; P.forts = v === 'forts'; /* les sous-titres du discours demandent plus de temps que le texte à l'écran */
  if (!P.voixOff) P.scenes.forEach(s => { if (s.mots) return; if (P.sous && s.voix && s.type !== 'fin' && conseil(s) > s.dur){ s.durSans ??= s.dur; s.dur = conseil(s); } else if (!P.sous && s.durSans){ s.dur = s.durSans; delete s.durSans; } }); modifie(true); }
const debutDe = i => P.scenes.slice(0, i).reduce((s, x) => s + +x.dur, 0);
/* instant où tous les textes de la scène sont apparus */
const pose = (i, p = P) => p.scenes.slice(0, i).reduce((s, x) => s + +x.dur, 0) + p.scenes[i].dur * .72;

/* ---------- vignettes ---------- */
const grand = document.createElement('canvas'); grand.width = W; grand.height = H; const gx = grand.getContext('2d', {alpha: false});
function reduit(cv, p, t){ dessine(gx, p, t, M, true); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(grand, 0, 0, cv.width, cv.height); }
let tv; function vignettes(){ clearTimeout(tv); tv = setTimeout(() => { [...$('bande').querySelectorAll('canvas')].forEach((c, i) => P.scenes[i] && reduit(c, P, pose(i))); }, 200); }
function bande(){
  $('bande').replaceChildren(...P.scenes.map((s, i) => el('button', {class: 'vig', 'aria-pressed': i === cur, onclick(){ choisis(i); }}, el('canvas', {width: 184, height: 328}), `${i + 1}. ${TYPES[s.type].nom}`, el('small', {class: 'num'}, `${s.dur} s`))),
    el('button', {style: 'flex:0 0 92px;height:164px;align-self:flex-start', onclick(){ ajouteScene(); }}, 'Ajouter une scène'));
  vignettes();
}
function marque(){ [...$('bande').querySelectorAll('.vig')].forEach((b, i) => b.setAttribute('aria-pressed', i === cur)); }
function choisis(i){ pause(); cur = clamp(i, 0, P.scenes.length - 1); marque(); formScene(); va(pose(cur)); }
function modifie(tout){ garde(); vignettes(); compteLeg(); styles(); controle(); if (tout){ bande(); formScene(); } if (!joue) va(pose(cur)); }

/* ---------- styles ---------- */
/* les versions proposées, plus celle dans laquelle la vidéo a été faite si c'en est une autre */
const VERSIONS = ['mixte', 'choc', 'mixteJ', 'affiche', 'typo', 'rouge', 'mixteR', 'generations', 'foule', 'discours', 'tranchant', 'decoupe', 'projecteur', 'affiches', 'pellicule', 'censure', 'terrain', 'communique', 'flambeaux', 'appel', 'vif', 'soleil', 'defile', 'mMix', 'mEnq', 'mExp', 'mRec', 'mRep', 'atlas', 'edit', 'manifeste', 'heros', 'degrade', 'portail', 'une', 'riso', 'tapis', 'rubans'], versions = () => [...new Set([P.st0 || (P.style0 ??= P.style || 'affiche'), ...VERSIONS, P.style0 ??= P.style || 'affiche', P.style || 'affiche'])].filter(k => STYLES[k] && !(k === 'mixteR' && P.st0 === 'rouge' && P.style !== k)).map(k => [k, STYLES[k]]);
const FAVORIS = ['mixte', 'choc', 'mixteJ', 'rouge', 'mixteR', 'generations', 'foule', 'typo', 'tranchant', 'affiches'], PARLE = p => p.scenes.some(s => s.mots?.length || s.type === 'clip' && (s.voix || '').trim()); let TOUS = false, PARSCENE = false, PLUS_S = false;
/* huit styles suffisent d'habitude ; les autres attendent derrière un bouton */
const montres = () => { const V = versions(); if (TOUS) return V; const F = new Set([P.st0, ...(PARLE(P) ? ['discours'] : []), ...FAVORIS].filter(Boolean)), L = V.filter(([k]) => F.has(k)).sort((a, b) => [...F].indexOf(a[0]) - [...F].indexOf(b[0])).slice(0, 10); if (!L.some(([k]) => k === (P.style || 'affiche'))) L.unshift([P.style, STYLES[P.style]]); return L; };
$('tousStyles').onclick = () => { TOUS = !TOUS; styles(true); };
/* un style choisi ici vaut pour toute la vidéo */
function poseStyle(k){
  const S0 = P.scenes.map(s => s.st), p = P, av = P.style; if (STYLES[k].mixte && !P.st0 && !STYLES[P.style]?.esth) P.st0 = P.style || 'affiche'; P.style = k; P.scenes.forEach(s => delete s.st); CACHE.clear(); styles(true); modifie(true);
  if (S0.some(Boolean)) toast(`${STYLES[k].nom} posé sur toute la vidéo`, 'Annuler', () => { p.scenes.forEach((s, i) => { if (S0[i]) s.st = S0[i]; }); p.style = av; if (p === P){ CACHE.clear(); styles(true); modifie(true); } else garde(); });
}
/* début face caméra, fin en boucle */
function debutFin(){
  const f = P.scenes[0]?.face, b = P.scenes.at(-1)?.boucle;
  $('debutFin').replaceChildren(...(P.dossier || P.voixPh || !P.scenes.some(s => s.audio || s.type === 'clip' && !s.muet) ? [el('button', {class: 'rec', onclick: direMoi}, aVoix(P) ? 'Changer la voix' : 'Ajouter une voix')] : [])); $('debutFin2').replaceChildren(el('button', {onclick(){ if (f){ const s = P.scenes.shift(); cur = 0; modifie(true); toast('Début face caméra retiré', 'Annuler', () => { P.scenes.unshift(s); cur = 0; modifie(true); }); } else filmeMoi(); }}, f ? 'Retirer mon début face caméra' : 'Commencer par moi, 2 secondes'), el('button', {onclick(){ if (b) P.scenes.pop(); else boucle(P); cur = b ? Math.min(cur, P.scenes.length - 1) : P.scenes.length - 1; modifie(true); if (P.scenes.at(-1).boucle) chargeMedias(P).then(() => modifie(true)); }}, b ? 'Retirer la fin en boucle' : 'Finir en boucle'));
  $('couleurs').replaceChildren(...(STYLES[P.style]?.mix ? [el('button', {onclick(){ P.mel = (P.mel || 0) + 1; const S0 = P.scenes.map(s => s.st); P.scenes.forEach(s => delete s.st); CACHE.clear(); modifie(true); S0.some(Boolean) && toast('Nouveau mélange', 'Annuler', () => { P.scenes.forEach((s, i) => { if (S0[i]) s.st = S0[i]; }); P.mel--; modifie(true); }); }}, 'Mélanger autrement')] : []), ...(STYLES[P.style]?.teintes || []).map((x, k) => el('button', {'aria-pressed': (P.teinte || 0) === k, style: `border-left:18px solid ${x[0]}`, onclick(){ P.teinte = k; modifie(); }}, x[3])));
}
function poseMoi(m){ const d = Number.isFinite(m.el.duration) ? m.el.duration : 2; P.scenes.unshift(S('clip', {dur: clamp(Math.round(d * 10) / 10, 1, 4), titre: '', media: m.id, face: 1})); cur = 0; $('dlg').close(); modifie(true); toast('Ton début est posé. La suite n’a pas bougé.'); }
function filmeMoi(){
  let flux, R0; const p1 = (P.scenes[0].texte || P.scenes[0].titre || '').replace(/\*/g, ''), v = el('video', {muted: true, autoplay: true, playsInline: true, style: 'width:min(190px,42vw);aspect-ratio:9/16;object-fit:cover;background:#000;transform:scaleX(-1);display:block'}), et = el('p', {class: 'prompt', 'aria-live': 'polite'}, 'Regarde l’objectif. Une seule phrase.'); v.muted = true;
  const ferme = () => { try { if (R0?.state === 'recording'){ R0.onstop = null; R0.stop(); } } catch {} flux?.getTracks().forEach(t => t.stop()); flux = null; };
  const b = el('button', {class: 'fort', async onclick(){
    b.disabled = true; try { flux ??= await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user', width: {ideal: 1080}, height: {ideal: 1920}}, audio: true}); v.srcObject = flux; await v.play().catch(() => {}); } catch { b.disabled = false; et.textContent = 'La caméra est refusée ici. Filme-toi avec ton téléphone, puis importe la vidéo.'; return; }
    for (const n of [3, 2, 1]){ et.textContent = String(n); await new Promise(r => setTimeout(r, 700)); if (!flux) return; }
    const K = [], ty = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x)); R0 = new MediaRecorder(flux, {...(ty ? {mimeType: ty} : {}), videoBitsPerSecond: 8e6}); R0.ondataavailable = e => e.data.size && K.push(e.data); et.textContent = 'Parle'; R0.start(); await new Promise(r => setTimeout(r, +du.value * 1000 + 150)); if (!flux) return; await new Promise(ok => { R0.onstop = ok; R0.stop(); }); ferme(); et.textContent = 'Je pose ta vidéo…';
    try { const m = await importe(new Blob(K, {type: (R0.mimeType || 'video/webm').split(';')[0]}), {nom: 'Moi, face caméra'}); if (!Number.isFinite(m.el.duration)) await new Promise(ok => { m.el.ondurationchange = () => Number.isFinite(m.el.duration) && ok(); m.el.currentTime = 1e7; setTimeout(ok, 2500); }); m.el.currentTime = 0; poseMoi(m); } catch (e){ et.textContent = e.message || 'La vidéo n’a pas marché. Réessaie.'; b.disabled = false; }
  }}, 'Me filmer'), du = choix({2: '2 secondes', 3: '3 secondes'}, 2, () => {});
  ouvreDlg('Commencer par moi', el('p', {}, 'Tu parles face caméra, puis les images arrivent. Cela marche avec toutes les vidéos.'), v, et, p1 && el('p', {class: 'aide'}, `Tu peux dire : « ${p1} »`), champ('Durée', du), el('div', {class: 'ligne'}, b, fichier('Importer une vidéo de moi', 'video/*', async f => { const m = await importe(f); if (m.kind !== 'video') throw new Error('Choisis une vidéo.'); poseMoi(m); }))); $('dlg').addEventListener('close', ferme, {once: true});
}
let tst; function styles(refait){
  debutFin(); peinsSous(); const B = $('styles'), L = montres(), cle = P.id + L.map(x => x[0]).join(); B.classList.toggle('tous', TOUS); $('tousStyles').textContent = TOUS ? 'Moins de styles' : `Tous les styles (${versions().length})`; $('tousStyles').setAttribute('aria-expanded', TOUS);
  if (refait || B.dataset.p !== cle) B.dataset.p = cle, B.replaceChildren(...L.map(([k, s]) => el('button', {class: 'vig', title: s.but, 'aria-pressed': (P.style || 'affiche') === k, onclick(){ poseStyle(k); }}, el('canvas', {width: 184, height: 328}), s.nom)));
  clearTimeout(tst); tst = setTimeout(() => { const c = [...B.querySelectorAll('canvas')], i = Math.min(cur, P.scenes.length - 1); L.forEach(([k], j) => c[j] && reduit(c[j], {...P, style: k}, pose(i))); }, 260);
}

/* ---------- éditeur de scène ---------- */
let nid = 0;
function champ(nom, input, aide){ const id = 'c' + ++nid; input.id = id; return el('div', {}, el('label', {for: id}, nom), input, aide && el('p', {class: 'aide'}, aide)); }
function choix(liste, v, fn){ return el('select', {onchange: e => fn(e.target.value)}, Object.entries(liste).map(([k, n]) => { const o = el('option', {value: k}, n); o.selected = k === String(v); return o; })); }
function glisse(v, min, max, fn, pas = 1){ return el('input', {type: 'range', min, max, step: pas, value: v, oninput: e => fn(+e.target.value)}); }
function fichier(txt, accept, fn, multiple){ return el('label', {class: 'btn'}, txt, el('input', {type: 'file', accept, multiple, onchange: async e => { const F = [...e.target.files]; e.target.value = ''; if (!F.length) return; toast('Lecture du fichier…'); try { for (const f of F) await fn(f); $('toast').hidden = true; } catch (x){ toast(x.message || 'Ce fichier ne se lit pas.'); } }})); }
/* le style de cette scène seulement, en images */
let trT; function bandeTranches(s){
  const p = P, vu = styleDe(P, s), L = TRANCHES.filter(k => k !== 'd_donnees' || ['chiffre', 'date'].includes(s.type)), B = el('div', {class: 'bande'}, L.map(k => el('button', {class: 'vig', title: STYLES[k].but, 'aria-pressed': vu === k, onclick(){ s.st = k; CACHE.clear(); modifie(true); }}, el('canvas', {width: 184, height: 328}), STYLES[k].nom)));
  clearTimeout(trT); trT = setTimeout(() => { if (p !== P || !B.isConnected) return; const i = P.scenes.indexOf(s); if (i < 0) return; const C = [...B.querySelectorAll('canvas')], t = pose(i); let j = 0; const un = () => { if (p !== P || !B.isConnected || j >= L.length) return; reduit(C[j], {...P, scenes: P.scenes.map(z => z === s ? {...s, st: L[j]} : z)}, t); j++; setTimeout(un); }; un(); }, 420);
  return el('div', {}, B, s.st && el('div', {class: 'ligne'}, el('button', {onclick(){ delete s.st; CACHE.clear(); modifie(true); }}, 'Revenir au choix automatique')));
}
function formScene(){
  const s = P.scenes[cur], ty = TYPES[s.type], m = s.media && M.get(s.media), n = P.scenes.length;
  const poseMedia = md => { s.media = md.id; delete s.auto; delete s.muet; if (md.kind === 'video'){ s.debut = 0; if (s.type === 'clip') s.dur = Math.max(1, Math.round(Math.min(md.el.duration, 60) * 2) / 2); } modifie(true); };
  const deplace = d => { const j = cur + d; [P.scenes[cur], P.scenes[j]] = [P.scenes[j], P.scenes[cur]]; cur = j; modifie(true); };
  const photosMulti = () => { s.medias ??= []; const [mi, ma] = ty.multi; return el('div', {class: 'pile'}, el('div', {class: 'photos petites'}, s.medias.map((id, j) => el('div', {class: 'pv'}, M.get(id)?.url ? el('img', {src: M.get(id).url, alt: `Photo ${j + 1}`}) : 'Fichier introuvable', el('div', {class: 'ligne'}, el('button', {disabled: j === 0, 'aria-label': 'Avancer cette photo', onclick(){ [s.medias[j - 1], s.medias[j]] = [s.medias[j], s.medias[j - 1]]; modifie(true); }}, '←'), el('button', {'aria-label': 'Retirer cette photo', onclick(){ s.medias.splice(j, 1); modifie(true); }}, '×'))))),
    el('div', {class: 'ligne'}, fichier(`Ajouter des photos (${s.medias.length} sur ${ma})`, 'image/*', async f => { if (s.medias.length < ma){ const x = await importe(f); if (x.kind === 'photo') s.medias.push(x.id); modifie(true); } }, true), el('button', {disabled: s.medias.length >= ma, onclick(){ cherchePhoto(x => { s.medias.push(x.id); modifie(true); }, (s.q || '').split('\n')[s.medias.length] || s.q); }}, 'Mes images ou photo libre'))); };
  const Q = [], q = (...x) => (Q.push(...x.filter(Boolean)), null);
  $('scene').replaceChildren(...[
    el('div', {class: 'ligne'}, el('h2', {style: 'flex:1'}, `Scène ${cur + 1}${TEMPS_D[s.part] ? ' : ' + TEMPS_D[s.part].toLowerCase() : ''}`),
      el('button', {disabled: cur === 0, onclick(){ deplace(-1); }, 'aria-label': 'Avancer cette scène'}, '←'), el('button', {disabled: cur === n - 1, onclick(){ deplace(1); }, 'aria-label': 'Reculer cette scène'}, '→'),
      el('button', {disabled: n === 1, onclick(){ const i = cur, p = P; P.scenes.splice(i, 1); cur = Math.min(i, P.scenes.length - 1); modifie(true); toast('Scène supprimée', 'Annuler', () => { p.scenes.splice(i, 0, s); if (p === P){ cur = i; modifie(true); } else garde(); }); }}, 'Supprimer')),
    q(el('div', {class: 'deux'},
      champ('Type', choix(Object.fromEntries(Object.entries(TYPES).filter(([k]) => k !== 'quiz' || s.type === k).map(([k, t]) => [k, t.nom])), s.type, v => { s.type = v; modifie(true); })),
      champ('Fond sans photo', choix({noir: 'Noir', jaune: 'Accent (jaune)', blanc: 'Blanc', rouge: 'Alerte (rouge)'}, s.fond, v => { s.fond = v; modifie(); }))),
    el('div', {class: 'ligne'}, el('button', {onclick(){ P.scenes.splice(cur + 1, 0, structuredClone(s)); cur++; modifie(true); }}, 'Dupliquer la scène'),
    !['fin', 'carte'].includes(s.type) && el('button', {'aria-expanded': PARSCENE, onclick(){ PARSCENE = !PARSCENE; formScene(); }}, PARSCENE ? 'Fermer le style de cette scène' : 'Changer le style de cette scène')),
    PARSCENE && P.style !== 'discours' && !['fin', 'carte'].includes(s.type) && bandeTranches(s),
    PARSCENE && P.style === 'discours' && !['fin', 'carte'].includes(s.type) && el('div', {class: 'deux'}, champ('Décor', choix({'': 'Automatique', ...MISES}, s.mise || '', v => { if (v) s.mise = v; else delete s.mise; modifie(); })), champ('Mot fort', el('input', {value: s.cle || '', placeholder: 'Choisi tout seul', oninput(e){ s.cle = e.target.value; modifie(); }}), 'Un mot que la personne dit dans cette scène.'))),
    ...ty.champs.map(([k, nom, genre, aide]) => champ(nom, genre === 'ligne' ? el('input', {value: s[k] || '', oninput(e){ s[k] = e.target.value; modifie(); }}) : el('textarea', {value: s[k] || '', rows: genre === 'liste' ? 5 : 2, oninput(e){ s[k] = e.target.value; modifie(); }}), aide)),
    ty.multi ? photosMulti() : el('div', {class: 'ligne'}, fichier(m ? 'Changer la photo ou le clip' : 'Photo ou clip', 'image/*,video/*', async f => poseMedia(await importe(f))), el('button', {onclick(){ cherchePhoto(poseMedia, s.q); }}, 'Mes images ou photo libre'), s.media && el('button', {onclick(){ delete s.media; modifie(true); }}, 'Retirer')),
    q(
    m && champ('Crédit photo, ajouté à la légende', el('input', {value: m.credit, oninput(e){ m.credit = e.target.value; compteLeg(); }, async onchange(){ const r = await idb('medias', 'readonly', t => t.get(m.id)); if (r) idb('medias', 'readwrite', t => t.put({...r, credit: m.credit}, m.id)); }})),
    (alterne(STYLES[P.style]) || STYLES[P.style]?.esth || s.st) && m && (P.style === 'discours' || !['clip', 'voix'].includes(s.type)) && el('div', {}, el('h3', {style: 'margin-bottom:8px'}, 'Autres images de cette scène'), el('div', {class: 'photos petites'}, (s.plans || []).map((id, j) => el('div', {class: 'pv'}, M.get(id)?.url ? el(M.get(id).kind === 'video' ? 'video' : 'img', {src: M.get(id).url, muted: true, 'aria-label': M.get(id).nom || `Image ${j + 2}`, ...(M.get(id).kind === 'video' ? {} : {alt: M.get(id).nom || `Image ${j + 2}`})}) : 'Fichier introuvable', el('div', {class: 'ligne'}, el('button', {'aria-label': 'Retirer cette image', onclick(){ s.plans.splice(j, 1); modifie(true); }}, '×'))))), el('div', {class: 'ligne'}, fichier('Ajouter une photo ou une vidéo', 'image/*,video/*', async f => { const x = await importe(f); if (x.kind !== 'son') (s.plans ??= []).push(x.id); modifie(true); }, true), el('button', {onclick(){ cherchePhoto(x => { (s.plans ??= []).push(x.id); modifie(true); }, s.q); }}, 'Mes images ou photo libre'))),
    m && el('div', {class: 'deux'}, champ('Cadrage gauche, droite', glisse(s.cx ?? 50, 0, 100, v => { s.cx = v; modifie(); })), champ('Cadrage haut, bas', glisse(s.cy ?? 40, 0, 100, v => { s.cy = v; modifie(); }))),
    m?.kind === 'video' && el('div', {class: 'deux'}, champ('Le clip commence à (secondes)', el('input', {type: 'number', min: 0, step: .1, value: s.debut || 0, onchange(e){ s.debut = clamp(+e.target.value || 0, 0, Math.max(0, m.el.duration - .5)); modifie(); }})), el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: !!s.muet, onchange(e){ s.muet = e.target.checked; garde(); }}), 'Couper le son du clip')),
    m?.kind === 'video' && alterne(STYLES[P.style]) && !['clip', 'voix'].includes(s.type) && el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: !!s.auto, onchange(e){ if (e.target.checked) s.auto = 1; else delete s.auto; modifie(); }}), 'Changer de moment chaque seconde'),
    m?.kind === 'video' && el('div', {class: 'deux'}, champ('Zoom', glisse(s.zoom || 1, 1, 2, v => { s.zoom = v; modifie(); }, .02)), el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: !!s.entier, onchange(e){ s.entier = e.target.checked; modifie(); }}), 'Montrer le clip entier, fond flou')),
    m?.kind === 'video' && P.scenes.filter(x => x.media === s.media).length > 1 && el('div', {}, el('button', {onclick(){ P.scenes.forEach(x => { if (x.media === s.media){ x.cx = s.cx; x.cy = s.cy; x.entier = s.entier; } }); modifie(); toast('Cadrage appliqué à tous les plans'); }}, 'Même cadrage sur tous les plans de cette vidéo'))),
    champ('Texte dit, affiché en sous-titres', el('textarea', {value: s.voix || '', rows: 3, oninput(e){ s.voix = e.target.value; recale(s); modifie(); }}), s.type === 'fin' ? 'Pas de sous-titres sur la signature.' : null),
    q(s.flash && el('div', {}, el('button', {onclick(){ s.dur = Math.max(1, +(s.dur - OUV).toFixed(2)); delete s.flash; delete s.flashDe; modifie(true); }}, 'Retirer la vidéo d’ouverture (0,7 s)'))),
    el('div', {class: 'ligne'}, el('div', {style: 'width:9em'}, champ('Durée (secondes)', el('input', {type: 'number', min: 1, max: 60, step: .5, value: s.dur, onchange(e){ s.dur = clamp(+e.target.value || 1, 1, 60); modifie(true); }}))), el('button', {style: 'align-self:flex-end', onclick(){ s.dur = conseil(s); modifie(true); }}, 'Caler sur le texte')),
    el('details', {class: 'plusS', open: PLUS_S || PARSCENE, ontoggle(e){ PLUS_S = e.target.open; }}, el('summary', {}, 'Plus de réglages'), el('div', {class: 'pile'}, ...Q))].filter(Boolean));
}
/* sous-titres corrigés à la main : on garde les temps si le nombre de mots n'a pas changé */
function recale(s){
  if (!s.mots?.length) return; const w = typo(s.voix).split(/[ \t\n]+/).filter(Boolean); if (w.length === s.mots.length){ w.forEach((x, i) => { s.mots[i][2] = x; }); return; }
  if (!w.length){ delete s.mots; return; } const a = s.mots[0][0], b = s.mots.at(-1)[1], tot = w.reduce((n, x) => n + x.length + 2, 0); let k = 0; s.mots = w.map(x => { const d = a + k / tot * (b - a); k += x.length + 2; return [d, a + k / tot * (b - a), x]; });
}
function ajouteScene(){
  ouvreDlg('Ajouter une scène', el('div', {class: 'grille'}, Object.entries(TYPES).filter(([k]) => k !== 'quiz').map(([k, t]) => el('button', {class: 'mod', onclick(){ $('dlg').close(); const i = P.scenes.at(-1).type === 'fin' ? Math.min(cur + 1, P.scenes.length - 1) : cur + 1; P.scenes.splice(i, 0, S(k)); cur = i; modifie(true); }}, el('b', {}, t.nom), t.multi ? 'Plusieurs photos' : t.media ? 'Une vidéo filmée' : t.photo ? 'Une photo, un texte' : t.champs.map(c => c[1]).slice(0, 2).join(', ').toLowerCase()))));
}

/* ---------- contrôle avant export ---------- */
const BLANC = /\[[^\]]*\]/;
function manques(p){
  const L = [], b = (i, x) => L.push({i, x, b: true}), c = (i, x) => L.push({i, x});
  p.scenes.forEach((s, i) => {
    const t = TYPES[s.type]; for (const [k, nom] of t.champs) if (k === 'source'){ if (BLANC.test(s[k] || '')) c(i, 'source à noter pour la légende'); } else if (BLANC.test(s[k] || '')) b(i, `${nom} à remplir`);
    if (BLANC.test(s.voix || '')) b(i, 'texte dit à remplir');
    if (t.multi){ const n = (s.medias || []).filter(x => M.has(x)).length; if (n < t.multi[0]) b(i, `${t.multi[0] - n} photo${t.multi[0] - n > 1 ? 's' : ''} à ajouter`); else if (s.type === 'diapo' && s.items && lignes(s.items).length !== n) c(i, `${n} photos pour ${lignes(s.items).length} textes`); }
    if (t.photo && !s.media) b(i, 'photo à ajouter'); if (s.audio && !M.has(s.audio)) b(i, 'son introuvable, à importer de nouveau');
    if (s.media && !M.has(s.media)) b(i, s.media.startsWith('ph:') ? 'photo en cours de chargement, ou à remplacer' : 'fichier introuvable, à importer de nouveau'); else if (t.media && !s.media) b(i, 'clip à ajouter'); else if (s.veutPhoto && !s.media) c(i, 'une photo serait mieux');
    nomsEtrangers([...t.champs.map(([k]) => k === 'source' ? '' : s[k]), s.voix].join(' ')).forEach(([e, n]) => c(i, `écris « ${n} » plutôt que « ${e} »`));
    if (s.type === 'accroche' && compteMots(s.texte) > 12) c(i, 'accroche longue, vise 12 mots');
    if (p.sous && !s.mots && s.voix && compteMots(s.voix) / s.dur > 3.2) c(i, 'trop de texte à dire pour cette durée');
  });
  if (p.voixIA && !aVoix(p)) c(0, 'voix de brouillon : elle ne sera pas dans la vidéo, enregistre une vraie voix');
  if (p.modele === 'brut'){ c(0, 'vérifie que les gens qu’on reconnaît sont d’accord'); return L; }
  if (p.scenes[0].dur > 4 && p.scenes[0].type !== 'rafale') c(0, 'première scène longue, vise 3 secondes');
  if (p.scenes.some(s => /quiz/.test(s.type))) c(0, 'un quiz ne va plus avec la ligne du compte'); const D = duree(p); if (D < 15 && !p.b && !p.court) c(0, 'vidéo courte, vise 30 à 60 secondes'); if (D > 180) c(0, 'plus de 3 minutes : Instagram ne la recommandera pas aux non-abonnés'); return L;
}
function controle(){
  const L = manques(P); if (P.valider) L.push({i: Math.max(0, P.scenes.findIndex(s => /exige|refus|demand|appel/i.test((s.texte || '') + (s.voix || '')))), x: 'les phrases de position sont à valider par le bureau'}); if (P.verif) L.push({i: 0, x: 'relis chaque fait dans sa source avant de mettre en ligne'}); const b = L.filter(x => x.b).length; $('illustrer').hidden = !aIllustrer(P).length; $('export').textContent = b ? 'Créer un brouillon MP4' : 'Créer la vidéo MP4';
  $('controle').replaceChildren(el('details', {class: 'carte', open: controle.ouvert ?? b > 0}, el('summary', {onclick(e){ controle.ouvert = !e.target.closest('details').open; }}, b ? `${b} blanc${b > 1 ? 's' : ''} à remplir` : L.length ? 'Prête, avec des conseils' : 'Prête'),
    el('ul', {class: 'manque'}, L.sort((x, y) => !!y.b - !!x.b).map(x => el('li', {}, el('button', {class: 'lien' + (x.b ? ' bloque' : ''), onclick(){ choisis(x.i); $('scene').scrollIntoView({block: 'nearest'}); }}, `Scène ${x.i + 1} : ${x.x}`)))),
    b ? el('p', {class: 'aide', style: 'margin-top:10px'}, 'Tant qu’il reste des blancs, le mot BROUILLON est écrit sur la vidéo.') : ''));
}

/* ---------- export ---------- */
let dl = null; (async () => { try { dl = await window.claude?.use?.('downloads') ?? null; } catch {} })();
async function enregistre(nom, blob){
  if (dl) try { await dl.save({filename: nom, data: blob}); toast('Fichier enregistré'); return true; } catch (e){ toast(e?.code === 'declined' ? 'Enregistrement annulé' : e?.code === 'rate_limited' ? 'Attends un instant, puis réessaie.' : 'L’enregistrement ne marche pas ici. Ouvre la page dans un navigateur sur ordinateur.'); return false; }
  const a = el('a', {href: URL.createObjectURL(blob), download: nom}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
}
const nomFichier = () => (P.titre || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'video';
let arret = false, pretMP4 = null;
$('stop').onclick = () => { arret = true; };
$('export').onclick = async () => {
  if (occupe) return; pause(); occupe = true; arret = false; const br = manques(P).some(x => x.b), Q = {...structuredClone(P), brouillon: br}, nom = nomFichier(), t0 = Date.now();
  $('export').disabled = true; $('avance').hidden = false; $('prog').value = 0; $('progTxt').textContent = 'Préparation…'; pretMP4?.remove();
  const prog = p => { $('prog').value = p; const s = (Date.now() - t0) / 1000; $('progTxt').textContent = p > .04 && p < 1 ? `${Math.round(p * 100)} %, encore ${Math.max(1, Math.round(s / p - s))} s` : `${Math.round(p * 100)} %`; };
  try {
    let r, ext = 'mp4'; try { r = await exporte(Q, M, prog, () => arret); } catch (e){ if (!['nav', 'codec', 'son'].includes(e.message)) throw e; toast('Ce navigateur filme la vidéo en temps réel : garde cet onglet ouvert.'); [r, ext] = await filme(Q, M, prog, () => arret); }
    const f = `${br ? 'BROUILLON-' : ''}${nom}.${ext}`; pretMP4 = el('button', {class: 'fort', onclick(){ enregistre(f, r); }}, `Enregistrer la vidéo (${(r.size / 1e6).toFixed(1).replace('.', ',')} Mo)`); $('avance').after(pretMP4);
    if (ext === 'webm') toast('Vidéo prête, mais en WebM. Pour un MP4, utilise Chrome ou Edge à jour.'); else toast('Vidéo prête'); const vp = !br && PLAN.find(p => p.pr === Q.id); if (vp){ vp.f = {...vp.f, montage: 1}; avance(vp); gardePlan(); }
    if (!dl) enregistre(f, r);
  } catch (e){ toast(e.message === 'stop' ? 'Création arrêtée' : 'La vidéo n’a pas pu être créée. Réessaie dans Chrome ou Edge sur ordinateur.'); if (e.message !== 'stop') console.error(e); }
  occupe = false; $('export').disabled = false; $('avance').hidden = true; va(T);
};
/* secours pour les navigateurs sans encodeur : enregistrement en temps réel */
async function filme(Q, M, prog, stop){
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', {alpha: false}); dessine(c, Q, 0, M, false);
  if (!window.MediaRecorder || !cv.captureStream) throw new Error('rien'); const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) throw new Error('rien');
  const st = cv.captureStream(FPS), buf = await mixe(Q, M), D = duree(Q); let src; if (buf){ AC ??= new AudioContext(); await AC.resume(); const d = AC.createMediaStreamDestination(); src = AC.createBufferSource(); src.buffer = buf; src.connect(d); st.addTrack(d.stream.getAudioTracks()[0]); }
  const K = [], R = new MediaRecorder(st, {mimeType: type, videoBitsPerSecond: 9e6}); R.ondataavailable = e => e.data.size && K.push(e.data); const fini = new Promise(ok => { R.onstop = ok; }); R.start(1000); src?.start(); const t0 = performance.now(); 
  await new Promise((ok, ko) => { const pas = () => { const t = (performance.now() - t0) / 1000; if (stop()) return ko(new Error('stop')); if (t >= D) return ok(); const {i, u} = ou(Q, t); suis(Q, Q.scenes[i], u, M); dessine(c, Q, t, M, false); prog(t / D); requestAnimationFrame(pas); }; pas(); }).finally(() => { M.forEach(m => m.kind === 'video' && m.el.pause()); if (R.state !== 'inactive') R.stop(); });
  await fini; return [new Blob(K, {type: type.split(';')[0]}), type.includes('mp4') ? 'mp4' : 'webm'];
}
$('courtes').onclick = async () => { const L = courtesDe(P), t = P.titre; if (!L.length) return; gardeVite(); PL.unshift(...L); await ouvre(L[0]); toast(`Deux vidéos courtes tirées de « ${t} ». L’autre est dans la liste de tes vidéos.${L[0].scenes.some(s => s.audio) ? '' : ' Ajoute d’abord la voix au dossier pour qu’elles l’aient aussi.'}`); };
$('couv').onclick = async () => { pause(); const t = pose(0), x = plan(styleDe(P, P.scenes[0]), P.scenes[0], t, M); if (x.m?.kind === 'video') await caleVideo(x.m, x.s); dessine(gx, {...P, brouillon: manques(P).some(x => x.b && x.i === 0)}, t, M, false); grand.toBlob(b => enregistre(nomFichier() + '-couverture.png', b), 'image/png'); };

/* ---------- projets ---------- */
async function ouvre(p){
  pause(); if (!PL.includes(p)) PL.unshift(p); P = p; cur = 0; T = 0; PARSCENE = false; store.set('courant', p.id); $('titre').value = p.titre; $('serie').value = p.serie || ''; $('legende').value = p.legende || ''; $('tags').value = p.tags || ''; compteLeg(); pretMP4?.remove();
  $('courtes').hidden = !p.scenes.some(s => s.ct); listeProjets(); styles(true); bande(); formScene(); formSon(); controle(); va(pose(0)); garde();
  await chargeMedias(p); if (P === p){ vignettes(); formScene(); formSon(); controle(); va(pose(cur)); }
}
function listeProjets(){ $('projets').replaceChildren(...PL.map(p => { const o = el('option', {value: p.id}, p.titre || 'Sans nom'); o.selected = p === P; return o; })); }
$('projets').onchange = e => ouvre(PL.find(p => p.id === e.target.value));
$('titre').oninput = e => { P.titre = e.target.value; listeProjets(); garde(); };
$('serie').oninput = e => { P.serie = e.target.value; modifie(); };
$('dupli').onclick = () => ouvre({...structuredClone(P), id: uid(), titre: P.titre + ' (copie)'});
$('suppr').onclick = () => { const p = P, i = PL.indexOf(p); PL.splice(i, 1); ouvre(PL[Math.min(i, PL.length - 1)] || projetVide('actu')); toast('Vidéo supprimée', 'Annuler', () => ouvre(p)); };
function ouvreDlg(titre, ...k){ $('dlgC').replaceChildren(el('div', {class: 'dt'}, el('h2', {}, titre), el('button', {onclick(){ $('dlg').close(); }}, 'Fermer')), ...k.filter(Boolean)); if (!$('dlg').open) $('dlg').showModal(); }
$('dlg').onclick = e => { if (e.target === $('dlg')) $('dlg').close(); };
$('nouveau').onclick = () => { const actu = el('button', {class: 'mod fort', onclick(){ $('dlg').close(); va_('sujet'); }}, el('b', {}, 'À partir d’un sujet'), 'Tu l’écris, le discours et la vidéo se préparent.'); const G = f => el('div', {class: 'grille'}, Object.entries(MODELES).filter(([, m]) => f(m)).map(([k, m]) => el('button', {class: 'mod', onclick(){ $('dlg').close(); ouvre(projetVide(k)); }}, el('b', {}, m.nom), m.but))); ouvreDlg('Quel type de vidéo ?', actu, el('button', {class: 'mod fort', onclick(){ $('dlg').close(); onglet('moi'); DISC.montre('disc'); }}, el('b', {}, 'Montage discours'), 'Tu envoies une vidéo où quelqu’un parle : personne détourée, mots géants calés sur la voix, archives.'), el('button', {class: 'mod', onclick: montageDlg}, el('b', {}, 'Monter une vidéo ou une voix'), 'Tu donnes le fichier, le montage se fait tout seul : silences coupés, zooms, sous-titres.'), el('h3', {}, 'Avec des images'), G(m => m.image), el('h3', {}, 'Avec du texte ou des clips'), G(m => !m.image)); };

/* ---------- photos libres (Wikimedia Commons) ---------- */
function cherchePhoto(fn, mot){
  const q = el('input', {type: 'search', value: mot || '', 'aria-label': 'Recherche', placeholder: 'En anglais, c’est plus large : Shushi cathedral'}), g = el('div', {class: 'photos'}), e = el('p', {class: 'aide', 'aria-live': 'polite'});
  const go = async ev => {
    ev.preventDefault(); if (!q.value.trim()) return; g.replaceChildren(); e.textContent = 'Recherche…';
    try {
      const pg = await commons(q.value);
      e.textContent = pg.length ? 'Le crédit de la photo choisie s’ajoute à la légende.' : 'Rien trouvé. Essaie un autre mot, en anglais.';
      g.replaceChildren(...pg.map(p => { const i = p.imageinfo[0], {nom, cr} = ficheCommons(p);
        return el('button', {title: `${nom}\n${cr}`, 'aria-label': nom, onclick: async () => { e.textContent = 'Import de la photo…'; try { fn(await prendCommons(p)); $('dlg').close(); } catch { e.textContent = 'Cette photo ne s’importe pas. Choisis-en une autre.'; } }}, el('img', {src: i.thumburl, alt: '', loading: 'lazy'})); }));
    } catch { e.textContent = 'La recherche est bloquée ici. Elle marche quand la page est sur son propre site ou ouverte depuis ton ordinateur. Tu peux toujours importer une photo.'; }
  };
  const bib = el('div', {class: 'photos'}), bb = el('button', {onclick: async () => { bb.disabled = true; const L = await bibliotheque(); bb.hidden = true; bib.replaceChildren(...Object.entries(L).map(([k, x]) => el('button', {title: x.n, 'aria-label': x.n, onclick: async () => { fn(await photoBiblio(k)); $('dlg').close(); }}, x.d.startsWith('data:video') ? el('video', {src: x.d, muted: true, loop: true, autoplay: true, playsinline: true}) : el('img', {src: x.d, alt: ''})))); if (!bib.children.length) e.textContent = 'La bibliothèque ne se charge pas ici.'; }}, 'Voir les photos et vidéos déjà prêtes');
  const mi = el('div', {class: 'photos'}); Promise.all(MIENNES.map(async x => [x, await vigDe(x)])).then(L => mi.replaceChildren(...L.filter(y => y[1]).map(([x, u]) => el('button', {title: x.n, 'aria-label': (x.v ? 'Vidéo ' : 'Photo ') + x.n, class: 'mi', onclick: async () => { const m = await mienne(x); if (!m){ e.textContent = 'Ce fichier ne se lit plus. Ajoute-le de nouveau.'; return; } fn(m); $('dlg').close(); }}, el('img', {src: u, alt: ''}), x.v && el('span', {class: 'num'}, 'Vidéo ' + dureeTxt(x.d))))));
  ouvreDlg('Choisir une image', MIENNES.length && el('h3', {}, 'Mes photos et vidéos'), MIENNES.length && mi, el('h3', {}, 'Photos libres de droits'), el('form', {class: 'ligne', onsubmit: go}, el('div', {style: 'flex:1 1 220px'}, q), el('button', {class: 'fort'}, 'Chercher')), e, g, el('div', {}, bb), bib); q.focus(); if (mot) $('dlg').querySelector('form').requestSubmit();
}
async function commons(q){
  const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({action: 'query', format: 'json', origin: '*', generator: 'search', gsrsearch: q + ' filetype:bitmap', gsrnamespace: 6, gsrlimit: 24, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: 330});
  let j; for (let n = 0; n < 3; n++){ j = await (await fetch(u, {signal: AbortSignal.timeout(12000)})).json(); if (!j.error) break; await new Promise(r => setTimeout(r, 1500 * (n + 1))); } if (j.error) throw new Error('occupé');
  return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).filter(p => p.imageinfo?.[0]?.thumburl && /jpeg|png|webp/.test(p.imageinfo[0].mime) && p.imageinfo[0].height > 480);
}
function ficheCommons(p){ const x = p.imageinfo[0].extmetadata || {}, txt = h => new DOMParser().parseFromString(h || '', 'text/html').body.textContent.trim().replace(/\s+/g, ' '); return {nom: p.title.replace(/^File:/, ''), cr: [/^unknown/i.test(txt(x.Artist?.value)) ? 'auteur inconnu' : txt(x.Artist?.value).slice(0, 50), txt(x.LicenseShortName?.value), 'Wikimedia Commons'].filter(Boolean).join(', ')}; }
async function prendCommons(p){ const i = p.imageinfo[0], {nom, cr} = ficheCommons(p), r = await fetch(i.width > 1920 ? i.thumburl.replace(/\/330px-/, '/1920px-') : i.url, {signal: AbortSignal.timeout(25000)}); if (!r.ok) throw new Error('photo'); return importe(await r.blob(), {nom, credit: cr}); }
/* met une photo libre dans chaque scène qui en attend une et dont on connaît le sujet */
const aIllustrer = p => p.scenes.filter(s => s.q && (TYPES[s.type].multi ? (s.medias || []).length < s.q.split('\n').length : !s.media));
async function illustre(p, pris = new Set()){
  let n = 0; for (const s of aIllustrer(p)){ const Q = s.q.split('\n'), multi = TYPES[s.type].multi; for (let k = multi ? (s.medias ??= []).length : 0; k < Q.length; k++){ try { const L = (await commons(Q[k])).filter(x => !pris.has(x.title)); const haute = y => y.imageinfo[0].height / y.imageinfo[0].width > 1.1, x = L.slice(0, 3).find(haute) || L[0]; if (!x){ if (multi) break; continue; } pris.add(x.title); const m = await prendCommons(x); if (multi) s.medias.push(m.id); else s.media = m.id; n++; } catch (e){ if (e instanceof TypeError) throw e; } } } return n;
}
$('illustrer').onclick = async () => { const p = P; $('illustrer').disabled = true; toast('Recherche des photos…'); try { const n = await illustre(p); toast(n ? `${n} photo${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''}. Vérifie que chacune montre bien le bon sujet.${aIllustrer(p).length ? ' Il en manque : reclique dans un instant.' : ''}` : 'Aucune photo reçue. Réessaie dans un instant, ou importe les tiennes.'); } catch { toast('La recherche de photos est bloquée ici. Ouvre la page depuis ton ordinateur.'); } $('illustrer').disabled = false; if (P === p) modifie(true); else garde(); };

/* ---------- montage automatique ---------- */
function montageDlg(){
  const o = {sous: 'auto', modele: 'rapide', langue: 'french', rythme: 'normal', style: 'natif', silences: true, images: []}; let marche = false, stop = false;
  const info = el('p', {class: 'aide'}, 'Vidéo ou enregistrement vocal : MP4, MOV, MP3, M4A, WAV.'), infoI = el('span', {class: 'aide'}), av = el('div', {hidden: true, class: 'pile'}), pr = el('progress', {max: 1, value: 0}), pt = el('span', {class: 'aide', 'aria-live': 'polite'}), txt = el('textarea', {rows: 4, oninput(e){ o.texte = e.target.value; }}), bTxt = champ('Ce que dit la personne', txt); bTxt.hidden = true;
  const bMod = el('div', {class: 'deux'}, champ('Langue parlée', choix({french: 'Français', armenian: 'Arménien (essai)', english: 'Anglais'}, o.langue, v => { o.langue = v; })), champ('Reconnaissance vocale', choix(Object.fromEntries(Object.entries(OREILLES).map(([k, v]) => [k, v[1]])), o.modele, v => { o.modele = v; })));
  const go = el('button', {class: 'fort', disabled: true, onclick: async () => {
    if (marche){ stop = true; return; } marche = true; stop = false; av.hidden = false; go.textContent = 'Arrêter'; const d = $('dlg');
    try { const r = await monteAuto(o, (t, k) => { pt.textContent = t; pr.value = k; }, () => stop || !d.open); d.close(); await ouvre(r.P); onglet('video'); const g = r.avant - r.apres; toast(r.note || `Monté : ${P.scenes.length - 1} plans, ${g > .5 ? `${g.toFixed(0)} s de silence coupées, ` : ''}${r.mots ? `${r.mots} mots en sous-titres. Relis-les.` : 'sans sous-titres.'}`); }
    catch (e){ if (e.message !== 'stop') console.error(e); pt.textContent = e.message === 'stop' ? 'Montage arrêté.' : /^[A-ZÀ-Ý]/.test(e.message) && !/Error|Failed/.test(e.message) ? e.message : 'Le montage n’a pas marché avec ce fichier.'; }
    marche = false; go.textContent = 'Monter';
  }}, 'Monter');
  av.append(pr, pt);
  ouvreDlg('Monter une vidéo ou une voix', el('div', {class: 'ligne'}, el('label', {class: 'btn fort'}, 'Choisir la vidéo ou la voix', el('input', {type: 'file', accept: 'video/*,audio/*', onchange(e){ o.fichier = e.target.files[0]; if (!o.fichier) return; info.textContent = o.fichier.name; go.disabled = false; }})), el('label', {class: 'btn'}, 'Photos à glisser dedans', el('input', {type: 'file', accept: 'image/*', multiple: true, onchange(e){ o.images = [...e.target.files]; infoI.textContent = o.images.length ? `${o.images.length} photo${o.images.length > 1 ? 's' : ''}` : ''; }})), infoI), info,
    champ('Phrase d’accroche, affichée au début (facultatif)', el('input', {oninput(e){ o.titre = e.target.value; }}), 'Un mot entre *astérisques* ressort en couleur.'),
    el('div', {class: 'deux'}, champ('Qui parle (facultatif)', el('input', {oninput(e){ o.nom = e.target.value; }})), champ('Son rôle, sa ville (facultatif)', el('input', {oninput(e){ o.role = e.target.value; }}))),
    el('div', {class: 'deux'}, champ('Style', choix(Object.fromEntries(VERSIONS.map(k => [k, STYLES[k].nom])), o.style, v => { o.style = v; })), champ('Rythme', choix(Object.fromEntries(Object.entries(RYTHMES).map(([k, r]) => [k, r[1]])), o.rythme, v => { o.rythme = v; })), champ('Sous-titres', choix({auto: 'Écrits tout seuls', texte: 'Je colle le texte', non: 'Aucun'}, o.sous, v => { o.sous = v; bTxt.hidden = v !== 'texte'; bMod.hidden = v !== 'auto'; }))), bMod, bTxt,
    el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: true, onchange(e){ o.silences = e.target.checked; }}), 'Couper les silences'), el('p', {class: 'aide'}, 'Le fichier reste sur ton appareil.'), av, el('div', {}, go));
}

/* ---------- son, légende, IA ---------- */
/* avec ou sans musique : le choix reste à côté du bouton d'export */
const aMusique = p => !p.sansMus && !!(M.get(p.musique)?.buf || p.bande);
function poseMus(oui){ pause(); if (oui){ delete P.sansMus; if (!P.bande && !P.musique) P.bande = 'marche'; } else P.sansMus = 1; garde(); compteLeg(); formSon(); }
function peinsMus(){ const a = aMusique(P), c = chantsConseilles(P).l[0]; $('avecMus').replaceChildren(el('div', {class: 'choixS', role: 'group', 'aria-label': 'Musique'}, el('b', {}, 'Musique'), el('div', {class: 'filtres'}, [[true, 'Avec'], [false, 'Sans']].map(([v, n]) => el('button', {'aria-pressed': v === a, onclick(){ poseMus(v); }}, n)))), ...(a ? [] : [el('p', {class: 'aide'}, 'À ajouter dans TikTok ou Instagram : ', el('a', {href: c.u, target: '_blank', rel: 'noopener'}, c.t), `, ${c.qui}.`)])); }
function blocChants(){ const {sobre, l} = chantsConseilles(P); return el('div', {class: 'pile'}, el('h3', {}, 'Chants conseillés pour cette vidéo'), ...l.map(c => el('div', {class: 'ligne'}, el('span', {style: 'flex:1 1 180px'}, el('b', {}, c.t), `, ${c.qui}`, c.sens && el('span', {class: 'aide', style: 'display:block'}, c.sens)), el('a', {class: 'btn', href: c.u, target: '_blank', rel: 'noopener'}, 'Écouter'), el('button', {onclick(){ copie(`${c.t} ${c.qui}`, 'Titre copié'); }}, 'Copier le titre'))),
  el('p', {class: 'aide'}, sobre ? 'Sur ce sujet, reste sobre : un chant à la gloire d’un attentat peut faire supprimer le compte.' : 'Ces morceaux sont protégés, l’appli ne les contient pas. Choisis « Sans », exporte, puis cherche le titre dans les sons de TikTok ou d’Instagram.')); }
function formSon(){
  const bloc = (nom, cle, vol, def) => { const id = P[cle], m = M.get(id); return el('div', {class: 'pile'}, el('h3', {}, nom), el('div', {class: 'ligne'}, fichier(m ? 'Changer le fichier' : 'Importer un fichier', 'audio/*', async f => { P[cle] = (await importe(f)).id; garde(); formSon(); }), id && el('button', {onclick(){ delete P[cle]; garde(); formSon(); }}, 'Retirer'), el('span', {class: 'aide'}, m ? `${m.nom}, ${mm(m.buf.duration)}` : id ? 'Fichier introuvable, à importer de nouveau' : '')), champ('Volume', glisse(P[vol] ?? def, 0, 100, v => { P[vol] = v; garde(); }))); };
  const sons = el('select', {onchange(e){ pause(); const v = e.target.value; if (v) P.bande = v; else delete P.bande; if (v) delete P.sansMus; garde(); compteLeg(); formSon(); }}, el('option', {value: ''}, 'Aucune'), el('optgroup', {label: 'Chants anciens, libres de droits'}, Object.entries(CHANTS).map(([k, c]) => el('option', {value: 'ch:' + k}, c.nom))), el('optgroup', {label: 'Percussions créées par l’appli'}, Object.entries(BANDES).map(([k, n]) => el('option', {value: k}, n)))); sons.value = P.bande || '';
  $('son').replaceChildren(champ('Musique de l’appli', sons, 'Ta propre musique, si tu en mets une, la remplace.'), blocChants(), bloc('Ma musique', 'musique', 'volMusique', P.bande ? 60 : 18), ...(P.musique ? [champ('Commencer à la seconde', el('input', {type: 'number', min: 0, step: .5, value: P.musDe || 0, oninput(e){ P.musDe = Math.max(0, +e.target.value || 0); garde(); }}), 'Pour tomber sur le refrain.')] : []), bloc('Voix off', 'voixOff', 'volVoix', 100)); formDisc(); peinsMus();
}
async function copie(t, ok){ try { await navigator.clipboard.writeText(t); toast(ok); } catch { const a = el('textarea', {value: t, rows: 14}); ouvreDlg('À copier', a); a.select(); } }
/* les photos de Wikimedia Commons sont citées ensemble, pour garder la légende courte */
function credits(L){ const fin = ', Wikimedia Commons', w = L.filter(x => x.endsWith(fin)).map(x => x.slice(0, -fin.length)), a = L.filter(x => !x.endsWith(fin)); return [w.length && 'Images, Wikimedia Commons : ' + w.join(' ; '), a.length && 'Autres images : ' + a.join(' ; ')].filter(Boolean).join('\n'); }
function mentions(p){ const s = [p.sources, ...p.scenes.map(x => x.source)].filter(x => x && !BLANC.test(x)), c = p.scenes.flatMap(x => [x.type === 'voix' ? null : x.media, ...(x.medias || []), ...(alterne(STYLES[p.style]) || STYLES[p.style]?.esth || x.st ? x.plans || [] : [])]).map(id => M.get(id)?.credit).filter(Boolean), ch = !p.sansMus && !M.get(p.musique)?.buf && CHANTS[chantDe(p)]; return [ch && 'Musique : ' + ch.credit, s.length && 'Sources : ' + [...new Set(s)].join(' ; '), c.length && credits([...new Set(c)])].filter(Boolean).join('\n'); }
const legFinale = () => [P.legende, mentions(P), P.tags].filter(Boolean).join('\n\n').trim();
function compteLeg(){ $('nbLeg').textContent = `${legFinale().length} caractères sur 2 200`; const m = mentions(P); $('mentions').textContent = m; $('mentions').parentElement.hidden = !m; }
$('legende').oninput = e => { P.legende = e.target.value; compteLeg(); garde(); }; $('tags').oninput = e => { P.tags = e.target.value; compteLeg(); garde(); };
$('copLeg').onclick = () => BLANC.test(legFinale()) ? toast('Il reste des blancs entre crochets dans la légende.', 'Copier quand même', () => copie(legFinale(), 'Légende copiée')) : copie(legFinale(), 'Légende copiée');
/* ---------- discours et voix ---------- */
/* les noms arméniens du texte, avec la façon de les dire */
const direLes = (t, ouvert) => { const L = nomsDans(t); return L.length && el('details', {class: 'dire', open: ouvert}, el('summary', {}, 'Comment dire les noms'), el('ul', {}, L.map(([n, h, d]) => el('li', {}, el('b', {}, n), ' ', el('span', {lang: 'hy'}, h), ` : ${d}`)))); };
const motsDits = p => compteMots(discoursDe(p));
function formDisc(){
  const t = discoursDe(P), n = compteMots(t), a = window.ACTUS.liste.find(x => x.id === P.actu), long = P.long || '', src = P.src || a?.src || [];
  $('disc').replaceChildren(...[
    t ? el('p', {class: 'disc'}, t) : el('p', {class: 'aide'}, 'Écris « Texte dit » dans les scènes : le discours se compose ici.'),
    t && el('p', {class: 'aide num'}, `${n} mots, environ ${Math.round(n / 2.6)} secondes à voix haute.`),
    t && el('div', {class: 'ligne'}, el('button', {class: 'fort rec', onclick: () => voixDlg()}, aVoix(P) ? 'Changer la voix' : 'Ajouter une voix'), el('button', {onclick(){ copie(t, 'Discours copié'); }}, 'Copier le discours')),
    direLes(`${t} ${long}`),
    aVoix(P) && el('div', {class: 'ligne'}, el('span', {class: 'aide'}, 'La voix est posée sur la vidéo.'), el('button', {onclick(){ retireVoix(P); modifie(true); formSon(); }}, 'Retirer ma voix')),
    src.length && liens(src),
    t && el('h3', {}, 'Version longue, pour un rassemblement'),
    long && el('p', {class: 'disc'}, long),
    long ? el('div', {class: 'ligne'}, el('button', {onclick(){ copie(long, 'Discours copié'); }}, 'Copier la version longue')) : t && el('div', {class: 'ligne'}, el('button', {onclick: e => ecritLong(e.target)}, IA ? 'Écrire la version longue' : 'Copier la consigne pour l’écrire'))
  ].filter(Boolean));
}
const liens = L => el('p', {class: 'src'}, el('span', {class: 'aide'}, 'Sources :'), L.map(([n, u]) => /^https:\/\//.test(u || '') ? el('a', {href: u, target: '_blank', rel: 'noopener noreferrer'}, n) : el('span', {}, n)));
async function ecritLong(b){
  const p = P; if (!IA) return copie(consigneLong(p), 'Consigne copiée : colle-la dans Claude.'); b.disabled = true; b.textContent = 'Écriture en cours…';
  try { const r = await IA(consigneLong(p)); p.long = r.text.trim(); garde(); } catch (e){ toast(erreurIA(e)); } if (P === p) formDisc();
}
const aVoix = p => p.voixOff || p.voixPh, retireSon = p => { if (p.voixPh) p.scenes.forEach(s => { if (s.audio === p.voixPh){ delete s.audio; delete s.da; } }); delete p.voixPh; };
function retireVoix(p){ retireSon(p); delete p.voixOff; delete p.voixDe; p.scenes.forEach(s => { delete s.mots; if (s.durSans){ s.dur = s.durSans; delete s.durSans; } }); p.sous = false; }
/* la voix commande : chaque scène dure le temps de sa phrase, les sous-titres suivent les mots.
   bornes : instants, en secondes, où l'on est passé à la phrase suivante (prompteur). Sans bornes, le texte est réparti sur les passages parlés. */
async function caleVoix(p, m, bornes){
  if (!m.buf) throw new Error('Je n’entends aucun son dans ce fichier.'); const D = m.buf.duration, Q = passages(await mono16(m.buf)); delete p.voixIA; if (!Q.length) throw new Error('Je n’entends pas de voix. Rapproche-toi du micro et recommence.');
  const L = p.scenes.filter(s => (s.voix || '').trim()), de = bornes?.plein ? 0 : Math.max(0, Q[0][0] - .12), nb = L.map(s => typo(s.voix.trim()).split(/[ \t\r\n]+/).filter(Boolean).length); if (!L.length) throw new Error('Écris d’abord le discours dans les scènes.'); let W;
  if (bornes?.length === L.length){ W = L.map((s, i) => { const a = i ? bornes[i - 1] : 0, b = i === L.length - 1 ? D : bornes[i], S = Q.map(([x, y]) => [Math.max(a, x), Math.min(b, y)]).filter(([x, y]) => y - x > .12); return repartit(s.voix, S.length ? S : [[a, Math.max(a + .5, b)]]); }); }
  else { const T = repartit(L.map(s => s.voix.trim()).join('\n'), Q); let k = 0; W = nb.map(n => T.slice(k, k += n)); }
  let debut = de; L.forEach((s, i) => { const w = W[i], suite = W[i + 1]?.[0]?.[0], f = suite != null ? Math.max(w.at(-1)[1], (w.at(-1)[1] + suite) / 2, suite - .25) : Math.min(D, w.at(-1)[1] + .35); s.durSans ??= s.dur; s.dur = Math.max(.8, Math.round((f - debut) * 1000) / 1000); s.mots = w.map(([a, b, x]) => [+(Math.max(0, a - debut)).toFixed(3), +(Math.max(.05, b - debut)).toFixed(3), x]); debut += s.dur; });
  /* un clip parlé au milieu coupe la voix off : chaque phrase porte alors son morceau de voix */
  retireSon(p); const der = p.scenes.indexOf(L.at(-1)); if (p.scenes.slice(0, der).some(s => !L.includes(s))){ let t = de; delete p.voixOff; delete p.voixDe; L.forEach(s => { s.audio = m.id; s.da = +t.toFixed(3); t += s.dur; }); p.voixPh = m.id; } else { p.voixOff = m.id; p.voixDe = +de.toFixed(3); } p.sous = true;
}
/* ---------- onglet Actu ---------- */
let IA = null, IAweb = false; (async () => { try { const s = await window.claude?.use?.('sample') ?? null; if (s){ IAweb = !!(await s.limits().catch(() => null))?.webSearch; IA = s; } } catch {} etatIA(); if (P) formDisc(); })();
const jourLong = () => { const d = auj(); return `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`; }, PAGE_PRIVEE = '';
const erreurIA = e => ({rate_limited: 'Trop de demandes d’affilée. Attends une minute, puis réessaie.', not_granted: 'Tu as refusé l’accès à Claude pour cette page.', declined: 'Tu as refusé l’accès à Claude pour cette page.'})[e?.code] || (e instanceof SyntaxError || e?.message === 'vide' ? 'La réponse est arrivée incomplète. Réessaie.' : 'Claude n’a pas répondu. Réessaie dans un instant.');
function etatIA(){ $('etatActu').textContent = IA ? (IAweb ? 'La recherche se fait sur le web et peut prendre quelques minutes. Laisse le champ vide pour chercher toute l’actu.' : 'La recherche sur le web n’est pas disponible ici. Colle les faits et leurs sources dans le champ.') : ''; if (!IA) $('etatActu').append('Ici, l’appli copie une consigne à coller dans Claude, puis lit sa réponse. ', ...(location.protocol === 'file:' ? [el('a', {href: PAGE_PRIVEE, target: '_blank', rel: 'noopener noreferrer', style: 'color:inherit'}, 'Dans ta page privée'), ', elle cherche l’actu toute seule.'] : ['Les discours proposés sont à valider par le bureau avant toute mise en ligne.'])); }
let occupeIA = false; async function demande(b, msg, fn){
  if (occupeIA) return; occupeIA = true; const t = b.textContent, B = [$('prepare'), $('cherche')]; B.forEach(x => { x.disabled = true; }); b.disabled = true; b.textContent = msg; $('etatActu').textContent = msg; const t0 = Date.now(), iv = setInterval(() => { $('etatActu').textContent = `${msg} ${Math.round((Date.now() - t0) / 1000)} s`; }, 1000);
  try { await fn(); clearInterval(iv); etatIA(); } catch (e){ clearInterval(iv); console.warn('IA', e?.code || e?.message); $('etatActu').textContent = erreurIA(e); }
  occupeIA = false; B.forEach(x => { x.disabled = false; }); b.disabled = false; b.textContent = t;
}
/* sans Claude dans la page : on copie la consigne, on colle la réponse */
function parCopie(consigne, titre, lit){
  const z = el('textarea', {rows: 7}), e = el('p', {class: 'aide', 'aria-live': 'polite'}), c = el('textarea', {rows: 4, readonly: true, value: consigne});
  ouvreDlg(titre, el('div', {class: 'ligne'}, el('button', {class: 'fort', onclick: async ev => { try { await navigator.clipboard.writeText(consigne); ev.target.textContent = 'Consigne copiée'; } catch { c.focus(); c.select(); e.textContent = 'Copie le texte sélectionné.'; } }}, '1. Copier la consigne'), el('a', {class: 'btn', href: 'https://claude.ai/new', target: '_blank', rel: 'noopener noreferrer', style: 'text-decoration:none'}, '2. Ouvrir Claude')), el('details', {}, el('summary', {style: 'cursor:pointer;min-height:32px'}, 'Voir la consigne'), c), champ('3. Colle ici sa réponse', z), el('div', {}, el('button', {class: 'fort', onclick(){ try { lit(litReponse(z.value)); $('dlg').close(); } catch { e.textContent = 'Cette réponse ne se lit pas. Copie tout le bloc, de la première { à la dernière }.'; } }}, 'Continuer')), e);
}
async function ouvreIA(j, bz){ const p = projetIA(j); if (bz){ p.buzz = 'perso'; p.serie = ''; } if (lienPlan){ lienPlan.pr = p.id; if (p.titre) lienPlan.t = p.titre; avance(lienPlan); lienPlan = null; gardePlan(); cal(); } $('dlg').close(); await ouvre(p); onglet('video'); $('cDisc').open = true; const n = aIllustrer(p).length; toast(`Vidéo prête : ${p.scenes.length - 1} plans, ${Math.round(duree(p))} s. Relis les faits et les sources.`); if (n) try { await illustre(p); if (P === p) modifie(true); else garde(); } catch {} }
function prepareVideo(sujet, b = $('prepare'), bz = false){
  if (!IA) return parCopie(consigneVideo(sujet, jourLong(), true, bz), 'Préparer la vidéo avec Claude', j => ouvreIA(j, bz));
  return demande(b, 'Recherche des faits et écriture du discours…', async () => { const r = await IA(consigneVideo(sujet, jourLong(), IAweb, bz), {webSearch: IAweb, modelTier: 'complex', cache: false}), j = litReponse(r.text); if (!j.src?.length && r.sources?.length) j.src = r.sources.slice(0, 6).map(s => ({nom: s.title, url: s.url})); await ouvreIA(j, bz); });
}
const GENRES = {pol: 'Politique', buzz: 'Buzz', fra: 'FRA'}; let genreS = 'pol'; function peinsGenre(){ $('genreS').replaceChildren(...Object.entries(GENRES).map(([k, n]) => el('button', {'aria-pressed': k === genreS, onclick(){ genreS = k; peinsGenre(); }}, n))); $('cherche').hidden = genreS !== 'pol'; }
$('prepare').onclick = () => { lienPlan = null; const s = $('sujetActu').value.trim(); if (!s){ $('sujetActu').focus(); return toast('Écris d’abord ton sujet.'); } prepareVideo((genreS === 'fra' ? 'Vidéo sur la FRA, son histoire ou ses militants. ' : '') + s, $('prepare'), genreS !== 'pol'); };
function rangeActus(j){ const L = (j.actus || []).filter(a => a?.t).slice(0, 8).map(a => ({t: String(a.t), d: /^\d{4}-\d\d-\d\d$/.test(a.d) ? a.d : '', r: String(a.resume || ''), src: (a.src || []).map(s => [String(s?.nom || s?.url || ''), String(s?.url || '')]).filter(s => s[0])})); if (!L.length) throw new Error('vide'); store.set('trouvees', {le: jourLong(), L}); return L; }
function recoitActus(j){ rangeActus(j); cherI = ''; rayonI = 'actu'; onglet('idees'); }
$('cherche').onclick = e => { const s = $('sujetActu').value.trim(); if (!IA) return parCopie(consigneActus(jourLong(), s), 'Chercher l’actu avec Claude', recoitActus); if (!IAweb) return toast('La recherche sur le web n’est pas disponible ici.'); demande(e.target, 'Recherche de l’actu…', async () => recoitActus(litReponse((await IA(consigneActus(jourLong(), s), {webSearch: true, modelTier: 'default', cache: false})).text))); };
const dateFr = d => d ? `${+d.slice(8)} ${MOIS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : '';
/* la page Idées : toutes les vidéos prêtes, une seule liste */
const NOMS_I = {buzz: 'Buzz', filmer: 'À filmer', dossier: 'Dossier', actu: 'Actu', hist: 'Histoire', fra: 'FRA', theme: 'Thème'}, RAYONS_I = {'': 'Tout', buzz: 'Buzz', filmer: 'À filmer', dossier: 'Dossiers', actu: 'Actu', hist: 'Histoire', theme: 'Thèmes'}; let rayonI = '', cherI = '', nbI = 12, famI = '', fraI = false;
const sansAcc = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f*]/g, '').toLowerCase();
function fichesI(){
  const a = iso(auj()), y = +a.slice(0, 4), vient = j => j ? (`${y}-${j}` >= a ? y : y + 1) + '-' + j : '', L = [];
  (store.get('trouvees', null)?.L || []).forEach(x => L.push({r: 'actu', neuf: 1, t: x.t, h: x.t, res: x.r, src: x.src, brut: x, note: x.d ? 'Actu du ' + dateFr(x.d) : 'Actu trouvée'}));
  BUZZ.forEach(b => { const v = b.s.find(s => s.texte || s.valeur || s.titre) || {}; L.push({r: b.cree != null && b.cat === 'pol' ? 'actu' : b.h || estHistoire(b) ? 'hist' : 'buzz', fra: b.h, fam: familleDe(b), neuf: b.cree != null, t: b.t, h: v.valeur ? `*${v.valeur}* ${v.texte}` : v.texte || v.titre || b.t, d: vient(b.j), b, mots: [b.r, b.film, RAYONS_FRA[b.g]].join(' '), fait: () => projetBuzz(b), id: b.id}); });
  DOSSIERS.forEach(x => L.push({r: 'dossier', t: x.t, h: x.s[0][1], d: vient(x.j), dos: x, fam: x.fam, src: x.src, mots: x.q + x.leg, fait: () => projetDossier(x)}));
  A_FILMER.forEach(x => L.push({r: 'filmer', t: x.t, h: x.t, d: vient(x.j), fil: x, fam: x.fam, res: x.q, note: x.j ? '' : 'Une par semaine'}));
  window.ACTUS.liste.forEach((x, i) => L.push({r: 'actu', fam: familleDe(x), t: x.t, h: x.s[0].texte, d: x.quand && x.quand >= a ? x.quand : '', cle: iso(plus(auj(), 2 + i * 3)), res: x.r, src: x.src, a: x, fait: () => projetActu(x), id: x.id}));
  tousThemes().forEach(t => L.push({r: 'theme', fam: familleDe(t), t: t.t, h: t.h || t.t, res: t.a, mots: PILIERS[t.p], th: t, perso: PERSO.includes(t), fait: () => projetTheme(t)}));
  for (const x of L) x.prevu = PLAN.filter(p => p.e !== 'ligne' && p.d >= a && (x.b ? p.b === x.b.id : x.a ? p.a === x.a.id : x.th ? p.th === x.th.id : x.dos ? p.do === x.dos.id : x.fil ? p.fi === x.fil.id : false)).sort((p, q) => p.d < q.d ? -1 : 1)[0];
  const c = x => (x.neuf ? '0' : '1') + (x.prevu?.d || x.d || x.cle || '9' + ['buzz', 'filmer', 'dossier', 'actu', 'hist', 'theme'].indexOf(x.r)); return L.sort((p, q) => c(p) < c(q) ? -1 : c(p) > c(q) ? 1 : 0);
}
function idees(){
  if ($('t-idees').hidden) return; const T0 = fichesI(), m = sansAcc(cherI).trim().split(/\s+/).filter(Boolean), dit = T0.filter(x => { const s = sansAcc([x.t, x.h, x.res, x.mots].join(' ')); return m.every(k => s.includes(k)) && (!famI || x.fam === famI); }), L = dit.filter(x => !rayonI || x.r === rayonI && !(fraI && rayonI === 'hist' && !x.fra));
  $('rayonsI').replaceChildren(...Object.entries(RAYONS_I).map(([k, n]) => el('button', {'aria-pressed': k === rayonI, onclick(){ rayonI = k; nbI = 12; idees(); }}, `${n} (${k ? dit.filter(x => x.r === k).length : dit.length})`)));
  $('famI').value = famI; $('outilsI').replaceChildren(...[AIDE_I[rayonI] && el('p', {class: 'aide'}, AIDE_I[rayonI]), rayonI === 'hist' && el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: fraI, onchange(e){ fraI = e.target.checked; nbI = 12; idees(); }}), 'FRA seulement'), rayonI === 'theme' && el('button', {onclick: ajTheme}, 'Ajouter un thème'), rayonI === 'actu' && el('button', {onclick(){ va_('sujet'); }}, 'Chercher l’actu du moment'), rayonI === 'actu' && store.get('trouvees', null) && el('button', {onclick(){ const g = store.get('trouvees', null); store.set('trouvees', null); idees(); toast('Actus trouvées effacées', 'Annuler', () => { store.set('trouvees', g); idees(); }); }}, 'Effacer les actus trouvées')].filter(Boolean));
  $('idI').replaceChildren(...(L.length ? L.slice(0, nbI).map(carteI) : [el('div', {class: 'pile'}, el('p', {}, 'Aucune vidéo prête sur ce sujet.'), el('div', {}, el('button', {class: 'fort', onclick(){ $('sujetActu').value = cherI; va_('sujet'); }}, 'Écrire ce sujet')))]));
  $('plusI').replaceChildren(...(L.length > nbI ? [el('button', {onclick(){ nbI += 24; idees(); }}, `Voir plus (${L.length - nbI})`)] : []));
}
const AIDE_I = {buzz: 'Trois points sur quatre pour en être : une image réelle, une personne, le bon moment, une phrase qui prend position.', filmer: 'À filmer au téléphone, puis l’appli monte tes clips toute seule.', dossier: 'De 90 secondes à 3 minutes, dits par une vraie voix. Chaque dossier donne aussi deux vidéos courtes.'};
function carteI(x){
  const ouvrir = async () => { if (x.fil) return brutPour({f: x.fil.f, nom: x.t, idee: x.fil}); const p = x.fait(); await ouvre(p); onglet('video'); }, prevu = x.prevu;
  return el('article', {class: 'carte th'}, el('p', {class: 'ph'}, el('span', {}, surligne(x.h))), el('h3', {}, typo(x.t)), el('p', {class: 'haut'}, el('span', {class: 'cat ' + (x.r === 'actu' ? 'pol' : x.fra ? 'fra' : x.r)}, NOMS_I[x.fra ? 'fra' : x.r]), prevu ? 'Prévue le ' + jourCourt(prevu.d) : x.d ? 'Idéale le ' + jourCourt(x.d) : x.note || '', x.neuf && x.b ? 'Écrite avec Claude, à vérifier' : ''),
    el('div', {class: 'ligne'}, x.brut ? el('button', {class: 'fort', onclick(e){ prepareVideo(`${x.t} (${dateFr(x.brut.d)}). ${x.res}\nSources déjà trouvées : ${x.src.map(s => s.join(' ')).join(' ; ')}`, e.target); }}, 'Préparer la vidéo') : el('button', {class: 'fort', onclick: ouvrir}, x.fil ? 'Monter mes clips' : 'Ouvrir'), el('button', {onclick(){ detailI(x, prevu, ouvrir); }}, 'Détails')));
}
function detailI(x, prevu, ouvrir){
  const ferme = f => () => { $('dlg').close(); f(); };
  ouvreDlg(typo(x.t), x.res && el('p', {}, typo(x.res)), x.dos && detailDossier(x.dos), x.fil && el('div', {}, el('p', {class: 'aide'}, `${FORMATS_B[x.fil.f].nom}. ${FORMATS_B[x.fil.f].but}`), el('ul', {class: 'regles2'}, x.fil.plans.map(z => el('li', {}, z)))), x.b && detailBuzz(x.b), !x.b && x.src?.length && liens(x.src),
    !x.brut && el('div', {class: 'ligne'}, el('button', {class: 'fort', onclick: ferme(ouvrir)}, x.fil ? 'Monter mes clips' : 'Ouvrir la vidéo'), el('button', {onclick: ferme(() => { if (prevu){ moisVu = duJour(prevu.d.slice(0, 7) + '-01'); onglet('cal'); return fiche(prevu); } if (x.a) return placeActu(x.a); poseCal(x.dos ? {d: x.d || prochainLibre(), cat: 'dossier', k: 'dossier', do: x.dos.id, t: x.t} : x.fil ? {d: x.d || prochainLibre(), cat: 'brut', k: 'brut', fi: x.fil.id, t: x.t} : x.b ? {d: x.d || prochainLibre(), cat: 'buzz', k: 'buzz', b: x.b.id, t: x.b.t} : {d: prochainLibre(), cat: 'pol', k: 'theme', th: x.th.id, t: x.th.t}); idees(); })}, prevu ? 'Voir au calendrier' : 'Mettre au calendrier'),
      x.neuf && x.b && el('button', {onclick: ferme(() => supprimeCree(x.b))}, 'Supprimer'), x.perso && el('button', {onclick: ferme(() => { const i = PERSO.indexOf(x.th); PERSO.splice(i, 1); store.set('themes', PERSO); idees(); toast('Thème supprimé', 'Annuler', () => { PERSO.splice(i, 0, x.th); store.set('themes', PERSO); idees(); }); })}, 'Supprimer')),
    x.id && el('div', {}, el('p', {class: 'aide', style: 'margin-bottom:8px'}, 'Ou l’ouvrir dans un autre montage :'), el('div', {class: 'ligne', onclick(){ $('dlg').close(); }}, ...boutonsStyle(x.fait, x.id))));
}
const detailDossier = x => el('dl', {class: 'det'}, [['À filmer', x.q], ['Famille', FAMILLES[x.fam]], x.bureau && ['À valider par le bureau', 'Les phrases de position, avant de mettre en ligne.'], x.demande && ['À demander à la personne', x.demande.join('\n')]].filter(Boolean).map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {style: 'white-space:pre-line'}, typo(v)))));
$('famI').replaceChildren(el('option', {value: ''}, 'Toutes les familles'), ...Object.entries(FAMILLES).map(([k, n]) => el('option', {value: k}, n))); $('famI').onchange = e => { famI = e.target.value; nbI = 12; idees(); };
$('chercheI').oninput = e => { cherI = e.target.value; nbI = 12; idees(); };
/* les anciens noms, appelés ailleurs, rafraîchissent la même liste */
const trouvees = idees, actus = idees, buzz = idees, fra = idees, themes = idees;

/* ---------- calendrier : une vidéo Buzz, une vidéo Politique, et on recommence chaque mois ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), auj = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const lundi = d => plus(d, -((d.getDay() + 6) % 7)), datesDu = d => window.DATES.map((x, i) => ({x, i})).filter(o => o.x[0] === iso(d).slice(5) && !o.x[7]), duJour = s => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8)), ecart = (a, b) => Math.round((duJour(b) - duJour(a)) / 864e5), cleMois = m => iso(m).slice(0, 7), nomMois = m => `${MOIS[m.getMonth()]} ${m.getFullYear()}`, maj1 = s => s.replace(/^./, c => c.toUpperCase());
const ANCRES = {'01-29': 'apres', '02-21': 'manouchian', '04-17': 'avril', '05-26': 'independances'}; /* thèmes à jour fixe */
const GRANDES = ['02-27', '04-24', '05-28', '08-01', '09-19', '10-22', '11-09', '12-07', '12-12'], CATS = {brut: 'Brut', buzz: 'Buzz', dossier: 'Dossier', fra: 'FRA', pol: 'Politique'}, CADENCES = {charte: 'La charte (conseillé)', 2: '2 par semaine', 3: '3 par semaine', 4: '4 par semaine', 5: '5 par semaine'}, VIDE = {buzz: 'Buzz à trouver', pol: 'Actu à choisir', brut: 'Clips à filmer', dossier: 'Dossier à choisir'};
let rythme = store.get('rythme2', 'charte'), lienPlan = null;
const catDe = p => ['buzz', 'brut', 'dossier'].includes(p.cat) ? p.cat : 'pol', autre = c => c === 'buzz' ? 'pol' : 'buzz', gardePlan = () => store.set('plan', PLAN),
  /* une vidéo FRA prend la place d’un buzz dans l’alternance, mais garde son nom et sa couleur */
  vuDe = p => catDe(p) === 'buzz' && (p.b ? BUZZ_DE(p.b)?.h : p.fra) ? 'fra' : catDe(p), cocheE = p => Object.keys(ETAPES).filter(k => p.f?.[k]).length;
/* une idée que personne n’a touchée : elle seule peut être remplacée */
const intacte = p => p.e === 'idee' && !p.pr && !p.man && !p.o && !cocheE(p);
const etape = (p, k) => p.cat === 'brut' && {faits: 'Clips filmés', images: 'Accord des personnes filmées'}[k] || ETAPES[k];
const avance = p => { const f = p.f || {}; p.e = f.ligne ? 'ligne' : f.montage && f.bureau ? 'prete' : p.pr || cocheE(p) ? 'prep' : 'idee'; };
const memeSujet = (p, o) => o.do ? p.do === o.do : o.fi ? p.fi === o.fi : o.b ? p.b === o.b : o.a ? p.a === o.a : o.th ? p.th === o.th : o.n != null && p.k === 'date' && p.n === o.n;
const inscris = o => { const p = {id: uid(), e: 'idee', f: {}, ...o}; PLAN.push(p); return p; };
/* les rendez-vous du mois : dates de lutte, échéances, et les vidéos buzz qui marchent mieux la veille */
function tempsForts(m){
  const mm = iso(m).slice(5, 7), y = m.getFullYear(), a = iso(auj()), L = [];
  BUZZ.filter(b => b.f && b.j.startsWith(mm)).forEach(b => L.push({d: `${y}-${b.j}`, cat: 'buzz', k: 'buzz', b: b.id, t: b.t, v: 3}));
  window.ACTUS.liste.filter(x => x.quand?.startsWith(cleMois(m))).forEach(x => L.push({d: x.quand, cat: 'pol', k: 'actu', a: x.id, t: x.t, v: 4}));
  Object.entries(ANCRES).filter(([j]) => j.startsWith(mm)).forEach(([j, id]) => { const x = THEMES.find(t => t.id === id); if (x) L.push({d: `${y}-${j}`, cat: 'pol', k: 'theme', th: id, t: x.t, v: 2}); });
  GRANDES.filter(j => j.startsWith(mm)).forEach(j => { const o = datesDu(duJour(`${y}-${j}`)).filter(o => o.x[3] === 3).sort((p, q) => (q.x[6] === 'fra') - (p.x[6] === 'fra'))[0]; if (o) L.push({d: `${y}-${j}`, cat: 'pol', k: 'date', n: o.i, t: o.x[2], v: 2}); });
  const out = []; L.filter(o => o.d >= a).sort((p, q) => p.d < q.d ? -1 : p.d > q.d ? 1 : q.v - p.v).forEach(o => { const z = out.at(-1), e = z ? ecart(z.d, o.d) : 99; if (e === 0 || (e < 3 && z.cat === o.cat)){ if (o.v > z.v) out[out.length - 1] = o; } else out.push(o); });
  return out.map(({v, ...o}) => o);
}
const pres = (d, n, test) => PLAN.some(p => Math.abs(ecart(p.d, d)) <= n && test(p));
function sujetBuzz(d, h){
  const j = b => b.j ? ((n => n < -180 ? n + 365 : n > 180 ? n - 365 : n)(ecart(d, `${d.slice(0, 4)}-${b.j}`))) : null; /* jours avant sa date */
  const L = BUZZ.filter(b => b.libre && (h == null || !!b.h === h) && !pres(d, 105, p => p.b === b.id) && !(b.f && j(b) > 0 && j(b) < 75)); const us = id => PLAN.filter(p => p.b === id).length, note = b => us(b.id) * 100 - (BUZZ_GARDES.has(b.id) ? 40 : 0) - (b.j && Math.abs(j(b)) < 25 ? 50 : 0) + (b.j && j(b) >= 25 && j(b) < 110 ? 60 : 0) + (b.h ? BUZZ.indexOf(b) - 50.5 : BUZZ.indexOf(b)) + (b.bureau ? 6 : 0);
  const b = L.sort((x, y) => note(x) - note(y))[0]; return b ? {k: 'buzz', b: b.id, t: b.t} : {k: 'buzz', t: VIDE.buzz};
}
function sujetPol(d, fond){
  if (!fond){ const g = store.get('trouvees', null)?.L.find(x => ecart(x.d || d, d) > -10 && ecart(x.d || d, d) < 60 && !PLAN.some(p => p.t === x.t)); if (g) return {k: 'actu', t: g.t, r: g.r, src: g.src, da: g.d}; const x = window.ACTUS.liste.filter(x => !x.quand && ecart(x.d, d) >= 0 && ecart(x.d, d) < 110 && !PLAN.some(p => p.a === x.id)).sort((p, q) => p.d < q.d ? 1 : -1)[0]; return x ? {k: 'actu', a: x.id, t: x.t} : {k: 'actu', t: VIDE.pol}; }
  const us = id => PLAN.filter(p => p.th === id).length, der = PLAN.filter(p => p.th && p.d < d).sort((p, q) => p.d < q.d ? 1 : -1)[0], pil = der && tousThemes().find(t => t.id === der.th)?.p, L = tousThemes().filter(t => !['actu', 'semaine', ...Object.values(ANCRES)].includes(t.id) && t.p !== pil && !pres(d, 90, p => p.th === t.id)).sort((x, y) => us(x.id) - us(y.id));
  return L[0] ? {k: 'theme', th: L[0].id, t: L[0].t} : {k: 'actu', t: VIDE.pol};
}
/* remplit les trous d’un mois en gardant l’alternance Buzz, Politique, Buzz, Politique */
function remplisMois(m){
  if (rythme === 'charte') return remplisCharte(m);
  const cle = cleMois(m), a = iso(auj()), deb = a > cle + '-01' ? a : cle + '-01', fin = iso(new Date(m.getFullYear(), m.getMonth() + 1, 0)); if (fin < a) return;
  tempsForts(m).forEach(o => { if (!PLAN.some(p => p.d === o.d) && !pres(o.d, 120, p => memeSujet(p, o))) inscris(o); });
  const T = [...PLAN].sort((p, q) => p.d < q.d ? -1 : 1), pas = 7 / rythme, dans = T.filter(p => p.d >= deb && p.d <= fin), av = T.filter(p => p.d < deb && ecart(p.d, deb) < 15).at(-1), suite = new Date(m.getFullYear(), m.getMonth() + 1, 1), ap = [T.find(p => p.d > fin), ...tempsForts(suite)].filter(p => p && ecart(fin, p.d) < 8).sort((p, q) => p.d < q.d ? -1 : 1)[0];
  const bornes = [av ? {d: av.d, cat: catDe(av)} : {d: iso(plus(duJour(deb), -1))}, ...dans.map(p => ({d: p.d, cat: catDe(p)})), ap ? {d: ap.d, cat: catDe(ap)} : {d: iso(plus(duJour(fin), 1))}], trous = [];
  for (let i = 1; i < bornes.length; i++){
    const p = bornes[i - 1], q = bornes[i], D = ecart(p.d, q.d); let n = Math.max(0, Math.round(D / pas) - 1);
    if (p.cat && q.cat && (n % 2 === 1) !== (p.cat === q.cat)) n = n && (n > D / pas - 1 || D / (n + 2) < 1.5) ? n - 1 : D >= 2 * (n + 2) - 1 || !n && D > 1 ? n + 1 : Math.max(0, n - 1);
    for (let k = 1; k <= n; k++){ const d = iso(plus(duJour(p.d), Math.round(D * k / (n + 1)))), cat = p.cat ? (k % 2 ? autre(p.cat) : p.cat) : q.cat ? ((n - k) % 2 ? q.cat : autre(q.cat)) : k % 2 ? 'buzz' : 'pol'; if (d >= a && d <= fin && !T.some(x => x.d === d)) trous.push({d, cat}); }
  }
  let np = 0; trous.forEach(o => inscris({...o, ...(o.cat === 'buzz' ? sujetBuzz(o.d) : sujetPol(o.d, np++ % 2))}));
  const F = store.get('mois', {}); F[cle] ??= 'plan'; store.set('mois', F); gardePlan();
}
/* le rythme de la charte : par semaine deux vidéos brutes et un buzz (une semaine sur deux, tiré de l’actu), et un dossier tous les quinze jours */
const LIBRES_B = ['section', 'relais', 'dehors', 'journee'];
const dossierPour = d => { const L = DOSSIERS.filter(x => !PLAN.some(p => p.do === x.id && Math.abs(ecart(p.d, d)) < 300)); return L.filter(x => { const e = ecart(d, d.slice(0, 4) + '-' + x.j); return !(e > 3 && e < 100); }).sort((x, y) => (['d-route', 'd-candidats'].includes(x.id) - ['d-route', 'd-candidats'].includes(y.id)))[0]; };
const brutPourLe = d => { const us = f => PLAN.filter(p => p.fmt === f).length, f = [...LIBRES_B].sort((x, y) => us(x) - us(y))[0]; return {k: 'brut', fmt: f, t: FORMATS_B[f].nom}; };
function remplisCharte(m){
  const cle = cleMois(m), a = iso(auj()), deb = a > cle + '-01' ? a : cle + '-01', fin = iso(new Date(m.getFullYear(), m.getMonth() + 1, 0)); if (fin < a) return; const y = cle.slice(0, 4), mm = cle.slice(5), ok = d => d >= deb && d <= fin && !PLAN.some(p => p.d === d), libre = d => [0, 1, -1, 2, -2].map(n => iso(plus(duJour(d), n))).find(ok), met = (d, o) => { const q = libre(d); if (q) inscris({...o, d: q}); return q; };
  window.ACTUS.liste.filter(x => x.quand >= deb && x.quand <= fin && !DOSSIERS.some(o => o.id === 'd-dink' && x.id === 'a-dink')).forEach(x => { if (!PLAN.some(p => p.a === x.id)) met(x.quand, {cat: 'pol', k: 'actu', a: x.id, t: x.t}); });
  const loin = (d, n) => !PLAN.some(p => catDe(p) === 'dossier' && Math.abs(ecart(p.d, d)) < n);
  DOSSIERS.filter(x => x.j.startsWith(mm)).sort((p, q) => p.j < q.j ? -1 : 1).forEach(x => { const d = y + '-' + x.j; if (d >= deb && !PLAN.some(p => p.do === x.id) && loin(d, 9)) met(d, {cat: 'dossier', k: 'dossier', do: x.id, t: x.t}); });
  for (let d = plus(lundi(duJour(deb)), 6); iso(d) <= fin; d = plus(d, 7)){ const k = iso(d), x = k >= deb && ecart(a, k) > 9 && loin(k, 12) && dossierPour(k); if (x) met(k, {cat: 'dossier', k: 'dossier', do: x.id, t: x.t}); }
  let sem = Math.round(ecart('2026-01-05', iso(lundi(duJour(deb)))) / 7);
  for (let l = lundi(duJour(deb)); iso(l) <= fin; l = plus(l, 7), sem++){
    const J = [0, 1, 2, 3, 4, 5, 6].map(n => iso(plus(l, n))), D = J.filter(d => d >= deb && d <= fin), dans = c => PLAN.filter(p => J.includes(p.d) && catDe(p) === c).length; if (!D.length) continue; const passe = j => D.includes(y + '-' + j);
    if (!dans('buzz') && !dans('pol')){
      const F = BUZZ.filter(b => b.f && passe(b.j) && !(b.id === 'b-1988' && PLAN.some(p => p.do === 'd-1988' && J.includes(p.d))) && !pres(y + '-' + b.j, 120, p => p.b === b.id)).sort((p, q) => BUZZ_GARDES.has(q.id) - BUZZ_GARDES.has(p.id))[0], g = GRANDES.find(passe), jeudi = J[3];
      if (F && (BUZZ_GARDES.has(F.id) || !g || Math.abs(ecart(y + '-' + F.j, y + '-' + g)) < 3)) met(y + '-' + F.j, {cat: 'buzz', k: 'buzz', b: F.id, t: F.t});
      else if (g){ const o = datesDu(duJour(y + '-' + g)).filter(o => o.x[3] === 3).sort((p, q) => (q.x[6] === 'fra') - (p.x[6] === 'fra'))[0]; if (o) met(y + '-' + g, {cat: 'pol', k: 'date', n: o.i, t: o.x[2]}); }
      else if (D.includes(jeudi)) met(jeudi, sem % 2 ? {cat: 'pol', ...sujetPol(jeudi, 0)} : {cat: 'buzz', ...sujetBuzz(jeudi)});
    }
    A_FILMER.filter(x => x.j && passe(x.j)).forEach(x => { if (dans('brut') < 2 && !PLAN.some(p => p.fi === x.id)) met(y + '-' + x.j, {cat: 'brut', k: 'brut', fi: x.id, t: x.t}); });
    const px = A_FILMER.find(x => x.id === 'f-passe'); if (dans('brut') < 2 && D.includes(J[1]) && !PLAN.some(p => p.fi === px.id && J.includes(p.d))) met(J[1], {cat: 'brut', k: 'brut', fi: px.id, t: px.t});
    if (dans('brut') < 2 && D.includes(J[5])) met(J[5], {cat: 'brut', ...brutPourLe(J[5])});
  }
  const F = store.get('mois', {}); F[cle] ??= 'plan'; store.set('mois', F); gardePlan();
}
function relanceMois(m){
  const cle = cleMois(m), a = iso(auj()), av = [...PLAN]; PLAN = PLAN.filter(p => !(p.d.startsWith(cle) && p.d >= a && intacte(p))); remplisMois(m); cal(); return () => { PLAN = av; gardePlan(); cal(); };
}
/* les actus trouvées prennent la place des cases Politique que personne n’a commencées */
function placeTrouvees(m){
  const g = store.get('trouvees', null), a = iso(auj()), cle = cleMois(m); if (!g) return 0; const la = PLAN.filter(p => p.d.startsWith(cle) && p.d >= a && catDe(p) === 'pol' && intacte(p)), fond = la.filter(p => p.k === 'theme' && !Object.values(ANCRES).includes(p.th)), F = [...la.filter(p => p.k === 'actu' && !window.ACTUS.liste.some(x => x.id === p.a && x.quand)), ...fond.slice(0, Math.max(0, fond.length - 1))].sort((p, q) => p.d < q.d ? -1 : 1); /* on garde toujours un thème de fond */
  const L = g.L.filter(x => !PLAN.some(p => p.t === x.t)).sort((x, y) => (y.d > a) - (x.d > a)); let n = 0;
  for (const x of L){ if (!F.length) break; const i = x.d > a ? F.findLastIndex(p => p.d <= x.d) : 0, p = F.splice(Math.max(0, i), 1)[0]; delete p.a; delete p.th; Object.assign(p, {k: 'actu', t: x.t, r: x.r, src: x.src, da: x.d}); n++; }
  gardePlan(); return n;
}
function actusDuMois(m, b){
  const nom = nomMois(m), fini = j => { const L = rangeActus(j); trouvees(); const n = placeTrouvees(m), F = store.get('mois', {}); F[cleMois(m)] = 'fait'; store.set('mois', F); cal(); toast(n ? `${n} ${n > 1 ? 'actus placées' : 'actu placée'} dans ${nom}. Les autres sont dans Idées, rayon Actu.` : `${L.length} actus trouvées. Tout était déjà choisi dans ${nom} : elles t’attendent dans Idées, rayon Actu.`); };
  if (!IA || !IAweb) return parCopie(consigneActus(jourLong(), '', nom), `Les actus de ${nom}`, fini);
  return demande(b, 'Recherche des actus du mois…', async () => fini(litReponse((await IA(consigneActus(jourLong(), '', nom), {webSearch: true, modelTier: 'default', cache: false})).text)));
}
let moisVu = new Date(auj().getFullYear(), auj().getMonth(), 1);
const jourCourt = s => { const d = duJour(s); return `${['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'][d.getDay()]} ${d.getDate()} ${['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()]}`; };
/* le bandeau de début de mois */
function nouveauMois(){
  const cle = cleMois(moisVu), a = auj(), e = store.get('mois', {})[cle], passe = cle < cleMois(a), proche = ecart(iso(a), cle + '-01') <= 10, z = $('nvMois'); z.hidden = passe || e === 'fait' || (e === 'plan' && !proche); if (z.hidden) return;
  const nom = MOIS[moisVu.getMonth()], F = tempsForts(moisVu);
  if (!e) z.replaceChildren(el('h3', {}, `${maj1(nom)} n’est pas encore préparé`), F.length && el('p', {}, 'Rendez-vous déjà connus : ' + F.map(o => `${+o.d.slice(8)} ${nom}, ${o.t}`).join(' ; ') + '.'), el('div', {}, el('button', {class: 'fort', onclick(){ remplisMois(moisVu); cal(); }}, `Préparer ${nom}`)));
  else { const b = el('button', {class: 'fort', onclick(){ actusDuMois(moisVu, b); }}, `Mettre les actus de ${nom}`); z.replaceChildren(el('h3', {}, `Nouveau mois : ${nom}`), el('p', {}, 'Cherche les nouvelles actus : elles remplacent les cases Politique que personne n’a commencées.'), el('div', {class: 'ligne'}, b, el('button', {onclick(){ const F = store.get('mois', {}); F[cle] = 'fait'; store.set('mois', F); cal(); }}, 'Garder le plan tel quel'))); }
}
function aFaire(){
  const a = iso(auj()), L = PLAN.filter(p => p.e !== 'ligne' && ecart(a, p.d) >= -10 && ecart(a, p.d) <= 21).sort((p, q) => p.d < q.d ? -1 : 1).slice(0, 3); $('faire').hidden = !L.length;
  $('faire').replaceChildren(el('h2', {}, 'À faire maintenant'), el('ul', {class: 'faire'}, L.map(p => { const k = Object.keys(ETAPES).find(k => !p.f?.[k]);
    return el('li', {}, el('span', {class: 'num quand' + (p.d < a ? ' tard' : '')}, jourCourt(p.d)), el('span', {class: 'cat ' + vuDe(p)}, CATS[vuDe(p)]), el('button', {class: 'lien', onclick(){ fiche(p); }}, typo(p.t)), el('label', {class: 'case'}, el('input', {type: 'checkbox', onchange(){ p.f = {...p.f, [k]: 1}; avance(p); gardePlan(); setTimeout(cal, 250); }}), etape(p, k))); })));
}
let tenu = null;
function cal(){
  $('mois').textContent = maj1(nomMois(moisVu)); const fin = new Date(moisVu.getFullYear(), moisVu.getMonth() + 1, 0), a = iso(auj()), N = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], out = N.map(n => el('div', {class: 'jh'}, n));
  for (let d = lundi(moisVu); d <= fin || d.getDay() !== 1; d = plus(d, 1)){
    const k = iso(d), hors = d.getMonth() !== moisVu.getMonth(), it = hors ? [] : PLAN.filter(p => p.d === k), id = hors || !$('idees').checked ? [] : datesDu(d).filter(o => !it.some(p => p.k === 'date' && p.n === o.i)).slice(0, 4), nom = `${N[(d.getDay() + 6) % 7]} ${d.getDate()}`;
    out.push(el('div', {class: ['j', hors && 'hors', k === a && 'auj', !it.length && !id.length && 'rien'].filter(Boolean).join(' '), ...(hors ? {} : {ondragover(e){ if (tenu){ e.preventDefault(); e.currentTarget.classList.add('sur'); } }, ondragleave(e){ e.currentTarget.classList.remove('sur'); }, ondrop(e){ e.preventDefault(); if (tenu){ tenu.d = k; tenu.man = 1; tenu = null; gardePlan(); cal(); } }})},
      el('div', {class: 'jt'}, el('b', {}, hors ? '' : innerWidth < 761 ? nom : d.getDate()), !hors && k >= a && el('button', {class: 'ajout', 'aria-label': `Ajouter une vidéo le ${nom.toLowerCase()}`, onclick(){ ajoute(k); }}, '+')),
      it.map(p => el('button', {class: `pas ${vuDe(p)}${p.e === 'ligne' ? ' fait' : ''}`, draggable: true, ondragstart(e){ tenu = p; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', p.t); }, ondragend(){ tenu = null; document.querySelectorAll('.sur').forEach(x => x.classList.remove('sur')); }, onclick(){ fiche(p); }}, el('span', {class: 'qui'}, CATS[catDe(p)]), typo(p.t), p.e !== 'idee' && el('span', {class: 'ou'}, p.e === 'ligne' ? 'En ligne' : `${cocheE(p)} sur ${Object.keys(ETAPES).length}`))),
      id.map(o => el('button', {class: 'pas idee', onclick(){ const p = inscris({d: k, cat: 'pol', k: 'date', n: o.i, t: o.x[2], man: 1}); gardePlan(); cal(); fiche(p); }}, o.x[2]))));
  }
  $('cal').replaceChildren(...out); const M = PLAN.filter(p => p.d.startsWith(cleMois(moisVu))), nb = c => M.filter(p => vuDe(p) === c).length; $('compte').textContent = M.length ? `${['brut', 'buzz', 'fra', 'dossier', 'pol'].filter(nb).map(c => nb(c) + ' ' + {brut: 'brutes', buzz: 'buzz', fra: 'FRA', dossier: 'dossiers', pol: 'politiques'}[c]).join(', ')} ; ${M.filter(p => p.e === 'ligne').length} en ligne` : '';
  $('remplir').hidden = !store.get('mois', {})[cleMois(moisVu)] || cleMois(moisVu) < cleMois(auj()); nouveauMois(); aFaire(); bilan();
}
/* ce qui marche : les chiffres notés sur les vidéos en ligne, par genre */
const mediane = L => { const S = [...L].sort((a, b) => a - b), n = S.length; return n ? n % 2 ? S[n >> 1] : (S[n / 2 - 1] + S[n / 2]) / 2 : 0; }, nbFr = n => Math.round(n).toLocaleString('fr');
function bilan(){
  const L = PLAN.filter(p => p.v?.vues > 0); $('bilan').hidden = !L.length; if (!L.length) return; const C = Object.keys(CATS).map(c => [c, L.filter(p => vuDe(p) === c)]).filter(x => x[1].length).map(([c, X]) => ({c, X, m: mediane(X.map(p => p.v.vues))})).sort((a, b) => b.m - a.m), top = [...L].sort((a, b) => b.v.vues - a.v.vues).slice(0, 3);
  $('bilanC').replaceChildren(el('ul', {class: 'faire'}, C.map(({c, X, m}) => el('li', {style: 'grid-template-columns:7em 1fr'}, el('span', {class: 'cat ' + c}, CATS[c]), el('span', {class: 'num'}, `${nbFr(m)} vues au milieu, ${nbFr(mediane(X.map(p => p.v.partages || 0)))} partages, sur ${X.length} vidéo${X.length > 1 ? 's' : ''}`)))), el('p', {}, 'Les plus vues : ' + top.map(p => `${typo(p.t)} (${nbFr(p.v.vues)})`).join(' ; ') + '.'), L.length < 6 && el('p', {class: 'aide'}, 'Encore peu de vidéos notées : attends un mois avant de changer le rythme.'));
}
/* une nouvelle vidéo : de l’autre catégorie que la précédente */
function ajoute(k){ const av = PLAN.filter(p => p.d < k).sort((p, q) => p.d < q.d ? 1 : -1)[0], cat = av ? autre(catDe(av)) : 'buzz', p = inscris({d: k, cat, man: 1, ...(cat === 'buzz' ? sujetBuzz(k) : sujetPol(k, 0))}); gardePlan(); moisVu = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, 1); cal(); fiche(p); }
const LISTES = {brut: () => ({'Vidéos à filmer': A_FILMER.map(x => ['f:' + x.id, x.t]), 'Formats libres': Object.entries(FORMATS_B).map(([k, f]) => ['m:' + k, f.nom])}), dossier: () => Object.fromEntries(Object.entries(FAMILLES).map(([k, n]) => [n, DOSSIERS.filter(x => x.fam === k).map(x => ['d:' + x.id, x.t])])), buzz: () => ({'Vidéos buzz': BUZZ.filter(b => !b.h && !estHistoire(b)).map(b => ['b:' + b.id, b.t]), 'Histoire': BUZZ.filter(b => !b.h && estHistoire(b)).map(b => ['b:' + b.id, b.t]), 'Vidéos FRA': BUZZ.filter(b => b.h).map(b => ['b:' + b.id, b.t])}), pol: () => ({'Actus prêtes': window.ACTUS.liste.map(x => ['a:' + x.id, x.t]), 'Actus trouvées': (store.get('trouvees', null)?.L || []).map((x, i) => ['x:' + i, x.t]), 'Thèmes de fond': tousThemes().map(t => ['t:' + t.id, t.t])})};
function changeSujet(p, v){
  const [g, id] = [v.slice(0, 1), v.slice(2)]; ['b', 'a', 'th', 'n', 'r', 'src', 'da', 's', 'do', 'fi', 'fmt'].forEach(k => delete p[k]); p.man = 1;
  if (g === 'b') Object.assign(p, {k: 'buzz', b: id, t: BUZZ_DE(id).t}); else if (g === 'a') Object.assign(p, {k: 'actu', a: id, t: window.ACTUS.liste.find(x => x.id === id).t}); else if (g === 't') Object.assign(p, {k: 'theme', th: id, t: tousThemes().find(t => t.id === id).t});
  else if (g === 'd') Object.assign(p, {k: 'dossier', do: id, t: DOSSIERS.find(x => x.id === id).t}); else if (g === 'f') Object.assign(p, {k: 'brut', fi: id, t: A_FILMER.find(x => x.id === id).t}); else if (g === 'm') Object.assign(p, {k: 'brut', fmt: id, t: FORMATS_B[id].nom});
  else if (g === 'x'){ const x = store.get('trouvees', null).L[+id]; Object.assign(p, {k: 'actu', t: x.t, r: x.r, src: x.src, da: x.d}); } else Object.assign(p, {k: catDe(p) === 'pol' ? 'actu' : p.cat, t: VIDE[catDe(p)]});
  gardePlan(); cal(); fiche(p);
}
function fiche(p){
  p.f ??= {}; const bz = p.b && BUZZ_DE(p.b), ac = p.a && window.ACTUS.liste.find(x => x.id === p.a), th = p.th && tousThemes().find(t => t.id === p.th), dt = p.k === 'date' && window.DATES[p.n], dos = p.do && DOSSIERS.find(x => x.id === p.do), fil = p.fi && A_FILMER.find(x => x.id === p.fi), brt = catDe(p) === 'brut', lie = PL.find(x => x.id === p.pr), libre = !bz && !ac && !th && !dt && !dos && !fil && !p.fmt, vide = Object.values(VIDE).includes(p.t), an = +p.d.slice(0, 4);
  const ch = (k, v) => { p[k] = v; p.man = 1; gardePlan(); cal(); }, sel = bz ? 'b:' + p.b : ac ? 'a:' + p.a : th ? 't:' + p.th : dos ? 'd:' + p.do : fil ? 'f:' + p.fi : p.fmt ? 'm:' + p.fmt : '', G = LISTES[catDe(p)]();
  const creer = async e => {
    if (brt){ $('dlg').close(); return brutPour({f: fil ? fil.f : p.fmt || 'journee', nom: vide ? '' : p.t, idee: fil, plan: p.id}); }
    if (libre && vide){ $('dlg').querySelector('.sujet')?.focus(); return toast('Choisis un sujet dans la liste, ou écris le tien.'); }
    if (libre && (IA || p.k === 'buzz' || p.r)){ const s = [p.t, p.da && `(${dateFr(p.da)})`, p.r, p.o, p.src?.length && 'Sources déjà trouvées : ' + p.src.map(s => s.join(' ')).join(' ; ')].filter(Boolean).join('\n'); lienPlan = p; if (IA) e.target.textContent = 'Écriture en cours…'; return prepareVideo(s, e.target, catDe(p) === 'buzz'); }
    let q; if (dos) q = projetDossier(dos); else if (bz) q = projetBuzz(bz); else if (ac) q = projetActu(ac); else if (th) q = projetTheme(th); else if (dt) q = projetDate(dt, an); else { q = projetVide('actu', p.t); q.scenes[0].texte = p.t; q.legende = legendeVide(p.t); }
    p.pr = q.id; avance(p); gardePlan(); cal(); $('dlg').close(); await ouvre(q); onglet('video');
  };
  ouvreDlg(vide ? CATS[vuDe(p)] : typo(p.t),
    el('div', {class: 'deux'}, champ('Catégorie', choix(CATS, vuDe(p), v => { p.cat = v === 'fra' ? 'buzz' : v; p.fra = v === 'fra' ? 1 : 0; if (!lie && v === 'brut') return changeSujet(p, 'm:' + brutPourLe(p.d).fmt); if (!lie && v === 'dossier') return changeSujet(p, 'd:' + (dossierPour(p.d) || DOSSIERS[0]).id); if (!lie){ const o = v === 'pol' ? sujetPol(p.d, 0) : sujetBuzz(p.d, v === 'fra'); return changeSujet(p, o.b ? 'b:' + o.b : o.a ? 'a:' + o.a : ''); } p.man = 1; gardePlan(); cal(); })), champ('Jour', el('input', {type: 'date', value: p.d, onchange(e){ if (e.target.value) ch('d', e.target.value); }}))),
    !lie && champ('Sujet', el('select', {onchange: e => changeSujet(p, e.target.value)}, el('option', {value: '', selected: !sel}, dt ? p.t : 'Mon propre sujet'), Object.entries(G).filter(([, L]) => L.length).map(([n, L]) => el('optgroup', {label: n}, L.map(([v, t]) => el('option', {value: v, selected: v === sel}, t)))))),
    libre && champ('Le fait, en une phrase', el('input', {class: 'sujet', value: vide ? '' : p.t, oninput(e){ ch('t', e.target.value.trim() || VIDE[catDe(p)]); }})),
    p.r && el('p', {}, p.r), ac && el('p', {}, typo(ac.r)), th && el('p', {}, th.a), dt && el('p', {class: 'aide'}, dt[1] ? `${+p.d.slice(8)} ${MOIS[+p.d.slice(5, 7) - 1]} ${dt[1]}, il y a ${an - dt[1]} ans.` : 'Fête annuelle.', dt[4] ? ' ' + dt[4] : ''),
    dos && detailDossier(dos), fil && el('div', {}, el('p', {}, fil.q), el('ul', {class: 'regles2'}, fil.plans.map(x => el('li', {}, x)))), !fil && p.fmt && el('p', {}, FORMATS_B[p.fmt].but),
    bz && detailBuzz(bz), (ac?.src || dos?.src || p.src)?.length && liens(ac?.src || dos?.src || p.src),
    p.f.ligne && el('fieldset', {class: 'etapes'}, el('legend', {}, 'Ses chiffres, une semaine après'), el('div', {class: 'deux'}, [['vues', 'Vues'], ['partages', 'Partages'], ['duree', 'Durée regardée en moyenne, en secondes']].map(([k, n]) => champ(n, el('input', {type: 'number', min: 0, inputMode: 'numeric', value: p.v?.[k] ?? '', oninput(e){ p.v = {...p.v, [k]: +e.target.value || 0}; gardePlan(); bilan(); }}))))),
    el('fieldset', {class: 'etapes'}, el('legend', {}, 'À faire'), Object.entries(ETAPES).map(([k, n]) => el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: !!p.f[k], onchange(e){ p.f[k] = e.target.checked ? 1 : 0; avance(p); gardePlan(); cal(); if (k === 'ligne') fiche(p); }}), etape(p, k)))),
    champ('Notes : qui s’en occupe, ce qu’il manque', el('textarea', {value: p.o || '', rows: 3, oninput(e){ ch('o', e.target.value); }})),
    el('div', {class: 'ligne'}, el('button', {class: 'fort', onclick: lie ? () => { $('dlg').close(); ouvre(lie); onglet('video'); } : creer}, lie ? 'Ouvrir la vidéo' : brt ? 'Monter mes clips' : bz || ac || dos ? 'Ouvrir la vidéo' : 'Créer la vidéo'), el('button', {onclick(){ $('dlg').close(); PLAN.splice(PLAN.indexOf(p), 1); gardePlan(); cal(); toast('Retirée du calendrier', 'Annuler', () => { PLAN.push(p); gardePlan(); cal(); }); }}, 'Retirer du calendrier')));
}
$('moisP').onclick = () => { moisVu = new Date(moisVu.getFullYear(), moisVu.getMonth() - 1, 1); cal(); }; $('moisS').onclick = () => { moisVu = new Date(moisVu.getFullYear(), moisVu.getMonth() + 1, 1); cal(); };
$('idees').onchange = cal; $('remplir').onclick = () => { const f = relanceMois(moisVu); toast('Mois refait. Les vidéos commencées ou modifiées n’ont pas bougé.', 'Annuler', f); };
$('rythme').replaceChildren(...[...choix(CADENCES, rythme, () => {}).children]); $('rythme').value = rythme; $('rythme').onchange = e => { const av = rythme; rythme = +e.target.value || 'charte'; store.set('rythme2', rythme); const f = relanceMois(moisVu); toast('Le mois est refait à ce rythme.', 'Annuler', () => { rythme = av; store.set('rythme2', av); $('rythme').value = av; f(); }); };
const poseCal = o => { const p = inscris({man: 1, ...o}); gardePlan(); cal(); toast(`Placée le ${jourCourt(p.d)}`, 'Voir', () => { moisVu = new Date(+p.d.slice(0, 4), +p.d.slice(5, 7) - 1, 1); onglet('cal'); fiche(p); }); }, prochainLibre = () => { let d = plus(auj(), 1); while (PLAN.some(p => p.d === iso(d))) d = plus(d, 1); return iso(d); };
const placeActu = a => { const v = PLAN.find(p => p.a === a.id && p.e !== 'ligne'); if (v){ moisVu = new Date(+v.d.slice(0, 4), +v.d.slice(5, 7) - 1, 1); onglet('cal'); return fiche(v); } poseCal({d: a.quand && a.quand >= iso(auj()) ? a.quand : prochainLibre(), cat: 'pol', k: 'actu', a: a.id, t: a.t}); };
$('ajActu').onclick = () => ajoute(cleMois(moisVu) > cleMois(auj()) ? iso(moisVu) : prochainLibre());
$('ics').onclick = () => {
  const e = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n'), pl = l => { const o = []; let c = '', n = 0; for (const x of l){ const b = new TextEncoder().encode(x).length; if (n + b > 73){ o.push(c); c = ' '; n = 1; } c += x; n += b; } o.push(c); return o.join('\r\n'); }, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//NorStudio Video//FR'];
  [...PLAN].sort((a, b) => a.d < b.d ? -1 : 1).forEach(p => { const d = new Date(p.d + 'T12:00'), reste = Object.keys(ETAPES).filter(k => !p.f?.[k]).map(k => '- ' + etape(p, k)); L.push('BEGIN:VEVENT', `UID:${p.id}@norstudio-video`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${p.d.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${iso(plus(d, 1)).replace(/-/g, '')}`, `SUMMARY:${e(`${CATS[vuDe(p)]} : ${p.t}`)}`, `CATEGORIES:${CATS[vuDe(p)]}`, ...(p.o || reste.length ? [`DESCRIPTION:${e([p.o, reste.length && 'À faire :\n' + reste.join('\n')].filter(Boolean).join('\n\n'))}`] : []), 'END:VEVENT'); });
  L.push('END:VCALENDAR'); enregistre('calendrier-videos-nor-seround.ics', new Blob([L.map(pl).join('\r\n') + '\r\n'], {type: 'text/calendar'}));
};

/* ---------- onglets Buzz et FRA ---------- */
const projetBuzz = b => { const P = projetActu(b); P.serie = ''; P.buzz = b.id; P.src = b.src; P.sources = b.src.map(x => x[0]).join(' ; '); return P; };
/* les autres montages d'une vidéo prête, ouverts d'un clic */
const boutonsStyle = (fait, id) => [['mixte', 'Version mixte'], ...(ORIGINE.choc.has(id) ? [['mixteR', 'Mixte rouge']] : [['choc', 'Version jaune']]), ['mixteJ', 'Mixte jaune']].map(([k, n]) => el('button', {async onclick(){ const p = fait(); p.style = k; await ouvre(p); onglet('video'); }}, n));
const detailBuzz = b => el('dl', {class: 'det'}, [['Pourquoi ça fait réagir', b.r], ['Images à trouver ou à tourner', b.film], ['Dans les commentaires', b.mod]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, typo(v)))), el('div', {}, liens(b.src)));

/* ---------- thèmes ---------- */
const surligne = s => typo(s).split(/(\*[^*]+\*)/).map(x => x[0] === '*' ? el('mark', {}, x.slice(1, -1)) : x);
const ajTheme = () => {
  const n = {t: '', h: '', a: '', p: 'memoire', m: 'trois'}; const lie = k => ({oninput(e){ n[k] = e.target.value; }});
  ouvreDlg('Ajouter un thème', champ('Thème', el('input', lie('t'))), champ('Accroche des 3 premières secondes', el('input', lie('h')), 'Un mot entre *astérisques* passe en jaune.'), champ('Angle, ce qu’on veut dire', el('textarea', lie('a'))), el('div', {class: 'deux'}, champ('Famille', choix(PILIERS, n.p in PILIERS ? n.p : 'artsakh', v => { n.p = v; })), champ('Modèle', choix(Object.fromEntries(Object.entries(MODELES).map(([k, m]) => [k, m.nom])), n.m, v => { n.m = v; }))),
    el('div', {}, el('button', {class: 'fort', onclick(){ if (!n.t.trim()) return toast('Donne un nom au thème.'); PERSO.unshift({id: uid(), ...n, h: n.h.trim() || '[Accroche]'}); store.set('themes', PERSO); $('dlg').close(); idees(); }}, 'Ajouter')));
};

/* ---------- charte ---------- */
const EX = {serie: '', scenes: [S('accroche', {tag: 'Actualité', alerte: true, texte: 'Une accroche avec *un mot clé*'}), S('fait', {tag: 'Le contexte', titre: 'Un titre *court*', texte: 'Puis une ou deux phrases qui expliquent, sans jargon.', source: 'média, date'}), S('chiffre', {fond: 'jaune', valeur: '24', texte: 'Un chiffre, et ce qu’il compte', source: 'à citer, toujours'}), S('fin')]};
let polices = [];
function exemples(){ [...$('exs').children].forEach((c, i) => reduit(c, EX, pose(i, EX))); }
function reglages(){
  const mut = (k, v) => { CH[k] = v; const d = {}; for (const q in CH) if (JSON.stringify(CH[q]) !== JSON.stringify(window.CHARTE_DEFAUT[q])) d[q] = CH[q]; store.set('charte', d); CACHE.clear(); exemples(); vignettes(); if (!joue) peins(); };
  const coul = (k, n) => champ(n, el('input', {type: 'color', value: CH.couleurs[k], oninput(e){ mut('couleurs', {...CH.couleurs, [k]: e.target.value}); }})), P1 = ['Anton', 'Bebas Neue', 'Oswald', 'Montserrat', 'Playfair Display', ...polices], P2 = ['Archivo', 'Work Sans', ...polices], o = L => Object.fromEntries(L.map(x => [x, x])), pol = async (k, v) => { await police(v); mut(k, v); };
  $('reglages').replaceChildren(el('div', {class: 'deux'}, coul('accent', 'Accent'), coul('sombre', 'Fond sombre'), coul('clair', 'Clair'), coul('alerte', 'Alerte')),
    el('div', {class: 'deux'}, champ('Police des titres', choix(o(P1), CH.policeTitre, v => pol('policeTitre', v))), champ('Police des textes', choix(o(P2), CH.policeTexte, v => pol('policeTexte', v))), champ('Transition', choix({volet: 'Volet de couleur', flash: 'Éclair', fondu: 'Fondu', coupe: 'Coupe franche'}, CH.transition, v => mut('transition', v))), champ('Traitement des photos', choix({contraste: 'Contrasté', nb: 'Noir et blanc', aucun: 'Aucun'}, CH.traitement, v => mut('traitement', v)))),
    el('div', {class: 'deux'}, champ('Compte Instagram', el('input', {value: CH.compteInsta, oninput(e){ mut('compteInsta', e.target.value); }})), champ('Compte TikTok', el('input', {value: CH.compteTiktok, oninput(e){ mut('compteTiktok', e.target.value); }})), champ('Signature', el('input', {value: CH.signature, oninput(e){ mut('signature', e.target.value); }}))),
    el('div', {class: 'ligne'}, [['logo', 'Logo'], ['barre', 'Barre de progression'], ['grain', 'Grain']].map(([k, n]) => el('label', {class: 'case'}, el('input', {type: 'checkbox', checked: CH[k], onchange(e){ mut(k, e.target.checked); }}), n)),
      fichier('Importer une police', '.ttf,.otf,.woff,.woff2', async f => { const nom = f.name.replace(/\.\w+$/, '').replace(/["\\]/g, ''); await ajoutePolice(nom, f); await idb('polices', 'readwrite', s => s.put(f, nom)); reglages(); toast(`Police « ${nom} » ajoutée aux deux listes`); }),
      el('button', {onclick(){ CH = structuredClone(window.CHARTE_DEFAUT); store.set('charte', {}); CACHE.clear(); reglages(); exemples(); vignettes(); peins(); }}, 'Revenir au départ')));
}
async function ajoutePolice(nom, f){ const x = new FontFace(nom, await f.arrayBuffer()); await x.load(); document.fonts.add(x); if (!polices.includes(nom)) polices.push(nom); }
async function police(n){ try { await Promise.all([...[400, 600, 800].map(w => `${w} 40px`), ...(n === 'Archivo' ? ['900 expanded 40px', 'italic 900 condensed 40px', '500 40px'] : [])].map(w => document.fonts.load(`${w} "${n}"`, 'Aé'))); } catch {} CACHE.clear(); }
function regles(){
  const notes = store.get('notes', {});
  $('regles').replaceChildren(...window.CHARTE_REGLES.map(r => el('div', {class: 'carte regle ' + r.etat}, el('h3', {}, r.t), el('ul', {}, r.l.map(x => el('li', {}, x))), r.etat === 'vide' && champ('À compléter', el('textarea', {value: notes[r.t] || '', oninput(e){ notes[r.t] = e.target.value; store.set('notes', notes); }})))));
}
const CLES = ['projets', 'plan', 'mois', 'themes', 'crees', 'charte', 'notes'];
$('sauve').onclick = () => { gardeVite(); enregistre(`norstudio-video-${iso(auj())}.json`, new Blob([JSON.stringify({norstudioVideo: 1, ...Object.fromEntries(CLES.map(k => [k, store.get(k, null)]))})], {type: 'application/json'})); };
$('ouvre').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const j = JSON.parse(await f.text()); if (!j.norstudioVideo) throw 0; const av = Object.fromEntries(CLES.map(k => [k, store.get(k, null)])); const met = o => { CLES.forEach(k => o[k] != null && store.set(k, o[k])); PL = store.get('projets', []).filter(p => p?.scenes?.length && p.scenes.every(s => TYPES[s.type])); PLAN = store.get('plan', []); PERSO = store.get('themes', []); chargeCrees(); CH = {...structuredClone(window.CHARTE_DEFAUT), ...store.get('charte', {})}; CACHE.clear(); cal(); themes(); reglages(); regles(); exemples(); ouvre(PL[0] || projetVide('actu')); }; met(j); toast('Sauvegarde ouverte', 'Annuler', () => met(av)); } catch { toast('Ce fichier n’est pas une sauvegarde de NorStudio Vidéo.'); } };

/* ---------- démarrage ---------- */
const ANCIENS = {buzz: 'buzz', fra: 'hist', actu: 'actu', themes: 'theme'}, SOUS = {moi: 'creer', sujet: 'creer', brut: 'creer'};
function onglet(t){
  if (ANCIENS[t]){ rayonI = ANCIENS[t]; t = 'idees'; } if (!$('t-' + t)) t = 'creer'; pause(); if (t === 'moi') pageMoi(); else { MOI.ferme?.(); MOI.fermeV?.(); }
  document.querySelectorAll('main>[role=tabpanel]').forEach(x => { x.hidden = x.id !== 't-' + t; }); document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === (SOUS[t] || t))); store.set('onglet4', SOUS[t] || t);
  if (t === 'cal') cal(); if (t === 'idees') idees(); if (t === 'creer') accueil(); if (t === 'sujet') peinsGenre(); if (t === 'brut') pageBrut(); if (t === 'charte') exemples(); scrollTo(0, 0);
}
/* les quatre portes de l'accueil */
function va_(k){ if (k === 'disc' || k === 'voix'){ onglet('moi'); if (!MOI.marche) DISC.montre(k); } else if (k === 'brut') brutPour(); else { onglet(k); if (k === 'sujet') $('sujetActu').focus(); } }
let jetA = 0; async function accueil(){
  $('nbIdees').textContent = `${fichesI().filter(x => x.fait && x.r !== 'theme').length} vidéos déjà écrites : buzz, dossiers, actu, histoire.`; const L = PL.slice(0, 5), jt = ++jetA; $('reprendre').hidden = !L.length;
  const C = L.map(p => el('canvas', {width: 270, height: 480})); $('reprises').replaceChildren(...L.map((p, i) => el('button', {class: 'vig8', async onclick(){ await ouvre(p); onglet('video'); }}, C[i], p.titre || 'Sans nom')));
  for (let i = 0; i < L.length; i++){ try { await chargeMedias(L[i]); } catch {} if (jt !== jetA || $('t-creer').hidden) return; try { reduit(C[i], L[i], pose(0, L[i])); } catch (e){ console.error(e); } }
}
document.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => onglet(b.dataset.tab); }); document.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => va_(b.dataset.va); });
/* les menus « Plus » se ferment dès qu'on a choisi */
document.addEventListener('click', e => document.querySelectorAll('.menu[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('.menu>div button')) d.open = false; })); addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.menu[open]').forEach(d => { d.open = false; d.querySelector('summary').focus(); }); });
$('reperes').replaceChildren(...REPERES.map(([n, t]) => el('li', {}, el('b', {class: 'num'}, n), ' ', t)));
let lz = innerWidth < 761; addEventListener('resize', () => { if (lz !== innerWidth < 761){ lz = !lz; cal(); } });
(async () => {
  $('logoTop').src = window.LOGOS.blanc;
  /* nouveau calendrier alterné : les anciennes idées jamais commencées laissent la place, tout le reste est gardé */
  const m0 = new Date(auj().getFullYear(), auj().getMonth(), 1), m1 = new Date(auj().getFullYear(), auj().getMonth() + 1, 1); let ancien = null;
  if (Array.isArray(PLAN) && store.get('ligne', 1) < 3){ ancien = PLAN; store.set('planAvant', PLAN); PLAN = PLAN.filter(p => p.e !== 'idee' || p.pr || p.o || p.s || (p.k === 'actu' && p.t !== VIDE.pol)).map(p => ({...p, cat: 'pol', man: 1, f: p.e === 'ligne' ? Object.fromEntries(Object.keys(ETAPES).map(k => [k, 1])) : p.e === 'prete' ? {faits: 1, images: 1, montage: 1, bureau: 1} : {}})); PLAN.forEach(avance); if (ancien.length === PLAN.length) ancien = null; }
  store.set('ligne', 3); if (!Array.isArray(PLAN)) PLAN = [];
  /* le rythme de la charte : une seule fois, et rien de commencé ne bouge */
  let av4 = null; if (!store.get('charteCal', 0)){ const a = iso(auj()); av4 = [...PLAN]; const vus = Object.keys(store.get('mois', {})).filter(k => k >= a.slice(0, 7)); PLAN = PLAN.filter(p => p.d < a || !intacte(p)); if (av4.length === PLAN.length) av4 = null; [...new Set([cleMois(m0), cleMois(m1), ...vus])].sort().forEach(k => remplisCharte(duJour(k + '-01'))); store.set('charteCal', 1); }
  [m0, m1].forEach(m => { if (!store.get('mois', {})[cleMois(m)]) remplisMois(m); });
  if (av4 && !ancien) toast('Le calendrier suit la charte. Tes vidéos commencées n’ont pas bougé.', 'Annuler', () => { PLAN = av4; rythme = 3; store.set('rythme2', 3); $('rythme').value = 3; gardePlan(); cal(); });
  if (ancien) toast('Le calendrier alterne maintenant buzz et politique. Tes vidéos commencées sont gardées.', 'Remettre l’ancien', () => { PLAN = ancien; gardePlan(); cal(); });
  $('exs').replaceChildren(...EX.scenes.map((s, i) => el('canvas', {width: 360, height: 640, role: 'img', 'aria-label': `Exemple ${i + 1} : ${TYPES[s.type].nom}`})));
  P = PL.find(p => p.id === store.get('courant')) || PL[0] || projetActu(window.ACTUS.liste[0]);
  $('ajMiennes').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) await ajouteMiennes(f, $('rayon').value, $('credMiennes').value.trim(), $('lieuMiennes').value.trim()); }; $('rayon').replaceChildren(...Object.entries(RAYONS).map(([k, r]) => el('option', {value: k}, r[0]))); miennes();
  $('retour').onclick = () => { if (!MIENNES.some(x => x.r !== 'autre')) return toast('Ajoute d’abord des photos ou des vidéos.'); ouvre(projetVide('retour')); onglet('video'); toast('Montage prêt. Écris la première phrase et vérifie les villes.'); };
  regles(); reglages(); onglet(location.hash === '#discours' ? 'moi' : store.get('onglet4', 'creer')); await ouvre(P); if (!$('t-creer').hidden) accueil();
  await Promise.all([police(CH.policeTitre), police(CH.policeTexte), ...Object.values(STYLES).flatMap(s => [s.titre, s.texte, s.tag]).filter(Boolean).map(police), document.fonts.load('800 40px "Noto Sans Armenian"', 'Հ').catch(() => {}), ...Object.entries(window.LOGOS).map(async ([k, u]) => { const i = new Image(); i.src = u; try { await i.decode(); LOGO[k] = i; } catch {} })]);
  const d = await base; if (d) await new Promise(ok => { const t = d.transaction('polices'), r = t.objectStore('polices').openCursor(), L = []; r.onsuccess = () => { const c = r.result; if (c){ L.push([c.key, c.value]); c.continue(); } else Promise.all(L.map(([k, f]) => ajoutePolice(k, f).catch(() => {}))).then(ok); }; r.onerror = ok; });
  if (polices.length) reglages(); CACHE.clear(); vignettes(); exemples(); if (!joue) va(T);
})();
