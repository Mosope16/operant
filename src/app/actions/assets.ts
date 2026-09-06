"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AssetService } from "@/lib/services/asset.service";
import { AssetStatus, Prisma } from "@prisma/client";
import { StorageService } from "@/lib/services/storage.service";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
];

export async function createAsset(formData: FormData) {
  try {
    const user = await getAuthenticatedUser();
    
    // Parse form data
    const name = formData.get("name") as string;
    const assetCode = formData.get("assetCode") as string | null;
    const description = formData.get("description") as string | null;
    const categoryId = formData.get("categoryId") as string;
    const departmentId = formData.get("departmentId") as string | null;
    const locationId = formData.get("locationId") as string | null;
    
    const manufacturer = formData.get("manufacturer") as string | null;
    const model = formData.get("model") as string | null;
    const serialNumber = formData.get("serialNumber") as string | null;
    
    const status = formData.get("status") as AssetStatus;
    const condition = formData.get("condition") as string | null;
    
    const purchaseDate = formData.get("purchaseDate") as string | null;
    const purchaseCost = formData.get("purchaseCost") as string | null;
    const warrantyExpiry = formData.get("warrantyExpiry") as string | null;
    const installationDate = formData.get("installationDate") as string | null;

    if (!name || !categoryId || !status) {
      throw new Error("Missing required fields");
    }

    const data: any = {
      name,
      categoryId,
      status,
      assetCode: assetCode || undefined,
      description: description || null,
      departmentId: departmentId && departmentId !== 'unassigned' ? departmentId : null,
      locationId: locationId && locationId !== 'unassigned' ? locationId : null,
      manufacturer: manufacturer || null,
      model: model || null,
      serialNumber: serialNumber || null,
      condition: condition || null,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
      purchaseCost: purchaseCost ? new Prisma.Decimal(purchaseCost) : null,
      warrantyExpiry: warrantyExpiry ? new Date(warrantyExpiry) : null,
      installationDate: installationDate ? new Date(installationDate) : null,
    };

    const asset = await AssetService.createAsset(user.tenantId, data);
    
    revalidatePath("/assets");
    return { success: true, asset };
  } catch (error: any) {
    console.error("Failed to create asset:", error);
    throw new Error(error.message || "Failed to create asset");
  }
}

export async function uploadAssetDocumentAction(assetId: string, formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");
  
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 10MB limit");
  }
  
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error("File type not supported");
  }

  // Upload to storage
  const filename = `${assetId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const url = await StorageService.uploadFile(filename, file);
  
  // Create DB record
  const document = await AssetService.createAssetDocument(user.tenantId, user.id, assetId, {
    name: file.name,
    documentUrl: url,
    mimeType: file.type,
    size: file.size
  });
  
  revalidatePath("/assets");
  return document;
}

export async function deleteAssetDocumentAction(documentId: string, documentUrl: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");

  // Delete from storage
  await StorageService.deleteFile(documentUrl);
  
  // Delete DB record
  await AssetService.deleteAssetDocument(user.tenantId, user.id, documentId);
  
  revalidatePath("/assets");
}

export async function getAssetDocumentsAction(assetId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");

  return AssetService.getAssetDocuments(user.tenantId, assetId);
}

export async function bulkImportAssetsAction(rows: any[]) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  
  // Ideally, check for assets.manage permission here if you have a permissions system
  // if (!user.permissions.includes('assets.manage')) throw new Error("Forbidden");

  // Keep transactions small
  if (rows.length > 500) {
    throw new Error("Maximum 500 rows allowed per import");
  }

  const result = await AssetService.bulkImport(user.tenantId, user.id, rows);
  
  if (result.success) {
    revalidatePath("/assets");
  }
  
  return result;
}
