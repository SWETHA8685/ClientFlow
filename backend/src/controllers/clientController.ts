
import type { Request, Response } from "express";
import { z } from "zod";
import { queryAll, queryOne, pool } from "../config/database.js";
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

export async function getClients(_req: Request, res: Response): Promise<void> {
  try {
    const clients = await queryAll<Client>(
      "SELECT * FROM clients ORDER BY created_at DESC, id DESC"
    );
    res.json({ success: true, data: clients });
  } catch (error) {
    console.error("Get clients error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch clients" });
  }
}

export async function getClient(req: Request, res: Response): Promise<void> {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      res.status(400).json({ success: false, message: "Invalid client ID" });
      return;
    }

    const client = await queryOne<Client>(
      "SELECT * FROM clients WHERE id = $1",
      [id]
    );

    if (!client) {
      res.status(404).json({ success: false, message: "Client not found" });
      return;
    }

    res.json({ success: true, data: client });
  } catch (error) {
    console.error("Get client error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch client" });
  }
}

export async function createClient(req: Request, res: Response): Promise<void> {
  const parsed = clientSchema.safeParse(req.body);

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

    const result = await pool.query(
      `INSERT INTO clients
        (name, email, company, phone, status, notes, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       RETURNING *`,
      [
        data.name,
        optionalText(data.email),
        optionalText(data.company),
        optionalText(data.phone),
        data.status ?? "Lead",
        optionalText(data.notes)
      ]
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Create client error:", error);
    res.status(500).json({ success: false, message: "Failed to create client" });
  }
}

export async function updateClient(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid client ID" });
    return;
  }

  const parsed = updateClientSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten()
    });
    return;
  }

  try {
    const existing = await queryOne<Client>(
      "SELECT * FROM clients WHERE id = $1",
      [id]
    );

    if (!existing) {
      res.status(404).json({ success: false, message: "Client not found" });
      return;
    }

    const data = parsed.data;

    const result = await pool.query(
      `UPDATE clients SET
        name = $1,
        email = $2,
        company = $3,
        phone = $4,
        status = $5,
        notes = $6,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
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

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Update client error:", error);
    res.status(500).json({ success: false, message: "Failed to update client" });
  }
}

export async function deleteClient(req: Request, res: Response): Promise<void> {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid client ID" });
    return;
  }

  try {
    const result = await pool.query(
      "DELETE FROM clients WHERE id = $1 RETURNING id",
      [id]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ success: false, message: "Client not found" });
      return;
    }

    res.json({ success: true, message: "Client deleted successfully" });
  } catch (error) {
    console.error("Delete client error:", error);
    res.status(500).json({ success: false, message: "Failed to delete client" });
  }
}
