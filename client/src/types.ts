export type Role = "Admin" | "Pharmacist" | "Cashier" | "Store Manager";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  branch: string;
  avatar?: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  brand: string;
  category: string;
  batchNumber: string;
  barcode: string;
  quantity: number;
  unitType: string;
  buyingPrice: number;
  sellingPrice: number;
  manufacturingDate: string;
  expiryDate: string;
  supplier: string;
  reorderLevel: number;
  description: string;
  storageInstructions: string;
  branchId: string;
}

export interface InventoryLog {
  id: string;
  medicineId: string;
  medicineName: string;
  type: "restock" | "sale" | "adjustment" | "damage" | "expiry";
  quantity: number;
  note: string;
  createdAt: string;
  user: string;
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
  discount: number;
}

export interface Sale {
  id: string;
  invoiceNo: string;
  customerId?: string;
  cashier: string;
  items: Array<{
    medicineId: string;
    name: string;
    quantity: number;
    price: number;
    discount: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paymentMethod: "Cash" | "Card" | "M-Pesa" | "Insurance";
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  lastVisit: string;
  lifetimeValue: number;
  notes: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  status: "Preferred" | "Active" | "Review";
  lastDelivery: string;
  balance: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  status: "Draft" | "Ordered" | "Receiving" | "Completed";
  total: number;
  expectedDate: string;
  items: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "stock" | "expiry" | "system" | "sale" | "sync";
  priority: "low" | "medium" | "high";
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  title: string;
  description: string;
  actor: string;
  createdAt: string;
  type: "auth" | "inventory" | "sale" | "system";
}
