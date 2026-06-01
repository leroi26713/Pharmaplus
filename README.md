# PharmaPlus

Prototype PWA de recherche de medicaments et de pharmacies.

## Fonctions

- Recherche de medicament par nom
- Liste des pharmacies qui possedent ce medicament
- Tri des pharmacies par proximite
- Filtre des pharmacies de garde
- Installation sur mobile en tant qu'application web

## Lancer en local

Comme le prototype utilise un service worker, il faut le servir via HTTP.

Exemple:

```bash
cd /home/leroi/pharmaplus
python3 -m http.server 4173
```

Puis ouvrir `http://localhost:4173`.

## Hebergement gratuit

- GitHub Pages
- Netlify
- Cloudflare Pages

## Obtenir un APK gratuitement

1. Heberger la PWA publiquement.
2. Aller sur `https://www.pwabuilder.com/`.
3. Saisir l'URL du site.
4. Generer l'APK Android.

## Donnees

Les donnees chargees par l'application sont maintenant separees:

- `data/pharmacies.json`: pharmacies officielles ou importees.
- `data/products.json`: referentiel produits / medicaments.
- `data/stocks.json`: disponibilites par pharmacie.
- `data/blood.json`: disponibilites des produits sanguins par centre.
- `data/stock-import-template.csv`: modele d'import depuis DeskPharm, E-Pharma ou Excel.
- `data/blood-import-template.csv`: modele d'import CNTS/CRTS/PCD pour le sang.

Sources publiques identifiees:

- ONPT: annuaire officiel des pharmacies agreees au Togo.
- INAM: pharmacies de garde.

Les stocks en temps reel doivent venir d'une pharmacie partenaire via API ou export CSV/Excel. Voir `INTEGRATIONS.md`.

La disponibilite du sang est un sujet critique: l'application peut afficher les donnees, mais celles-ci doivent etre alimentees et validees par le CNTS, un CRTS ou un poste de collecte/distribution.
