# Python Learning (static site)
Pre-rendered lessons (best for SEO) + Pyodide playground + IndexedDB progress. No backend.
1. Edit `data/curriculum.json`: set `site.url` to your real GitHub Pages or custom-domain URL, add lessons (same fields as the existing ones), optionally set `booking_url`.
2. `python3 scripts/build.py` writes the site to `dist/`.
3. Preview: `cd dist && python3 -m http.server 8000`, then open http://localhost:8000
4. Deploy `dist/` to GitHub Pages.
5. In Google Search Console: verify the site and submit `sitemap.xml`.
Not done yet: Firebase login, projects page, import, input(), lessons for days 5-30, weekly tests.

## Deploying with GitHub Actions
Live URL: https://puneetsaini-me.github.io/alearningsite/
1. Create a repo named `alearningsite` and push this project to the `main` branch.
2. In the repo go to Settings > Pages > Build and deployment > Source and choose **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which runs `python3 scripts/build.py` and publishes `dist/`. You can also run it manually from the Actions tab.
4. Note: Google only reads `robots.txt` at the root of a host, so on a project-page URL it is ignored. Submit `https://puneetsaini-me.github.io/alearningsite/sitemap.xml` in Search Console instead.
