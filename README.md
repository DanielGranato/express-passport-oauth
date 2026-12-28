# Express Passport OAuth

Authentication app with Express, Passport and MongoDB. Users can sign up with email and password or log in with their GitHub account, and sessions are stored in the database.

## Features

- Sign-up and login with email and password, hashed with bcrypt
- Login with GitHub through OAuth 2.0
- Sessions stored in MongoDB, so users stay logged in when the server restarts
- Members area available only to logged-in users
- Logout that destroys the session on the server
- Server-rendered pages with EJS

## Tech stack

Node.js · Express · Passport · MongoDB (native driver) · express-session · bcrypt · EJS · Docker (local database)

## How it works

Both login methods end in the same place: a session on the server and a cookie in the browser.

```
Email and password → check the bcrypt hash → create session ─┐
                                                             ├→ /members
GitHub → authorize → /auth/github/callback → create session ─┘
```

- The browser stores only a signed cookie with the session ID. The session itself is stored in the `sessions` collection.
- The `checkAuth` middleware protects `/members`. It accepts either type of login and redirects everyone else to the login page.

## Getting started

**Requirements:** Node.js 18+, Docker (or another MongoDB instance) and a GitHub account.

### 1. Install

```bash
git clone https://github.com/DanielGranato/express-passport-oauth.git
cd express-passport-oauth
npm install
```

### 2. Create a GitHub OAuth app

In GitHub, go to **Settings → Developer settings → OAuth Apps** and register a new application with:

| Field | Value |
|---|---|
| Homepage URL | `http://localhost:3000/` |
| Redirect URI (callback URL) | `http://localhost:3000/auth/github/callback` |

Copy the client ID and generate a client secret.

### 3. Set the environment variables

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | App port. Keep `3000` for the GitHub login, because the callback URL uses it |
| `MONGO_URI` | MongoDB address |
| `SESSION_SECRET` | Long, random string used to sign the session cookie |
| `GITHUB_CLIENT_ID` | Client ID of your OAuth app |
| `GITHUB_CLIENT_SECRET` | Client secret of your OAuth app |

The app does not start without the session secret and the GitHub credentials.

To generate a session secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Run

```bash
docker compose up -d
npm run dev
```

Open `http://localhost:3000`.

> If port `27017` is already in use, change the first number in `docker-compose.yml` (for example, `27018:27017`) and use the same port in `MONGO_URI`.

## Routes

| Method | Route | Description | Access |
|---|---|---|---|
| `GET` | `/` | Login page | Public |
| `POST` | `/` | Log in with email and password | Public |
| `GET` | `/signup` | Sign-up page | Public |
| `POST` | `/signup` | Create an account | Public |
| `GET` | `/auth/github` | Start the GitHub login | Public |
| `GET` | `/auth/github/callback` | Return address used by GitHub | Public |
| `GET` | `/members` | Members area | Logged in |
| `GET` | `/logout` | End the session | Public |

## Project structure

```
├── controllers/          # Request handlers and the checkAuth middleware
├── models/               # User model
├── public/               # Styles and images
├── routes/               # Routes, session and Passport setup
├── util/
│   ├── database.js       # MongoDB connection
│   └── sessionStorage.js # Session store
├── views/                # EJS pages
├── app.js                # Entry point
└── passport-config.js    # GitHub strategy
```

## Next steps

- Save users who log in with GitHub to the database
- Add login with Google (the button is only a placeholder for now)

## About

Study project based on Alura's Node.js course on authentication with Passport and OAuth 2.0, starting from the [curso-node-oauth](https://github.com/alura-cursos/curso-node-oauth) repository.

Changes made beyond the course version:

- Secrets and database address moved to environment variables
- Duplicate email check on sign-up
- Error messages on the login and sign-up pages
- New session ID on each email login, to prevent session fixation
- Only the user's id, name and email are kept in the session, never the password hash
