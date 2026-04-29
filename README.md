 Bridge - Plateforme Freelance

1) Présentation

Bridge est une plateforme web de mise en relation entre clients et freelances.  
Le projet couvre tout le cycle de collaboration : création de profil, publication et suivi de mission, messagerie, administration, et paiement simulé via `BridgeWallet`.

L'application est organisée en deux parties :
- `backend` : API REST avec Node.js, Express et MySQL.
- `frontend` : interface utilisateur React (Vite + Tailwind CSS).

---

 2) Objectifs du projet

- Mettre en relation des clients et des freelances sur une même plateforme.
- Structurer le suivi des missions, des candidatures et des échanges.
- Simuler des opérations financières (recharge, retrait, paiement mission).
- Donner à l'administrateur des outils de supervision et de modération.

---

 3) Fonctionnalités principales

Authentification et rôles
- Inscription et connexion sécurisées.
- Gestion des rôles : client, freelance, administrateur.
- Contrôle d'accès selon le rôle.

 Profils
- Edition des profils client et freelance.
- Visibilité contrôlée des profils dans l'actualité.

Missions
- Création, modification et suppression de missions.
- Gestion des candidatures et des participants.
- Flux de mission directe depuis la messagerie (client -> proposition, freelance -> confirmation).

 Messagerie
- Conversations directes et liées aux missions.
- Echanges en temps réel (mécanisme serveur/flux d'événements).

 BridgeWallet (paiement simulé)
- Wallet par utilisateur.
- Recharge / retrait simulés.
- Paiement client -> freelance via mission active.
- Commission plateforme de 5% vers l'administrateur.
- Historique des transactions et reçu PDF téléchargeable.

Administration
- Modération des comptes, missions et conversations.
- Confirmation obligatoire pour les actions dangereuses ou irréversibles.

---

4) Stack technique

 Backend
- Node.js (ESM)
- Express.js
- MySQL (`mysql2`)
- JWT (`jsonwebtoken`)
- Sécurité : `helmet`, `cors`, `express-rate-limit`, `bcryptjs`

Frontend
- React
- Vite
- Tailwind CSS

---

 5) Prérequis

Avant de lancer le projet :
- Node.js 18+ recommandé
- npm
- MySQL 8+

---

 6) Installation

Depuis la racine du projet :

```bash
cd backend && npm install
cd ../frontend && npm install
```

---

 7) Configuration

Le backend lit sa configuration via des variables d'environnement (avec valeurs par défaut).  
Créer un fichier `backend/.env` :

```env
PORT=4000
CLIENT_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root123
DB_NAME=bridge_db

JWT_SECRET=dev-bridge-secret-change-me
JWT_EXPIRES_IN=12h
JWT_ISSUER=bridge-backend
JWT_AUDIENCE=bridge-frontend

REFRESH_SECRET=dev-bridge-refresh-secret
REFRESH_EXPIRES_IN=7d
REFRESH_COOKIE_NAME=bridge_refresh_token

BCRYPT_ROUNDS=10
```

Pour le frontend, créer `frontend/.env` :

```env
VITE_API_URL=http://localhost:4000/api
```

---

 8) Base de données

Deux approches sont possibles :

1. **Approche script SQL (recommandée pour initialiser proprement)**  
   Exécuter `database/schema.sql` sur votre instance MySQL.

2. **Approche bootstrap automatique**  
   Au démarrage, le backend exécute une phase de bootstrap (`bootstrap-db`) pour préparer la base.

Dans les deux cas, vérifier que la base `bridge_db` est accessible avec les identifiants définis dans `backend/.env`.

---

9) Lancer le projet

 Backend
```bash
cd backend
npm run dev
```

Frontend
```bash
cd frontend
npm run dev
```


---

10) Scripts disponibles

 Backend
- `npm run dev` : démarre le serveur en mode développement (`node --watch`).
- `npm start` : démarre le serveur en mode standard.

 Frontend
- `npm run dev` : démarre Vite en développement.
- `npm run build` : génère le build de production.
- `npm run preview` : prévisualise le build.

---

 11) Structure du projet

```text
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── database/
    └── schema.sql
```

---

 12) Bonnes pratiques appliquées

- Séparation claire des responsabilités (`routes` -> `controllers` -> `services`).
- Validation des entrées côté backend.
- Gestion des erreurs et messages utilisateurs explicites.
- Contrôle des permissions par rôle.
- Confirmation des opérations sensibles.
- Nettoyage des champs sensibles côté frontend après action.

---

 13) Sécurité (niveau projet)

- Authentification JWT.
- Hashage des mots de passe.
- Limitation de requêtes (rate limiting).
- Headers de sécurité HTTP (`helmet`).
- Confirmation utilisateur avant action irréversible.


---

 14) État et évolutions possibles

Pistes d'amélioration recommandées :
- Ajouter des tests automatisés (unitaires et intégration).
- Mettre en place un pipeline CI/CD.
- Renforcer l'observabilité (logs structurés, monitoring, alerting).
- Préparer une migration vers un paiement réel (si besoin futur).

---

