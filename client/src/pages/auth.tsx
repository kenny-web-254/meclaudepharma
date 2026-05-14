import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, Eye, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { Badge, Button, Card, CardContent, Input, Label, Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { usePharmaStore } from "@/store/pharmaStore";
import type { Role } from "@/types";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2),
  role: z.enum(["Admin", "Pharmacist", "Cashier", "Store Manager"])
});

const emailSchema = z.object({
  email: z.string().email()
});

const resetSchema = z.object({
  password: z.string().min(8),
  confirmPassword: z.string().min(8)
}).refine((values) => values.password === values.confirmPassword, {
  message: "Passwords must match",
  path: ["confirmPassword"]
});

export function AuthLayout({ children }: { children: React.ReactNode }) {
  const user = usePharmaStore((state) => state.user);
  const location = useLocation();

  if (user) {
    return <Navigate to={(location.state as { from?: { pathname: string } })?.from?.pathname || "/"} replace />;
  }

  return (
    <div className="min-h-screen bg-mesh-light px-4 py-8 dark:bg-mesh-dark">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-8 lg:grid-cols-[1.05fr_.95fr]">
        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="hidden lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 text-white shadow-glow">
              <ShieldCheck />
            </div>
            <div>
              <p className="text-xl font-semibold">PharmaOS</p>
              <p className="text-sm text-muted-foreground">AI-powered pharmacy operating system</p>
            </div>
          </div>
          <h1 className="max-w-2xl text-5xl font-semibold leading-tight tracking-normal text-foreground">
            Run the pharmacy floor, stockroom, prescriptions, and intelligence layer from one calm command center.
          </h1>
          <div className="mt-8 grid max-w-2xl grid-cols-2 gap-4">
            {[
              ["OCR-ready scanning", "Vision pipeline for prescriptions and medicine labels."],
              ["Offline-first PWA", "App shell, cached data, install flow, retry sync."],
              ["Fast clinical POS", "Barcode search, receipt printing, low-friction checkout."],
              ["Enterprise controls", "RBAC, audit logs, supplier and purchase workflows."]
            ].map(([title, text]) => (
              <Card key={title} className="glass-panel border-white/70">
                <CardContent className="p-5">
                  <Sparkles className="mb-4 text-primary" />
                  <p className="font-semibold">{title}</p>
                  <p className="mt-2 text-sm leading-5 text-muted-foreground">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.section>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
          <Card className="glass-panel mx-auto max-w-md border-white/80">
            <CardContent className="p-6 sm:p-8">{children}</CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const login = usePharmaStore((state) => state.login);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "admin@pharmaos.local", password: "password123" }
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setLoading(true);
    try {
      await login(values.email, values.password);
      navigate("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-normal">Welcome back</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to the PharmaOS command center.</p>
        </div>
        <Badge variant="success">Secure</Badge>
      </div>
      <form className="flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)}>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" {...form.register("email")} autoComplete="email" />
          </div>
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <div className="relative">
            <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" type="password" {...form.register("password")} autoComplete="current-password" />
          </div>
        </Field>
        <div className="flex items-center justify-between text-sm">
          <Link to="/forgot-password" className="font-semibold text-primary">
            Forgot password?
          </Link>
          <span className="text-muted-foreground">Demo password prefilled</span>
        </div>
        <Button type="submit" variant="premium" size="lg" disabled={loading}>
          {loading ? "Signing in..." : "Enter PharmaOS"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          New pharmacy team?{" "}
          <Link className="font-semibold text-primary" to="/register">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const registerUser = usePharmaStore((state) => state.register);
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("Pharmacist");
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", role }
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    await registerUser({ ...values, role });
    navigate("/");
  }

  return (
    <AuthLayout>
      <Link to="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <ArrowLeft />
        Back to login
      </Link>
      <h2 className="text-2xl font-semibold tracking-normal">Create your workspace</h2>
      <p className="mt-2 text-sm text-muted-foreground">Set up a staff account with role-aware permissions.</p>
      <form className="mt-8 flex flex-col gap-5" onSubmit={form.handleSubmit(onSubmit)}>
        <Field label="Full name" error={form.formState.errors.name?.message}>
          <div className="relative">
            <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-10" {...form.register("name")} />
          </div>
        </Field>
        <Field label="Email" error={form.formState.errors.email?.message}>
          <Input {...form.register("email")} type="email" />
        </Field>
        <Field label="Role" error={form.formState.errors.role?.message}>
          <Select
            value={role}
            onValueChange={(value) => {
              setRole(value as Role);
              form.setValue("role", value as Role);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select role" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {["Admin", "Pharmacist", "Cashier", "Store Manager"].map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Password" error={form.formState.errors.password?.message}>
          <Input {...form.register("password")} type="password" />
        </Field>
        <Button type="submit" variant="premium" size="lg">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}

export function ForgotPasswordPage() {
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" }
  });

  return (
    <AuthLayout>
      <Link to="/login" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <ArrowLeft />
        Back to login
      </Link>
      <h2 className="text-2xl font-semibold tracking-normal">Reset access</h2>
      <p className="mt-2 text-sm text-muted-foreground">We will send a secure reset link if the account exists.</p>
      <form
        className="mt-8 flex flex-col gap-5"
        onSubmit={form.handleSubmit(() => toast.success("Password reset link queued"))}
      >
        <Field label="Work email" error={form.formState.errors.email?.message}>
          <Input type="email" {...form.register("email")} />
        </Field>
        <Button type="submit" variant="premium" size="lg">
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" }
  });

  return (
    <AuthLayout>
      <h2 className="text-2xl font-semibold tracking-normal">Set new password</h2>
      <p className="mt-2 text-sm text-muted-foreground">Choose a strong password for your staff account.</p>
      <form
        className="mt-8 flex flex-col gap-5"
        onSubmit={form.handleSubmit(() => {
          toast.success("Password updated");
          navigate("/login");
        })}
      >
        <Field label="New password" error={form.formState.errors.password?.message}>
          <Input type="password" {...form.register("password")} />
        </Field>
        <Field label="Confirm password" error={form.formState.errors.confirmPassword?.message}>
          <Input type="password" {...form.register("confirmPassword")} />
        </Field>
        <Button type="submit" variant="premium" size="lg">
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}

export function AuthFeaturePanel() {
  return (
    <Card className="glass-panel">
      <CardContent className="p-5">
        <Building2 className="mb-4 text-primary" />
        <p className="font-semibold">Multi-branch ready</p>
        <p className="mt-2 text-sm text-muted-foreground">Branch-aware staff, inventory, reporting, and audit architecture.</p>
        <Button className="mt-4" variant="outline">
          <Eye />
          Preview controls
        </Button>
      </CardContent>
    </Card>
  );
}
