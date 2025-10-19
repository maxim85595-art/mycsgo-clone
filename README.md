
Demo project: Case-opening site (frontend + backend)
- Backend: server/server.js (Express) — provides /api/cases, /api/cases/:id/items, /api/open-case
- Frontend: client (React) — CaseOpeningPage with CSS "roller" animation
- Images: simple SVG placeholders in client/public/img/

How to run locally (quick):
1) Install Node.js (v16+)
2) In project root run these commands:
   cd server
   npm install
   cd ../client
   npm install
   npm run build
   cd ../server
   npm start
3) Open http://localhost:10000

This bundle is prepared to be deployed to Render.com as a single web service (server/ root) that serves the React build.
