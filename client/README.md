# ArticOcean Website

The website for ArticOcean, a place to write, read and discuss articles. It uses the [ArticOcean API](../server/README.md).

**Built with:** React 18, Vite, Tailwind CSS, Radix UI (shadcn/ui), TanStack Query, React Router, Quill

## Features

- Home feed with latest, most liked and following
- Search, popular tags and popular writers
- Likes, bookmarks, shares and comments without leaving the feed
- Editor that saves drafts as you type and keeps a copy if the connection drops
- Profiles, follows and settings
- Light and dark mode, on phones, tablets and computers

## Run it

You need Node.js 24 and the API. To run the API on your computer, follow the [server guide](../server/README.md).

```bash
cd client
npm install
npm run dev
```

Open http://localhost:8080.

The website looks for the API at `http://localhost:4000/api`. To use another one, create `client/.env.local`, then restart:

```bash
VITE_API_BASE_URL=https://api.articocean.bunnaroth.com/api
```

That address is the live API, so anything you publish there is real.

Google sign in works without any setup. To use your own Google project, set `VITE_GOOGLE_CLIENT_ID`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the website and updates it as you edit |
| `npm run lint` | Checks the code for mistakes |
| `npm run build` | Makes the final version in `dist/` |
| `npm run preview` | Shows the final version on your computer |

GitHub runs lint and build on every push that changes `client/`.

## Folders

| Folder in `src/` | What's inside |
| --- | --- |
| `pages/` | One file per page |
| `components/` | Parts shared by pages |
| `components/ui/` | Basic parts from shadcn/ui, such as buttons and dialogs |
| `hooks/` | Shared behaviour. `use-draft.js` does all the article saving |
| `lib/` | Data and login: API requests, lists, session and drafts |
| `services/` | API calls that change something, such as liking or publishing |
| `utils/` | Small helpers for dates, image uploads and article data |

## Good to know

- **Page layout:** wrap new pages in `Column`. It adds the title, the menu and the white sheet.
- **Lists:** use `useArticles` for articles and `usePaged` for anything else the API sends in pages.
- **Forms:** use `Field` for a label, an input and a hint.
- **Colours:** they are set at the top of `src/index.css`, for light and dark mode.
- **Login:** the token is kept in `localStorage` and lasts 7 days. After that, people are asked to sign in again.
- **Pictures:** uploads only work when the API has Cloudinary keys.

## Put it online

Run `npm run build` and host the `dist/` folder.

- Set `VITE_API_BASE_URL` before building.
- Send every address to `index.html`, or refreshing a page such as `/article/1` will show "not found".
- Add the website's address to `CORS_ORIGINS` in the API's settings.
