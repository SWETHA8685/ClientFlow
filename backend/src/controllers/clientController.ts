import type { Request, Response } from "express";
import { z } from "zod";
import { execute, getLastInsertId, queryAll, queryOne } from "../config/database.js";
import type { Client } from "../types/index.js";

const clientSchema = z.object({
  name: z.string().trim().min(1, "Client name is required"),
  email: z.union([z.string().trim().email(), z.literal("")]).nullable().optional(),
  company: z.string().trim().nullable().optional(),
  phone: z.string().trim().nullable().optional(),
status: z.enum(["Lead", "Onboarding", "Active", "Inactive"]).optional(),
  notes: z.string().trim().nullable().optional()
});

const updateClientSchema = clientSchema.partial();

function optionalText(value: string | null | undefined): string | null {
  return value && value.length > 0 ? value : null;
}

export function getClients(_req: Request, res: Response): void {
  const clients = queryAll<Client>("SELECT * FROM clients ORDER BY created_at DESC, id DESC");
  res.json({ success: true, data: clients });
}

export function getClient(req: Request, res: Response): void {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid client ID" });
    return;
  }
  const client = queryOne<Client>("SELECT * FROM clients WHERE id = ?", [id]);
  if (!client) {
    res.status(404).json({ success: false, message: "Client not found" });
    return;
  }
  res.json({ success: true, data: client });
}

export function createClient(req: Request, res: Response): void {
  const parsed = clientSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Validation failed", errors: parsed.error.flatten() });
    return;
  }
  const data = parsed.data;
  execute(
    `INSERT INTO clients (name, email, company, phone, status, notes, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [data.name, optionalText(data.email), optionalText(data.company), optionalText(data.phone), data.status ?? "Lead", optionalText(data.notes)]
  );
  const client = queryOne<Client>("SELECT * FROM clients WHERE id = ?", [getLastInsertId()]);
  res.status(201).json({ success: true, data: client });
}

export function updateClient(req: Request, res: Response): void {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid client ID" });
    return;
  }
  const existing = queryOne<Client>("SELECT * FROM clients WHERE id = ?", [id]);
  if (!existing) {
    res.status(404).json({ success: false, message: "Client not found" });
    return;
  }
  const parsed = updateClientSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Validation failed", errors: parsed.error.flatten() });
    return;
  }
  const data = parsed.data;
  execute(
    `UPDATE clients SET
      name = ?, email = ?, company = ?, phone = ?, status = ?, notes = ?,
      updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      data.name ?? existing.name,
      data.email === undefined ? existing.email : optionalText(data.email),
      data.company === undefined ? existing.company : optionalText(data.company),
      data.phone === undefined ? existing.phone : optionalText(data.phone),
      data.status ?? existing.status,
      data.notes === undefined ? existing.notes : optionalText(data.notes),
      id
    ]
  );
  res.json({ success: true, data: queryOne<Client>("SELECT * FROM clients WHERE id = ?", [id]) });
}

export function deleteClient(req: Request, res: Response): void {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid client ID" });
    return;
  }
  const existing = queryOne<Client>("SELECT * FROM clients WHERE id = ?", [id]);
  if (!existing) {
    res.status(404).json({ success: false, message: "Client not found" });
    return;
  }
  execute("DELETE FROM clients WHERE id = ?", [id]);
  res.json({ success: true, message: "Client deleted successfully" });
}
