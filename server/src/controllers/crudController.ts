import type { Request, Response } from "express";
import type { Model } from "mongoose";
import { cloudinary } from "../config/cloudinary.js";
import { ActivityLog, InventoryLog, Medicine, Sale } from "../models/models.js";
import { ApiError, asyncHandler } from "../utils/apiError.js";

export function list(model: Model<unknown>, searchFields: string[] = []) {
  return asyncHandler(async (req: Request, res: Response) => {
    const query = { ...req.query };
    const search = String(query.search || "");
    delete query.search;
    const filter = search
      ? {
          $or: searchFields.map((field) => ({ [field]: new RegExp(search, "i") }))
        }
      : query;
    const docs = await model.find(filter).sort("-createdAt").limit(Number(req.query.limit || 200));
    res.json({ status: "success", results: docs.length, data: docs });
  });
}

export function create(model: Model<unknown>) {
  return asyncHandler(async (req: Request, res: Response) => {
    const doc = await model.create(req.body);
    res.status(201).json({ status: "success", data: doc });
  });
}

export function update(model: Model<unknown>) {
  return asyncHandler(async (req: Request, res: Response) => {
    const doc = await model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) throw new ApiError("Resource not found", 404);
    res.json({ status: "success", data: doc });
  });
}

export function remove(model: Model<unknown>) {
  return asyncHandler(async (req: Request, res: Response) => {
    const doc = await model.findByIdAndDelete(req.params.id);
    if (!doc) throw new ApiError("Resource not found", 404);
    res.status(204).send();
  });
}

export const adjustInventory = asyncHandler(async (req: Request, res: Response) => {
  const { quantity, type, note } = req.body as { quantity: number; type: string; note: string };
  const medicine = await Medicine.findById(req.params.id);
  if (!medicine) throw new ApiError("Medicine not found", 404);
  medicine.set("quantity", Math.max(0, Number(medicine.get("quantity")) + quantity));
  await medicine.save();
  await InventoryLog.create({
    medicineId: medicine._id,
    medicineName: medicine.get("name"),
    type,
    quantity,
    note,
    user: req.user?._id
  });
  res.json({ status: "success", data: medicine });
});

export const createSale = asyncHandler(async (req: Request, res: Response) => {
  const sale = await Sale.create({ ...req.body, cashier: req.user?._id });
  for (const item of req.body.items || []) {
    await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { quantity: -Math.abs(item.quantity) } });
    await InventoryLog.create({
      medicineId: item.medicineId,
      medicineName: item.name,
      type: "sale",
      quantity: -Math.abs(item.quantity),
      note: `Sale ${sale.get("invoiceNo")}`,
      user: req.user?._id
    });
  }
  await ActivityLog.create({
    title: "Sale completed",
    description: `Invoice ${sale.get("invoiceNo")} completed.`,
    actor: req.user?._id,
    type: "sale"
  });
  res.status(201).json({ status: "success", data: sale });
});

export const uploadAsset = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new ApiError("File is required", 400);
  const dataUri = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: "pharmaos",
    resource_type: "auto"
  });
  res.status(201).json({ status: "success", data: { url: result.secure_url, publicId: result.public_id } });
});
