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

## Déploiement

1. **MongoDB Atlas** : cluster gratuit M0, utilisateur dédié, accès réseau autorisé pour Render.
2. **Render** (API) : service web sur le dossier `backend`, commande de démarrage `npm start`, variables `MONGODB_URI`, `JWT_SECRET` et `CLIENT_URL` (URL exacte du frontend Vercel, sans `/` final).
3. **Vercel** (frontend) : dossier `frontend`, variable `VITE_API_URL` égale à l'URL Render suivie de `/api`, puis redéployer car Vite intègre la valeur au moment du build. Le fichier `frontend/vercel.json` renvoie toutes les URL vers `index.html`, ce qui permet de recharger une page comme `/events/<id>`.

## Auteur

_Nom de l'étudiant_
