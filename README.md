# Octet — E-commerce de matériel informatique

Application fullstack : **React + TypeScript (Vite)**, **Node.js / Express**, **MongoDB (Mongoose)** et **Stripe** (mode test).

## Architecture

```
ecommerce-it-store/
├── backend/            API REST Express
│   ├── src/models/        Product, Cart (TTL 7 j), Order, User
│   ├── src/controllers/   logique métier (produits, panier, auth, paiement, commandes)
│   ├── src/routes/        déclaration des routes /api/*
│   ├── src/middleware/    JWT, x-cart-id, gestion d'erreurs
│   ├── src/services/      client Stripe, marquage "payée" (idempotent)
│   ├── src/seed.js        catalogue de démonstration
│   └── tests/             Jest + Supertest (Mongo et Stripe mockés)
├── frontend/           SPA React/TypeScript
│   ├── src/api/           client Axios (intercepteurs x-cart-id + JWT)
│   ├── src/context/       CartContext, AuthContext
│   ├── src/components/    Navbar, ProductCard, Toast, Footer
│   ├── src/pages/         Catalogue, Panier, Paiement, Confirmation, Auth, Commandes
│   └── src/__tests__/     Vitest + Testing Library
├── docker-compose.yml  Mongo + backend + frontend
└── .github/workflows/ci.yml
```

## Choix techniques

- **Panier persisté en base** : identifié par un UUID anonyme (header `x-cart-id`), supprimé automatiquement par un index TTL MongoDB après 7 jours d'inactivité.
- **Sécurité du paiement** : le montant est **recalculé côté serveur** à partir du panier ; le frontend n'envoie jamais de prix.
- **Webhook Stripe** (`/api/payment/webhook`) : corps brut + vérification de signature ; la commande passe de `pending` à `paid`, le stock est décrémenté et le panier vidé. L'opération est **idempotente** (`findOneAndUpdate` sur `status: 'pending'`).
- **Route `/api/payment/confirm/:orderId`** : filet de sécurité qui interroge Stripe directement si le webhook n'est pas configuré en local.
- **Tests frontend avec Vitest** (API compatible Jest, intégré à Vite : pas de configuration Babel/ts-jest à maintenir).
- **Authentification JWT** facultative : l'achat invité reste possible, un utilisateur connecté retrouve ses commandes.

## Installation

Prérequis : Node 20+, un cluster MongoDB Atlas (ou Mongo local), un compte Stripe en mode test.

```bash
npm run install:all                     # installe racine + backend + frontend
cp backend/.env.example backend/.env    # puis renseigner MONGODB_URI, JWT_SECRET, clés Stripe
cp frontend/.env.example frontend/.env  # puis renseigner VITE_STRIPE_PUBLISHABLE_KEY (pk_test_...)
npm run seed                            # insère 15 produits
npm run dev                             # API :5000 + frontend :5173
```

Ouvrir http://localhost:5173. Carte de test : `4242 4242 4242 4242`, date future, CVC au choix.

### Tester le webhook en local

```bash
stripe login
stripe listen --forward-to localhost:5000/api/payment/webhook
# copier le "whsec_..." affiché dans backend/.env (STRIPE_WEBHOOK_SECRET), puis redémarrer l'API
```

## Tests

```bash
npm test                 # backend (Jest) puis frontend (Vitest)
```

## Docker

```bash
export VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
docker compose up --build    # frontend :8080, API :5000, Mongo :27017
```

## Déploiement

| Élément | Service | Réglages |
|---|---|---|
| Base | MongoDB Atlas | autoriser l'IP du backend (0.0.0.0/0 en test) |
| Backend | Render / Railway | racine `backend`, build `npm install`, start `npm start`, variables du `.env` ; `CLIENT_URL` = URL du frontend |
| Frontend | Vercel / Netlify | racine `frontend`, build `npm run build`, dossier `dist`, variables `VITE_API_URL` (URL du backend + `/api`) et `VITE_STRIPE_PUBLISHABLE_KEY` ; ajouter une règle de réécriture SPA vers `/index.html` |
| Webhook | Stripe Dashboard | endpoint `https://<backend>/api/payment/webhook`, événements `payment_intent.succeeded` et `payment_intent.payment_failed` |

## API

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/products` | liste des produits |
| GET/DELETE | `/api/cart` | consulter / vider le panier |
| POST | `/api/cart/items` | ajouter `{productId, quantity}` |
| PUT/DELETE | `/api/cart/items/:productId` | modifier la quantité / supprimer |
| POST | `/api/payment/create-intent` | crée la commande `pending` + PaymentIntent |
| POST | `/api/payment/webhook` | webhook Stripe |
| POST | `/api/payment/confirm/:orderId` | synchronise le statut avec Stripe |
| POST | `/api/auth/register`, `/api/auth/login` | JWT |
| GET | `/api/orders/mine`, `/api/orders/:id` | commandes |

## Retour d'expérience (à compléter)

_Difficultés rencontrées, solutions trouvées, améliorations possibles._
