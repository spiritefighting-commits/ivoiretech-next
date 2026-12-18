# IvoireTech, boutique en ligne (Next.js)

Première version du site : accueil, 12 catégories, fiches produits, panier et commande envoyée sur WhatsApp.

## Lancer le site sur votre PC

1. Installez Node.js 22 LTS ou plus récent : https://nodejs.org (bouton « LTS »).
2. Ouvrez ce dossier dans Visual Studio Code : Fichier › Ouvrir le dossier › `Documents\ivoiretech-next`.
3. Ouvrez le terminal : Terminal › Nouveau terminal.
4. Tapez une seule fois : `npm install`
5. Puis, à chaque fois : `npm run dev`
6. Ouvrez http://localhost:3000 dans votre navigateur. Chaque modification enregistrée s'affiche tout de suite.

Note : `npm install` télécharge environ 500 Mo. Libérez de l'espace disque avant si besoin.

## Où modifier quoi

| Fichier | Contenu |
|---|---|
| `lib/site.ts` | Adresse, téléphone, WhatsApp, horaires, RCCM, frais de livraison |
| `lib/catalogue.ts` | Catégories et produits (EXEMPLES à remplacer) |
| `app/globals.css` | Couleurs et styles des boutons |
| `app/page.tsx` | Page d'accueil |
| `components/` | En-tête, pied de page, carte produit, panier, commande |

## À compléter avant la mise en ligne

- Vrai catalogue, prix et photos (les dessins sont provisoires).
- Caractéristiques : uniquement depuis la fiche officielle du fabricant (sinon laisser `null`).
- Frais de livraison par zone (`DELIVERY_ZONES` dans `lib/site.ts`).
- Horaires, RCCM, nom de domaine.
- Phase suivante : base de données Supabase, administration, paiement Mobile Money (avec votre accord).

## Espace administration (/admin)

1. Copiez `.env.example` en `.env.local` et écrivez votre mot de passe après `ADMIN_PASSWORD=` (12 caractères minimum).
2. Relancez `npm run dev`.
3. Ouvrez http://localhost:3000/admin et connectez-vous.

Vous pouvez y ajouter, modifier, masquer ou supprimer des produits (avec photo, variantes, prix, stock), et changer les réglages du site : téléphone, WhatsApp, horaires, RCCM, bandeau, frais de livraison.

Les données sont enregistrées dans `data/products.json` et `data/settings.json`, et les photos dans `public/produits/`. Faites une copie de ces dossiers de temps en temps.

Limite : ce stockage par fichiers marche sur votre PC ou sur un serveur classique. Pour héberger sur Vercel, il faudra passer à une base de données (Supabase), prévue dans la phase suivante.
