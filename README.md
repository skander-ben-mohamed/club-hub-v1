# Club Hub

Application web de gestion d'un club étudiant : les membres consultent les événements, s'inscrivent, suivent leurs favoris et laissent un avis ; les administrateurs gèrent les événements, les ateliers et les membres.

Projet MERN (MongoDB, Express, React, Node.js) réalisé pour le cours MERN Stack, École Polytechnique de Sousse, année 2025-2026.

## Liens

| Élément | URL |
| --- | --- |
| Application (Vercel) | _à renseigner après le déploiement_ |
| API (Render) | _à renseigner après le déploiement_ |

## Technologies

- **Base de données** : MongoDB Atlas, Mongoose
- **Backend** : Node.js, Express, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Frontend** : React (Vite), React Router v6, Redux Toolkit, Axios, CSS pur

## Fonctionnalités

**Membre**
- Inscription, connexion, session conservée après rechargement
- Liste des événements avec recherche, filtre par catégorie et favoris
- Détail d'un événement et de ses ateliers
- Inscription et désinscription à un événement
- Avis (note de 1 à 5 et commentaire) réservés aux participants
- Profil et carte de membre, thème clair ou sombre

**Administrateur**
- Création, modification et suppression des événements
- Gestion des ateliers de chaque événement
- Liste et suppression des membres

## Architecture

```
club-hub/
├── backend/
│   └── src/
│       ├── config/db.js          connexion MongoDB
│       ├── models/               schémas Mongoose
│       ├── controllers/          logique de chaque route
│       ├── routes/               URL et middlewares de chaque route
│       ├── middlewares/          protect, adminOnly
│       ├── utils/sendError.js    traduit les erreurs en réponses HTTP
│       └── server.js
└── frontend/
    └── src/
        ├── components/           billet d'événement, avis, composants d'administration
        ├── pages/                une page par écran
        ├── layouts/              barre de navigation et pied de page
        ├── redux/                authentification, favoris, filtres
        ├── context/              thème
        ├── services/api.js       instance Axios avec intercepteurs
        └── styles/tokens.css     couleurs, polices, espacements
```

Parcours d'une requête : `Route → Middleware (protect, adminOnly) → Controller → Model → MongoDB → réponse JSON`.

## Les 5 modèles

| Modèle | Champs principaux | Relation |
| --- | --- | --- |
| `User` | name, email, password (haché), role (`user` ou `admin`) | |
| `MemberCard` | user, cardNumber, joinDate | 1↔1 avec `User` |
| `Event` | title, description, date, location, category, capacity, participants, createdBy | **N↔N** avec `User` (`participants`) |
| `Workshop` | title, description, trainer, startTime, event | N→1 vers `Event` |
| `Review` | event, author, rating, comment | N→1 vers `Event` et vers `User` |

## API

Préfixe : `/api`. « Admin » = rôle `admin`, « Membre » = utilisateur connecté (en-tête `Authorization: Bearer <token>`).

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/users/register` | Public |
| POST | `/users/login` | Public |
| GET | `/users/profile` | Membre |
| PUT | `/users/profile` | Membre |
| GET | `/users` | Admin |
| DELETE | `/users/:id` | Admin |
| GET | `/member-cards/me` | Membre |
| GET | `/member-cards` | Admin |
| GET | `/events` (filtre `?category=`) | Public |
| GET | `/events/my-events` | Membre |
| GET | `/events/:id` | Public |
| GET | `/events/:id/participants` | Admin |
| POST | `/events` | Admin |
| PUT | `/events/:id` | Admin |
| DELETE | `/events/:id` | Admin |
| POST | `/events/:id/register` | Membre |
| DELETE | `/events/:id/register` | Membre |
| GET | `/workshops/event/:eventId` | Public |
| POST | `/workshops` | Admin |
| PUT | `/workshops/:id` | Admin |
| DELETE | `/workshops/:id` | Admin |
| GET | `/reviews/event/:eventId` | Public |
| GET | `/reviews/my-reviews` | Membre |
| POST | `/reviews` | Membre inscrit à l'événement |
| PUT | `/reviews/:id` | Auteur |
| DELETE | `/reviews/:id` | Auteur ou admin |

Codes de statut : 200, 201, 400 (données invalides), 401 (non authentifié), 403 (accès refusé), 404 (introuvable), 409 (doublon), 500 (erreur serveur). Toute erreur renvoie `{ "message": "..." }`.

## Règles métier

- Un membre ne peut s'inscrire qu'une fois à un événement (409) et seulement s'il reste des places (400).
- Une carte de membre est créée automatiquement à l'inscription du compte.
- Seuls les participants d'un événement peuvent laisser un avis, et un seul avis par membre et par événement.
- Un avis ne peut être modifié que par son auteur ; il peut être supprimé par son auteur ou par un administrateur.
- La suppression d'un événement supprime ses ateliers et ses avis ; celle d'un membre supprime sa carte, ses avis et ses inscriptions.
- Un administrateur ne peut pas être supprimé depuis l'application.

## Sécurité

- Mots de passe hachés avec `bcryptjs`, jamais renvoyés par l'API.
- JWT contenant `{ id, role }`, valable 1 jour, vérifié par le middleware `protect`.
- Le rôle est toujours `user` à l'inscription ; `createdBy`, `author` et l'utilisateur inscrit viennent du token, jamais du corps de la requête.
- Les routes d'écriture sont protégées côté serveur ; les gardes de route React ne servent qu'à l'affichage.
- Les `populate` listent leurs champs, aucun mot de passe ne peut sortir.
- Aucun secret n'est versionné : `.env` est ignoré par Git.

## Installation en local

Prérequis : Node.js 22 ou plus, un cluster MongoDB Atlas.

### Backend

```bash
cd backend
npm install
cp .env.example .env     # puis renseigner les valeurs
npm run dev
```

| Variable | Rôle |
| --- | --- |
| `PORT` | Port de l'API (5000 par défaut) |
| `MONGODB_URI` | URI de connexion Atlas |
| `JWT_SECRET` | Clé secrète de signature des tokens |
| `CLIENT_URL` | Origine du frontend autorisée par CORS (`http://localhost:5173`) |

Le premier administrateur se crée en inscrivant un compte, puis en passant son champ `role` à `admin` dans Atlas.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env     # optionnel en local
npm run dev
```

| Variable | Rôle |
| --- | --- |
| `VITE_API_URL` | URL de l'API avec `/api` (`http://localhost:5000/api` par défaut) |

L'application est servie sur `http://localhost:5173`.

## Notions React utilisées

| Séance | Notions mises en pratique |
| --- | --- |
| S5 | Vite, composants et props (`EventTicket`), `useState`, `useEffect` avec tableau de dépendances, formulaires contrôlés, immutabilité, `key` sur les listes, `localStorage` |
| S6 | `ThemeContext` avec `useTheme()` (thème), Redux Toolkit avec `createSlice`, `configureStore`, `useSelector` et `useDispatch` (authentification, favoris, filtres) |
| S7 | React Router v6 (`BrowserRouter`, routes imbriquées, `Outlet`, `NavLink`, `useParams`, `useNavigate`), instance Axios, états `data` / `loading` / `error` |
| S8 | `authSlice` (`loginSuccess`, `logout`), intercepteurs Axios lisant `store.getState()`, `ProtectedRoute` avec `Navigate`, sauvegarde de la session par `store.subscribe` |
| S9 | Variable `VITE_API_URL`, réécritures Vercel (`vercel.json`), CORS configuré par `CLIENT_URL` |

## Captures d'écran

_À ajouter dans un dossier `docs/screenshots/` puis à référencer ici : accueil, liste des événements, détail avec avis, connexion, profil, espace administrateur, thème sombre._

## Limites connues

- Deux inscriptions simultanées à la dernière place d'un événement peuvent passer toutes les deux (lecture, contrôle puis écriture en deux temps).
- Aucune transaction MongoDB : une panne entre deux écritures liées (utilisateur puis carte, suppression en cascade) laisse des données incohérentes.
- La liste des événements n'est pas paginée.
- L'interface ne permet pas de modifier un avis ou un atelier (les routes `PUT` existent côté API).
- Le rôle affiché dans l'interface vient du `localStorage` ; le serveur, lui, applique toujours le rôle réel.

## Déploiement

1. **MongoDB Atlas** : cluster gratuit M0, utilisateur de base de données dédié, *Network Access* autorisant `0.0.0.0/0` (Render n'a pas d'adresse IP fixe).
2. **Render** (API) : *Web Service* lié au dépôt GitHub, *Root Directory* `backend`, *Build Command* `npm install`, *Start Command* `npm start`. Variables d'environnement : `MONGODB_URI`, `JWT_SECRET` (valeur différente de celle du développement), `CLIENT_URL` (URL exacte du frontend Vercel, sans `/` final) et `NODE_VERSION=22`.
3. **Vercel** (frontend) : projet lié au même dépôt, *Root Directory* `frontend`, preset Vite, variable `VITE_API_URL` égale à l'URL Render suivie de `/api`. Vite intègre cette valeur au moment du build : il faut redéployer après tout changement. Le fichier `frontend/vercel.json` renvoie toutes les URL vers `index.html`, ce qui permet de recharger une page comme `/events/<id>`.
4. **Vérification** : `GET <url Render>/` renvoie `{ "message": "API Club Hub opérationnelle" }`, puis parcours complet depuis l'URL Vercel.

Le service gratuit de Render s'endort après quelques minutes d'inactivité : la première requête peut prendre environ 30 secondes.

## Auteur

_Nom de l'étudiant_
