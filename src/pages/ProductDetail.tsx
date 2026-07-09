import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/contexts/CartContext";
import { formatKES } from "@/lib/format";
import { resolveProductImage } from "@/lib/productImages";
import { MapPin, Star, Plus, Minus, ShoppingBasket, ArrowLeft } from "lucide-react";
import type { Product, Vendor, Category } from "@/types/domain";

interface ProductDetailData extends Product {
  vendors?: Vendor | null;
  categories?: Pick<Category, "name" | "slug"> | null;
}

const ProductDetail = () => {
  const { id } = useParams();
  const [p, setP] = useState<ProductDetailData | null>(null);
  const [qty, setQty] = useState(1);
  const { add } = useCart();

  useEffect(() => {
    if (!id) return;
    supabase
      .from("products")
      .select("*, vendors(*), categories(name,slug)")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setP((data as ProductDetailData) ?? null);
        if (data) document.title = `${data.name} · AgriGrocer`;
      });
  }, [id]);

  if (!p) {
    return <div className="container py-20 text-muted-foreground">Loading…</div>;
  }

  const img = resolveProductImage(p.image_url);

  return (
    <div className="container py-10">
      <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square rounded-3xl overflow-hidden bg-muted shadow-soft">
          {img && <img src={img} alt={p.name} className="h-full w-full object-cover" />}
        </div>

        <div>
          {p.categories?.name && (
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">{p.categories.name}</span>
          )}
          <h1 className="font-display text-4xl md:text-5xl font-semibold mt-2 leading-tight">{p.name}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Link to={`/vendors`} className="font-medium text-foreground hover:text-primary">{p.vendors?.farm_name}</Link>
            {p.vendors?.county && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{p.vendors.county}</span>}
            {p.vendors?.rating ? <span className="inline-flex items-center gap-1 text-accent"><Star className="h-3.5 w-3.5 fill-current" />{p.vendors.rating}</span> : null}
          </div>

          <div className="mt-6 flex items-end gap-2">
            <span className="font-display text-4xl font-bold text-primary">{formatKES(p.price_kes)}</span>
            <span className="text-muted-foreground mb-1">per {p.unit}</span>
          </div>

          {p.description && <p className="mt-5 text-muted-foreground leading-relaxed">{p.description}</p>}

          <div className="mt-7 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-border">
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></Button>
              <Input type="number" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(p.stock, parseInt(e.target.value) || 1)))} className="w-14 border-0 text-center focus-visible:ring-0" />
              <Button variant="ghost" size="icon" onClick={() => setQty((q) => Math.min(p.stock, q + 1))}><Plus className="h-4 w-4" /></Button>
            </div>
            <Button
              size="lg"
              className="rounded-full"
              disabled={p.stock <= 0}
              onClick={() =>
                add({
                  productId: p.id, vendorId: p.vendor_id, name: p.name,
                  price: Number(p.price_kes), unit: p.unit, imageUrl: img, stock: p.stock,
                }, qty)
              }
            >
              <ShoppingBasket className="mr-2 h-4 w-4" />
              {p.stock <= 0 ? "Out of stock" : "Add to cart"}
            </Button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{p.stock} {p.unit} available</p>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
