// server/src/app.js
//
// Builds and exports the Express app without calling listen(), allowing
// Supertest integration and security tests to exercise routes directly.
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import healthRoutes from "./routes/health.routes.js";
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import "./events/listeners/log-published-posts.listener.js";
import "./events/listeners/count-published-posts.listener.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDistPath = path.resolve(__dirname, "../../client/dist");

const app = express();

app.use(express.json());
app.use("/api", healthRoutes);
app.use("/api", authRoutes);
app.use("/api", postRoutes);
app.use("/api", statsRoutes);

app.use(express.static(clientDistPath));
app.use((req, res, next) => {
  if (req.method === "GET" && !req.path.startsWith("/api")) {
    return res.sendFile(path.join(clientDistPath, "index.html"));
  }
  next();
});

app.use((err, req, res, next) => {
  void next;
  console.error(err);
  res.status(err.status || 500).json({
    error: { code: err.code || "INTERNAL_ERROR", message: err.message },
  });
});

export { app };
