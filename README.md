# Puffberry Isle

A small, original island adventure for a real to-do list. Quests are tasks. Finishing one earns stars, a heart, and sometimes a pearl, a mystery box, or a sticker. The puffpup, the villagers, and the islands are original. Nothing here is Sanrio or Nintendo.

It is a static site. Saves live in the browser (`localStorage`). There is no account and no server.

The first visit offers the name **Sophia**, the island **Cloudberry Cove**, and the quest giver **Clay**. All three are editable. Clay writes quests at `#/giver` and sends Sophia the link. She opens it, taps accept, and the quests land in her mailbox.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. On a phone on the same network, use the network address Vite prints.

```bash
npm test
npm run build
npm run preview
```

`npm run build` writes the site to `dist/`.

## Deploy

The address is [https://williamclay8.github.io/puffberry-isle/](https://williamclay8.github.io/puffberry-isle/). Clay’s desk is [https://williamclay8.github.io/puffberry-isle/#/giver](https://williamclay8.github.io/puffberry-isle/#/giver).

A push to `main` runs `.github/workflows/pages.yml`, which builds with `VITE_BASE=/puffberry-isle/`. When GitHub Pages is set to deploy with Actions, that workflow publishes the site. Until that setting exists, the same build is pushed to the `gh-pages` branch (with a `.nojekyll` file). Turn the site on once at [the Pages settings](https://github.com/williamclay8/puffberry-isle/settings/pages): Build and deployment, Source **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**, then Save. Choosing **GitHub Actions** instead also works; re-run “Deploy GitHub Pages” after saving.

The island clock uses the phone’s local time and time zone.

Upload the contents of `dist/` to any other static host. Routes are hashes (`#/quests`, `#/giver`), so the host does not need a single-page rewrite. Asset URLs, the manifest `start_url` and `scope`, and the service worker are relative, so the same `dist/` works at the site root or in a subfolder such as `https://example.com/play/isle/`.

Share links are built from the page the game is actually open on. Do not hardcode a host.

Leave `VITE_BASE` unset. The default base is `./`. Set `VITE_BASE` only if a host requires a specific absolute prefix, then rebuild:

```bash
VITE_BASE=/play/isle/ npm run build
```

### What a host needs from you

No API keys, database, or environment variables. You need a free account on the host, and HTTPS (every option below provides it).

- **Netlify Drop.** Sign in at [app.netlify.com/drop](https://app.netlify.com/drop) and drag the `dist` folder onto the page. Netlify gives you an `https://….netlify.app` URL.
- **Cloudflare Pages.** Sign in, create a project, connect this repo or upload `dist`. Build command `npm run build`, output directory `dist`.
- **GitHub Pages.** Put this repo on GitHub (public, or private with Pages enabled). Use a Pages workflow with `npm run build` and publish `dist`, or upload the contents of `dist` to the publishing branch. A project site is served under `/repo-name/`, which this build supports.
- **Vercel.** Sign in, import the repo, framework Vite, output `dist`.
- **A folder on a site you already have.** Copy the contents of `dist` into that folder, for example `public/play/isle/`.

### Home screen

Open the https URL in the phone browser, then add it to the home screen.

- iPhone: Safari → Share → Add to Home Screen. Do this before playing, or play in the installed icon from the start. An iPhone home-screen app keeps a separate save from the Safari tab.
- Android: Chrome will offer Install in Settings, or use the browser menu → Install app / Add to Home screen.

The installed icon opens the folder the site was served from, including a subpath.

## Clay’s quest desk

On the phone or computer that should send quests, open `#/giver` (also linked from Settings). Write one or several quests, then copy the link and send it to Sophia. She accepts it once. The same link will not import twice. Letters in the mailbox are signed with the name on the desk, **Clay** unless you change it.

Settings also exports and imports the whole save as JSON, which is the way to move a game from one browser to another.
