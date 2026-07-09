import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatKES, formatDate } from "@/lib/format";
import { toast } from "sonner";
import { Users, Sprout, ShoppingBag, DollarSign, Trash2, Check, X } from "lucide-react";
import type { Vendor, Order, Subsidy, ProductWithVendor } from "@/types/domain";
import type { Database } from "@/integrations/supabase/types";

type SubsidyCategory = Database["public"]["Enums"]["subsidy_category"];

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, vendors: 0, orders: 0, revenue: 0 });
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [products, setProducts] = useState<ProductWithVendor[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subsidies, setSubsidies] = useState<Subsidy[]>([]);

  useEffect(() => { document.title = "Admin · AgriGrocer"; refresh(); }, []);

  const refresh = async () => {
    const [{ count: u }, { count: v }, { count: o }, { data: rev }, { data: vs }, { data: ps }, { data: os }, { data: ss }] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("vendors").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("total_kes"),
      supabase.from("vendors").select("*").order("created_at", { ascending: false }),
      supabase.from("products").select("*, vendors(farm_name)").order("created_at", { ascending: false }).limit(50),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("subsidies").select("*").order("created_at", { ascending: false }),
    ]);
    setStats({ users: u ?? 0, vendors: v ?? 0, orders: o ?? 0, revenue: (rev ?? []).reduce((s: number, r: { total_kes: number }) => s + Number(r.total_kes), 0) });
    setVendors(vs ?? []); setProducts((ps as ProductWithVendor[]) ?? []); setOrders(os ?? []); setSubsidies(ss ?? []);
  };

  const setVendorStatus = async (id: string, status: "approved" | "rejected" | "pending") => {
    const { error } = await supabase.from("vendors").update({ status }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success(`Vendor ${status}`); refresh(); }
  };
  const removeProduct = async (id: string) => {
    if (!confirm("Remove this listing?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Removed"); refresh(); }
  };

  return (
    <div className="container py-10">
      <header className="mb-8">
        <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">Admin</span>
        <h1 className="font-display text-4xl font-semibold mt-1">Marketplace control</h1>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { l: "Total users", v: stats.users, Icon: Users },
          { l: "Vendors", v: stats.vendors, Icon: Sprout },
          { l: "Orders", v: stats.orders, Icon: ShoppingBag },
          { l: "Revenue", v: formatKES(stats.revenue), Icon: DollarSign },
        ].map((s) => (
          <Card key={s.l}><CardContent className="p-5 flex items-center justify-between">
            <div><div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div><div className="font-display text-2xl font-bold mt-1">{s.v}</div></div>
            <s.Icon className="h-6 w-6 text-primary" />
          </CardContent></Card>
        ))}
      </div>

      <Tabs defaultValue="vendors">
        <TabsList><TabsTrigger value="vendors">Vendors</TabsTrigger><TabsTrigger value="products">Products</TabsTrigger><TabsTrigger value="orders">Orders</TabsTrigger><TabsTrigger value="subsidies">Subsidies</TabsTrigger></TabsList>

        <TabsContent value="vendors" className="mt-4"><Card><CardContent className="p-4">
          <ul className="divide-y divide-border">
            {vendors.map((v) => (
              <li key={v.id} className="py-3 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{v.farm_name} <Badge variant="secondary" className="ml-1">{v.status}</Badge></div>
                  <div className="text-xs text-muted-foreground">{v.county ?? "—"} · {v.contact_phone ?? "—"}</div>
                </div>
                {v.status !== "approved" && <Button size="sm" onClick={() => setVendorStatus(v.id, "approved")}><Check className="h-3.5 w-3.5 mr-1" />Approve</Button>}
                {v.status !== "rejected" && <Button size="sm" variant="outline" onClick={() => setVendorStatus(v.id, "rejected")}><X className="h-3.5 w-3.5 mr-1" />Reject</Button>}
              </li>
            ))}
          </ul>
        </CardContent></Card></TabsContent>

        <TabsContent value="products" className="mt-4"><Card><CardContent className="p-4">
          <ul className="divide-y divide-border">
            {products.map((p) => (
              <li key={p.id} className="py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.vendors?.farm_name} · {formatKES(p.price_kes)} / {p.unit} · {p.stock} in stock</div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeProduct(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </li>
            ))}
          </ul>
        </CardContent></Card></TabsContent>

        <TabsContent value="orders" className="mt-4"><Card><CardContent className="p-4">
          <ul className="divide-y divide-border">
            {orders.map((o) => (
              <li key={o.id} className="py-3 flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium">{o.order_number} <Badge variant="secondary" className="ml-1">{o.status}</Badge></div>
                  <div className="text-xs text-muted-foreground">{formatDate(o.created_at)} · {o.payment_method.toUpperCase()}</div>
                </div>
                <div className="font-display font-semibold text-primary">{formatKES(o.total_kes)}</div>
              </li>
            ))}
          </ul>
        </CardContent></Card></TabsContent>

        <TabsContent value="subsidies" className="mt-4"><SubsidyManager subsidies={subsidies} onChange={refresh} /></TabsContent>
      </Tabs>
    </div>
  );
};

const SubsidyManager = ({ subsidies, onChange }: { subsidies: Subsidy[]; onChange: () => void }) => {
  const [title, setTitle] = useState(""); const [category, setCategory] = useState<SubsidyCategory>("fertilizer");
  const [summary, setSummary] = useState(""); const [details, setDetails] = useState("");
  const [agency, setAgency] = useState(""); const [link, setLink] = useState(""); const [deadline, setDeadline] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("subsidies").insert({
      title, category, summary, details: details || null, agency: agency || null,
      link_url: link || null, deadline: deadline || null,
    });
    if (error) toast.error(error.message); else {
      toast.success("Subsidy added"); setTitle(""); setSummary(""); setDetails(""); setAgency(""); setLink(""); setDeadline(""); onChange();
    }
  };
  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from("subsidies").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); onChange(); }
  };

  return (
    <div className="space-y-4">
      <Card><CardHeader><CardTitle className="text-base">Add subsidy</CardTitle></CardHeader><CardContent>
        <form onSubmit={add} className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5 sm:col-span-2"><Label>Title</Label><Input required value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Category</Label>
            <select value={category} onChange={(e) => setCategory(e.target.value as SubsidyCategory)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              {["fertilizer","seeds","equipment","loans","training","other"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="space-y-1.5"><Label>Agency</Label><Input value={agency} onChange={(e) => setAgency(e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label>Summary</Label><Textarea required value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label>Details (optional)</Label><Textarea value={details} onChange={(e) => setDetails(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Link URL</Label><Input type="url" value={link} onChange={(e) => setLink(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Deadline</Label><Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
          <div className="sm:col-span-2"><Button type="submit">Publish subsidy</Button></div>
        </form>
      </CardContent></Card>
      <Card><CardContent className="p-4">
        <ul className="divide-y divide-border">
          {subsidies.map((s) => (
            <li key={s.id} className="py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0"><div className="font-medium">{s.title}</div><div className="text-xs text-muted-foreground">{s.category} · {s.agency ?? "—"}</div></div>
              <Button variant="ghost" size="icon" onClick={() => remove(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </li>
          ))}
        </ul>
      </CardContent></Card>
    </div>
  );
};

export default AdminDashboard;
