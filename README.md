# sebprunier.com

Mon site personnel : projets, accompagnement, parcours et articles.

🌐 **[sebprunier.com](https://sebprunier.com/)**

## Contenu

Un site statique, sans framework ni étape de build :

- `index.html` : la page unique ;
- `assets/css/style.css` : la feuille de style (mode clair et sombre automatiques) ;
- `assets/img/` : portrait, favicon et visuels des projets (WebP) ;
- `CNAME` : le domaine personnalisé pour GitHub Pages ;
- `.nojekyll` : sert les fichiers tels quels, sans passer par Jekyll.

## Prévisualiser en local

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Publication

Le site est publié par GitHub Pages depuis la branche `main`, à la racine du dépôt.
