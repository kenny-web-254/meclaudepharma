import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileBarChart,
  FileText,
  Mail,
  MapPin,
  PackageCheck,
  PackagePlus,
  Phone,
  Pill,
  Printer,
  RefreshCcw,
  Save,
  Search,
  Shield,
  Truck,
  Upload,
  UserRound,
  UsersRound
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { MotionPage, PageHeader, SearchInput } from "@/components/common";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  Input,
  Label,
  Progress,
  Separator,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea
} from "@/components/ui";
import { downloadFile, formatDate, formatMoney } from "@/lib/utils";
import { queueOfflineMutation, readSyncQueue, clearSyncQueue } from "@/services/pwa";
import { usePharmaStore } from "@/store/pharmaStore";

export function CustomersPage() {
  const customers = usePharmaStore((state) => state.customers);
  const sales = usePharmaStore((state) => state.sales);
  const addCustomer = usePharmaStore((state) => state.addCustomer);
  const [query, setQuery] = React.useState("");
  const filtered = customers.filter((customer) => [customer.name, customer.phone, customer.email].join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <MotionPage>
      <PageHeader
        title="Customers"
        description="Customer profiles with purchase history, lifetime value, and repeat-customer insights."
        action={
          <Button
            variant="premium"
            onClick={() =>
              addCustomer({
                name: "Grace Nyambura",
                phone: "+254 745 229 018",
                email: `grace.nyambura.${Date.now()}@example.co.ke`,
                lastVisit: new Date().toISOString(),
                lifetimeValue: 0,
                notes: "New walk-in profile created from the front desk."
              })
            }
          >
            <UserRound />
            New customer
          </Button>
        }
      />
      <SearchInput value={query} onChange={setQuery} placeholder="Search customers..." />
      <div className="grid gap-4 lg:grid-cols-3">
        {filtered.map((customer) => {
          const customerSales = sales.filter((sale) => sale.customerId === customer.id);
          return (
            <Card key={customer.id} className="transition hover:-translate-y-1 hover:shadow-premium">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle>{customer.name}</CardTitle>
                    <CardDescription>Last visit {formatDate(customer.lastVisit)}</CardDescription>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <InfoLine icon={Phone} text={customer.phone} />
                <InfoLine icon={Mail} text={customer.email} />
                <Separator />
                <p className="text-sm text-muted-foreground">{customer.notes}</p>
                <div className="flex items-center justify-between rounded-lg bg-secondary p-3">
                  <span className="text-sm text-muted-foreground">Lifetime value</span>
                  <span className="font-semibold">{formatMoney(customer.lifetimeValue)}</span>
                </div>
                <p className="text-sm font-semibold">Transactions: {customerSales.length}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </MotionPage>
  );
}

export function SuppliersPage() {
  const suppliers = usePharmaStore((state) => state.suppliers);
  const addSupplier = usePharmaStore((state) => state.addSupplier);
  return (
    <MotionPage>
      <PageHeader
        title="Supplier network"
        description="Supplier profiles, contacts, purchase records, delivery tracking, and transaction histories."
        action={
          <Button
            variant="premium"
            onClick={() =>
              addSupplier({
                name: "MedSource Kenya",
                contactPerson: "Peter Omondi",
                phone: "+254 734 885 220",
                email: `orders.${Date.now()}@medsource.example.co.ke`,
                status: "Active",
                lastDelivery: new Date().toISOString(),
                balance: 0
              })
            }
          >
            <Truck />
            Add supplier
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {suppliers.map((supplier) => (
          <Card key={supplier.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{supplier.name}</CardTitle>
                  <CardDescription>{supplier.contactPerson}</CardDescription>
                </div>
                <Badge variant={supplier.status === "Preferred" ? "success" : supplier.status === "Review" ? "warning" : "secondary"}>
                  {supplier.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <InfoLine icon={Phone} text={supplier.phone} />
              <InfoLine icon={Mail} text={supplier.email} />
              <InfoLine icon={MapPin} text={`Last delivery ${formatDate(supplier.lastDelivery)}`} />
              <div className="rounded-lg bg-secondary p-3">
                <p className="text-sm text-muted-foreground">Outstanding balance</p>
                <p className="text-xl font-semibold">{formatMoney(supplier.balance)}</p>
              </div>
              <Button variant="outline" onClick={() => toast.success(`Purchase history opened for ${supplier.name}`)}>
                <FileText />
                View history
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </MotionPage>
  );
}

export function PurchasesPage() {
  const purchases = usePharmaStore((state) => state.purchases);
  const [orders, setOrders] = React.useState(purchases);
  return (
    <MotionPage>
      <PageHeader
        title="Purchasing and restocking"
        description="Purchase orders, supplier invoices, stock receiving, delivery records, and inventory update workflows."
        action={
          <Button
            variant="premium"
            onClick={() => {
              setOrders((current) => [
                {
                  id: crypto.randomUUID(),
                  poNumber: `PO-2026-${Math.floor(Math.random() * 900 + 100)}`,
                  supplier: "KEMSA Nairobi Depot",
                  status: "Draft",
                  total: 0,
                  expectedDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
                  items: 0
                },
                ...current
              ]);
              toast.success("Draft purchase order created");
            }}
          >
            <PackagePlus />
            New PO
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Expected</TableHead>
                <TableHead>Total</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-semibold">{order.poNumber}</TableCell>
                  <TableCell>{order.supplier}</TableCell>
                  <TableCell><Badge variant={order.status === "Completed" ? "success" : order.status === "Receiving" ? "info" : "secondary"}>{order.status}</Badge></TableCell>
                  <TableCell>{formatDate(order.expectedDate)}</TableCell>
                  <TableCell>{formatMoney(order.total)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: "Completed" } : item));
                        toast.success(`${order.poNumber} received`);
                      }}
                    >
                      <PackageCheck />
                      Receive
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </MotionPage>
  );
}

export function ReportsPage() {
  const sales = usePharmaStore((state) => state.sales);
  const medicines = usePharmaStore((state) => state.medicines);
  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0) + 97840;
  const profit = sales.reduce((sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity * item.price * 0.38, 0), 0) + 28640;
  const inventoryValue = medicines.reduce((sum, medicine) => sum + medicine.quantity * medicine.buyingPrice, 0);

  function exportReport() {
    const rows = [
      "Metric,Value (KES)",
      `Revenue,${revenue}`,
      `Gross Profit,${profit}`,
      `Inventory Valuation,${inventoryValue}`,
      `Transactions,${sales.length}`
    ].join("\n");
    downloadFile("pharmaos-report.csv", rows);
    toast.success("Report exported");
  }

  return (
    <MotionPage>
      <PageHeader
        title="Reports and analytics"
        description="Daily sales, monthly revenue, inventory valuation, expired stock, profit, best-sellers, and supplier reports."
        action={
          <>
            <Button variant="outline" onClick={() => window.print()}><Printer />Print</Button>
            <Button variant="premium" onClick={exportReport}><Download />Export</Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <ReportCard title="Monthly revenue" value={formatMoney(revenue)} icon={FileBarChart} />
        <ReportCard title="Gross profit" value={formatMoney(profit)} icon={Sparkles} />
        <ReportCard title="Inventory valuation" value={formatMoney(inventoryValue)} icon={Pill} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Best-selling medicines</CardTitle>
          <CardDescription>Ranked by current demo transaction data and sales model.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {medicines.slice(0, 5).map((medicine, index) => (
            <div key={medicine.id} className="flex items-center gap-4 rounded-lg border bg-background/60 p-4">
              <Badge variant="secondary">#{index + 1}</Badge>
              <div className="flex-1">
                <p className="font-semibold">{medicine.name}</p>
                <p className="text-sm text-muted-foreground">{medicine.category}</p>
              </div>
              <p className="font-semibold">{formatMoney(medicine.sellingPrice * Math.max(18, 120 - index * 14))}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </MotionPage>
  );
}

export function NotificationsPage() {
  const notifications = usePharmaStore((state) => state.notifications);
  const markRead = usePharmaStore((state) => state.markNotificationRead);
  return (
    <MotionPage>
      <PageHeader
        title="Notifications"
        description="Low stock alerts, expiry warnings, smart indicators, dashboard events, and sync status."
        action={<Button variant="outline" onClick={() => notifications.forEach((item) => markRead(item.id))}><CheckCircle2 />Mark all read</Button>}
      />
      <div className="grid gap-3">
        {notifications.map((item) => (
          <Card key={item.id} className={item.read ? "opacity-70" : ""}>
            <CardContent className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-secondary p-3 text-primary">
                  {item.type === "expiry" ? <AlertCircle /> : item.type === "stock" ? <Pill /> : <Bell />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{item.title}</p>
                    {!item.read ? <Badge variant="info">new</Badge> : null}
                    <Badge variant={item.priority === "high" ? "destructive" : item.priority === "medium" ? "warning" : "secondary"}>{item.priority}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatDate(item.createdAt)}</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => markRead(item.id)}>
                Mark read
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </MotionPage>
  );
}

export function SettingsPage() {
  const settings = usePharmaStore((state) => state.settings);
  const updateSettings = usePharmaStore((state) => state.updateSettings);
  const toggleDarkMode = usePharmaStore((state) => state.toggleDarkMode);
  const queue = readSyncQueue();
  const [name, setName] = React.useState(settings.pharmacyName);
  const [tax, setTax] = React.useState(String(settings.taxRate));

  return (
    <MotionPage>
      <PageHeader
        title="Pharmacy settings"
        description="Profile, receipt customization, KES tax settings, notifications, permissions, offline sync, and role-ready controls."
        action={
          <Button
            variant="premium"
            onClick={() => updateSettings({ pharmacyName: name, taxRate: Number(tax), currency: "KES" })}
          >
            <Save />
            Save settings
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>Pharmacy profile</CardTitle>
            <CardDescription>Used on receipts, reports, and branch communications.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <SettingField label="Pharmacy name"><Input value={name} onChange={(event) => setName(event.target.value)} /></SettingField>
            <SettingField label="Branch"><Input value={settings.branch} readOnly /></SettingField>
            <SettingField label="Currency">
              <Input value="KES - Kenyan shilling" readOnly />
            </SettingField>
            <SettingField label="Tax rate (%)"><Input value={tax} type="number" onChange={(event) => setTax(event.target.value)} /></SettingField>
            <div className="flex items-center justify-between rounded-lg border p-4 md:col-span-2">
              <div>
                <p className="font-semibold">Dark mode</p>
                <p className="text-sm text-muted-foreground">Use a darker clinical command theme.</p>
              </div>
              <Switch checked={settings.darkMode} onCheckedChange={toggleDarkMode} />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-4 md:col-span-2">
              <div>
                <p className="font-semibold">Push notification architecture</p>
                <p className="text-sm text-muted-foreground">Service-worker channel is prepared for future push tokens.</p>
              </div>
              <Switch checked={settings.notifications} onCheckedChange={(checked) => updateSettings({ notifications: checked })} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Offline sync</CardTitle>
            <CardDescription>Queued retry architecture for transactions and inventory changes.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="rounded-lg bg-secondary p-4">
              <p className="text-sm text-muted-foreground">Queued operations</p>
              <p className="text-3xl font-semibold">{queue.length}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                queueOfflineMutation({ type: "inventory", payload: { demo: true } });
                toast.success("Demo mutation queued");
              }}
            >
              <RefreshCcw />
              Queue demo sync
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                clearSyncQueue();
                toast.success("Sync queue cleared");
              }}
            >
              Clear queue
            </Button>
            <Separator />
            <div>
              <p className="font-semibold">Permissions matrix</p>
              <div className="mt-3 grid gap-2">
                {["Admin full access", "Pharmacist dispensing", "Cashier POS only", "Store Manager purchasing"].map((item) => (
                  <label key={item} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                    <Checkbox checked disabled />
                    {item}
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MotionPage>
  );
}

function PipelineStep({ title, detail, active }: { title: string; detail: string; active: boolean }) {
  return (
    <div className={`rounded-lg border p-4 transition ${active ? "bg-primary/10 border-primary/20" : "bg-background/60"}`}>
      <div className="flex items-center gap-3">
        {active ? <CheckCircle2 className="text-primary" /> : <AlertCircle className="text-muted-foreground" />}
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-background/60 p-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function InfoLine({ icon: Icon, text }: { icon: React.ComponentType; text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <Icon />
      <span>{text}</span>
    </div>
  );
}

function ReportCard({ title, value, icon: Icon }: { title: string; value: string; icon: React.ComponentType }) {
  return (
    <Card className="glass-panel">
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-2 text-2xl font-semibold">{value}</p>
        </div>
        <div className="rounded-lg bg-secondary p-3 text-primary">
          <Icon />
        </div>
      </CardContent>
    </Card>
  );
}

function SettingField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
