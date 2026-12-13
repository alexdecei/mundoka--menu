const pack=
{
 "id":"la-part-des-fees","universe":"MundoKaï","title":"La part des fées","edition":"proposition hors canon",
 "traits":["Instinct","Force","Esprit"],
 "people":[
 {"id":"ysel","name":"Ysel","role":"Pisteuse","origin":"Les Hautes-Grèves","skill":"Lire les absences","line":"Elle connaît le chant de chaque oiseau de l’île. Ce matin, il en manque un.","values":[5,2,3],"atlas":"a","col":0,"eyes":0.28},
 {"id":"brann","name":"Brann","role":"Garde","origin":"Les Prés-Salés","skill":"Pacte du Kaï de la vache","line":"Il prête sa force aux autres. Le soir, c’est lui qu’il faut aider à se lever.","values":[3,5,2],"atlas":"a","col":1,"eyes":0.22},
 {"id":"maude","name":"Maude","role":"Passeuse","origin":"La Cale","skill":"Écouter le ressac","line":"Elle a fait la traversée mille fois. Hier, elle a compté une île de trop.","values":[4,3,3],"atlas":"a","col":2,"eyes":0.26},
 {"id":"senn","name":"Senn","role":"Copiste","origin":"Les Hautes-Grèves","skill":"Mémoire du geste","line":"Il dessine les Kaïs de mémoire. Sur la dernière page, on le voit de dos.","values":[4,1,5],"atlas":"b","col":0,"eyes":0.23},
 {"id":"ode","name":"Ode","role":"Scelleuse","origin":"Les Prés-Salés","skill":"Peser les pierres d’âme","line":"Quand elle a quitté l’île, sa pierre pesait moins lourd. Elle ne la quitte plus.","values":[2,3,5],"atlas":"b","col":1,"eyes":0.24}
 ],
 "guest":{"id":"fer","name":"Le chevalier","atlas":"b","col":2,"eyes":0.29},
 "scenes":[
 {"id":"rive","label":"Le large","file":"rive.webp","alt":"Au-dessus du port, des montagnes boisées flottent dans le ciel."},
 {"id":"port","label":"À marée basse","file":"port.webp","alt":"Un vêtement rouge sur le quai. Les maisons sont éclairées."},
 {"id":"carte","label":"Les chemins","file":"carte.webp","alt":"Carte des chemins entre la côte et la forêt."},
 {"secret":true,"id":"vasque","label":"La clairière","file":"vasque.webp","alt":"Quatre ailes au-dessus de l’eau sombre."},
 {"id":"auberge","label":"La Coque renversée","file":"auberge.webp","alt":"Le foyer d’une auberge sous les membrures d’un navire."},
 {"id":"pres","label":"Les Prés-Salés","file":"pres.webp","alt":"Une vache aux cornes moussues dans les pâtures au-dessus de la mer."},
 {"id":"passerelle","label":"Le Fil du ciel","file":"passerelle.webp","alt":"Une passerelle suspendue franchit un gouffre dans les nuages."},
 {"id":"camp","label":"Le dernier feu","file":"camp.webp","alt":"Un feu de camp au bord du lac, sous la lune."},
 {"id":"crypte","label":"Les archives noyées","file":"crypte.webp","alt":"Les marches d’un ancien sanctuaire descendent dans l’eau noire."},
 {"id":"veilleur","label":"Le Veilleur","secret":true,"file":"veilleur.webp","alt":"Un Kaï immense aux bois de cerf se tient sur l’autre rive."}
 ],
 "intro":[{"at":0,"scene":"rive","line":"Sur notre île, on comptait les bateaux."},{"at":5,"scene":"port","line":"Depuis trois nuits, on compte les enfants."},{"at":11,"scene":"port","line":""}]
}

// Un seul itinéraire public ; les révélations ne sont pas incluses dans cet ordre.
const libres=[0,1,4,5,6,7,8,2],prive=n=>!!pack.scenes[n]?.secret;
const pistesSon=['rive','port','vasque','auberge','pres','passerelle','camp','crypte','veilleur'];
const nomsSon=['Vent et ressac','Clapotis du quai','Ruisseau et insectes','Feu et bois qui craque','Herbes et cloches','Bois et vent','Braises et grillons','Gouttes et résonances','Souffle de la forêt'];
const recits=[
 {nom:'La cloche',plans:[
  [5,'Avant de partir, Brann a compté ses bêtes.',5300],
  [5,'Il n’en manquait aucune.',3600],
  [6,'De l’autre côté du pont, une cloche sonnait.',5800],
  [7,'Brann a fouillé son sac. La cloche y était encore.',7100]
 ]},
 {nom:'Le manteau rouge',plans:[
  [1,'Ce matin, la mer a rendu un manteau.',5000],
  [4,'À l’auberge, chacun a reconnu la couture sur la manche.',6400],
  [4,'Chacun l’avait cousu pour un enfant différent.',5600],
  [8,'Sous le port, un prénom s’effaçait de la pierre.',6000]
 ]}
];
