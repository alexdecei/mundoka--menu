# MundoKaï — La part des fées

Écran d'ambiance pour une partie de jeu de rôle sur table. La V9 propose cinq personnages joueurs, quatre entrées de PNJ personnalisables, dix tableaux dont deux révélations, deux interludes et une régie séparée pour le meneur de jeu.

![Le dernier feu, bivouac au bord du lac](pack/peintures/camp.webp)

## Jouer hors ligne

Télécharger le dépôt via **Code → Download ZIP**, extraire le dossier entier et ouvrir **index.html** dans un navigateur. Aucun serveur, compte ou gestionnaire de paquets nécessaire.

Pour une partie sur TV, utiliser un bureau étendu. Ouvrir la régie avec **R** sur le PC, puis déplacer la fenêtre du jeu sur la TV et appuyer sur **F**. Autoriser les fenêtres surgissantes si nécessaire. La régie fonctionne sur le même ordinateur, pas sur un téléphone.

| Touche | Commande |
| --- | --- |
| A | Galerie et interludes |
| E | Effets du décor |
| R | Ouvrir la régie MJ ou lui redonner le focus |
| P | Entrées de PNJ, puis clic ou touche 1 à 4 |
| C | Afficher ou masquer la réplique sans relancer le portrait |
| 5 | Faire entrer le Chevalier |
| F | Plein écran |
| B | Noir et silence, puis retour |
| M / V | Son / animations |
| Espace | Lancer depuis la sélection ou suspendre une séquence |
| Échap | Retour |

[Guide complet](LISEZ-MOI.txt) · [Carnet du MJ — contient des révélations](CARNET-MJ.txt)

## Entrées de PNJ sur l’écran de jeu

Sur l’accueil, ouvrir **Entrées de PNJ**, ou presser **P** depuis un décor. Choisir le mode **avant** de sélectionner le personnage. Le portrait et la citation ont deux animations distinctes.

- **Portrait puis citation** : la réplique apparaît 1,36 s après le départ. Retour au bout de 8 s.
- **Portrait seul** : le nom et le portrait restent à l’écran. **C** affiche ou retire la citation, **Échap** met fin à l’entrée.
- **Citation seule** : un trait d’encre porte les mots sur l’écran en cours pendant 8 s, sans portrait ni choc sonore.

La galerie est visible par les joueurs et contient les quatre fiches d’origine. Pour préparer une surprise, modifier un personnage ou choisir une autre durée, utiliser la régie.

## Une entrée en scène depuis la régie

1. Sur l’accueil, cliquer sur **Régie MJ**. À gauche, choisir *À marée basse* et envoyer le décor.
2. À droite, choisir *Alba*. Modifier le titre ou la réplique. Tester le fond **Boss** puis **Biome** avec **Aperçu privé** : cette répétition est muette, dans la régie uniquement.
3. À gauche, préparer *La Coque renversée*. Cocher **Afficher ce décor après le PNJ**, puis **Envoyer le PNJ**. La TV passera du quai à Alba puis à l’auberge. Sans la case, on revient au quai. **Échap** retire le portrait sans enchaîner.

Les portraits importés et les textes restent en mémoire uniquement, jusqu’à fermeture de la régie. Le bruitage peut être coupé sans perdre les sons du décor. L’animation est remplacée par une image fixe en mode mouvement réduit.

## Ambiances

Dans **Ambiances → Le dernier feu**, appuyer sur **E** puis sélectionner **Aube**. Pour faire tomber la nuit en partie, choisir d’abord la durée du fondu, puis **Original** pour le clair de lune ou **Nuit** pour un bleu plus dense. Les autres lieux, sauf la carte, utilisent des variations d’éclairage sur la même peinture. Les réglages de chaque décor sont conservés pendant la séance.

Vent et pluie ont leurs propres couches sonores. Aucune musique. Avec deux à cinq personnages choisis, les introductions se terminent par le portrait de la compagnie avant le prologue.

[Direction artistique et références](DIRECTION-ARTISTIQUE.md)

## Modifier le projet

- `reference/data.js` : distribution, lieux, ordre de passage et récits.
- `production/ui/` : jeu, fiches, régie, ambiance, effets et styles.
- `pack/` et `production/son/` : illustrations, polices, bruitages et boucles sonores.
- `atelier/bandes.py` : génération facultative de huit pistes d’ambiance.

Pour produire une version autonome contenant tous les médias, exécuter à la racine avec Python 3 :

```sh
python assembler.py MundoKai-V9.html
```

Le fichier généré ne remplace pas les sources. Les scènes cachées dans la galerie restent accessibles à toute personne qui consulte les fichiers.

Contrôle hors ligne des données, des réglages et de l’assemblage : `node atelier/controle.cjs` (Node.js et Python 3, sans modules externes).
