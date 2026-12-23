
import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDatabase, pool } from "./config/database.js";
import clientRoutes from "./routes/clientRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { getWorkspaceSummary } from "./controllers/taskController.js";
import { handleMcpRequest } from "./services/mcpService.js";

const app = express();

const port = Number(process.env.PORT ?? 5000);
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.use(cors({ origin: frontendUrl }));
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "ClientFlow backend is running"
  });
});

// API routes
app.use("/api/clients", clientRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/api/workspace/summary", getWorkspaceSummary);

// MCP endpoint
app.post("/mcp", handleMcpRequest);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// Error handler
app.use((
  error: unknown,
  _req: express.Request,
  res: express.Response,
  _next: express.NextFunction
) => {
  console.error("Server error:", error);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// Start server only after PostgreSQL connects
async function startServer(): Promise<void> {
  await connectDatabase();

  const server = app.listen(port, () => {
    console.log(`ClientFlow backend running on port ${port}`);
    console.log(`Health check: http://localhost:${port}/health`);
    console.log("PostgreSQL database connected.");
  });

  // Graceful shutdown
  const shutdown = () => {
    console.log("Shutting down ClientFlow...");

    server.close(async () => {
      await pool.end();
      console.log("Database connection closed.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

startServer().catch(async (error) => {
  console.error("Failed to start ClientFlow backend:", error);
  await pool.end();
  process.exit(1);
});
