# ClientFlow Backend

Backend API and MCP server for the ClientFlow project.

## Requirements
- Node.js 20 or newer
- npm

## Setup (Windows PowerShell or terminal)

```bash
cd backend
npm install
npm run typecheck
npm run dev
```

The API runs at `http://localhost:5000`.

## Main endpoints

- `GET /health`
- `GET /api/clients`
- `GET /api/clients/:id`
- `POST /api/clients`
- `PUT /api/clients/:id`
- `DELETE /api/clients/:id`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `PATCH /api/tasks/:id/status`
- `DELETE /api/tasks/:id`
- `GET /api/workspace/summary`
- `POST /mcp` (MCP Streamable HTTP endpoint)

## Example client JSON

```json
{
  "name": "Acme Technologies",
  "email": "hello@acme.example",
  "company": "Acme Technologies",
  "phone": "+91 9876543210",
  "status": "Lead",
  "notes": "Interested in the team plan"
}
```

## Example task JSON

```json
{
  "title": "Schedule product demo",
  "description": "Arrange a product walkthrough",
  "client_id": 1,
  "status": "Pending",
  "priority": "High",
  "due_date": "2026-12-30"
}
```

## Notes
- The database uses `sql.js` (WebAssembly SQLite), so it does not require Visual Studio C++ Build Tools or native `node-gyp` compilation.
- The SQLite database file is created automatically in `data/`.
- This starter backend is intended for local development. Add authentication, authorization, rate limiting, and production deployment configuration before using it with real customer data.
