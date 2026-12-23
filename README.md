# ClientFlow – Smart Client & Task Management Platform

ClientFlow is a modern full-stack client relationship and task management platform designed to help small businesses and service teams organize client information, manage tasks, and track business operations from a centralized dashboard.

It integrates with **Claude through the Model Context Protocol (MCP)**, allowing users to manage real business records using natural-language instructions without embedding AI APIs inside the application.

## 🚀 Live Demo

- **Live Application:** https://clientflow-1-j2p1.onrender.com/
- **Backend API:** https://clientflow-mczl.onrender.com/
- **MCP Endpoint:** https://clientflow-mczl.onrender.com/mcp
- **GitHub Repository:** https://github.com/SWETHA8685/ClientFlow

## ✨ Key Features

- **Dashboard:** Overview of clients, tasks, and work progress.
- **Client Management:** Create, view, update, and manage client records.
- **Task Management:** Create and manage tasks with priorities, due dates, and statuses.
- **Client Workspace:** View client information and associated tasks.
- **Analytics:** Visualize task completion and progress.
- **Claude Integration:** Manage business records through natural-language instructions.
- **MCP Server:** Exposes structured tools that allow Claude to interact with ClientFlow.

## 🤖 Claude MCP Integration

ClientFlow integrates with Claude using the Model Context Protocol (MCP).

Claude can perform the following operations:

| MCP Tool | Description |
|---|---|
| `list_clients` | Retrieve all saved clients |
| `create_client` | Create a new client |
| `create_task` | Create a task, optionally linked to a client |
| `get_client_workspace` | Retrieve a client and associated tasks |
| `update_task` | Update an existing task |

**Example interaction:**

Ask Claude:

"Create a high-priority onboarding task for ABC Technologies with a due date of December 30, 2026."

Claude uses the ClientFlow MCP tools to create the task, and the record is saved in the PostgreSQL database and displayed in the dashboard.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express.js |
| Database | Neon PostgreSQL |
| API | REST API |
| AI Integration | Claude via MCP |
| Protocol | Model Context Protocol |
| Validation | Zod |
| Styling | CSS |

## 🏗️ Architecture

```text
             User
               |
               v
          Claude AI
               |
               v
        MCP Integration
               |
               v
       ClientFlow Backend
        (Node.js + Express)
               |
          +----+----+
          |         |
          v         v
       REST API   MCP Tools
          |         |
          +----+----+
               |
               v
       Neon PostgreSQL
               |
               v
       ClientFlow Dashboard
        (React + TypeScript)
```

Claude handles reasoning and natural-language interaction. ClientFlow handles business logic, data persistence, and record management.

**No AI API key is required inside the application.** Users interact through their connected Claude account.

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

## ⚙️ Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/SWETHA8685/ClientFlow.git
cd ClientFlow
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Configure the required environment variables in a local `.env` file:

```env
PORT=5000
DATABASE_URL=your_neon_postgresql_connection_string
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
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
```

Create the frontend environment configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 4. MCP Configuration

The local MCP endpoint is:

`http://localhost:5000/mcp`

For the deployed application, use:

`https://clientflow-mczl.onrender.com/mcp`

Connect through an MCP-compatible client such as Claude.

## 🔐 Security

- Environment variables are kept outside source control.
- Database credentials are not committed to GitHub.
- The deployed application uses HTTPS.
- The MCP endpoint should be protected with appropriate authentication and authorization before handling real customer data.

## 🎯 Project Objective

ClientFlow demonstrates how traditional business software can work alongside external AI assistants through an open protocol.

Instead of embedding AI functionality into the application, ClientFlow provides reliable business operations and persistent data management while Claude acts as the natural-language interface.

## 👩‍💻 Author

**Swetha T.**

GitHub: https://github.com/SWETHA8685

---

**ClientFlow – Manage clients. Organize tasks. Simplify business operations.**

GitHub: [SWETHA8685](https://github.com/SWETHA8685)

---

*ClientFlow – Manage clients. Organize tasks. Simplify business operations.*
