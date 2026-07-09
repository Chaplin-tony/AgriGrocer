import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sprout } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/contexts/AuthContext";

const signUpSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8, "Min 8 characters").max(72),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(20).optional(),
  farmName: z.string().trim().max(100).optional(),
});

const Auth = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = params.get("role") === "vendor" ? "vendor" : "customer";
  const redirect = params.get("redirect") || "/";
  const { user, loading } = useAuth();

  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [role, setRole] = useState<"customer" | "vendor">(initialRole);
  const [busy, setBusy] = useState(false);

  // Sign-in form
  const [siEmail, setSiEmail] = useState("");
  const [siPwd, setSiPwd] = useState("");

  // Sign-up form
  const [suEmail, setSuEmail] = useState("");
  const [suPwd, setSuPwd] = useState("");
  const [suName, setSuName] = useState("");
  const [suPhone, setSuPhone] = useState("");
  const [suFarm, setSuFarm] = useState("");

  useEffect(() => {
    document.title = "Sign in · AgriGrocer";
    if (!loading && user) navigate(redirect, { replace: true });
  }, [user, loading, navigate, redirect]);

  useEffect(() => { if (initialRole === "vendor") setTab("signup"); }, [initialRole]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: siEmail.trim(), password: siPwd });
    setBusy(false);
    if (error) {
      toast.error(error.message.includes("Invalid") ? "Wrong email or password" : error.message);
      return;
    }
    toast.success("Welcome back!");
    navigate(redirect, { replace: true });
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = signUpSchema.safeParse({
      email: suEmail, password: suPwd, fullName: suName, phone: suPhone, farmName: suFarm,
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }

    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: suEmail.trim(),
      password: suPwd,
      options: {
        emailRedirectTo: `${window.location.origin}/`,
        data: { full_name: suName, phone: suPhone, role, farm_name: suFarm },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message.includes("already") ? "An account with this email already exists" : error.message);
      return;
    }
    toast.success(role === "vendor" ? "Account created — pending vendor approval" : "Welcome to AgriGrocer!");
    navigate(redirect, { replace: true });
  };

  return (
    <div className="container max-w-md py-16">
      <Link to="/" className="inline-flex items-center gap-2 mb-6">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-hero">
          <Sprout className="h-5 w-5 text-primary-foreground" />
        </span>
        <span className="font-display text-xl font-semibold">AgriGrocer</span>
      </Link>

      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="font-display text-2xl">Welcome</CardTitle>
          <CardDescription>Sign in or create an account to start shopping or selling.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="signin">Sign in</TabsTrigger>
              <TabsTrigger value="signup">Create account</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4 mt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="si-email">Email</Label>
                  <Input id="si-email" type="email" required autoComplete="email" value={siEmail} onChange={(e) => setSiEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="si-pwd">Password</Label>
                  <Input id="si-pwd" type="password" required autoComplete="current-password" value={siPwd} onChange={(e) => setSiPwd(e.target.value)} />
                </div>
                <Button type="submit" disabled={busy} className="w-full">{busy ? "Signing in…" : "Sign in"}</Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setRole("customer")} className={`rounded-lg border-2 p-3 text-sm font-medium transition-smooth ${role === "customer" ? "border-primary bg-primary/5" : "border-border"}`}>
                    🛒 Buy produce
                  </button>
                  <button type="button" onClick={() => setRole("vendor")} className={`rounded-lg border-2 p-3 text-sm font-medium transition-smooth ${role === "vendor" ? "border-primary bg-primary/5" : "border-border"}`}>
                    🌾 Sell as farmer
                  </button>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="su-name">Full name</Label>
                  <Input id="su-name" required value={suName} onChange={(e) => setSuName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="su-email">Email</Label>
                  <Input id="su-email" type="email" required autoComplete="email" value={suEmail} onChange={(e) => setSuEmail(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="su-phone">Phone (optional)</Label>
                  <Input id="su-phone" type="tel" placeholder="+254 7…" value={suPhone} onChange={(e) => setSuPhone(e.target.value)} />
                </div>
                {role === "vendor" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="su-farm">Farm name</Label>
                    <Input id="su-farm" required value={suFarm} onChange={(e) => setSuFarm(e.target.value)} />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="su-pwd">Password</Label>
                  <Input id="su-pwd" type="password" required autoComplete="new-password" minLength={8} value={suPwd} onChange={(e) => setSuPwd(e.target.value)} />
                  <p className="text-xs text-muted-foreground">At least 8 characters</p>
                </div>

                <Button type="submit" disabled={busy} className="w-full">
                  {busy ? "Creating…" : role === "vendor" ? "Apply as vendor" : "Create account"}
                </Button>
                {role === "vendor" && (
                  <p className="text-xs text-muted-foreground">Vendor accounts are reviewed by our team before products go live.</p>
                )}
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
