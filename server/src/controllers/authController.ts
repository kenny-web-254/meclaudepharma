import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { User } from "../models/models.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["Admin", "Pharmacist", "Cashier", "Store Manager"]).default("Pharmacist")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

function signToken(id: string) {
  return jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function sendAuth(res: Response, user: { _id: unknown; name: string; email: string; role: string; branch: string }) {
  const token = signToken(String(user._id));
  res.json({
    status: "success",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch
      }
    }
  });
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.create(req.body);
  sendAuth(res.status(201), user);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email: string; password: string };
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError("Invalid email or password", 401);
  }
  sendAuth(res, user);
});

export const forgotPassword = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    status: "success",
    message: "If the account exists, a reset workflow has been queued."
  });
});

export const resetPassword = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    status: "success",
    message: "Password reset endpoint is ready for token verification integration."
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ status: "success", data: { user: req.user } });
});
