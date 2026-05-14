import type { Request, Response } from "express";
import { Customer, Medicine, Prescription, Purchase, Sale, Supplier } from "../models/models.js";
import { asyncHandler } from "../utils/apiError.js";

export const summary = asyncHandler(async (_req: Request, res: Response) => {
  const [medicines, sales, prescriptions, customers, suppliers, purchases] = await Promise.all([
    Medicine.countDocuments(),
    Sale.find().limit(500),
    Prescription.countDocuments(),
    Customer.countDocuments(),
    Supplier.countDocuments(),
    Purchase.countDocuments()
  ]);

  const revenue = sales.reduce((sum, sale) => sum + Number(sale.get("total") || 0), 0);
  const lowStock = await Medicine.countDocuments({ $expr: { $lte: ["$quantity", "$reorderLevel"] } });
  const expiring = await Medicine.countDocuments({
    expiryDate: { $lte: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90) }
  });

  res.json({
    status: "success",
    data: {
      medicines,
      sales: sales.length,
      prescriptions,
      customers,
      suppliers,
      purchases,
      revenue,
      lowStock,
      expiring
    }
  });
});
