import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { formatKES } from "@/lib/format";
import { resolveProductImage } from "@/lib/productImages";
import { Plus, Star } from "lucide-react";

export interface ProductCardData {
  id: string;
  name: string;
  price_kes: number;
  unit: string;
  stock: number;
  image_url: string | null;
  is_featured?: boolean | null;
  vendor_id: string;
  vendors?: { farm_name: string; county: string | null; rating: number | null } | null;
}

export const ProductCard = ({ p }: { p: ProductCardData }) => {
  const { add } = useCart();
  const out = p.stock <= 0;
  const img = resolveProductImage(p.image_url);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-gradient-card shadow-sm transition-smooth hover:shadow-soft hover:-translate-y-0.5">
      <Link to={`/product/${p.id}`} className="block aspect-square overflow-hidden bg-muted">
        {img ? (
          <img
            src={img}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition-smooth group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted-foreground">No image</div>
        )}
      </Link>
      {p.is_featured && (
        <span className="absolute top-3 left-3 rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-accent-foreground shadow-sm">
          Featured
        </span>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs text-muted-foreground flex items-center gap-1.5">
          <span className="truncate">{p.vendors?.farm_name ?? "Farm"}</span>
          {p.vendors?.rating ? (
            <span className="inline-flex items-center gap-0.5 text-accent">
              <Star className="h-3 w-3 fill-current" />
              {p.vendors.rating}
            </span>
          ) : null}
        </div>
        <Link to={`/product/${p.id}`}>
          <h3 className="mt-1 font-display text-lg font-semibold leading-tight line-clamp-2 hover:text-primary transition-smooth">
            {p.name}
          </h3>
        </Link>
        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div>
            <div className="font-display text-xl font-bold text-primary">{formatKES(p.price_kes)}</div>
            <div className="text-xs text-muted-foreground">per {p.unit}</div>
          </div>
          <Button
            size="icon"
            disabled={out}
            onClick={() =>
              add({
                productId: p.id,
                vendorId: p.vendor_id,
                name: p.name,
                price: Number(p.price_kes),
                unit: p.unit,
                imageUrl: img,
                stock: p.stock,
              })
            }
            aria-label={`Add ${p.name} to cart`}
            className="rounded-full"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {out && <div className="mt-2 text-xs text-destructive font-medium">Out of stock</div>}
      </div>
    </article>
  );
};
