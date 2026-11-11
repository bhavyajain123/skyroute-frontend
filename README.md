# SKYROUTE AI Frontend

React + TypeScript + Vite flight discovery and booking UI.

## Run locally

1. Install Node.js 18 or newer.
2. Open this folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown by Vite (normally http://localhost:5173).

## Build

`npm run build`

## Routes

Home `/`, search `/search`, flight `/flight/:id`, airlines `/airlines`, routes `/routes`, assistant `/assistant`, passenger `/passengers`, payment `/payment`, confirmation `/booking-success`, bookings `/my-bookings`, profile `/profile`, admin `/admin` and admin management pages.

## Demo limitations

Flight inventory and AI answers are local demo data. Login and bookings use browser localStorage. Checkout is simulated and does not charge money. Connect the included service modules to the backend before using real flight inventory, AI APIs, authentication or payment processing.
