/* CHARTE VIDÉO (version de départ, reprise de l'identité NorStudio).
   C'est le seul fichier à changer quand la vraie charte arrive : le moteur lit tout ici.
   L'onglet « Charte » modifie ces valeurs dans le navigateur, sans toucher au fichier. */
window.CHARTE_DEFAUT = {
  version: 1,
  compteInsta: '@franorseround',
  compteTiktok: '[compte TikTok à compléter]',
  signature: 'FRA NOR SEROUND',
  signatureHy: 'Հ.Յ.Դ. ՆՈՐ ՍԵՐՈՒՆԴ',
  couleurs: {accent: '#fffa00', sombre: '#000000', clair: '#ffffff', alerte: '#ff0000'},
  policeTitre: 'Anton',
  policeTexte: 'Archivo',
  transition: 'volet',
  traitement: 'contraste',
  logo: true,
  barre: true,
  grain: true
};

/* règles écrites, affichées dans l'onglet Charte. etat : 'base' = proposition de départ, 'vide' = attend la vraie charte */
window.CHARTE_REGLES = [
  {t: 'Ligne éditoriale', etat: 'base', l: [
    'Uniquement du politique et du social. Aucun quiz, aucune anecdote, aucun « le saviez-vous ».',
    'Cinq temps : le fait, le responsable, l’enjeu, ce que nous exigeons, l’action.',
    'Un chiffre, une date ou une citation sans source ne passe pas.',
    'On vise des États, des régimes et des dirigeants, jamais des peuples.',
    'Aucune position au nom de l’organisation sans validation du bureau.']},
  {t: 'Cadre', etat: 'base', l: [
    'Vertical 9:16, 1080 × 1920, 30 images par seconde, MP4.',
    'Tout le texte tient dans la zone sûre : 220 px libres en haut, 420 en bas, 120 à droite, 60 à gauche.',
    'La photo ou le clip remplit toujours tout l’écran. Jamais de bandes noires.']},
  {t: 'Texte à l’écran', etat: 'base', l: [
    'Une idée par scène, 12 mots au maximum pour une accroche.',
    'Titres en capitales, un ou deux mots clés en jaune, pas plus.',
    'Sous-titres toujours présents : beaucoup de gens regardent sans le son.']},
  {t: 'Rythme', etat: 'base', l: [
    'Quelque chose bouge dès la première image. Pas de logo ni de « bonjour » en ouverture.',
    'L’accroche dure 3 secondes au plus, une scène entre 2,5 et 5 secondes.',
    'Style Choc : une coupe toutes les 2,5 à 4 secondes, une nouvelle image chaque seconde.',
    'La signature arrive à la fin et dure 2 à 3 secondes.']},
  {t: 'Image', etat: 'base', l: [
    'Archives en noir et blanc contrasté, vidéos d’aujourd’hui en couleur.',
    'Ni source ni crédit sur l’image : ils partent dans la légende.',
    'Pas d’image de corps ni de violence : elle blesse, et la vidéo risque d’être retirée.']},
  {t: 'Logo', etat: 'base', l: [
    'Logo blanc sur image ou fond noir, logo noir sur fond jaune ou blanc.',
    'Jamais de contour, d’ombre ou de cartouche blanc autour du logo.',
    'Petit pendant la vidéo, grand seulement sur la signature.']},
  {t: 'Son', etat: 'base', l: [
    'La voix passe devant, la musique reste nettement en dessous.',
    'Musique : seulement des morceaux que l’organisation a le droit d’utiliser.',
    'Pour un son tendance, exporter sans musique puis l’ajouter dans l’application.']},
  {t: 'Couleurs et polices officielles', etat: 'vide', l: ['Codes couleurs et polices de ta charte graphique']},
  {t: 'Animations signature', etat: 'vide', l: ['Exemples de TikToks dont tu aimes le rythme, les textes et les transitions']},
  {t: 'Identité sonore', etat: 'vide', l: ['Jingle, musiques autorisées, voix off habituelle']},
  {t: 'Visages', etat: 'vide', l: ['Qui parle face caméra, dans quel lieu, avec quelle tenue ou quel fond']}
];
