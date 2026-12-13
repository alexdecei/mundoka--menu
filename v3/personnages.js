/* Création pour la démo, hors canon. Identifiants liés à pack/voix.json.
   Deux gestes jouables par personnage ; aucune modification des règles officielles. */
const profils = {
 ysel:{
  traits:"Attentive, intrépide, mauvaise perdante.",
  hook:"Depuis la disparition de son frère, elle suit les silences de la forêt.",
  powers:[
   ["Lire les absences","Après une minute d’écoute, elle désigne l’endroit où les bêtes se sont tues. Pas ce qui les a fait taire."],
   ["Voix empruntée","Elle peut rendre à l’identique un cri entendu ce jour. Jusqu’à la prochaine aube, elle en perd la voix."]],
  character:["Son premier réflexe","Elle s’interrompt au milieu d’une phrase pour écouter. Elle repère la peur des autres avant la sienne."],
  dilemma:["Son point faible","Dites-lui qu’une piste ne mène nulle part. Elle y passera la nuit, même si elle doit vous fausser compagnie."],
  story:["Les oiseaux des grèves","Petite, elle nommait les oiseaux à leur chant. Son frère répondait par trois notes inventées pour elle."],
  motive:["Ce qui la pousse","Il a disparu il y a un an. Hier, sur le quai, une bête cachée dans une barque a sifflé les trois notes."],
  speech:"Vous l’entendez, vous ?"
 },
 brann:{
  traits:"Généreux, patient, incapable de dire non.",
  hook:"L’ancien garde des prés a laissé sa ferme pour tenir une promesse.",
  powers:[
   ["Pacte du Kaï de la vache","Une tasse de son lait rend des forces à un allié épuisé. C’est Brann qui porte ensuite sa fatigue."],
   ["À bout de bras","Il fait pousser deux cornes sur sa paume pour retenir une lourde charge. Sa main doit rester fermée."]],
  character:["Son premier réflexe","Il compte les convives et sort une assiette de plus. S’il vous tend la sienne, c’est qu’il a déjà décidé de rester."],
  dilemma:["Son point faible","Il préfère s’effondrer que demander de l’aide. La pire chose à lui dire : « On n’a besoin de personne. »"],
  story:["La dernière traite","Un hiver, le troupeau a nourri le village quand les barques ne rentraient plus. Brann a pactisé pour que cela dure."],
  motive:["Ce qui le pousse","Il a promis au Kaï de retrouver la première bête née de leur pacte. On dit qu’une cloche tinte sous les arbres."],
  speech:"Vous avez mangé ?"
 },
 maude:{
  traits:"Lucide, moqueuse, superstitieuse en secret.",
  hook:"Après mille traversées, la passeuse a compté une île de trop.",
  powers:[
   ["Écouter le ressac","L’oreille contre une coque, elle entend les mots échangés à bord au dernier départ. Seulement à marée basse."],
   ["Sillage à rebours","Une embarcation vide refait sa dernière traversée à l’envers. Un seul passager suffit à rompre le charme."]],
  character:["Son premier réflexe","Elle commence par se moquer du danger. Puis elle vérifie les nœuds de tout le monde, sans un mot."],
  dilemma:["Son point faible","Elle ne laisse jamais quelqu’un seul sur une rive. Même quelqu’un qui a de bonnes raisons de l’y attendre."],
  story:["La passe du nord","Pendant trente ans, elle a conduit les enfants des grèves à l’école du port. Elle connaît encore leurs voix."],
  motive:["Ce qui la pousse","Sur une île absente de ses cartes, elle a vu les lanternes d’une classe entière. Elle veut y retourner avant la brume."],
  speech:"Le courant, lui, n’a pas changé."
 },
 senn:{
  traits:"Curieux, méticuleux, bien trop indiscret.",
  hook:"Sur la dernière page de son carnet, quelqu’un l’a dessiné de dos.",
  powers:[
   ["Mémoire du geste","Après avoir vu un geste en entier, il le reproduit une fois à la perfection, sans copier le pouvoir qui l’anime."],
   ["Le trait témoin","Il dessine un lieu. Le premier objet qui en sort disparaît aussi du croquis, puis l’encre sèche."]],
  character:["Son premier réflexe","Il dessine les mains de ceux qui parlent. Il pose une question de trop, puis une autre pour se faire pardonner."],
  dilemma:["Son point faible","Il supporte mal les blancs. Quand il ignore la fin d’une histoire, il en invente une et oublie parfois de le dire."],
  story:["Le carnet de l’île","Il a quitté l’atelier de sa mère pour dessiner des Kaïs vivants. Il refuse de tracer une créature qu’il n’a pas vue."],
  motive:["Ce qui le pousse","Il a trouvé son propre portrait à la fin du carnet. La cicatrice y est déjà, mais le dessin précède sa blessure."],
  speech:"Ça, ce n’est pas de ma main."
 },
 ode:{
  traits:"Franche, protectrice, lente à pardonner.",
  hook:"Une pierre ramassée sur la grève s’alourdit à chacun de ses départs.",
  powers:[
   ["Peser les pierres d’âme","À poids égal, elle distingue la pierre habitée de la pierre vide. Elle ignore qui y demeure."],
   ["Le nœud de sel","En nouant un fil, elle retient un Kaï consentant dans un galet. À la première pluie, le fil se défait."]],
  character:["Son premier réflexe","Elle demande la permission avant de toucher quelqu’un. Si on lui ment, elle se tait et attend la seconde réponse."],
  dilemma:["Son point faible","Une promesse faite à une bête vaut pour elle autant qu’un serment devant le village. La compagnie passe parfois après."],
  story:["La pierre sans nom","À chaque naissance dans sa famille, on rend un galet à la mer. Le jour où sa fille est née, la mer a rendu le sien."],
  motive:["Ce qui la pousse","Le galet pèse chaque jour un peu plus lourd. Elle veut savoir ce qu’il abrite avant de le confier à sa fille."],
  speech:"Donne-moi la main. L’autre."
 }
};
