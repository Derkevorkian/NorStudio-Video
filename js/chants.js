/* CHANTS : deux vieux enregistrements libres de droits, et les chants à ajouter dans TikTok ou Instagram.
   Les morceaux de Karnig Sarkissian et de gorgeouz beats sont protégés : l'application donne le titre et le lien, jamais le son. */
const CHANTS = {
  menk: {nom: 'Menk Angeghdz Zinvor Enk, vers 1920', credit: '« Menk Angeghdz Zinvor Enk », paroles de Fahrat, chanté par Levon Hampartzoumian, disque Odeon, vers 1920'},
  pamp: {nom: 'Pamp vorodan, 1916', credit: '« Pamp vorodan », poème de Ghevont Alichan, musique de Pietro Bianchini, chanté par Torcom Bézazian, disque Victor, 1916'}
};
const chantDe = P => CHANTS[String(P.bande || '').replace(/^ch:/, '')] && String(P.bande).startsWith('ch:') ? P.bande.slice(3) : '';
const SONS_CH = {}, chantBuf = k => SONS_CH[k] ??= (async () => { if (!window.CHANTSON) await chargeLot('chantson'); const s = atob(window.CHANTSON[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new OfflineAudioContext(1, 48000, 48000).decodeAudioData(u.buffer); })().catch(e => { delete SONS_CH[k]; console.error(e); return null; });

/* [titre, sens du titre, numéro du morceau sur Deezer] */
const KARNIG = {
  menk: ['Menk Angeghds Zinvor Enk', 'Nous sommes des soldats sincères', 64083181], avril: ['April 24', '24 avril, en concert', 99971300], debout: ['Ver gats joghovourt', 'Debout, peuple', 9232601], drapeau: ['Troshage mer', 'Notre drapeau', 9232626],
  coupable: ['Meghavor e tashnagtsutyun', 'La Dachnaktsoutioun est coupable', 9232611], sose: ['Soseyin Yerke', 'Le chant de Sosé', 64083188], antranik: ['Antranigin', 'À Antranik', 9232598], njdeh: ['Karekin Njtehi Hishadagin', 'En mémoire de Karekin Njdeh', 100440938],
  kevork: ['Kevork chavushi heeshdagi', 'En mémoire de Kévork Tchavouch', 9232635], sassoun: ['Sasoun', 'Sassoun', 1353359322], artsakh: ['Gharapagh', 'Le Karabagh, en concert', 100440946], patrie: ['Akh hayrenik', 'Ah, patrie', 9232616]
}, GORGEOUZ = {zartir: ['Zartir LAO', 'Réveille-toi, mon gars', 3252735701], artsakh: ['Artaskh', 'Artsakh', 3315789771], g1915: ['1915', '', 3252735591], sardar: ['Sardarapat (gorgeouz beats Remix)', '', 3335256621], elegie: ['Elegy', 'Élégie', 3252735541]};
const CH_BUZZ = {'b-generations': ['menk', 'zartir'], 'b-onmarche': ['avril', 'zartir'], 'b-flambeaux': ['avril', 'g1915'], 'b-villes': ['avril', 'zartir'], 'b-khanasor': ['menk', 'zartir'], 'b-drapeau': ['drapeau', 'zartir'], 'b-drochak': ['drapeau', 'zartir'], 'b-dachnaks': ['coupable', 'zartir'], 'b-sose': ['sose', 'elegie'], 'b-antranik': ['antranik', 'zartir'], 'b-njdeh': ['njdeh', 'zartir'], 'b-kevork': ['kevork', 'zartir'], 'b-sassoun': ['sassoun', 'zartir'], 'b-sardarapat': ['patrie', 'sardar'], 'b-1988': ['debout', 'zartir']};
/* attentats et assassinats : jamais de chant de combat dessus */
const CH_SOBRE = new Set(['b-lisbonne', 'b-kini', 'b-banque', 'b-yildiz', 'b-nemesis', 'b-talaat', 'b-tribunal']);
function chantsConseilles(P){
  const id = P.buzz || '', h = BUZZ_DE(id)?.h, t = (h ? P.titre : `${P.titre} ${P.legende || ''}`).toLowerCase(); let k = CH_BUZZ[id];
  const sobre = !k && (CH_SOBRE.has(id) || /attentat|assassin|lisbonne|némésis|asala/.test(t));
  if (!k) k = sobre ? [null, 'elegie'] : /artsakh|chouchi|stepanakert|karabagh|bakou|otage/.test(t) ? ['artsakh', 'artsakh'] : /24 avril|génocide|1915/.test(t) ? ['avril', 'g1915'] : /manif|rassemble|on marche|marche du/.test(t) ? ['debout', 'zartir'] : h ? ['menk', 'zartir'] : ['patrie', 'elegie'];
  const f = (x, qui) => x && {t: x[0], sens: x[1], qui, u: 'https://www.deezer.com/track/' + x[2]};
  return {sobre, l: [f(KARNIG[k[0]], 'Karnig Sarkissian'), f(GORGEOUZ[k[1]], 'gorgeouz beats')].filter(Boolean)};
}
