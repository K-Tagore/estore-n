# Ecokart – React storefront + admin

Quick-commerce style grocery store (customer app) with a separate admin screen.

## Run
```
npm install
cp .env.example .env     # set VITE_ADMIN_PASSCODE
npm run dev              # http://localhost:5173
npm run build            # production build in /dist
```

- Customer store: `/`
- Admin panel: `/#/admin` (separate screen, passcode sign-in)

## What it does
- Store: categories, search, discount badges, ADD / stepper, cart bar, bill with free-delivery progress, pay on delivery.
- Checkout rules: name (2+ chars), phone exactly 10 digits starting 6-9, address (10+ chars), GPS location required (accuracy within 300 m).
- Admin: orders with status dropdown and Open-in-Maps link; products add / edit / delete / sold out / photo upload.

## Important: this demo has no real backend
`src/api.js` keeps products and orders in the browser's localStorage, so the store and admin only share data on the **same device**. The passcode check is also client-side and is **not real security**.

To go live, replace the functions in `src/api.js` with calls to a real backend (Firebase, Supabase, or your own API). The components only talk to the `api` object, so nothing else changes:

| Function | Backend job |
|---|---|
| getProducts / saveProduct / deleteProduct | products table, photos in file storage |
| placeOrder | validate again on the server, save order, notify the shop |
| listOrders / setStatus | admin only, behind real login (e.g. Firebase Auth / Supabase Auth) |

Also on the server: re-check price, phone and address, never trust prices from the browser, and restrict admin reads/writes to the signed-in owner.

## Files
```
src/App.jsx              store vs admin (hash route)
src/data.js              settings, sample products
src/api.js               data layer (swap for your backend)
src/store/Storefront.jsx store page, product cards
src/store/CartDrawer.jsx cart, checkout, validation, location
src/admin/Admin.jsx      admin sign-in, orders, products
src/styles.css           all styles (light and dark mode)
```
