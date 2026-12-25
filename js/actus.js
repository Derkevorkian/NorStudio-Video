/* VIDÉOS D'ACTU PRÊTES : chaque scène porte son texte à l'écran et la phrase du discours (voix).
   Faits relus le 24 décembre 2026 dans les sources indiquées. Les phrases de position sont des propositions, à valider par le bureau.
   long : la version discours, pour un rassemblement ou une prise de parole. */
window.ACTUS = {maj: '2026-12-24', liste: [
  {id: 'a-otages', d: '2026-12-09', p: 'artsakh', quand: '2027-01-24', t: 'Otages à Bakou : 183 voix, et maintenant ?', r: 'L’Assemblée nationale a demandé leur libération sans une voix contre. Bakou doit remettre des documents à la Cour européenne avant le 25 janvier 2027.',
    src: [['Assemblée nationale, compte rendu du 3 février 2026', 'https://www.assemblee-nationale.fr/dyn/17/comptes-rendus/seance/session-ordinaire-de-2025-2026/deuxieme-seance-du-mardi-03-fevrier-2026'], ['Armenian Weekly, 9 décembre 2026', 'https://armenianweekly.com/2026/12/09/echr-demands-baku-provide-armenian-captives-documents/'], ['ANC International, dossier du 29 octobre 2026', 'https://armenianweekly.com/2026/10/30/anc-international-publishes-dossier-on-armenian-hostages/'], ['301.am, 8 décembre 2026', 'https://www.301.am/2026/12/08/armenian-hostages-in-baku-endure-freezing-cells-as-azerbaijan-denies-them-humanitarian-aid-and-independent-medical-care/']],
    tags: '#FRANorSeround #Artsakh #FreeArmenianHostages #AssembleeNationale',
    leg: 'Le 3 février 2026, l’Assemblée nationale a demandé la libération des prisonniers arméniens détenus par l’Azerbaïdjan : 183 voix pour, aucune contre.\n\nPlus de dix mois après, ils sont toujours à Bakou. La Cour européenne des droits de l’homme donne au régime d’Aliyev jusqu’au 25 janvier 2027 pour remettre les jugements et les dossiers médicaux.\n\nNous appelons la France à passer des paroles aux actes.',
    s: [
      {type: 'accroche', dur: 2.5, tag: 'Otages à Bakou', alerte: true, ph: 'hemicycle assemblee', texte: '183 voix pour. *Zéro contre.*', voix: 'Cent quatre-vingt-trois voix pour. Zéro contre.'},
      {type: 'fait', dur: 3.5, tag: '3 février 2026', ph: 'bourbon hemicycle assemblee', titre: 'L’Assemblée demande *leur libération*', voix: 'Le 3 février 2026, l’Assemblée nationale a demandé la libération des prisonniers arméniens détenus par l’Azerbaïdjan.', source: 'Assemblée nationale, compte rendu du 3 février 2026'},
      {type: 'accroche', dur: 2.5, ph: 'tours vardanyan', texte: 'Dix mois après, *ils y sont toujours*', voix: 'Plus de dix mois après, ils sont toujours en prison, à Bakou.'},
      {type: 'chiffre', dur: 3, valeur: '20', texte: 'détenus, avec des peines allant jusqu’à la perpétuité', voix: 'Fin octobre, ils étaient vingt. Avec des peines qui vont jusqu’à la perpétuité.', source: 'ANC International, 29 octobre 2026'},
      {type: 'accroche', dur: 3, ph: 'croixrouge', texte: 'Croix-Rouge : *aucune visite connue depuis un an*', voix: 'La dernière visite connue de la Croix-Rouge remonte à Noël 2025. Un an.', source: '301.am'},
      {type: 'fait', dur: 3, tag: 'Le responsable', alerte: true, ph: 'aliyev aliyev2', titre: 'Le régime *d’Aliyev*', voix: 'Le responsable a un nom : le régime d’Ilham Aliyev, qui les a jugés et condamnés.'},
      {type: 'fait', dur: 4, tag: 'Cour européenne', ph: 'cedh cedh2', titre: 'Il a jusqu’au *25 janvier*', texte: 'pour remettre les jugements et les dossiers médicaux', voix: 'La Cour européenne des droits de l’homme lui donne jusqu’au 25 janvier 2027 pour remettre les jugements et les dossiers médicaux.', source: 'Armenian Weekly, 9 décembre 2026'},
      {type: 'accroche', dur: 3, fond: 'jaune', texte: 'La France a voté. *Qu’elle agisse.*', voix: 'La France a voté. Nous l’appelons maintenant à passer des paroles aux actes.'},
      {type: 'accroche', dur: 2.5, ph: 'manif drapeau manifonu', texte: 'Nous exigeons *leur libération*', voix: 'Nous exigeons leur libération.'},
      {type: 'appel', dur: 3, ph: 'assemblee', titre: 'Écris à *ton député*', texte: 'Que fait-il avant le 25 janvier ?', voix: 'Écris à ton député. Demande-lui ce qu’il fait avant le 25 janvier.'}, {type: 'fin', dur: 2.5}],
    long: `Chers amis,

Le 3 février dernier, l’Assemblée nationale a voté. Cent quatre-vingt-trois voix pour. Zéro contre. La représentation nationale a demandé la libération des prisonniers arméniens détenus par l’Azerbaïdjan.

Ce soir, ces hommes sont toujours en prison.

Fin octobre, ils étaient vingt. Certains sont condamnés à la perpétuité. La dernière visite connue de la Croix-Rouge remonte à Noël 2025. Depuis un an, plus aucun regard extérieur sur leurs cellules.

Nommons le responsable. Ce n’est pas un peuple. C’est un régime, celui d’Ilham Aliyev. Après avoir affamé l’Artsakh, après l’avoir attaqué, après l’avoir vidé de ses habitants, il a emprisonné ceux qui l’avaient dirigé et défendu.

La Cour européenne des droits de l’homme lui a fixé une échéance : le 25 janvier 2027. D’ici là, Bakou doit remettre les jugements et les dossiers médicaux. Cette date, nous la surveillerons.

On nous dit : la diplomatie prend du temps. Mais le temps, pour un prisonnier, c’est sa vie.

La France a voté. Nous l’appelons à passer des paroles aux actes. Que le gouvernement dise publiquement ce qu’il a demandé à Bakou, quand il l’a demandé, et ce qu’il a obtenu.

Nous ne demandons pas une faveur. Nous demandons que le droit s’applique aussi aux Arméniens.

Une défaite politique ne doit jamais engendrer la résignation. Nous sommes là. Nous serons là le 25 janvier. Et nous serons là jusqu’à ce que le dernier d’entre eux rentre chez lui.

Faisons front ensemble.`},

  {id: 'a-cathedrale', d: '2026-10-15', p: 'artsakh', t: 'La cathédrale rasée', r: 'La cathédrale de Stepanakert, consacrée en 2019, a été rasée au printemps 2026. 18 sites arméniens sont détruits en Artsakh.',
    src: [['301.am, 17 décembre 2026, d’après Caucasus Heritage Watch', 'https://www.301.am/2026/12/17/armenian-cultural-heritage-under-threat-2026-in-review/'], ['Armenian Weekly, 23 avril 2026', 'https://armenianweekly.com/2026/04/23/destruction-of-stepanakert-cathedral-raises-fears-of-systematic-cultural-erasure/']], tags: '#FRANorSeround #Artsakh #Patrimoine #Stepanakert',
    leg: 'La cathédrale de la Sainte-Mère-de-Dieu, à Stepanakert, avait été consacrée le 7 avril 2019. Pendant les attaques de 2020 et de 2023, des civils s’y sont abrités. Entre début mars et début avril 2026, elle a été rasée.\n\nCaucasus Heritage Watch, qui surveille plus de 500 sites par satellite, compte 18 sites détruits, 17 endommagés et 40 menacés.\n\nNous exigeons justice et réparations.',
    s: [
      {type: 'accroche', dur: 2.5, ph: 'cathedrale', texte: 'Cette cathédrale *n’existe plus*', voix: 'Regarde bien cette cathédrale. Elle n’existe plus.'},
      {type: 'fait', dur: 3.5, tag: 'Stepanakert, Artsakh', ph: 'cathedrale cathedrale2', titre: 'Consacrée *en 2019*', voix: 'La cathédrale de Stepanakert, en Artsakh, a été consacrée en avril 2019. Trente-cinq mètres de haut.', source: 'Caucasus Heritage Watch, cité par 301.am'},
      {type: 'accroche', dur: 3, ph: 'enfants famille exode', texte: 'Pendant la guerre, *elle servait d’abri*', voix: 'En 2020, puis en 2023, des civils s’y sont abrités pendant les attaques.'},
      {type: 'accroche', dur: 2.5, fond: 'rouge', texte: '2026 : rasée', voix: 'Au printemps 2026, elle a été rasée.'},
      {type: 'chiffre', dur: 3.5, valeur: '18', texte: 'sites arméniens détruits, 17 endommagés, 40 menacés', voix: 'Et elle n’est pas la seule. Dix-huit sites détruits. Dix-sept endommagés. Quarante menacés.', source: 'Caucasus Heritage Watch, octobre 2026'},
      {type: 'fait', dur: 3, tag: 'Le responsable', alerte: true, ph: 'aliyev2 bakou2 aliyevparade', titre: 'Le régime *de Bakou*', voix: 'Ce n’est pas un accident. C’est la politique du régime de Bakou.'},
      {type: 'accroche', dur: 3, ph: 'exode bus', texte: 'D’abord les habitants. *Puis leurs traces.*', voix: 'Il a d’abord chassé les habitants. Maintenant, il efface leurs traces.'},
      {type: 'accroche', dur: 3, fond: 'jaune', texte: 'Une église rasée, *c’est une preuve effacée*', voix: 'Parce qu’une église arménienne en Artsakh, c’est une preuve. La preuve que nous y avons vécu.'},
      {type: 'accroche', dur: 3, ph: 'manif drapeau', texte: 'Nous exigeons *justice et réparations*', voix: 'Nous exigeons justice et réparations.'},
      {type: 'appel', dur: 2.5, ph: 'cathedrale', titre: 'Fais-la *circuler*', texte: 'Une image partagée ne se rase pas.', voix: 'Fais circuler cette vidéo. Une image partagée ne se rase pas.'}, {type: 'fin', dur: 2.5}]},

  {id: 'a-aide', d: '2026-10-29', p: 'social', t: 'Réfugiés d’Artsakh : 30 000 drams, puis rien', r: 'Le gouvernement arménien divise l’aide par deux en avril 2027, puis l’arrête fin juin. Environ 46 000 personnes sont concernées.',
    src: [['Zartonk, 29 octobre 2026', 'https://zartonkmedia.com/2026/10/29/armenia-extends-monthly-aid-for-artsakhs-forcibly-displaced-into-2027-but-halves-it-from-april/']], tags: '#FRANorSeround #Artsakh #Refugies #JusticeSociale',
    leg: 'Le 29 octobre 2026, le gouvernement arménien a fixé la suite de l’aide aux réfugiés d’Artsakh : 30 000 drams par mois jusqu’en mars 2027 (environ 83 dollars), 15 000 d’avril à juin, puis la fin de l’aide. Environ 46 000 personnes la touchaient en octobre.\n\nEnviron 8 000 certificats de logement ont été délivrés. Selon Gegham Stepanyan, défenseur des droits de l’Artsakh, à peine la moitié sont utilisables.\n\nUn réfugié n’est pas une ligne de budget.',
    s: [
      {type: 'accroche', dur: 3, tag: 'Réfugiés d’Artsakh', ph: 'refugiee famille', texte: '83 dollars. Puis 41. *Puis rien.*', voix: 'Quatre-vingt-trois dollars par mois. Puis quarante et un. Puis plus rien.'},
      {type: 'fait', dur: 3.5, tag: '29 octobre 2026', ph: 'erevanmanif famille', titre: 'L’aide va *s’arrêter*', voix: 'Le 29 octobre, le gouvernement arménien a décidé la fin de l’aide mensuelle aux réfugiés d’Artsakh.', source: 'Zartonk, 29 octobre 2026'},
      {type: 'frise', dur: 5, titre: 'Le calendrier', items: 'Jusqu’en mars 2027 | 30 000 drams par mois\nAvril à juin | 15 000 drams par mois\nJuillet | Plus d’aide', voix: 'Trente mille drams par mois jusqu’en mars. La moitié d’avril à juin. Et en juillet, plus rien.', source: 'Zartonk, 29 octobre 2026'},
      {type: 'chiffre', dur: 3, valeur: '46 000', texte: 'personnes environ touchaient cette aide en octobre', voix: 'En octobre, environ quarante-six mille personnes en dépendaient.', source: 'Zartonk, 29 octobre 2026'},
      {type: 'accroche', dur: 3, ph: 'exode bus enfants', texte: 'Ils n’ont pas *choisi de partir*', voix: 'Ces familles n’ont pas choisi de partir. L’offensive de l’Azerbaïdjan les a chassées de chez elles, en septembre 2023.'},
      {type: 'fait', dur: 4, tag: 'Le logement', ph: 'enfantsrefuges famille', titre: '8 000 certificats, *la moitié inutilisable*', voix: 'Pour le logement, environ huit mille certificats ont été délivrés. Selon le défenseur des droits de l’Artsakh, à peine la moitié peuvent servir.', source: 'Gegham Stepanyan, cité par Zartonk'},
      {type: 'accroche', dur: 3, fond: 'jaune', texte: 'Un réfugié n’est pas *une ligne de budget*', voix: 'Un réfugié n’est pas une ligne de budget.'},
      {type: 'accroche', dur: 3.5, ph: 'refugiee manif', texte: 'Un toit. Un travail. *Le droit au retour.*', voix: 'Nous demandons que l’aide continue tant qu’ils n’ont ni toit ni travail. Et nous n’oublions pas l’essentiel : leur droit au retour.'},
      {type: 'appel', dur: 3, ph: 'famille', titre: 'Tu croyais que c’était *réglé ?*', texte: 'Envoie cette vidéo à quelqu’un qui le croit encore.', voix: 'Envoie cette vidéo à quelqu’un qui croit que tout est réglé.'}, {type: 'fin', dur: 2.5}]},

  {id: 'a-dink', d: '2026-12-21', p: 'negation', quand: '2027-01-19', t: 'Hrant Dink : 20 ans, et l’enquête rouverte', r: 'Le parquet d’Istanbul rouvre l’enquête le 21 décembre 2026. Le 19 janvier 2027 marquera les vingt ans de l’assassinat.',
    src: [['France 24, 21 décembre 2026', 'https://www.france24.com/fr/info-en-continu/20261221-la-justice-turque-rouvre-l-enqu%C3%AAte-sur-l-assassinat-d-un-journaliste-en-2007'], ['Cour européenne des droits de l’homme, 14 septembre 2010', 'https://hudoc.echr.coe.int/']], tags: '#FRANorSeround #HrantDink #Justice #Turquie',
    leg: 'Le 19 janvier 2007, le journaliste arménien Hrant Dink est assassiné à Istanbul, devant les locaux de son journal, Agos. En 2010, la Cour européenne des droits de l’homme condamne la Turquie, qui ne l’a pas protégé.\n\nLe 21 décembre 2026, le parquet d’Istanbul annonce la réouverture de l’enquête, après deux expertises déposées par la famille.\n\nVingt ans après, nous exigeons toute la vérité.',
    s: [
      {type: 'accroche', dur: 2.5, tag: '19 janvier 2007', ph: 'dinkfoule', texte: '20 ans après, *qui a laissé faire ?*', voix: 'Vingt ans après, une question reste ouverte : qui a laissé faire ?'},
      {type: 'fait', dur: 3.5, tag: 'Istanbul', ph: 'dinklieu dinkpierre', titre: 'Hrant Dink, *abattu devant son journal*', voix: 'Le 19 janvier 2007, le journaliste arménien Hrant Dink est abattu à Istanbul, devant son journal, Agos.'},
      {type: 'accroche', dur: 3, ph: 'dinkpierre dinkmarche', texte: 'Il parlait du *génocide*. En Turquie.', voix: 'Il parlait du génocide des Arméniens. En Turquie.'},
      {type: 'chiffre', dur: 3.5, valeur: '2010', texte: 'La Cour européenne condamne la Turquie, qui ne l’a pas protégé', voix: 'En 2010, la Cour européenne des droits de l’homme condamne la Turquie : elle ne l’a pas protégé.', source: 'Cour européenne des droits de l’homme, 14 septembre 2010'},
      {type: 'fait', dur: 3.5, tag: '21 décembre 2026', alerte: true, ph: 'dinklieu dinkfoule', titre: 'L’enquête est *rouverte*', voix: 'Et le 21 décembre 2026, le parquet d’Istanbul annonce qu’il rouvre l’enquête.', source: 'France 24, 21 décembre 2026'},
      {type: 'fait', dur: 3.5, tag: 'Pourquoi maintenant', titre: 'Deux expertises évoquent *un autre tireur*', voix: 'La famille a déposé deux expertises indépendantes. Elles évoquent un autre tireur.', source: 'France 24, 21 décembre 2026'},
      {type: 'accroche', dur: 3, fond: 'jaune', texte: 'Nier un génocide, *c’est nourrir la haine*', voix: 'Nier un génocide, ce n’est jamais sans conséquence. C’est nourrir la haine qui tue.'},
      {type: 'accroche', dur: 3, ph: 'dinkmarche dinkfoule', texte: 'Nous exigeons *toute la vérité*', voix: 'Nous exigeons toute la vérité. Sur le tireur, et sur ceux qui savaient.'},
      {type: 'appel', dur: 3, ph: 'dinkpierre', titre: 'Le 19 janvier, *dis son nom*', texte: 'Hrant Dink, 1954-2007', voix: 'Le 19 janvier, dis son nom. Hrant Dink.'}, {type: 'fin', dur: 2.5}],
    long: `Chers amis,

Le 19 janvier 2007, à Istanbul, un homme sort de son journal. Il s’appelle Hrant Dink. Il est arménien, il est citoyen de Turquie, il est journaliste. Il est abattu sur le trottoir, devant la porte d’Agos.

Pourquoi lui ? Parce qu’il parlait. Il parlait du génocide des Arméniens, en Turquie, en turc, à visage découvert.

Quelques jours plus tard, une foule immense a marché derrière son cercueil. Ces images, nous ne les avons pas oubliées. Elles disent que notre combat n’est pas dirigé contre un peuple. Il est dirigé contre un État qui nie, et contre ceux qui laissent tuer.

En 2010, la Cour européenne des droits de l’homme a condamné la Turquie. Elle ne l’avait pas protégé.

Et le 21 décembre dernier, le parquet d’Istanbul a annoncé la réouverture de l’enquête. Sa famille a déposé deux expertises indépendantes, qui évoquent un autre tireur. Vingt ans après, elle doit encore apporter les preuves elle-même.

Nous exigeons toute la vérité. Sur celui qui a tiré. Sur ceux qui savaient. Sur ceux qui n’ont rien fait.

Et nous disons ceci à la France : quand on laisse nier un génocide, on laisse en danger ceux qui en parlent.

Hrant Dink n’a pas été tué pour ce qu’il avait fait. Il a été tué pour ce qu’il disait. Alors disons-le. Plus nombreux que lui. Et plus fort.`},

  {id: 'a-907', d: '2026-12-23', p: 'armenie', t: 'Washington lève les restrictions sur Bakou', r: 'Le 1er décembre 2026, Donald Trump lève les restrictions de la section 907. Plus de 70 élus du Congrès protestent.',
    src: [['Armenian Weekly, 23 décembre 2026', 'https://armenianweekly.com/2026/12/23/over-70-senators-and-representatives-call-for-enforcement-of-section-907/']], tags: '#FRANorSeround #Artsakh #Section907 #Armenie',
    leg: 'Le 1er décembre 2026, Donald Trump a reçu Ilham Aliyev à la Maison-Blanche et signé la levée des restrictions de la section 907. Cette loi de 1992 limite l’aide américaine à l’Azerbaïdjan.\n\nPlus de 70 élus du Congrès demandent son application. Ils rappellent que plus de 200 km² de territoire arménien sont occupés.\n\nNous refusons une paix factice.',
    s: [
      {type: 'accroche', dur: 2.5, tag: 'Maison-Blanche', alerte: true, ph: 'maisonblanche aliyev', texte: 'Un cadeau *au régime d’Aliyev*', voix: 'Washington vient de faire un cadeau au régime d’Aliyev.'},
      {type: 'fait', dur: 3.5, tag: '1er décembre 2026', ph: 'maisonblanche capitole', titre: 'Trump lève *les restrictions*', voix: 'Le 1er décembre, Donald Trump a reçu Ilham Aliyev, et il a levé les restrictions de la section 907.', source: 'Armenian Weekly, 23 décembre 2026'},
      {type: 'fait', dur: 4, tag: 'Section 907', ph: 'capitole', titre: 'Une loi *de 1992*', texte: 'Elle limite l’aide américaine à l’Azerbaïdjan.', voix: 'Cette loi de 1992 limite l’aide américaine à l’Azerbaïdjan, tant qu’il use du blocus et de la force contre les Arméniens.'},
      {type: 'accroche', dur: 3, ph: 'exode bus', texte: 'Et depuis ? *Le blocus. L’offensive. L’exode.*', voix: 'Et qu’a fait Bakou depuis ? Le blocus de l’Artsakh. L’offensive. L’exode de tout un peuple.'},
      {type: 'chiffre', dur: 3.5, valeur: '+ de 200 km²', texte: 'de territoire arménien occupés, disent des élus américains', voix: 'Plus de deux cents kilomètres carrés de l’Arménie sont occupés. Ce sont des élus américains qui le disent.', source: 'Armenian Weekly, 23 décembre 2026'},
      {type: 'chiffre', dur: 3, fond: 'jaune', valeur: '+ de 70', texte: 'élus du Congrès exigent l’application de la loi', voix: 'Plus de soixante-dix élus du Congrès exigent que la loi soit appliquée.', source: 'Armenian Weekly, 23 décembre 2026'},
      {type: 'accroche', dur: 3, ph: 'signature aliyev2', texte: 'Récompenser l’agresseur, *ce n’est pas la paix*', voix: 'Récompenser l’agresseur, ce n’est pas faire la paix.'},
      {type: 'accroche', dur: 3, ph: 'manifus manif', texte: 'Nous refusons *une paix factice*', voix: 'Nous refusons une paix factice. Une paix sans la libération des prisonniers et sans le droit au retour.'},
      {type: 'appel', dur: 3, ph: 'assemblee', titre: 'Et la France, *que dit-elle ?*', texte: 'Pose la question à ton député.', voix: 'Et la France, que dit-elle ? Pose la question à ton député.'}, {type: 'fin', dur: 2.5}]},

  {id: 'a-vote', d: '2026-12-22', p: 'armenie', t: 'Arméniens de l’étranger privés de vote', r: 'Une loi du 3 juillet 2026 réserve le vote à ceux qui résident en Arménie. La Cour constitutionnelle n’a pas encore tranché.',
    src: [['pan.am, décembre 2026', 'https://www.pan.am/en/629148']], tags: '#FRANorSeround #Diaspora #Armenie #DroitDeVote',
    leg: 'Une loi adoptée le 3 juillet 2026 réserve le vote aux citoyens arméniens qui ont vécu en Arménie au moins 366 jours sur les 730 derniers. Le 22 décembre, la Cour constitutionnelle a suspendu l’examen pour demander des preuves. En attendant, la règle s’applique.\n\nLa diaspora ne demande pas un privilège. Elle demande à compter.',
    s: [
      {type: 'accroche', dur: 2.5, tag: 'Diaspora', alerte: true, ph: 'erevanmanif', texte: 'Citoyen arménien, *mais privé de vote*', voix: 'Tu es citoyen arménien, mais tu vis en France ? Tu risques de ne plus pouvoir voter.'},
      {type: 'fait', dur: 3.5, tag: '3 juillet 2026', ph: 'erevanmanif gyumri', titre: 'Une loi réserve le vote *aux résidents*', voix: 'Une loi adoptée le 3 juillet 2026 réserve le vote à ceux qui résident en Arménie.', source: 'pan.am, décembre 2026'},
      {type: 'chiffre', dur: 3.5, valeur: '366 jours', texte: 'en Arménie sur les 730 derniers : c’est le minimum pour voter', voix: 'Il faut avoir vécu en Arménie au moins 366 jours sur les deux dernières années.', source: 'pan.am, décembre 2026'},
      {type: 'fait', dur: 3.5, tag: '22 décembre 2026', titre: 'La Cour *n’a pas tranché*', voix: 'Le 22 décembre, la Cour constitutionnelle a suspendu l’examen pour demander des preuves. En attendant, la règle s’applique.', source: 'pan.am, décembre 2026'},
      {type: 'accroche', dur: 3, ph: 'manifparis manif', texte: 'Donner, oui. Défendre, oui. *Décider, non ?*', voix: 'On nous demande de donner. On nous demande de défendre l’Arménie. Mais pas de décider avec elle.'},
      {type: 'accroche', dur: 3, fond: 'jaune', texte: 'Une nation *ne s’arrête pas à une adresse*', voix: 'Une nation ne s’arrête pas à une adresse.'},
      {type: 'accroche', dur: 3, ph: 'drapeau marchela', texte: 'La diaspora *doit compter*', voix: 'Nous ne demandons pas un privilège. Nous demandons à compter.'},
      {type: 'appel', dur: 3, ph: 'manifparis', titre: 'Tu votais en Arménie ? *Écris-nous.*', texte: 'Ton témoignage en message privé.', voix: 'Le droit de vote ne s’arrête pas à une frontière.'}, {type: 'fin', dur: 2.5}]}
]};

/* ---------- une actu devient une vidéo ---------- */
function projetActu(a){
  const P = {...projetVide('actu', a.t), modele: 'actu', serie: a.serie || 'Actu', style: 'choc', bande: a.bande || 'tension', volMusique: 60, sous: false, actu: a.id || '', valider: 1, ouv: a.ouv || '', legende: a.leg || legendeVide(a.t), tags: a.tags || '#FRANorSeround', long: a.long || ''};
  P.scenes = a.s.map(s => S(s.type, structuredClone(s))); poseCartes(P, a.id); poseBiblio(P); styleAuto(P); const fin = window.BOUCLES?.[a.id]; if (fin) boucle(P, fin); return P;
}
/* ph → photos de la bibliothèque : la première est la photo de la scène, les suivantes alternent avec elle */
/* ouverture : jamais une photo fixe. On choisit un extrait qui bouge, en rapport avec le sujet, toujours le même pour une vidéo donnée. */
const OUVERTURES = {deuil: ['filmbougies', 'filmflamme', 'filmmemorial', 'filmlanternes'], rue: ['nsparis1', 'nsparis5', 'nslyon2', 'filmtorche', 'nsparis4', 'filmfeu1', 'nsparis3', 'filmfeu2', 'nsparis2']};
function ouverture(P, k){
  const s = P.scenes[0]; if (!s || s.flash || s.face || ['clip', 'voix', 'fin'].includes(s.type) || TYPES[s.type].multi) return P;
  const mv = (window.mesVideos?.() || [])[0], L = OUVERTURES[/crime|tué|tue |pogrom|assassin|génocide|massacr|Soumga|Dink|otage|exode|cimeti|Lisbonne/i.test(P.titre + JSON.stringify(P.scenes.map(x => [x.texte, x.titre]))) ? 'deuil' : 'rue'], n = [...String(P.titre)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), film = /^ph:(film|ns(?!marseille|alfo3|torche))/.test(s.media || '');
  s.flash = k ? 'ph:' + k : mv ? mv.id : film ? s.media : 'ph:' + L[n % L.length]; s.flashDe = mv && !k ? Math.max(0, Math.min(1.4, (mv.d || 0) - .8)) : 1.4; s.dur = +(+s.dur + OUV).toFixed(2); return P;
}
/* fin en boucle : une phrase qui ramène à la première, sur les images qui précèdent juste l'ouverture */
function boucle(P, texte){
  if (P.scenes.at(-1)?.boucle) return P; const s = P.scenes[0], v = s.flash, fin = P.scenes.at(-1); if (fin?.type === 'fin') fin.dur = Math.min(+fin.dur, 1.6);
  P.scenes.push(S('accroche', {dur: 1.4, texte: texte || 'Et tout a commencé *comme ça* :', boucle: 1, ...(v ? {media: v, debut: Math.max(0, (s.flashDe || 0) - 1.4), muet: true} : s.media ? {media: s.media, cx: s.cx, cy: s.cy, fixe: s.fixe, muet: true} : {fond: s.fond})})); return P;
}
function poseBiblio(P){ for (const s of P.scenes){ const L = String(s.ph || '').split(/\s+/).filter(k => /^[a-z0-9]+$/.test(k)); if (L.length && !s.media && !TYPES[s.type].multi){ s.media = 'ph:' + L[0]; if (L.length > 1) s.plans = L.slice(1).map(k => 'ph:' + k); if (/^clips/.test(window.BIBLIO[L[0]]?.[0])){ s.auto = 1; s.muet = true; } } else if (L.length && TYPES[s.type].multi && !s.medias?.length) s.medias = L.map(k => 'ph:' + k); } window.mesImages?.(P); return ouverture(P, P.ouv); }

/* ---------- consignes données à Claude ---------- */
const LIGNE = `QUI PARLE : la FRA Nor Seround, organisation de jeunesse de la Fédération révolutionnaire arménienne en France. Public : des Français et des Arméniens de France de 15 à 35 ans.
UNIQUEMENT DU POLITIQUE ET DU SOCIAL : Artsakh, otages de Bakou, souveraineté de l'Arménie, réfugiés, droits sociaux, génocide et réparations, négationnisme, politique française et européenne, mobilisation. Jamais de quiz, d'anecdote, de cuisine, de tourisme, de « le saviez-vous ».
FAITS : n'invente aucun fait, chiffre, date, citation ni position officielle. Chaque chiffre et chaque citation a une source datée. S'il manque quelque chose, écris-le entre [crochets].
CIBLES : des États, des régimes et des dirigeants nommés, jamais des peuples. Aucune insulte, aucun appel à la violence, aucune consigne de vote.
VOCABULAIRE : « génocide des Arméniens », « Artsakh », « nettoyage ethnique de l'Artsakh », « otages arméniens détenus à Bakou », « le régime d'Aliyev ».
NOMS : écris les lieux comme les Arméniens, jamais avec le nom turc, azerbaïdjanais ou russe : ${window.LEXIQUE.filter(x => x[3].length).map(([n, , , E]) => `« ${n} » et pas « ${E[0]} »`).join(', ')}. Garde le nom étranger entre parenthèses une seule fois, dans la légende, si le public français ne peut pas comprendre sans lui. Ne change ni une citation, ni le nom officiel d'un texte de loi.
TON : « nous », combatif, factuel, digne, en français parlé et soigné. Phrases courtes. Un seul slogan au plus. Pas de formule creuse ni d'anglicisme.
JAMAIS de phrase qui réclame une réaction : ni « commente », ni « dis-nous en commentaire », ni « like », ni « tu en penses quoi ». C'est l'image et le fait qui font réagir.`;
const PHOTOS_NOMS = {jeunesse: 'jeunes avec les drapeaux arméniens', file24: 'foule au mémorial du génocide un 24 avril', procession: 'procession vers le mémorial du génocide', fraerevan: 'siège de la FRA à Erevan', frastepanakert: 'siège de la FRA à Stepanakert en 2018', fraparis: 'congrès de la FRA à Paris en 1925', assemblee: 'Assemblée nationale la nuit', bourbon: 'Palais Bourbon le jour', hemicycle: 'hémicycle en séance', cedh: 'salle de la Cour européenne des droits de l’homme', cedh2: 'bancs des juges de la CEDH', dinkfoule: 'obsèques de Hrant Dink', dinklieu: 'lieu de l’assassinat de Hrant Dink', dinkpierre: 'pierre de Hrant Dink à Istanbul', dinkmarche: 'marche pour Hrant Dink', cathedrale: 'cathédrale de Stepanakert avant destruction', cathedrale2: 'la même, vue de la rue', stepanakert: 'place de Stepanakert, 2014', exode: 'Artsakhiotes évacués, 2023', bus: 'Artsakhiotes fuyant en bus, 2023', enfants: 'enfants à l’abri, 2023', refugiee: 'réfugiée âgée d’Artsakh', famille: 'famille réfugiée d’Artsakh', enfantsrefuges: 'enfants réfugiés d’Artsakh', drapeau: 'manifestation, drapeau de l’Artsakh, Erevan 2023', manif: 'manifestation arménienne à Londres, 2023', manifonu: 'manifestation devant l’ONU, New York 2023', manifus: 'manifestation à Washington, 2023', maisonblanche: 'Maison-Blanche', capitole: 'Capitole des États-Unis', signature: 'Trump, Aliyev et Pachinian, 8 août 2025', bakou: 'Bakou la nuit', aliyev: 'Ilham Aliyev', aliyev2: 'Aliyev, discours de 2023', croixrouge: 'siège de la Croix-Rouge à Genève', flamme: 'mémorial du génocide, flamme', memorial: 'mémorial du génocide, flèche', manifparis: 'marche du 24 avril à Lyon, 2015', marchela: 'marche du centenaire à Los Angeles', chouchi: 'cathédrale de Chouchi bombardée, 2020', erevanmanif: 'manifestation à Erevan, 2018', gyumri: 'rue de Gyumri', vardanyan: 'Ruben Vardanyan, détenu à Bakou', char: 'mémorial du char T-72, route de Chouchi', char2: 'char T-72 du mémorial de Chouchi', chouchi2: 'cathédrale Ghazantchetsots de Chouchi avant 2020', clocher: 'clocher de la cathédrale de Chouchi, 2014', casques: 'casques de soldats arméniens exposés à Bakou, avril 2021', parc: 'Aliyev entre les casques de soldats arméniens, Bakou, avril 2021', erevan88: 'foule sur la place de l’Opéra, Erevan, été 1988', poing88: 'manifestants poing levé, Erevan, été 1988', pancarte88: 'pancartes sur Soumgaït, Erevan, été 1988', djoulfa: 'pierre tombale du cimetière arménien de Djougha, photo ancienne', sardarapat: 'mémorial de Sardarapat aux couleurs arméniennes, 28 mai 2020', sardarapat2: 'taureaux du mémorial de Sardarapat la nuit', flamme2: 'flamme et fleurs au mémorial du génocide', parade: 'drone pendant la parade militaire de Bakou, décembre 2020', papik: '« Nous sommes nos montagnes » au coucher du soleil, Stepanakert', tehlirian: 'Soghomon Tehlirian, 1921', proces: 'procès de Soghomon Tehlirian, Berlin, juin 1921', nyt: 'titre du New York Times sur le procès de Berlin, 1921', talaat: 'Talaat Pacha', tribunal: 'cour martiale ottomane, Constantinople, 1919', njdeh: 'Garéguine Njdeh', njdeh2: 'Garéguine Njdeh jeune, en fédaï', njdehboston: 'Njdeh en discours aux États-Unis, 1933', njdehprison: 'Njdeh, photo de la prison de Vladimir', banque: 'la Banque ottomane, Constantinople', marseille: 'les militants de la Banque ottomane exilés à Marseille, 1896', papken: 'Papken Siuni', garo: 'Armen Garo', van: 'défenseurs de Van, 1915', van1: 'tranchée arménienne à Van, 1915', van2: 'tireurs arméniens à Van, 1915', van3: 'habitants creusant une tranchée à Van, 1915', aram: 'Aram Manoukian', aramvan: 'Aram Manoukian et les défenseurs de Van, 1915', fondateurs: 'les trois fondateurs de la FRA', fedayis: 'fédaïs arméniens, années 1890', arakelots: 'monastère de Sourp Arakelots de Mouch', serob: 'Aghpiour Sérop', ruines: 'quartier arménien de Chouchi en ruines après mars 1920', chardos: 'char T-72 du mémorial de Chouchi, dans la brume', ...Object.fromEntries(Object.entries(window.BIBLIO).map(([k, [, n]]) => [k, n]))};
const TYPES_IA = ['accroche', 'fait', 'chiffre', 'citation', 'liste', 'frise', 'versus', 'rdv', 'appel', 'fin'];
function consigneActus(jour, sujet, mois){
  return `Nous sommes le ${jour}. Cherche sur le web l'actualité politique et sociale des ${mois ? 35 : 21} derniers jours qui concerne les Arméniens : Arménie, Artsakh, otages, réfugiés, Azerbaïdjan, Turquie, négationnisme, France, Union européenne, diaspora.${sujet ? ` Concentre-toi sur ce sujet : ${sujet}` : ''}${mois ? ` Ajoute les rendez-vous politiques, votes, procès et échéances annoncés pour ${mois}.` : ''}

${LIGNE}

Garde ${mois ? 8 : 5} actus au plus, les plus importantes, chacune confirmée si possible par deux médias sérieux ou une source officielle. Écarte la propagande d'État présentée comme un fait. Signale dans "resume" ce qui est contesté.

RÉPONDS SEULEMENT AVEC CE JSON, sans texte autour :
{"actus":[{"t":"titre court et factuel","d":"AAAA-MM-JJ, date du fait","resume":"deux phrases : le fait, puis pourquoi ça concerne les Arméniens","src":[{"nom":"média, date","url":"https://…"}]}]}`;
}
function consigneVideo(sujet, jour, cherche, buzz){
  if (buzz) return consigneBuzz(sujet, jour, cherche);
  return `Nous sommes le ${jour}. Écris un discours politique de 40 à 60 secondes, découpé en vidéo verticale (TikTok et Reels), très dynamique.

SUJET OU ACTU
${sujet || '[colle ici le sujet, les faits, les dates et les sources]'}

${cherche ? 'Cherche d\'abord sur le web les faits les plus récents sur ce sujet, avec au moins deux sources sérieuses. Si le sujet donné contient une erreur, corrige-la.' : 'Appuie-toi sur des sources sérieuses et récentes. Si tu ne peux pas vérifier un fait, mets-le entre [crochets].'}

${LIGNE}

LE DISCOURS, en cinq temps : le fait, le responsable, l'enjeu, ce que nous exigeons, ce que le spectateur peut faire. "voix" est la phrase dite, "texte" ou "titre" est la version courte à l'écran. Les deux disent la même chose. Les nombres de "voix" sont écrits comme on les dit.
LE RYTHME : 8 à 11 scènes de 2,5 à 4 secondes. La première dit le plus fort en 8 mots au plus, sans bonjour. À l'écran, 10 mots au plus par scène, un ou deux mots clés entre *astérisques*. Une ou deux scènes sur fond "jaune", une "rouge" au plus, sans photo. Un chiffre fort s'il existe. La dernière scène est "fin".

TYPES DE SCÈNES
${TYPES_IA.map(k => `- "${k}" : ${TYPES[k].champs.map(c => c[0]).join(', ')}`).join('\n')}
"items" : un point par ligne (pour "frise" : date | fait). "alerte":true met l'étiquette "tag" en rouge.

PHOTOS : "ph" contient une à trois clés de cette liste, séparées par des espaces, seulement si la photo montre vraiment le sujet. Sinon "q" contient deux à quatre mots en anglais pour chercher une photo libre.
${Object.entries(PHOTOS_NOMS).map(([k, n]) => `${k} (${n})`).join(', ')}

RÉPONDS SEULEMENT AVEC CE JSON, sans texte autour :
{"titre":"","legende":"trois courts paragraphes : les faits datés, l'enjeu, ce que nous demandons","tags":"#FRANorSeround #…","src":[{"nom":"média, date","url":"https://…"}],"scenes":[{"type":"accroche","dur":2.5,"fond":"noir","tag":"","texte":"","voix":"","source":"","ph":"","q":""}]}`;
}
function consigneBuzz(sujet, jour, cherche){
  return `Nous sommes le ${jour}. Écris une vidéo verticale (TikTok et Reels) de 10 à 18 secondes qui fait réagir très fort, avec un seul fait vérifié et presque pas de mots.

SUJET
${sujet || '[colle ici le sujet et les sources]'}

${cherche ? 'Cherche d\'abord sur le web : vérifie le fait dans deux sources sérieuses. S\'il est faux ou contesté, dis-le dans la légende et choisis un fait solide sur le même sujet.' : 'Appuie-toi sur des sources sérieuses. Si tu ne peux pas vérifier un fait, mets-le entre [crochets].'}

${LIGNE}

CE QUI FAIT RÉAGIR, trois points sur quatre : ${REGLE_BUZZ.join(' ; ')}. Une image forte, un fait que l'autre camp ne peut pas nier, une phrase courte qu'on a envie de défendre ou de contredire. Jamais de moquerie sur des morts, jamais de provocation contre un peuple, jamais d'éloge d'un attentat ou d'un assassinat.
LE RYTHME : 5 à 7 scènes de 1,5 à 2,8 secondes. À l'écran, 2 à 6 mots par scène, un mot clé entre *astérisques*. "voix" reste vide. La dernière scène est "fin".
LA LÉGENDE dit tout ce que l'image ne dit pas : date, lieu, responsable, et ce que l'autre camp affirme si c'est contesté.

TYPES DE SCÈNES
- "accroche" : texte
- "chiffre" : valeur, texte
- "citation" : texte, auteur, source (citation exacte et datée seulement)
- "fin"

PHOTOS : "ph" contient une à trois clés de cette liste, séparées par des espaces, seulement si la photo montre vraiment le sujet. Sinon "q" contient deux à quatre mots en anglais pour chercher une photo libre.
${Object.entries(PHOTOS_NOMS).map(([k, n]) => `${k} (${n})`).join(', ')}

RÉPONDS SEULEMENT AVEC CE JSON, sans texte autour :
{"titre":"","legende":"","tags":"#FRANorSeround #…","src":[{"nom":"média, date","url":"https://…"}],"scenes":[{"type":"accroche","dur":2,"fond":"noir","texte":"","ph":"","q":""}]}`;
}
function consigneLong(P){
  return `Transforme ce discours vidéo en discours de rassemblement d'environ deux minutes, 260 à 320 mots, à lire à voix haute.

${LIGNE}
N'ajoute aucun fait, chiffre ni date qui ne soit pas dans le texte ci-dessous. Commence par « Chers amis, ». Des paragraphes d'une à trois phrases. Termine par une phrase qui rassemble.

${discoursDe(P)}

RÉPONDS SEULEMENT AVEC LE TEXTE DU DISCOURS.`;
}
const discoursDe = P => P.scenes.map(s => (s.voix || '').trim()).filter(Boolean).join('\n\n');

/* réponse de l'IA → vidéo ; lance une erreur si le JSON ne se lit pas */
function litReponse(t){ return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }
function projetIA(j){
  const tx = v => nomArm(Array.isArray(v) ? v.join('\n') : v == null ? '' : String(v));
  const sc = (j.scenes || []).filter(s => TYPES_IA.includes(s?.type)).slice(0, 20).map(s => {
    const o = S(s.type, {dur: clamp(+s.dur || TYPES[s.type].dur, 1.5, 12), fond: ['noir', 'jaune', 'blanc', 'rouge'].includes(s.fond) ? s.fond : 'noir', voix: tx(s.voix)}); TYPES[s.type].champs.forEach(([k]) => { if (s[k] != null) o[k] = tx(s[k]); });
    if (s.alerte === true) o.alerte = true; o.ph = tx(s.ph).split(/[\s,]+/).filter(k => PHOTOS_NOMS[k]).slice(0, 3).join(' '); if (s.q) o.q = tx(s.q).split('\n')[0].slice(0, 80); return o; });
  if (!sc.length) throw new Error('vide'); if (sc.at(-1).type !== 'fin') sc.push(FIN());
  const src = (Array.isArray(j.src) ? j.src : []).map(x => [tx(x?.nom || x?.url).slice(0, 120), /^https:\/\//.test(x?.url || '') ? String(x.url) : '']).filter(x => x[0]);
  const P = projetActu({t: tx(j.titre) || 'Vidéo d’actu', leg: tx(j.legende), tags: tx(j.tags), s: sc}); P.sources = src.map(x => x[0]).join(' ; '); P.src = src; P.verif = 1; return P;
}
