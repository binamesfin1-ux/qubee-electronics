"use client";

import { useEffect, useState } from "react";
import { Upload, Trash2, AlertCircle } from "lucide-react";
import type {
  Product,
  ProductCondition,
  ProductImageUpload,
  ProductType,
  StockStatus,
} from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { useStore } from "@/components/providers/StoreProvider";
import { SPEC_FIELDS_BY_TYPE } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { productSchema } from "@/lib/validation";

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editingProduct: Product | null;
}

export function ProductFormModal({
  open,
  onClose,
  editingProduct,
}: ProductFormModalProps) {
  const { categories, upsertProduct } = useStore();

  const [name, setName] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [brandName, setBrandName] = useState("HP");
  const [categorySlug, setCategorySlug] = useState("business-laptops");
  const [model, setModel] = useState("");
  const [condition, setCondition] = useState<ProductCondition>("brand_new");
  const [stockStatus, setStockStatus] = useState<StockStatus>("available");
  const [quantity, setQuantity] = useState("1");
  const [priceEtb, setPriceEtb] = useState("");
  const [originalPriceEtb, setOriginalPriceEtb] = useState("");
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [isDemo, setIsDemo] = useState(false);
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [warrantyInfo, setWarrantyInfo] = useState("");
  const [specs, setSpecs] = useState<Record<string, string>>({});
  const [images, setImages] = useState<ProductImageUpload[]>([]);
  const [cosmeticGrade, setCosmeticGrade] = useState("");
  const [functionalCondition, setFunctionalCondition] = useState("");
  const [batteryHealth, setBatteryHealth] = useState("");
  const [knownDefects, setKnownDefects] = useState("");
  const [inspectionNotes, setInspectionNotes] = useState("");
  const [inspectionVerified, setInspectionVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [processingImages, setProcessingImages] = useState(false);

  const selectedCategory =
    categories.find((c) => c.slug === categorySlug) || categories[0];
  const productType: ProductType = selectedCategory?.product_type || "laptop";
  const specFields = SPEC_FIELDS_BY_TYPE[productType] || [];

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingProduct) {
      setName(editingProduct.name);
      setReferenceId(editingProduct.reference_id);
      setBrandName(editingProduct.brand_name);
      setCategorySlug(editingProduct.category_slug);
      setModel(editingProduct.model);
      setCondition(editingProduct.condition);
      setStockStatus(editingProduct.stock_status);
      setQuantity(String(editingProduct.quantity));
      setPriceEtb(String(editingProduct.price_etb));
      setOriginalPriceEtb(
        editingProduct.original_price_etb ? String(editingProduct.original_price_etb) : ""
      );
      setIsNegotiable(editingProduct.is_negotiable);
      setIsFeatured(editingProduct.is_featured);
      setIsPublished(editingProduct.is_published);
      setIsDemo(editingProduct.is_demo);
      setShortDescription(editingProduct.short_description);
      setDescription(editingProduct.description);
      setWarrantyInfo(editingProduct.warranty_info || "");
      setSpecs({ ...(editingProduct.specs as Record<string, string>) });
      setImages(editingProduct.images);
      setCosmeticGrade(editingProduct.condition_details?.cosmetic_grade || "");
      setFunctionalCondition(editingProduct.condition_details?.functional_condition || "");
      setBatteryHealth(editingProduct.condition_details?.battery_health || "");
      setKnownDefects(editingProduct.condition_details?.known_defects || "");
      setInspectionNotes(editingProduct.condition_details?.inspection_notes || "");
      setInspectionVerified(Boolean(editingProduct.condition_details?.inspection_verified));
    } else {
      setName("");
      setReferenceId(`QB-${Math.floor(1000 + Math.random() * 9000)}`);
      setBrandName("HP");
      setCategorySlug("business-laptops");
      setModel("");
      setCondition("brand_new");
      setStockStatus("available");
      setQuantity("1");
      setPriceEtb("");
      setOriginalPriceEtb("");
      setIsNegotiable(true);
      setIsFeatured(false);
      setIsPublished(true);
      setIsDemo(false);
      setShortDescription("");
      setDescription("");
      setWarrantyInfo("");
      setSpecs({});
      setImages([
        {
          id: `img-default-${Date.now()}`,
          product_id: "pending",
          url: "/images/prod-hp-elitebook.jpg",
          alt: "Product preview image",
          is_primary: true,
          sort_order: 0,
        },
      ]);
      setCosmeticGrade("");
      setFunctionalCondition("");
      setBatteryHealth("");
      setKnownDefects("");
      setInspectionNotes("");
      setInspectionVerified(false);
    }
  }, [open, editingProduct]);

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setError(null);
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each image must be under 5MB.");
      return;
    }

    setProcessingImages(true);
    try {
      const compressed = await Promise.all(
        files.map(async (file) => ({ file, result: await compressImage(file) }))
      );
      setImages((prev) => {
        const next = [...prev];
        for (const { file, result } of compressed) {
          const index = next.length;
          next.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            product_id: editingProduct?.id || "pending",
            url: result.dataUrl,
            alt: name || file.name,
            is_primary: index === 0,
            sort_order: index,
            file: result.blob,
          });
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not process one or more images.");
    } finally {
      setProcessingImages(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = productSchema.safeParse({
      name,
      reference_id: referenceId,
      brand_name: brandName,
      category_slug: categorySlug,
      product_type: productType,
      model,
      condition,
      price_etb: Number(priceEtb),
      original_price_etb: originalPriceEtb ? Number(originalPriceEtb) : null,
      is_negotiable: isNegotiable,
      stock_status: stockStatus,
      quantity: Number(quantity),
      short_description: shortDescription,
      description,
      warranty_info: warrantyInfo.trim() || null,
      is_featured: isFeatured,
      is_published: isPublished,
      is_demo: isDemo,
      specs,
      condition_details:
        condition === "dubai_used" || condition === "refurbished"
          ? {
              cosmetic_grade: cosmeticGrade || null,
              functional_condition: functionalCondition || null,
              battery_health: batteryHealth || null,
              known_defects: knownDefects || null,
              inspection_notes: inspectionNotes || null,
              inspection_verified: inspectionVerified,
            }
          : null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review required fields.");
      return;
    }

    setSaving(true);
    try {
      await upsertProduct({
        id: editingProduct?.id,
        slug: editingProduct?.slug,
        reference_id: parsed.data.reference_id,
        name: parsed.data.name,
        brand_id: editingProduct?.brand_id || `br-${parsed.data.brand_name.toLowerCase()}`,
        brand_name: parsed.data.brand_name,
        category_id: selectedCategory.id,
        category_slug: selectedCategory.slug,
        category_name: selectedCategory.name,
        product_type: productType,
        model: parsed.data.model,
        condition: parsed.data.condition,
        condition_details: parsed.data.condition_details ?? null,
        price_etb: parsed.data.price_etb,
        original_price_etb: parsed.data.original_price_etb,
        is_negotiable: parsed.data.is_negotiable,
        stock_status: parsed.data.stock_status,
        quantity: parsed.data.quantity,
        short_description: parsed.data.short_description,
        description: parsed.data.description,
        warranty_info: parsed.data.warranty_info,
        specs: parsed.data.specs,
        images,
        is_featured: parsed.data.is_featured,
        is_published: parsed.data.is_published,
        is_demo: parsed.data.is_demo,
        popularity_score: editingProduct?.popularity_score ?? 50,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProduct ? "Edit Product" : "Add New Product"}
      subtitle="Structured fields dynamically adapt to the selected hardware category."
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Core Identity */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. HP EliteBook 840 G10"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Reference ID *
            </label>
            <input
              type="text"
              required
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="QB-HP-840G10"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Brand *
            </label>
            <input
              type="text"
              required
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="HP, Dell, Lenovo, Apple..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Category *
            </label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Exact Model *
            </label>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="EliteBook 840 G10 (i7 / 16GB)"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="grid gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Price (ETB) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={priceEtb}
              onChange={(e) => setPriceEtb(e.target.value)}
              placeholder="88000"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-num text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Original Price
            </label>
            <input
              type="number"
              min={0}
              value={originalPriceEtb}
              onChange={(e) => setOriginalPriceEtb(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-num text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Condition
            </label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as ProductCondition)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#2563EB]"
            >
              <option value="brand_new">Brand New</option>
              <option value="dubai_used">Dubai Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Stock Status
            </label>
            <select
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value as StockStatus)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#2563EB]"
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Quantity
            </label>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono-num text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div className="sm:col-span-3 flex flex-wrap items-center gap-5 pt-4 text-xs font-medium text-slate-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isNegotiable} onChange={(e) => setIsNegotiable(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
              Negotiable
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
              Featured
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
              Published
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} className="h-4 w-4 accent-amber-500" />
              Mark as Demo
            </label>
          </div>
        </div>

        {/* Used Condition Classification */}
        {(condition === "dubai_used" || condition === "refurbished") && (
          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
              Pre-Owned Inspection Profile
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={cosmeticGrade}
                onChange={(e) => setCosmeticGrade(e.target.value)}
                placeholder="Cosmetic condition (e.g. Clean A-Grade)"
                className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-amber-500"
              />
              <input
                type="text"
                value={batteryHealth}
                onChange={(e) => setBatteryHealth(e.target.value)}
                placeholder="Battery health (only when verified)"
                className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-amber-500"
              />
              <input
                type="text"
                value={functionalCondition}
                onChange={(e) => setFunctionalCondition(e.target.value)}
                placeholder="Functional test summary"
                className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-amber-500"
              />
              <input
                type="text"
                value={knownDefects}
                onChange={(e) => setKnownDefects(e.target.value)}
                placeholder="Known defects / limitations"
                className="rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-amber-500"
              />
            </div>
            <textarea
              rows={2}
              value={inspectionNotes}
              onChange={(e) => setInspectionNotes(e.target.value)}
              placeholder="Inspection notes..."
              className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs outline-none focus:border-amber-500"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-amber-900 cursor-pointer">
              <input
                type="checkbox"
                checked={inspectionVerified}
                onChange={(e) => setInspectionVerified(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Physical store inspection has been verified
            </label>
          </div>
        )}

        {/* Images */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              Product Images
            </label>
            <label
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 ${
                processingImages ? "cursor-wait opacity-60" : ""
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              {processingImages ? "Compressing..." : "Upload Images"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                disabled={processingImages}
                onChange={handleImageFiles}
                className="hidden"
              />
            </label>
          </div>
          <p className="mb-2 text-[11px] text-slate-400">
            Images are automatically resized and compressed to ~300 KB or less.
          </p>
          <div className="flex flex-wrap gap-3">
            {images.map((img, idx) => (
              <div key={img.id} className="group relative h-20 w-24 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                {idx === 0 && (
                  <span className="absolute left-1 top-1 rounded bg-[#0B0F19]/80 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                    Main
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((i) => i.id !== img.id))}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 rounded-md bg-rose-600 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Specs */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Specifications ({productType})
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {specFields.map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={specs[field.key] || ""}
                  onChange={(e) =>
                    setSpecs((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder={`Optional`}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563EB]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Descriptions & Warranty */}
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Short Summary
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Concise one-sentence highlight"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed overview without fabricating specs or warranties..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Warranty Info (leave blank if unverified)
            </label>
            <input
              type="text"
              value={warrantyInfo}
              onChange={(e) => setWarrantyInfo(e.target.value)}
              placeholder="Only enter confirmed store/manufacturer warranty"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] disabled:opacity-60"
          >
            {saving ? "Saving..." : editingProduct ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
