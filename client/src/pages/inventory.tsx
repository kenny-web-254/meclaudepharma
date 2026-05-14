import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable
} from "@tanstack/react-table";
import {
  ArrowUpDown,
  Barcode,
  Download,
  Edit,
  FileUp,
  Filter,
  PackageMinus,
  PackagePlus,
  Plus,
  ScanLine,
  Trash2
} from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { EmptyState, FloatingAction, MotionPage, PageHeader, SearchInput } from "@/components/common";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Progress,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { createManualScanResult } from "@/services/scanner";
import { daysUntil, downloadFile, formatDate, formatMoney } from "@/lib/utils";
import { usePharmaStore } from "@/store/pharmaStore";
import type { Medicine } from "@/types";

const medicineSchema = z.object({
  name: z.string().min(2),
  genericName: z.string().min(2),
  brand: z.string().min(2),
  category: z.string().min(2),
  batchNumber: z.string().min(2),
  barcode: z.string().min(6),
  quantity: z.coerce.number().min(0),
  unitType: z.string().min(2),
  buyingPrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0),
  manufacturingDate: z.string().min(4),
  expiryDate: z.string().min(4),
  supplier: z.string().min(2),
  reorderLevel: z.coerce.number().min(0),
  description: z.string().min(4),
  storageInstructions: z.string().min(4)
});

type MedicineFormValues = z.infer<typeof medicineSchema>;

const categories = ["All", "Analgesic", "Antibiotic", "Diabetes", "Cardiology", "Respiratory", "Antihistamine"];
const units = ["Tablet", "Capsule", "Bottle", "Inhaler", "Vial", "Tube", "Sachet"];

export function InventoryPage() {
  const [params] = useSearchParams();
  const medicines = usePharmaStore((state) => state.medicines);
  const inventoryLogs = usePharmaStore((state) => state.inventoryLogs);
  const updateMedicine = usePharmaStore((state) => state.updateMedicine);
  const deleteMedicine = usePharmaStore((state) => state.deleteMedicine);
  const adjustStock = usePharmaStore((state) => state.adjustStock);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Medicine | null>(null);
  const highlightedMedicine = params.get("medicine");

  const filteredData = React.useMemo(
    () => medicines.filter((medicine) => category === "All" || medicine.category === category),
    [category, medicines]
  );

  const columns = React.useMemo<ColumnDef<Medicine>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
            Medicine
            <ArrowUpDown />
          </Button>
        ),
        cell: ({ row }) => {
          const medicine = row.original;
          return (
            <div className="min-w-56">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{medicine.name}</p>
                {highlightedMedicine === medicine.id ? <Badge variant="info">selected</Badge> : null}
              </div>
              <p className="text-xs text-muted-foreground">{medicine.genericName}</p>
            </div>
          );
        }
      },
      {
        accessorKey: "category",
        header: "Category",
        cell: ({ row }) => <Badge variant="secondary">{row.original.category}</Badge>
      },
      {
        accessorKey: "batchNumber",
        header: "Batch",
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.batchNumber}</p>
            <p className="text-xs text-muted-foreground">{row.original.barcode}</p>
          </div>
        )
      },
      {
        accessorKey: "quantity",
        header: "Stock",
        cell: ({ row }) => {
          const medicine = row.original;
          const level = Math.min(100, (medicine.quantity / Math.max(medicine.reorderLevel, 1)) * 100);
          return (
            <div className="w-36">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-semibold">{medicine.quantity}</span>
                <Badge variant={medicine.quantity <= medicine.reorderLevel ? "warning" : "success"}>{medicine.unitType}</Badge>
              </div>
              <Progress value={level} />
            </div>
          );
        }
      },
      {
        accessorKey: "expiryDate",
        header: "Expiry",
        cell: ({ row }) => {
          const days = daysUntil(row.original.expiryDate);
          return (
            <div>
              <p className="font-medium">{formatDate(row.original.expiryDate)}</p>
              <p className={days <= 90 ? "text-xs font-semibold text-warning-foreground" : "text-xs text-muted-foreground"}>
                {days > 0 ? `${days} days left` : "Expired"}
              </p>
            </div>
          );
        }
      },
      {
        accessorKey: "sellingPrice",
        header: "Price",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold">{formatMoney(row.original.sellingPrice)}</p>
            <p className="text-xs text-muted-foreground">Cost {formatMoney(row.original.buyingPrice)}</p>
          </div>
        )
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <div className="flex justify-end gap-1">
            <Button variant="ghost" size="icon" aria-label="Edit medicine" onClick={() => {
              setEditing(row.original);
              setDialogOpen(true);
            }}>
              <Edit />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Record damaged stock" onClick={() => adjustStock(row.original.id, -1, "damage", "Single unit marked as damaged from inventory page.")}>
              <PackageMinus />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Delete medicine" onClick={() => deleteMedicine(row.original.id)}>
              <Trash2 />
            </Button>
          </div>
        )
      }
    ],
    [adjustStock, deleteMedicine, highlightedMedicine]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  });

  function exportInventory() {
    const csv = [
      "Name,Generic,Brand,Category,Batch,Barcode,Quantity,Expiry,Supplier,Selling Price (KES)",
      ...medicines.map((medicine) =>
        [
          medicine.name,
          medicine.genericName,
          medicine.brand,
          medicine.category,
          medicine.batchNumber,
          medicine.barcode,
          medicine.quantity,
          medicine.expiryDate,
          medicine.supplier,
          medicine.sellingPrice
        ].join(",")
      )
    ].join("\n");
    downloadFile("pharmaos-inventory.csv", csv);
    toast.success("Inventory export downloaded");
  }

  return (
    <MotionPage>
      <PageHeader
        title="Medicine inventory"
        description="Batch-aware medicine control with barcode scanning, expiry tracking, low-stock intelligence, and auditable movement logs."
        action={
          <>
            <Button variant="outline" onClick={() => toast.info("CSV import parser ready for backend upload endpoint")}>
              <FileUp />
              Import
            </Button>
            <Button variant="outline" onClick={exportInventory}>
              <Download />
              Export
            </Button>
            <Button
              variant="premium"
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
            >
              <Plus />
              Add medicine
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <InventoryStat title="Total SKUs" value={`${medicines.length}`} hint="Across active branch" />
        <InventoryStat title="Low stock" value={`${medicines.filter((item) => item.quantity <= item.reorderLevel).length}`} hint="Needs restock review" />
        <InventoryStat title="Expiry watch" value={`${medicines.filter((item) => daysUntil(item.expiryDate) <= 90).length}`} hint="Within 90 days" />
      </div>

      <Tabs defaultValue="inventory">
        <TabsList className="w-full justify-start overflow-x-auto md:w-auto">
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="scanner">Scanner</TabsTrigger>
          <TabsTrigger value="logs">Movement logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory">
          <Card>
            <CardHeader className="gap-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <CardTitle>Stock register</CardTitle>
                  <CardDescription>Search, filter, edit, and audit every batch.</CardDescription>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <SearchInput value={globalFilter ?? ""} onChange={setGlobalFilter} placeholder="Search name, barcode, batch..." />
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="sm:w-48">
                      <Filter />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categories.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-lg border">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <TableHead key={header.id}>
                              {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                            </TableHead>
                          ))}
                        </TableRow>
                      ))}
                    </TableHeader>
                    <TableBody>
                      {table.getRowModel().rows.length ? (
                        table.getRowModel().rows.map((row) => (
                          <TableRow key={row.id} data-state={highlightedMedicine === row.original.id ? "selected" : undefined}>
                            {row.getVisibleCells().map((cell) => (
                              <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                            ))}
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={columns.length}>
                            <EmptyState title="No medicines found" description="Try a different search or category filter." />
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
                    Previous
                  </Button>
                  <Button variant="outline" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scanner">
          <ScannerPanel />
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Inventory movement history</CardTitle>
              <CardDescription>Stock changes are recorded for audit and reconciliation.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {inventoryLogs.map((log) => (
                <div key={log.id} className="flex flex-col gap-2 rounded-lg border bg-background/60 p-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-semibold">{log.medicineName}</p>
                    <p className="text-sm text-muted-foreground">{log.note}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={log.quantity > 0 ? "success" : log.type === "damage" ? "destructive" : "secondary"}>
                      {log.quantity > 0 ? "+" : ""}
                      {log.quantity}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{formatDate(log.createdAt)}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {medicines.map((medicine) => (
              <Card key={medicine.id}>
                <CardHeader>
                  <CardTitle className="text-base">{medicine.name}</CardTitle>
                  <CardDescription>{medicine.supplier}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-3xl font-semibold">{medicine.quantity}</p>
                      <p className="text-sm text-muted-foreground">Current stock</p>
                    </div>
                    <Badge variant={medicine.quantity <= medicine.reorderLevel ? "warning" : "success"}>
                      Reorder {medicine.reorderLevel}
                    </Badge>
                  </div>
                  <Progress className="mt-4" value={Math.min(100, (medicine.quantity / Math.max(medicine.reorderLevel * 2, 1)) * 100)} />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <MedicineDialog open={dialogOpen} onOpenChange={setDialogOpen} medicine={editing} onDone={() => {
        setDialogOpen(false);
        setEditing(null);
      }} />
      <FloatingAction
        onClick={() => {
          setEditing(null);
          setDialogOpen(true);
        }}
      >
        <Plus />
        Quick add
      </FloatingAction>
    </MotionPage>
  );
}

function InventoryStat({ title, value, hint }: { title: string; value: string; hint: string }) {
  return (
    <Card className="glass-panel">
      <CardContent className="p-5">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="mt-3 text-3xl font-semibold">{value}</p>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function ScannerPanel() {
  const medicines = usePharmaStore((state) => state.medicines);
  const [value, setValue] = React.useState("");
  const [lastScan, setLastScan] = React.useState("No scan yet");
  const matched = medicines.find((medicine) => medicine.barcode === value || medicine.name.toLowerCase().includes(value.toLowerCase()));

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Barcode and QR scanning</CardTitle>
        <CardDescription>Camera scanner architecture is ready for ZXing and html5-qrcode. Manual scan mode is enabled for demos.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <div className="scan-grid relative flex min-h-80 items-center justify-center overflow-hidden rounded-lg border bg-emerald-950 text-white">
          <div className="absolute inset-x-10 top-1/2 h-0.5 bg-teal-300 shadow-[0_0_24px_rgba(45,212,191,.85)] animate-scan" />
          <div className="rounded-lg border border-teal-300/80 p-12 text-center shadow-glow">
            <ScanLine className="mx-auto mb-4" />
            <p className="font-semibold">Live camera overlay</p>
            <p className="mt-2 max-w-xs text-sm text-teal-50/80">Connects to ZXing or html5-qrcode when camera permissions are available.</p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Manual barcode or medicine name</Label>
            <div className="flex gap-2">
              <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="616123456706" />
              <Button
                variant="premium"
                onClick={() => {
                  const result = createManualScanResult(value || "616123456706");
                  setValue(result.text);
                  setLastScan(`${result.provider} / ${result.format} / ${result.text}`);
                  toast.success("Scan captured");
                }}
              >
                <Barcode />
                Scan
              </Button>
            </div>
          </div>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold text-muted-foreground">Last scan</p>
              <p className="mt-2 font-medium">{lastScan}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              {matched ? (
                <>
                  <Badge variant="success">Inventory match</Badge>
                  <h3 className="mt-3 text-xl font-semibold">{matched.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{matched.brand} - {matched.batchNumber}</p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-secondary p-3">
                      <p className="text-muted-foreground">Stock</p>
                      <p className="text-lg font-semibold">{matched.quantity}</p>
                    </div>
                    <div className="rounded-lg bg-secondary p-3">
                      <p className="text-muted-foreground">Expiry</p>
                      <p className="text-lg font-semibold">{formatDate(matched.expiryDate)}</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Badge variant="warning">No match</Badge>
                  <p className="mt-3 text-sm text-muted-foreground">Scan a barcode or search by medicine name to auto-fill inventory workflows.</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}

function MedicineDialog({
  open,
  onOpenChange,
  medicine,
  onDone
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicine: Medicine | null;
  onDone: () => void;
}) {
  const addMedicine = usePharmaStore((state) => state.addMedicine);
  const updateMedicine = usePharmaStore((state) => state.updateMedicine);
  const suppliers = usePharmaStore((state) => state.suppliers);
  const form = useForm<MedicineFormValues>({
    resolver: zodResolver(medicineSchema),
    values: medicine
      ? {
          name: medicine.name,
          genericName: medicine.genericName,
          brand: medicine.brand,
          category: medicine.category,
          batchNumber: medicine.batchNumber,
          barcode: medicine.barcode,
          quantity: medicine.quantity,
          unitType: medicine.unitType,
          buyingPrice: medicine.buyingPrice,
          sellingPrice: medicine.sellingPrice,
          manufacturingDate: medicine.manufacturingDate,
          expiryDate: medicine.expiryDate,
          supplier: medicine.supplier,
          reorderLevel: medicine.reorderLevel,
          description: medicine.description,
          storageInstructions: medicine.storageInstructions
        }
      : {
          name: "",
          genericName: "",
          brand: "",
          category: "Analgesic",
          batchNumber: `BCH-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000 + 1000)}`,
          barcode: `${Math.floor(616123456000 + Math.random() * 900)}`,
          quantity: 0,
          unitType: "Tablet",
          buyingPrice: 0,
          sellingPrice: 0,
          manufacturingDate: new Date().toISOString().slice(0, 10),
          expiryDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString().slice(0, 10),
          supplier: suppliers[0]?.name || "KEMSA Nairobi Depot",
          reorderLevel: 20,
          description: "",
          storageInstructions: "Store at room temperature."
        }
  });

  function submit(values: MedicineFormValues) {
    if (medicine) {
      updateMedicine(medicine.id, values);
    } else {
      addMedicine(values);
    }
    onDone();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <span className="hidden" />
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{medicine ? "Edit medicine" : "Add medicine"}</DialogTitle>
          <DialogDescription>Maintain batch, pricing, barcode, supplier, and storage data.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={form.handleSubmit(submit)}>
          <FormField label="Name" error={form.formState.errors.name?.message}>
            <Input {...form.register("name")} />
          </FormField>
          <FormField label="Generic name" error={form.formState.errors.genericName?.message}>
            <Input {...form.register("genericName")} />
          </FormField>
          <FormField label="Brand" error={form.formState.errors.brand?.message}>
            <Input {...form.register("brand")} />
          </FormField>
          <FormField label="Category" error={form.formState.errors.category?.message}>
            <Select value={form.watch("category")} onValueChange={(value) => form.setValue("category", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {categories.filter((item) => item !== "All").map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Batch number" error={form.formState.errors.batchNumber?.message}>
            <Input {...form.register("batchNumber")} />
          </FormField>
          <FormField label="Barcode" error={form.formState.errors.barcode?.message}>
            <div className="flex gap-2">
              <Input {...form.register("barcode")} />
              <Button type="button" variant="outline" onClick={() => form.setValue("barcode", `${Math.floor(616123456000 + Math.random() * 900)}`)}>
                <Barcode />
              </Button>
            </div>
          </FormField>
          <FormField label="Quantity" error={form.formState.errors.quantity?.message}>
            <Input type="number" {...form.register("quantity")} />
          </FormField>
          <FormField label="Unit type" error={form.formState.errors.unitType?.message}>
            <Select value={form.watch("unitType")} onValueChange={(value) => form.setValue("unitType", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {units.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Buying price" error={form.formState.errors.buyingPrice?.message}>
            <Input type="number" step="0.01" {...form.register("buyingPrice")} />
          </FormField>
          <FormField label="Selling price" error={form.formState.errors.sellingPrice?.message}>
            <Input type="number" step="0.01" {...form.register("sellingPrice")} />
          </FormField>
          <FormField label="Manufacturing date" error={form.formState.errors.manufacturingDate?.message}>
            <Input type="date" {...form.register("manufacturingDate")} />
          </FormField>
          <FormField label="Expiry date" error={form.formState.errors.expiryDate?.message}>
            <Input type="date" {...form.register("expiryDate")} />
          </FormField>
          <FormField label="Supplier" error={form.formState.errors.supplier?.message}>
            <Select value={form.watch("supplier")} onValueChange={(value) => form.setValue("supplier", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {suppliers.map((item) => (
                    <SelectItem key={item.id} value={item.name}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Reorder level" error={form.formState.errors.reorderLevel?.message}>
            <Input type="number" {...form.register("reorderLevel")} />
          </FormField>
          <FormField label="Description" error={form.formState.errors.description?.message}>
            <Textarea {...form.register("description")} />
          </FormField>
          <FormField label="Storage instructions" error={form.formState.errors.storageInstructions?.message}>
            <Textarea {...form.register("storageInstructions")} />
          </FormField>
          <DialogFooter className="md:col-span-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" variant="premium">
              {medicine ? "Save changes" : "Add medicine"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}
