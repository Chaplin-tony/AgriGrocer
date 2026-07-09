import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatKES, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/types/domain";

const statusColor: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  processing: "bg-accent/20 text-accent-foreground",
  shipped: "bg-primary/20 text-primary",
  delivered: "bg-primary text-primary-foreground",
  cancelled: "bg-destructive/20 text-destructive",
};

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => { document.title = "My orders · AgriGrocer"; }, []);
  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders(data ?? []));
  }, [user]);

  return (
    <div className="container py-10 max-w-4xl">
      <h1 className="font-display text-4xl font-semibold mb-8">My orders</h1>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          You haven't placed any orders yet. <Link to="/shop" className="text-primary hover:underline">Start shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link key={o.id} to={`/orders/${o.id}`} className="flex justify-between items-center rounded-2xl border border-border bg-card p-5 transition-smooth hover:shadow-soft hover:border-primary/40">
              <div>
                <div className="font-display font-semibold">{o.order_number}</div>
                <div className="text-sm text-muted-foreground">{formatDate(o.created_at)} · {o.payment_method.toUpperCase()}</div>
              </div>
              <div className="text-right">
                <div className="font-display font-semibold text-primary">{formatKES(o.total_kes)}</div>
                <Badge className={`mt-1 ${statusColor[o.status]} border-0`}>{o.status}</Badge>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
