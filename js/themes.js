/* MODÈLES. Uniquement du politique et du social : pas de quiz, pas d’anecdote. Les thèmes sont dans sujets.js, les vidéos d’actu dans actus.js.
   Tout ce qui est entre [crochets] est un blanc : l'application le signale et l'export reste un brouillon tant qu'il en reste.
*/
const S = (type, o = {}) => ({type, dur: TYPES[type].dur, fond: 'noir', voix: '', ...o});
const FIN = () => S('fin', {texte: ''});

const MODELES = {
  discours: {nom: 'Discours en vidéo', st: 'choc', bande: 'tension', image: 1, but: 'Une prise de parole politique, une phrase par plan, montée sur le rythme. Tu peux ensuite enregistrer ta voix par-dessus.', s: () => [
    S('accroche', {dur: 2.5, tag: '[Sujet]', alerte: true, veutPhoto: true, texte: '[La phrase qui *arrête*]', voix: '[La même phrase, dite]'}),
    S('fait', {dur: 4, tag: '[Date]', veutPhoto: true, titre: '[Le fait]', voix: '[Ce qui s’est passé, en une ou deux phrases]'}),
    S('chiffre', {dur: 3.5, valeur: '[000]', texte: '[Ce que ce chiffre compte]', source: '[Source, date]', voix: '[Le chiffre, dit simplement]'}),
    S('fait', {dur: 4, tag: 'Le responsable', veutPhoto: true, titre: '[État, régime ou dirigeant nommé]', voix: '[Ce qu’il a décidé ou laissé faire]'}),
    S('accroche', {dur: 3, fond: 'jaune', texte: '[Pourquoi ça *nous concerne tous*]', voix: '[L’enjeu, en une phrase]'}),
    S('accroche', {dur: 3, veutPhoto: true, texte: '[Ce que *nous exigeons*]', voix: '[Revendication validée par le bureau]'}),
    S('appel', {dur: 3, titre: '[Ce que tu peux *faire*]', texte: '', voix: '[L’action demandée]'}), FIN()]},
  actu: {nom: 'Actu expliquée', st: 'choc', bande: 'tension', but: 'Réagir à une actualité avec les cinq temps du référentiel : le fait, le responsable, l’enjeu, la revendication, l’action.', s: () => [
    S('accroche', {tag: 'Actualité', alerte: true, veutPhoto: true, texte: '[Le fait en une phrase, avec *le mot clé* en jaune]'}),
    S('fait', {tag: 'Ce qui s’est passé', veutPhoto: true, titre: '[Le fait daté]', texte: '[Où, quand, qui, en deux phrases]', source: '[Média ou institution, date]'}),
    S('fait', {tag: 'Qui est responsable', titre: '[État, régime ou dirigeant nommé]', texte: '[Ce qu’il a décidé ou laissé faire]'}),
    S('fait', {tag: 'Pourquoi ça nous concerne', veutPhoto: true, titre: '[La conséquence pour les Arméniens]', texte: '[Le contexte en une phrase]'}),
    S('fait', {tag: 'Ce que nous demandons', fond: 'jaune', titre: '[Revendication validée par le bureau]', texte: '[À qui on la demande]'}),
    S('appel', {titre: '[Partage, signe, écris, viens]', texte: '[Lien en bio ou marche à suivre]'}), FIN()]},
  memoire: {nom: 'Mémoire et exigence', but: 'Une date de lutte : le fait, l’héritage, ce que ça exige aujourd’hui.', s: () => [
    S('date', {veutPhoto: true, annees: '[X]', date: '[Date]', texte: '[Événement]'}),
    S('fait', {tag: 'Ce jour-là', veutPhoto: true, titre: '[Le fait en quelques mots]', texte: '[Deux phrases : qui, où, comment]', source: '[Source]'}),
    S('fait', {tag: 'Aujourd’hui', titre: '[Ce qui continue]', texte: '[Le lien avec l’actualité politique]'}),
    S('accroche', {fond: 'jaune', texte: '[Ce que cette date *exige de nous*]'}), FIN()]},
  trois: {nom: '3 choses à savoir', but: 'Expliquer un sujet à quelqu’un qui n’y connaît rien.', s: () => [
    S('accroche', {fond: 'jaune', texte: '[La question que *tout le monde* se pose]'}),
    S('fait', {tag: '1 sur 3', veutPhoto: true, titre: '[Premier point]', texte: '[Une ou deux phrases]', source: '[Source]'}),
    S('fait', {tag: '2 sur 3', veutPhoto: true, titre: '[Deuxième point]', texte: '[Une ou deux phrases]', source: '[Source]'}),
    S('fait', {tag: '3 sur 3', veutPhoto: true, titre: '[Troisième point]', texte: '[Une ou deux phrases]', source: '[Source]'}),
    S('appel', {titre: 'Envoie-la à quelqu’un qui *ne sait pas*', texte: ''}), FIN()]},
  chiffre: {nom: 'Le chiffre', st: 'choc', bande: 'tension', but: 'Un seul chiffre, sa source, ce qu’il veut dire.', s: () => [
    S('accroche', {veutPhoto: true, texte: '[La phrase qui prépare le chiffre]'}),
    S('chiffre', {valeur: '[000]', texte: '[Ce que ce chiffre compte]', source: '[Source, date]'}),
    S('fait', {tag: 'Ce que ça veut dire', veutPhoto: true, titre: '[L’explication]', texte: '[Une ou deux phrases]'}),
    S('appel', {fond: 'jaune', titre: '[Ce qu’on demande]', texte: '[Comment faire]'}), FIN()]},
  portrait: {nom: 'Portrait engagé', but: 'Une figure de lutte : son combat, son choix, ce qu’on en fait aujourd’hui.', s: () => [
    S('accroche', {veutPhoto: true, texte: '[Ce que cette personne a fait de *plus fort*]'}),
    S('fait', {tag: 'Qui', veutPhoto: true, titre: '[Prénom Nom]', texte: '[Dates, lieu, métier ou rôle]', source: '[Source]'}),
    S('frise', {titre: 'Son combat en 4 dates', items: '[Année] | [Fait]\n[Année] | [Fait]\n[Année] | [Fait]\n[Année] | [Fait]'}),
    S('citation', {veutPhoto: true, texte: '[Citation exacte]', auteur: '[Prénom Nom]', source: '[Ouvrage ou discours, date]'}),
    S('accroche', {fond: 'jaune', texte: '[Pourquoi son exemple *compte pour nous*]'}), FIN()]},
  fauxvrai: {nom: 'Réponse à la propagande', st: 'choc', bande: 'tension', but: 'Démonter un mensonge politique avec une preuve.', s: () => [
    S('accroche', {fond: 'jaune', texte: '[« L’idée fausse, comme on l’entend »]'}),
    S('versus', {faux: '[Ce qu’on entend]', vrai: '[Ce qui est établi]', source: '[Source, date]'}),
    S('fait', {tag: 'La preuve', veutPhoto: true, titre: '[Document, loi, archive]', texte: '[Ce qu’il dit exactement]', source: '[Source]'}),
    S('appel', {titre: 'Garde-la pour la *prochaine fois*', texte: 'Enregistre la vidéo : la réponse est dedans.'}), FIN()]},
  face: {nom: 'Face caméra', but: 'Un membre parle, l’application ajoute les titres et les sous-titres.', s: () => [
    S('clip', {dur: 4, titre: '[La phrase la plus forte du témoignage]'}),
    S('clip', {dur: 15, nom: '[Prénom]', role: '[Ville, rôle]'}),
    S('clip', {dur: 12}),
    S('appel', {fond: 'jaune', titre: '[Rejoins-nous, viens, réponds en commentaire]', texte: '[Où et comment]'}), FIN()]},
  mobilisation: {nom: 'Mobilisation', st: 'choc', bande: 'marche', but: 'Faire venir : quoi, quand, où, pourquoi.', s: () => [
    S('accroche', {veutPhoto: true, texte: '[Pourquoi on descend *dans la rue*]'}),
    S('rdv', {fond: 'jaune', titre: '[Rassemblement, conférence, action]', date: '[Jour, heure]', lieu: '[Lieu, ville, métro]'}),
    S('fait', {tag: 'Pourquoi venir', veutPhoto: true, titre: '[La raison en quelques mots]', texte: '[Deux phrases]'}),
    S('appel', {titre: 'Viens. *Et ramène quelqu’un.*', texte: '[Lien ou contact]'}), FIN()]},
  retour: {nom: 'Retour en images', st: 'terrain', bande: 'marche', image: 1, but: 'Vos vidéos de manif ou de veillée, ville par ville, montées toutes seules comme vos vidéos du 24 avril.', s: () => window.scenesRetour?.() || [
    S('accroche', {dur: 3, ph: 'manifparis', texte: '[Ce qu’on a dit *dans la rue*, en une phrase]'}),
    S('lieu', {dur: 2.5, ph: 'manif', titre: '[Ville]', date: '[Date]'}), S('lieu', {dur: 2.5, ph: 'drapeau', titre: '[Ville]', date: '[Date]'}), S('lieu', {dur: 2.5, ph: 'marchela', titre: '[Ville]', date: '[Date]'}),
    S('appel', {dur: 3, titre: 'La prochaine fois, *viens*', texte: '[Date ou contact]'}), FIN()]},
  coulisses: {nom: 'Action de terrain', but: 'Montrer une action, un collage, une réunion, une mission, avec tes propres images.', s: () => [
    S('clip', {dur: 3, titre: '[Une journée avec *nous*]'}),
    S('clip', {dur: 5, tag: '[Lieu ou heure]'}), S('clip', {dur: 5, tag: '[Lieu ou heure]'}), S('clip', {dur: 5, tag: '[Lieu ou heure]'}),
    S('clip', {dur: 6, titre: '[Ce que ça construit]'}),
    S('appel', {fond: 'jaune', titre: 'La prochaine fois, *viens*', texte: '[Date ou contact]'}), FIN()]}
};

const PILIERS = {
  artsakh: 'Artsakh et otages', armenie: 'Arménie, souveraineté', social: 'Social', memoire: 'Génocide et réparations', negation: 'Turquie et négationnisme', france: 'France et Europe', jeunesse: 'Jeunesse engagée'
};
const THEMES = []; /* rempli par sujets.js */

const compteMots = s => String(s || '').replace(/[*|]/g, ' ').split(/\s+/).filter(Boolean).length;
/* temps de lecture ou de parole d'une scène, en secondes */
function conseil(sc){
  const lu = TYPES[sc.type].champs.reduce((n, [k]) => n + (k === 'source' ? 0 : compteMots(sc[k])), 0) / 3 + 1.2, dit = compteMots(sc.voix) / 2.6 + .4;
  return Math.round(clamp(Math.max(lu, sc.voix ? dit : 0), 2.5, 60) * 2) / 2;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function projetVide(m, titre){
  const P = {id: uid(), modele: m, style: MODELES[m].st || 'affiche', ...(MODELES[m].bande ? {bande: MODELES[m].bande} : {}), titre: titre || MODELES[m].nom, serie: MODELES[m].nom, sous: true, scenes: MODELES[m].s(), volMusique: MODELES[m].bande ? 60 : 18, volVoix: 100, legende: '', tags: '#FRANorSeround'}; if (m === 'retour' && window.ACTUS) poseBiblio(P); return P;
}
const legendeVide = t => `${t}\n\n[Les faits en deux ou trois phrases]\n\n[Ce que nous demandons]\n\nFRA Nor Seround`;
function projetTheme(th){
  const P = projetVide(th.m, th.t), un = P.scenes[0];
  if (th.st) P.style = th.st; if (alterne(STYLES[P.style]) && !P.bande){ P.bande = 'tension'; P.volMusique = 60; } P.serie = ''; if (th.h) un[un.type === 'clip' ? 'titre' : 'texte'] = th.h;
  for (const [i, o] of Object.entries(th.x || {})) Object.assign(P.scenes[i], o);
  P.scenes.forEach((s, i) => { if (s.type !== 'fin' && s.type !== 'clip' && s.type !== 'quiz' && s.type !== 'mur') s.dur = i ? Math.max(s.dur, Math.min(s.type === 'diapo' ? 24 : 9, conseil(s))) : s.dur; });
  P.theme = th.id; if (window.ACTUS) poseBiblio(P); P.tags = th.tags || P.tags; P.legende = legendeVide((th.h || th.t).replace(/\*/g, '')); if (th.src) P.sources = th.src; if (th.verif) P.verif = 1; return P;
}
function projetDate(d, an){ /* d = ligne de DATES */
  const [md, y, t, , ctx] = d, jour = `${+md.slice(3)} ${MOIS[+md.slice(0, 2) - 1]}`;
  if (!y){ const P = projetVide('trois', t); P.scenes[0].texte = t; P.legende = legendeVide(t); return P; }
  const P = projetVide('memoire', t); Object.assign(P.scenes[0], {annees: String(an - y), date: `${jour} ${y}`, texte: t}); if (ctx) P.scenes[1].texte = ctx;
  P.legende = legendeVide(`Il y a ${an - y} ans : ${t}`); return P;
}
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

