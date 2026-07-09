import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";
import { ExternalLink, Calendar, Building2 } from "lucide-react";
import type { Subsidy } from "@/types/domain";

const cats = [
  { v: "all", l: "All", i: "✨" },
  { v: "fertilizer", l: "Fertilizer", i: "🧪" },
  { v: "seeds", l: "Seeds", i: "🌱" },
  { v: "equipment", l: "Equipment", i: "🚜" },
  { v: "loans", l: "Loans", i: "💰" },
  { v: "training", l: "Training", i: "📚" },
  { v: "other", l: "Other", i: "📌" },
];

const Subsidies = () => {
  const [items, setItems] = useState<Subsidy[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    document.title = "Government subsidies · AgriGrocer";
    supabase.from("subsidies").select("*").eq("is_active", true).order("created_at", { ascending: false })
      .then(({ data }) => setItems(data ?? []));
  }, []);

  const filtered = useMemo(() => filter === "all" ? items : items.filter((s) => s.category === filter), [filter, items]);

  return (
    <div className="container py-10">
      <header className="mb-8 max-w-3xl">
        <span className="inline-block text-xs uppercase tracking-[0.2em] text-primary font-semibold">For farmers</span>
        <h1 className="font-display text-4xl md:text-5xl font-semibold mt-2">Government subsidies & grants</h1>
        <p className="text-muted-foreground mt-3">
          Every active programme that can help your farm grow — fertilisers, seeds, equipment loans and training. Updated by our team.
        </p>
      </header>

      <div className="flex flex-wrap gap-2 mb-6">
        {cats.map((c) => (
          <button key={c.v} onClick={() => setFilter(c.v)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-smooth ${filter === c.v ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary/40"}`}>
            <span className="mr-1.5">{c.i}</span>{c.l}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((s) => (
          <article key={s.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm transition-smooth hover:shadow-soft">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold text-secondary-foreground">{s.category}</span>
              {s.deadline && <span className="text-xs text-muted-foreground inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(s.deadline)}</span>}
            </div>
            <h3 className="font-display text-xl font-semibold mt-3 leading-tight">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.summary}</p>
            {s.details && <p className="mt-3 text-sm">{s.details}</p>}
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-2 text-sm">
              {s.agency && <span className="inline-flex items-center gap-1 text-muted-foreground"><Building2 className="h-3.5 w-3.5" />{s.agency}</span>}
              {s.link_url && (
                <a href={s.link_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary font-medium hover:underline">
                  Learn more <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="md:col-span-2 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
            No subsidies in this category yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Subsidies;
