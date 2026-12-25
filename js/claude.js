/* TRAVAILLER AVEC CLAUDE. Aucun compte n'est lié à l'appli : elle prépare la consigne, chacun la colle dans son propre Claude, puis colle la réponse ici.
   Trois usages, un seul format : modifier la vidéo ouverte, créer les vidéos d'un mois, partager un mois avec les autres. */
Object.entries(window.BIBLIO).forEach(([k, x]) => { if (x[1]) PHOTOS_NOMS[k] ??= x[1]; });
const TYPES_C = [...TYPES_IA.filter(t => t !== 'fin'), 'lieu', 'date', 'fin'];
const STYLES_C = ['choc', 'discours', 'rouge', 'tranchant', 'decoupe', 'projecteur', 'affiches', 'pellicule', 'censure', 'typo', 'flambeaux', 'appel', 'generations', 'foule', 'mixte', 'mixteJ', 'mixteR'].filter(k => STYLES[k]);
const phDe = s => [s.media, ...(s.plans || [])].filter(k => /^ph:/.test(k || '')).map(k => k.slice(3)).join(' ');
const srcDe = L => (Array.isArray(L) ? L : []).map(x => Array.isArray(x) ? {nom: x[0], url: x[1] || ''} : x);
/* une vidéo de l'appli → le format échangé avec Claude */
const sceneTexte = (s, n) => { const o = n ? {n, type: s.type} : {type: s.type}; o.dur = +(+s.dur - (s.flash && !s.boucle ? OUV : 0)).toFixed(1); if (s.fond && s.fond !== 'noir') o.fond = s.fond; TYPES[s.type].champs.forEach(([k]) => { if (s[k]) o[k] = s[k]; }); if (s.voix) o.voix = s.voix; if (s.mise) o.mise = s.mise; if (s.cle) o.cle = s.cle; const ph = s.ph || phDe(s); if (ph) o.ph = ph; else if (s.media) o.image = 'image choisie par la personne, à garder'; return o; };
const videoTexte = P => ({titre: P.titre, style: P.style, legende: P.legende || '', tags: P.tags || '', src: srcDe(P.src), boucle: P.scenes.find(s => s.boucle)?.texte || '', scenes: P.scenes.map((s, i) => s.boucle ? null : sceneTexte(s, i + 1)).filter(Boolean)});
const ficheTexte = b => ({cat: b.cat || (b.h ? 'fra' : 'buzz'), jour: b.j || '', titre: b.t, pourquoi: b.r || '', images: b.film || '', commentaires: b.mod || '', style: STYLES_C.includes(b.ns || '') ? b.ns : 'choc', legende: b.leg, tags: b.tags, src: srcDe(b.src), boucle: window.BOUCLES[b.id] || '', scenes: b.s.map(s => sceneTexte(s))});

const REGLES_C = () => `${LIGNE}
CE QUI FAIT RÉAGIR, trois points sur quatre : ${REGLE_BUZZ.join(' ; ')}. Une image forte, un fait que l'autre camp ne peut pas nier, une phrase courte qu'on a envie de défendre ou de contredire. Jamais de moquerie sur des morts, jamais d'éloge d'un attentat ou d'un assassinat. La légende dit le reste : date, lieu, responsable, et ce que l'autre camp affirme si c'est contesté. Aucune source ni crédit à l'écran.
LE RYTHME : 5 à 7 scènes de 1,6 à 3 secondes. La première phrase arrête le pouce en 2 à 6 mots. À l'écran, 2 à 6 mots par scène, un groupe de mots clés entre *astérisques*. Une ou deux scènes sans photo sur fond "noir", "rouge", "blanc" ou "jaune". La dernière scène est "fin". "boucle" est une courte phrase dite après la fin, qui ramène à la première scène, par exemple « Et *pourtant,* ».

TYPES DE SCÈNES
${TYPES_C.map(k => `- "${k}" (${TYPES[k].nom}) : ${TYPES[k].champs.map(c => c[0]).join(', ')}`).join('\n')}

STYLES
${STYLES_C.map(k => `- "${k}" (${STYLES[k].nom}) : ${STYLES[k].but}`).join('\n')}

LE STYLE "discours" suit la voix mot à mot. "mise" est le décor de la scène, "cle" le mot fort, qui doit être dit dans "voix" (ou écrit dans "texte"). Deux scènes de suite n'ont jamais le même décor. Décors : ${Object.entries(MISES).map(([k, n]) => `"${k}" (${n})`).join(', ')}. "carre", "plein" et "objet" montrent la photo de "ph". Une scène "clip" montre la vraie personne qui parle : ne change ni ses mots, ni sa durée, ni l'ordre de ses phrases.

PHOTOS : "ph" contient une à trois clés de cette liste, séparées par des espaces, seulement si la photo montre vraiment le sujet. Sinon laisse "ph" vide et mets dans "q" deux à quatre mots en anglais pour chercher une photo libre.
${Object.entries(PHOTOS_NOMS).map(([k, n]) => `${k} (${n})`).join(', ')}`;
const FORMAT_V = `{"titre":"","style":"choc","legende":"","tags":"#FRANorSeround #…","src":[{"nom":"média, date","url":"https://…"}],"boucle":"","scenes":[{"n":1,"type":"accroche","dur":2.2,"fond":"noir","texte":"","ph":""}]}`;
const FORMAT_M = cle => `{"mois":"${cle}","videos":[{"cat":"buzz, fra ou pol","jour":"MM-JJ","titre":"","pourquoi":"pourquoi ça fait réagir","images":"images à tourner ou à trouver","commentaires":"ce qui va arriver dans les commentaires","style":"choc","legende":"","tags":"#FRANorSeround #…","src":[{"nom":"média, date","url":"https://…"}],"boucle":"","scenes":[{"type":"accroche","dur":2.2,"fond":"noir","texte":"","ph":"","q":""}]}],"themes":[{"titre":"","accroche":"","angle":""}]}`;
const consigneModif = (P, quoi) => `Nous sommes le ${jourLong()}. Modifie cette vidéo verticale (TikTok et Reels) comme demandé, et ne change rien d'autre.

CE QUE JE VEUX
${quoi || '[écris ici ce que tu veux changer]'}

LA VIDÉO ACTUELLE
${JSON.stringify(videoTexte(P))}

"n" est le numéro de la scène d'origine : garde-le pour que son image et ses réglages restent en place. Une nouvelle scène n'a pas de "n". Tu peux en changer l'ordre, en ajouter, en enlever. Si tu ajoutes un fait, vérifie-le sur le web et donne sa source.

${REGLES_C()}

RÉPONDS SEULEMENT AVEC CE JSON complet, sans texte autour :
${FORMAT_V}`;
const datesMois = m => window.DATES.filter(x => x[0].startsWith(iso(m).slice(5, 7)) && !x[7] && x[3] >= 2).slice(0, 40).map(x => `${x[0].slice(3)} : ${x[2]}${x[1] ? ` (${x[1]})` : ''}`).join('\n');
const consigneMois = (m, nb, quoi) => `Nous sommes le ${jourLong()}. Prépare ${nb} vidéos verticales (TikTok et Reels) prêtes à monter pour ${nomMois(m)}, et 4 thèmes de fond.

LE MÉLANGE : environ la moitié "buzz" (un fait fort, presque pas de mots, et trois points sur quatre parmi : ${REGLE_BUZZ.join(' ; ')}), le reste "pol" (actualité politique ou sociale) et une ou deux "fra" (histoire de la FRA). Répartis les jours dans le mois. Une date anniversaire se met en ligne le jour même ou la veille.
CHERCHE D'ABORD SUR LE WEB l'actualité des dernières semaines et les échéances de ${nomMois(m)}. Vérifie chaque fait, si possible dans deux sources sérieuses.${quoi ? `\nSUJETS DEMANDÉS : ${quoi}` : ''}

DATES CONNUES DU MOIS (à vérifier avant usage)
${datesMois(m) || 'aucune'}

DÉJÀ FAIT, ne le refais pas : ${[...BUZZ.map(b => b.t), ...window.ACTUS.liste.map(a => a.t)].join(' ; ')}

${REGLES_C()}
Varie les styles d'une vidéo à l'autre.

UN EXEMPLE DU TON ET DU RYTHME ATTENDUS
${JSON.stringify(ficheTexte(BUZZ_DE('b-f1')))}

RÉPONDS SEULEMENT AVEC CE JSON, sans texte autour :
${FORMAT_M(cleMois(m))}`;
const guideClaude = () => `# Guide pour faire nos vidéos avec Claude

Ce document contient tout ce que Claude doit savoir pour écrire des vidéos NorStudio dans notre style. Il marche avec n'importe quel compte.

## Comment s'en servir

1. Ouvre Claude et ajoute ce fichier à la conversation, ou dans un projet Claude pour ne le mettre qu'une fois.
2. Demande ce que tu veux. Exemples :
   - « Prépare 8 vidéos et 4 thèmes pour janvier 2027 »
   - « Fais une vidéo sur les réfugiés d'Artsakh, style Tranchant »
   - « Refais la vidéo du 20 septembre avec un début plus fort »
3. Copie toute sa réponse, de la première accolade à la dernière.
4. Dans NorStudio Vidéo : Calendrier, « Créer un mois avec Claude », puis colle-la dans « Réponse de Claude ». Une seule vidéo se colle au même endroit.
5. Relis les faits et les sources. Le bureau valide avant la mise en ligne.

Site : https://derkevorkian.github.io/NorStudio-Video/

---

# Consignes pour Claude

Tu écris des vidéos verticales pour l'appli NorStudio Vidéo. Tu ne fabriques pas le fichier vidéo : tu écris le texte, l'ordre des scènes, les images et le style, et l'appli monte la vidéo. Cherche sur le web et vérifie chaque fait avant de l'écrire. Réponds seulement avec le JSON demandé, sans texte autour, même pour une seule vidéo.

${REGLES_C()}

## Format de réponse

${FORMAT_M('AAAA-MM')}

"themes" peut rester vide. Pour une seule vidéo, mets-la seule dans "videos".

## Vidéos déjà faites, à ne pas refaire

${[...BUZZ.map(b => b.t), ...window.ACTUS.liste.map(a => a.t)].map(t => '- ' + t).join('\n')}

## Exemples dans notre style

${['b-marche', 'b-f1', 'b-impot', 'b-dink', 'b-njdeh'].map(k => BUZZ_DE(k)).filter(Boolean).map(b => JSON.stringify(ficheTexte(b))).join('\n\n')}
`;

/* ---------- lecture des réponses ---------- */
const txC = v => nomArm(Array.isArray(v) ? v.join('\n') : v == null ? '' : String(v)), srcC = L => srcDe(L).map(x => [txC(x?.nom || x?.url).slice(0, 120), /^https?:\/\//.test(x?.url || '') ? String(x.url) : '']).filter(x => x[0]);
const phC = v => txC(v).split(/[\s,]+/).filter(k => PHOTOS_NOMS[k]).slice(0, 3).join(' ');
function sceneC(s, avant){
  if (!s || !TYPES[s.type] || !avant && !TYPES_C.includes(s.type)) return null; const o = avant ? {...structuredClone(avant), type: s.type} : {type: s.type}; o.dur = avant?.mots ? avant.dur : clamp(+s.dur || TYPES[s.type].dur, 1.2, 14); if (s.mise !== undefined || avant){ if (MISES[s.mise]) o.mise = s.mise; else delete o.mise; } if (s.cle != null) o.cle = txC(s.cle).slice(0, 40);
  o.fond = ['noir', 'jaune', 'blanc', 'rouge'].includes(s.fond) ? s.fond : 'noir'; TYPES[s.type].champs.forEach(([k]) => { if (s[k] != null) o[k] = txC(s[k]); else if (avant) delete o[k]; }); if (s.voix != null) o.voix = txC(s.voix); if (avant?.mots && o.voix.trim() !== avant.voix.trim()) o.mots = o.voix.trim() ? repartit(o.voix, [[avant.mots[0][0], avant.mots.at(-1)[1]]]) : []; if (s.alerte === true) o.alerte = true; if (s.q) o.q = txC(s.q).split('\n')[0].slice(0, 80);
  const ph = phC(s.ph); if (!avant) o.ph = ph; else if (avant.type === 'clip' || avant.audio){ if (ph !== phDe(avant) && s.ph != null) o.plans = ph ? ph.split(' ').map(k => 'ph:' + k) : []; } else if (ph !== phDe(avant) && (ph || s.ph === '')){ ['media', 'plans', 'departs', 'cx', 'cy', 'fixe', 'zoom', 'auto', 'debut', 'cm'].forEach(k => delete o[k]); o.ph = ph; } return o;
}
/* modifie la vidéo ouverte ; rend de quoi revenir en arrière */
function appliqueModif(P, j){
  const L = Array.isArray(j.scenes) ? j.scenes : j.videos?.[0]?.scenes; if (!L?.length) throw new Error('vide'); if (!j.scenes) j = j.videos[0]; const av = structuredClone({scenes: P.scenes, titre: P.titre, style: P.style, legende: P.legende, tags: P.tags, src: P.src, sources: P.sources});
  const pris = new Set(), S0 = P.scenes, ouv = S0[0], bcl = S0.find(s => s.boucle), N = L.slice(0, 24).map(s => { const a = !pris.has(+s.n) && S0[+s.n - 1]; if (a) pris.add(+s.n); const o = sceneC(s, a && !a.boucle ? a : null); if (!o) return null; delete o.flash; delete o.flashDe; return a ? o : S(o.type, o); }).filter(Boolean);
  if (N.filter(s => s.type !== 'fin').length < 1) throw new Error('vide'); if (!N.some(s => s.type === 'fin')) N.push(FIN());
  if (ouv.flash && !['clip', 'voix', 'fin'].includes(N[0].type) && !TYPES[N[0].type].multi){ N[0].flash = ouv.flash; N[0].flashDe = ouv.flashDe; N[0].dur = +(N[0].dur + OUV).toFixed(2); }
  if (bcl) N.push({...bcl, ...(j.boucle ? {texte: txC(j.boucle)} : {})}); P.scenes = N; if (!ouv.flash) { N[0].flash = 'x'; poseBiblio(P); delete N[0].flash; } else poseBiblio(P);
  if (j.titre) P.titre = txC(j.titre); if (j.legende) P.legende = txC(j.legende); if (j.tags) P.tags = txC(j.tags); if (STYLES[j.style]) P.style = j.style; const src = srcC(j.src); if (src.length){ P.src = src; P.sources = src.map(x => x[0]).join(' ; '); } P.verif = 1; return () => Object.assign(P, av);
}
/* les vidéos d'un mois deviennent des fiches, comme celles de l'onglet Buzz */
function litMois(j){
  const V = Array.isArray(j.videos) ? j.videos : Array.isArray(j.scenes) ? [j] : [], F = V.slice(0, 31).map(v => { const s = (v.scenes || []).map(x => sceneC(x)).filter(Boolean).slice(0, 14); if (!s.length || !v.titre) return null; if (s.at(-1).type !== 'fin') s.push({type: 'fin', dur: 2}); const jr = String(v.jour || '').match(/(\d\d)-(\d\d)$/), cat = /pol/i.test(v.cat) ? 'pol' : /fra/i.test(v.cat) ? 'fra' : 'buzz';
    return {id: 'c-' + uid(), cree: /^\d{4}-\d\d$/.test(j.mois) ? j.mois : '', cat, h: cat === 'fra' ? 1 : 0, j: jr ? jr[1] + '-' + jr[2] : '', t: txC(v.titre), r: txC(v.pourquoi), film: txC(v.images), mod: txC(v.commentaires), ns: STYLES_C.includes(v.style) ? v.style : 'choc', leg: txC(v.legende), tags: txC(v.tags) || '#FRANorSeround', src: srcC(v.src), bcl: txC(v.boucle), s}; }).filter(Boolean);
  const T = (Array.isArray(j.themes) ? j.themes : []).filter(t => t?.titre).slice(0, 12).map(t => ({id: uid(), t: txC(t.titre), h: txC(t.accroche) || '[Accroche]', a: txC(t.angle), p: 'artsakh', m: 'actu'})); if (!F.length && !T.length) throw new Error('vide'); return {F, T, mois: j.mois};
}
/* range les fiches et leur donne une place au calendrier, sans toucher à ce qui est commencé */
function rangeMois(j){
  const {F, T, mois} = litMois(j), a = iso(auj()), av = {plan: [...PLAN], perso: [...PERSO]}; let n = 0; const deja = new Set(BUZZ.map(b => b.t)), N = F.filter(b => !deja.has(b.t)); store.set('crees', [...store.get('crees', []), ...N]); chargeCrees(); PERSO.unshift(...T.filter(t => !PERSO.some(p => p.t === t.t))); store.set('themes', PERSO);
  for (const b of N){ if (!b.j || !/^\d{4}-\d\d$/.test(mois)) continue; const d = mois.slice(0, 4) + '-' + b.j; if (d < a || isNaN(duJour(d))) continue; const c = b.cat === 'pol' ? 'pol' : 'buzz', la = PLAN.filter(p => p.d.startsWith(d.slice(0, 7)) && p.d >= a && intacte(p) && p.k !== 'date' && !BUZZ_DE(p.b)?.f && !window.ACTUS.liste.find(x => x.id === p.a)?.quand && !String(p.b).startsWith('c-')), x = la.filter(p => p.d === d || catDe(p) === c).sort((p, q) => Math.abs(ecart(p.d, d)) - Math.abs(ecart(q.d, d)))[0]; if (x) PLAN.splice(PLAN.indexOf(x), 1); let q = duJour(d); while (PLAN.some(p => p.d === iso(q))) q = plus(q, 1); inscris({d: iso(q), cat: c, k: 'buzz', b: b.id, t: b.t}); n++; }
  gardePlan(); if (n){ moisVu = duJour(mois + '-01'); const M = store.get('mois', {}); M[mois] = 'fait'; store.set('mois', M); } themes(); cal(); buzz();
  return {nb: N.length, n, T: T.length, retour(){ const I = new Set(N.map(b => b.id)); store.set('crees', store.get('crees', []).filter(b => !I.has(b.id))); chargeCrees(); PLAN = av.plan; gardePlan(); PERSO.splice(0, PERSO.length, ...av.perso); store.set('themes', PERSO); themes(); cal(); buzz(); }};
}
const supprimeCree = b => { const av = [...PLAN], L = store.get('crees', []); store.set('crees', L.filter(x => x.id !== b.id)); PLAN = PLAN.filter(p => p.b !== b.id || p.pr); gardePlan(); chargeCrees(); buzz(); fra(); actus(); toast('Vidéo supprimée', 'Annuler', () => { store.set('crees', L); PLAN = av; gardePlan(); chargeCrees(); buzz(); fra(); actus(); }); };

/* ---------- fenêtres ---------- */
function fenetreClaude(titre, haut, consigne, lit, plusBas){
  const z = el('textarea', {rows: 5}), e = el('p', {class: 'aide', role: 'status'}), c = el('textarea', {rows: 6, readonly: true}), rate = 'Cette réponse ne se lit pas. Copie tout le bloc, de la première { à la dernière }.', recoit = t => { try { lit(litReponse(t)); $('dlg').close(); } catch (x){ console.warn('Claude', x?.message); e.textContent = rate; } };
  const ici = IA && el('button', {class: 'fort', async onclick(ev){ const b = ev.target, t0 = Date.now(), iv = setInterval(() => { e.textContent = `Claude travaille, ${Math.round((Date.now() - t0) / 1000)} s`; }, 1000); b.disabled = true; try { const r = await IA(consigne(), {webSearch: IAweb, modelTier: 'complex', cache: false}); clearInterval(iv); recoit(r.text); } catch (x){ clearInterval(iv); e.textContent = erreurIA(x) + ' Tu peux aussi copier la consigne ci-dessous.'; } b.disabled = false; }}, 'Lancer ici, avec ton compte');
  ouvreDlg(titre, ...haut, ici && el('div', {}, ici), el('div', {class: 'ligne'}, el('button', {class: IA ? '' : 'fort', async onclick(ev){ const t = consigne(); c.value = t; try { await navigator.clipboard.writeText(t); ev.target.textContent = 'Consigne copiée'; } catch { c.closest('details').open = true; c.focus(); c.select(); e.textContent = 'Copie le texte sélectionné.'; } }}, '1. Copier la consigne'), el('a', {class: 'btn', href: 'https://claude.ai/new', target: '_blank', rel: 'noopener noreferrer', style: 'text-decoration:none'}, '2. Ouvrir Claude et coller')),
    champ('3. Réponse de Claude', z, 'N’importe quel compte Claude marche. L’appli n’est reliée à aucun compte.'), el('div', {class: 'ligne'}, el('button', {class: 'fort', onclick(){ recoit(z.value); }}, 'Appliquer la réponse'), ...(plusBas ? plusBas(recoit) : [])), e, el('details', {ontoggle(ev){ if (ev.target.open) c.value = consigne(); }}, el('summary', {style: 'cursor:pointer;min-height:32px'}, 'Voir la consigne'), c));
}
$('avecClaude').onclick = () => {
  const p = P, q = el('textarea', {rows: 3, placeholder: 'Exemple : rends le début plus fort et enlève la scène 4'}), IDEES = ['Début plus fort', 'Plus court', 'Ajoute une voix off', 'Autre style', 'Vérifie les faits et les sources', 'Traduis en arménien occidental']; if (p.style === 'discours') IDEES.unshift('Choisis le mot fort, le décor et l’archive de chaque scène, comme un monteur');
  fenetreClaude('Modifier avec Claude', [champ('Ce que tu veux changer', q), el('div', {class: 'filtres'}, IDEES.map(x => el('button', {onclick(){ q.value = [q.value.trim(), x].filter(Boolean).join('. '); q.focus(); }}, x)))], () => consigneModif(p, q.value.trim()), j => { const f = appliqueModif(p, j); ouvre(p).then(async () => { if (aIllustrer(p).length) try { await illustre(p); if (P === p) modifie(true); } catch {} }); toast('Vidéo modifiée. Relis les faits et les sources.', 'Annuler', () => { f(); ouvre(p); }); });
};
function moisClaude(){
  const a = auj(), M = Array.from({length: 7}, (_, i) => new Date(a.getFullYear(), a.getMonth() + i, 1)), vu = M.findIndex(m => cleMois(m) === cleMois(moisVu)); let m = M[vu > 0 ? vu : a.getDate() > 12 ? 1 : 0], nb = 8; const q = el('textarea', {rows: 2});
  fenetreClaude('Créer un mois avec Claude', [el('p', {}, 'Claude cherche l’actu, écrit les vidéos dans notre style et propose des thèmes. Tout se range dans Idées et dans le calendrier. Ce que tu as commencé ne bouge pas.'), el('div', {class: 'deux'}, champ('Mois', choix(Object.fromEntries(M.map(x => [cleMois(x), nomMois(x)])), cleMois(m), v => { m = duJour(v + '-01'); })), champ('Nombre de vidéos', choix({4: '4', 8: '8', 12: '12'}, '8', v => { nb = v; }))), champ('Sujets à traiter, si tu en as', q)], () => consigneMois(m, nb, q.value.trim()),
    j => { if (!/^\d{4}-\d\d$/.test(j.mois || '')) j.mois = cleMois(m); const r = rangeMois(j); onglet(r.n ? 'cal' : 'idees'); toast(r.nb || r.T ? `${r.nb} vidéo${r.nb > 1 ? 's' : ''} et ${r.T} thème${r.T > 1 ? 's' : ''} ajoutés. Relis les faits et les sources.` : 'Ces vidéos étaient déjà là.', 'Annuler', r.retour); },
    recoit => [el('label', {class: 'btn'}, 'Ouvrir un mois reçu', el('input', {type: 'file', accept: '.json,.txt', async onchange(ev){ const f = ev.target.files[0]; if (f) recoit(await f.text()); }})), el('button', {onclick(){ const L = store.get('crees', []).filter(b => b.cree === cleMois(m)); if (!L.length) return toast(`Aucune vidéo créée avec Claude pour ${nomMois(m)}.`); enregistre(`videos-${cleMois(m)}.json`, new Blob([JSON.stringify({mois: cleMois(m), videos: L.map(ficheTexte)})], {type: 'application/json'})); }}, 'Partager ce mois (fichier)'), el('button', {onclick(){ enregistre('Guide Claude NorStudio Video.md', new Blob([guideClaude()], {type: 'text/markdown'})); }}, 'Télécharger le guide')]);
}
$('moisClaude').onclick = moisClaude;
