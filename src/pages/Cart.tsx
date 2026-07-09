import { Link } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import { formatKES } from "@/lib/format";
import { Trash2, Plus, Minus, ShoppingBasket } from "lucide-react";
import { useEffect } from "react";

const Cart = () => {
  const { items, remove, setQty, total } = useCart();
  useEffect(() => { document.title = "Your cart · AgriGrocer"; }, []);

  if (items.length === 0) {
    return (
      <div className="container py-20 max-w-xl text-center">
        <ShoppingBasket className="mx-auto h-12 w-12 text-muted-foreground" />
        <h1 className="font-display text-3xl font-semibold mt-4">Your cart is empty</h1>
        <p className="text-muted-foreground mt-2">Add some fresh produce to get started.</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/shop">Shop produce</Link></Button>
      </div>
    );
  }

  return (
    <div className="container py-10 max-w-5xl">
      <h1 className="font-display text-4xl font-semibold mb-8">Your cart</h1>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map((it) => (
            <div key={it.productId} className="flex gap-4 rounded-2xl border border-border bg-card p-4">
              <div className="h-20 w-20 rounded-xl overflow-hidden bg-muted shrink-0">
                {it.imageUrl && <img src={it.imageUrl} alt={it.name} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${it.productId}`} className="font-display font-semibold hover:text-primary line-clamp-1">{it.name}</Link>
                <div className="text-sm text-muted-foreground">{formatKES(it.price)} / {it.unit}</div>
                <div className="mt-2 inline-flex items-center rounded-full border border-border">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(it.productId, it.qty - 1)}><Minus className="h-3 w-3" /></Button>
                  <span className="w-8 text-center text-sm font-medium">{it.qty}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setQty(it.productId, it.qty + 1)}><Plus className="h-3 w-3" /></Button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-display font-semibold">{formatKES(it.price * it.qty)}</div>
                <Button variant="ghost" size="icon" onClick={() => remove(it.productId)} className="mt-2 text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-gradient-card p-6 h-fit shadow-sm">
          <h2 className="font-display text-xl font-semibold mb-4">Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatKES(total)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span className="text-primary font-medium">FREE</span></div>
            <div className="border-t border-border pt-3 mt-3 flex justify-between font-display text-lg font-semibold">
              <span>Total</span><span className="text-primary">{formatKES(total)}</span>
            </div>
          </div>
          <Button asChild className="w-full mt-5 rounded-full" size="lg"><Link to="/checkout">Checkout</Link></Button>
          <Button asChild variant="ghost" className="w-full mt-2"><Link to="/shop">Continue shopping</Link></Button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
