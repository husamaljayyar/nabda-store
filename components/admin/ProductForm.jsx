"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/server/actions/admin";
import { discardPendingProductImage, processUploadedProductImage } from "@/server/actions/product-images";
import { PRODUCT_IMAGE_ACCEPT, MAX_PRODUCT_IMAGE_UPLOAD_BYTES, isAnimatedImageBytes } from "@/lib/product-image-config";
import { PRODUCT_PRICE_RANGES } from "@/lib/product-pricing";

const WATCH_ATTRIBUTES = {
  caseMm: 38,
  strap: "Brown leather",
  movement: "Quartz",
  waterResistance: "50 m",
};
const PERFUME_ATTRIBUTES = {
  size: "100 ml",
  family: "Woody",
  notes: { top: ["Bergamot"], heart: ["Rose"], base: ["Oud", "Amber"] },
};

// AR: نموذج موحد للإضافة والتعديل. الصورة ترفع مباشرة إلى التخزين ثم يحولها الخادم إلى WebP.
// EN: Shared create/edit form. The image uploads directly to object storage, then the server converts it to WebP.
export default function ProductForm({ product = null, uploadUserId }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  // AR: الروابط التي رفعناها في هذه الجلسة ولم تُحفظ بعد؛ ننظفها عند الاستبدال أو الإلغاء.
  // EN: Final Blob URLs uploaded in this form session but not yet committed to a product.
  const pendingImageUrlsRef = useRef(new Set());
  const action = product ? updateProduct.bind(null, product.id) : createProduct;
  const [state, formAction, pending] = useActionState(action, {});
  const [kind, setKind] = useState(product?.kind ?? "WATCH");
  const [attributesText, setAttributesText] = useState(() => JSON.stringify(product?.attributes ?? WATCH_ATTRIBUTES, null, 2));
  const [imageUrl, setImageUrl] = useState(product?.image ?? "");
  const [imageBusy, setImageBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageError, setImageError] = useState("");
  const [imageStatus, setImageStatus] = useState(product?.image ? "Current product image" : "No image selected");
  const [imageDetails, setImageDetails] = useState(null);

  useEffect(() => {
    if (state.ok) {
      pendingImageUrlsRef.current.clear();
      router.push("/admin/products");
      router.refresh();
    }
  }, [state.ok, router]);

  const defaults = {
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    brand: product?.brand ?? "Nabda",
    description: product?.description ?? "",
    price: product?.price != null ? Number(product.price).toFixed(2) : "",
    stock: product?.stock ?? 0,
    tag: product?.tag ?? "",
  };

  const fields = state.fieldErrors ?? {};

  async function handleImageSelection(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageError("");
    setImageDetails(null);

    if (!file.type.toLowerCase().startsWith("image/")) {
      setImageError("Choose an image file. Non-image files are not accepted.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_PRODUCT_IMAGE_UPLOAD_BYTES) {
      setImageError("The image exceeds the 20 MB limit. Choose a smaller file.");
      event.target.value = "";
      return;
    }
    if (!uploadUserId) {
      setImageError("Your upload session could not be verified. Refresh the page and try again.");
      event.target.value = "";
      return;
    }

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (isAnimatedImageBytes(bytes)) {
        setImageError("Animated images are not accepted. Please choose a still image.");
        event.target.value = "";
        return;
      }
    } catch {
      setImageError("The image could not be inspected. Please choose another file.");
      event.target.value = "";
      return;
    }

    setImageBusy(true);
    setUploadProgress(0);
    setImageStatus("Uploading original image…");

    try {
      const stagingPath = `product-image-staging/${uploadUserId}/${crypto.randomUUID()}`;
      const stagedBlob = await upload(stagingPath, file, {
        access: "public",
        handleUploadUrl: "/api/admin/product-images/upload",
        onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage)),
      });

      setImageStatus("Optimizing and converting to WebP…");
      const result = await processUploadedProductImage(stagedBlob.url);
      if (!result?.ok) throw new Error(result?.message ?? "Image processing failed.");

      const previousUrl = imageUrl;
      pendingImageUrlsRef.current.add(result.image.url);
      setImageUrl(result.image.url);
      setImageDetails(result.image);
      setImageStatus("Image ready · WebP optimized");

      // A replaced upload from this same unsaved form is no longer needed.
      // Never send the existing product image to this pending-upload cleanup action.
      if (previousUrl && previousUrl !== product?.image && pendingImageUrlsRef.current.has(previousUrl)) {
        try {
          const cleanup = await discardPendingProductImage(previousUrl);
          if (cleanup?.ok) pendingImageUrlsRef.current.delete(previousUrl);
        } catch (cleanupError) {
          console.error("Could not clean the replaced pending product image.", cleanupError);
        }
      }
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Image upload failed. Please try again.");
      setImageStatus("Image upload failed");
    } finally {
      setImageBusy(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleCancel() {
    const pendingUrls = [...pendingImageUrlsRef.current];
    await Promise.all(pendingUrls.map(async (url) => {
      try {
        const cleanup = await discardPendingProductImage(url);
        if (cleanup?.ok) pendingImageUrlsRef.current.delete(url);
      } catch (error) {
        // The server-side stale-asset cleanup will retry after its grace period.
        console.error("Could not clean an abandoned product image.", error);
      }
    }));
    router.push("/admin/products");
  }

  return (
    <form action={formAction} className="max-w-3xl space-y-6 rounded-md border border-line bg-white p-5 sm:p-7">
      {state.message && <p role={state.ok ? "status" : "alert"} className="rounded-md bg-sand p-3 text-sm">{state.message}</p>}
      <input type="hidden" name="image" value={imageUrl} />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label="Product name" defaultValue={defaults.name} error={fields.name} />
        <Field name="slug" label="URL slug" defaultValue={defaults.slug} hint="Example: monolith-38" error={fields.slug} />
        <Field name="brand" label="Brand" defaultValue={defaults.brand} error={fields.brand} />
        <label className="block text-sm">
          <span className="mb-1 block text-muted">Product type</span>
          <select className="field" name="kind" value={kind} onChange={(event) => { const nextKind = event.target.value; setKind(nextKind); setAttributesText(JSON.stringify(nextKind === "WATCH" ? WATCH_ATTRIBUTES : PERFUME_ATTRIBUTES, null, 2)); }}>
            <option value="WATCH">Watch</option>
            <option value="PERFUME">Fragrance</option>
          </select>
          <FieldError errors={fields.kind}/>
        </label>
        <Field
          name="price"
          label="Price (USD)"
          defaultValue={defaults.price}
          type="number"
          min={PRODUCT_PRICE_RANGES[kind].min}
          max={PRODUCT_PRICE_RANGES[kind].max}
          step="0.01"
          placeholder={kind === "PERFUME" ? "79.00" : "149.00"}
          hint={`Enter the retail price in USD. Current catalog range: $${PRODUCT_PRICE_RANGES[kind].min}–$${PRODUCT_PRICE_RANGES[kind].max}.`}
          error={fields.price}
        />
        <Field name="stock" label="Stock quantity" defaultValue={defaults.stock} type="number" min="0" step="1" error={fields.stock} />
        <label className="block text-sm">
          <span className="mb-1 block text-muted">Tag</span>
          <select className="field" name="tag" defaultValue={defaults.tag}>
            <option value="">No tag</option>
            <option value="NEW">New</option>
            <option value="LIMITED">Limited</option>
          </select>
          <FieldError errors={fields.tag}/>
        </label>
      </div>

      <section className="rounded-md border border-line bg-[#faf9f6] p-4 sm:p-5" aria-labelledby="product-image-heading">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="product-image-heading" className="text-sm font-medium text-ink">Product image</h2>
            <p className="mt-1 text-xs leading-5 text-muted">Upload a photo. The store converts it to WebP and optimizes it automatically.</p>
          </div>
          <span className="rounded-full border border-line bg-white px-3 py-1 text-[11px] uppercase tracking-[.12em] text-muted">WebP output</span>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-44 w-36 shrink-0 items-center justify-center overflow-hidden rounded border border-line bg-white">
            {imageUrl
              ? <img src={imageUrl} alt="Product image preview" className="h-full w-full object-contain" />
              : <span className="px-3 text-center text-xs text-muted">Image preview</span>}
          </div>

          <div className="min-w-0 flex-1">
            <label className="inline-flex cursor-pointer items-center justify-center rounded-sm bg-ink px-4 py-3 text-xs font-medium uppercase tracking-[.12em] text-white transition hover:bg-olive has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
              {imageBusy ? "Processing image…" : product && imageUrl ? "Replace image" : "Choose product image"}
              <input
                ref={fileInputRef}
                type="file"
                accept={PRODUCT_IMAGE_ACCEPT}
                className="sr-only"
                disabled={imageBusy || pending}
                onChange={handleImageSelection}
              />
            </label>
            <div className="mt-3 rounded-sm border border-[#d7c7a4] bg-[#f8f4e9] p-3 text-xs leading-5 text-ink" role="note">
              <p className="font-medium">Image format notice / تنبيه صيغ الصور</p>
              <p className="mt-1">We accept still images in all formats supported by the image processor (including JPEG, PNG, WebP, AVIF, HEIC, TIFF and SVG). Animated images such as animated GIF, APNG and animated WebP/AVIF are not accepted.</p>
              <p className="mt-1" dir="rtl">نقبل جميع صيغ الصور الثابتة التي يدعمها معالج الصور، ومنها JPEG وPNG وWebP وAVIF وHEIC وTIFF وSVG. لا نقبل الصور المتحركة مثل GIF المتحرك وAPNG وWebP أو AVIF المتحرك. سيتم تحويل الصور المقبولة تلقائياً إلى WebP وضغطها.</p>
              <p className="mt-1 text-muted">Maximum file size: 20 MB · Maximum dimensions: 50 megapixels.</p>
            </div>
            <p className="mt-2 text-xs text-muted" aria-live="polite">{imageStatus}</p>

            {imageBusy && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10" role="progressbar" aria-label="Image upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress}>
                <div className="h-full bg-olive transition-[width]" style={{ width: `${uploadProgress}%` }} />
              </div>
            )}

            {imageDetails && (
              <p className="mt-2 text-[11px] text-muted">
                {imageDetails.width} × {imageDetails.height} px · {(imageDetails.size / 1024).toFixed(0)} KB
              </p>
            )}
            {imageError && <p className="mt-2 text-xs text-pulse" role="alert">{imageError}</p>}
            <FieldError errors={!imageUrl ? fields.image : undefined}/>
          </div>
        </div>
      </section>

      <label className="block text-sm">
        <span className="mb-1 block text-muted">Description</span>
        <textarea className="field min-h-28" name="description" defaultValue={defaults.description} maxLength={2000} required />
        <FieldError errors={fields.description}/>
      </label>

      <label className="block text-sm">
        <span className="mb-1 block text-muted">Specifications (JSON)</span>
        <textarea className="field min-h-48 font-mono text-xs" name="attributes" value={attributesText} onChange={(event) => setAttributesText(event.target.value)} spellCheck="false" required />
        <span className="mt-1 block text-xs text-muted">Watch: caseMm, strap, movement, waterResistance. Fragrance: size, family, notes.top/heart/base.</span>
        <FieldError errors={fields.attributes}/>
      </label>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending || imageBusy || (!imageUrl && !product)} className="btn btn-dark disabled:opacity-60">
          {pending ? "Saving…" : product ? "Save changes" : "Create product"}
        </button>
        <button type="button" onClick={handleCancel} disabled={pending || imageBusy} className="btn btn-light disabled:opacity-60">Cancel</button>
      </div>
    </form>
  );
}

function Field({ name, label, defaultValue, error, hint, ...props }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      <input className="field" name={name} defaultValue={defaultValue} required {...props} />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      <FieldError errors={error}/>
    </label>
  );
}

function FieldError({ errors }) {
  return errors?.length ? <span className="mt-1 block text-xs text-pulse">{errors[0]}</span> : null;
}
