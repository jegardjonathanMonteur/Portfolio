# Les salons en ligne de Vexi

Tout est prêt et testé sur l'ordi. Il manque seulement un hébergement gratuit : Cloudflare Workers.

## Ce que ça coûte
Rien. L'offre gratuite de Cloudflare donne 100 000 requêtes et 13 000 Go-secondes par jour pour les
« Durable Objects ». Un salon ouvert consomme 0,125 Go-seconde par seconde : environ 28 heures de salons
ouverts par jour au total, soit plus de 300 parties de 5 minutes. Au-delà, les salons s'arrêtent
jusqu'au lendemain, rien n'est facturé. (Chiffres relevés le 26/12/2026, à revérifier au moment de l'ouverture.)

## Mise en service (une fois, environ 10 minutes)
1. Jonathan crée un compte gratuit sur cloudflare.com (sans carte bancaire).
2. Dans ce dossier `serveur` : `npx wrangler login`, puis `npx wrangler deploy`.
   La commande affiche l'adresse, du type `https://vexi-salons.<compte>.workers.dev`.
3. Dans Vercel, projet du site, Settings > Environment Variables : ajouter
   `NEXT_PUBLIC_SALONS` = `wss://vexi-salons.<compte>.workers.dev`, puis redéployer le site.

Tant que `NEXT_PUBLIC_SALONS` est vide, la page « En ligne » propose le duel par lien, qui marche sans serveur.

## Essai sur l'ordi
`node serveur/local.mjs`, puis lancer le site avec `NEXT_PUBLIC_SALONS=ws://localhost:8790`.

## Fichiers
- `salon.mjs` : la règle du jeu (points, chrono, tours). Aucun lien avec le réseau.
- `worker.mjs` : le branchement chez Cloudflare. Seul jonathanjegard.com peut s'y connecter.
- `local.mjs` : le même branchement sur l'ordi.
- `essais.mjs` : les essais automatiques (`node --test serveur/essais.mjs`).
