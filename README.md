# PriveeClub

Responsive React + Vite + Tailwind prototype for PriveeClub, configured for Cloudflare Workers Static Assets.

## Deploy to Cloudflare

### Option A — GitHub-connected deployment (recommended)

1. Create a GitHub repository named `priveeclub`.
2. Upload the contents of this folder to the repository root (do not upload the outer containing folder).
3. In Cloudflare, open **Workers & Pages** and choose **Create application** → **Workers** → **Import a repository**.
4. Connect GitHub and select the `priveeclub` repository.
5. Use these build settings:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Root directory: `/`
6. Deploy. Cloudflare should publish the app at a `workers.dev` address.

The `wrangler.jsonc` file configures the built `dist/` folder as static assets and enables SPA fallback.

### Option B — Deploy from your computer

Install Node.js 18 or newer, then open a terminal in this folder and run:

```bash
npm install
npx wrangler login
npm run deploy
```

Follow the browser sign-in prompts. Wrangler will print the deployed URL.

## Local preview

```bash
npm install
npm run dev
```

## Brand assets\n\n- `public/favicon.svg` contains the gold P monogram favicon.\n- Brand line: **PRIVEE CLUB**.\n- Tagline: **A Life Well Lived. Better Shared.**\n\n## Prototype notes

- No backend or account service is required.
- Registration, interest selection, filters, RSVP state, and the member pass are client-side demo interactions.
- Event listings are illustrative sample data, not confirmed live events or bookings.
- The QR area is a visual placeholder; connect a verified member ID and QR generation service before using this for venue entry.
- City selection is captured in the member profile. The sample event dataset is currently populated with Hyderabad listings; replace or extend `EVENTS` in `src/App.jsx` for city-specific calendars.
