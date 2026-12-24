/* CONTINUER DANS CAPCUT. CapCut n'ouvre pas les projets d'un autre site : on lui donne donc la vidéo en morceaux.
   Les plans sans texte, les textes à part (SRT modifiable et images transparentes), la voix et la musique séparées. */
const SANSTXT = new Set(['fin']);
/* dans les tranches, les titres gardent leur place mais ne sont pas peints : la mise en page ne bouge pas */
const cache = f => function (c, ...a){ if (!NU) return f(c, ...a); c.save(); c.beginPath(); c.rect(-9, -9, 1, 1); c.clip(); try { return f(c, ...a); } finally { c.restore(); } };
titreE = cache(titreE); surligneE = cache(surligneE); etiquettes = cache(etiquettes); petitE = cache(petitE); texteA = cache(texteA);
/* où tombe le texte dans chaque tranche */
const ZONE = {d_duo: [850, 1080], d_dossier: [1060, 1480, 1], d_collage: [1060, 1480, 1], d_fenetre: [1000, 1480], d_table: [1000, 1480], atlas: [820, 1400]};
/* ce qui est écrit à l'écran dans une scène, sans les étoiles */
function texteScene(s){
  const net = x => typo(String(x ?? '')).replace(/\*/g, '').trim(), L = {chiffre: [s.valeur, s.texte], date: [s.annees && `Il y a ${s.annees} ans`, s.texte, s.date], lieu: [s.titre, s.date], citation: [s.texte && `« ${s.texte} »`, s.auteur], fait: [s.titre, s.texte], clip: [s.titre], voix: [s.titre], appel: [s.titre, s.texte], rdv: [s.titre, s.date, s.lieu], versus: [s.faux, s.vrai], liste: [s.titre, ...[].concat(s.items || [])], frise: [s.titre, ...[].concat(s.items || [])], fin: [], carte: [s.titre]}[s.type] || [s.titre, s.texte];
  return L.flatMap(x => String(x ?? '').split('\n')).map(net).filter(Boolean).join('\n');
}
function srtDe(P){
  const h = t => { const ms = Math.round(t * 1000), z = (n, k = 2) => String(n).padStart(k, '0'); return `${z(ms / 36e5 | 0)}:${z((ms / 6e4 | 0) % 60)}:${z((ms / 1e3 | 0) % 60)},${z(ms % 1000, 3)}`; };
  let a = 0, n = 0; const R = []; for (const s of P.scenes){ const x = texteScene(s); if (x) R.push(`${++n}\n${h(a)} --> ${h(a + +s.dur - .05)}\n${x}\n`); a += +s.dur; } return R.join('\n');
}
/* une scène en texte seul, fond transparent */
function texteSeul(P, i){
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), sc = P.scenes[i], k = styleDe(P, sc), s0 = ST, p0 = P_COURANT;
  let st = STYLES[k] && !STYLES[k].esth && !STYLES[k].mots && !STYLES[k].chant ? k : STYLES[P.style]?.mixte ? baseDe(P) : 'choc'; if (STYLES[st].pan) st = 'choc';
  try { ST = STYLES[st]; P_COURANT = {...P, style: st}; RANG = i; SURROUGE = TAGBAS = false; c.textAlign = 'left'; const z = ZONE[k] || [330, 1480], cl = !!z[2], s = {carte: 'accroche'}[sc.type]; DESSIN[s || sc.type]?.(c, s ? {...sc, type: s, texte: sc.titre} : sc, Math.max(1.2, sc.dur * .8), {clair: cl, media: true, encre: cl ? CH.couleurs.sombre : CH.couleurs.clair, haut: z[0], bas: z[1]}); } finally { ST = s0; P_COURANT = p0; }
  return cv;
}
/* le bandeau ou le logo du haut, à poser sur toute la durée */
function habillage(P){
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), s0 = ST; let k = STYLES[P.style]?.mixte ? baseDe(P) : P.style; ST = STYLES[k] || {};
  if (ST.entete === 'bande'){ c.fillStyle = CH.couleurs.accent; c.fillRect(0, 224, W, 62); c.fillStyle = '#000'; c.font = fT(40); const s = CH.signature + '   /   ', l = c.measureText(s).width; for (let x = -l * .4; x < W; x += l) c.fillText(s, x, 271); }
  else { const im = LOGO.blanc; let x = SAFE.x; if (im){ c.drawImage(im, x, 248, 96, 96 * im.height / im.width); x += 114; } c.fillStyle = '#fff'; c.font = fT(38); c.fillText(CH.signature, x, 312); }
  ST = s0; return cv;
}
function wav(b){
  const n = b.length, D = new DataView(new ArrayBuffer(44 + n * 4)), t = (o, s) => [...s].forEach((x, i) => D.setUint8(o + i, x.charCodeAt(0))), L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L;
  t(0, 'RIFF'); D.setUint32(4, 36 + n * 4, true); t(8, 'WAVEfmt '); D.setUint32(16, 16, true); D.setUint16(20, 1, true); D.setUint16(22, 2, true); D.setUint32(24, b.sampleRate, true); D.setUint32(28, b.sampleRate * 4, true); D.setUint16(32, 4, true); D.setUint16(34, 16, true); t(36, 'data'); D.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++){ D.setInt16(44 + i * 4, clamp(L[i], -1, 1) * 32767, true); D.setInt16(46 + i * 4, clamp(R[i], -1, 1) * 32767, true); } return new Blob([D.buffer], {type: 'audio/wav'});
}
const muetDe = b => { const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 7) if (Math.abs(d[i]) > .002) return false; return true; };
/* dossier compressé, sans compression réelle : les vidéos le sont déjà */
let TCRC = null;
async function zip(F){
  TCRC ??= Uint32Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
  const E = new TextEncoder(), A = [], C = []; let pos = 0, nc = 0; const j = new Date(), dt = j.getHours() << 11 | j.getMinutes() << 5 | j.getSeconds() >> 1, dj = j.getFullYear() - 1980 << 9 | j.getMonth() + 1 << 5 | j.getDate();
  for (const [nom, blob] of F){ const d = new Uint8Array(await blob.arrayBuffer()), n = E.encode(nom); let r = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) r = TCRC[(r ^ d[i]) & 255] ^ r >>> 8; r = (r ^ 0xFFFFFFFF) >>> 0;
    const tete = (centre) => { const v = new DataView(new ArrayBuffer(centre ? 46 : 30)); let o = 0; const p4 = x => { v.setUint32(o, x, true); o += 4; }, p2 = x => { v.setUint16(o, x, true); o += 2; }; p4(centre ? 0x02014b50 : 0x04034b50); if (centre) p2(20); p2(20); p2(0x800); p2(0); p2(dt); p2(dj); p4(r); p4(d.length); p4(d.length); p2(n.length); p2(0); if (centre){ p2(0); p2(0); p2(0); p4(0); p4(pos); } return v.buffer; };
    C.push(tete(true), n); nc += 46 + n.length; A.push(tete(false), n, d); pos += 30 + n.length + d.length; }
  const v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, F.length, true); v.setUint16(10, F.length, true); v.setUint32(12, nc, true); v.setUint32(16, pos, true);
  return new Blob([...A, ...C, v.buffer], {type: 'application/zip'});
}
const LISMOI = (P, srt) => `CONTINUER « ${P.titre} » DANS CAPCUT

SUR ORDINATEUR (le plus simple)
1. Dézippe ce dossier : clic droit, « Extraire tout ».
2. Ouvre CapCut, nouveau projet, format 9:16.
3. Glisse tout le dossier « 1 Plans sans texte » dans CapCut, puis pose les plans sur la ligne de temps dans l'ordre 01, 02, 03.
4. Textes : Légendes, Ajouter des légendes, Importer un fichier, puis choisis « 2 Textes modifiables.srt ». Chaque phrase arrive à sa place et reste modifiable.
   Police conseillée : Anton, en capitales. Blanc, avec le mot fort en jaune #FFFA00 ou en rouge #FF4B50.
5. Pose « Musique.wav » et, s'il y en a une, « Voix.wav » sous les plans.

SUR TÉLÉPHONE
CapCut sur téléphone n'importe pas les fichiers SRT. Utilise les images du dossier « 3 Textes en image » : Incrustation, Ajouter une incrustation, une image par plan. Tu peux aussi réécrire les textes à la main, ils sont copiés plus bas.

DANS LE DOSSIER
0 Vidéo finie.mp4 : la vidéo complète, pour comparer.
1 Plans sans texte : un fichier par scène.
2 Textes modifiables.srt : les textes, calés sur les plans.
3 Textes en image : les mêmes, déjà mis en page, fond transparent.
Haut de l'image.png : le bandeau ou le logo, à poser sur toute la vidéo.

LÉGENDE POUR LA PUBLICATION
${P.legende || ''}
${P.tags || ''}

TEXTES
${srt}`.replace(/\r?\n/g, '\r\n');
/* tout le dossier ; dit(p, texte) suit l'avancement */
async function packCapcut(P0, M, dit, stop){
  const P = {...structuredClone(P0), brouillon: false}, F = [], plans = [], D = duree(P), png = c => new Promise(r => c.toBlob(r, 'image/png')), tot = D * 2; let fait = 0;
  const suit = (d, txt) => p => dit(Math.min(.98, (fait + p * d) / tot), txt), finie = await exporte(P, M, suit(D, 'Vidéo complète'), stop); fait += D; F.push(['0 Vidéo finie.mp4', finie]);
  let a = 0; for (const [i, s] of P.scenes.entries()){
    const nn = String(i + 1).padStart(2, '0'), mot = (texteScene(s).split('\n')[0] || (s.type === 'fin' ? 'signature' : s.type)).replace(/[^\p{L}\p{N} ’'-]/gu, '').trim().slice(0, 32).trim(), b = await exporte({...P, sous: false}, M, suit(+s.dur, `Plan ${i + 1} sur ${P.scenes.length}`), stop, {de: a, a: a + +s.dur, nu: s.type !== 'fin'});
    F.push([`1 Plans sans texte/${nn} ${mot}.mp4`, b]); plans.push(new File([b], `${nn}.mp4`, {type: 'video/mp4'})); a += +s.dur; fait += +s.dur;
    if (!SANSTXT.has(s.type) && texteScene(s)) F.push([`3 Textes en image/${nn} ${mot}.png`, await png(texteSeul(P, i))]);
  }
  const srt = srtDe(P); F.push(['2 Textes modifiables.srt', new Blob([srt.replace(/\n/g, '\r\n')])], ['Haut de l’image.png', await png(habillage(P))]);
  const mu = await mixe({...P, voixOff: null, scenes: P.scenes.map(s => ({...s, muet: true, audio: null}))}, M), vo = await mixe({...P, musique: null, bande: ''}, M);
  if (mu && !muetDe(mu)) F.push(['Musique.wav', wav(mu)]); if (vo && !muetDe(vo)) F.push(['Voix.wav', wav(vo)]);
  F.push(['LIS-MOI.txt', new Blob(['\ufeff' + LISMOI(P, srt)], {type: 'text/plain'})]); return {zip: await zip(F), plans, F};
}
$('capcut').onclick = () => {
  const etat = el('p', {class: 'aide num', 'aria-live': 'polite'}), barre = el('progress', {max: 1, value: 0, hidden: true}), sorties = el('div', {class: 'ligne'}), b = manques(P).some(x => x.b); let stopC = false;
  const go = el('button', {class: 'fort', async onclick(){
    if (occupe) return; pause(); occupe = true; stopC = false; go.disabled = true; barre.hidden = false; fin.hidden = false; sorties.replaceChildren(); $('dlg').addEventListener('close', () => { stopC = true; }, {once: true});
    try { const nom = nomFichier(), r = await packCapcut(P, M, (p, t) => { barre.value = p; etat.textContent = `${t}, ${Math.round(p * 100)} %`; }, () => stopC); etat.textContent = 'Le dossier est prêt.';
      sorties.replaceChildren(el('button', {class: 'fort', onclick(){ enregistre(nom + '-capcut.zip', r.zip); }}, `Enregistrer le dossier (${(r.zip.size / 1e6).toFixed(0)} Mo)`));
      if (navigator.canShare?.({files: r.plans})) sorties.append(el('button', {onclick(){ navigator.share({files: r.plans}).catch(e => { if (e.name !== 'AbortError') toast('Le partage ne marche pas ici. Enregistre le dossier.'); }); }}, 'Envoyer les plans à une application'));
    } catch (e){ etat.textContent = e.message === 'stop' ? 'Arrêté.' : 'Le dossier n’a pas pu être créé. Réessaie dans Chrome ou Edge à jour.'; if (e.message !== 'stop') console.error(e); }
    occupe = false; go.disabled = false; barre.hidden = fin.hidden = true; va(T); }}, 'Préparer le dossier'), fin = el('button', {hidden: true, onclick(){ stopC = true; }}, 'Arrêter');
  ouvreDlg('Continuer dans CapCut', el('p', {}, 'CapCut n’ouvre pas directement un projet venu d’un autre site. Tu reçois donc ta vidéo en morceaux, prêts à poser :'),
    el('ul', {}, ...['chaque plan à part, sans texte', 'les textes dans un fichier que CapCut transforme en textes modifiables (ordinateur)', 'les mêmes textes en images transparentes (téléphone)', 'la musique et la voix séparées', 'un mode d’emploi et ta légende'].map(x => el('li', {}, x))),
    b && el('p', {class: 'aide'}, 'Il reste des blancs entre crochets dans cette vidéo. Tu pourras les remplir dans CapCut.'), el('div', {class: 'ligne'}, go, fin), barre, etat, sorties);
};
