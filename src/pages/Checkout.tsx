import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatKES } from "@/lib/format";
import { toast } from "sonner";
import { Smartphone, CreditCard, Banknote, type LucideIcon } from "lucide-react";
import type { Vendor } from "@/types/domain";

type Method = "mpesa" | "card" | "cod";

const Checkout = () => {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const nav = useNavigate();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [method, setMethod] = useState<Method>("mpesa");
  const [busy, setBusy] = useState(false);
  const [vendorPayments, setVendorPayments] = useState<Record<string, Pick<Vendor, "id" | "farm_name" | "mpesa_till_number" | "mpesa_paybill_number" | "mpesa_paybill_account" | "mpesa_phone" | "contact_phone">>>({});

  const vendorGroups = useMemo(() => {
    const byVendor = new Map<string, typeof items>();
    for (const item of items) {
      const list = byVendor.get(item.vendorId) ?? [];
      list.push(item);
      byVendor.set(item.vendorId, list);
    }
    return Array.from(byVendor.entries()).map(([vendorId, vendorItems]) => ({
      vendorId,
      items: vendorItems,
      subtotal: vendorItems.reduce((s, i) => s + i.price * i.qty, 0),
    }));
  }, [items]);

  useEffect(() => {
    const vendorIds = [...new Set(items.map((i) => i.vendorId))];
    if (vendorIds.length === 0) return;
    supabase
      .from("vendors")
      .select("id, farm_name, mpesa_till_number, mpesa_paybill_number, mpesa_paybill_account, mpesa_phone, contact_phone")
      .in("id", vendorIds)
      .then(({ data }) => {
        const map: typeof vendorPayments = {};
        for (const v of data ?? []) map[v.id] = v;
        setVendorPayments(map);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  useEffect(() => {
    document.title = "Checkout · AgriGrocer";
    if (items.length === 0) nav("/cart", { replace: true });
  }, [items.length, nav]);

  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { nav("/auth?redirect=/checkout"); return; }
    if (!address.trim() || !phone.trim()) { toast.error("Add a delivery address and phone."); return; }

    setBusy(true);
    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        total_kes: total,
        payment_method: method,
        delivery_address: address.trim(),
        delivery_phone: phone.trim(),
        notes: notes.trim() || null,
        status: method === "cod" ? "processing" : "processing",
      })
      .select("id, order_number")
      .single();

    if (error || !order) { setBusy(false); toast.error(error?.message ?? "Could not create order"); return; }

    const itemRows = items.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      vendor_id: i.vendorId,
      product_name: i.name,
      unit_price_kes: i.price,
      quantity: i.qty,
      subtotal_kes: i.price * i.qty,
    }));
    const { error: e2 } = await supabase.from("order_items").insert(itemRows);
    setBusy(false);
    if (e2) { toast.error(e2.message); return; }

    clear();
    toast.success(`Order ${order.order_number} placed!`);
    nav(`/orders/${order.id}`, { replace: true });
  };

  return (
    <div className="container py-10 max-w-5xl">
      <h1 className="font-display text-4xl font-semibold mb-8">Checkout</h1>
      <form onSubmit={place} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold mb-4">Delivery</h2>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="addr">Delivery address</Label>
                <Textarea id="addr" required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no., street, estate, county" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone (M-Pesa or contact)</Label>
                <Input id="phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254 7…" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Delivery notes (optional)</Label>
                <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Gate code, landmark, etc." />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold mb-4">Payment method</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {([
                { v: "mpesa", l: "M-Pesa", i: Smartphone, d: "Lipa na M-Pesa" },
                { v: "card", l: "Card", i: CreditCard, d: "Visa / Mastercard" },
                { v: "cod", l: "Cash on delivery", i: Banknote, d: "Pay when it arrives" },
              ] as { v: Method; l: string; i: LucideIcon; d: string }[]).map(({ v, l, i: Icon, d }) => (
                <button key={v} type="button" onClick={() => setMethod(v)} className={`text-left rounded-xl border-2 p-4 transition-smooth ${method === v ? "border-primary bg-primary/5" : "border-border"}`}>
                  <Icon className="h-5 w-5 text-primary mb-2" />
                  <div className="font-display font-semibold">{l}</div>
                  <div className="text-xs text-muted-foreground">{d}</div>
                </button>
              ))}
            </div>
            {method === "mpesa" && (
              <div className="mt-4 space-y-3">
                <p className="text-xs text-muted-foreground">
                  Automatic M-Pesa checkout isn't set up yet — pay each seller directly using the details below, then place your order. Your order will be marked pending until the seller confirms payment.
                </p>
                {vendorGroups.map((g) => {
                  const v = vendorPayments[g.vendorId];
                  const hasPaymentInfo = v && (v.mpesa_till_number || v.mpesa_paybill_number || v.mpesa_phone);
                  return (
                    <div key={g.vendorId} className="rounded-xl border border-border bg-background p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-display font-semibold">{v?.farm_name ?? "Seller"}</span>
                        <span className="text-sm font-semibold text-primary">{formatKES(g.subtotal)}</span>
                      </div>
                      {hasPaymentInfo ? (
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {v?.mpesa_till_number && <li>Buy Goods Till: <span className="font-medium text-foreground">{v.mpesa_till_number}</span></li>}
                          {v?.mpesa_paybill_number && (
                            <li>
                              Paybill: <span className="font-medium text-foreground">{v.mpesa_paybill_number}</span>
                              {v.mpesa_paybill_account && <> · Account: <span className="font-medium text-foreground">{v.mpesa_paybill_account}</span></>}
                            </li>
                          )}
                          {v?.mpesa_phone && <li>Send Money to: <span className="font-medium text-foreground">{v.mpesa_phone}</span></li>}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          This seller hasn't added M-Pesa details yet.{v?.contact_phone ? <> Contact them directly at <span className="font-medium text-foreground">{v.contact_phone}</span>.</> : null}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="rounded-2xl border border-border bg-gradient-card p-6 h-fit shadow-sm">
          <h2 className="font-display text-xl font-semibold mb-4">Order summary</h2>
          <div className="space-y-2 max-h-72 overflow-auto">
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between text-sm">
                <span className="truncate pr-2">{i.name} <span className="text-muted-foreground">× {i.qty}</span></span>
                <span>{formatKES(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-4 pt-3 flex justify-between font-display text-lg font-semibold">
            <span>Total</span><span className="text-primary">{formatKES(total)}</span>
          </div>
          <Button type="submit" size="lg" className="w-full mt-5 rounded-full" disabled={busy}>
            {busy ? "Placing order…" : `Place order · ${formatKES(total)}`}
          </Button>
        </aside>
      </form>
    </div>
  );
};

export default Checkout;
