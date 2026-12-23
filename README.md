# ClientFlow – Smart Client & Task Management Platform

ClientFlow is a modern full-stack client relationship and task management platform designed to help businesses organize client information, manage tasks, and track daily operations from a centralized dashboard.

It also supports **Model Context Protocol (MCP)**, allowing external AI assistants such as Claude to interact with business data through structured tools.
## 🚀 Live Demo

**Live Application:** https://clientflow-1-j2p1.onrender.com/

**Backend API:** https://clientflow-mczl.onrender.com/

## 🤖 Claude MCP Integration

ClientFlow integrates with Claude through the Model Context Protocol (MCP).

Claude can:
- Create client records.
- List saved clients.
- Create tasks linked to clients.
- Retrieve client workspaces.
- Update existing tasks.

**MCP Endpoint:** https://clientflow-mczl.onrender.com/mcp



## 🚀 Features

- **Dashboard:** Overview of clients, tasks, and work progress.
- **Client Management:** Create, view, update, and delete client records.
- **Task Management:** Create and manage tasks with priorities, due dates, and statuses.
- **Client Workspace:** View client information and associated tasks.
- **Analytics:** Visual task completion and progress tracking.
- **MCP Integration:** Connect Claude to ClientFlow through MCP tools.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | SQLite using sql.js |
| API | REST API |
| Integration | Model Context Protocol (MCP) |
| Styling | CSS |

## 🧠 MCP Integration

ClientFlow exposes business operations through an MCP server.

Available MCP tools:

1. `list_clients` – Retrieve all saved clients.
2. `create_client` – Create a new client.
3. `create_task` – Create a task, optionally linked to a client.
4. `get_client_workspace` – Retrieve a client and its associated tasks.

**Architecture:**

Claude → MCP Protocol → ClientFlow Backend → SQLite Database

Claude handles reasoning and natural-language interaction, while ClientFlow stores and manages business records. No AI API key is required inside the application.

## 📁 Project Structure

```text
ClientFlow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── server.ts
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/SWETHA8685/ClientFlow.git
cd ClientFlow
```

### 2. Start the backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/health`

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 4. MCP endpoint

Local MCP endpoint:

`http://localhost:5000/mcp`

Use an MCP-compatible client to connect to the server.

## 🔐 Security

- Environment variables are kept outside source control.
- Database files and dependency folders are excluded from Git.
- MCP connections should use a secured HTTPS endpoint in production.

## 🎯 Project Objective

The goal of ClientFlow is to simplify client operations by combining a user-friendly management dashboard with an MCP interface that allows external assistants to perform structured business actions.

## 👩‍💻 Author

**Swetha T.**

GitHub: [SWETHA8685](https://github.com/SWETHA8685)

---

*ClientFlow – Manage clients. Organize tasks. Simplify business operations.*
