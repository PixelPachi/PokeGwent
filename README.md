# PokéGwent

Jeu de cartes de fan qui mélange Pokémon et Gwent, dans une ambiance médiévale. Les types remplacent les factions.

Jouer : https://pixelpachi.github.io/PokeGwent/

## Où trouver quoi

| Fichier | Rôle |
| --- | --- |
| `cards.js` | Cartes, capacités, types, leaders et dresseurs de l'aventure |
| `engine.js` | Règles du jeu, decks automatiques, récompenses et ordinateur |
| `ui.js` | Écrans, plateau et commandes |
| `fx.js` | Animations |
| `icones.js` | Icônes des capacités et des rangées (game-icons.net, licence CC BY 3.0, voir `licences/`) |
| `net.js` | Duel à deux (PeerJS) |
| `style.css` | Apparence |
| `img1.js` à `img17.js` | Illustrations |
| `cris/` | Cris des Pokémon (PokeAPI/cries), un fichier par numéro |
| `polices/` | Polices du jeu (licence SIL OFL, voir `licences/`) |
| `mus/` | Trois musiques originales, composées pour le jeu (`outils/musique.py`) |
| `moteur4.js`, `table.js` | Table à quatre : règles, salon, plateau |
| `outils/` | Simulations d'équilibrage : `node outils/simuler-types.js` et `node outils/simuler-aventure.js` |

Pour essayer sur son PC : `python -m http.server`, puis ouvrir http://localhost:8000.

Jeu de fan non officiel, sans lien avec Nintendo, The Pokémon Company ou CD Projekt.
