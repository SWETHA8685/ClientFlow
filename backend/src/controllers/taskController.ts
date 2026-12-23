
import type { Request, Response } from "express";
import { z } from "zod";
import { pool, queryAll, queryOne } from "../config/database.js";
import type { Task } from "../types/index.js";

// Task validation schema
const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required"),
  description: z.string().trim().nullable().optional(),
  client_id: z.number().int().positive().nullable().optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  due_date: z.union([
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    z.literal("")
  ]).nullable().optional()
});

const updateTaskSchema = taskSchema.partial();

function validId(value: unknown): number | null {
  if (typeof value !== "string") return null;

  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function nullable(value: string | null | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

// GET all tasks
export async function getTasks(req: Request, res: Response): Promise<void> {
  try {
    const clientIdParam = req.query.client_id;

    let sql = `
      SELECT tasks.*, clients.name AS client_name
      FROM tasks
      LEFT JOIN clients ON clients.id = tasks.client_id
    `;

    const params: number[] = [];

    if (clientIdParam !== undefined) {
      if (typeof clientIdParam !== "string") {
        res.status(400).json({ success: false, message: "Invalid client_id" });
        return;
      }

      const clientId = Number(clientIdParam);

      if (!Number.isSafeInteger(clientId) || clientId < 1) {
        res.status(400).json({ success: false, message: "Invalid client_id" });
        return;
      }

      sql += " WHERE tasks.client_id = $1";
      params.push(clientId);
    }

    sql += " ORDER BY tasks.created_at DESC, tasks.id DESC";

    const tasks = await queryAll(sql, params);
    res.json({ success: true, data: tasks });
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch tasks" });
  }
}

// GET task by ID
export async function getTask(req: Request, res: Response): Promise<void> {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({ success: false, message: "Invalid task ID" });
    return;
  }

  try {
    const task = await queryOne<Task>(
      "SELECT * FROM tasks WHERE id = $1",
      [id]
    );

    if (!task) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    res.json({ success: true, data: task });
  } catch (error) {
    console.error("Get task error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch task" });
  }
}

// CREATE task
export async function createTask(req: Request, res: Response): Promise<void> {
  const parsed = taskSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten()
    });
    return;
  }

  try {
    const data = parsed.data;

    if (data.client_id !== undefined && data.client_id !== null) {
      const client = await queryOne<{ id: number }>(
        "SELECT id FROM clients WHERE id = $1",
        [data.client_id]
      );

      if (!client) {
        res.status(400).json({
          success: false,
          message: "client_id does not match an existing client"
        });
        return;
      }
    }

    const result = await pool.query(
      `INSERT INTO tasks
        (title, description, client_id, status, priority, due_date, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       RETURNING *`,
      [
        data.title,
        nullable(data.description),
        data.client_id ?? null,
        data.status ?? "Pending",
        data.priority ?? "Medium",
        nullable(data.due_date)
      ]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ success: false, message: "Failed to create task" });
  }
}

// UPDATE task
export async function updateTask(req: Request, res: Response): Promise<void> {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({ success: false, message: "Invalid task ID" });
    return;
  }

  const parsed = updateTaskSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten()
    });
    return;
  }

  try {
    const existing = await queryOne<Task>(
      "SELECT * FROM tasks WHERE id = $1",
      [id]
    );

    if (!existing) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    const data = parsed.data;

    const clientId =
      data.client_id === undefined ? existing.client_id : data.client_id;

    if (clientId !== null && clientId !== undefined) {
      const client = await queryOne<{ id: number }>(
        "SELECT id FROM clients WHERE id = $1",
        [clientId]
      );

      if (!client) {
        res.status(400).json({
          success: false,
          message: "client_id does not match an existing client"
        });
        return;
      }
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = $1,
           description = $2,
           client_id = $3,
           status = $4,
           priority = $5,
           due_date = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [
        data.title ?? existing.title,
        data.description === undefined
          ? existing.description
          : nullable(data.description),
        clientId ?? null,
        data.status ?? existing.status,
        data.priority ?? existing.priority,
        data.due_date === undefined
          ? existing.due_date
          : nullable(data.due_date),
        id
      ]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ success: false, message: "Failed to update task" });
  }
}

// UPDATE task status
export async function updateTaskStatus(
  req: Request,
  res: Response
): Promise<void> {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({ success: false, message: "Invalid task ID" });
    return;
  }

  const schema = z.object({
    status: z.enum(["Pending", "In Progress", "Completed"])
  });

  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "A valid status is required"
    });
    return;
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [parsed.data.status, id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Update task status error:", error);
    res.status(500).json({ success: false, message: "Failed to update task status" });
  }
}

// DELETE task
export async function deleteTask(req: Request, res: Response): Promise<void> {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({ success: false, message: "Invalid task ID" });
    return;
  }

  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ success: false, message: "Task not found" });
      return;
    }

    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ success: false, message: "Failed to delete task" });
  }
}

// GET workspace summary
export async function getWorkspaceSummary(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM clients) AS clients,
        (SELECT COUNT(*) FROM tasks) AS tasks,
        (SELECT COUNT(*) FROM tasks WHERE status = 'Pending') AS pending,
        (SELECT COUNT(*) FROM tasks WHERE status = 'In Progress') AS "inProgress",
        (SELECT COUNT(*) FROM tasks WHERE status = 'Completed') AS completed
    `);

    const summary = result.rows[0];

    res.json({
      success: true,
      data: {
        clients: Number(summary.clients),
        tasks: Number(summary.tasks),
        pending: Number(summary.pending),
        inProgress: Number(summary.inProgress),
        completed: Number(summary.completed)
      }
    });
  } catch (error) {
    console.error("Workspace summary error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch workspace summary" });
  }
}

