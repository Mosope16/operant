"use server";

import { revalidatePath } from "next/cache";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AssetService } from "@/lib/services/asset.service";
import { AssetStatus, Prisma } from "@prisma/client";
import { StorageService } from "@/lib/services/storage.service";
import { getTenantDb } from "@/lib/db";
import { hasPermission } from "@/lib/auth/permissions";
import { createAssetSchema, updateAssetSchema } from "@/lib/validation/schemas";
import { validateFileMagicBytes } from "@/lib/validation/files";
import { assertRateLimit } from "@/lib/rate-limit";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle execution in unit tests or background contexts
  }
}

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
    if (!hasPermission(user, "assets.manage")) {
      throw new Error("Forbidden: You do not have permission to create assets.");
    }
    await assertRateLimit(`asset-create:${user.tenantId}:${user.id}`, 30, 60);
    
    const departmentId = formData.get("departmentId") as string | null;
    const locationId = formData.get("locationId") as string | null;
    
    const validated = createAssetSchema.parse({
      name: formData.get("name"),
      assetCode: formData.get("assetCode") || undefined,
      categoryId: formData.get("categoryId"),
      status: formData.get("status") || "OPERATIONAL",
      departmentId: departmentId && departmentId !== 'unassigned' ? departmentId : null,
      locationId: locationId && locationId !== 'unassigned' ? locationId : null,
      manufacturer: formData.get("manufacturer") || null,
      model: formData.get("model") || null,
      serialNumber: formData.get("serialNumber") || null,
      purchaseCost: formData.get("purchaseCost") || null,
      purchaseDate: formData.get("purchaseDate") || null,
      warrantyExpiry: formData.get("warrantyExpiry") || null,
    });

    const data: any = {
      name: validated.name,
      categoryId: validated.categoryId,
      status: validated.status as AssetStatus,
      assetCode: validated.assetCode || undefined,
      description: (formData.get("description") as string) || null,
      departmentId: validated.departmentId,
      locationId: validated.locationId,
      manufacturer: validated.manufacturer,
      model: validated.model,
      serialNumber: validated.serialNumber,
      condition: (formData.get("condition") as string) || null,
      purchaseDate: validated.purchaseDate || null,
      purchaseCost: validated.purchaseCost ? new Prisma.Decimal(validated.purchaseCost) : null,
      warrantyExpiry: validated.warrantyExpiry || null,
      installationDate: formData.get("installationDate") ? new Date(formData.get("installationDate") as string) : null,
    };

    const asset = await AssetService.createAsset(user.tenantId, data);
    
    safeRevalidatePath("/assets");
    return { success: true, asset };
  } catch (error: any) {
    console.error("Failed to create asset:", error);
    throw new Error(error.message || "Failed to create asset");
  }
}

export async function updateAsset(
  assetIdOrFormData: string | FormData,
  maybeFormData?: FormData
) {
  try {
    const user = await getAuthenticatedUser();
    if (!hasPermission(user, "assets.manage")) {
      throw new Error("Forbidden: You do not have permission to update assets.");
    }
    await assertRateLimit(`asset-update:${user.tenantId}:${user.id}`, 30, 60);

    let rawAssetId: string | null = null;
    let formData: FormData | null = null;

    if (typeof assetIdOrFormData === "string") {
      rawAssetId = assetIdOrFormData;
      formData = maybeFormData || null;
    } else {
      formData = assetIdOrFormData;
      rawAssetId = (formData.get("assetId") as string) || null;
    }

    if (!formData) {
      throw new Error("Form data is required to update an asset.");
    }
    if (!rawAssetId) {
      throw new Error("Asset ID is required.");
    }

    const validated = updateAssetSchema.parse({
      assetId: rawAssetId,
      name: formData.get("name"),
      assetCode: formData.get("assetCode"),
      categoryId: formData.get("categoryId"),
      status: formData.get("status") || "OPERATIONAL",
      departmentId: formData.get("departmentId"),
      locationId: formData.get("locationId"),
      manufacturer: formData.get("manufacturer") || null,
      model: formData.get("model") || null,
      serialNumber: formData.get("serialNumber") || null,
      condition: formData.get("condition") || null,
      purchaseCost: formData.get("purchaseCost") || null,
      purchaseDate: formData.get("purchaseDate") || null,
      warrantyExpiry: formData.get("warrantyExpiry") || null,
      installationDate: formData.get("installationDate") || null,
      description: formData.get("description") || null,
    });

    const asset = await AssetService.updateAsset(
      user.tenantId,
      validated.assetId,
      {
        name: validated.name,
        assetCode: validated.assetCode,
        categoryId: validated.categoryId,
        status: validated.status as AssetStatus,
        departmentId: validated.departmentId,
        locationId: validated.locationId,
        manufacturer: validated.manufacturer,
        model: validated.model,
        serialNumber: validated.serialNumber,
        condition: validated.condition,
        purchaseCost: validated.purchaseCost !== null && validated.purchaseCost !== undefined ? new Prisma.Decimal(validated.purchaseCost) : null,
        purchaseDate: validated.purchaseDate || null,
        warrantyExpiry: validated.warrantyExpiry || null,
        installationDate: validated.installationDate || null,
        description: validated.description,
      },
      user.id
    );

    safeRevalidatePath("/assets");
    safeRevalidatePath("/dashboard");
    return { success: true, asset };
  } catch (error: any) {
    console.error("Failed to update asset:", error);
    throw new Error(error.message || "Failed to update asset");
  }
}

export async function uploadAssetDocumentAction(assetId: string, formData: FormData) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  if (!hasPermission(user, "assets.manage")) {
    throw new Error("Forbidden: You do not have permission to upload asset documents.");
  }
  await assertRateLimit(`asset-doc-upload:${user.tenantId}:${user.id}`, 30, 60);
  
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");
  
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size exceeds 10MB limit");
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error("File type not supported");
  }

  // FILE-01: Verify file content signature (magic bytes) to prevent executable uploads & spoofing
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);
  if (!validateFileMagicBytes(fileBuffer, file.type)) {
    throw new Error("Invalid file content: File signature does not match allowed types or contains executable content.");
  }

  // SEC-02: Verify asset belongs to the caller's tenant before uploading file
  const db = getTenantDb(user.tenantId);
  const asset = await db.asset.findFirst({
    where: { id: assetId, tenantId: user.tenantId },
    select: { id: true },
  });
  if (!asset) {
    throw new Error("Asset not found or access denied.");
  }

  // Upload to private storage with orphaned blob rollback protection
  const filename = `${assetId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  let url: string | null = null;
  
  try {
    url = await StorageService.uploadFile(filename, file, { access: 'private' });
    
    // Create DB record
    const document = await AssetService.createAssetDocument(user.tenantId, user.id, assetId, {
      name: file.name,
      documentUrl: url,
      mimeType: file.type,
      size: file.size
    });
    
    safeRevalidatePath("/assets");
    return document;
  } catch (error) {
    // If DB record creation fails, delete uploaded blob to prevent orphaned private storage objects
    if (url) {
      try {
        await StorageService.deleteFile(url);
      } catch (cleanupError) {
        console.error("[StorageService] Failed to clean up orphaned blob after database failure:", cleanupError);
      }
    }
    throw error;
  }
}

export async function deleteAssetDocumentAction(documentId: string, _documentUrl?: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  if (!hasPermission(user, "assets.manage")) {
    throw new Error("Forbidden: You do not have permission to delete asset documents.");
  }
  await assertRateLimit(`asset-doc-del:${user.tenantId}:${user.id}`, 30, 60);

  // FILE-02: Verify document belongs to caller's tenant and use database documentUrl
  const db = getTenantDb(user.tenantId);
  const document = await db.assetDocument.findFirst({
    where: { id: documentId, asset: { tenantId: user.tenantId } },
    select: { id: true, documentUrl: true },
  });
  if (!document) {
    throw new Error("Asset document not found or access denied.");
  }

  // Delete from storage using verified URL
  if (document.documentUrl) {
    await StorageService.deleteFile(document.documentUrl);
  }
  
  // Delete DB record
  await AssetService.deleteAssetDocument(user.tenantId, user.id, documentId);
  
  safeRevalidatePath("/assets");
}

export async function getAssetDocumentsAction(assetId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");

  return AssetService.getAssetDocuments(user.tenantId, assetId);
}

export async function bulkImportAssetsAction(rows: any[]) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Unauthorized");
  if (!hasPermission(user, "assets.manage")) {
    throw new Error("Forbidden: You do not have permission to import assets.");
  }
  await assertRateLimit(`asset-bulk-import:${user.tenantId}:${user.id}`, 5, 60);

  // Keep transactions small
  if (rows.length > 500) {
    throw new Error("Maximum 500 rows allowed per import");
  }

  const result = await AssetService.bulkImport(user.tenantId, user.id, rows);
  
  if (result.success) {
    safeRevalidatePath("/assets");
  }
  
  return result;
}
