# Launch website (React + Node)

Needs Node 20 or newer.

    npm install
    npm run dev       # development, open the address Vite prints

    npm run build
    npm start         # live site on http://localhost:3000

## Before going live
- Brand name and product text: `src/content.js`. Also the title in `index.html`.
- Hero text: `src/App.jsx`.
- Logo and photos: put in `public/`, then update `src/Pack.jsx`.

## Reading enquiries
Start the server with a long secret in `ADMIN_KEY`, then:

    curl -H "x-admin-key: YOUR_KEY" https://your-domain/api/enquiries

## Hosting
Use a Node host with HTTPS and a persistent disk. Enquiries are saved in
`data/enquiries.jsonl`; hosts with temporary disks erase it on restart.
Behind a proxy, set Express `trust proxy` to match your host, or the spam
limit counts all visitors as one. No email alerts are sent.
