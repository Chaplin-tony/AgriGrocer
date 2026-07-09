import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";

export const Footer = () => (
  <footer className="mt-24 border-t border-border bg-sidebar text-sidebar-foreground">
    <div className="container py-12 grid gap-8 md:grid-cols-4">
      <div className="md:col-span-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent">
            <Sprout className="h-5 w-5 text-accent-foreground" />
          </span>
          <span className="font-display text-xl font-semibold">AgriGrocer</span>
        </div>
        <p className="mt-3 max-w-md text-sm text-sidebar-foreground/70">
          A marketplace built for Kenyan farmers — sell directly, discover government
          subsidies and grow your business.
        </p>
      </div>
      <div>
        <h4 className="font-display text-sm font-semibold mb-3">Marketplace</h4>
        <ul className="space-y-2 text-sm text-sidebar-foreground/70">
          <li><Link to="/shop" className="hover:text-accent">Shop produce</Link></li>
          <li><Link to="/vendors" className="hover:text-accent">Browse farmers</Link></li>
          <li><Link to="/subsidies" className="hover:text-accent">Subsidies</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="font-display text-sm font-semibold mb-3">Account</h4>
        <ul className="space-y-2 text-sm text-sidebar-foreground/70">
          <li><Link to="/auth" className="hover:text-accent">Sign in</Link></li>
          <li><Link to="/auth?role=vendor" className="hover:text-accent">Sell as a farmer</Link></li>
          <li><Link to="/orders" className="hover:text-accent">My orders</Link></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-sidebar-border">
      <div className="container py-4 text-xs text-sidebar-foreground/60 flex flex-wrap justify-between gap-2">
        <span>© {new Date().getFullYear()} AgriGrocer. Built for local farmers.</span>
        <span>Nairobi · Eldoret · Kisumu · Mombasa</span>
      </div>
    </div>
  </footer>
);
