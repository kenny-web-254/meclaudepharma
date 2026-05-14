import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, ArrowUpRight, Box, Search } from "lucide-react";
import * as React from "react";
import { Button, Card, CardContent, Input, Skeleton } from "@/components/ui";
import { cn } from "@/lib/utils";

export function MotionPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className={cn("flex flex-col gap-6", className)}
    >
      {children}
    </motion.main>
  );
}

export function PageHeader({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-normal text-foreground md:text-4xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground md:text-base">{description}</p>
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  delta,
  tone = "emerald"
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  delta: string;
  tone?: "emerald" | "sky" | "teal" | "amber";
}) {
  const toneClass = {
    emerald: "from-emerald-500/18 text-emerald-700 dark:text-emerald-300",
    sky: "from-sky-500/18 text-sky-700 dark:text-sky-300",
    teal: "from-teal-500/18 text-teal-700 dark:text-teal-300",
    amber: "from-amber-500/18 text-amber-700 dark:text-amber-300"
  }[tone];

  return (
    <Card className="overflow-hidden border-white/70 bg-white/82 shadow-card backdrop-blur-xl transition-all hover:-translate-y-1 hover:shadow-premium dark:border-white/10 dark:bg-card/74">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-3 text-2xl font-semibold tracking-normal">{value}</p>
          </div>
          <div className={cn("rounded-lg bg-gradient-to-br to-transparent p-3", toneClass)}>
            <Icon />
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-success">
          <ArrowUpRight />
          <span>{delta}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search"
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-10" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className="border-dashed bg-background/60">
      <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
        <div className="rounded-lg bg-secondary p-4 text-primary">
          <Box />
        </div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
        </div>
        {action}
      </CardContent>
    </Card>
  );
}

export function LoadingGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-8 w-36" />
            <Skeleton className="mt-6 h-3 w-24" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function RiskStrip({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-warning/20 bg-warning/10 px-4 py-3 text-sm text-warning-foreground">
      <AlertTriangle />
      <div>{children}</div>
    </div>
  );
}

export function FloatingAction({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <Button
      onClick={onClick}
      size="lg"
      className="fixed bottom-24 right-4 z-20 rounded-full shadow-premium md:bottom-8 md:right-8"
      variant="premium"
    >
      {children}
    </Button>
  );
}
