
import type { Request, Response } from "express";
import { z } from "zod";
import {
  execute,
  getLastInsertId,
  queryAll,
  queryOne
} from "../config/database.js";
import type { Task } from "../types/index.js";

// Task validation schema
const taskSchema = z.object({
  title: z.string().trim().min(1, "Task title is required"),
  description: z.string().trim().nullable().optional(),
  client_id: z.number().int().positive().nullable().optional(),
  status: z.enum(["Pending", "In Progress", "Completed"]).optional(),
  priority: z.enum(["Low", "Medium", "High"]).optional(),
  due_date: z
    .union([
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      z.literal("")
    ])
    .nullable()
    .optional()
});

const updateTaskSchema = taskSchema.partial();

// Validate task ID
function validId(value: unknown): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = Number(value);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }

  return id;
}

// Convert empty values to null
function nullable(
  value: string | null | undefined
): string | null {
  return value && value.length > 0 ? value : null;
}

// GET all tasks
export function getTasks(req: Request, res: Response): void {
  const clientIdParam = req.query.client_id;

  let sql = `
    SELECT tasks.*, clients.name AS client_name
    FROM tasks
    LEFT JOIN clients ON clients.id = tasks.client_id
  `;

  const params: number[] = [];

  if (clientIdParam !== undefined) {
    if (typeof clientIdParam !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid client_id"
      });
      return;
    }

    const clientId = Number(clientIdParam);

    if (!Number.isSafeInteger(clientId) || clientId < 1) {
      res.status(400).json({
        success: false,
        message: "Invalid client_id"
      });
      return;
    }

    sql += " WHERE tasks.client_id = ?";
    params.push(clientId);
  }

  sql += " ORDER BY tasks.created_at DESC, tasks.id DESC";

  res.json({
    success: true,
    data: queryAll(sql, params)
  });
}

// GET task by ID
export function getTask(req: Request, res: Response): void {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID"
    });
    return;
  }

  const task = queryOne<Task>(
    "SELECT * FROM tasks WHERE id = ?",
    [id]
  );

  if (!task) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
    return;
  }

  res.json({
    success: true,
    data: task
  });
}

// CREATE task
export function createTask(req: Request, res: Response): void {
  const parsed = taskSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten()
    });
    return;
  }

  const data = parsed.data;

  if (data.client_id !== undefined && data.client_id !== null) {
    const client = queryOne<{ id: number }>(
      "SELECT id FROM clients WHERE id = ?",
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

  execute(
    `INSERT INTO tasks
      (title, description, client_id, status, priority, due_date, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [
      data.title,
      nullable(data.description),
      data.client_id ?? null,
      data.status ?? "Pending",
      data.priority ?? "Medium",
      nullable(data.due_date)
    ]
  );

  const task = queryOne<Task>(
    "SELECT * FROM tasks WHERE id = ?",
    [getLastInsertId()]
  );

  res.status(201).json({
    success: true,
    data: task
  });
}

// UPDATE task
export function updateTask(req: Request, res: Response): void {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID"
    });
    return;
  }

  const existing = queryOne<Task>(
    "SELECT * FROM tasks WHERE id = ?",
    [id]
  );

  if (!existing) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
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

  const data = parsed.data;

  const clientId =
    data.client_id === undefined
      ? existing.client_id
      : data.client_id;

  if (clientId !== null && clientId !== undefined) {
    const client = queryOne<{ id: number }>(
      "SELECT id FROM clients WHERE id = ?",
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

  execute(
    `UPDATE tasks
     SET title = ?,
         description = ?,
         client_id = ?,
         status = ?,
         priority = ?,
         due_date = ?,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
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

  res.json({
    success: true,
    data: queryOne<Task>(
      "SELECT * FROM tasks WHERE id = ?",
      [id]
    )
  });
}

// UPDATE task status
export function updateTaskStatus(req: Request, res: Response): void {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID"
    });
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

  const existing = queryOne<Task>(
    "SELECT * FROM tasks WHERE id = ?",
    [id]
  );

  if (!existing) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
    return;
  }

  execute(
    `UPDATE tasks
     SET status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [parsed.data.status, id]
  );

  res.json({
    success: true,
    data: queryOne<Task>(
      "SELECT * FROM tasks WHERE id = ?",
      [id]
    )
  });
}

// DELETE task
export function deleteTask(req: Request, res: Response): void {
  const id = validId(req.params.id);

  if (id === null) {
    res.status(400).json({
      success: false,
      message: "Invalid task ID"
    });
    return;
  }

  const existing = queryOne<Task>(
    "SELECT * FROM tasks WHERE id = ?",
    [id]
  );

  if (!existing) {
    res.status(404).json({
      success: false,
      message: "Task not found"
    });
    return;
  }

  execute("DELETE FROM tasks WHERE id = ?", [id]);

  res.json({
    success: true,
    message: "Task deleted successfully"
  });
}

// GET workspace summary
export function getWorkspaceSummary(
  _req: Request,
  res: Response
): void {
  const clients =
    queryOne<{ total: number }>(
      "SELECT COUNT(*) AS total FROM clients"
    )?.total ?? 0;

  const tasks =
    queryOne<{ total: number }>(
      "SELECT COUNT(*) AS total FROM tasks"
    )?.total ?? 0;

  const pending =
    queryOne<{ total: number }>(
      "SELECT COUNT(*) AS total FROM tasks WHERE status = 'Pending'"
    )?.total ?? 0;

  const inProgress =
    queryOne<{ total: number }>(
      "SELECT COUNT(*) AS total FROM tasks WHERE status = 'In Progress'"
    )?.total ?? 0;

  const completed =
    queryOne<{ total: number }>(
      "SELECT COUNT(*) AS total FROM tasks WHERE status = 'Completed'"
    )?.total ?? 0;

  res.json({
    success: true,
    data: {
      clients,
      tasks,
      pending,
      inProgress,
      completed
    }
  });
}
