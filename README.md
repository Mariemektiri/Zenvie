# ZenVie

**A marketplace for holistic wellness services.** Clients find and book certified practitioners
for yoga, meditation, nutrition, emotional well-being, better sleep and therapeutic massage.
Practitioners publish their services, follow their bookings and earnings on a dashboard, and chat
with clients in real time.

![ZenVie home page](docs/screenshots/home.png)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo data and accounts](#demo-data-and-accounts)
- [Try it yourself](#try-it-yourself)
- [Configuration](#configuration)
- [Project structure](#project-structure)
- [API reference](#api-reference)
- [Scripts](#scripts)
- [Notes](#notes)

## Features

**For everyone**
- Home page with search, wellness categories, latest services and testimonials
- Explore page with category filters, text search, price range and sorting (best selling, newest, top rated, price)
- Service pages with a photo gallery, package details, practitioner card and reviews
- Responsive design with a mobile menu

**For clients**
- Sign up, log in and log out (sessions in a secure httpOnly cookie)
- Book and pay for a service with Stripe (optional; see [Configuration](#configuration))
- Order history
- Contact a practitioner and chat in real time (Socket.IO), with unread indicators
- Leave a 1–5 star review on a service, once per service
- Delete your account and all of your data

**For practitioners**
- Register as a practitioner with certification details and a certificate upload (image or PDF)
- **Dashboard** after login: earnings, bookings, average rating, active services, unread
  messages, recent bookings and top services
- Create, edit and delete services with photo uploads
- "My services" table with sales and ratings
- Practitioners can also book other practitioners' services as a client

**Under the hood**
- Images are stored on local disk (`backend/uploads/`), so no cloud account is needed
- Input validation and clear JSON error messages
- Owners-only checks on every write (services, reviews, conversations, messages)
- Deleting an account cascades to the user's services, reviews, conversations and messages
- One command to install and one command to run everything

## Screenshots

### Home

| Desktop | Mobile |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Home on mobile](docs/screenshots/mobile-home.png) |

<details>
<summary>Full home page</summary>

![Full home page](docs/screenshots/home-full.png)

</details>

### Explore services

| All services | Filtered by category, sorted by rating |
| --- | --- |
| ![Explore](docs/screenshots/explore.png) | ![Explore filtered](docs/screenshots/explore-filtered.png) |

### Service page

| Desktop | Mobile |
| --- | --- |
| ![Service](docs/screenshots/service.png) | ![Service on mobile](docs/screenshots/mobile-service.png) |

<details>
<summary>Full service page with reviews</summary>

![Full service page](docs/screenshots/service-full.png)

</details>

### Sign in and registration

| Sign in | Register as a practitioner |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Register](docs/screenshots/register-practitioner.png) |

### Practitioner dashboard

![Practitioner dashboard](docs/screenshots/dashboard.png)

| My services | Create a service |
| --- | --- |
| ![My services](docs/screenshots/my-services.png) | ![New service](docs/screenshots/new-service.png) |

| Account menu | Dashboard on mobile |
| --- | --- |
| ![Account menu](docs/screenshots/user-menu.png) | ![Dashboard on mobile](docs/screenshots/mobile-dashboard.png) |

### Orders and messages

| Orders | Inbox |
| --- | --- |
| ![Orders](docs/screenshots/orders.png) | ![Messages](docs/screenshots/messages.png) |

![Live chat](docs/screenshots/chat.png)

### Mobile menu

<img src="docs/screenshots/mobile-menu.png" alt="Mobile menu" width="300">

## Tech stack

| Part | Technologies |
| --- | --- |
| Frontend (`frontend/`) | React 18, Vite 5, React Router 6, TanStack Query 5, Sass, react-icons, socket.io-client, Stripe Elements, Moment |
| Backend (`backend/`) | Node.js, Express 4, MongoDB with Mongoose, Socket.IO, JSON Web Tokens, bcryptjs, Multer, Stripe |
| Tooling | concurrently (runs both apps), nodemon, ESLint |

## Getting started

### Requirements

- **Node.js 18 or newer**
- **MongoDB** running on `mongodb://127.0.0.1:27017`. Install
  [MongoDB Community](https://www.mongodb.com/try/download/community) or use Docker:
  `docker run -d -p 27017:27017 mongo`

### Install and run

```bash
git clone <this-repository-url>
cd <repository-folder>
npm install      # installs the root, backend and frontend dependencies
npm run seed     # optional: loads demo practitioners, services, reviews and chats
npm run dev      # starts the API (port 8000) and the website (port 5173)
```

Open http://localhost:5173. If port 5173 is busy, Vite uses the next free port and prints it.

No configuration is needed for local development. On first start the API creates the default
categories in the database. The website talks to the API through the Vite proxy (`/api`,
`/uploads` and `/socket.io`).

## Demo data and accounts

```bash
npm run seed
```

This loads 8 practitioners, 4 clients, 21 services with photos, 19 reviews, 12 completed orders
and 3 conversations. Every demo account uses the password **`secret1`**.

| Username | Role | Good for |
| --- | --- | --- |
| `maya.lune` | Practitioner (yoga, meditation) | Dashboard with bookings, reviews and a chat |
| `theo.rivers` | Practitioner (sleep, nutrition) | Dashboard |
| `amara.nutrition`, `lucas.bernard`, `sofia.marin`, `nina.kowalska`, `omar.haddad`, `mei.lin` | Practitioners | Browsing their services |
| `lea` | Client | Orders and a conversation with maya.lune |
| `karim` | Client | Orders and a conversation with theo.rivers |
| `julia` | Client (no profile photo) | Conversation with nina.kowalska |
| `sam.green` | Client | Orders |

Running the seed again replaces the demo data. It never touches real accounts (demo accounts use
`@demo.zenvie` emails). The demo photos are free photos from [Pexels](https://www.pexels.com),
stored in `backend/seed/images/`.

## Try it yourself

1. **As a visitor:** open the home page, search for "yoga", filter by a category and open a service.
2. **As a practitioner:** log in as `maya.lune`. You land on the dashboard. Open
   *New service*, fill in the form, add a photo and publish. It appears in *My services* and on
   the Explore page.
3. **As a client:** in a private window, log in as `lea`. Open one of Maya's services and click
   *Contact*, then send a message. In Maya's window the message arrives live, and the dashboard
   shows it as unread.
4. **Reviews:** as `lea`, leave a review on a service you booked. The rating updates on the
   service and on the practitioner's dashboard.
5. **Account deletion:** register a new account, then use *Delete account* in the account menu.

## Configuration

Everything works without configuration. To change the defaults, copy `backend/.env.example` to
`backend/.env` and `frontend/.env.example` to `frontend/.env`.

| Setting | Where | Default | What it does |
| --- | --- | --- | --- |
| `MONGO` | backend | `mongodb://127.0.0.1:27017/zenvie` | MongoDB connection string |
| `JWT_KEY` | backend | a development key (with a warning) | Secret used to sign sessions. **Set it in production.** |
| `PORT` | backend | `8000` | API port |
| `STRIPE` | backend | empty | Stripe secret key (`sk_test_...`) to enable payments |
| `ADMIN_KEY` | backend | empty (admin endpoints disabled) | Enables the admin endpoints |
| `VITE_STRIPE_PUBLISHABLE_KEY` | frontend | empty | Stripe publishable key (`pk_test_...`) from the same account |
| `BACKEND_URL` | frontend | `http://localhost:8000` | Where the Vite dev server proxies API calls |
| `VITE_API_URL` | frontend | `/api` | API base URL used by the website |

Without Stripe keys everything works except checkout, which shows a message explaining how to
enable it.

### Image uploads

Uploaded files (service photos, profile pictures, certificates) are saved in `backend/uploads/`
and served at `/uploads/...`. Allowed types: JPG, PNG, WebP, GIF and PDF, up to 10 MB. The folder
is git-ignored; delete it to start fresh.

## Project structure

```
.
├── package.json            # root scripts: install, dev, seed, build
├── docs/screenshots/       # images used in this README
├── backend/
│   ├── server.js           # Express app, routes, Socket.IO, MongoDB connection
│   ├── config.js           # settings with local defaults
│   ├── socket.js           # authenticated real-time chat rooms
│   ├── controllers/        # route logic
│   ├── models/             # Mongoose schemas (User, Gig, Order, Review, Conversation, Message, Category)
│   ├── routes/             # Express routers
│   ├── middleware/         # JWT auth, admin key, error handler
│   ├── seed/               # demo data script and photos
│   └── uploads/            # uploaded files (git-ignored)
└── frontend/
    ├── vite.config.js      # dev server and API proxy
    └── src/
        ├── App.jsx         # routes
        ├── pages/          # home, gigs, gig, dashboard, myGigs, add, updateGig, orders,
        │                   # messages, message, pay, success, login, register, notFound
        ├── components/     # navbar, footer, cards, gallery, forms, reviews, status
        ├── hooks/          # categories and users queries
        ├── utils/          # API client, auth state, formatting, uploads, socket
        └── styles/         # design tokens and shared styles
```

## API reference

All endpoints are under `/api`. "Auth" means the user must be logged in (session cookie).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | – | Create an account (practitioners include certification details) |
| POST | `/auth/login` | – | Log in and set the session cookie |
| POST | `/auth/logout` | – | Clear the session cookie |
| GET | `/auth/me` | Auth | Current user |
| POST | `/auth/become-seller` | Auth | Switch a certified user to practitioner |
| POST | `/auth/approve-therapist/:userId` | Admin key | Mark a practitioner as certified |
| GET | `/users/:id` | – | Public profile |
| DELETE | `/users/:id` | Auth (self) | Delete your account and your data |
| GET | `/gigs` | – | List services. Query: `cat`, `search`, `min`, `max`, `sort`, `userId` |
| GET | `/gigs/categories` | – | Categories that have services |
| GET | `/gigs/single/:id` | – | One service |
| POST | `/gigs` | Practitioner | Create a service |
| PUT | `/gigs/:id` | Owner | Update a service |
| DELETE | `/gigs/:id` | Owner | Delete a service and its reviews |
| GET | `/reviews/:gigId` | – | Reviews of a service |
| POST | `/reviews` | Auth | Add a review (not on your own service, once per service) |
| DELETE | `/reviews/:id` | Owner | Delete your review |
| GET | `/orders` | Auth | Your completed orders (bought and sold) |
| POST | `/orders/create-payment-intent/:id` | Auth | Start a Stripe payment |
| PUT | `/orders` | Auth | Confirm a payment |
| GET | `/conversations` | Auth | Your conversations |
| POST | `/conversations` | Auth | Open (or reuse) a conversation |
| GET | `/conversations/single/:id` | Member | One conversation |
| PUT | `/conversations/:id` | Member | Mark as read |
| GET | `/messages/:id` | Member | Messages of a conversation |
| POST | `/messages` | Member | Send a message (also pushed live over Socket.IO) |
| GET | `/categories` | – | All categories |
| POST | `/categories` | Admin key | Add a category |
| POST | `/upload` | – | Upload a file (field `file`), returns `{ url }` |
| GET | `/health` | – | Health check |

Admin endpoints need `ADMIN_KEY` set on the server and the same value in the `x-admin-key`
header.

## Scripts

Run from the project root:

| Command | Description |
| --- | --- |
| `npm install` | Install all dependencies (root, backend, frontend) |
| `npm run dev` | API with auto-reload and the Vite dev server |
| `npm run seed` | Load or reset the demo data |
| `npm run build` | Production build of the website into `frontend/dist` |
| `npm start` | API without auto-reload, plus the website |
| `npm run dev --prefix backend` | API only |
| `npm run dev --prefix frontend` | Website only |

## Notes

- The testimonials on the home page are sample content.
- Demo photos come from Pexels and are free to use.
