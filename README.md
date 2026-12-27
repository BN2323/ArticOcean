<p align="center">
  <img src="client/public/logo.png" alt="ArticOcean" width="260">
</p>

# ArticOcean

ArticOcean is a place to write, read and talk about articles. We are two developers building it together, from the database to the last button.

[![Server](https://github.com/BN2323/ArticOcean/actions/workflows/server.yml/badge.svg?branch=main)](https://github.com/BN2323/ArticOcean/actions/workflows/server.yml)
[![Website](https://github.com/BN2323/ArticOcean/actions/workflows/client.yml/badge.svg?branch=main)](https://github.com/BN2323/ArticOcean/actions/workflows/client.yml)

**[Open the website](https://articocean.bunnaroth.com)** | [Try the API](https://api.articocean.bunnaroth.com/api/docs)

<p align="center">
  <img src="docs/feed.png" alt="The home feed on a computer" width="66%">
  <img src="docs/phone.png" alt="The home feed on a phone in dark mode" width="22.4%">
</p>

## Why we're building it

Most social apps are made for quick thoughts. We want a place for writing that deserves a few more minutes, and that still feels social: follow people, like what they write, and join the conversation under it.

## Who we are

| | Works on |
| --- | --- |
| **[VALY](https://github.com/sonnevaly)** | Frontend: the design and the website |
| **[Bunnaroth Tha](https://github.com/BN2323)** | Backend: the API, the database and hosting |

We started ArticOcean in July 2025.

## What you can do

- **Write** articles, with drafts that save as you type
- **Read** the latest and most liked articles, or only the people you follow
- **Find** articles by words, writers or tags
- **React** with likes and comments
- **Bookmark** articles for later
- **Choose** who can read each article: everyone, people with the link, or only you
- **Share** links that show the article's title and picture on social apps

The API can also reset passwords with an emailed code, sign in with Google, send notifications, thread replies, and block or report people. We're adding these to the website now.

<p align="center"><img src="docs/article.png" alt="Reading an article" width="80%"></p>

## How it's made

| Part | Folder | Built with | Runs on |
| --- | --- | --- | --- |
| Website | [`client/`](client/README.md) | React, Vite, Tailwind CSS, TanStack Query | Vercel |
| API | [`server/`](server/README.md) | Node.js, Express, Sequelize, Zod | Render, with Docker |
| Database | [`server/migrations/`](server/migrations) | PostgreSQL | Neon |

```mermaid
flowchart LR
  Browser --> Website[Website<br>Vercel]
  Browser -->|JSON and login token| API[API<br>Render]
  Browser -->|signed photo upload| Cloudinary
  Robots[Social app previews] --> Website
  Website -->|article previews| API
  API --> DB[(PostgreSQL<br>Neon)]
  API -->|codes by email| Resend
  API -->|checks sign in| Google
```

GitHub checks every push: API tests, database updates on a real PostgreSQL, and the website's lint and build.

The [API README](server/README.md#decisions) explains why we built it this way.

## Run it on your computer

You need Node.js 24 and [Docker](https://www.docker.com/products/docker-desktop/).

**1. Start the API and database,** in the main folder:

```bash
JWT_SECRET=a-long-random-string docker compose up --build
```

On Windows, follow the steps in the [API README](server/README.md).

**2. Start the website,** in a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:8080 and create an account.

Something not working? The [website](client/README.md) and [API](server/README.md) guides explain more.

## Tell us what you think

Found a problem or have an idea? [Open an issue](https://github.com/BN2323/ArticOcean/issues). We'd like to hear it.
