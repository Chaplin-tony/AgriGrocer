import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { formatKES, formatDate } from "@/lib/format";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Package, ShoppingBag, TrendingUp } from "lucide-react";
import type { Vendor, Category, ProductWithCategory, OrderItemWithOrder } from "@/types/domain";
import type { Database } from "@/integrations/supabase/types";

type OrderStatus = Database["public"]["Enums"]["order_status"];

const VendorDashboard = () => {
  const { user } = useAuth();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [orders, setOrders] = useState<OrderItemWithOrder[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [editing, setEditing] = useState<ProductWithCategory | null>(null);

  useEffect(() => { document.title = "Vendor dashboard · AgriGrocer"; }, []);

  const refresh = useCallback(async () => {
    if (!user) return;
    const { data: v } = await supabase.from("vendors").select("*").eq("user_id", user.id).maybeSingle();
    setVendor(v);
    if (v) {
      const { data: p } = await supabase.from("products").select("*, categories(name)").eq("vendor_id", v.id).order("created_at", { ascending: false });
      setProducts((p as ProductWithCategory[]) ?? []);
      const { data: oi } = await supabase.from("order_items").select("*, orders(*)").eq("vendor_id", v.id).order("id", { ascending: false });
      setOrders((oi as OrderItemWithOrder[]) ?? []);
    }
    const { data: c } = await supabase.from("categories").select("*").order("sort_order");
    setCats(c ?? []);
  }, [user]);
  useEffect(() => { refresh(); }, [refresh]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (error) toast.error(error.message); else { toast.success("Order updated"); refresh(); }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Product deleted"); refresh(); }
  };

  if (!vendor) {
    return (
      <div className="container py-16 text-center">
        <h1 className="font-display text-2xl font-semibold mb-2">Setting up your vendor account…</h1>
        <p className="text-muted-foreground">If this doesn't resolve, contact an admin to confirm your vendor profile was created.</p>
      </div>
    );
  }

  const stats = {
    products: products.length,
    activeProducts: products.filter((p) => p.is_active).length,
    orders: orders.length,
    revenue: orders.reduce((s, o) => s + Number(o.subtotal_kes || 0), 0),
  };

  return (
    <div className="container py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">{vendor.farm_name}</h1>
          <Badge variant={vendor.status === "approved" ? "default" : "secondary"} className="mt-1 capitalize">{vendor.status}</Badge>
        </div>
      </div>

      {vendor.status === "pending" && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 text-amber-900 p-4 mb-6 text-sm">
          Your vendor account is pending admin approval. Your products won't be visible to shoppers until then.
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Card><CardContent className="p-5 flex items-center gap-3">
          <Package className="h-8 w-8 text-primary" />
          <div><div className="text-2xl font-display font-semibold">{stats.activeProducts}/{stats.products}</div><div className="text-xs text-muted-foreground">Active products</div></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3">
          <ShoppingBag className="h-8 w-8 text-primary" />
          <div><div className="text-2xl font-display font-semibold">{stats.orders}</div><div className="text-xs text-muted-foreground">Order items</div></div>
        </CardContent></Card>
        <Card><CardContent className="p-5 flex items-center gap-3">
          <TrendingUp className="h-8 w-8 text-primary" />
          <div><div className="text-2xl font-display font-semibold">{formatKES(stats.revenue)}</div><div className="text-xs text-muted-foreground">Total sales</div></div>
        </CardContent></Card>
      </div>

      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="profile">Farm profile</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4 mt-6">
          <div className="flex justify-end">
            <Button onClick={() => setEditing({} as ProductWithCategory)}><Plus className="h-4 w-4 mr-1" /> Add product</Button>
          </div>
          {editing && (
            <ProductForm vendor={vendor} cats={cats} editing={editing.id ? editing : null} onSaved={() => { setEditing(null); refresh(); }} onCancel={() => setEditing(null)} />
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => (
              <Card key={p.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-display font-semibold">{p.name}</div>
                      <div className="text-xs text-muted-foreground">{p.categories?.name ?? "Uncategorized"}</div>
                    </div>
                    <Badge variant={p.is_active ? "default" : "secondary"}>{p.is_active ? "Active" : "Hidden"}</Badge>
                  </div>
                  <div className="text-sm mb-3">{formatKES(p.price_kes)} / {p.unit} · Stock: {p.stock}</div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(p)}><Pencil className="h-3.5 w-3.5 mr-1" /> Edit</Button>
                    <Button size="sm" variant="outline" onClick={() => deleteProduct(p.id)}><Trash2 className="h-3.5 w-3.5 mr-1" /> Delete</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {products.length === 0 && <p className="text-muted-foreground col-span-full">No products yet. Add your first one above.</p>}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-3 mt-6">
          {orders.map((o) => (
            <Card key={o.id}>
              <CardContent className="p-4 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="font-display font-semibold">{o.product_name} × {o.quantity}</div>
                  <div className="text-xs text-muted-foreground">Order {o.orders?.order_number} · {o.orders?.created_at ? formatDate(o.orders.created_at) : ""}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{formatKES(o.subtotal_kes)}</span>
                  <select value={o.orders?.status} onChange={(e) => o.orders && updateOrderStatus(o.orders.id, e.target.value as OrderStatus)} className="rounded-md border border-border bg-background px-2 py-1 text-sm">
                    {(["pending", "processing", "shipped", "delivered", "cancelled"] as OrderStatus[]).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </CardContent>
            </Card>
          ))}
          {orders.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
        </TabsContent>

        <TabsContent value="profile" className="mt-6">
          <VendorProfileForm vendor={vendor} onSaved={refresh} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

const ProductForm = ({ vendor, cats, editing, onSaved, onCancel }: {
  vendor: Vendor;
  cats: Category[];
  editing: ProductWithCategory | null;
  onSaved: () => void;
  onCancel: () => void;
}) => {
  const [name, setName] = useState(editing?.name ?? "");
  const [price, setPrice] = useState(editing?.price_kes?.toString() ?? "");
  const [unit, setUnit] = useState(editing?.unit ?? "kg");
  const [stock, setStock] = useState(editing?.stock?.toString() ?? "0");
  const [description, setDescription] = useState(editing?.description ?? "");
  const [categoryId, setCategoryId] = useState(editing?.category_id ?? "");
  const [imageUrl, setImageUrl] = useState(editing?.image_url ?? "");
  const [isActive, setIsActive] = useState(editing?.is_active ?? true);
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      vendor_id: vendor.id,
      name,
      price_kes: Number(price),
      unit,
      stock: Number(stock),
      description: description || null,
      category_id: categoryId || null,
      image_url: imageUrl || null,
      is_active: isActive,
    };
    const { error } = editing
      ? await supabase.from("products").update(payload).eq("id", editing.id)
      : await supabase.from("products").insert(payload);
    setSaving(false);
    if (error) toast.error(error.message); else { toast.success(editing ? "Product updated" : "Product added"); onSaved(); }
  };

  return (
    <Card><CardHeader><CardTitle className="text-base">{editing ? "Edit product" : "New product"}</CardTitle></CardHeader>
    <CardContent>
      <form onSubmit={save} className="grid sm:grid-cols-2 gap-3">
        <div className="space-y-1.5"><Label>Name</Label><Input required value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Category</Label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option value="">Uncategorized</option>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="space-y-1.5"><Label>Price (KES)</Label><Input required type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Unit</Label><Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="kg, bunch, crate…" /></div>
        <div className="space-y-1.5"><Label>Stock</Label><Input required type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Image URL</Label><Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" /></div>
        <div className="space-y-1.5 sm:col-span-2"><Label>Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} /></div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /> Visible to shoppers
        </label>
        <div className="sm:col-span-2 flex gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save product"}</Button>
          <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </CardContent></Card>
  );
};

const VendorProfileForm = ({ vendor, onSaved }: { vendor: Vendor; onSaved: () => void }) => {
  const [farmName, setFarmName] = useState(vendor.farm_name);
  const [desc, setDesc] = useState(vendor.description ?? "");
  const [location, setLocation] = useState(vendor.location ?? "");
  const [county, setCounty] = useState(vendor.county ?? "");
  const [phone, setPhone] = useState(vendor.contact_phone ?? "");
  const [tillNumber, setTillNumber] = useState(vendor.mpesa_till_number ?? "");
  const [paybillNumber, setPaybillNumber] = useState(vendor.mpesa_paybill_number ?? "");
  const [paybillAccount, setPaybillAccount] = useState(vendor.mpesa_paybill_account ?? "");
  const [mpesaPhone, setMpesaPhone] = useState(vendor.mpesa_phone ?? "");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("vendors").update({
      farm_name: farmName, description: desc, location, county, contact_phone: phone,
      mpesa_till_number: tillNumber.trim() || null,
      mpesa_paybill_number: paybillNumber.trim() || null,
      mpesa_paybill_account: paybillAccount.trim() || null,
      mpesa_phone: mpesaPhone.trim() || null,
    }).eq("id", vendor.id);
    if (error) toast.error(error.message); else { toast.success("Profile updated"); onSaved(); }
  };
  return (
    <div className="space-y-6">
      <Card><CardHeader><CardTitle className="text-base">Farm profile</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={save} className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label>Farm name</Label><Input value={farmName} onChange={(e) => setFarmName(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Contact phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Location</Label><Input value={location} onChange={(e) => setLocation(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>County</Label><Input value={county} onChange={(e) => setCounty(e.target.value)} /></div>
          <div className="space-y-1.5 sm:col-span-2"><Label>About your farm</Label><Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} /></div>

          <div className="sm:col-span-2 pt-2 border-t border-border">
            <h3 className="font-display font-semibold mt-4 mb-1">M-Pesa payment details</h3>
            <p className="text-xs text-muted-foreground mb-3">
              Shown to customers at checkout so they can pay you directly. Fill in whichever methods you accept — you don't need all three.
            </p>
          </div>
          <div className="space-y-1.5"><Label>Till number</Label><Input value={tillNumber} onChange={(e) => setTillNumber(e.target.value)} placeholder="e.g. 174379" /></div>
          <div className="space-y-1.5"><Label>Send money phone number</Label><Input value={mpesaPhone} onChange={(e) => setMpesaPhone(e.target.value)} placeholder="e.g. 0712 345 678" /></div>
          <div className="space-y-1.5"><Label>Paybill number</Label><Input value={paybillNumber} onChange={(e) => setPaybillNumber(e.target.value)} placeholder="e.g. 400200" /></div>
          <div className="space-y-1.5"><Label>Paybill account number</Label><Input value={paybillAccount} onChange={(e) => setPaybillAccount(e.target.value)} placeholder="e.g. your farm name or ID" /></div>

          <div className="sm:col-span-2"><Button type="submit">Save profile</Button></div>
        </form>
      </CardContent></Card>
    </div>
  );
};

export default VendorDashboard;