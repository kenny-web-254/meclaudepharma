import bcrypt from "bcryptjs";
import mongoose, { Schema, type Document, type Model } from "mongoose";

export type Role = "Admin" | "Pharmacist" | "Cashier" | "Store Manager";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: Role;
  branch: string;
  active: boolean;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["Admin", "Pharmacist", "Cashier", "Store Manager"], default: "Pharmacist" },
    branch: { type: String, default: "Nairobi CBD Branch" },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate: string) {
  return bcrypt.compare(candidate, this.password);
};

const medicineSchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    genericName: { type: String, required: true, index: true },
    brand: { type: String, required: true },
    category: { type: String, required: true, index: true },
    batchNumber: { type: String, required: true, index: true },
    barcode: { type: String, required: true, unique: true, index: true },
    quantity: { type: Number, required: true, min: 0 },
    unitType: { type: String, required: true },
    buyingPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    manufacturingDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true, index: true },
    supplier: { type: String, required: true, index: true },
    reorderLevel: { type: Number, default: 10 },
    description: String,
    storageInstructions: String,
    branchId: { type: String, default: "main", index: true },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

medicineSchema.index({ name: "text", genericName: "text", brand: "text", barcode: "text", batchNumber: "text" });

const saleSchema = new Schema(
  {
    invoiceNo: { type: String, required: true, unique: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },
    cashier: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        medicineId: { type: Schema.Types.ObjectId, ref: "Medicine", required: true },
        name: String,
        quantity: Number,
        price: Number,
        discount: { type: Number, default: 0 }
      }
    ],
    subtotal: Number,
    tax: Number,
    discount: Number,
    total: Number,
    paymentMethod: { type: String, enum: ["Cash", "Card", "M-Pesa", "Insurance"], default: "Cash" },
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

const prescriptionSchema = new Schema(
  {
    patientName: { type: String, required: true, index: true },
    doctorName: String,
    date: Date,
    status: { type: String, enum: ["Queued", "Verified", "Dispensed", "Needs review"], default: "Queued" },
    detectedMedicines: [String],
    confidence: Number,
    imageUrl: String,
    rawText: String,
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

const customerSchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    phone: { type: String, index: true },
    email: { type: String, lowercase: true, trim: true },
    allergies: [String],
    medicationHistory: [String],
    notes: String,
    lastVisit: Date,
    lifetimeValue: { type: Number, default: 0 },
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

const supplierSchema = new Schema(
  {
    name: { type: String, required: true, index: true },
    contactPerson: String,
    phone: String,
    email: String,
    status: { type: String, enum: ["Preferred", "Active", "Review"], default: "Active" },
    lastDelivery: Date,
    balance: { type: Number, default: 0 },
    transactionHistory: [String]
  },
  { timestamps: true }
);

const purchaseSchema = new Schema(
  {
    poNumber: { type: String, required: true, unique: true, index: true },
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    status: { type: String, enum: ["Draft", "Ordered", "Receiving", "Completed"], default: "Draft" },
    items: [
      {
        medicine: { type: Schema.Types.ObjectId, ref: "Medicine" },
        name: String,
        quantity: Number,
        buyingPrice: Number
      }
    ],
    total: { type: Number, default: 0 },
    expectedDate: Date,
    invoiceUrl: String
  },
  { timestamps: true }
);

const notificationSchema = new Schema(
  {
    title: String,
    message: String,
    type: { type: String, enum: ["stock", "expiry", "system", "sale", "sync"], default: "system" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "low" },
    read: { type: Boolean, default: false },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

const activityLogSchema = new Schema(
  {
    title: String,
    description: String,
    actor: { type: Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["auth", "inventory", "sale", "ocr", "system"], default: "system" },
    metadata: Schema.Types.Mixed,
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

const inventoryLogSchema = new Schema(
  {
    medicineId: { type: Schema.Types.ObjectId, ref: "Medicine", required: true, index: true },
    medicineName: String,
    type: { type: String, enum: ["restock", "sale", "adjustment", "damage", "expiry"], required: true },
    quantity: Number,
    note: String,
    user: { type: Schema.Types.ObjectId, ref: "User" },
    branchId: { type: String, default: "main", index: true }
  },
  { timestamps: true }
);

function model<T>(name: string, schema: Schema): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}

export const User = model<IUser>("User", userSchema);
export const Medicine = mongoose.models.Medicine || mongoose.model("Medicine", medicineSchema);
export const Sale = mongoose.models.Sale || mongoose.model("Sale", saleSchema);
export const Prescription = mongoose.models.Prescription || mongoose.model("Prescription", prescriptionSchema);
export const Customer = mongoose.models.Customer || mongoose.model("Customer", customerSchema);
export const Supplier = mongoose.models.Supplier || mongoose.model("Supplier", supplierSchema);
export const Purchase = mongoose.models.Purchase || mongoose.model("Purchase", purchaseSchema);
export const Notification = mongoose.models.Notification || mongoose.model("Notification", notificationSchema);
export const ActivityLog = mongoose.models.ActivityLog || mongoose.model("ActivityLog", activityLogSchema);
export const InventoryLog = mongoose.models.InventoryLog || mongoose.model("InventoryLog", inventoryLogSchema);
