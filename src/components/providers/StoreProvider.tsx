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
  ProductImage,
  ProductImageUpload,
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
  upsertProduct: (
    product: Omit<Product, "id" | "slug" | "created_at" | "updated_at" | "images"> & {
      id?: string;
      slug?: string;
      images: ProductImageUpload[];
    }
  ) => Promise<Product>;
  deleteProduct: (productId: string) => Promise<void>;
  updateStockStatus: (productId: string, newStatus: StockStatus, note?: string, quantity?: number) => Promise<void>;
  upsertPromotion: (promo: Omit<Promotion, "id"> & { id?: string }) => Promise<void>;
  deletePromotion: (promoId: string) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: InquiryStatus, staffNotes?: string) => Promise<void>;
  deleteInquiry: (inquiryId: string) => Promise<void>;
  updateSettings: (next: Partial<BusinessSettings>) => Promise<void>;
  upsertCategory: (category: Omit<Category, "id"> & { id?: string }) => Promise<Category>;
  deleteCategory: (categoryId: string) => Promise<void>;
  upsertBrand: (brand: Omit<Brand, "id"> & { id?: string }) => Promise<Brand>;
  deleteBrand: (brandId: string) => Promise<void>;
  refreshAdminData: () => Promise<void>;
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

const PRODUCT_SELECT = "*, product_images(*), brands(name), categories(slug, name)";
const PRODUCT_IMAGES_BUCKET = "product-images";
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message || "").trim();
    if (message) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function toError(error: unknown, fallback: string): Error {
  return error instanceof Error ? error : new Error(getErrorMessage(error, fallback));
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/s);
  if (!match) throw new Error("Invalid image data URL.");
  const mime = match[1] || "image/webp";
  const isBase64 = Boolean(match[2]);
  const payload = match[3] || "";

  if (!isBase64) {
    return new Blob([decodeURIComponent(payload)], { type: mime });
  }

  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function imageExtensionForMime(mime: string): string {
  switch (mime.toLowerCase()) {
    case "image/png":
      return "png";
    case "image/jpeg":
    case "image/jpg":
      return "jpg";
    case "image/avif":
      return "avif";
    default:
      return "webp";
  }
}

function createStorageFileName(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getStoragePathFromUrl(
  url: string,
  bucket = PRODUCT_IMAGES_BUCKET
): string | null {
  if (!url || url.startsWith("data:") || url.startsWith("/")) return null;
  try {
    const parsed = new URL(url);
    const prefix = `/storage/v1/object/public/${bucket}/`;
    const index = parsed.pathname.indexOf(prefix);
    if (index === -1) return null;
    const encodedPath = parsed.pathname.slice(index + prefix.length);
    return encodedPath ? decodeURIComponent(encodedPath) : null;
  } catch {
    return null;
  }
}

function mapLiveProduct(row: Record<string, unknown>): Product {
  const imgs = Array.isArray(row.product_images)
    ? [...(row.product_images as ProductImage[])].sort(
        (a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0)
      )
    : [];
  const br = row.brands as { name?: string } | null;
  const cat = row.categories as { slug?: string; name?: string } | null;
  return {
    ...(row as unknown as Product),
    brand_name: br?.name || "Brand",
    category_slug: cat?.slug || "business-laptops",
    category_name: cat?.name || "Laptops",
    images: imgs,
  };
}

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

  const refreshAdminData = useCallback(async () => {
    if (!isLiveBackend) return;
    const supabase = createClient();
    if (!supabase) return;

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setInquiries([]);
        setInventoryEvents([]);
        return;
      }

      const [inqRes, invRes] = await Promise.all([
        supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
        supabase.from("inventory_events").select("*").order("created_at", { ascending: false }),
      ]);

      if (inqRes.error) {
        console.error("Supabase inquiries load error:", inqRes.error.message);
        setInquiries([]);
      } else if (Array.isArray(inqRes.data)) {
        setInquiries(inqRes.data as Inquiry[]);
      }

      if (invRes.error) {
        console.error("Supabase inventory events load error:", invRes.error.message);
        setInventoryEvents([]);
      } else if (Array.isArray(invRes.data)) {
        setInventoryEvents(invRes.data as InventoryEvent[]);
      }
    } catch (err) {
      console.error("Supabase admin hydration error:", err);
    }
  }, [isLiveBackend]);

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
                .select(PRODUCT_SELECT)
                .order("created_at", { ascending: false }),
              supabase.from("promotions").select("*").order("sort_order"),
              supabase.from("business_settings").select("*").eq("id", "default").maybeSingle(),
            ]);

            const readError =
              catRes.error || brRes.error || prodRes.error || promoRes.error || setRes.error;
            if (readError) console.error("Supabase hydration error:", readError.message);

            if (!active) return;
            if (catRes.data) setCategories(catRes.data as Category[]);
            if (brRes.data) setBrands(brRes.data as Brand[]);
            if (prodRes.data) {
              setProducts(
                prodRes.data.map((row: Record<string, unknown>) => mapLiveProduct(row))
              );
            }
            if (promoRes.data) setPromotions(promoRes.data as Promotion[]);
            if (setRes.data) setSettings(setRes.data as BusinessSettings);
            await refreshAdminData();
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
  }, [isLiveBackend, refreshAdminData]);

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
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          // Anonymous visitors can insert inquiries but cannot read them back
          // through RLS, so never request a returned representation here.
          const { error } = await supabase.from("inquiries").insert({
            product_id:
              input.product_id && UUID_RE.test(input.product_id)
                ? input.product_id
                : null,
            product_name: input.product_name,
            product_reference: input.product_reference,
            product_price_etb: input.product_price_etb,
            inquiry_type: input.inquiry_type,
            customer_name: input.customer_name,
            customer_phone: input.customer_phone,
            message: input.message,
          });
          if (error) throw error;
          return newInquiry;
        } catch (err) {
          const error = toError(err, "Could not save inquiry to Supabase.");
          notify(`Inquiry failed: ${error.message}`, "error");
          throw error;
        }
      }

      setInquiries((prev) => [newInquiry, ...prev]);
      return newInquiry;
    },
    [isLiveBackend, notify]
  );

  const upsertProduct = useCallback(
    async (
      input: Omit<Product, "id" | "slug" | "created_at" | "updated_at" | "images"> & {
        id?: string;
        slug?: string;
        images: ProductImageUpload[];
      }
    ): Promise<Product> => {
      const now = new Date().toISOString();
      const existing = input.id ? products.find((p) => p.id === input.id) : undefined;
      const baseSlug = input.slug || slugify(`${input.name}-${input.reference_id}`);

      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          const canUpdate = Boolean(input.id);
          if (canUpdate && !UUID_RE.test(input.id!)) {
            throw new Error("This product is not stored in Supabase and cannot be updated.");
          }

          let category = categories.find(
            (c) => c.slug === input.category_slug || c.id === input.category_id
          );
          if (!category) {
            const { data: catRow, error: catError } = await supabase
              .from("categories")
              .select("*")
              .eq("slug", input.category_slug)
              .single();
            if (catError) throw catError;
            if (!catRow) throw new Error("Selected category was not found in Supabase.");
            category = catRow as Category;
            setCategories((prev) =>
              prev.some((c) => c.id === category!.id) ? prev : [...prev, category!]
            );
          }

          const brandName = input.brand_name.trim();
          const brandLower = brandName.toLowerCase();
          let resolvedBrand = brands.find((b) => b.name.toLowerCase() === brandLower);
          if (!resolvedBrand) {
            const slug = slugify(brandName) || `brand-${Date.now()}`;
            const { data: brandRow, error: brandError } = await supabase
              .from("brands")
              .upsert(
                { slug, name: brandName, sort_order: brands.length + 1 },
                { onConflict: "slug" }
              )
              .select("*")
              .single();
            if (brandError) throw brandError;
            if (!brandRow) throw new Error("Could not resolve product brand.");
            resolvedBrand = brandRow as Brand;
            setBrands((prev) =>
              prev.some((b) => b.id === resolvedBrand!.id) ? prev : [...prev, resolvedBrand!]
            );
          }

          const payload = {
            reference_id: input.reference_id.trim(),
            slug: existing?.slug || baseSlug,
            name: input.name.trim(),
            brand_id: resolvedBrand.id,
            category_id: category.id,
            product_type: category.product_type,
            model: input.model.trim(),
            condition: input.condition,
            condition_details: input.condition_details,
            price_etb: input.price_etb,
            original_price_etb: input.original_price_etb,
            is_negotiable: input.is_negotiable,
            stock_status: input.stock_status,
            quantity: input.quantity,
            short_description: input.short_description,
            description: input.description,
            warranty_info: input.warranty_info,
            specs: input.specs,
            is_featured: input.is_featured,
            is_published: input.is_published,
            is_demo: input.is_demo,
            popularity_score: input.popularity_score,
          };

          const productRes = canUpdate
            ? await supabase
                .from("products")
                .update(payload)
                .eq("id", input.id!)
                .select(PRODUCT_SELECT)
                .single()
            : await supabase.from("products").insert(payload).select(PRODUCT_SELECT).single();
          if (productRes.error) throw productRes.error;
          if (!productRes.data) throw new Error("Product was not returned by Supabase.");

          const productId = String((productRes.data as Record<string, unknown>).id);
          const oldImages = existing?.images ?? [];
          const oldImageIds = new Set(
            oldImages
              .map((img) => img.id)
              .filter((id) => UUID_RE.test(id))
          );
          const keptImageIds = new Set<string>();
          const uploadedStoragePaths: string[] = [];
          const warnings: string[] = [];

          try {
            for (let idx = 0; idx < input.images.length; idx++) {
              const img = input.images[idx];
              let imageUrl = img.url;
              let blobToUpload: Blob | null = img.file ?? null;

              // Migrate legacy base64 images to Storage on the next save.
              if (!blobToUpload && imageUrl.startsWith("data:")) {
                blobToUpload = dataUrlToBlob(imageUrl);
              }

              if (blobToUpload) {
                const extension = imageExtensionForMime(blobToUpload.type);
                const path = `products/${productId}/${createStorageFileName()}.${extension}`;
                const { error: uploadError } = await supabase.storage
                  .from(PRODUCT_IMAGES_BUCKET)
                  .upload(path, blobToUpload, {
                    cacheControl: "31536000",
                    contentType: blobToUpload.type || "image/webp",
                    upsert: false,
                  });
                if (uploadError) throw uploadError;
                uploadedStoragePaths.push(path);

                const { data: publicUrlData } = supabase.storage
                  .from(PRODUCT_IMAGES_BUCKET)
                  .getPublicUrl(path);
                if (!publicUrlData?.publicUrl) {
                  throw new Error("Could not build public URL for uploaded image.");
                }
                imageUrl = publicUrlData.publicUrl;
              }

              const imagePayload = {
                product_id: productId,
                url: imageUrl,
                alt: img.alt || input.name.trim(),
                is_primary: idx === 0,
                sort_order: idx,
              };

              if (UUID_RE.test(img.id) && oldImageIds.has(img.id)) {
                const { error: imgError } = await supabase
                  .from("product_images")
                  .update(imagePayload)
                  .eq("id", img.id);
                if (imgError) throw imgError;
                keptImageIds.add(img.id);
              } else {
                const { error: imgError } = await supabase
                  .from("product_images")
                  .insert(imagePayload);
                if (imgError) throw imgError;
              }
            }

            const removedImages = oldImages.filter(
              (img) => UUID_RE.test(img.id) && !keptImageIds.has(img.id)
            );
            if (removedImages.length > 0) {
              const { error: deleteImgError } = await supabase
                .from("product_images")
                .delete()
                .in(
                  "id",
                  removedImages.map((img) => img.id)
                );
              if (deleteImgError) throw deleteImgError;

              const removedStoragePaths = removedImages
                .map((img) => getStoragePathFromUrl(img.url))
                .filter((path): path is string => Boolean(path));
              if (removedStoragePaths.length > 0) {
                const { error: removeError } = await supabase.storage
                  .from(PRODUCT_IMAGES_BUCKET)
                  .remove(removedStoragePaths);
                if (removeError) {
                  warnings.push(`old image cleanup failed: ${removeError.message}`);
                }
              }
            }
          } catch (imageError) {
            if (uploadedStoragePaths.length > 0) {
              try {
                await supabase.storage
                  .from(PRODUCT_IMAGES_BUCKET)
                  .remove(uploadedStoragePaths);
              } catch {
                // Best-effort cleanup; preserve the original upload error.
              }
            }
            if (!canUpdate) {
              await supabase.from("products").delete().eq("id", productId);
            }
            throw imageError;
          }

          const { data: finalRow, error: finalError } = await supabase
            .from("products")
            .select(PRODUCT_SELECT)
            .eq("id", productId)
            .single();
          if (finalError) throw finalError;
          if (!finalRow) throw new Error("Saved product could not be reloaded.");
          const savedProduct = mapLiveProduct(finalRow as Record<string, unknown>);

          const { data: eventRow, error: eventError } = await supabase
            .from("inventory_events")
            .insert({
              product_id: productId,
              product_name: savedProduct.name,
              product_ref: savedProduct.reference_id,
              previous_status: existing?.stock_status ?? null,
              new_status: savedProduct.stock_status,
              previous_price_etb: existing?.price_etb ?? null,
              new_price_etb: savedProduct.price_etb,
              note: existing ? "Product details updated" : "New product created",
              actor_name: "Authenticated Admin",
            })
            .select()
            .single();
          if (eventError) {
            warnings.push(`inventory log failed: ${eventError.message}`);
          } else if (eventRow) {
            setInventoryEvents((prev) => [eventRow as InventoryEvent, ...prev]);
          }
          const warning =
            warnings.length > 0 ? `Product saved, but ${warnings.join("; ")}` : null;

          setProducts((prev) => {
            const exists = prev.some((p) => p.id === savedProduct.id);
            return exists
              ? prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
              : [savedProduct, ...prev];
          });
          notify(
            warning ?? (existing ? "Product updated" : "Product added to catalog"),
            warning ? "warning" : "success"
          );
          return savedProduct;
        } catch (err) {
          const error = toError(err, "Could not save product to Supabase.");
          notify(`Product save failed: ${error.message}`, "error");
          throw error;
        }
      }

      const id = existing?.id || `prod-${Date.now()}`;
      const demoImages: ProductImage[] = input.images.map(({ file: _file, ...image }) => image);
      const nextProduct: Product = {
        ...input,
        images: demoImages,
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
        actor_name: "Admin (Demo Preview)",
        created_at: now,
      };
      setInventoryEvents((prev) => [evt, ...prev]);

      notify(existing ? "Product updated" : "Product added to catalog", "success");
      return nextProduct;
    },
    [products, categories, brands, isLiveBackend, notify]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const target = products.find((p) => p.id === productId);

      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(productId)) {
            throw new Error("This product is not stored in Supabase.");
          }

          const storagePaths = new Set<string>();
          if (target) {
            for (const img of target.images) {
              const path = getStoragePathFromUrl(img.url);
              if (path) storagePaths.add(path);
            }
          }
          const imageLookup = await supabase
            .from("product_images")
            .select("url")
            .eq("product_id", productId);
          if (!imageLookup.error && Array.isArray(imageLookup.data)) {
            for (const row of imageLookup.data as { url?: string }[]) {
              if (row.url) {
                const path = getStoragePathFromUrl(row.url);
                if (path) storagePaths.add(path);
              }
            }
          }

          const { error } = await supabase.from("products").delete().eq("id", productId);
          if (error) throw error;

          const warnings: string[] = [];
          if (storagePaths.size > 0) {
            const { error: removeError } = await supabase.storage
              .from(PRODUCT_IMAGES_BUCKET)
              .remove(Array.from(storagePaths));
            if (removeError) warnings.push(`image cleanup failed: ${removeError.message}`);
          }

          if (target) {
            const { data: eventRow, error: eventError } = await supabase
              .from("inventory_events")
              .insert({
                product_id: null,
                product_name: target.name,
                product_ref: target.reference_id,
                previous_status: target.stock_status,
                new_status: "out_of_stock",
                previous_price_etb: target.price_etb,
                new_price_etb: null,
                note: "Product deleted from catalog",
                actor_name: "Authenticated Admin",
              })
              .select()
              .single();
            if (eventError) {
              warnings.push(`inventory log failed: ${eventError.message}`);
            } else if (eventRow) {
              setInventoryEvents((prev) => [eventRow as InventoryEvent, ...prev]);
            }
          }
          const warning =
            warnings.length > 0 ? `Product deleted, but ${warnings.join("; ")}` : null;

          setProducts((prev) => prev.filter((p) => p.id !== productId));
          setWishlistIds((prev) => prev.filter((id) => id !== productId));
          setCompareIds((prev) => prev.filter((id) => id !== productId));
          notify(warning ?? "Product deleted", warning ? "warning" : "info");
        } catch (err) {
          const error = toError(err, "Could not delete product from Supabase.");
          notify(`Product delete failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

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
            actor_name: "Admin (Demo Preview)",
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

      const nextQuantity =
        typeof quantity === "number"
          ? quantity
          : newStatus === "sold" || newStatus === "out_of_stock"
            ? 0
            : Math.max(1, target.quantity);

      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(productId)) {
            throw new Error("This product is not stored in Supabase.");
          }

          const { data: updatedRow, error: updateError } = await supabase
            .from("products")
            .update({ stock_status: newStatus, quantity: nextQuantity })
            .eq("id", productId)
            .select("id, stock_status, quantity, updated_at")
            .single();
          if (updateError) throw updateError;
          if (!updatedRow) throw new Error("Product update was not returned by Supabase.");

          let warning: string | null = null;
          const { data: eventRow, error: eventError } = await supabase
            .from("inventory_events")
            .insert({
              product_id: productId,
              product_name: target.name,
              product_ref: target.reference_id,
              previous_status: target.stock_status,
              new_status: newStatus,
              previous_price_etb: target.price_etb,
              new_price_etb: target.price_etb,
              note: note?.trim() || `Status changed to ${newStatus.replace("_", " ")}`,
              actor_name: "Authenticated Admin",
            })
            .select()
            .single();
          if (eventError) {
            warning = `Stock updated, but inventory log failed: ${eventError.message}`;
          } else if (eventRow) {
            setInventoryEvents((prev) => [eventRow as InventoryEvent, ...prev]);
          }

          setProducts((prev) =>
            prev.map((p) =>
              p.id === productId
                ? {
                    ...p,
                    stock_status: newStatus,
                    quantity: nextQuantity,
                    updated_at:
                      String((updatedRow as Record<string, unknown>).updated_at || "") || now,
                  }
                : p
            )
          );
          notify(
            warning ?? `Inventory status updated to ${newStatus.replace("_", " ")}`,
            warning ? "warning" : "success"
          );
        } catch (err) {
          const error = toError(err, "Could not update stock status in Supabase.");
          notify(`Inventory update failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stock_status: newStatus,
                quantity: nextQuantity,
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
          actor_name: "Admin (Demo Preview)",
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
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          const canUpdate = Boolean(input.id);
          if (canUpdate && !UUID_RE.test(input.id!)) {
            throw new Error("This promotion is not stored in Supabase.");
          }

          const payload = {
            title: input.title,
            subtitle: input.subtitle,
            badge_text: input.badge_text,
            cta_label: input.cta_label,
            cta_href: input.cta_href,
            placement: input.placement,
            discount_note: input.discount_note,
            is_active: input.is_active,
            is_demo: input.is_demo,
            starts_at: input.starts_at,
            ends_at: input.ends_at,
            sort_order: input.sort_order,
          };

          const res = canUpdate
            ? await supabase
                .from("promotions")
                .update(payload)
                .eq("id", input.id!)
                .select("*")
                .single()
            : await supabase.from("promotions").insert(payload).select("*").single();
          if (res.error) throw res.error;
          if (!res.data) throw new Error("Promotion was not returned by Supabase.");
          const saved = res.data as Promotion;

          setPromotions((prev) => {
            const exists = prev.some((p) => p.id === saved.id);
            return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
          });
          notify("Promotion saved", "success");
        } catch (err) {
          const error = toError(err, "Could not save promotion to Supabase.");
          notify(`Promotion save failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

      const id = input.id || `promo-${Date.now()}`;
      setPromotions((prev) => {
        const exists = prev.some((p) => p.id === id);
        if (exists) return prev.map((p) => (p.id === id ? { ...input, id } : p));
        return [{ ...input, id }, ...prev];
      });
      notify("Promotion saved", "success");
    },
    [isLiveBackend, notify]
  );

  const deletePromotion = useCallback(
    async (promoId: string) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(promoId)) {
            throw new Error("This promotion is not stored in Supabase.");
          }
          const { error } = await supabase.from("promotions").delete().eq("id", promoId);
          if (error) throw error;
          setPromotions((prev) => prev.filter((p) => p.id !== promoId));
          notify("Promotion removed", "info");
        } catch (err) {
          const error = toError(err, "Could not delete promotion from Supabase.");
          notify(`Promotion delete failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

      setPromotions((prev) => prev.filter((p) => p.id !== promoId));
      notify("Promotion removed", "info");
    },
    [isLiveBackend, notify]
  );

  const updateInquiryStatus = useCallback(
    async (inquiryId: string, status: InquiryStatus, staffNotes?: string) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(inquiryId)) {
            throw new Error("This inquiry is not stored in Supabase.");
          }
          const payload: { status: InquiryStatus; staff_notes?: string | null } = { status };
          if (staffNotes !== undefined) payload.staff_notes = staffNotes;

          const { data, error } = await supabase
            .from("inquiries")
            .update(payload)
            .eq("id", inquiryId)
            .select("*")
            .single();
          if (error) throw error;
          if (!data) throw new Error("Inquiry update was not returned by Supabase.");
          const saved = data as Inquiry;

          setInquiries((prev) => prev.map((i) => (i.id === inquiryId ? saved : i)));
          notify("Inquiry updated", "success");
        } catch (err) {
          const error = toError(err, "Could not update inquiry in Supabase.");
          notify(`Inquiry update failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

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
    [isLiveBackend, notify]
  );

  const deleteInquiry = useCallback(
    async (inquiryId: string) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(inquiryId)) {
            throw new Error("This inquiry is not stored in Supabase.");
          }
          const { error } = await supabase.from("inquiries").delete().eq("id", inquiryId);
          if (error) throw error;
          setInquiries((prev) => prev.filter((i) => i.id !== inquiryId));
          notify("Inquiry removed", "info");
        } catch (err) {
          const error = toError(err, "Could not delete inquiry from Supabase.");
          notify(`Inquiry delete failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

      setInquiries((prev) => prev.filter((i) => i.id !== inquiryId));
      notify("Inquiry removed", "info");
    },
    [isLiveBackend, notify]
  );

  const updateSettings = useCallback(
    async (next: Partial<BusinessSettings>) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          const payload = { ...next };
          delete payload.id;
          delete payload.updated_at;

          const { data, error } = await supabase
            .from("business_settings")
            .update(payload)
            .eq("id", "default")
            .select("*")
            .single();
          if (error) throw error;
          if (!data) throw new Error("Business settings were not returned by Supabase.");
          setSettings(data as BusinessSettings);
          notify("Business settings saved", "success");
        } catch (err) {
          const error = toError(err, "Could not save business settings to Supabase.");
          notify(`Settings save failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }

      setSettings((prev) => ({
        ...prev,
        ...next,
        updated_at: new Date().toISOString(),
      }));
      notify("Business settings saved", "success");
    },
    [isLiveBackend, notify]
  );

  const upsertCategory = useCallback(
    async (input: Omit<Category, "id"> & { id?: string }): Promise<Category> => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          const canUpdate = Boolean(input.id);
          if (canUpdate && !UUID_RE.test(input.id!)) {
            throw new Error("This category is not stored in Supabase.");
          }
          const payload = {
            slug: input.slug,
            name: input.name,
            short_name: input.short_name,
            description: input.description,
            product_type: input.product_type,
            image_url: input.image_url,
            sort_order: input.sort_order,
            is_active: input.is_active,
          };
          const res = canUpdate
            ? await supabase
                .from("categories")
                .update(payload)
                .eq("id", input.id!)
                .select("*")
                .single()
            : await supabase.from("categories").insert(payload).select("*").single();
          if (res.error) throw res.error;
          if (!res.data) throw new Error("Category was not returned by Supabase.");
          const saved = res.data as Category;
          setCategories((prev) => {
            const exists = prev.some((c) => c.id === saved.id);
            return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved];
          });
          notify("Category saved", "success");
          return saved;
        } catch (err) {
          const error = toError(err, "Could not save category to Supabase.");
          notify(`Category save failed: ${error.message}`, "error");
          throw error;
        }
      }

      const id = input.id || `cat-${Date.now()}`;
      const saved: Category = { ...input, id };
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === id);
        return exists ? prev.map((c) => (c.id === id ? saved : c)) : [saved, ...prev];
      });
      notify("Category saved", "success");
      return saved;
    },
    [isLiveBackend, notify]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(categoryId)) {
            throw new Error("This category is not stored in Supabase.");
          }
          const { error } = await supabase.from("categories").delete().eq("id", categoryId);
          if (error) throw error;
          setCategories((prev) => prev.filter((c) => c.id !== categoryId));
          notify("Category removed", "info");
        } catch (err) {
          const error = toError(err, "Could not delete category from Supabase.");
          notify(`Category delete failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }
      setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      notify("Category removed", "info");
    },
    [isLiveBackend, notify]
  );

  const upsertBrand = useCallback(
    async (input: Omit<Brand, "id"> & { id?: string }): Promise<Brand> => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          const canUpdate = Boolean(input.id);
          if (canUpdate && !UUID_RE.test(input.id!)) {
            throw new Error("This brand is not stored in Supabase.");
          }
          const payload = {
            slug: input.slug,
            name: input.name,
            country: input.country ?? null,
            sort_order: input.sort_order,
          };
          const res = canUpdate
            ? await supabase
                .from("brands")
                .update(payload)
                .eq("id", input.id!)
                .select("*")
                .single()
            : await supabase.from("brands").insert(payload).select("*").single();
          if (res.error) throw res.error;
          if (!res.data) throw new Error("Brand was not returned by Supabase.");
          const saved = res.data as Brand;
          setBrands((prev) => {
            const exists = prev.some((b) => b.id === saved.id);
            return exists ? prev.map((b) => (b.id === saved.id ? saved : b)) : [...prev, saved];
          });
          notify("Brand saved", "success");
          return saved;
        } catch (err) {
          const error = toError(err, "Could not save brand to Supabase.");
          notify(`Brand save failed: ${error.message}`, "error");
          throw error;
        }
      }

      const id = input.id || `br-${Date.now()}`;
      const saved: Brand = { ...input, id };
      setBrands((prev) => {
        const exists = prev.some((b) => b.id === id);
        return exists ? prev.map((b) => (b.id === id ? saved : b)) : [...prev, saved];
      });
      notify("Brand saved", "success");
      return saved;
    },
    [isLiveBackend, notify]
  );

  const deleteBrand = useCallback(
    async (brandId: string) => {
      if (isLiveBackend) {
        const supabase = createClient();
        try {
          if (!supabase) throw new Error("Supabase client unavailable.");
          if (!UUID_RE.test(brandId)) {
            throw new Error("This brand is not stored in Supabase.");
          }
          const { error } = await supabase.from("brands").delete().eq("id", brandId);
          if (error) throw error;
          setBrands((prev) => prev.filter((b) => b.id !== brandId));
          notify("Brand removed", "info");
        } catch (err) {
          const error = toError(err, "Could not delete brand from Supabase.");
          notify(`Brand delete failed: ${error.message}`, "error");
          throw error;
        }
        return;
      }
      setBrands((prev) => prev.filter((b) => b.id !== brandId));
      notify("Brand removed", "info");
    },
    [isLiveBackend, notify]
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
      upsertCategory,
      deleteCategory,
      upsertBrand,
      deleteBrand,
      refreshAdminData,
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
      upsertCategory,
      deleteCategory,
      upsertBrand,
      deleteBrand,
      refreshAdminData,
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
