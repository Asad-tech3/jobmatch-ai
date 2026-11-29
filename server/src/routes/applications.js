import { Router } from "express";
import pool from "../db.js";

const router = Router();

const STATUSES = ["applied", "interview", "offer", "rejected"];

// Returns an error message if the data is invalid, or null if it is OK.
function validateApplication(body) {
  const { company, role, status, match_score, job_description, applied_at } = body;

  if (typeof company !== "string" || company.trim() === "") {
    return "company is required";
  }
  if (typeof role !== "string" || role.trim() === "") {
    return "role is required";
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return `status must be one of: ${STATUSES.join(", ")}`;
  }
  if (
    match_score !== undefined &&
    match_score !== null &&
    !(Number.isInteger(match_score) && match_score >= 0 && match_score <= 100)
  ) {
    return "match_score must be a whole number from 0 to 100";
  }
  if (job_description !== undefined && job_description !== null && typeof job_description !== "string") {
    return "job_description must be text";
  }
  if (applied_at !== undefined && isNaN(Date.parse(applied_at))) {
    return "applied_at must be a valid date";
  }
  return null;
}

// Turns the :id from the URL into a number, or null if it is not a valid id.
function parseId(value) {
  const id = Number(value);
  const MAX_INTEGER = 2147483647; // largest value a PostgreSQL INTEGER can hold
  return Number.isInteger(id) && id > 0 && id <= MAX_INTEGER ? id : null;
}

// POST /api/applications -> create a new application
router.post("/", async (req, res) => {
  const body = req.body ?? {};

  const error = validateApplication(body);
  if (error) {
    return res.status(400).json({ error });
  }

  const {
    company,
    role,
    status = "applied",
    match_score = null,
    job_description = null,
    applied_at = new Date(),
  } = body;

  const result = await pool.query(
    `INSERT INTO applications (company, role, status, match_score, job_description, applied_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [company.trim(), role.trim(), status, match_score, job_description, applied_at]
  );

  res.status(201).json(result.rows[0]);
});

// GET /api/applications -> list all applications, newest first
router.get("/", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM applications ORDER BY applied_at DESC, id DESC"
  );
  res.json(result.rows);
});

// PUT /api/applications/:id -> replace an application's details
router.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "id must be a positive whole number" });
  }

  const body = req.body ?? {};

  const error = validateApplication(body);
  if (error) {
    return res.status(400).json({ error });
  }

  const {
    company,
    role,
    status = "applied",
    match_score = null,
    job_description = null,
    applied_at = null, // null means "keep the original date"
  } = body;

  const result = await pool.query(
    `UPDATE applications
     SET company = $1,
         role = $2,
         status = $3,
         match_score = $4,
         job_description = $5,
         applied_at = COALESCE($6, applied_at)
     WHERE id = $7
     RETURNING *`,
    [company.trim(), role.trim(), status, match_score, job_description, applied_at, id]
  );

  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Application not found" });
  }

  res.json(result.rows[0]);
});

// DELETE /api/applications/:id -> delete an application
router.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: "id must be a positive whole number" });
  }

  const result = await pool.query("DELETE FROM applications WHERE id = $1", [id]);

  if (result.rowCount === 0) {
    return res.status(404).json({ error: "Application not found" });
  }

  res.status(204).end();
});

export default router;
