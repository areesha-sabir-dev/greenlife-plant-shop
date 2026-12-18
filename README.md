# 🌿 GreenLife – Plant Shop

[![Tests](https://github.com/areesha-sabir-dev/greenlife-plant-shop/actions/workflows/tests.yml/badge.svg)](https://github.com/areesha-sabir-dev/greenlife-plant-shop/actions/workflows/tests.yml)

A full-stack **MERN** plant shop: browse 45 plants, fill a cart, place orders, and message the shop through a contact inbox that the admin answers from inside the site.

**🔗 Live demo:** https://greenlife-shop-nine.vercel.app — sign up with any email to try it.
API: https://greenlife-plant-shop.vercel.app

<img width="953" alt="signup" src="docs/screenshots/signup.webp" />
<img width="954" height="441" alt="welcome page" src="https://github.com/user-attachments/assets/6d3dcd48-be58-42cc-b5a0-b796b30aa1c4" />
<img width="959" height="443" alt="plants page" src="https://github.com/user-attachments/assets/ddfec10e-ba2a-401a-9b53-ce6fdd350645" />
<img width="949" height="443" alt="cart" src="https://github.com/user-attachments/assets/11f78ca8-1d78-468f-90ce-e2623c83ef94" />
<img width="954" height="442" alt="checkout" src="https://github.com/user-attachments/assets/9c536b10-af97-4c8e-919c-4a44ef301d28" />
<img width="952" height="439" alt="contact" src="https://github.com/user-attachments/assets/17569e30-c900-4687-a685-09d910ad9a86" />

<img width="300" alt="mobile view" src="docs/screenshots/mobile-view.jpg" />

## Features

- **Accounts:** sign up and log in; passwords are hashed (bcrypt) and sessions use JWT. Login, signup and the contact form are rate limited.
- **Catalogue:** 45 plants with photos, prices, descriptions and care tips.
- **Cart & checkout:** a separate cart for every user, quantity changes, and orders whose prices and totals are calculated on the server.
- **Contact inbox:** customers send messages and see the shop's replies on their Contact page, with a "new reply" badge in the navbar.
- **Admin Messages page:** All / Unread tabs, mark as read, reply in the site, reply by email, delete.
- **Responsive** layout for phones and desktops.

> Demo store: there are no real payments; placed orders are only saved.

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React 19, React Router 7, Axios, plain CSS |
| Backend | Node.js, Express 5, Mongoose 9, JWT, bcrypt, express-rate-limit |
| Database | MongoDB (Atlas in production) |
| Hosting | Vercel (website and API as two projects) |

## Run it locally

Express + MongoDB API in `server/`, React app in `client/client/`.

### Setup

1. Have MongoDB running on `127.0.0.1:27017` (or set `MONGO_URI`).
2. Install dependencies: `npm run install:all`
3. Server settings: copy `server/.env.example` to `server/.env` and set `JWT_SECRET` to a long random string.
4. Load the plant catalogue: `npm run seed`

### Start

In two terminals:

- `npm run server`: API on http://localhost:5000 (restarts on file changes)
- `npm run client`: React app on http://localhost:3000

To point the client at another API, copy `client/client/.env.example` to `client/client/.env` and set `REACT_APP_API_URL`.

### Useful scripts (run in `server/`)

- `npm run seed`: add or update the 45 plants. Plant ids stay the same, so carts and orders keep working.
- `npm run make-admin -- you@example.com`: make a user an admin (Messages page, adding plants).
- `npm run hash-passwords`: one-time fix for accounts created before passwords were hashed. Safe to rerun.

## API

Every route except signup, login and the plant list and details needs an `Authorization: Bearer <token>` header. The token comes from `/api/login`.

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/api/signup` | Create an account (`name`, `email`, `password` of 6+ characters with a letter and a number) |
| POST | `/api/login` | Returns `{ token, user }` |
| GET | `/api/me` | The logged-in user |
| GET | `/api/plants`, `/api/plants/:id` | The catalogue |
| POST | `/api/plants` | Add a plant (admins only) |
| GET/POST | `/api/cart` | Your cart; POST `{ plantId, quantity }` adds to it or raises the quantity |
| PATCH/DELETE | `/api/cart/:id` | Change a quantity (1–99) or remove an item |
| POST | `/api/orders` | Order everything in your cart; prices and total are calculated on the server |
| GET | `/api/orders` | Your past orders |
| POST | `/api/contact` | Send a message from the Contact page |
| GET | `/api/contact/mine` | Your messages and their replies |
| GET/PATCH/DELETE | `/api/admin/messages[/:id]` | Admins: read, mark read/unread, delete messages |
| POST | `/api/admin/messages/:id/reply` | Admins: reply to a message |

Login, signup and contact are rate limited (for example 10 failed logins per 15 minutes per network).

## Deploying to Vercel

Two Vercel projects from the same GitHub repository:

1. **Database:** in the API project on Vercel, open Storage and add MongoDB Atlas with the Free plan (no credit card). It sets `MONGODB_URI` for you, which the server reads. Load the plants into it once from your computer: in `server/`, run `npm run seed` with `MONGO_URI` set to that connection string.
2. **API project:** Root Directory `server`. Environment variables: `MONGODB_URI` (added by the Atlas integration; or set `MONGO_URI` yourself), `JWT_SECRET` (a new long random string), `CLIENT_ORIGIN` (the website's address, e.g. `https://your-shop.vercel.app`). Plant photos in `server/public/images` are served by Vercel at `/images/...`.
3. **Website project:** Root Directory `client/client`, framework Create React App. Environment variable `REACT_APP_API_URL` = the API project's address (no trailing slash). `vercel.json` makes page refreshes on routes like `/plant/123` work.
4. After both are live, set `CLIENT_ORIGIN` to the final website address and redeploy the API.
