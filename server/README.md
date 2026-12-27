# ArticOcean API

REST API for ArticOcean, a website for writing, reading and discussing articles.

**Built with:** Node.js 24, Express 5, PostgreSQL 17, Sequelize, Zod, JWT, Swagger, Docker

[Try it live](https://api.articocean.bunnaroth.com/api/docs)

## Features

- **Accounts:** hashed passwords, token login, Google sign in, email confirmation and password reset with a 6 digit code
- **Articles:** drafts, tags, search, and public, unlisted or private
- **Feeds:** latest, trending and following, made for infinite scrolling
- **Community:** likes, bookmarks, follows, comments with replies, and notifications
- **Safety:** blocking, reports, an admin role, and limits on repeated tries
- **Previews:** article links show their title and picture on social apps

## Decisions

| Problem | What we did | Why |
| --- | --- | --- |
| A 6 digit code has only a million options | Codes are hashed with a server secret, last 10 minutes and allow 5 tries | Someone who reads the database still can't work out the codes |
| Guesses sent at the same moment can slip past a limit | The try is counted in the database before the code is compared | The limit holds, and a test covers it |
| Password reset can reveal who has an account | The answer is the same for every email, and is sent before the email is | Neither the words nor the speed give it away |
| Someone can sign up with another person's email | When the real owner uses Google, the unconfirmed password stops working | The stranger loses access. This only happens when Google really controls that address |
| Login tokens can't be taken back | Each user has a token version, checked on every request | A password reset signs out every device |
| New articles shift page numbers while people scroll | The next page starts after the last article seen, not at a number | Nothing repeats in the latest feed. Trending still uses page numbers |
| Lists can run one query per article | Likes, tags and follows are loaded for the whole page at once | 2 or 25 articles use the same number of queries. A test checks this |
| Liking twice at once could count twice | Unique indexes in the database | The rule holds even when the code is wrong |
| The host checks `/health` every few seconds | It doesn't touch the database | The free database can sleep |

**What we'd improve next:** login tokens are kept in the browser's `localStorage`. An `httpOnly` cookie would be safer against harmful scripts. The request limits are kept in memory, so more than one server would need Redis.

## Database

```mermaid
erDiagram
  Users ||--o{ Articles : writes
  Users ||--o{ Comments : writes
  Articles ||--o{ Comments : has
  Comments |o--o{ Comments : "replies to"
  Articles ||--o{ ArticleTags : has
  Tags ||--o{ ArticleTags : has
  Users ||--o{ Likes : gives
  Articles ||--o{ Likes : gets
  Users ||--o{ Bookmarks : saves
  Articles ||--o{ Bookmarks : "saved in"
  Users ||--o{ Follows : follows
  Users ||--o{ Blocks : blocks
  Users ||--o{ Reports : sends
  Users ||--o{ Notifications : receives
  Users ||--o{ EmailCodes : "gets by email"
```

## Run with Docker

You only need [Docker Desktop](https://www.docker.com/products/docker-desktop/). The database and its tables are created for you. In the project's main folder:

```powershell
# Windows PowerShell
$env:JWT_SECRET = "a-long-random-string"
docker compose up --build
```

```bash
# macOS or Linux
JWT_SECRET=a-long-random-string docker compose up --build
```

Press `Ctrl + C` to stop. Your data is kept for next time. `docker compose down -v` deletes it.

## Run without Docker

You need Node.js 24 and PostgreSQL 17.

**1. Create an empty database** in pgAdmin, or with:

```bash
psql -U postgres -c "CREATE DATABASE articocean"
```

**2. Add your settings.** In `server/`, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Then fill in:

| Setting | Value |
| --- | --- |
| `DB_HOST`, `DB_PORT` | `localhost` and `5432` |
| `DB_NAME` | `articocean` |
| `DB_USER`, `DB_PASS` | Your PostgreSQL user and password |
| `JWT_SECRET` | A long random string. `.env.example` shows how to make one |
| `CLOUDINARY_*` | Keys from your Cloudinary account, needed for image uploads |
| `RESEND_API_KEY` | Leave empty. Codes are then printed in the terminal instead of emailed |
| `GOOGLE_CLIENT_ID` | Only needed for Google sign in |

**3. Create the tables and start the server:**

```bash
npm install
npm run migrate
npm run dev
```

Run `npm run migrate` again whenever new files appear in `migrations`.

## Check that it works

- http://localhost:4000/health shows `{"status":"ok"}` when the API runs
- http://localhost:4000/health/database also checks the database
- http://localhost:4000/api/docs has every route, and you can try them there

| Problem | Fix |
| --- | --- |
| `password authentication failed` or `28P01` | Check `DB_USER` and `DB_PASS` |
| `database "articocean" does not exist` or `3D000` | Do step 1 |
| `ECONNREFUSED` | Start PostgreSQL, and check `DB_HOST` and `DB_PORT` |
| `The database is not up to date` | Run `npm run migrate` |

## Deploy

Every push runs the tests on GitHub. When a change reaches `main` and the tests pass, [Render](https://render.com) deploys it using `render.yaml`.

To set it up, create an empty PostgreSQL database online, then choose **New > Blueprint** in Render and pick this repository. It asks for the values it needs.

Any other host works too if it can build `server/Dockerfile`. Tables are created and updated when the server starts. Set the values from `.env.example` in the host's settings, and check these:

| Setting | Value online |
| --- | --- |
| `CORS_ORIGINS` | Your website's address |
| `DB_SSL` | `true` if the database requires SSL |
| `TRUST_PROXY` | Number of proxies in front of the API: `3` on Render. If it is wrong, the login limit can block everyone or be avoided |
| `WEBSITE_URL` | Your website's address, used in link previews |
| `RESEND_API_KEY`, `MAIL_FROM` | From resend.com, with your domain confirmed there. Without them, password reset answers `503` |
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud. Without it, Google sign in answers `503` |

Render's free plan sleeps after 15 minutes. To keep it awake, have cron-job.org open `/health` every 10 minutes. Don't use `/health/database` for this: it keeps Neon awake too and uses up its free hours.

To make someone an admin, who can review reports, run this in the database:

```sql
UPDATE "Users" SET "isAdmin" = true WHERE username = 'your_username';
```

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the server and restarts it when code changes |
| `npm start` | Starts the server |
| `npm test` | Runs the tests on a temporary PostgreSQL database, with nothing to set up |
| `npm run migrate` | Updates the database to the newest version |
| `npm run migrate:undo` | Undoes the last migration. Undoing the first one deletes every table and its data |

## Folders

| Folder | What is inside |
| --- | --- |
| `src/routes` | Which address runs which checks and controller |
| `src/validation` | Rules for incoming data |
| `src/middlewares` | Login, input checks, login limit and errors |
| `src/controllers` | What each route does |
| `src/services` | Work shared by controllers: lists, emails, codes, Google, notifications |
| `src/models` | Database tables and how they connect |
| `migrations` | Changes to the database, in order |
| `tests` | API tests |
