import {
  BadgePercent,
  Barcode,
  CreditCard,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  ScanBarcode,
  Search,
  ShoppingBag,
  Trash2,
  WalletCards
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { MotionPage, PageHeader } from "@/components/common";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  ScrollArea,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui";
import { createManualScanResult } from "@/services/scanner";
import { formatDate, formatMoney } from "@/lib/utils";
import { usePharmaStore } from "@/store/pharmaStore";
import type { Medicine, Sale } from "@/types";

export function POSPage() {
  const medicines = usePharmaStore((state) => state.medicines);
  const customers = usePharmaStore((state) => state.customers);
  const cart = usePharmaStore((state) => state.cart);
  const addToCart = usePharmaStore((state) => state.addToCart);
  const updateCartItem = usePharmaStore((state) => state.updateCartItem);
  const removeCartItem = usePharmaStore((state) => state.removeCartItem);
  const clearCart = usePharmaStore((state) => state.clearCart);
  const completeSale = usePharmaStore((state) => state.completeSale);
  const settings = usePharmaStore((state) => state.settings);
  const [query, setQuery] = React.useState("");
  const [barcode, setBarcode] = React.useState("");
  const [customerId, setCustomerId] = React.useState(customers[0]?.id || "");
  const [paymentMethod, setPaymentMethod] = React.useState<Sale["paymentMethod"]>("Cash");
  const [lastSale, setLastSale] = React.useState<Sale | null>(null);

  const results = React.useMemo(() => {
    const value = query.toLowerCase();
    return medicines
      .filter((medicine) => {
        if (!value) return true;
        return [medicine.name, medicine.genericName, medicine.brand, medicine.barcode, medicine.batchNumber]
          .join(" ")
          .toLowerCase()
          .includes(value);
      })
      .slice(0, 12);
  }, [medicines, query]);

  const subtotal = cart.reduce((sum, item) => sum + item.medicine.sellingPrice * item.quantity, 0);
  const discount = cart.reduce((sum, item) => sum + item.discount, 0);
  const tax = (subtotal - discount) * (settings.taxRate / 100);
  const total = subtotal - discount + tax;

  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "F4") {
        event.preventDefault();
        const sale = completeSale(paymentMethod, customerId);
        if (sale) setLastSale(sale);
      }
      if (event.key === "Escape") {
        clearCart();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [clearCart, completeSale, customerId, paymentMethod]);

  function handleBarcodeScan() {
    const result = createManualScanResult(barcode);
    const medicine = medicines.find((item) => item.barcode === result.text);
    if (!medicine) {
      toast.error("No matching medicine found");
      return;
    }
    addToCart(medicine);
    setBarcode("");
    toast.success(`${medicine.name} added from barcode`);
  }

  function handleCheckout() {
    const sale = completeSale(paymentMethod, customerId);
    if (sale) {
      setLastSale(sale);
    }
  }

  return (
    <MotionPage>
      <PageHeader
        title="Ultra-fast POS"
        description="A touch-friendly checkout with instant medicine lookup, barcode capture, cart control, tax, discounts, receipts, and transaction history."
        action={
          <>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer />
              Print receipt
            </Button>
            <Button variant="premium" onClick={handleCheckout}>
              <CreditCard />
              Checkout F4
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <div className="flex flex-col gap-6">
          <Card className="glass-panel border-white/70">
            <CardContent className="p-4 md:p-5">
              <div className="grid gap-3 md:grid-cols-[1fr_360px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    className="h-12 pl-10 text-base"
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search medicine, generic, brand, barcode..."
                  />
                </div>
                <div className="flex gap-2">
                  <Input value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="Scan barcode" />
                  <Button variant="premium" onClick={handleBarcodeScan}>
                    <Barcode />
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Tabs defaultValue="catalog">
            <TabsList>
              <TabsTrigger value="catalog">Catalog</TabsTrigger>
              <TabsTrigger value="history">Transactions</TabsTrigger>
              <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
            </TabsList>
            <TabsContent value="catalog">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {results.map((medicine) => (
                  <MedicineTile key={medicine.id} medicine={medicine} onAdd={() => addToCart(medicine)} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="history">
              <TransactionHistory />
            </TabsContent>
            <TabsContent value="shortcuts">
              <Card>
                <CardHeader>
                  <CardTitle>Keyboard workflow</CardTitle>
                  <CardDescription>Designed for fast cash-desk use with minimal pointer movement.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-3">
                  {[
                    ["F2", "Jump to POS"],
                    ["F4", "Complete sale"],
                    ["Esc", "Clear current cart"]
                  ].map(([key, label]) => (
                    <div key={key} className="rounded-lg border bg-background/60 p-4">
                      <kbd className="rounded border bg-muted px-2 py-1 text-sm font-semibold">{key}</kbd>
                      <p className="mt-3 text-sm text-muted-foreground">{label}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <Card className="sticky top-24 h-fit overflow-hidden">
          <CardHeader className="bg-gradient-to-br from-emerald-500/12 via-teal-500/10 to-sky-500/12">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Cart</CardTitle>
                <CardDescription>{cart.length} item{cart.length === 1 ? "" : "s"} ready</CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={clearCart} aria-label="Clear cart">
                <Trash2 />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="max-h-[420px]">
              <div className="flex flex-col gap-3 p-4">
                {cart.length ? (
                  cart.map((item) => (
                    <div key={item.medicine.id} className="rounded-lg border bg-background/72 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{item.medicine.name}</p>
                          <p className="text-xs text-muted-foreground">{item.medicine.batchNumber}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => removeCartItem(item.medicine.id)} aria-label="Remove item">
                          <Trash2 />
                        </Button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border">
                          <Button variant="ghost" size="icon" onClick={() => updateCartItem(item.medicine.id, item.quantity - 1)} aria-label="Decrease quantity">
                            <Minus />
                          </Button>
                          <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                          <Button variant="ghost" size="icon" onClick={() => updateCartItem(item.medicine.id, item.quantity + 1)} aria-label="Increase quantity">
                            <Plus />
                          </Button>
                        </div>
                        <p className="font-semibold">{formatMoney(item.medicine.sellingPrice * item.quantity)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                    <ShoppingBag />
                    <p className="text-sm">Search or scan medicines to start a sale.</p>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="border-t p-4">
              <div className="grid gap-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-2">
                    <Label>Customer</Label>
                    <Select value={customerId} onValueChange={setCustomerId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Walk-in" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {customers.map((customer) => (
                            <SelectItem key={customer.id} value={customer.id}>
                              {customer.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Payment</Label>
                    <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as Sale["paymentMethod"])}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {["Cash", "Card", "M-Pesa", "Insurance"].map((method) => (
                            <SelectItem key={method} value={method}>
                              {method}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Separator />
                <CartLine label="Subtotal" value={formatMoney(subtotal)} />
                <CartLine label="Discounts" value={`-${formatMoney(discount)}`} />
                <CartLine label={`Tax ${settings.taxRate}%`} value={formatMoney(tax)} />
                <div className="flex items-center justify-between text-xl font-semibold">
                  <span>Total</span>
                  <span>{formatMoney(total)}</span>
                </div>
                <Button size="lg" variant="premium" onClick={handleCheckout}>
                  <WalletCards />
                  Complete sale
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Receipt sale={lastSale} />
    </MotionPage>
  );
}

function MedicineTile({ medicine, onAdd }: { medicine: Medicine; onAdd: () => void }) {
  const low = medicine.quantity <= medicine.reorderLevel;
  return (
    <Card className="group transition hover:-translate-y-1 hover:shadow-premium">
      <CardContent className="flex h-full flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold">{medicine.name}</h3>
            <p className="text-sm text-muted-foreground">{medicine.genericName}</p>
          </div>
          <Badge variant={low ? "warning" : "success"}>{medicine.quantity}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-muted-foreground">Price</p>
            <p className="font-semibold">{formatMoney(medicine.sellingPrice)}</p>
          </div>
          <div className="rounded-lg bg-secondary p-3">
            <p className="text-muted-foreground">Batch</p>
            <p className="truncate font-semibold">{medicine.batchNumber}</p>
          </div>
        </div>
        <Button className="mt-auto" variant={low ? "outline" : "default"} onClick={onAdd} disabled={medicine.quantity <= 0}>
          <Plus />
          Add to cart
        </Button>
      </CardContent>
    </Card>
  );
}

function TransactionHistory() {
  const sales = usePharmaStore((state) => state.sales);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transaction history</CardTitle>
        <CardDescription>Recent checkout records and receipts.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {sales.map((sale) => (
          <div key={sale.id} className="flex flex-col gap-3 rounded-lg border bg-background/60 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold">{sale.invoiceNo}</p>
              <p className="text-sm text-muted-foreground">
                {sale.items.length} item{sale.items.length === 1 ? "" : "s"} - {formatDate(sale.createdAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary">{sale.paymentMethod}</Badge>
              <p className="font-semibold">{formatMoney(sale.total)}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function CartLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function Receipt({ sale }: { sale: Sale | null }) {
  const settings = usePharmaStore((state) => state.settings);
  if (!sale) return null;

  return (
    <Card id="receipt" className="receipt-print mt-6 max-w-sm">
      <CardContent className="p-5">
        <div className="text-center">
          <ReceiptText className="mx-auto mb-2" />
          <p className="font-bold">{settings.pharmacyName}</p>
          <p className="text-xs text-muted-foreground">{sale.invoiceNo}</p>
        </div>
        <Separator className="my-4" />
        <div className="flex flex-col gap-2 text-sm">
          {sale.items.map((item) => (
            <div key={item.medicineId} className="flex justify-between gap-3">
              <span>{item.quantity} x {item.name}</span>
              <span>{formatMoney(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <Separator className="my-4" />
        <CartLine label="Subtotal" value={formatMoney(sale.subtotal)} />
        <CartLine label="Tax" value={formatMoney(sale.tax)} />
        <CartLine label="Total" value={formatMoney(sale.total)} />
        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>{sale.paymentMethod}</span>
          <span>{formatDate(sale.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
