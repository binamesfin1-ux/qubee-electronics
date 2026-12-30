import type { Product, ProductFilterParams } from "@/types/database";

export function filterAndSortProducts(
  products: Product[],
  params: ProductFilterParams,
  options?: { includeUnpublished?: boolean }
): Product[] {
  let result = products.filter((p) =>
    options?.includeUnpublished ? true : p.is_published
  );

  if (params.featured) {
    result = result.filter((p) => p.is_featured);
  }

  if (params.category && params.category !== "all") {
    result = result.filter((p) => p.category_slug === params.category);
  }

  if (params.brand && params.brand !== "all") {
    const brandLower = params.brand.toLowerCase();
    result = result.filter(
      (p) => p.brand_name.toLowerCase() === brandLower || p.brand_id === params.brand
    );
  }

  if (params.condition && params.condition !== "all") {
    result = result.filter((p) => p.condition === params.condition);
  }

  if (params.status && params.status !== "all") {
    result = result.filter((p) => p.stock_status === params.status);
  }

  if (typeof params.minPrice === "number" && !Number.isNaN(params.minPrice)) {
    result = result.filter((p) => p.price_etb >= params.minPrice!);
  }

  if (typeof params.maxPrice === "number" && !Number.isNaN(params.maxPrice)) {
    result = result.filter((p) => p.price_etb <= params.maxPrice!);
  }

  if (params.processor && params.processor !== "all") {
    const proc = params.processor.toLowerCase();
    result = result.filter((p) =>
      (p.specs?.processor || "").toLowerCase().includes(proc)
    );
  }

  if (params.ram && params.ram !== "all") {
    const ram = params.ram.toLowerCase();
    result = result.filter((p) =>
      (p.specs?.ram || "").toLowerCase().includes(ram)
    );
  }

  if (params.storage && params.storage !== "all") {
    const st = params.storage.toLowerCase();
    result = result.filter((p) =>
      (p.specs?.storage || p.specs?.capacity || "").toLowerCase().includes(st)
    );
  }

  if (params.graphics && params.graphics !== "all") {
    const gfx = params.graphics.toLowerCase();
    result = result.filter((p) =>
      (p.specs?.graphics || "").toLowerCase().includes(gfx)
    );
  }

  if (params.q && params.q.trim().length > 0) {
    const terms = params.q.trim().toLowerCase().split(/\s+/);
    result = result.filter((p) => {
      const haystack = [
        p.name,
        p.model,
        p.brand_name,
        p.category_name,
        p.reference_id,
        p.short_description,
        p.description,
        p.condition === "brand_new"
          ? "brand new"
          : p.condition === "dubai_used"
            ? "dubai used preowned"
            : "refurbished",
        ...Object.values(p.specs || {}).filter(Boolean),
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }

  const sort = params.sort || "newest";
  result = [...result].sort((a, b) => {
    // Keep sold items after active items unless sorting explicitly by price
    if (sort === "newest") {
      if (a.stock_status === "sold" && b.stock_status !== "sold") return 1;
      if (b.stock_status === "sold" && a.stock_status !== "sold") return -1;
      return b.created_at.localeCompare(a.created_at);
    }
    if (sort === "price_asc") return a.price_etb - b.price_etb;
    if (sort === "price_desc") return b.price_etb - a.price_etb;
    if (sort === "popular") return b.popularity_score - a.popularity_score;
    return 0;
  });

  return result;
}

export function extractFacetOptions(products: Product[]) {
  const brands = new Set<string>();
  const processors = new Set<string>();
  const rams = new Set<string>();
  const storages = new Set<string>();
  const graphics = new Set<string>();

  for (const p of products) {
    if (!p.is_published) continue;
    brands.add(p.brand_name);
    if (p.specs?.processor) {
      const proc = p.specs.processor;
      if (/core i7/i.test(proc)) processors.add("Core i7");
      else if (/core i5/i.test(proc)) processors.add("Core i5");
      else if (/core ultra 9/i.test(proc)) processors.add("Core Ultra 9");
      else if (/m3 pro/i.test(proc)) processors.add("Apple M3 Pro");
      else if (/m2/i.test(proc)) processors.add("Apple M2");
      else if (/ryzen/i.test(proc)) processors.add("AMD Ryzen");
    }
    if (p.specs?.ram) {
      const match = p.specs.ram.match(/\b(8GB|16GB|32GB|64GB|18GB)\b/i);
      if (match) rams.add(match[1].toUpperCase());
    }
    const st = p.specs?.storage || p.specs?.capacity;
    if (st) {
      const match = st.match(/\b(256GB|512GB|1TB|2TB|4TB)\b/i);
      if (match) storages.add(match[1].toUpperCase());
    }
    if (p.specs?.graphics) {
      const g = p.specs.graphics;
      if (/rtx 4070/i.test(g)) graphics.add("RTX 4070");
      else if (/rtx 4050/i.test(g)) graphics.add("RTX 4050");
      else if (/rtx/i.test(g)) graphics.add("NVIDIA RTX");
      else if (/iris xe/i.test(g)) graphics.add("Intel Iris Xe");
      else if (/integrated|uhd/i.test(g)) graphics.add("Integrated");
    }
  }

  return {
    brands: Array.from(brands).sort(),
    processors: Array.from(processors).sort(),
    rams: Array.from(rams).sort((a, b) => parseInt(a) - parseInt(b)),
    storages: Array.from(storages).sort((a, b) => {
      const val = (s: string) =>
        s.endsWith("TB") ? parseInt(s) * 1024 : parseInt(s);
      return val(a) - val(b);
    }),
    graphics: Array.from(graphics).sort(),
  };
}
