import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User, type IUser, type Role } from "../models/models.js";
import { ApiError } from "../utils/apiError.js";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export async function protect(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.split(" ")[1] : undefined;
  if (!token) return next(new ApiError("Authentication token required", 401));

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id: string };
    const user = await User.findById(decoded.id);
    if (!user || !user.active) return next(new ApiError("User session is no longer valid", 401));
    req.user = user;
    next();
  } catch {
    next(new ApiError("Invalid or expired token", 401));
  }
}

export function restrictTo(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError("You do not have permission to perform this action", 403));
    }
    next();
  };
}
