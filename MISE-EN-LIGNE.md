# Mettre IvoireTech en ligne (ivoiretech.ci et ivoiretech.ci/admin)

Le site et l'administration sont un seul et même site : la boutique est sur `ivoiretech.ci`, la gestion sur `ivoiretech.ci/admin`.

Il faut 4 comptes ou achats, tous à votre nom. Je ne peux pas les créer à votre place (mots de passe, conditions d'utilisation, paiement).

| Étape | Service | Coût indicatif |
|---|---|---|
| 1 | GitHub (stockage du code, privé) | gratuit |
| 2 | Supabase (base de données et photos) | gratuit pour démarrer |
| 3 | Vercel (hébergement du site) | Pro : environ 20 $/mois (l'offre gratuite interdit l'usage commercial) |
| 4 | Nom de domaine ivoiretech.ci | environ 45 000 FCFA/an chez un registraire agréé .ci |

## 1. GitHub
1. Créez un compte sur https://github.com.
2. Dans VS Code, ouvrez le projet, cliquez sur l'icône « Contrôle de code source » (à gauche), puis « Publish to GitHub » et choisissez **private repository**.
   Le fichier `.env.local` n'est jamais envoyé (il est exclu par `.gitignore`).

## 2. Supabase
1. Créez un compte sur https://supabase.com, puis « New project ». Choisissez une région en Europe (la plus proche d'Abidjan) et notez le mot de passe de la base dans un endroit sûr.
2. Menu **SQL Editor** > **New query** : collez le contenu du fichier `supabase/schema.sql` et cliquez sur **Run**.
3. Menu **Project Settings** > **API** : copiez `Project URL` et la clé `service_role` (secrète).
4. Sur votre PC, ajoutez dans `.env.local` :
   ```
   SUPABASE_URL=...
   SUPABASE_SERVICE_ROLE_KEY=...
   ```
5. Dans le terminal de VS Code : `npm run import:supabase` (copie le catalogue et les réglages actuels dans la base).
   À partir de là, votre site local utilise aussi la base en ligne.

## 3. Vercel
1. Créez un compte sur https://vercel.com avec « Continue with GitHub ».
2. « Add New » > « Project » > choisissez le dépôt `ivoiretech-next` > **Environment Variables**, ajoutez :
   - `ADMIN_PASSWORD` : votre mot de passe admin (12 caractères minimum, différent de celui de votre PC si possible)
   - `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` : les mêmes que ci-dessus
   - `NEXT_PUBLIC_SITE_URL` : `https://ivoiretech.ci`
3. Cliquez sur **Deploy**. Le site est alors visible sur une adresse provisoire du type `ivoiretech-next.vercel.app`, et l'administration sur `…vercel.app/admin`.

## 4. Le domaine ivoiretech.ci
1. Achetez `ivoiretech.ci` chez un registraire agréé pour le .ci.
2. Dans Vercel : Project > **Settings** > **Domains** > ajoutez `ivoiretech.ci` et `www.ivoiretech.ci`.
3. Vercel affiche les enregistrements DNS à créer : recopiez-les dans l'espace client de votre registraire. Comptez de quelques minutes à 48 h.

Ensuite : `https://ivoiretech.ci` pour les clients, `https://ivoiretech.ci/admin` pour vous.

## Après la mise en ligne
- Chaque modification de code envoyée sur GitHub (bouton « Sync » dans VS Code) met le site à jour automatiquement.
- Les produits, photos et réglages modifiés dans /admin sont enregistrés dans Supabase, pas dans le code.
- Ne communiquez jamais la clé `service_role` ni le mot de passe admin.

## Où en sommes-nous ? (18 décembre 2026)
- [x] Code sur GitHub (dépôt privé ivoiretech-next)
- [x] Supabase : projet créé, `schema.sql` exécuté, clés dans `.env.local`, catalogue importé (12 produits + réglages)
- [x] Vercel : dépôt importé (écran « New Project »)
- [ ] Vercel : ajouter les 3 variables (Environment Variables > **Import .env** > choisir `.env.local`) : ADMIN_PASSWORD, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
- [ ] Vercel : cliquer sur **Deploy**, puis vérifier l'adresse .vercel.app
- [ ] Changer le mot de passe admin (il est apparu sur une capture)
- [ ] Passer en offre Pro avant de vendre, puis acheter le nom de domaine ivoiretech.ci
