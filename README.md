# Python Learning (static site)
Pre-rendered lessons (best for SEO) + Pyodide playground + IndexedDB progress. No backend, no npm dependencies.
Live URL: https://puneetsaini-me.github.io/alearningsite/

## Build locally
1. Edit `data/curriculum.json` (site URL, lessons, optional `booking_url`).
2. `node scripts/build.mjs` (or `npm run build`) writes the site to `dist/`.
3. Preview: `npx serve dist` and open the printed address. Do not double-click the HTML files; ES modules and Pyodide need a web origin.

## Deploy with GitHub Actions
1. Create a repo named `alearningsite` and push this project to `main`.
2. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml` (Node 22), which builds and publishes `dist/`. You can also run it from the Actions tab.
4. Google ignores `robots.txt` on a project-page URL, so submit `https://puneetsaini-me.github.io/alearningsite/sitemap.xml` in Search Console.

Not done yet: Firebase login, projects page, progress import, input() in the browser runner, longer weekly tests.
