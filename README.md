# Comsue Gaming — Steam-Inspired Digital Game Store

**Comsue Gaming** is a full-stack digital game storefront inspired by the **Steam Classic Dark** aesthetic (`#171a21`, `#1b2838`, `#66c0f4`, `#4c6b22`) modernized with **rounded cards, containers, modals, and pill controls (`14px–24px`)**. It features Thai storefront localization with THB (`฿`) pricing, user authentication, player profiles with avatar uploads, an SQLite-backed game catalog, **Stripe Checkout** integration, and a personal game library.

- **Live Demo:** https://web-final-f0xi.onrender.com

---

## Key Features

### 1. Authentication & Player Profile
- **Login-First Auth Gate:** Users must sign in or create an account before accessing the store.
- **Sign In & Registration:** Supports logging in with either username or email, show/hide eye toggles for both identifier and password inputs, and secure password hashing using Node.js `crypto.scryptSync`.
- **Forgot & Reset Password:** Two-step password reset flow with a 6-digit single-use verification code (10-minute expiration) stored in SQLite (`password_resets`).
- **Player Profile:** Update username, email, and password, and **upload/remove custom profile avatars** (auto-cropped and resized to `256×256` JPEG) synced live with the top navigation bar.

### 2. Steam-Inspired Storefront
- **Featured & Recommended Carousel:** Hero showcase with an interactive 2×2 screenshot grid that swaps the main preview on hover, just like Steam.
- **Special Offers:** Rounded Bento grid highlighting discounted titles with Steam-style green discount badges.
- **Browse by Category & Sidebar Filters:** Filter by genre (Action, RPG, Sci-Fi, Indie, Strategy, Racing, Co-op, Horror), price tier, wishlist, and real-time search.
- **Tabbed Catalog + Live Hover Preview:** Switch between *Top Sellers*, *New Releases*, *Specials*, *Free to Play*, and *Upcoming*, with a sticky right-hand preview panel updating on row hover.
- **17 Curated Titles:** Automatically seeded into SQLite (`games`) with custom 16:9 cover artwork in `public/games/`.

### 3. Cart, Stripe Checkout & Game Library
- **Game Detail Modal & Cart Drawer:** View screenshots, descriptions, minimum system requirements, manage wishlist items, and review cart savings.
- **Stripe Checkout:** Server-side authoritative pricing from SQLite, redirecting to Stripe Checkout (supports Credit/Debit Cards and PromptPay) and instant claiming for free games (`฿0`).
- **Payment Success Modal:** Displays order confirmation (`#CG-...`), payment method, timestamp, purchased titles, and direct navigation to the user's library.
- **My Library & Order History:** Browse owned games with search, prevent duplicate purchases, and view paid order receipts.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, CSS Custom Properties, Bootstrap Icons
- **Backend:** Node.js, Express 5
- **Database:** SQLite (`better-sqlite3`) — 6 tables (`users`, `password_resets`, `games`, `orders`, `order_items`, `user_library`)
- **Payments:** Stripe Node SDK (`stripe`) — Stripe Checkout Sessions
- **Linting:** Oxlint

---

## Project Structure

```text
gamingweb/
├── .gitignore
├── README.md
└── web_final/
    ├── server.js                 # Express API, Stripe Checkout & production static server
    ├── vite.config.js            # Vite config with /api proxy to port 3000
    ├── .env.example              # Environment variable template
    ├── scripts/
    │   └── dev-all.js            # Runs Frontend + Backend concurrently in one terminal
    ├── database/
    │   ├── db.js                 # SQLite schema initialization & safe migrations
    │   └── gamesRepo.js          # Seeds catalog data from src/data/games.js into SQLite
    ├── public/games/             # 16:9 game cover artwork
    └── src/
        ├── App.jsx / App.css     # Main state, view switching & rounded Steam styling
        ├── data/games.js         # Game catalog seed data & THB price helpers
        ├── utils/auth.js         # Client helpers for Auth & Profile APIs
        └── components/           # AuthGate, GlobalHeader, FeaturedCarousel, LibraryView, Profile, etc.
```

---

## Local Setup

### 1. Install Dependencies
```bash
cd web_final
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and add your Stripe Test Secret Key (`sk_test_...`):

```bash
cp .env.example .env
```

```env
STRIPE_SECRET_KEY=sk_test_your_test_secret_key
CLIENT_URL=http://localhost:5173
PORT=3000
```

### 3. Run Development Servers (Frontend + Backend)
```bash
npm run dev:all
```

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000

*(Or run separately using `npm run server` and `npm run dev`.)*

### Other Useful Commands
```bash
npm run lint    # Run Oxlint checks
npm run build   # Build production assets into dist/
npm start       # Run production server (Express serving /api and dist/)
```

---

## Demo Credentials & Test Card

- **Default Demo Account (auto-seeded into SQLite):**
  - **Username:** `Player_TH` (or email `player@comsue.gg`)
  - **Password:** `password123`
- **Stripe Test Card (Test Mode):**
  - **Card Number:** `4242 4242 4242 4242`
  - **Expiry:** Any future date (e.g., `12/28`)
  - **CVC:** `123`

---

## API Endpoints Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/games`, `/api/games/:id` | Fetch all games or a single game from SQLite |
| `POST` | `/api/register`, `/api/login` | Register a new account or sign in |
| `POST` | `/api/forgot-password`, `/api/reset-password` | Request a 6-digit reset code and update password |
| `PUT` | `/api/profile/:id/username`, `/email`, `/password`, `/avatar` | Update profile fields and avatar image |
| `POST` | `/api/checkout/create-session` | Create a Stripe Checkout Session or claim free games |
| `POST` | `/api/checkout/verify-session` | Verify Stripe payment and add games to `user_library` |
| `GET` | `/api/library/:userId` | Fetch owned games and paid order history |

---

## Deployment on Render

1. Create a new **Web Service** on Render connected to this GitHub repository.
2. Configure the service settings:
   - **Root Directory:** `web_final`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
3. Add the following **Environment Variables**:
   - `STRIPE_SECRET_KEY` = `sk_test_...`
   - `CLIENT_URL` = `https://<your-service>.onrender.com`
