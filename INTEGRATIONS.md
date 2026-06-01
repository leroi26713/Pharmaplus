# Integrations PharmaPlus

## Sources officielles

- Pharmacies agreees: Ordre National des Pharmaciens du Togo (ONPT) - https://www.pharmaciens.tg/our-registry/pharmacies
- Pharmacies de garde: INAM Togo - https://www.inam.tg/pharmacies-de-garde/

L'application lit maintenant les fichiers `data/pharmacies.json`, `data/products.json` et `data/stocks.json`.

## Stocks produits

Les stocks ne doivent pas etre inventes. Ils doivent venir d'une pharmacie partenaire ou de son logiciel de gestion.

Formats acceptables:

- API REST: endpoint par pharmacie, synchronisation toutes les 5 a 15 minutes.
- CSV/Excel: export quotidien ou horaire depuis DeskPharm, E-Pharma ou autre logiciel.
- Import manuel controle: formulaire admin pour petites pharmacies sans logiciel connectable.

Colonnes minimales pour un import stock:

```csv
pharmacyId,productId,available,quantity,updatedAt,source
pharmacie-citrus,paracetamol-500,true,24,2026-06-01T09:00:00Z,deskpharm-export
```

## Disponibilite du sang

Sources institutionnelles a brancher:

- CNTS Lome;
- CRTS Sokode;
- postes de collecte et de distribution de sang (PCD).

Format minimal:

```csv
centerId,group,units,status,updatedAt,source
cnts-lome,O+,18,available,2026-06-01T09:00:00Z,cnts-export
```

`status` accepte `available`, `low`, `critical` ou `unknown`.

## Prochaine etape technique

Pour passer en production, il faut ajouter un backend qui:

- importe et valide les fichiers CSV/Excel;
- expose une API `/api/pharmacies`, `/api/products`, `/api/stocks`;
- garde l'historique des changements de stock;
- protege les acces par pharmacie avec une cle API.
