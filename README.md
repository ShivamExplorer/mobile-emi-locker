# Mobile EMI Locker — React + Tailwind migration

## Run in VS Code
Install Node.js 20 or 22. Extract ZIP and open this folder in VS Code.
```sh
npm install
npm run dev
```
Open the localhost URL printed by Vite. `npm run build` creates `dist/`; configure hosting to serve index.html for clean page URLs.

## Migration scope
29 root-level public PHP template pages converted to React-rendered element trees in src/pages, with shared Header and Footer. Original image/font assets, SEO metadata, stylesheet links and selected visual scripts retained. Tailwind is configured; legacy Bootstrap and custom CSS are still required for visual parity. This is a transitional migration, not a full Tailwind-only refactor. Some old/test page templates are included for reference.

## Not migrated / limitations
PHP admin/login, separate archived websites, database configuration, server-side search/blog-details, payment endpoints, mail and enquiry handlers were not converted. No database dump was present. Forms deliberately do not send data; implement authenticated server APIs before enabling them. Server secrets and PHP backup archives are excluded. Legacy scripts and all routes require browser QA; some original links point to live external pages. No npm build or browser verification was performed in this environment. Preserve production SEO via prerendering or SSR and validate canonical tags/sitemap before deployment.


## Styling repair
Original inline CSS restored for all 29 page records in source order, including shared PHP include styles. Legacy CSS retained for visual compatibility. Browser and build testing not performed; backend remains unconnected.
