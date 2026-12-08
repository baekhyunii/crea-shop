import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import type { UploadTaskSnapshot } from "firebase/storage";
import { storage } from "./firebase";

/**
 * Compresses and converts an image File to a base64 Data URL.
 * @param file     The image file picked by the user
 * @param maxWidth Maximum width in pixels (default 800)
 * @param quality  JPEG quality 0-1 (default 0.8)
 */
export function compressImageToDataURL(
  file: File,
  maxWidth = 800,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error("Canvas not supported and FileReader failed"));
        reader.readAsDataURL(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(dataUrl);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error("Image load failed and FileReader failed"));
      reader.readAsDataURL(file);
    };

    img.src = objectUrl;
  });
}

/**
 * Compresses an image File to a Blob and uploads it to Firebase Storage,
 * returning the download URL.
 *
 * If Firebase Storage is not available (e.g. the project has no bucket/billing
 * set up), it falls back to returning the compressed image as an embedded
 * data URL so product/category saves still succeed.
 *
 * @param file   The image file to pick
 * @param folder The Storage folder path (e.g. "categories" or "products")
 * @returns      A storage download URL, or an embedded data URL as fallback
 */
export async function uploadImageToStorage(
  file: File,
  folder: string,
  timeoutMs: number = 5000
): Promise<string> {
  let dataUrl: string;
  try {
    dataUrl = await withTimeout(compressImageToDataURL(file, 900, 0.72), 10000, "Image compression timed out");
  } catch (error) {
    console.warn("Image compression failed; using raw file data URL.", error);
    dataUrl = await withTimeout(readFileAsDataUrl(file), 10000, "Reading file timed out");
  }
  return uploadDataUrlToStorage(dataUrl, folder, timeoutMs);
}

/**
 * Uploads an already-encoded image data URL (e.g. the PNG produced by remove.bg)
 * to Firebase Storage, returning the download URL. If Storage is unavailable it
 * re-encodes the image to a smaller JPEG data URL and returns that instead.
 */
export async function uploadDataUrlToStorage(
  dataUrl: string,
  folder: string,
  timeoutMs: number = 5000
): Promise<string> {
  try {
    const blob = dataUrlToBlob(dataUrl);
    const name = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
    const storageRef = ref(storage, `${folder}/${name}`);
    const task = uploadBytesResumable(storageRef, blob);
    const snapshot = await withTimeout(
      new Promise<UploadTaskSnapshot>((resolve, reject) => task.then(resolve, reject)),
      timeoutMs,
      "Image upload timed out"
    );
    return getDownloadURL(snapshot.ref);
  } catch (error) {
    console.warn("Firebase Storage unavailable; embedding image instead.", error);
    return await withTimeout(compressDataUrl(dataUrl), 10000, "Image re-encoding timed out");
  }
}

/**
 * Re-encodes an image data URL (e.g. a large PNG from remove.bg) into a
 * smaller JPEG data URL. Used as a fallback when Firebase Storage is down.
 */
export function compressDataUrl(
  dataUrl: string,
  maxWidth = 900,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = dataUrl;
  });
}

function withTimeout<T>(promise: PromiseLike<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)![1];
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    arr[i] = bytes.charCodeAt(i);
  }
  return new Blob([arr], { type: mime });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/** Sends an image file to the remove.bg API (via our server-side proxy) and returns a base64 PNG data URL. */
export async function removeBackground(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image_file", file);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let response: Response;
  try {
    response = await fetch("/api/remove-bg", {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error || "Background removal failed");
  }

  return body.dataUrl;
}
