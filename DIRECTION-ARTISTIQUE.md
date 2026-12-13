# MundoKaï · Notes de direction artistique

## Une nature qui a ses habitudes

Le surnaturel fait partie du paysage. Un pêcheur n’a pas à lever les yeux vers les îles suspendues. Faire entrer le regard par un objet familier (une tasse, une cloche, un pan de toile), puis laisser découvrir l’étrangeté au second regard. Ne pas traiter chaque plan comme une affiche.

**Référence de lumière :** le même feu de camp à deux heures différentes.

| Nuit | Aube |
| --- | --- |
| ![Le lac au clair de lune](pack/peintures/camp.webp) | ![Le lac au lever du jour](pack/peintures/aurore.webp) |

- Huile sur toile, coups de pinceau visibles, profondeur atmosphérique. Contours francs au premier plan, détails progressivement perdus dans l’air. Ni surface plastique ni netteté photographique uniforme.
- Bleu ardoise et vert sapin pour la profondeur. Ambre des sources proches, ivoire chaud pour le texte. Une seule couleur franchement saturée attire le regard à la fois.
- Cadre 16:9 fixe. Ménager des plages calmes. Pas de trajectoire de caméra en boucle, pas de zoom permanent ni de bruit qui simule le grain.
- Une variation doit conserver le point de vue et les silhouettes. Comparer les rives, les troncs et les petits objets à mi-fondu ; si l’image se dédouble franchement, reprendre la peinture plutôt que prolonger le fondu.

## Mouvement et son

Animer par masse : sommet d’une branche, pan de toile, île distante. À 1280 × 720, un déplacement de 1 à 3 pixels suffit souvent. Masque progressif au bord, ancrage immobile au centre de gravité ou à l’attache. Ne pas faire onduler le tronc, une maison ou la totalité du cadre.

- Une source lumineuse a une origine visible ou déductible. Les rayons suivent la trouée du ciel ou la fenêtre. La pluie ne crée d’anneaux que sur l’eau. Les éclairs ne se réfléchissent pas sur la terre.
- Les surprises ambiantes (étoile filante, cercle sur le lac) ne modifient pas le récit. Une apparition narrative reste une action du MJ.
- Pas de mélodie, d’accords, de leitmotiv ou de nappes musicales. Distinguer le lieu du temps qu’il fait. Le vent et la pluie doivent rester sous la parole.
- La carte reste fixe et silencieuse. Les indications du MJ n’ont pas leur place dans le décor.

## Personnages

![Les cinq sceaux, dans l’ordre des portraits](pack/peintures/sceaux.webp)

| Personnage | Sceau | Fond | Accent |
| --- | --- | --- | --- |
| Ysel | Oiseau | Le large | Ailes d’or |
| Brann | Cornes | Prés-Salés | Braises |
| Maude | Nef | Quai | Reflets d’eau |
| Senn | Plume | Archives | Éclats d’encre claire |
| Ode | Pierres | Lac | Fragments de jade |

Le visage avant le décor, le nom avant le métier, les actions avant le passé. Cormorant Garamond pour les noms et le récit ; Jost pour les libellés et les chiffres. Ne jamais cacher pouvoirs, personnalité ou histoire derrière un onglet. Garder les yeux dégagés et les motifs en périphérie. Vérifier les cinq fiches à distance.

## Contrôle en séance

1. Vérifier la lisibilité des cinq fiches et le groupe à deux puis à cinq. Les noms saisis au pupitre sont visibles sur la TV.
2. Sur le lac, passer de l’original à l’aube, puis au couchant. Contrôler le raccord du feu, de la tente et de l’île. Tester les mêmes effets dans un intérieur.
3. Couper la météo, tester V puis M, faire le noir avec B et restaurer. Les commandes de la régie ne doivent pas apparaître sur l’écran public.
4. Tester aussi le fichier assemblé. Comparer le résultat à la version précédente avant de modifier la palette ou les polices.

## Entrées de PNJ · V9

Le contraste avec le calme du paysage fait le choc. Une seule impulsion : le fond glisse, le portrait arrive de droite, le nom arrive en contretemps de gauche. À 395 ms, impact stéréo, bref blanchiment chaud et petit recul du cadre. Le cadre se ressaisit tout de suite, mais le portrait et le titre continuent de glisser en sens opposés, de plus en plus lentement, pendant deux secondes. L’encre sombre et les gouttes d’or jaillissent à deux vitesses. Les éclaboussures sont peintes en mémoire dans production/ui/encre.js. Garder les yeux et le texte dégagés.

La citation est un plan indépendant, pas une ligne du titre. Son fond brossé et sa typographie arrivent séparément. En mode automatique la voix entre à 1,36 s. En manuel, le meneur choisit son silence. Le mode citation seule laisse le décor animé et ne déclenche aucun impact. Le plan se stabilise ensuite pour laisser parler la table. Pas de musique.

Quatre portraits détourés originaux, un fond commun vermillon, noir et or, sept biomes réemployés. Même cadre proportionnel en régie et en projection. La répétition reste silencieuse pour ne pas gâcher la surprise si les deux fenêtres partagent leur sortie audio. Le mode fixe retire aussi l’éclair. Le son reste indépendant.

Pour une nouvelle fiche : voir la galerie dans production/ui/entree.js. Le lieu doit appartenir aux tableaux publics hors carte. Tester le portrait avec les deux fonds, une citation longue et le retour depuis un interlude. Le bruitage est généré par atelier/impact.py (NumPy et SciPy uniquement pour la régénération).
