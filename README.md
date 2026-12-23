# DNM Pharmacy: website and admin panel

Next.js and TypeScript. The backend lives in the `Backend_pharmacy` repository.

- `/en`, `/hi`: customer website
- `/admin`: staff panel (orders, prescriptions, products, shop details, staff)

## Run it on your computer

1. Start the backend first (see its README).
2. `npm install`
3. Copy `.env.example` to `.env.local`
4. `npm run dev`, then open http://localhost:3000

## How it stays fast

- Public pages are built in advance and refreshed at most once a minute. Visitors never wait for the database.
- Fonts and icons are served from this site. There are no trackers or outside scripts.
- Prescription photos are shrunk in the browser before upload.
- Keep it this way: compress new photos to WebP under 100 KB and think twice before adding a library to the customer pages.

## Settings for the live site

| Name | Value |
| --- | --- |
| `API_URL` | Address of the backend, such as `https://api.example.in` |
| `SITE_URL` | Address of this website. Must match `WEB_ORIGIN` in the backend |

## Before going live

- Fill in Admin > Shop details, mainly the licence and pharmacist details. Empty lines stay hidden on the website.
- Add real products. Ask the pharmacist to set the medicine type of each one. Schedule H1, X and narcotic medicines never appear on the website.
- Get the delivery area and medicine rules confirmed by the local drug inspector.
