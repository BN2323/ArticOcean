# ArticOcean API

REST API for ArticOcean, a website for writing, reading and discussing articles.

**Built with:** Node.js, Express 5, PostgreSQL, Sequelize, JWT, Zod, Cloudinary, Swagger, Docker

## Features

- Accounts with hashed passwords and token login, limited after 10 failed tries
- Public, unlisted and private articles, with likes, bookmarks, comments and follows
- Drafts, tags and search
- Feeds with infinite scrolling, sorted by latest or trending
- Checked input, cleaned article HTML and the same error format everywhere
- Database migrations and automated tests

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
