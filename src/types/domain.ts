import type { Database } from "@/integrations/supabase/types";

export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Vendor = Database["public"]["Tables"]["vendors"]["Row"];
export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];
export type Subsidy = Database["public"]["Tables"]["subsidies"]["Row"];

/** Product row joined with its vendor's public fields (used in admin/vendor lists). */
export interface ProductWithVendor extends Product {
  vendors?: Pick<Vendor, "farm_name"> | null;
}

/** Product row joined with its category (used in vendor dashboard listing). */
export interface ProductWithCategory extends Product {
  categories?: Pick<Category, "name"> | null;
}

/** Order item joined with its parent order (used in vendor order list). */
export interface OrderItemWithOrder extends OrderItem {
  orders?: Order | null;
}
