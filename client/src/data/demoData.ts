import type {
  ActivityLog,
  Customer,
  InventoryLog,
  Medicine,
  NotificationItem,
  PurchaseOrder,
  Sale,
  Supplier
} from "@/types";

export const demoMedicines: Medicine[] = [
  {
    id: "med-001",
    name: "Amoxicillin 500mg",
    genericName: "Amoxicillin",
    brand: "AmoxiCare",
    category: "Antibiotic",
    batchNumber: "AMX-26-0501",
    barcode: "616123456701",
    quantity: 420,
    unitType: "Capsule",
    buyingPrice: 18,
    sellingPrice: 42,
    manufacturingDate: "2025-12-12",
    expiryDate: "2027-12-12",
    supplier: "KEMSA Nairobi Depot",
    reorderLevel: 120,
    description: "Broad-spectrum penicillin antibiotic for bacterial infections.",
    storageInstructions: "Store below 25C in a dry place.",
    branchId: "main"
  },
  {
    id: "med-002",
    name: "Metformin 850mg",
    genericName: "Metformin Hydrochloride",
    brand: "GlucoSure",
    category: "Diabetes",
    batchNumber: "MET-25-8842",
    barcode: "616123456702",
    quantity: 86,
    unitType: "Tablet",
    buyingPrice: 8,
    sellingPrice: 20,
    manufacturingDate: "2025-08-04",
    expiryDate: "2027-08-04",
    supplier: "Pharmaken Wholesalers",
    reorderLevel: 100,
    description: "Oral antihyperglycemic agent for type 2 diabetes.",
    storageInstructions: "Protect from moisture and heat.",
    branchId: "main"
  },
  {
    id: "med-003",
    name: "Paracetamol 500mg",
    genericName: "Acetaminophen",
    brand: "PainAway",
    category: "Analgesic",
    batchNumber: "PCM-26-1117",
    barcode: "616123456703",
    quantity: 1260,
    unitType: "Tablet",
    buyingPrice: 2,
    sellingPrice: 8,
    manufacturingDate: "2026-01-16",
    expiryDate: "2028-01-16",
    supplier: "KEMSA Nairobi Depot",
    reorderLevel: 300,
    description: "Pain reliever and fever reducer.",
    storageInstructions: "Store at room temperature.",
    branchId: "main"
  },
  {
    id: "med-004",
    name: "Atorvastatin 20mg",
    genericName: "Atorvastatin Calcium",
    brand: "LipiGuard",
    category: "Cardiology",
    batchNumber: "ATO-24-7091",
    barcode: "616123456704",
    quantity: 44,
    unitType: "Tablet",
    buyingPrice: 21,
    sellingPrice: 52,
    manufacturingDate: "2024-11-20",
    expiryDate: "2026-07-15",
    supplier: "DawaLink Distributors",
    reorderLevel: 80,
    description: "Statin for cholesterol management.",
    storageInstructions: "Store below 30C.",
    branchId: "main"
  },
  {
    id: "med-005",
    name: "Salbutamol Inhaler",
    genericName: "Albuterol",
    brand: "BreatheX",
    category: "Respiratory",
    batchNumber: "SAL-25-2410",
    barcode: "616123456705",
    quantity: 63,
    unitType: "Inhaler",
    buyingPrice: 380,
    sellingPrice: 740,
    manufacturingDate: "2025-04-01",
    expiryDate: "2026-06-05",
    supplier: "Goodlife Wholesale",
    reorderLevel: 35,
    description: "Short-acting bronchodilator inhaler.",
    storageInstructions: "Do not expose to direct heat.",
    branchId: "main"
  },
  {
    id: "med-006",
    name: "Cetirizine 10mg",
    genericName: "Cetirizine Hydrochloride",
    brand: "AllerFree",
    category: "Antihistamine",
    batchNumber: "CET-25-3888",
    barcode: "616123456706",
    quantity: 18,
    unitType: "Tablet",
    buyingPrice: 3,
    sellingPrice: 11,
    manufacturingDate: "2025-01-12",
    expiryDate: "2026-05-25",
    supplier: "Pharmaken Wholesalers",
    reorderLevel: 80,
    description: "Non-drowsy allergy relief.",
    storageInstructions: "Keep container tightly closed.",
    branchId: "main"
  }
];

export const demoCustomers: Customer[] = [
  {
    id: "cus-001",
    name: "Amina Wanjiru",
    phone: "+254 712 450 129",
    email: "amina.wanjiru@example.co.ke",
    lastVisit: "2026-05-10",
    lifetimeValue: 18420,
    notes: "Prefers SMS and M-Pesa receipt reminders."
  },
  {
    id: "cus-002",
    name: "Brian Otieno",
    phone: "+254 721 830 198",
    email: "brian.otieno@example.co.ke",
    lastVisit: "2026-05-08",
    lifetimeValue: 9240,
    notes: "Monthly diabetes medication pickup."
  },
  {
    id: "cus-003",
    name: "Njeri Kamau",
    phone: "+254 733 610 154",
    email: "njeri.kamau@example.co.ke",
    lastVisit: "2026-04-29",
    lifetimeValue: 23875,
    notes: "Requests printed medication guides."
  }
];

export const demoSuppliers: Supplier[] = [
  {
    id: "sup-001",
    name: "KEMSA Nairobi Depot",
    contactPerson: "Grace Muthoni",
    phone: "+254 700 410 100",
    email: "orders@kemsa-nairobi.example.co.ke",
    status: "Preferred",
    lastDelivery: "2026-05-06",
    balance: 128400
  },
  {
    id: "sup-002",
    name: "Pharmaken Wholesalers",
    contactPerson: "Eliud Kariuki",
    phone: "+254 711 410 101",
    email: "supply@pharmaken.example.co.ke",
    status: "Active",
    lastDelivery: "2026-05-01",
    balance: 63800
  },
  {
    id: "sup-003",
    name: "Goodlife Wholesale",
    contactPerson: "Samira Achieng",
    phone: "+254 722 410 102",
    email: "dispatch@goodlife-wholesale.example.co.ke",
    status: "Review",
    lastDelivery: "2026-04-22",
    balance: 31200
  }
];

export const demoPurchases: PurchaseOrder[] = [
  {
    id: "po-001",
    poNumber: "PO-2026-084",
    supplier: "Pharmaken Wholesalers",
    status: "Receiving",
    total: 62800,
    expectedDate: "2026-05-15",
    items: 18
  },
  {
    id: "po-002",
    poNumber: "PO-2026-085",
    supplier: "KEMSA Nairobi Depot",
    status: "Ordered",
    total: 103400,
    expectedDate: "2026-05-18",
    items: 31
  }
];

export const demoSales: Sale[] = [
  {
    id: "sale-001",
    invoiceNo: "INV-12091",
    customerId: "cus-001",
    cashier: "Wanjiku Mwangi",
    items: [
      { medicineId: "med-001", name: "Amoxicillin 500mg", quantity: 12, price: 42, discount: 0 },
      { medicineId: "med-006", name: "Cetirizine 10mg", quantity: 10, price: 11, discount: 0 }
    ],
    subtotal: 614,
    tax: 49.12,
    discount: 0,
    total: 663.12,
    paymentMethod: "Card",
    createdAt: new Date().toISOString()
  },
  {
    id: "sale-002",
    invoiceNo: "INV-12092",
    customerId: "cus-002",
    cashier: "Mwangi Njoroge",
    items: [{ medicineId: "med-002", name: "Metformin 850mg", quantity: 60, price: 20, discount: 50 }],
    subtotal: 1200,
    tax: 92,
    discount: 50,
    total: 1242,
    paymentMethod: "M-Pesa",
    createdAt: new Date().toISOString()
  }
];

export const demoNotifications: NotificationItem[] = [
  {
    id: "not-001",
    title: "Critical low stock",
    message: "Cetirizine 10mg is below reorder level.",
    type: "stock",
    priority: "high",
    read: false,
    createdAt: "2026-05-12T14:00:00.000Z"
  },
  {
    id: "not-002",
    title: "Expiry watch",
    message: "Atorvastatin 20mg expires in less than 75 days.",
    type: "expiry",
    priority: "medium",
    read: false,
    createdAt: "2026-05-12T09:22:00.000Z"
  },
  {
    id: "not-003",
    title: "Offline sync ready",
    message: "3 queued operations will retry when connection is stable.",
    type: "sync",
    priority: "low",
    read: true,
    createdAt: "2026-05-11T18:10:00.000Z"
  }
];

export const demoActivity: ActivityLog[] = [
  {
    id: "act-001",
    title: "Sale completed",
    description: "Invoice INV-12091 paid with Card — KES 663.",
    actor: "Wanjiku Mwangi",
    createdAt: new Date().toISOString(),
    type: "sale"
  },
  {
    id: "act-002",
    title: "Batch restocked",
    description: "Amoxicillin 500mg batch AMX-26-0501 increased by 240 units.",
    actor: "Kevin Kiptoo",
    createdAt: "2026-05-12T11:36:00.000Z",
    type: "inventory"
  },
  {
    id: "act-003",
    title: "Sale completed",
    description: "Invoice INV-12092 paid with M-Pesa — KES 1,242.",
    actor: "Mwangi Njoroge",
    createdAt: new Date().toISOString(),
    type: "sale"
  }
];

export const demoInventoryLogs: InventoryLog[] = [
  {
    id: "ilog-001",
    medicineId: "med-001",
    medicineName: "Amoxicillin 500mg",
    type: "restock",
    quantity: 240,
    note: "PO-2026-080 received.",
    createdAt: "2026-05-12T11:36:00.000Z",
    user: "Kevin Kiptoo"
  },
  {
    id: "ilog-002",
    medicineId: "med-006",
    medicineName: "Cetirizine 10mg",
    type: "sale",
    quantity: -10,
    note: "Invoice INV-12091.",
    createdAt: "2026-05-12T10:13:00.000Z",
    user: "Wanjiku Mwangi"
  },
  {
    id: "ilog-003",
    medicineId: "med-004",
    medicineName: "Atorvastatin 20mg",
    type: "damage",
    quantity: -4,
    note: "Damaged packaging removed from sellable stock.",
    createdAt: "2026-05-11T17:48:00.000Z",
    user: "Kevin Kiptoo"
  }
];

export const revenueSeries = [
  { day: "Mon", revenue: 12480, profit: 3740, orders: 82 },
  { day: "Tue", revenue: 14820, profit: 4450, orders: 96 },
  { day: "Wed", revenue: 13140, profit: 3942, orders: 88 },
  { day: "Thu", revenue: 16890, profit: 5067, orders: 116 },
  { day: "Fri", revenue: 19620, profit: 5886, orders: 132 },
  { day: "Sat", revenue: 15210, profit: 4563, orders: 103 },
  { day: "Sun", revenue: 11240, profit: 3372, orders: 72 }
];

export const categoryMix = [
  { name: "Analgesic", value: 32 },
  { name: "Antibiotic", value: 21 },
  { name: "Diabetes", value: 18 },
  { name: "Cardiology", value: 14 },
  { name: "Other", value: 15 }
];
