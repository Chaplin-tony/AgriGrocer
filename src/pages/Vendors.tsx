import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MapPin, Star, Sprout } from "lucide-react";
import type { Vendor } from "@/types/domain";

const Vendors = () => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  useEffect(() => {
    document.title = "Our farmers · AgriGrocer";
    supabase.from("vendors").select("*").eq("status", "approved").order("rating", { ascending: false })
      .then(({ data }) => setVendors(data ?? []));
  }, []);

  return (
    <div className="container py-10">
      <header className="mb-10 max-w-2xl">
        <h1 className="font-display text-4xl md:text-5xl font-semibold">Meet our farmers</h1>
        <p className="text-muted-foreground mt-3">
          Every farm on AgriGrocer is verified by our team. Get to know the people growing your food.
        </p>
      </header>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {vendors.map((v) => (
          <article key={v.id} className="rounded-2xl border border-border bg-gradient-card p-6 shadow-sm transition-smooth hover:shadow-soft hover:-translate-y-0.5">
            <div className="flex items-start gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                <Sprout className="h-6 w-6" />
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-semibold leading-tight">{v.farm_name}</h3>
                {v.county && <p className="text-xs text-muted-foreground inline-flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" />{v.location}, {v.county}</p>}
              </div>
              {v.rating ? <span className="inline-flex items-center gap-1 text-sm font-medium text-accent"><Star className="h-3.5 w-3.5 fill-current" />{v.rating}</span> : null}
            </div>
            {v.description && <p className="mt-3 text-sm text-muted-foreground line-clamp-3">{v.description}</p>}
          </article>
        ))}
      </div>
    </div>
  );
};

export default Vendors;
