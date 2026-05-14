import { toast } from "sonner";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "@/lib/api";
import {
  categoryMix,
  demoActivity,
  demoCustomers,
  demoInventoryLogs,
  demoMedicines,
  demoNotifications,
  demoPurchases,
  demoSales,
  demoSuppliers,
  revenueSeries
} from "@/data/demoData";
import type {
  ActivityLog,
  CartItem,
  Customer,
  InventoryLog,
  Medicine,
  NotificationItem,
  PurchaseOrder,
  Role,
  Sale,
  Supplier,
  User
} from "@/types";

interface SettingsState {
  currency: "KES";
  taxRate: number;
  pharmacyName: string;
  darkMode: boolean;
  notifications: boolean;
  branch: string;
}

interface PharmaState {
  user: User | null;
  token: string | null;
  medicines: Medicine[];
  customers: Customer[];
  suppliers: Supplier[];
  purchases: PurchaseOrder[];
  sales: Sale[];
  inventoryLogs: InventoryLog[];
  notifications: NotificationItem[];
  activity: ActivityLog[];
  cart: CartItem[];
  settings: SettingsState;
  sidebarCollapsed: boolean;
  commandOpen: boolean;
  revenueSeries: typeof revenueSeries;
  categoryMix: typeof categoryMix;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: Role }) => Promise<void>;
  logout: () => void;
  addMedicine: (medicine: Omit<Medicine, "id" | "branchId">) => void;
  updateMedicine: (id: string, medicine: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  addCustomer: (customer: Omit<Customer, "id">) => void;
  addSupplier: (supplier: Omit<Supplier, "id">) => void;
  adjustStock: (id: string, quantity: number, type: InventoryLog["type"], note: string) => void;
  addToCart: (medicine: Medicine) => void;
  updateCartItem: (medicineId: string, quantity: number) => void;
  removeCartItem: (medicineId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: Sale["paymentMethod"], customerId?: string) => Sale | null;
  markNotificationRead: (id: string) => void;
  updateSettings: (settings: Partial<SettingsState>) => void;
  toggleDarkMode: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCommandOpen: (open: boolean) => void;
}

const demoUser: User = {
  id: "usr-001",
  name: "Wanjiku Mwangi",
  email: "admin@pharmaos.local",
  role: "Admin",
  branch: "Nairobi CBD Branch"
};

export const usePharmaStore = create<PharmaState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      medicines: demoMedicines,
      customers: demoCustomers,
      suppliers: demoSuppliers,
      purchases: demoPurchases,
      sales: demoSales,
      inventoryLogs: demoInventoryLogs,
      notifications: demoNotifications,
      activity: demoActivity,
      cart: [],
      settings: {
        currency: "KES",
        taxRate: 8,
        pharmacyName: "AfyaPulse Pharmacy",
        darkMode: false,
        notifications: true,
        branch: "Nairobi CBD Branch"
      },
      sidebarCollapsed: false,
      commandOpen: false,
      revenueSeries,
      categoryMix,
      async login(email, password) {
        try {
          const response = await api.post("/auth/login", { email, password });
          const user = response.data.data.user as User;
          const token = response.data.data.token as string;
          localStorage.setItem("pharmaos-token", token);
          set({ user, token });
          toast.success("Welcome back to PharmaOS");
        } catch {
          if (email.toLowerCase() === "admin@pharmaos.local" && password === "password123") {
            const token = "demo-token";
            localStorage.setItem("pharmaos-token", token);
            set({ user: demoUser, token });
            toast.success("Demo session started");
            return;
          }
          toast.error("Invalid credentials. Try the demo login.");
          throw new Error("Invalid credentials");
        }
      },
      async register(payload) {
        try {
          const response = await api.post("/auth/register", payload);
          const user = response.data.data.user as User;
          const token = response.data.data.token as string;
          localStorage.setItem("pharmaos-token", token);
          set({ user, token });
        } catch {
          const token = "demo-token";
          localStorage.setItem("pharmaos-token", token);
          set({
            user: {
              id: crypto.randomUUID(),
              name: payload.name,
              email: payload.email,
              role: payload.role,
              branch: "Nairobi CBD Branch"
            },
            token
          });
        }
        toast.success("Account ready");
      },
      logout() {
        localStorage.removeItem("pharmaos-token");
        set({ user: null, token: null, cart: [] });
        toast.success("Securely signed out");
      },
      addMedicine(medicine) {
        const next: Medicine = { id: crypto.randomUUID(), branchId: "main", ...medicine };
        set((state) => ({
          medicines: [next, ...state.medicines],
          activity: [
            {
              id: crypto.randomUUID(),
              title: "Medicine added",
              description: `${next.name} was added to inventory.`,
              actor: state.user?.name || "System",
              createdAt: new Date().toISOString(),
              type: "inventory"
            },
            ...state.activity
          ]
        }));
        toast.success(`${next.name} added`);
      },
      updateMedicine(id, medicine) {
        set((state) => ({
          medicines: state.medicines.map((item) => (item.id === id ? { ...item, ...medicine } : item))
        }));
        toast.success("Medicine updated");
      },
      deleteMedicine(id) {
        set((state) => ({
          medicines: state.medicines.filter((item) => item.id !== id),
          cart: state.cart.filter((item) => item.medicine.id !== id)
        }));
        toast.success("Medicine removed");
      },
      addCustomer(customer) {
        const next: Customer = { id: crypto.randomUUID(), ...customer };
        set((state) => ({
          customers: [next, ...state.customers],
          activity: [
            {
              id: crypto.randomUUID(),
              title: "Customer added",
              description: `${next.name} was added to the customer register.`,
              actor: state.user?.name || "System",
              createdAt: new Date().toISOString(),
              type: "system"
            },
            ...state.activity
          ]
        }));
        toast.success(`${next.name} added`);
      },
      addSupplier(supplier) {
        const next: Supplier = { id: crypto.randomUUID(), ...supplier };
        set((state) => ({
          suppliers: [next, ...state.suppliers],
          activity: [
            {
              id: crypto.randomUUID(),
              title: "Supplier onboarded",
              description: `${next.name} is ready for purchase orders.`,
              actor: state.user?.name || "System",
              createdAt: new Date().toISOString(),
              type: "system"
            },
            ...state.activity
          ]
        }));
        toast.success(`${next.name} onboarded`);
      },
      adjustStock(id, quantity, type, note) {
        const medicine = get().medicines.find((item) => item.id === id);
        if (!medicine) return;
        set((state) => ({
          medicines: state.medicines.map((item) =>
            item.id === id ? { ...item, quantity: Math.max(0, item.quantity + quantity) } : item
          ),
          inventoryLogs: [
            {
              id: crypto.randomUUID(),
              medicineId: id,
              medicineName: medicine.name,
              type,
              quantity,
              note,
              createdAt: new Date().toISOString(),
              user: state.user?.name || "System"
            },
            ...state.inventoryLogs
          ]
        }));
      },
      addToCart(medicine) {
        set((state) => {
          const existing = state.cart.find((item) => item.medicine.id === medicine.id);
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.medicine.id === medicine.id
                  ? { ...item, quantity: Math.min(item.quantity + 1, item.medicine.quantity) }
                  : item
              )
            };
          }
          return { cart: [{ medicine, quantity: 1, discount: 0 }, ...state.cart] };
        });
      },
      updateCartItem(medicineId, quantity) {
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.medicine.id === medicineId
                ? { ...item, quantity: Math.max(1, Math.min(quantity, item.medicine.quantity)) }
                : item
            )
            .filter((item) => item.quantity > 0)
        }));
      },
      removeCartItem(medicineId) {
        set((state) => ({ cart: state.cart.filter((item) => item.medicine.id !== medicineId) }));
      },
      clearCart() {
        set({ cart: [] });
      },
      completeSale(paymentMethod, customerId) {
        const { cart, settings, user } = get();
        if (!cart.length) {
          toast.error("Cart is empty");
          return null;
        }
        const subtotal = cart.reduce((sum, item) => sum + item.medicine.sellingPrice * item.quantity, 0);
        const discount = cart.reduce((sum, item) => sum + item.discount, 0);
        const tax = (subtotal - discount) * (settings.taxRate / 100);
        const sale: Sale = {
          id: crypto.randomUUID(),
          invoiceNo: `INV-${Math.floor(10000 + Math.random() * 90000)}`,
          customerId,
          cashier: user?.name || "Cashier",
          items: cart.map((item) => ({
            medicineId: item.medicine.id,
            name: item.medicine.name,
            quantity: item.quantity,
            price: item.medicine.sellingPrice,
            discount: item.discount
          })),
          subtotal,
          discount,
          tax,
          total: subtotal - discount + tax,
          paymentMethod,
          createdAt: new Date().toISOString()
        };
        set((state) => ({
          sales: [sale, ...state.sales],
          medicines: state.medicines.map((medicine) => {
            const sold = cart.find((item) => item.medicine.id === medicine.id);
            return sold ? { ...medicine, quantity: medicine.quantity - sold.quantity } : medicine;
          }),
          cart: [],
          activity: [
            {
              id: crypto.randomUUID(),
              title: "Sale completed",
              description: `${sale.invoiceNo} — KES ${sale.total.toLocaleString()} paid with ${paymentMethod}.`,
              actor: user?.name || "Cashier",
              createdAt: sale.createdAt,
              type: "sale"
            },
            ...state.activity
          ]
        }));
        toast.success(`Sale ${sale.invoiceNo} completed`);
        return sale;
      },
      markNotificationRead(id) {
        set((state) => ({
          notifications: state.notifications.map((item) => (item.id === id ? { ...item, read: true } : item))
        }));
      },
      updateSettings(settings) {
        set((state) => ({ settings: { ...state.settings, ...settings, currency: "KES" } }));
        toast.success("Settings saved");
      },
      toggleDarkMode() {
        set((state) => ({ settings: { ...state.settings, darkMode: !state.settings.darkMode } }));
      },
      setSidebarCollapsed(collapsed) {
        set({ sidebarCollapsed: collapsed });
      },
      setCommandOpen(open) {
        set({ commandOpen: open });
      }
    }),
    {
      name: "pharmaos-state-v3",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        medicines: state.medicines,
        customers: state.customers,
        suppliers: state.suppliers,
        purchases: state.purchases,
        sales: state.sales,
        inventoryLogs: state.inventoryLogs,
        notifications: state.notifications,
        activity: state.activity,
        settings: state.settings
      })
    }
  )
);
