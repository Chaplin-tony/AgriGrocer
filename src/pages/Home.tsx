import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, ProductCardData } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sprout, Truck, ShieldCheck, HeartHandshake } from "lucide-react";
import heroImage from "@/assets/hero-market.jpg";
import farmerImage from "@/assets/farmer-portrait.jpg";
import type { Category } from "@/types/domain";

const Home = () => {
  const [featured, setFeatured] = useState<ProductCardData[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    document.title = "AgriGrocer — Fresh from Kenyan farms to your door";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Buy fresh produce directly from Kenyan farmers. Vegetables, fruits, grains, dairy and more — delivered with M-Pesa, card or cash on delivery.");

    supabase
      .from("products")
      .select("id,name,price_kes,unit,stock,image_url,is_featured,vendor_id, vendors(farm_name,county,rating)")
      .eq("is_featured", true)
      .eq("is_active", true)
      .limit(8)
      .then(({ data }) => setFeatured((data as ProductCardData[]) ?? []));

    supabase.from("categories").select("*").order("sort_order").then(({ data }) => setCategories(data ?? []));
  }, []);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Fresh produce on a farm market table" width={1920} height={1080} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/30" />
        </div>
        <div className="container relative py-20 md:py-32 grid md:grid-cols-2 gap-10 items-center">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
              <Sprout className="h-3.5 w-3.5" /> Direct from Kenyan farms
            </span>
            <h1 className="mt-5 font-display text-5xl md:text-7xl font-semibold leading-[0.95] tracking-tight text-balance">
              Fresh harvests, <span className="text-primary">fair prices.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              AgriGrocer connects you with smallholder farmers across Kenya. Skip the middlemen, support rural livelihoods, and get your sukuma, mahindi and matunda delivered fresh.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/shop">Shop produce <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link to="/auth?role=vendor">Sell as a farmer</Link>
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                { n: "1,200+", l: "Farmers" },
                { n: "47", l: "Counties" },
                { n: "30k+", l: "Orders" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-2xl font-bold text-primary">{s.n}</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container py-16 md:py-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold">Shop by category</h2>
            <p className="text-muted-foreground mt-1">From garden greens to grain silos.</p>
          </div>
          <Link to="/shop" className="text-sm font-medium text-primary hover:underline hidden sm:inline">View all →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/shop?cat=${c.slug}`}
              className="group flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-gradient-card p-6 text-center shadow-sm transition-smooth hover:shadow-soft hover:-translate-y-0.5 hover:border-primary/40"
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="font-display text-sm font-semibold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-semibold">Today's harvest</h2>
            <p className="text-muted-foreground mt-1">Hand-picked from approved farms.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* FARMER STORY */}
      <section className="container py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-10 items-center bg-gradient-warm rounded-3xl overflow-hidden p-8 md:p-14 shadow-soft">
          <div>
            <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary font-semibold">For farmers</span>
            <h2 className="font-display text-3xl md:text-5xl font-semibold mt-3 leading-tight">
              Grow more.<br/>Earn more.
            </h2>
            <p className="mt-5 text-muted-foreground max-w-md">
              List your produce, manage orders, and stay on top of government grants and subsidies — all from one simple dashboard. No commission for your first 30 days.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full"><Link to="/auth?role=vendor">Become a vendor</Link></Button>
              <Button asChild size="lg" variant="outline" className="rounded-full"><Link to="/subsidies">View subsidies</Link></Button>
            </div>
          </div>
          <div className="relative">
            <img src={farmerImage} alt="Smiling Kenyan farmer with basket of vegetables" loading="lazy" width={1024} height={1280} className="rounded-2xl shadow-elevated aspect-[4/5] object-cover" />
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="container py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { Icon: Truck, t: "Same-day delivery", d: "Across major counties before sunset." },
            { Icon: ShieldCheck, t: "Verified farmers", d: "Every vendor is approved by our team." },
            { Icon: HeartHandshake, t: "Pay your way", d: "M-Pesa, card or cash on delivery." },
          ].map(({ Icon, t, d }) => (
            <div key={t} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <Icon className="h-6 w-6 text-accent" />
              <h3 className="mt-3 font-display text-lg font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};

export default Home;
