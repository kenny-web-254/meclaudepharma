import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { forgotPassword, login, loginSchema, me, register, registerSchema, resetPassword } from "../controllers/authController.js";
import { adjustInventory, create, createSale, list, remove, update, uploadAsset } from "../controllers/crudController.js";
import { summary } from "../controllers/reportController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  ActivityLog,
  Customer,
  InventoryLog,
  Medicine,
  Notification,
  Prescription,
  Purchase,
  Sale,
  Supplier
} from "../models/models.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

router.get("/health", (_req, res) => res.json({ status: "ok", service: "pharmaos-api" }));

router.post("/auth/register", validate(registerSchema), register);
router.post("/auth/login", validate(loginSchema), login);
router.post("/auth/forgot-password", validate(z.object({ email: z.string().email() })), forgotPassword);
router.post("/auth/reset-password", validate(z.object({ token: z.string().optional(), password: z.string().min(8) })), resetPassword);
router.get("/auth/me", protect, me);

router.use(protect);

router
  .route("/medicines")
  .get(list(Medicine, ["name", "genericName", "brand", "barcode", "batchNumber"]))
  .post(restrictTo("Admin", "Pharmacist", "Store Manager"), create(Medicine));
router
  .route("/medicines/:id")
  .patch(restrictTo("Admin", "Pharmacist", "Store Manager"), update(Medicine))
  .delete(restrictTo("Admin", "Store Manager"), remove(Medicine));
router.post("/medicines/:id/adjust", restrictTo("Admin", "Pharmacist", "Store Manager"), adjustInventory);

router.route("/sales").get(list(Sale)).post(restrictTo("Admin", "Pharmacist", "Cashier"), createSale);
router.route("/prescriptions").get(list(Prescription, ["patientName", "doctorName"])).post(restrictTo("Admin", "Pharmacist"), create(Prescription));
router.route("/customers").get(list(Customer, ["name", "phone", "email"])).post(create(Customer));
router.route("/suppliers").get(list(Supplier, ["name", "contactPerson"])).post(restrictTo("Admin", "Store Manager"), create(Supplier));
router.route("/purchases").get(list(Purchase)).post(restrictTo("Admin", "Store Manager"), create(Purchase));
router.route("/notifications").get(list(Notification)).post(create(Notification));
router.patch("/notifications/:id", update(Notification));
router.get("/activity", list(ActivityLog));
router.get("/inventory-logs", list(InventoryLog));
router.get("/reports/summary", restrictTo("Admin", "Store Manager"), summary);
router.post("/uploads", restrictTo("Admin", "Pharmacist", "Store Manager"), upload.single("file"), uploadAsset);

export default router;
