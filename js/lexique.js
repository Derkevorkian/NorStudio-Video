/* LEXIQUE. Les noms s'écrivent et se disent comme chez nous, jamais avec le nom turc, azerbaïdjanais ou russe.
   [comment on l'écrit, en arménien, comment on le dit en arménien occidental, noms à éviter]
   Les prononciations sont à faire relire par quelqu'un qui parle l'arménien occidental. */
window.LEXIQUE = [
  ['khatchkar', 'խաչքար', 'khatch-kar', ['croix de pierre', 'croix en pierre', 'khachkar']],
  ['Artsakh', 'Արցախ', 'Ar-tsakh', ['Karabagh', 'Karabakh']],
  ['Chouchi', 'Շուշի', 'Chou-chi', ['Choucha', 'Shusha', 'Shushi']],
  ['Stepanakert', 'Ստեփանակերտ', 'Sdé-pa-na-guerd', ['Khankendi', 'Xankəndi']],
  ['Berdzor', 'Բերձոր', 'Pertsor', ['Latchine', 'Lachin']],
  ['Bolis', 'Պոլիս', 'Bo-lis', ['Istanbul', 'Constantinople']],
  ['Djougha', 'Ջուղա', 'Tchou-gha', ['Djoulfa', 'Julfa', 'Jugha']],
  ['Nakhitchevan', 'Նախիջեւան', 'Na-khi-tché-van', ['Naxçıvan', 'Nakhchivan']],
  ['Siounik', 'Սիւնիք', 'Siu-nik', ['Syunik', 'corridor de Zanguezour', 'corridor de Zanguézour']],
  ['Moussa Ler', 'Մուսա Լեռ', 'Mou-ssa Lèr', ['Musa Dagh', 'Moussa Dagh', 'Musa Dağ']],
  ['Garin', 'Կարին', 'Ga-rin', ['Erzeroum', 'Erzurum']],
  ['Gumri', 'Գիւմրի', 'Kum-ri', ['Gyumri', 'Guioumri', 'Léninakan']],
  ['Sardarabad', 'Սարդարապատ', 'Sar-ta-ra-bad', ['Sardarapat']],
  ['Bach-Abaran', 'Բաշ Ապարան', 'Pach A-ba-ran', ['Bach-Aparan']],
  ['Gharakilissé', 'Ղարաքիլիսէ', 'Gha-ra-ki-li-ssé', ['Karakilissa']],
  ['Erevan', 'Երեւան', 'Yé-ré-van', ['Yerevan']],
  ['Tatev', 'Տաթեւ', 'Da-tev', []],
  ['Goris', 'Գորիս', 'Ko-ris', []],
  ['Van', 'Վան', 'Van', []],
  ['Mouch', 'Մուշ', 'Mouch', ['Muş']],
  ['Sassoun', 'Սասուն', 'Sa-ssoun', ['Sason']],
  ['Taron', 'Տարօն', 'Da-ron', []],
  ['Souloukh', 'Սուլուխ', 'Sou-loukh', []],
  ['Khanasor', 'Խանասոր', 'Kha-na-sor', []],
  ['Yerablour', 'Եռաբլուր', 'Yé-ra-plour', ['Yerablur']],
  ['Dzidzernagapert', 'Ծիծեռնակաբերդ', 'Dzi-dzèr-na-ga-pèrt', ['Tsitsernakaberd', 'Tsitsernakabert']],
  ['Sourp Arakelots', 'Սուրբ Առաքելոց', 'Sourp A-ra-ké-lots', []],
  ['Drochak', 'Դրօշակ', 'Tro-chag', []],
  ['Dachnaktsoutioun', 'Դաշնակցութիւն', 'Tach-nag-tsou-tioun', []],
  ['Nor Seround', 'Նոր Սերունդ', 'Nor Sé-rount', []]
];
/* les noms du lexique présents dans un texte */
window.nomsDans = t => window.LEXIQUE.filter(([n]) => new RegExp(`(^|[^\\p{L}])${n}s?(?![\\p{L}])`, 'u').test(t || ''));
/* un nom étranger écrit seul. « Bolis (Istanbul) » passe : le nom arménien est là, et le nom officiel d'une institution aussi. */
window.nomsEtrangers = t => { t = String(t || '').replace(/(République|soviet|Soviet) du Haut-Karaba[gk]h/g, ''); return window.LEXIQUE.flatMap(([n, , , E]) => t.toLowerCase().includes(n.toLowerCase()) ? [] : E.filter(e => new RegExp(`(^|[^\\p{L}])${e}s?(?![\\p{L}])`, 'iu').test(t)).slice(0, 1).map(e => [e, n])); };
