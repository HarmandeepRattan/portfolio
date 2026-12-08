# Creative Portfolio — MERN Stack

A clean, minimal, editorial portfolio website built with **MongoDB, Express.js, React.js, and Node.js** for a multidisciplinary Tattoo Artist, Illustrator, Graphic Designer, Thumbnail Designer, Video Editor, and Digital Marketer.

## Project Structure

- `client/` — React.js + Vite frontend (`React Router`, `Framer Motion`, `GSAP`, `Lucide Icons`, modular CSS)
- `server/` — Node.js + Express.js + Mongoose REST API with full CRUD and MongoDB persistence

## Running Locally

### 1. Backend (`server`)
```bash
cd server
npm install
npm run seed   # Seeds initial skills, services, and projects into MongoDB
npm run dev    # Starts API server on http://localhost:5000
```

### 2. Frontend (`client`)
```bash
cd client
npm install
npm run dev    # Starts React app on http://localhost:5173 (proxies /api to :5000)
```

## API Endpoints

- `GET /api/health` — Health check
- `GET | POST /api/skills`, `GET | PUT | DELETE /api/skills/:id`
- `GET | POST /api/services`, `GET | PUT | DELETE /api/services/:id`
- `GET | POST /api/projects`, `GET | PUT | DELETE /api/projects/:id`
- `GET | POST /api/contact`, `PUT | DELETE /api/contact/:id`

Use the **Studio CRUD** page (`/manage`) in the app to Create, Read, Update, and Delete skills, services, projects, and review contact inquiries.

## Deployment (Render)

- Frontend: https://portfolio-client-spwq.onrender.com
- Backend API: https://portfolio-backend-l1pa.onrender.com (health check: `/api/health`)

The client picks the backend automatically: on `localhost` it uses the Vite proxy (`/api` → `http://localhost:5000`), and on any other host it calls the Render backend. Set `VITE_API_ORIGIN` to override.

The server always allows `http://localhost:5173` and the deployed client origin for CORS; add more with a comma-separated `CLIENT_ORIGIN`. On the backend service set `NODE_ENV=production`, `MONGO_URI` (MongoDB Atlas), `JWT_SECRET` and the admin variables.

For the static client site, add a rewrite rule `/*` → `/index.html` so routes such as `/manage` work on refresh.
