# CSS Layout Builder

Un outil visuel interactif pour concevoir des layouts CSS par glisser-déposer, directement dans le navigateur — sans framework, sans dépendance.

---

## Fonctionnalités

### Canvas
- **Dimensions personnalisables** : définissez la largeur et la hauteur du canvas avant de commencer (de 200 à 8000 px), via les champs dans la barre du canvas, puis validez avec le bouton ✓ ou la touche `Entrée`
- **Grille visuelle** : activez/désactivez l'affichage de la grille (case à cocher "Grille") sans affecter le magnétisme
- **Magnétisme** : alignement automatique sur une grille de 10 px (case à cocher "Aimant 10px")
- **Zoom automatique** : le canvas s'adapte à la taille de la fenêtre

### Éléments
- **9 balises HTML** disponibles : `div`, `header`, `nav`, `main`, `section`, `aside`, `footer`, `article`, `button`
- **Glisser-déposer** : déplacez les éléments librement sur le canvas
- **Redimensionnement** : 8 poignées de redimensionnement sur l'élément sélectionné
- **Duplication** : copiez un élément en un clic
- **Suppression** : via le bouton ou la touche `Suppr`

### Propriétés de chaque élément
| Propriété | Détail |
|---|---|
| Nom / classe | Nom CSS généré |
| Balise HTML | Type de l'élément |
| Largeur / Hauteur | En pixels |
| Position X / Y | Coordonnées absolues |
| Couleur de fond | Sélecteur de couleur + valeur hex |
| Border-radius | 0 à 60 px |
| Opacité | 10 à 100 % |
| Z-index | 1 à 20 |
| Bordure | Épaisseur, style (solid/dashed/dotted/none), couleur |
| Étiquette | Texte affiché dans l'élément |

### Panneau Calques
Liste de tous les éléments avec leur couleur, type et nom. Cliquez sur un calque pour le sélectionner.

### Génération de code
- Vue **HTML** et **CSS** en temps réel, avec coloration syntaxique
- Bouton **Copier** le code
- Téléchargement séparé ou groupé (HTML + CSS)

### Templates rapides
Chargez des mises en page prédéfinies en un clic : Blog, Dashboard, Landing Page, etc.

---

## Raccourcis clavier

| Touche | Action |
|---|---|
| `Suppr` / `Backspace` | Supprimer l'élément sélectionné |
| `↑ ↓ ← →` | Déplacer l'élément de 1 px |
| `Shift` + `↑ ↓ ← →` | Déplacer l'élément de 10 px |
| `Ctrl` + `D` | Dupliquer l'élément sélectionné |
| `Échap` | Désélectionner |
| `Entrée` (dans les champs dimension) | Appliquer les nouvelles dimensions du canvas |

---

## Structure du projet

```
9_Layout_Builder/
├── index.html   — Structure HTML de l'interface
├── style.css    — Styles (thème sombre, canvas, panneaux)
├── script.js    — Logique complète (drag, resize, génération de code)
└── README.md    — Ce fichier
```

---

## Utilisation

1. Ouvrez `index.html` dans un navigateur moderne (Chrome, Firefox, Edge)
2. *(Optionnel)* Définissez les dimensions de votre page dans la barre du canvas et validez
3. Sélectionnez une balise HTML dans le menu déroulant, puis cliquez **Ajouter**
4. Faites glisser et redimensionnez les éléments sur le canvas
5. Ajustez les propriétés dans le panneau gauche
6. Copiez ou téléchargez le code HTML et CSS générés

---

## Technologies

- HTML5 / CSS3 / JavaScript vanilla — aucune dépendance
- [Font Awesome 6](https://fontawesome.com/) — icônes (CDN)
