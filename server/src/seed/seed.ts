import { connectDatabase } from "../config/database.js";
import { Customer, Medicine, Notification, Prescription, Supplier, User } from "../models/models.js";

async function seed() {
  await connectDatabase();

  const existingAdmin = await User.findOne({ email: "admin@pharmaos.local" });
  if (!existingAdmin) {
    await User.create({
      name: "Wanjiku Mwangi",
      email: "admin@pharmaos.local",
      password: "password123",
      role: "Admin",
      branch: "Nairobi CBD Branch"
    });
  }

  const medicines = [
    {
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
      description: "Broad-spectrum antibiotic.",
      storageInstructions: "Store below 25C."
    },
    {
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
      storageInstructions: "Keep container closed."
    }
  ];

  await Medicine.bulkWrite(
    medicines.map((medicine) => ({
      updateOne: {
        filter: { barcode: medicine.barcode },
        update: { $setOnInsert: medicine },
        upsert: true
      }
    }))
  );

  await Supplier.updateOne(
    { name: "KEMSA Nairobi Depot" },
    {
      $setOnInsert: {
        name: "KEMSA Nairobi Depot",
        contactPerson: "Grace Muthoni",
        phone: "+254 700 410 100",
        email: "orders@kemsa-nairobi.example.co.ke",
        status: "Preferred",
        lastDelivery: "2026-05-06",
        balance: 128400
      }
    },
    { upsert: true }
  );

  await Customer.updateOne(
    { email: "amina.wanjiru@example.co.ke" },
    {
      $setOnInsert: {
        name: "Amina Wanjiru",
        phone: "+254 712 450 129",
        email: "amina.wanjiru@example.co.ke",
        allergies: ["Penicillin"],
        lastVisit: "2026-05-10",
        lifetimeValue: 18420,
        notes: "Prefers SMS and M-Pesa receipt reminders."
      }
    },
    { upsert: true }
  );

  await Prescription.updateOne(
    { patientName: "Amina Wanjiru", date: "2026-05-10" },
    {
      $setOnInsert: {
        patientName: "Amina Wanjiru",
        doctorName: "Dr. Faith Mwikali",
        date: "2026-05-10",
        status: "Verified",
        detectedMedicines: ["Amoxicillin 500mg", "Cetirizine 10mg"],
        confidence: 94
      }
    },
    { upsert: true }
  );

  await Notification.updateOne(
    { title: "Critical low stock" },
    {
      $setOnInsert: {
        title: "Critical low stock",
        message: "Cetirizine 10mg is below reorder level.",
        type: "stock",
        priority: "high"
      }
    },
    { upsert: true }
  );

  console.log("PharmaOS seed data installed");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
