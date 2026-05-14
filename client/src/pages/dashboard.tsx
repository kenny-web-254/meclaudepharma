import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Banknote,
  Bell,
  Boxes,
  FileBarChart,
  PackageSearch,
  Pill,
  ReceiptText,
  ShoppingCart,
  TrendingUp
} from "lucide-react";
import { Link } from "react-router-dom";
import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MotionPage, MetricCard, PageHeader, RiskStrip } from "@/components/common";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Progress, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import { daysUntil, formatDate, formatMoney, formatMoneyCompact } from "@/lib/utils";
import { usePharmaStore } from "@/store/pharmaStore";

const pieColors = ["#10b981", "#14b8a6", "#38bdf8", "#2563eb", "#f59e0b"];

export function DashboardPage() {
  const medicines = usePharmaStore((state) => state.medicines);
  const sales = usePharmaStore((state) => state.sales);
  const activity = usePharmaStore((state) => state.activity);
  const notifications = usePharmaStore((state) => state.notifications);
  const revenueSeries = usePharmaStore((state) => state.revenueSeries);
  const categoryMix = usePharmaStore((state) => state.categoryMix);
  const [chartMode, setChartMode] = React.useState<"revenue" | "orders">("revenue");

  const lowStock = medicines.filter((medicine) => medicine.quantity <= medicine.reorderLevel);
  const expiring = medicines.filter((medicine) => daysUntil(medicine.expiryDate) <= 90);
  const inventoryValue = medicines.reduce((sum, medicine) => sum + medicine.quantity * medicine.buyingPrice, 0);

  // Today's real sales only
  const today = new Date().toDateString();
  const todaySales = sales.filter((sale) => new Date(sale.createdAt).toDateString() === today);
  const dailyRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);

  // Today's profit: selling price minus buying price per item sold
  const todayProfit = todaySales.reduce((sum, sale) => {
    return (
      sum +
      sale.items.reduce((s, item) => {
        const med = medicines.find((m) => m.id === item.medicineId);
        return s + (item.price - (med?.buyingPrice ?? 0)) * item.quantity;
      }, 0)
    );
  }, 0);

  const unitsSoldToday = todaySales.reduce(
    (sum, sale) => sum + sale.items.reduce((s, item) => s + item.quantity, 0),
    0
  );

  return (
    <MotionPage>
      <PageHeader
        title="Sales command center"
        description="Live retail intelligence across revenue, stock levels, profit margins, and supplier flow."
        action={
          <>
            <Button asChild variant="outline">
              <Link to="/reports">
                <FileBarChart />
                Reports
              </Link>
            </Button>
            <Button asChild variant="premium">
              <Link to="/pos">
                <ShoppingCart />
                Open POS
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Banknote} label="Today's revenue" value={formatMoney(dailyRevenue)} delta={`${todaySales.length} transaction${todaySales.length === 1 ? "" : "s"} today`} tone="emerald" />
        <MetricCard icon={TrendingUp} label="Today's profit" value={formatMoney(todayProfit)} delta="after cost of goods" tone="sky" />
        <MetricCard icon={Pill} label="Inventory value" value={formatMoney(inventoryValue)} delta={`${medicines.length} active SKUs`} tone="teal" />
        <MetricCard icon={AlertTriangle} label="Stock alerts" value={`${lowStock.length + expiring.length}`} delta={`${lowStock.length} low · ${expiring.length} expiring`} tone="amber" />
      </div>

      {lowStock.length || expiring.length ? (
        <RiskStrip>
          <strong>{lowStock.length}</strong> medicine{lowStock.length === 1 ? "" : "s"} below reorder level and{" "}
          <strong>{expiring.length}</strong> batch{expiring.length === 1 ? "" : "es"} entering expiry watch.
        </RiskStrip>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_.8fr]">
        <Card className="glass-panel border-white/70">
          <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Revenue intelligence</CardTitle>
              <CardDescription>Weekly sales revenue and order volume.</CardDescription>
            </div>
            <Tabs value={chartMode} onValueChange={(value) => setChartMode(value as "revenue" | "orders")}>
              <TabsList>
                <TabsTrigger value="revenue">Revenue</TabsTrigger>
                <TabsTrigger value="orders">Orders</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries}>
                  <defs>
                    <linearGradient id="revenue" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,118,110,.12)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => chartMode === "revenue" ? formatMoneyCompact(Number(value)) : `${value}`}
                  />
                  <Tooltip formatter={(value) => chartMode === "revenue" ? formatMoney(Number(value)) : `${value} orders`} />
                  <Area type="monotone" dataKey={chartMode} stroke="#0f766e" strokeWidth={3} fill="url(#revenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel border-white/70">
          <CardHeader>
            <CardTitle>Reorder watchlist</CardTitle>
            <CardDescription>Items below reorder threshold — act before stockout.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {lowStock.slice(0, 3).map((medicine) => (
              <div key={medicine.id} className="rounded-lg border bg-background/62 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{medicine.name}</p>
                    <p className="text-xs text-muted-foreground">Reorder from {medicine.supplier}</p>
                  </div>
                  <Badge variant="warning">{medicine.quantity} left</Badge>
                </div>
                <Progress className="mt-4" value={Math.min(100, (medicine.quantity / medicine.reorderLevel) * 100)} />
              </div>
            ))}
            <Button asChild variant="outline">
              <Link to="/purchases">
                Build purchase order
                <ArrowRight />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Sales performance</CardTitle>
            <CardDescription>Daily order count and profit by day of the week.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,118,110,.12)" />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="orders" name="Orders" fill="#14b8a6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="profit" name="Profit (KES)" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category mix</CardTitle>
            <CardDescription>Revenue share by product category.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryMix} innerRadius={62} outerRadius={94} paddingAngle={4} dataKey="value">
                    {categoryMix.map((entry, index) => (
                      <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {categoryMix.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2 text-sm">
                  <span className="size-2 rounded-full" style={{ backgroundColor: pieColors[index % pieColors.length] }} />
                  <span className="truncate text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Stock and operational alerts prioritized by impact.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {notifications.slice(0, 4).map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-lg border bg-background/62 p-3">
                <div className="mt-1 rounded-md bg-secondary p-2 text-primary">
                  <Bell />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-semibold">{item.title}</p>
                    <Badge variant={item.priority === "high" ? "destructive" : item.priority === "medium" ? "warning" : "secondary"}>
                      {item.priority}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Audit-ready sales and inventory timeline.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {activity.slice(0, 6).map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="rounded-lg bg-primary/10 p-2 text-primary">
                    {item.type === "inventory" ? <Boxes /> : item.type === "sale" ? <TrendingUp /> : <Activity />}
                  </div>
                  <div className="mt-2 h-full w-px bg-border" />
                </div>
                <div className="pb-4">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {item.actor} - {formatDate(item.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: "Inventory lookup", desc: "Search batches, barcode and expiry data.", icon: PackageSearch, href: "/inventory" },
          { title: "Sales history", desc: "Review all transactions, receipts, and cashier activity.", icon: ReceiptText, href: "/reports" },
          { title: "Sales analytics", desc: "Daily, monthly revenue and profitability reports.", icon: FileBarChart, href: "/reports" }
        ].map((item) => (
          <Card key={item.title} className="group transition hover:-translate-y-1 hover:shadow-premium">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="rounded-lg bg-secondary p-3 text-primary">
                <item.icon />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
              <Button asChild variant="ghost" size="icon">
                <Link to={item.href}>
                  <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </MotionPage>
  );
}
