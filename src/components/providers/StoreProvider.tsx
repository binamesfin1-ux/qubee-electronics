"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  Brand,
  BusinessSettings,
  Category,
  Inquiry,
  InquiryStatus,
  InventoryEvent,
  Product,
  Promotion,
  StockStatus,
} from "@/types/database";
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEMO_BRANDS,
  DEMO_CATEGORIES,
  DEMO_INQUIRIES,
  DEMO_INVENTORY_EVENTS,
  DEMO_PRODUCTS,
  DEMO_PROMOTIONS,
} from "@/lib/data/demo-seed";
import { slugify } from "@/lib/format";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";

export interface ToastItem {
  id: string;
  message: string;
  tone: "info" | "success" | "warning" | "error";
}

interface StoreContextValue {
  isHydrated: boolean;
  isLiveBackend: boolean;
  products: Product[];
  categories: Category[];
  brands: Brand[];
  promotions: Promotion[];
  inventoryEvents: InventoryEvent[];
  inquiries: Inquiry[];
  settings: BusinessSettings;
  wishlistIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  toasts: ToastItem[];
  // Customer interactions
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleCompare: (productId: string) => void;
  isCompared: (productId: string) => boolean;
  clearCompare: () => void;
  recordProductView: (productId: string) => void;
  submitInquiry: (input: Omit<Inquiry, "id" | "status" | "staff_notes" | "created_at">) => Promise<Inquiry>;
  // Admin mutations
  upsertProduct: (product: Omit<Product, "id" | "slug" | "created_at" | "updated_at"> & { id?: string; slug?: string }) => Promise<Product>;
  deleteProduct: (productId: string) => Promise<void>;
  updateStockStatus: (productId: string, newStatus: StockStatus, note?: string, quantity?: number) => Promise<void>;
  upsertPromotion: (promo: Omit<Promotion, "id"> & { id?: string }) => Promise<void>;
  deletePromotion: (promoId: string) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus, staffNotes?: string) => Promise<void>;
  deleteInquiry: (inquiryId: string) => Promise<void>;
  updateSettings: (next: Partial<BusinessSettings>) => Promise<void>;
  resetDemoData: () => void;
  // Feedback
  notify: (message: string, tone?: ToastItem["tone"]) => void;
  dismissToast: (id: string) => void;
}

const STORAGE_KEYS = {
  state: "qubee_demo_state_v1",
  wishlist: "qubee_wishlist_v1",
  compare: "qubee_compare_v1",
  recent: "qubee_recent_v1",
};

interface PersistedDemoState {
  products: Product[];
  promotions: Promotion[];
  inventoryEvents: InventoryEvent[];
  inquiries: Inquiry[];
  settings: BusinessSettings;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const isLiveBackend = isSupabaseConfigured();
  const [isHydrated, setIsHydrated] = useState(false);

  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [brands, setBrands] = useState<Brand[]>(DEMO_BRANDS);
  const [promotions, setPromotions] = useState<Promotion[]>(DEMO_PROMOTIONS);
  const [inventoryEvents, setInventoryEvents] = useState<InventoryEvent[]>(DEMO_INVENTORY_EVENTS);
  const [inquiries, setInquiries] = useState<Inquiry[]>(DEMO_INQUIRIES);
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastItem["tone"] = "info") => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      setTimeout(() => dismissToast(id), 3600);
    },
    [dismissToast]
  );

  // Hydrate client state (either from localStorage demo state or live Supabase)
  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const wl = localStorage.getItem(STORAGE_KEYS.wishlist);
        if (wl) setWishlistIds(JSON.parse(wl));
        const cp = localStorage.getItem(STORAGE_KEYS.compare);
        if (cp) setCompareIds(JSON.parse(cp));
        const rv = localStorage.getItem(STORAGE_KEYS.recent);
        if (rv) setRecentlyViewedIds(JSON.parse(rv));
      } catch {
        // Ignore corrupt storage
      }

      if (isLiveBackend) {
        try {
          const supabase = createClient();
          if (supabase) {
            const [catRes, brRes, prodRes, promoRes, setRes] = await Promise.all([
              supabase.from("categories").select("*").order("sort_order"),
              supabase.from("brands").select("*").order("sort_order"),
              supabase
                .from("products")
                .select("*, product_images(*), brands(name), categories(slug, name)")
                .order("created_at", { ascending: false }),
              supabase.from("promotions").select("*").order("sort_order"),
              supabase.from("business_settings").select("*").eq("id", "default").maybeSingle(),
            ]);

            if (active && catRes.data && catRes.data.length > 0) {
              setCategories(catRes.data as Category[]);
            }
            if (active && brRes.data && brRes.data.length > 0) {
              setBrands(brRes.data as Brand[]);
            }
            if (active && prodRes.data && prodRes.data.length > 0) {
              const mapped: Product[] = prodRes.data.map((row: Record<string, unknown>) => {
                const imgs = Array.isArray(row.product_images) ? row.product_images : [];
                const br = row.brands as { name?: string } | null;
                const cat = row.categories as { slug?: string; name?: string } | null;
                return {
                  ...(row as unknown as Product),
                  brand_name: br?.name || "Brand",
                  category_slug: cat?.slug || "business-laptops",
                  category_name: cat?.name || "Laptops",
                  images: imgs as Product["images"],
                };
              });
              setProducts(mapped);
            }
            if (active && promoRes.data) {
              setPromotions(promoRes.data as Promotion[]);
            }
            if (active && setRes.data) {
              setSettings(setRes.data as BusinessSettings);
            }
          }
        } catch (err) {
          console.error("Supabase hydration error:", err);
        }
      } else {
        try {
          const raw = localStorage.getItem(STORAGE_KEYS.state);
          if (raw) {
            const parsed = JSON.parse(raw) as Partial<PersistedDemoState>;
            if (active) {
              if (Array.isArray(parsed.products) && parsed.products.length > 0) {
                setProducts(parsed.products);
              }
              if (Array.isArray(parsed.promotions)) setPromotions(parsed.promotions);
              if (Array.isArray(parsed.inventoryEvents)) {
                setInventoryEvents(parsed.inventoryEvents);
              }
              if (Array.isArray(parsed.inquiries)) setInquiries(parsed.inquiries);
              if (parsed.settings) setSettings(parsed.settings);
            }
          }
        } catch {
          // Ignore corrupt local state
        }
      }

      if (active) setIsHydrated(true);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, [isLiveBackend]);

  // Persist demo state whenever changed
  useEffect(() => {
    if (!isHydrated || isLiveBackend) return;
    try {
      const payload: PersistedDemoState = {
        products,
        promotions,
        inventoryEvents,
        inquiries,
        settings,
      };
      localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(payload));
    } catch {
      // Storage quota fallback
    }
  }, [isHydrated, isLiveBackend, products, promotions, inventoryEvents, inquiries, settings]);

  // Persist local customer preferences
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {}
  }, [isHydrated, wishlistIds]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
    } catch {}
  }, [isHydrated, compareIds]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(recentlyViewedIds));
    } catch {}
  }, [isHydrated, recentlyViewedIds]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        notify(exists ? "Removed from wishlist" : "Saved to wishlist", exists ? "info" : "success");
        return next;
      });
    },
    [notify]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          notify("Removed from comparison", "info");
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 4) {
          notify("You can compare up to 4 products at once", "warning");
          return prev;
        }
        notify("Added to comparison", "success");
        return [...prev, productId];
      });
    },
    [notify]
  );

  const isCompared = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      return next;
    });
  }, []);

  const submitInquiry = useCallback(
    async (input: Omit<Inquiry, "id" | "status" | "staff_notes" | "created_at">) => {
      const newInquiry: Inquiry = {
        ...input,
        id: `inq-${Date.now()}`,
        status: "new",
        staff_notes: null,
        created_at: new Date().toISOString(),
      };

      if (isLiveBackend) {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase
            .from("inquiries")
            .insert({
              product_id: input.product_id,
              product_name: input.product_name,
              product_reference: input.product_reference,
              product_price_etb: input.product_price_etb,
              inquiry_type: input.inquiry_type,
              customer_name: input.customer_name,
              customer_phone: input.customer_phone,
              message: input.message,
            })
            .select()
            .single();
          if (data) {
            const saved = data as Inquiry;
            setInquiries((prev) => [saved, ...prev]);
            return saved;
          }
        }
      }

      setInquiries((prev) => [newInquiry, ...prev]);
      return newInquiry;
    },
    [isLiveBackend]
  );

  const upsertProduct = useCallback(
    async (
      input: Omit<Product, "id" | "slug" | "created_at" | "updated_at"> & {
        id?: string;
        slug?: string;
      }
    ): Promise<Product> => {
      const now = new Date().toISOString();
      const existing = input.id ? products.find((p) => p.id === input.id) : undefined;
      const id = existing?.id || `prod-${Date.now()}`;
      const baseSlug = input.slug || slugify(`${input.name}-${input.reference_id}`);

      const nextProduct: Product = {
        ...input,
        id,
        slug: existing?.slug || baseSlug,
        created_at: existing?.created_at || now,
        updated_at: now,
      };

      setProducts((prev) =>
        existing
          ? prev.map((p) => (p.id === id ? nextProduct : p))
          : [nextProduct, ...prev]
      );

      // Ensure brand exists in local list if user typed a new brand
      setBrands((prev) => {
        if (prev.some((b) => b.name.toLowerCase() === input.brand_name.toLowerCase())) {
          return prev;
        }
        return [
          ...prev,
          {
            id: `br-${slugify(input.brand_name)}`,
            slug: slugify(input.brand_name),
            name: input.brand_name,
            sort_order: prev.length + 1,
          },
        ];
      });

      const evt: InventoryEvent = {
        id: `evt-${Date.now()}`,
        product_id: id,
        product_name: nextProduct.name,
        product_ref: nextProduct.reference_id,
        previous_status: existing?.stock_status ?? null,
        new_status: nextProduct.stock_status,
        previous_price_etb: existing?.price_etb ?? null,
        new_price_etb: nextProduct.price_etb,
        note: existing ? "Product details updated" : "New product created",
        actor_name: isLiveBackend ? "Authenticated Admin" : "Admin (Demo Preview)",
        created_at: now,
      };
      setInventoryEvents((prev) => [evt, ...prev]);

      notify(existing ? "Product updated" : "Product added to catalog", "success");
      return nextProduct;
    },
    [products, isLiveBackend, notify]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const target = products.find((p) => p.id === productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setWishlistIds((prev) => prev.filter((id) => id !== productId));
      setCompareIds((prev) => prev.filter((id) => id !== productId));

      if (target) {
        setInventoryEvents((prev) => [
          {
            id: `evt-${Date.now()}`,
            product_id: productId,
            product_name: target.name,
            product_ref: target.reference_id,
            previous_status: target.stock_status,
            new_status: "out_of_stock",
            previous_price_etb: target.price_etb,
            new_price_etb: null,
            note: "Product deleted from catalog",
            actor_name: isLiveBackend ? "Authenticated Admin" : "Admin (Demo Preview)",
            created_at: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      notify("Product deleted", "info");
    },
    [products, isLiveBackend, notify]
  );

  const updateStockStatus = useCallback(
    async (productId: string, newStatus: StockStatus, note?: string, quantity?: number) => {
      const now = new Date().toISOString();
      const target = products.find((p) => p.id === productId);
      if (!target) return;

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stock_status: newStatus,
                quantity:
                  typeof quantity === "number"
                    ? quantity
                    : newStatus === "sold" || newStatus === "out_of_stock"
                      ? 0
                      : Math.max(1, p.quantity),
                updated_at: now,
              }
            : p
        )
      );

      setInventoryEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          product_id: productId,
          product_name: target.name,
          product_ref: target.reference_id,
          previous_status: target.stock_status,
          new_status: newStatus,
          previous_price_etb: target.price_etb,
          new_price_etb: target.price_etb,
          note: note?.trim() || `Status changed to ${newStatus.replace("_", " ")}`,
          actor_name: isLiveBackend ? "Authenticated Admin" : "Admin (Demo Preview)",
          created_at: now,
        },
        ...prev,
      ]);
      notify(`Inventory status updated to ${newStatus.replace("_", " ")}`, "success");
    },
    [products, isLiveBackend, notify]
  );

  const upsertPromotion = useCallback(
    async (input: Omit<Promotion, "id"> & { id?: string }) => {
      const id = input.id || `promo-${Date.now()}`;
      setPromotions((prev) => {
        const exists = prev.some((p) => p.id === id);
        if (exists) return prev.map((p) => (p.id === id ? { ...input, id } : p));
        return [{ ...input, id }, ...prev];
      });
      notify("Promotion saved", "success");
    },
    [notify]
  );

  const deletePromotion = useCallback(
    async (promoId: string) => {
      setPromotions((prev) => prev.filter((p) => p.id !== promoId));
      notify("Promotion removed", "info");
    },
    [notify]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: string, status: InquiryStatus, staffNotes?: string) => {
      setInquiries((prev) =>
        prev.map((i) =>
          i.id === inquiryId
            ? {
                ...i,
                status,
                staff_notes: staffNotes !== undefined ? staffNotes : i.staff_notes,
              }
            : i
        )
      );
      notify("Inquiry updated", "success");
    },
    [notify]
  );

  const deleteInquiry = useCallback(
    async (inquiryId: string) => {
      setInquiries((prev) => prev.filter((i) => i.id !== inquiryId));
      notify("Inquiry removed", "info");
    },
    [notify]
  );

  const updateSettings = useCallback(
    async (next: Partial<BusinessSettings>) => {
      setSettings((prev) => ({
        ...prev,
        ...next,
        updated_at: new Date().toISOString(),
      }));
      notify("Business settings saved", "success");
    },
    [notify]
  );

  const resetDemoData = useCallback(() => {
    setProducts(DEMO_PRODUCTS);
    setCategories(DEMO_CATEGORIES);
    setBrands(DEMO_BRANDS);
    setPromotions(DEMO_PROMOTIONS);
    setInventoryEvents(DEMO_INVENTORY_EVENTS);
    setInquiries(DEMO_INQUIRIES);
    setSettings(DEFAULT_BUSINESS_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEYS.state);
    } catch {}
    notify("Demonstration dataset restored", "info");
  }, [notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      isHydrated,
      isLiveBackend,
      products,
      categories,
      brands,
      promotions,
      inventoryEvents,
      inquiries,
      settings,
      wishlistIds,
      compareIds,
      recentlyViewedIds,
      toasts,
      toggleWishlist,
      isWishlisted,
      toggleCompare,
      isCompared,
      clearCompare,
      recordProductView,
      submitInquiry,
      upsertProduct,
      deleteProduct,
      updateStockStatus,
      upsertPromotion,
      deletePromotion,
      updateInquiryStatus,
      deleteInquiry,
      updateSettings,
      resetDemoData,
      notify,
      dismissToast,
    }),
    [
      isHydrated,
      isLiveBackend,
      products,
      categories,
      brands,
      promotions,
      inventoryEvents,
      inquiries,
      settings,
      wishlistIds,
      compareIds,
      recentlyViewedIds,
      toasts,
      toggleWishlist,
      isWishlisted,
      toggleCompare,
      isCompared,
      clearCompare,
      recordProductView,
      submitInquiry,
      upsertProduct,
      deleteProduct,
      updateStockStatus,
      upsertPromotion,
      deletePromotion,
      updateInquiryStatus,
      deleteInquiry,
      updateSettings,
      resetDemoData,
      notify,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
