import sukuma from "@/assets/products/sukuma.jpg";
import tomatoes from "@/assets/products/tomatoes.jpg";
import mangoes from "@/assets/products/mangoes.jpg";
import maize from "@/assets/products/maize.jpg";
import eggs from "@/assets/products/eggs.jpg";
import sweetpotato from "@/assets/products/sweetpotato.jpg";
import bananas from "@/assets/products/bananas.jpg";
import avocado from "@/assets/products/avocado.jpg";
import dhania from "@/assets/products/dhania.jpg";
import milk from "@/assets/products/milk.jpg";

// Map seed image paths (and short keys) to bundled URLs
const map: Record<string, string> = {
  "/src/assets/products/sukuma.jpg": sukuma,
  "/src/assets/products/tomatoes.jpg": tomatoes,
  "/src/assets/products/mangoes.jpg": mangoes,
  "/src/assets/products/maize.jpg": maize,
  "/src/assets/products/eggs.jpg": eggs,
  "/src/assets/products/sweetpotato.jpg": sweetpotato,
  "/src/assets/products/bananas.jpg": bananas,
  "/src/assets/products/avocado.jpg": avocado,
  "/src/assets/products/dhania.jpg": dhania,
  "/src/assets/products/milk.jpg": milk,
};

export const resolveProductImage = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (map[url]) return map[url];
  // Real uploaded URL (http/https) — pass through
  if (/^https?:\/\//.test(url)) return url;
  return null;
};
