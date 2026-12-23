# ClientFlow Frontend

React + TypeScript + Vite frontend for the ClientFlow backend.

## Requirements
- Node.js 20 or later
- ClientFlow backend running at `http://localhost:5000`

## Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build

```bash
npm run build
```

## API configuration

The frontend defaults to `http://localhost:5000/api`. To change it, copy `.env.example` to `.env` and update `VITE_API_URL`.

## Pages
- Overview dashboard with client/task statistics
- Clients: search, create, edit, delete and open client workspace
- Tasks: search, filter, create, edit, change status and delete
- Client details with task progress
- Settings and backend connection information

The frontend expects the backend REST responses in the `{ "success": true, "data": ... }` format.
