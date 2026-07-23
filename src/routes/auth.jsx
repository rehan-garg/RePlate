import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/hooks/useAuth";
import { DASHBOARD_ROUTE, ROLES } from "@/constants";
const searchSchema = z.object({
  mode: z.enum(["login", "register"]).catch("login"),
});

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get("mode") || "login";
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [role, setRole] = useState("restaurant");
  const [loading, setLoading] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    password: "",
    organization: "",
  });
  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const emailToUse =
        loginForm.email.trim() ||
        (role === "admin" ? "rehangrg2007@gmail.com" : `${role}@replate.org`);
      const pwdToUse =
        loginForm.password ||
        (loginForm.email ? "" : role === "admin" ? "Rehan@7002" : "password123");
      const u = await login(emailToUse, pwdToUse, role);
      toast.success(`Welcome back, ${u.name}`);
      navigate(DASHBOARD_ROUTE[u.role]);
    } catch (err) {
      toast.error(err?.message || "Sign-in failed. Please check your email and password.");
    } finally {
      setLoading(false);
    }
  }
  async function handleRegister(e) {
    e.preventDefault();
    if (!regForm.email.trim() || !regForm.password) {
      toast.error("Please enter email and password to sign up.");
      return;
    }
    setLoading(true);
    try {
      const u = await register({ ...regForm, role });
      toast.success(`Account created \u2014 welcome, ${u.name}!`);
      navigate(DASHBOARD_ROUTE[u.role]);
    } catch (err) {
      toast.error(err?.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="mb-6 inline-flex">
            <Logo />
          </Link>
          <div className="card-elevated p-8">
            <Tabs value={mode} onValueChange={(v) => navigate(`/auth?mode=${v}`)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Sign in</TabsTrigger>
                <TabsTrigger value="register">Create account</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="mt-6">
                <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sign in to continue rescuing meals.
                </p>
                <form onSubmit={handleLogin} className="mt-6 space-y-4">
                  <RoleSelector role={role} onChange={setRole} />
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@kitchen.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <a href="#" className="text-xs text-primary hover:underline">
                        Forgot password?
                      </a>
                    </div>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Signing in\u2026" : "Sign in"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Demo mode — leave fields empty to sign in as this role.
                  </p>
                </form>
              </TabsContent>

              <TabsContent value="register" className="mt-6">
                <h1 className="text-2xl font-semibold tracking-tight">Join RePlate</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create an account and start rescuing meals in minutes.
                </p>
                <form onSubmit={handleRegister} className="mt-6 space-y-4">
                  <RoleSelector role={role} onChange={setRole} />
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      required
                      placeholder="Priya Nair"
                      value={regForm.name}
                      onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    />
                  </div>
                  {(role === "restaurant" || role === "ngo") && (
                    <div className="space-y-1.5">
                      <Label htmlFor="org">Organization</Label>
                      <Input
                        id="org"
                        placeholder={role === "restaurant" ? "Cafe Verde" : "Robin Hood Army"}
                        value={regForm.organization}
                        onChange={(e) => setRegForm({ ...regForm, organization: e.target.value })}
                      />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-email">Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      required
                      placeholder="you@kitchen.com"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-password">Password</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      required
                      placeholder="At least 8 characters"
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating account\u2026" : "Create account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
function RoleSelector({ role, onChange }) {
  return (
    <div className="space-y-2">
      <Label>I am a</Label>
      <RadioGroup
        value={role}
        onValueChange={(v) => onChange(v)}
        className="grid grid-cols-2 gap-2"
      >
        {ROLES.map((r) => (
          <label
            key={r.value}
            htmlFor={`role-${r.value}`}
            className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-left transition-colors ${role === r.value ? "border-primary bg-primary-soft" : "hover:bg-muted/50"}`}
          >
            <RadioGroupItem id={`role-${r.value}`} value={r.value} className="mt-0.5" />
            <div className="min-w-0">
              <div className="text-sm font-medium">{r.label}</div>
              <div className="truncate text-xs text-muted-foreground">{r.description}</div>
            </div>
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}
