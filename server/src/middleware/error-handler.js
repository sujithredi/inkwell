// server/src/middleware/error-handler.js
import { logger } from "../lib/logger.js";

export function errorHandler(err, req, res, next) {
  void next;
  // A05's fix: never expose stack traces or internal error details to
  // the client in production — log them internally instead (A09, Section 1.6).
  logger.error({ err, method: req.method, path: req.originalUrl }, "Unhandled request error");

  const isProd = process.env.NODE_ENV === "production";
  res.status(err.status || 500).json({
    error: {
      code: err.code || "INTERNAL_ERROR",
      message: isProd ? "Something went wrong." : err.message,
    },
  });
}
