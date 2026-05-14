import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.js";

export function notFound(req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(`Route not found: ${req.originalUrl}`, 404));
}

export function errorHandler(error: Error & { statusCode?: number; isOperational?: boolean }, _req: Request, res: Response, _next: NextFunction) {
  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message: error.message || "Unexpected server error",
    stack: process.env.NODE_ENV === "development" ? error.stack : undefined
  });
}
