import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { formatKES, formatDate } from "@/lib/format";
import { Check, Clock, Package, Truck, Home, ArrowLeft } from "lucide-react";
import type { Order, OrderItem } from "@/types/domain";

const stages = [
  { key: "pending", label: "Order received", Icon: Clock },
  { key: "processing", label: "Preparing", Icon: Package },
  { key: "shipped", label: "Out for delivery", Icon: Truck },
  { key: "delivered", label: "Delivered", Icon: Home },
];

const OrderDetail = () => {
  const { id } = useParams();
  const [o, setO] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    if (!id) return;
    supabase.from("orders").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setO(data);
      if (data) document.title = `Order ${data.order_number} · AgriGrocer`;
    });
    supabase.from("order_items").select("*").eq("order_id", id).then(({ data }) => setItems(data ?? []));
  }, [id]);

  if (!o) return <div className="container py-20 text-muted-foreground">Loading…</div>;

  const currentStage = stages.findIndex((s) => s.key === o.status);

  return (
    <div className="container py-10 max-w-4xl">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <header className="flex flex-wrap justify-between items-start gap-3 mb-8">
        <div>
          <h1 className="font-display text-4xl font-semibold">Order {o.order_number}</h1>
          <p className="text-muted-foreground mt-1">Placed {formatDate(o.created_at)}</p>
        </div>
        <div className="text-right">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">Total</div>
          <div className="font-display text-2xl font-bold text-primary">{formatKES(o.total_kes)}</div>
        </div>
      </header>

      {/* TIMELINE */}
      <section className="rounded-2xl border border-border bg-card p-6 mb-6">
        <h2 className="font-display text-lg font-semibold mb-6">Tracking</h2>
        {o.status === "cancelled" ? (
          <div className="rounded-lg bg-destructive/10 text-destructive px-4 py-3 text-sm">This order was cancelled.</div>
        ) : (
          <ol className="grid grid-cols-4 gap-2">
            {stages.map((s, i) => {
              const done = i <= currentStage;
              const active = i === currentStage;
              return (
                <li key={s.key} className="flex flex-col items-center text-center relative">
                  {i > 0 && <span className={`absolute top-5 right-1/2 w-full h-0.5 ${i <= currentStage ? "bg-primary" : "bg-border"}`} />}
                  <div className={`relative z-10 grid h-10 w-10 place-items-center rounded-full border-2 transition-smooth ${
                    done ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border text-muted-foreground"
                  } ${active ? "ring-4 ring-primary/20" : ""}`}>
                    {done ? <Check className="h-4 w-4" /> : <s.Icon className="h-4 w-4" />}
                  </div>
                  <span className={`mt-2 text-xs font-medium ${done ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-semibold mb-3">Items</h2>
          <ul className="divide-y divide-border">
            {items.map((it) => (
              <li key={it.id} className="py-3 flex justify-between text-sm">
                <span>{it.product_name} <span className="text-muted-foreground">× {it.quantity}</span></span>
                <span className="font-medium">{formatKES(it.subtotal_kes)}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-border bg-card p-6 space-y-3 text-sm">
          <h2 className="font-display text-lg font-semibold">Delivery</h2>
          <div><div className="text-muted-foreground text-xs uppercase tracking-wider">Address</div>{o.delivery_address}</div>
          <div><div className="text-muted-foreground text-xs uppercase tracking-wider">Phone</div>{o.delivery_phone}</div>
          <div><div className="text-muted-foreground text-xs uppercase tracking-wider">Payment</div>{o.payment_method.toUpperCase()}</div>
          {o.notes && <div><div className="text-muted-foreground text-xs uppercase tracking-wider">Notes</div>{o.notes}</div>}
        </section>
      </div>
    </div>
  );
};

export default OrderDetail;
