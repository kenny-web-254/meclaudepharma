import { Command as CommandPrimitive } from "cmdk";
import {
  Bell,
  Boxes,
  Building2,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  FileBarChart,
  Home,
  LogOut,
  Menu,
  Moon,
  PackagePlus,
  Pill,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Sun,
  Truck,
  UserRound,
  UsersRound,
  Wifi,
  WifiOff
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import * as React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  ScrollArea,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from "@/components/ui";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { cn, initials } from "@/lib/utils";
import { readSyncQueue } from "@/services/pwa";
import { usePharmaStore } from "@/store/pharmaStore";
import type { Role } from "@/types";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/", icon: Home, roles: ["Admin", "Pharmacist", "Cashier", "Store Manager"] },
  { label: "Inventory", href: "/inventory", icon: Pill, roles: ["Admin", "Pharmacist", "Store Manager"] },
  { label: "POS", href: "/pos", icon: ShoppingCart, roles: ["Admin", "Pharmacist", "Cashier"] },
  { label: "Customers", href: "/customers", icon: UsersRound, roles: ["Admin", "Pharmacist", "Cashier"] },
  { label: "Suppliers", href: "/suppliers", icon: Truck, roles: ["Admin", "Store Manager"] },
  { label: "Restocking", href: "/purchases", icon: PackagePlus, roles: ["Admin", "Store Manager"] },
  { label: "Reports", href: "/reports", icon: FileBarChart, roles: ["Admin", "Store Manager"] },
  { label: "Notifications", href: "/notifications", icon: Bell, roles: ["Admin", "Pharmacist", "Cashier", "Store Manager"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["Admin"] }
] as const;

const mobileItems = navItems.filter((item) => ["/", "/inventory", "/pos", "/settings"].includes(item.href));

export function AppShell() {
  const user = usePharmaStore((state) => state.user);
  const settings = usePharmaStore((state) => state.settings);
  const logout = usePharmaStore((state) => state.logout);
  const toggleDarkMode = usePharmaStore((state) => state.toggleDarkMode);
  const sidebarCollapsed = usePharmaStore((state) => state.sidebarCollapsed);
  const setSidebarCollapsed = usePharmaStore((state) => state.setSidebarCollapsed);
  const commandOpen = usePharmaStore((state) => state.commandOpen);
  const setCommandOpen = usePharmaStore((state) => state.setCommandOpen);
  const notifications = usePharmaStore((state) => state.notifications);
  const unread = notifications.filter((item) => !item.read).length;
  const online = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", settings.darkMode);
  }, [settings.darkMode]);

  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "F2") {
        event.preventDefault();
        navigate("/pos");
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate, setCommandOpen]);

  const allowedItems = navItems.filter((item) => user && item.roles.includes(user.role));
  const isActiveRoute = React.useCallback(
    (href: string) => (href === "/" ? location.pathname === "/" : location.pathname.startsWith(href)),
    [location.pathname]
  );

  return (
    <TooltipProvider delayDuration={120}>
      <div className={cn("min-h-screen bg-mesh-light pb-20 dark:bg-mesh-dark md:pb-0")}>
        <OfflineBanner online={online} />
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 hidden border-r border-white/70 bg-white/80 backdrop-blur-2xl transition-all dark:border-white/10 dark:bg-card/72 md:flex md:flex-col",
            sidebarCollapsed ? "w-20" : "w-72"
          )}
        >
          <div className="flex h-20 items-center justify-between px-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 text-white shadow-glow">
                <ShieldCheck />
              </div>
              {!sidebarCollapsed ? (
                <div>
                  <p className="text-lg font-semibold">PharmaOS</p>
                  <p className="text-xs text-muted-foreground">Clinical command</p>
                </div>
              ) : null}
            </Link>
            <Button variant="ghost" size="icon" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} aria-label="Collapse sidebar">
              <ChevronLeft className={cn("transition-transform", sidebarCollapsed && "rotate-180")} />
            </Button>
          </div>
          <ScrollArea className="flex-1 px-3">
            <nav className="flex flex-col gap-1">
              {allowedItems.map((item) => (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      to={item.href}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground",
                        isActiveRoute(item.href) && "bg-primary text-primary-foreground shadow-card hover:bg-primary hover:text-primary-foreground",
                        sidebarCollapsed && "justify-center px-0"
                      )}
                    >
                      <item.icon />
                      {!sidebarCollapsed ? <span>{item.label}</span> : null}
                    </Link>
                  </TooltipTrigger>
                  {sidebarCollapsed ? <TooltipContent side="right">{item.label}</TooltipContent> : null}
                </Tooltip>
              ))}
            </nav>
          </ScrollArea>
          <div className="p-4">
            <Card className={cn("border-primary/15 bg-gradient-to-br from-emerald-500/10 via-teal-500/8 to-sky-500/10", sidebarCollapsed && "hidden")}>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles />
                  AI stock signal
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  Metformin and Cetirizine should be included in the next supplier order.
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>

        <div className={cn("transition-all md:pl-72", sidebarCollapsed && "md:pl-20")}>
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/72 backdrop-blur-2xl dark:border-white/10 dark:bg-background/72">
            <div className="flex h-20 items-center gap-3 px-4 md:px-8">
              <Button className="md:hidden" variant="ghost" size="icon" aria-label="Open command palette" onClick={() => setCommandOpen(true)}>
                <Menu />
              </Button>
              <button
                onClick={() => setCommandOpen(true)}
                className="hidden h-11 min-w-72 items-center gap-3 rounded-lg border bg-background/75 px-3 text-left text-sm text-muted-foreground shadow-sm transition hover:bg-accent md:flex"
              >
                <Search />
                <span className="flex-1">Search medicines, invoices, customers...</span>
                <kbd className="rounded border bg-muted px-1.5 py-0.5 text-xs">Ctrl K</kbd>
              </button>
              <div className="ml-auto flex items-center gap-2">
                <Badge variant={online ? "success" : "warning"} className="hidden gap-1 md:inline-flex">
                  {online ? <Wifi /> : <WifiOff />}
                  {online ? "Online" : "Offline"}
                </Badge>
                <Button variant="ghost" size="icon" onClick={toggleDarkMode} aria-label="Toggle theme">
                  {settings.darkMode ? <Sun /> : <Moon />}
                </Button>
                <Button variant="ghost" size="icon" asChild aria-label="Notifications">
                  <Link to="/notifications" className="relative">
                    <Bell />
                    {unread ? <span className="absolute right-2 top-2 size-2 rounded-full bg-destructive" /> : null}
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-11 gap-3 rounded-lg px-2">
                      <Avatar className="size-9">
                        <AvatarFallback>{initials(user?.name || "PO")}</AvatarFallback>
                      </Avatar>
                      <span className="hidden text-left md:block">
                        <span className="block text-sm font-semibold">{user?.name}</span>
                        <span className="block text-xs text-muted-foreground">{user?.role}</span>
                      </span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>{settings.pharmacyName}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem onClick={() => navigate("/settings")}>
                        <Settings />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={logout}>
                        <LogOut />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <div className="px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </div>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/88 px-2 py-2 backdrop-blur-2xl md:hidden">
          <div className="grid grid-cols-5 gap-1">
            {mobileItems
              .filter((item) => user && item.roles.includes(user.role))
              .map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "flex h-14 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-semibold text-muted-foreground",
                    isActiveRoute(item.href) && "bg-primary text-primary-foreground"
                  )}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              ))}
          </div>
        </nav>

        <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} items={allowedItems} />
      </div>
    </TooltipProvider>
  );
}

function OfflineBanner({ online }: { online: boolean }) {
  const queued = readSyncQueue().length;
  if (online && queued === 0) return null;
  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-warning px-3 py-2 text-xs font-semibold text-warning-foreground">
      {online ? <Wifi /> : <WifiOff />}
      {online ? `${queued} offline operation${queued === 1 ? "" : "s"} ready to sync` : "Offline mode active. PharmaOS is using cached app data."}
    </div>
  );
}

function CommandPalette({
  open,
  onOpenChange,
  items
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: NavItem[];
}) {
  const navigate = useNavigate();
  const medicines = usePharmaStore((state) => state.medicines);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Command palette</DialogTitle>
          <DialogDescription>Search PharmaOS modules and inventory.</DialogDescription>
        </DialogHeader>
        <CommandPrimitive className="flex flex-col">
          <div className="flex items-center gap-3 border-b px-4">
            <Search className="text-muted-foreground" />
            <CommandPrimitive.Input
              autoFocus
              placeholder="Jump to modules, medicines, customers..."
              className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <CommandPrimitive.List className="max-h-96 overflow-y-auto p-2">
            <CommandPrimitive.Empty className="p-6 text-center text-sm text-muted-foreground">
              No results found.
            </CommandPrimitive.Empty>
            <CommandPrimitive.Group heading="Modules" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground">
              {items.map((item) => (
                <CommandPrimitive.Item
                  key={item.href}
                  value={item.label}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm aria-selected:bg-accent"
                  onSelect={() => {
                    navigate(item.href);
                    onOpenChange(false);
                  }}
                >
                  <item.icon />
                  {item.label}
                </CommandPrimitive.Item>
              ))}
            </CommandPrimitive.Group>
            <CommandPrimitive.Group heading="Inventory" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground">
              {medicines.slice(0, 8).map((medicine) => (
                <CommandPrimitive.Item
                  key={medicine.id}
                  value={`${medicine.name} ${medicine.barcode}`}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm aria-selected:bg-accent"
                  onSelect={() => {
                    navigate(`/inventory?medicine=${medicine.id}`);
                    onOpenChange(false);
                  }}
                >
                  <Pill />
                  <span className="flex-1">{medicine.name}</span>
                  <Badge variant={medicine.quantity <= medicine.reorderLevel ? "warning" : "secondary"}>{medicine.quantity}</Badge>
                </CommandPrimitive.Item>
              ))}
            </CommandPrimitive.Group>
            <CommandPrimitive.Group heading="Quick actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground">
              {[
                { label: "Open POS", href: "/pos", icon: CreditCard },
                { label: "New purchase order", href: "/purchases", icon: Boxes },
                { label: "Branch settings", href: "/settings", icon: Building2 }
              ].map((item) => (
                <CommandPrimitive.Item
                  key={item.href}
                  value={item.label}
                  className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm aria-selected:bg-accent"
                  onSelect={() => {
                    navigate(item.href);
                    onOpenChange(false);
                  }}
                >
                  <item.icon />
                  {item.label}
                </CommandPrimitive.Item>
              ))}
            </CommandPrimitive.Group>
          </CommandPrimitive.List>
        </CommandPrimitive>
      </DialogContent>
    </Dialog>
  );
}
