# Campus Lost and Found Portal

A full-stack web app where students can report lost or found items on campus, search listings, submit claims and track them. Admins can manage all listings and claims and see basic statistics.

**Live URL:** https://campus-lost-and-found-q4iv.onrender.com

**GitHub:** https://github.com/jazzmitha/Campus-lost-and-found

## Tech Stack

| Part | Technology |
|------|------------|
| Frontend | HTML5, CSS3, JavaScript (ES6 modules, Fetch API, async/await) |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT tokens + bcrypt password hashing |
| API testing | Postman |

## Features

- **Home page**: recently reported items, with keyword search and filters for category, location (campus building) and type (lost/found)
- **Authentication**: register, login, logout, protected pages and APIs
- **Report items**: form with item name, category, description, location, date and an optional image
- **Claims**: users claim an item; the item's owner or an admin approves or rejects the claim
- **User dashboard**: edit, delete or mark your own listings as returned; review claims on your items; track your own claims
- **Admin dashboard**: statistics, change any item's status, delete listings, approve or reject any claim
- **Custom feature: date sorting**: sort listings newest-first or oldest-first by the date the item was lost or found

## Project Structure

```
server.js            Express app: middleware, routes, error handler, DB connection
seed.js              Adds 12 sample items, 3 users and 2 claims
models/              Mongoose schemas: User, Item, Claim
middleware/auth.js   protect (JWT check) and adminOnly middleware
routes/              auth.js, items.js, claims.js, admin.js (REST APIs)
public/              Frontend pages (HTML), css/style.css, js/ (one module per page + common.js)
postman/             Postman collection with 19 API tests
```

## Run Locally

1. Install Node.js (v18+) and get a MongoDB connection string (free MongoDB Atlas cluster or local MongoDB).
2. Install the packages:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
4. Add the sample data:
   ```
   npm run seed
   ```
5. Start the server:
   ```
   npm start
   ```
6. Open http://localhost:3000

### Sample logins (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@campus.edu | admin123 |
| User | ravi@campus.edu | ravi123 |
| User | priya@campus.edu | priya123 |

## REST API

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Create an account |
| POST | /api/auth/login | Public | Log in and get a token |
| GET | /api/auth/me | User | Get the logged-in user |
| GET | /api/items | Public | List items (`search`, `category`, `location`, `type`, `status`, `sort=newest/oldest`) |
| GET | /api/items/:id | Public | Get one item |
| GET | /api/items/mine | User | Get my listings |
| POST | /api/items | User | Report an item |
| PUT | /api/items/:id | Owner/Admin | Update an item or its status |
| DELETE | /api/items/:id | Owner/Admin | Delete an item |
| POST | /api/claims | User | Submit a claim |
| GET | /api/claims/mine | User | Claims I made |
| GET | /api/claims/received | User | Claims on my items |
| PUT | /api/claims/:id | Owner/Admin | Approve or reject a claim |
| GET | /api/admin/stats | Admin | Dashboard statistics |
| GET | /api/admin/claims | Admin | All claims |

Protected routes need the header `Authorization: Bearer <token>`.

## API Testing (Postman)

1. Import `postman/LostFound.postman_collection.json` into Postman.
2. Run `npm run seed`, then start the server.
3. Run the collection with the Collection Runner. The 19 requests cover successful requests, invalid input, getting and updating items, submitting claims, unauthorized access (401) and forbidden access (403).
4. To test the live app, change the `baseUrl` collection variable to your deployed URL.

## Deployment (Render + MongooDB Atlas)

1. Create a free MongoDB Atlas cluster, add a database user, allow network access from `0.0.0.0/0`, and copy the connection string.
2. Push this project to GitHub.
3. On Render, create a **New Web Service** from the repo:
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `MONGO_URI`, `JWT_SECRET`
4. Run `npm run seed` once on your own computer with the Atlas `MONGO_URI` in `.env` to add the sample data.

## AI Assistance Disclosure

Parts of this project were developed with help from an AI assistant (Claude). I have reviewed, tested and understood all of the code.
