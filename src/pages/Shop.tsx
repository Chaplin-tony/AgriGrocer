import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import type { Category } from "@/types/domain";

type Cat = Category;

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") ?? "all";
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "newest";

  const [search, setSearch] = useState(q);
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { document.title = "Shop fresh produce · AgriGrocer"; }, []);
  useEffect(() => { supabase.from("categories").select("*").order("sort_order").then(({ data }) => setCategories(data ?? [])); }, []);

  useEffect(() => {
    setLoading(true);
    let qry = supabase
      .from("products")
      .select("id,name,price_kes,unit,stock,image_url,is_featured,vendor_id, vendors!inner(farm_name,county,rating,status), categories(slug)")
      .eq("is_active", true)
      .eq("vendors.status", "approved");

    if (cat !== "all") qry = qry.eq("categories.slug", cat);
    if (q) qry = qry.ilike("name", `%${q}%`);

    if (sort === "price_asc") qry = qry.order("price_kes", { ascending: true });
    else if (sort === "price_desc") qry = qry.order("price_kes", { ascending: false });
    else qry = qry.order("created_at", { ascending: false });

    qry.then(({ data }) => { setProducts((data as ProductCardData[]) ?? []); setLoading(false); });
  }, [cat, q, sort]);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(params);
    if (val && val !== "all") next.set(key, val); else next.delete(key);
    setParams(next, { replace: true });
  };

  const onSearch = (e: React.FormEvent) => { e.preventDefault(); updateParam("q", search.trim()); };

  const allCats = useMemo(() => [{ id: "all", name: "All produce", slug: "all", icon: "✨" } as Cat, ...categories], [categories]);

  return (
    <div className="container py-10">
      <header className="mb-8">
        <h1 className="font-display text-4xl md:text-5xl font-semibold">Shop fresh produce</h1>
        <p className="text-muted-foreground mt-2">Browse harvests from approved Kenyan farmers.</p>
      </header>

      <form onSubmit={onSearch} className="mb-6 flex gap-2 max-w-xl">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search tomatoes, mangoes, mahindi…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button type="submit">Search</Button>
      </form>

      <div className="flex flex-wrap gap-2 mb-6">
        {allCats.map((c) => (
          <button
            key={c.slug}
            onClick={() => updateParam("cat", c.slug)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-smooth ${
              cat === c.slug ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary/40"
            }`}
          >
            <span className="mr-1.5">{c.icon}</span>{c.name}
          </button>
        ))}
      </div>

      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-muted-foreground">{products.length} products</p>
        <select
          value={sort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low → high</option>
          <option value="price_desc">Price: high → low</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-16 text-center text-muted-foreground">
          No products match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  );
};

export default Shop;
