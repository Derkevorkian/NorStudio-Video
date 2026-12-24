/* CATÉGORIE BUZZ. Des images fortes, très peu de mots, un fait vérifié qui fait réagir de lui-même.
   Règles : jamais d'appel à commenter, jamais d'anecdote, jamais d'insulte. On vise des États et des dirigeants, jamais un peuple.
   j : jour de mise en ligne conseillé (MM-JJ) ; f : temps fort, toujours placé au calendrier ; r : pourquoi ça fait réagir ; film : images à trouver ou à tourner ; mod : ce qui va arriver dans les commentaires. */
const B = (texte, ph, o = {}) => ({type: 'accroche', dur: 2, texte, ph, ...o}), V_ = {type: 'fin', dur: 2};
const HRW_CH = 'Human Rights Watch, 16 décembre 2020';
const BUZZ = [
  {id: 'b-bakou', j: '01-12', f: 1, st: 'choc', t: 'Les Arméniens de Bakou', r: 'Une question simple, que personne n’attend, la veille de l’anniversaire du pogrom.',
    film: 'Photos de famille d’Arméniens de Bakou, avec leur accord. Rues de Bakou la nuit.', mod: 'On te parlera des Azerbaïdjanais partis d’Arménie en 1988. C’est vrai aussi : ne le nie pas, réponds avec des dates.',
    src: [['Recensement de 1979, cité par Wikipédia', 'https://en.wikipedia.org/wiki/Armenians_in_Baku'], ['USC, institut d’études arméniennes', 'https://dornsife.usc.edu/armenian/2020/01/15/baku-pogroms-in-context-of-the-karabakh-conflict/']], tags: '#Bakou #Armenie #Artsakh #FRANorSeround',
    leg: 'En 1979, le recensement soviétique compte 215 807 Arméniens à Bakou.\n\nLe 13 janvier 1990, le pogrom commence. Des Arméniens sont battus, tués, chassés de chez eux. La communauté disparaît de la ville.\n\nNous n’avons pas oublié leurs noms, ni leurs rues.',
    s: [B('200 000 Arméniens vivaient *à Bakou*', 'bakou', {dur: 2.5}), B('*Où sont-ils ?*', 'bakou pancarte88', {dur: 1.8}), {type: 'lieu', dur: 2.2, titre: 'Bakou', date: '13 janvier 1990', ph: 'bakou'}, B('Battus. Tués. *Chassés.*', '', {dur: 2.2, fond: 'noir'}), B('Une communauté entière *a disparu*', 'bakou', {dur: 2.4}), B('Nous, *on se souvient*', 'flamme2 flamme', {dur: 2.4}), V_]},

  {id: 'b-reviendrons', j: '09-18', f: 1, libre: 1, st: 'terrain', bande: 'marche', t: 'On reviendra', r: '« We shall return, Artsakh » a fait 452 000 vues et 559 commentaires chez les étudiants ՀԵՄ, la veille du 24 avril.',
    film: 'Vos drapeaux de l’Artsakh en marche, filmés de nuit et de près. Un plan où tout le monde chante.', mod: 'Attends-toi à « jamais » et à des drapeaux. Ne réponds pas un par un.',
    src: [['HCR, 24 octobre 2023', 'https://www.unhcr.org/am/wp-content/uploads/sites/123/2023/11/Armenia-Operational-Update-5-24-October-2023.pdf']], tags: '#Artsakh #OnReviendra #Armenie #FRANorSeround',
    leg: 'En septembre 2023, plus de 100 000 Arméniens ont dû quitter l’Artsakh en quelques jours.\n\nLe droit au retour n’est pas une nostalgie. C’est un droit.\n\nՎերադառնալու ենք.',
    s: [B('Ils ont pris *nos maisons*', 'stepanakert papik', {dur: 2}), B('Nos églises', 'cathedrale chouchi2', {dur: 1.8}), B('Nos *cimetières*', 'djoulfa', {dur: 1.8, fixe: 1, cx: 79}), B('Pas *notre mémoire*', 'papik clocher', {dur: 2}), B('*Վերադառնալու ենք*', 'drapeau', {dur: 2.2}), B('On *reviendra*', 'drapeau manif', {dur: 2.6}), V_]},

  {id: 'b-chouchi', j: '05-08', f: 1, st: 'rouge', bande: 'marche', t: 'Chouchi, mai 1992', r: 'La date la plus disputée des deux côtés. Peu de mots : le siège, la montagne, le jour.',
    film: 'Images d’archives de mai 1992 dont tu connais l’auteur et les droits. Témoignage d’un habitant de Stepanakert sous les bombes.', mod: 'On te parlera de Khodjaly. Des civils azerbaïdjanais y ont été tués en février 1992 : reconnais-le, ne le discute jamais. Aucune moquerie sur les morts.',
    src: [['Bataille de Chouchi, avec les rapports de Helsinki Watch', 'https://en.wikipedia.org/wiki/Battle_of_Shusha_(1992)'], ['Siège de Stepanakert', 'https://en.wikipedia.org/wiki/Siege_of_Stepanakert']], tags: '#Chouchi #Artsakh #9mai1992 #FRANorSeround',
    leg: 'Hiver 1992. Depuis Chouchi, des roquettes Grad tombent sur Stepanakert pendant des mois. Les habitants vivent dans les caves.\n\nLes 8 et 9 mai 1992, les combattants arméniens prennent la ville. Le bombardement de Stepanakert s’arrête.\n\nNous rendons hommage à ceux qui ont défendu la vie des leurs, et nous pensons à toutes les victimes civiles.',
    s: [B('Quatre mois *sous les roquettes*', 'stepanakert', {dur: 2.4}), B('Une ville entière *dans les caves*', 'stepanakert', {dur: 2.2}), B('Et au-dessus, *Chouchi*', 'chouchi2 clocher', {dur: 2}), {type: 'lieu', dur: 2.4, titre: 'Chouchi', date: '8 et 9 mai 1992', ph: 'char'}, B('Ce jour-là, *les bombes se taisent*', 'char char2', {dur: 2.6}), B('Chouchi *est dans nos cœurs*', 'chouchi2 clocher', {dur: 2.4}), V_]},

  {id: 'b-flambeaux', j: '04-22', f: 1, st: 'terrain', bande: 'marche', t: 'La veille du 24 avril, on marche', r: 'Le plus gros score de tous les comptes AYF : 601 000 vues pour la marche aux flambeaux d’Erevan, mise en ligne le 23 avril.',
    film: 'Tes propres torches, de nuit, au ras de la foule. Un plan large, un visage, un drapeau, un chant.', mod: 'Surveille les messages de négation : tu peux les masquer, sans débattre.',
    src: [['Relevé sur Instagram, @arfhem, avril 2026', 'https://www.instagram.com/arfhem/reels/']], tags: '#24avril #GenocideArmenien #Flambeaux #FRANorSeround',
    leg: 'La veille du 24 avril, partout dans le monde, des jeunes marchent avec le feu.\n\nPour ceux qui n’ont pas eu de tombe. Pour ceux qui nient encore.\n\n[Ville, heure et lieu de départ de la marche]',
    s: [B('Ils voulaient *le silence*', 'procession memorial', {dur: 2}), B('On répond *par le feu*', 'flamme flamme2', {dur: 2}), {type: 'lieu', dur: 2, titre: '[Ville]', date: '23 avril', ph: 'jeunesse'}, B('Génération *après génération*', 'jeunesse file24', {dur: 2.2}), B('Toujours *là*', 'marchela manifparis', {dur: 2.4}), V_]},

  {id: 'b-villes', j: '04-25', f: 1, st: 'terrain', bande: 'marche', t: 'Le 24 avril, ville par ville', r: 'Chez le CCAF, le Pharo illuminé à Marseille a fait 90 600 vues et la veillée des jeunes 82 800.',
    film: 'Un plan de trois secondes par ville, envoyé par chaque section le soir même.', mod: 'Demande l’accord des parents pour les mineurs reconnaissables.',
    src: [['Relevé sur Instagram, @ccaf_france, avril 2026', 'https://www.instagram.com/ccaf_france/reels/']], tags: '#24avril #GenocideArmenien #FRANorSeround',
    leg: 'Paris, Lyon, Marseille, Erevan, Los Angeles. Le même jour, le même combat.\n\nReconnaissance, justice, réparations.',
    s: [B('Ils ont cru *nous effacer*', 'memorial', {dur: 2}), {type: 'lieu', dur: 1.8, titre: 'Lyon', date: '24 avril', ph: 'manifparis'}, {type: 'lieu', dur: 1.8, titre: 'Erevan', date: '24 avril', ph: 'file24'}, {type: 'lieu', dur: 1.8, titre: 'Los Angeles', date: '24 avril', ph: 'marchela'}, B('Regarde *combien on est*', 'file24 marchela', {dur: 2.4}), B('Justice. *Réparations.*', 'jeunesse manifparis', {dur: 2.2}), V_]},

  {id: 'b-safarov', j: '08-30', f: 1, libre: 1, st: 'choc', t: 'Il tue un Arménien endormi', r: 'Un fait jugé, incontestable, que beaucoup découvrent. La fin de l’histoire choque plus que le début.',
    film: 'Portrait de Gurgen Margaryan, avec l’accord de sa famille. Jamais d’image du corps.', mod: 'On te dira que la peine a été purgée. La Cour européenne des droits de l’homme a jugé la grâce de 2012 liée à l’origine de la victime.',
    src: [['CEDH, Makuchyan et Minasyan c. Azerbaïdjan et Hongrie, 26 mai 2020', 'https://hudoc.echr.coe.int/fre?i=001-202524'], ['Analyse du jugement, UK Human Rights Blog', 'https://ukhumanrightsblog.com/2020/08/18/ecthr-on-state-responsibility-for-the-right-to-life-the-pardoning-of-a-ethnically-motivated-killing/']], tags: '#GurgenMargaryan #Justice #Armenie #FRANorSeround',
    leg: 'Budapest, 19 février 2004. Pendant un stage de l’OTAN, l’officier azerbaïdjanais Ramil Safarov tue à la hache le lieutenant arménien Gurgen Margaryan, dans son sommeil.\n\nCondamné à perpétuité en Hongrie, il est transféré à Bakou le 31 août 2012. Ilham Aliyev le gracie le jour même. Il est promu, logé, et reçoit ses salaires en retard.\n\nEn 2020, la Cour européenne des droits de l’homme a condamné l’Azerbaïdjan pour cette grâce.',
    s: [B('Il tue un Arménien *dans son sommeil*', '', {dur: 2.6, fond: 'noir'}), B('Budapest, *19 février 2004*', '', {dur: 2, fond: 'noir'}), B('Condamné *à perpétuité*', '', {dur: 2, fond: 'blanc'}), B('Huit ans plus tard, *Bakou le récupère*', 'bakou', {dur: 2.4}), B('Aliyev *le gracie*. Le jour même.', 'aliyev', {dur: 2.4}), B('Et il est *promu*', 'aliyev2 aliyev', {dur: 2}), B('Il s’appelait *Gurgen Margaryan*', 'flamme', {dur: 2.8}), V_]},

  {id: 'b-casques', j: '04-12', libre: 1, st: 'rouge', t: 'Les casques de nos soldats', r: 'L’image parle seule : un président qui marche entre des rangées de casques.',
    film: 'La photo officielle suffit. N’ajoute aucune image de corps.', mod: 'Bakou affirme que ces casques ont été abandonnés par des soldats en retraite. Ne dis donc pas que tous viennent de morts : l’image suffit.',
    src: [['Présidence de l’Azerbaïdjan, 12 avril 2021', 'https://president.az/articles/51067'], ['Le parc des trophées de Bakou', 'https://en.wikipedia.org/wiki/Military_Trophy_Park_(Baku)']], tags: '#Artsakh #Bakou #Aliyev #FRANorSeround',
    leg: 'Bakou, 12 avril 2021. Ilham Aliyev inaugure un parc de « trophées ». On y expose des rangées de casques de soldats arméniens et des mannequins caricaturaux.\n\nLa photo vient de sa propre présidence.\n\nLes casques ont été retirés de l’exposition en octobre 2021. Pas ce que cette image dit du régime.',
    s: [B('Regarde *derrière lui*', 'parc', {dur: 2.4, fixe: 1}), B('Ce sont *des casques*', 'casques', {dur: 2}), B('Les casques de *soldats arméniens*', 'casques', {dur: 2.4}), {type: 'lieu', dur: 2, titre: 'Bakou', date: '12 avril 2021', ph: 'parc', fixe: 1}, B('Il en a fait *un parc*', 'parc casques', {dur: 2.4, fixe: 1}), B('Et on nous parle *de paix*', 'parc', {dur: 2.6, fixe: 1}), V_]},

  {id: 'b-chiens', j: '11-10', f: 1, st: 'communique', t: '« Comme des chiens »', r: 'Une citation exacte, publiée par la présidence elle-même. Rien à ajouter.',
    film: 'L’extrait vidéo officiel de l’allocution, si tu peux en vérifier l’origine.', mod: 'On te dira qu’Aliyev parlait de l’armée. Renvoie vers le texte officiel et laisse chacun lire.',
    src: [['Allocution du 10 novembre 2020, president.az', 'https://president.az/en/articles/view/45924'], ['Allocution du 17 octobre 2020, president.az', 'https://president.az/en/articles/view/43334']], tags: '#Artsakh #Aliyev #FRANorSeround',
    leg: 'Ilham Aliyev, 10 novembre 2020, dans une allocution publiée par sa présidence : « Nous les avons chassés de nos terres comme des chiens. »\n\nTrois ans plus tard, l’Artsakh était vidé de ses habitants arméniens.\n\nLes mots annoncent les actes.',
    s: [B('Il l’a dit *devant tout le monde*', 'aliyev2', {dur: 2.2}), {type: 'citation', dur: 3.6, texte: 'Nous les avons chassés de nos terres *comme des chiens*.', auteur: 'Ilham Aliyev', source: 'president.az, 10 novembre 2020', ph: 'aliyev'}, B('Trois ans après', 'exode', {dur: 1.6}), B('L’Artsakh est *vidé*', 'exode bus', {dur: 2.4}), B('Les mots *annoncent les actes*', 'famille enfants', {dur: 2.6}), V_]},

  {id: 'b-djoulfa', j: '12-15', libre: 1, st: 'choc', t: 'Djoulfa : 10 000 pierres, plus une seule', r: 'Un avant et un après vus par satellite. Difficile à nier.',
    film: 'Les images satellite de 2003 et 2009 publiées par l’AAAS, après avoir vérifié les droits.', mod: 'Bakou nie que ce cimetière arménien ait existé. Mets la photo ancienne et l’étude satellite en réponse épinglée.',
    src: [['AAAS, étude satellite, 2010', 'https://www.aaas.org/resources/high-resolution-satellite-imagery-and-destruction-cultural-artifacts-nakhchivan-azerbaijan'], ['Le cimetière arménien de Djoulfa', 'https://en.wikipedia.org/wiki/Armenian_cemetery_in_Julfa']], tags: '#Djoulfa #Khatchkar #Patrimoine #FRANorSeround',
    leg: 'Djoulfa, au Nakhitchevan. Le cimetière arménien a compté jusqu’à 10 000 khatchkars. Il en restait environ 2 700 en 1998.\n\nEn décembre 2005, des soldats sont filmés en train de les détruire. Les images satellite étudiées par l’AAAS montrent un terrain rasé.\n\nEffacer un cimetière, c’est tuer deux fois.',
    s: [{type: 'chiffre', dur: 2.6, valeur: '10 000', texte: 'croix de pierre arméniennes', ph: 'djoulfa', fixe: 1, cx: 79}, {type: 'chiffre', dur: 2.2, valeur: '2 700', texte: 'encore debout en 1998', ph: 'djoulfa', fixe: 1, cx: 79}, {type: 'chiffre', dur: 2.6, valeur: '0', texte: 'aujourd’hui', fond: 'rouge'}, B('Décembre 2005 : *l’armée les casse*', 'djoulfa', {dur: 2.4, fixe: 1, cx: 30}), B('Le satellite *a tout vu*', '', {dur: 2, fond: 'noir'}), B('On n’efface pas *un peuple*', 'djoulfa flamme2', {dur: 2.6}), V_]},

  {id: 'b-cathchouchi', j: '10-07', f: 1, st: 'choc', t: 'Une cathédrale, deux frappes', r: 'Le mot « deux » fait tout : ce n’est pas une erreur de tir.',
    film: 'Le trou dans la voûte, filmé en octobre 2020. Demande les droits au média.', mod: 'Aliyev a parlé d’une erreur. HRW répond : munitions guidées, et aucune preuve d’usage militaire de l’église en 2020.',
    src: [[HRW_CH, 'https://www.hrw.org/news/2020/12/16/azerbaijan-attack-church-possible-war-crime']], tags: '#Chouchi #Artsakh #Patrimoine #FRANorSeround',
    leg: 'Chouchi, 8 octobre 2020. La cathédrale Ghazantchetsots est frappée deux fois dans le même après-midi. Des civils sont réfugiés au sous-sol. Trois journalistes sont blessés par la deuxième frappe.\n\nHuman Rights Watch parle d’un possible crime de guerre.',
    s: [B('Une cathédrale. *Deux frappes.*', 'chouchi2', {dur: 2.4}), {type: 'lieu', dur: 2, titre: 'Chouchi', date: '8 octobre 2020', ph: 'clocher'}, B('Des civils *au sous-sol*', 'chouchi', {dur: 2.2}), B('Une fois, c’est une erreur. *Deux fois ?*', 'chouchi clocher', {dur: 2.8}), B('« Possible *crime de guerre* »', 'chouchi', {dur: 2.4, source: HRW_CH}), V_]},

  {id: 'b-stepanakert', libre: 1, st: 'rouge', bande: 'marche', t: 'Ça s’appelle Stepanakert', r: 'Un nom de ville suffit à faire réagir les deux côtés.',
    film: 'Vue de la ville avant 2023, plaque ou panneau « Stepanakert ».', mod: 'On te dira « Khankendi ». Le nom a existé de 1847 à 1923, après Vararakn, le nom arménien : la légende le dit déjà.',
    src: [['Histoire du nom de la ville', 'https://en.wikipedia.org/wiki/Stepanakert']], tags: '#Stepanakert #Artsakh #FRANorSeround',
    leg: 'Des sources arméniennes médiévales l’appellent Vararakn. L’Empire russe l’enregistre comme Khankendi en 1847. Depuis 1923, elle s’appelle Stepanakert.\n\nPour Bakou, la ville s’appelle Khankendi. Ses habitants arméniens, eux, ont été chassés en septembre 2023.',
    s: [B('Tu peux changer *les panneaux*', 'stepanakert', {dur: 2.2}), B('Les cartes', 'bakou', {dur: 1.5}), B('Les noms de rues', 'stepanakert papik', {dur: 1.7}), {type: 'lieu', dur: 2.6, titre: 'Stepanakert', date: '', ph: 'stepanakert cathedrale2'}, B('Ça restera *Stepanakert*', 'papik drapeau', {dur: 2.8}), V_]},

  {id: 'b-semaine', j: '09-24', f: 1, libre: 1, st: 'choc', t: 'Cent mille personnes, une semaine', r: 'Le chiffre et les visages. Pas besoin d’adjectif.',
    film: 'La file de voitures dans le corridor de Latchine, filmée par ceux qui y étaient.', mod: 'On te dira qu’ils sont partis « volontairement ». Réponds par les neuf mois de blocus et l’offensive du 19 septembre.',
    src: [['HCR, 24 octobre 2023', 'https://www.unhcr.org/am/wp-content/uploads/sites/123/2023/11/Armenia-Operational-Update-5-24-October-2023.pdf'], ['L’expulsion des Arméniens d’Artsakh', 'https://en.wikipedia.org/wiki/Expulsion_of_Nagorno-Karabakh_Armenians']], tags: '#Artsakh #Exode #FRANorSeround',
    leg: 'Le 19 septembre 2023, l’armée azerbaïdjanaise attaque l’Artsakh, après neuf mois de blocus. Au 30 septembre, 100 400 Arméniens sont partis. Presque toute la population.\n\nOn n’abandonne pas sa maison en une semaine par choix.',
    s: [B('Tu quittes ta maison *pour toujours*', 'bus', {dur: 2.2}), B('Tu emportes *quoi ?*', 'enfants', {dur: 1.8}), {type: 'chiffre', dur: 2.8, valeur: '100 400', texte: 'Arméniens partis en quelques jours', ph: 'exode'}, B('Bakou dit : *départ volontaire*', 'bakou', {dur: 2.4}), B('Nous, *un nettoyage ethnique*', 'refugiee enfantsrefuges', {dur: 2.8}), V_]},

  {id: 'b-enver', j: '12-10', f: 1, st: 'rouge', t: 'Bakou, 2020 : hommage à Enver', r: 'Une parade, un président turc, et le nom d’un organisateur du génocide.',
    film: 'L’extrait du discours d’Erdogan, sous-titré par quelqu’un qui parle turc.', mod: 'Les traductions varient : ne mets jamais de guillemets sur la phrase d’Erdogan sans la version turque.',
    src: [['Mirror-Spectator, 11 décembre 2020', 'https://mirrorspectator.com/2020/12/11/at-baku-victory-parade-with-erdogan-aliyev-calls-yerevan-zangezur-sevan-historical-azerbaijani-lands-erdogan-praises-enver-pasha'], ['Agos, sur la parade de Bakou', 'https://www.agos.com.tr/tr/yazi/the-day-symbols-paraded-on-the-streets-of-baku-25041']], tags: '#GenocideArmenien #Turquie #Negationnisme #FRANorSeround',
    leg: 'Bakou, 10 décembre 2020. À la parade militaire, Recep Tayyip Erdogan rend hommage à Enver Pacha, ministre ottoman de la Guerre et l’un des principaux responsables du génocide des Arméniens.\n\nCe n’est pas de l’histoire ancienne. C’est un programme.',
    s: [{type: 'lieu', dur: 2, titre: 'Bakou', date: '10 décembre 2020', ph: 'parade'}, B('Erdogan prend *la parole*', 'parade', {dur: 2}), B('Il rend hommage à *Enver Pacha*', 'parade bakou', {dur: 2.4}), B('Un des organisateurs *du génocide*', 'memorial flamme', {dur: 2.6}), B('Ils ne nient pas *par oubli*', 'flamme2 procession', {dur: 2.6}), V_]},

  {id: 'b-sardarapat', j: '05-27', f: 1, st: 'rouge', bande: 'marche', t: 'Sans Sardarapat, pas d’Arménie', r: 'La fierté, sans détour. À mettre en ligne la veille du 28 mai.',
    film: 'Danse yarkhouchta ou cloches de Sardarapat, si tu as les droits.', mod: 'Reste sur l’armée ottomane de 1918, jamais sur « les Turcs ».',
    src: [['Bataille de Sardarapat, 21 au 29 mai 1918', 'https://en.wikipedia.org/wiki/Battle_of_Sardarabad']], tags: '#Sardarapat #28mai #Armenie #FRANorSeround',
    leg: 'Mai 1918. L’armée ottomane est aux portes d’Erevan. Soldats, volontaires et habitants tiennent à Sardarapat, à Bach-Aparan et à Karakilissa.\n\nLe 28 mai, l’Arménie est indépendante.',
    s: [B('1918. Ils viennent *finir le travail*', 'memorial', {dur: 2.4}), B('Trois ans *après le génocide*', 'flamme', {dur: 1.8}), {type: 'lieu', dur: 2.2, titre: 'Sardarapat', date: 'mai 1918', ph: 'sardarapat2'}, B('Soldats. Paysans. *Tout le monde.*', 'sardarapat2', {dur: 2.2}), B('Ils *ne sont pas passés*', 'sardarapat', {dur: 2.8}), V_]},

  {id: 'b-1988', j: '02-19', f: 1, libre: 1, st: 'rouge', bande: 'marche', t: '1988 : Erevan se lève', r: 'Des archives fortes, et un parallèle direct avec aujourd’hui.',
    film: 'Archives familiales de la place de l’Opéra. Demande aux anciens de ta section.', mod: 'Le nombre de manifestants varie selon les sources : évite d’en donner un.',
    src: [['Le mouvement du Karabakh', 'https://en.wikipedia.org/wiki/Karabakh_movement'], ['Photos d’Erevan, été 1988, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/Category:Yerevan_demonstrations_1988']], tags: '#1988 #Artsakh #Erevan #FRANorSeround',
    leg: 'Février 1988. Le soviet du Haut-Karabakh demande son rattachement à l’Arménie. À Erevan, les gens descendent dans la rue et n’en repartent plus.\n\nIls n’avaient ni téléphone ni réseaux. Ils avaient une cause.',
    s: [B('Pas de téléphone. *Pas de réseaux.*', 'poing88', {dur: 2.2}), {type: 'lieu', dur: 2, titre: 'Erevan', date: '1988', ph: 'erevan88'}, B('Une seule *cause*', 'erevan88 pancarte88', {dur: 2}), B('« L’indifférence *est un crime* »', 'pancarte88', {dur: 2.6}), B('Et toi, *aujourd’hui ?*', 'jeunesse manif', {dur: 2.6}), V_]},

  {id: 'b-drapeau', j: '06-01', f: 1, st: 'terrain', bande: 'marche', t: 'Ce drapeau, on le porte partout', r: 'Le reel sur le drapeau de l’Artsakh est un des plus vus du compte artsakhiote suivi : 36 600 vues.',
    film: 'Un seul drapeau, porté dans dix lieux différents, un plan par lieu.', mod: 'Ne réponds pas aux drapeaux en émoji.',
    src: [['Drapeau adopté le 2 juin 1992', 'https://en.wikipedia.org/wiki/Flag_of_the_Republic_of_Artsakh']], tags: '#Artsakh #Drapeau #FRANorSeround',
    leg: 'Le 2 juin 1992, l’Artsakh adopte son drapeau. Le tricolore arménien, et un motif blanc en escalier.\n\nIl ne flotte plus à Stepanakert. Alors il flotte partout ailleurs.',
    s: [B('Ce drapeau ne flotte plus *chez lui*', 'drapeau', {dur: 2.4}), B('Alors on le porte *partout*', 'drapeau manif', {dur: 2}), {type: 'lieu', dur: 1.6, titre: 'Erevan', date: '', ph: 'drapeau'}, {type: 'lieu', dur: 1.6, titre: 'Londres', date: '', ph: 'manif'}, {type: 'lieu', dur: 1.6, titre: 'New York', date: '', ph: 'manifonu'}, B('Artsakh, *2 juin 1992*', 'drapeau', {dur: 2.6}), V_]},

  {id: 'b-dachnaks', libre: 1, st: 'natif', bande: 'marche', t: 'C’est la faute des Dachnaks', r: 'Le même refrain, retourné avec humour, a fait 198 000 vues chez les étudiants ՀԵՄ.',
    film: 'Face caméra, une personne par phrase, ton sec. Coupes rapides.', mod: 'À faire valider par le bureau avant tout : le ton engage l’organisation.', bureau: 1,
    src: [['Relevé sur Instagram, @arfhem', 'https://www.instagram.com/arfhem/reels/']], tags: '#FRANorSeround #Dachnak #Jeunesse',
    leg: 'On nous reproche beaucoup de choses. Certaines, on les assume.',
    s: [B('« C’est la faute *des Dachnaks* »', 'fraerevan', {dur: 2.2, fond: 'jaune'}), B('Des jeunes dehors *un 24 avril ?*', 'jeunesse', {dur: 2.2}), B('*Notre faute.*', 'manifparis', {dur: 1.5}), B('On parle encore *de l’Artsakh ?*', 'drapeau manif', {dur: 2.2}), B('*Notre faute.*', 'manifonu', {dur: 1.5}), B('On demande *des réparations ?*', 'marchela', {dur: 2.2}), B('*On assume.*', 'jeunesse file24', {dur: 2.4}), V_]},

  {id: 'b-rue', libre: 1, st: 'natif', t: 'Tu connais l’Artsakh ?', r: 'Le micro-trottoir « Have you heard of Artsakh? » de l’AYF américaine marche parce que les réponses sont vraies.',
    film: 'Cinq personnes, dans la rue, avec leur accord écrit. Garde aussi les « non ».', mod: 'Ne te moque jamais de quelqu’un qui ne sait pas.',
    src: [['Relevé sur Instagram, @ayfwest', 'https://www.instagram.com/ayfwest/reels/']], tags: '#Artsakh #MicroTrottoir #FRANorSeround',
    leg: 'On a posé une seule question, dans la rue. [Ville, date]\n\nEn septembre 2023, plus de 100 000 personnes ont été chassées d’un endroit que presque personne ne sait placer sur une carte.',
    s: [{type: 'clip', dur: 3, titre: 'Tu connais *l’Artsakh ?*'}, {type: 'clip', dur: 3}, {type: 'clip', dur: 3}, {type: 'clip', dur: 3}, B('100 000 personnes *chassées*', 'exode bus', {dur: 2.4}), B('Maintenant, *tu connais*', 'famille drapeau', {dur: 2.4}), V_]},

  {id: 'b-rasee', j: '10-28', libre: 1, st: 'choc', t: 'Consacrée en 2019, rasée en 2026', r: 'Avant, après, et un trou à la place. L’image fait le travail.',
    film: 'Vue satellite de l’emplacement vide, après avoir vérifié les droits.', mod: 'Mets la source satellite en réponse épinglée.',
    src: [['301.am, 17 décembre 2026, d’après Caucasus Heritage Watch', 'https://www.301.am/2026/12/17/armenian-cultural-heritage-under-threat-2026-in-review/'], ['Armenian Weekly, 23 avril 2026', 'https://armenianweekly.com/2026/04/23/destruction-of-stepanakert-cathedral-raises-fears-of-systematic-cultural-erasure/']], tags: '#Stepanakert #Patrimoine #Artsakh #FRANorSeround',
    leg: 'La cathédrale de Stepanakert, consacrée en 2019, a été détruite au printemps 2026, selon Caucasus Heritage Watch.\n\nDes civils s’y étaient abrités pendant les attaques de 2020 et de 2023.',
    s: [B('Regarde-la *bien*', 'cathedrale', {dur: 2.2}), B('Consacrée en *2019*', 'cathedrale2 cathedrale', {dur: 1.8}), B('*Rasée* en 2026', '', {dur: 2.4, fond: 'rouge'}), B('Une église, ça ne tire *sur personne*', 'cathedrale2', {dur: 2.6}), B('Alors *pourquoi ?*', 'cathedrale', {dur: 2.2}), V_]},

  {id: 'b-paix', libre: 1, st: 'communique', t: 'Signer la paix, garder les otages', r: 'Deux images qui ne vont pas ensemble : une poignée de main, une cellule.',
    film: 'Portraits des détenus, diffusés par leurs familles, avec leur accord.', mod: 'On te dira « ce sont des criminels ». Réponds : l’Assemblée nationale a demandé leur libération, sans une voix contre.',
    src: [['Assemblée nationale, compte rendu du 3 février 2026', 'https://www.assemblee-nationale.fr/dyn/17/comptes-rendus/seance/session-ordinaire-de-2025-2026/deuxieme-seance-du-mardi-03-fevrier-2026'], ['ANC International, 29 octobre 2026', '']], tags: '#OtagesArmeniens #Bakou #Artsakh #FRANorSeround',
    leg: 'Washington, 8 août 2025 : une déclaration de paix, des sourires, des photos.\n\nFin octobre 2026, vingt Arméniens étaient toujours détenus à Bakou, avec des peines allant jusqu’à la perpétuité.\n\nUne paix qui garde des otages n’est pas une paix.',
    s: [B('Ils ont signé *la paix*', 'signature', {dur: 2.2}), B('Ils ont gardé *les otages*', 'vardanyan bakou', {dur: 2.4}), {type: 'chiffre', dur: 2.6, valeur: '20', texte: 'Arméniens détenus à Bakou, fin octobre 2026', ph: 'bakou'}, B('C’est quoi, *cette paix ?*', 'signature aliyev', {dur: 2.4}), B('*Libérez-les*', 'manif manifonu', {dur: 2.6}), V_]},

  {id: 'b-gaz', libre: 1, st: 'choc', t: 'L’Europe signe, le blocus commence', r: 'Trois dates suffisent. Le spectateur fait le lien tout seul.',
    film: 'La photo officielle de la signature du 18 juillet 2022, avec les droits de la Commission.', mod: 'Reste précis : l’accord vise à doubler les livraisons d’ici 2027, il ne finance pas « la guerre » en toutes lettres.',
    src: [['Commission européenne, 18 juillet 2022', 'https://ec.europa.eu/commission/presscorner/detail/fr/ip_22_4550']], tags: '#Europe #Gaz #Artsakh #FRANorSeround',
    leg: '18 juillet 2022 : la Commission européenne signe avec Ilham Aliyev pour doubler le gaz venu d’Azerbaïdjan d’ici 2027.\n\nDécembre 2022 : le blocus de l’Artsakh commence. Septembre 2023 : l’offensive, puis l’exode.\n\nNous demandons à l’Europe de choisir ses partenaires.',
    s: [B('Juillet 2022 : *l’Europe signe*', 'aliyev2', {dur: 2.2}), B('Décembre 2022 : *le blocus*', 'stepanakert', {dur: 2.2}), B('Septembre 2023 : *l’exode*', 'exode bus', {dur: 2.2}), B('Tout ça *pour du gaz*', 'bakou', {dur: 2.4}), B('Combien vaut *un peuple ?*', 'enfants famille', {dur: 2.6}), V_]},

  {id: 'b-effacer', libre: 1, st: 'rouge', bande: 'marche', t: 'Quatre générations après', r: 'La fierté de la foule, sans explication : c’est ce que partagent les jeunes.',
    film: 'Un grand-parent et un jeune de la même famille, face caméra, sans parler. Puis la foule.', mod: 'Laisse les gens raconter leur famille. Accord des parents pour les mineurs.',
    src: [['Relevé sur Instagram, comptes AYF, décembre 2026', '']], tags: '#Diaspora #Armenie #Jeunesse #FRANorSeround',
    leg: 'Nos arrière-grands-parents sont arrivés sans rien. On devait disparaître en une génération.\n\nOn est toujours là, et on s’organise.',
    s: [B('On devait *disparaître*', 'procession', {dur: 2.2}), B('En *une génération*', 'fraparis', {dur: 1.8}), B('Quatre générations *après*', 'manifparis', {dur: 2}), B('On est *là*', 'marchela jeunesse', {dur: 1.8}), B('Et on *s’organise*', 'jeunesse manif', {dur: 2.6}), V_]},

  {id: 'b-syunik', libre: 1, st: 'choc', t: 'Ils ne se sont pas arrêtés à l’Artsakh', r: 'Beaucoup l’ignorent, même chez nous : c’est l’Arménie elle-même qui est occupée.',
    film: 'Une carte claire de la frontière, avec sa source.', mod: 'Cite toujours qui donne le chiffre. Bakou parle d’une frontière « non délimitée ».',
    src: [['Armenian Weekly, 23 décembre 2026', 'https://armenianweekly.com/2026/12/23/over-70-senators-and-representatives-call-for-enforcement-of-section-907/']], tags: '#Armenie #Syunik #Souverainete #FRANorSeround',
    leg: 'Plus de 200 km² du territoire de la République d’Arménie sont occupés par l’armée azerbaïdjanaise, rappellent plus de 70 élus du Congrès américain en décembre 2026.\n\nCe n’est plus l’Artsakh. C’est l’Arménie.',
    s: [B('Tu crois que *c’est fini ?*', 'aliyev', {dur: 2}), B('Après l’Artsakh, *l’Arménie*', 'exode', {dur: 2.4}), {type: 'chiffre', dur: 2.8, valeur: '+ de 200 km²', texte: 'd’Arménie occupés', ph: 'papik', source: 'élus du Congrès américain, décembre 2026'}, B('Pas *« disputés »*', '', {dur: 1.8, fond: 'blanc'}), B('*Occupés*', '', {dur: 2.4, fond: 'rouge'}), V_]},

  {id: 'b-soumgait', j: '02-26', f: 1, st: 'rouge', t: 'Soumgaït, avant la guerre', r: 'Une réponse en images à « c’est vous qui avez commencé ».',
    film: 'Les pancartes de 1988 à Erevan sont déjà dans la vidéo.', mod: 'Les bilans varient selon les sources : ne donne pas de chiffre sans dire d’où il vient.',
    src: [['Le pogrom de Soumgaït', 'https://en.wikipedia.org/wiki/Sumgait_pogrom']], tags: '#Soumgait #1988 #Artsakh #FRANorSeround',
    leg: 'Soumgaït, Azerbaïdjan soviétique, 27 février 1988. Pendant trois jours, des foules attaquent les Arméniens de la ville dans la rue et chez eux.\n\nÀ Erevan, la foule demande justice. Une pancarte dit : « L’indifférence est un crime ».',
    s: [{type: 'lieu', dur: 2.2, titre: 'Soumgaït', date: '27 février 1988', ph: 'pancarte88'}, B('Trois jours *de chasse aux Arméniens*', '', {dur: 2.6, fond: 'rouge'}), B('*Avant* la guerre', '', {dur: 1.8, fond: 'noir'}), B('Erevan *demande justice*', 'pancarte88 erevan88', {dur: 2.4}), B('Elle attend *encore*', 'poing88 pancarte88', {dur: 2.6}), V_]},

  {id: 'b-dink', libre: 1, st: 'communique', t: 'Tué pour ses mots', r: 'Cent mille personnes ont crié « Nous sommes tous Hrant Dink », en Turquie.',
    film: 'La foule d’Istanbul en janvier 2007.', mod: 'Rappelle que la foule était turque et arménienne : ce n’est pas un peuple contre un autre.',
    src: [['Hrant Dink', 'https://en.wikipedia.org/wiki/Hrant_Dink']], tags: '#HrantDink #Turquie #LibertedelaPresse #FRANorSeround',
    leg: 'Istanbul, 19 janvier 2007. Hrant Dink, journaliste arménien de Turquie, est assassiné devant son journal. Il avait été condamné pour « insulte à l’identité turque ».\n\nÀ ses obsèques, plus de cent mille personnes défilent : « Nous sommes tous Hrant Dink ».',
    s: [B('Il écrivait *la vérité*', 'dinkpierre', {dur: 2}), B('Condamné *pour ses mots*', '', {dur: 2, fond: 'blanc'}), {type: 'lieu', dur: 2, titre: 'Istanbul', date: '19 janvier 2007', ph: 'dinklieu'}, B('Tué *devant son journal*', 'dinklieu', {dur: 2.2}), B('« Nous sommes tous *Hrant Dink* »', 'dinkfoule dinkmarche', {dur: 2.8}), V_]},

  {id: 'b-deni', libre: 1, st: 'rouge', t: 'S’il n’a pas eu lieu', r: 'Une seule question, que chaque famille arménienne comprend.',
    film: 'De vraies photos de famille d’avant 1915, avec l’accord des propriétaires.', mod: 'Masque la négation pure, garde les questions sincères.',
    src: [['Loi française du 29 janvier 2001', 'https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000403928']], tags: '#GenocideArmenien #Negationnisme #Turquie #FRANorSeround',
    leg: 'L’État turc nie toujours le génocide des Arméniens. La France l’a reconnu par la loi du 29 janvier 2001.\n\nReconnaissance, justice, réparations.',
    s: [B('Ankara dit que *rien n’a eu lieu*', '', {dur: 2.4, fond: 'noir'}), B('Alors où sont *nos villages ?*', 'procession', {dur: 2.4}), B('Où sont *nos églises ?*', 'djoulfa', {dur: 2, fixe: 1, cx: 79}), B('Où sont *les nôtres ?*', 'flamme flamme2', {dur: 2.6}), B('On *n’oublie pas*', 'file24 memorial', {dur: 2.4}), V_]},

  {id: 'b-enfants', libre: 1, st: 'choc', t: '30 000 enfants', r: 'Un visage d’enfant et un nombre. Personne ne peut défendre ça.',
    film: 'Dessins d’enfants réfugiés, avec l’accord des parents. Jamais un visage sans autorisation.', mod: 'N’utilise pas ces images pour demander de l’argent dans la même vidéo.',
    src: [['HCR, réfugiés arrivés du 24 septembre au 4 octobre 2023', 'https://www.unhcr.org/am/en/news/refugees-find-safety-armenia-future-remains-uncertain']], tags: '#Artsakh #Refugies #FRANorSeround',
    leg: 'Du 24 septembre au 4 octobre 2023, 100 632 réfugiés d’Artsakh sont enregistrés en Arménie. 30 000 sont des enfants, selon le HCR.\n\nIls grandissent loin de chez eux. Ils ont le droit d’y retourner.',
    s: [B('Elle avait *une école*', 'enfants', {dur: 2}), B('Une *chambre*', 'enfantsrefuges', {dur: 1.6}), {type: 'chiffre', dur: 2.8, valeur: '30 000', texte: 'enfants chassés d’Artsakh', ph: 'famille'}, B('En *dix jours*', 'bus exode', {dur: 1.8}), B('Qui leur rendra *leur maison ?*', 'enfantsrefuges enfants', {dur: 2.8}), V_]}
];
const BUZZ_DE = id => BUZZ.find(b => b.id === id);
/* repères lus sur les comptes, décembre 2026 */
const REPERES = [['601 000 vues', 'marche aux flambeaux, 23 avril 2026, @arfhem'], ['452 000 vues', '« We shall return, Artsakh », 23 avril 2026, @arfhem'], ['374 000 vues', 'appel au 24 avril, mis en ligne le 22, @ccaf_france'], ['219 000 vues', 'appel à la marche du 24 avril, @ayfwest'], ['198 000 vues', '« C’est la faute des Dachnaks », @arfhem']];
/* les fiches « à faire » de chaque vidéo */
const ETAPES = {faits: 'Faits et sources relus', images: 'Images trouvées, droits vérifiés', montage: 'Montée et exportée', bureau: 'Validée par le bureau', ligne: 'En ligne'};
