# Budget à deux

Application web installable pour suivre, à deux, un budget hebdomadaire commun. Chacun ajoute ses
dépenses depuis son téléphone et voit tout de suite ce qu'il reste dans chaque catégorie.

<p>
  <img src="docs/semaine.jpg" width="200" alt="La semaine : deux cercles qui se vident et les budgets par catégorie" />
  <img src="docs/ajout.jpg" width="200" alt="L'ajout d'une dépense, avec le reste calculé en direct" />
  <img src="docs/historique.jpg" width="200" alt="L'historique des semaines" />
  <img src="docs/sombre.jpg" width="200" alt="Le thème sombre" />
</p>

_Captures réalisées avec les données de démonstration._

## Le principe

| Catégorie | Budget par semaine | Partage |
| --- | --- | --- |
| Loisirs | 20 € | chacun |
| Courses | 30 € | à deux |
| Transport | 20 € | chacun |
| Imprévus | 20 € | chacun |

- Le budget repart à zéro chaque lundi (heure de Paris). Les semaines passées restent consultables.
- Les montants se changent dans les réglages, à partir de la semaine en cours : l'historique garde les siens.
- Chacun voit toutes les dépenses, mais ne peut modifier que les siennes.
- L'écran principal est un diagramme de Venn : un budget personnel de chaque côté, les courses
  communes au centre. Chaque zone se vide à mesure que l'argent est dépensé.

## Choix techniques

**Next.js (App Router), React, TypeScript, Postgres (Neon), Vercel.** Aucune bibliothèque
d'interface, d'authentification ou d'ORM : le CSS, les sessions et le SQL sont écrits à la main.

- **Montants en centimes entiers**, donc sans erreur d'arrondi.
- **Dates en jours calendaires à Paris**, indépendantes du fuseau du serveur ou du téléphone.
- **Interface optimiste** : la dépense apparaît aussitôt, puis le serveur confirme. L'identifiant
  vient du navigateur, donc une requête renvoyée n'est enregistrée qu'une fois.
- **Installable sur iPhone et Android** sans store. Le service worker ne met en cache qu'une page
  hors connexion, jamais les dépenses.
- **Accessibilité** : couleurs des deux personnes vérifiées pour le daltonisme en clair et en
  sombre, état jamais porté par la couleur seule, navigation au clavier, animations réduites.
- **Développement sans compte** : sans `DATABASE_URL`, l'app utilise un Postgres embarqué (PGlite).

## Sécurité

- Pas d'inscription : deux comptes, créés en ligne de commande.
- Mots de passe hachés avec **scrypt** (sel unique, paramètres OWASP), comparés en temps constant.
- Sessions aléatoires de 256 bits, dont seule l'empreinte est stockée. Cookie `__Host-`,
  `HttpOnly`, `Secure`, `SameSite=Lax`. Changer de mot de passe déconnecte tous les appareils.
- Tentatives de connexion limitées par adresse IP et par compte, comptées avant la vérification.
- Chaque page et chaque action vérifie la session. Les droits sont dans la requête SQL
  (`where id = $1 and user_id = $2`), et les requêtes sont toujours paramétrées.
- Toutes les entrées sont revalidées côté serveur, et encore par les contraintes de la base.
- Content Security Policy stricte avec nonce, HSTS, protection contre l'intégration en iframe,
  contrôle de l'origine des requêtes, indexation refusée aux moteurs de recherche.
- Aucun secret ni donnée personnelle dans le dépôt : les prénoms eux-mêmes sont en base.

## Lancer en local

Node.js 22.18 ou plus récent.

```sh
npm install
npm run demo   # deux comptes fictifs, le mot de passe s'affiche
npm run dev    # http://localhost:3000
```

`npm test` lance les tests, `npm run typecheck` la vérification des types.

## Mettre en ligne

1. Importer le dépôt dans [Vercel](https://vercel.com/new).
2. Dans le projet, onglet **Storage**, créer une base **Neon** (région Francfort) et la relier :
   `DATABASE_URL` est ajoutée automatiquement.
3. En local, copier cette valeur dans un fichier `.env.local` (ignoré par Git), puis créer les
   tables et les deux comptes :

   ```sh
   npm run setup
   ```

4. Redéployer, ouvrir l'adresse sur chaque téléphone, puis **Réglages → Installer l'application**.

`npm run setup` peut être relancé pour changer un prénom ou remplacer un mot de passe oublié.

## Organisation

```
app/          pages et actions serveur
components/   interface
lib/          budget, dates, montants, authentification, base de données
scripts/      création des comptes, données de démonstration
proxy.ts      CSP et redirection des visiteurs non connectés
```
