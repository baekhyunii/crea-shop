import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "@/lib/firebase";

// ============================
// Upload Repair Images
// ============================

export async function uploadRepairImages(
  repairId: string,
  files: File[],
  onProgress?: (progress: number) => void
): Promise<string[]> {
  const urls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const storageRef = ref(storage, `repair-images/${repairId}/${Date.now()}_${file.name}`);

    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    onProgress?.(Math.round(((i + 1) / files.length) * 100));
    urls.push(downloadURL);
  }

  return urls;
}

// ============================
// Upload Product Image
// ============================

export async function uploadProductImage(
  productId: string,
  file: File
): Promise<string> {
  const storageRef = ref(storage, `product-images/${productId}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

// ============================
// Upload User Avatar
// ============================

export async function uploadUserAvatar(
  uid: string,
  file: File
): Promise<string> {
  const storageRef = ref(storage, `avatars/${uid}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

// ============================
// Upload Brand Logo
// ============================

export async function uploadBrandLogo(
  brandId: string,
  file: File
): Promise<string> {
  const storageRef = ref(storage, `brand-logos/${brandId}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

// ============================
// Upload Category Image
// ============================

export async function uploadCategoryImage(file: File): Promise<string> {
  const storageRef = ref(storage, `product-images/categories/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return getDownloadURL(snapshot.ref);
}

// ============================
// Delete File
// ============================

export async function deleteFile(url: string): Promise<void> {
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch (error) {
    console.error("Error deleting file:", error);
  }
}
