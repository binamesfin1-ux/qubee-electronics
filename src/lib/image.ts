export interface CompressedImage {
  dataUrl: string;
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}

const MAX_DIMENSION = 1600;
const MIN_DIMENSION = 640;
const TARGET_BYTES = 300 * 1024;
const INITIAL_QUALITY = 0.82;
const MIN_QUALITY = 0.45;
const QUALITY_STEP = 0.08;
const SCALE_STEP = 0.85;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Image compression failed."));
      },
      mimeType,
      quality
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read compressed image."));
    };
    reader.onerror = () => reject(new Error("Could not read compressed image."));
    reader.readAsDataURL(blob);
  });
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the selected image."));
    };
    img.src = objectUrl;
  });
}

let cachedWebpSupport: boolean | null = null;

function supportsWebpEncoding(): boolean {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    cachedWebpSupport = canvas.toDataURL("image/webp").startsWith("data:image/webp");
  } catch {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

function makeCanvas(
  image: HTMLImageElement,
  width: number,
  height: number,
  mimeType: string
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser canvas is unavailable.");

  // JPEG has no alpha channel; use a neutral background for transparent PNGs.
  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function encodeWithinTarget(
  image: HTMLImageElement,
  maxWidth: number,
  maxHeight: number,
  mimeType: string
): Promise<{ blob: Blob; width: number; height: number }> {
  const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
  let width = Math.max(1, Math.round(image.naturalWidth * scale));
  let height = Math.max(1, Math.round(image.naturalHeight * scale));

  let best: { blob: Blob; width: number; height: number } | null = null;

  for (let attempt = 0; attempt < 10; attempt++) {
    const canvas = makeCanvas(image, width, height, mimeType);

    for (
      let quality = INITIAL_QUALITY;
      quality >= MIN_QUALITY - 0.001;
      quality -= QUALITY_STEP
    ) {
      const candidate = await canvasToBlob(canvas, mimeType, Math.max(MIN_QUALITY, quality));
      if (!best || candidate.size < best.blob.size) {
        best = { blob: candidate, width, height };
      }
      if (candidate.size <= TARGET_BYTES) {
        return { blob: candidate, width, height };
      }
    }

    if (Math.max(width, height) <= MIN_DIMENSION) {
      if (!best) throw new Error("Image compression failed.");
      return best;
    }

    width = Math.max(1, Math.round(width * SCALE_STEP));
    height = Math.max(1, Math.round(height * SCALE_STEP));
    if (Math.max(width, height) < MIN_DIMENSION) {
      const minScale = MIN_DIMENSION / Math.max(width, height);
      width = Math.max(1, Math.round(width * minScale));
      height = Math.max(1, Math.round(height * minScale));
    }
  }

  if (!best) throw new Error("Image compression failed.");
  return best;
}

export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const image = await loadImage(file);
  if (!image.naturalWidth || !image.naturalHeight) {
    throw new Error("Could not read the selected image.");
  }

  const mimeType = supportsWebpEncoding() ? "image/webp" : "image/jpeg";
  const { blob, width, height } = await encodeWithinTarget(
    image,
    MAX_DIMENSION,
    MAX_DIMENSION,
    mimeType
  );
  const dataUrl = await blobToDataUrl(blob);

  return {
    dataUrl,
    blob,
    width,
    height,
    originalSize: file.size,
    compressedSize: blob.size,
  };
}
