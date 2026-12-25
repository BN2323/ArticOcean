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

## Run it

With Docker, from the project's main folder:

```bash
JWT_SECRET=your-long-random-string docker compose up --build
```

Without Docker you need Node.js 24 and PostgreSQL. Create an empty database, then in `server/`:

```bash
cp .env.example .env   # fill in your values
npm install
npm run migrate
npm run dev
```

The API runs on http://localhost:4000, and its documentation is at http://localhost:4000/api/docs.

## Deploy

Use a host that can build `server/Dockerfile`. Tables are created and updated when the server starts. Set the values from `.env.example` in the host's settings, and check these:

| Setting | Value online |
| --- | --- |
| `CORS_ORIGINS` | Your website's address |
| `DB_SSL` | `true` if the database requires SSL |
| `TRUST_PROXY` | Number of proxies in front of the API, usually `1` |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the server and restarts it when code changes |
| `npm start` | Starts the server |
| `npm test` | Runs the tests on a temporary PostgreSQL database, with nothing to set up |
| `npm run migrate` | Updates the database to the newest version |
| `npm run migrate:undo` | Undoes the last migration |

## Folders

| Folder | What is inside |
| --- | --- |
| `src/routes` | Which address runs which checks and controller |
| `src/validation` | Rules for incoming data |
| `src/middlewares` | Login, input checks, login limit and errors |
| `src/controllers` | What each route does |
| `src/services` | Article lists shared by several controllers |
| `src/models` | Database tables and how they connect |
| `migrations` | Changes to the database, in order |
| `tests` | API tests |
