import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDatabase } from "./config/database.js";
import clientRoutes from "./routes/clientRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { getWorkspaceSummary } from "./controllers/taskController.js";
import { handleMcpRequest } from "./services/mcpService.js";

const app = express();
const port = Number(process.env.PORT ?? 5000);
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:5173";

app.use(cors({ origin: frontendUrl }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ success: true, message: "ClientFlow backend is running" });
});

app.use("/api/clients", clientRoutes);
app.use("/api/tasks", taskRoutes);
app.get("/api/workspace/summary", getWorkspaceSummary);
app.post("/mcp", handleMcpRequest);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

async function startServer(): Promise<void> {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`ClientFlow backend running at http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/health`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start ClientFlow backend:", error);
  process.exit(1);
});
