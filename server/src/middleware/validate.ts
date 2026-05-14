import type { NextFunction, Request, Response } from "express";
import type { z, ZodSchema } from "zod";
import { ApiError } from "../utils/apiError.js";

export function validate(schema: ZodSchema, source: "body" | "query" | "params" = "body") {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const message = result.error.issues.map((issue: z.ZodIssue) => issue.message).join(", ");
      return next(new ApiError(message, 400));
    }
    req[source] = result.data;
    next();
  };
}
