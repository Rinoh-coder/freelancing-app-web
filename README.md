# Bridge

Plateforme de freelancing locale orientee mise en relation client / freelance avec deux modes complementaires :

- annuaire de freelances avec filtres et contact direct
- missions avec publication, suivi et collaboration

## Etat actuel du socle

Le projet contient maintenant une base fonctionnelle, et non plus une simple maquette descriptive.

### Frontend

- application React dans `frontend/src/app/`
- ecran d authentification reel
- annuaire branche sur l API
- creation de mission
- messagerie branchee sur les conversations
- edition du profil et de la localisation
- consultation des actualites

### Backend

- API Express dans `backend/src/`
- authentification par bearer token applicatif
- utilisateurs seedes et roles multiples
- gestion du profil et de la localisation
- listing de freelances avec filtres
- missions, conversations, messages et actualites fonctionnels sur store en memoire

## Limite actuelle

Le backend repose encore sur un store en memoire pour accelerer le developpement du noyau fonctionnel. La prochaine etape propre consiste a remplacer ce store par MySQL en conservant la meme separation des responsabilites.

## Suite recommandee

1. brancher la couche d acces MySQL module par module
2. ajouter de vrais JWT et hashage/refresh plus complets
3. implementer candidatures, paiements, avis, moderation admin et logs
4. ajouter tests backend et frontend par module critique
