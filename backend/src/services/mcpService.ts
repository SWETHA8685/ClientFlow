
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import type { Request, Response } from "express";
import { pool, queryAll, queryOne } from "../config/database.js";
import type { Client, Task } from "../types/index.js";

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "clientflow",
    version: "1.0.0"
  });

  // List all clients
  server.registerTool(
    "list_clients",
    {
      title: "List clients",
      description: "Return all clients saved in ClientFlow.",
      inputSchema: {}
    },
    async () => {
      const clients = await queryAll<Client>(
        "SELECT * FROM clients ORDER BY id DESC"
      );

      return {
        content: [
          { type: "text", text: JSON.stringify(clients, null, 2) }
        ]
      };
    }
  );

  // Create a client
  server.registerTool(
    "create_client",
    {
      title: "Create client",
      description: "Create a new client record in ClientFlow.",
      inputSchema: {
        name: z.string().min(1),
        email: z.string().email().optional(),
        company: z.string().optional(),
        phone: z.string().optional()
      }
    },
    async ({ name, email, company, phone }) => {
      const result = await pool.query(
        `INSERT INTO clients
          (name, email, company, phone, status, updated_at)
         VALUES ($1, $2, $3, $4, 'Lead', CURRENT_TIMESTAMP)
         RETURNING *`,
        [name, email ?? null, company ?? null, phone ?? null]
      );

      return {
        content: [
          { type: "text", text: JSON.stringify(result.rows[0], null, 2) }
        ]
      };
    }
  );

  // Create a task
  server.registerTool(
    "create_task",
    {
      title: "Create task",
      description: "Create a task, optionally linked to a client.",
      inputSchema: {
        title: z.string().min(1),
        description: z.string().optional(),
        client_id: z.number().int().positive().optional(),
        priority: z.enum(["Low", "Medium", "High"]).optional(),
        due_date: z.string().optional()
      }
    },
    async ({ title, description, client_id, priority, due_date }) => {
      if (client_id !== undefined) {
        const client = await queryOne<{ id: number }>(
          "SELECT id FROM clients WHERE id = $1",
          [client_id]
        );

        if (!client) {
          return {
            isError: true,
            content: [{ type: "text", text: "Client not found." }]
          };
        }
      }

      const result = await pool.query(
        `INSERT INTO tasks
          (title, description, client_id, status, priority, due_date, updated_at)
         VALUES ($1, $2, $3, 'Pending', $4, $5, CURRENT_TIMESTAMP)
         RETURNING *`,
        [
          title,
          description ?? null,
          client_id ?? null,
          priority ?? "Medium",
          due_date || null
        ]
      );

      return {
        content: [
          { type: "text", text: JSON.stringify(result.rows[0], null, 2) }
        ]
      };
    }
  );

  // Get one client's workspace
  server.registerTool(
    "get_client_workspace",
    {
      title: "Get client workspace",
      description: "Get one client and all tasks linked to that client.",
      inputSchema: {
        client_id: z.number().int().positive()
      }
    },
    async ({ client_id }) => {
      const client = await queryOne<Client>(
        "SELECT * FROM clients WHERE id = $1",
        [client_id]
      );

      if (!client) {
        return {
          isError: true,
          content: [{ type: "text", text: "Client not found." }]
        };
      }

      const tasks = await queryAll<Task>(
        "SELECT * FROM tasks WHERE client_id = $1 ORDER BY id DESC",
        [client_id]
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ client, tasks }, null, 2)
          }
        ]
      };
    }
  );

  return server;
}

export async function handleMcpRequest(
  req: Request,
  res: Response
): Promise<void> {
  const server = createMcpServer();

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  res.on("close", () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request failed:", error);

    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error"
        },
        id: null
      });
    }
  }
}
