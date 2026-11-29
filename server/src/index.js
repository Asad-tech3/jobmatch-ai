import express from "express";
import cors from "cors";
import "dotenv/config";
import applicationsRouter from "./routes/applications.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/applications", applicationsRouter);

// Any /api URL that no route above matched gets a JSON 404.
app.use("/api", (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Error handler: catches any error thrown in a route and sends JSON back.
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  const message = status < 500 ? err.message : "Something went wrong on the server";
  res.status(status).json({ error: message });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Could not start server on port ${PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});
