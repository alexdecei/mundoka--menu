# MundoKaï — La part des fées

Écran d'ambiance pour une partie de jeu de rôle sur table. La V7 propose cinq personnages, dix tableaux dont deux révélations, deux interludes et une régie séparée pour le meneur de jeu.

![Le dernier feu, bivouac au bord du lac](pack/peintures/camp.webp)

## Jouer hors ligne

Télécharger le dépôt via **Code → Download ZIP**, extraire le dossier entier et ouvrir **index.html** dans un navigateur. Aucun serveur, compte ou gestionnaire de paquets nécessaire.

Pour une partie sur TV, utiliser un bureau étendu. Ouvrir la régie avec **R** sur le PC, puis déplacer la fenêtre du jeu sur la TV et appuyer sur **F**. Autoriser les fenêtres surgissantes si nécessaire. La régie fonctionne sur le même ordinateur, pas sur un téléphone.

| Touche | Commande |
| --- | --- |
| A | Galerie et interludes |
| E | Effets du décor |
| R | Régie du meneur de jeu |
| F | Plein écran |
| B | Noir et silence, puis retour |
| M / V | Son / animations |
| Espace | Lancer depuis la sélection ou suspendre une séquence |
| Échap | Retour |

[Guide complet](LISEZ-MOI.txt) · [Carnet du MJ — contient des révélations](CARNET-MJ.txt)

## Découvrir la V7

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
python assembler.py MundoKai-V7.html
```

Le fichier généré ne remplace pas les sources. Les scènes cachées dans la galerie restent accessibles à toute personne qui consulte les fichiers.

Contrôle hors ligne des données, des réglages et de l’assemblage : `node atelier/controle.cjs` (Node.js et Python 3, sans modules externes).
