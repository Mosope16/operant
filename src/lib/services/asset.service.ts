import { getTenantDb } from "@/lib/db";
import { AssetStatus, Prisma } from "@prisma/client";

export class AssetService {
  /**
   * Fetch all assets for a tenant, including relations needed for the register table.
   */
  static async getAssets(tenantId: string, filters?: {
    status?: AssetStatus | 'NEEDS_ATTENTION';
    categoryId?: string;
    locationId?: string;
    departmentId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const db = getTenantDb(tenantId);
    const limit = filters?.limit ? Math.min(filters.limit, 250) : 100;
    const skip = filters?.page && filters.page > 1 ? (filters.page - 1) * limit : 0;
    
    const where: Prisma.AssetWhereInput = { tenantId };

    if (filters?.status) {
      if (filters.status === 'NEEDS_ATTENTION') {
        where.status = { in: ['FAULTY', 'CRITICAL'] };
      } else {
        where.status = filters.status as AssetStatus;
      }
    }
    
    if (filters?.categoryId) where.categoryId = filters.categoryId;
    if (filters?.locationId) where.locationId = filters.locationId;
    if (filters?.departmentId) where.departmentId = filters.departmentId;
    
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { assetCode: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const assets = await db.asset.findMany({
      where,
      take: limit,
      skip,
      include: {
        category: true,
        location: true,
        department: true,
        maintenanceRecords: {
          orderBy: { performedAt: 'desc' },
          take: 1,
        },
        maintenancePlans: {
          where: { isActive: true },
          orderBy: { nextDueDate: 'asc' },
          take: 1,
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return assets.map(a => ({
      ...a,
      purchaseCost: a.purchaseCost ? Number(a.purchaseCost) : null
    }));
  }

  /**
   * Get KPI metrics for the Asset Health Summary
   */
  static async getAssetMetrics(tenantId: string) {
    const db = getTenantDb(tenantId);
    const now = new Date();

    try {
      const [total, operational, needsAttention, overduePlans] = await Promise.all([
        db.asset.count({ where: { tenantId } }),
        db.asset.count({ where: { tenantId, status: 'OPERATIONAL' } }),
        db.asset.count({ where: { tenantId, status: { in: ['FAULTY', 'CRITICAL'] } } }),
        db.maintenancePlan.count({
          where: {
            tenantId,
            isActive: true,
            nextDueDate: { lt: now }
          }
        })
      ]);

      return { total, operational, needsAttention, overdue: overduePlans };
    } catch (error: any) {
      console.error("[AssetService.getAssetMetrics Error]:", error?.message || error);
      return { total: 0, operational: 0, needsAttention: 0, overdue: 0 };
    }
  }

  /**
   * Get metadata needed for the asset creation form
   */
  static async getAssetFormData(tenantId: string) {
    const db = getTenantDb(tenantId);
    
    try {
      const [categories, locations, departments] = await Promise.all([
        db.assetCategory.findMany({ where: { tenantId }, orderBy: { name: 'asc' } }),
        db.location.findMany({ where: { tenantId }, orderBy: { name: 'asc' } }),
        db.department.findMany({ where: { tenantId }, orderBy: { name: 'asc' } })
      ]);

      return { categories, locations, departments };
    } catch (error: any) {
      console.error("[AssetService.getAssetFormData Error]:", error?.message || error);
      return { categories: [], locations: [], departments: [] };
    }
  }

  /**
   * Create a new asset
   */
  static async createAsset(tenantId: string, data: Omit<Prisma.AssetCreateInput, 'tenant' | 'category' | 'department' | 'location' | 'assetCode'> & {
    assetCode?: string;
    categoryId: string;
    departmentId?: string;
    locationId?: string;
  }) {
    const db = getTenantDb(tenantId);
    
    // Auto-generate asset code if not provided
    let assetCode = data.assetCode;
    if (!assetCode) {
      const count = await db.asset.count({ where: { tenantId } });
      assetCode = `AST-${String(count + 1).padStart(4, '0')}`;
    }

    const { departmentId, locationId, categoryId, ...rest } = data;

    // SEC-02: Strictly validate foreign key references against the tenant workspace
    const category = await db.assetCategory.findFirst({
      where: { id: categoryId, tenantId },
      select: { id: true },
    });
    if (!category) {
      throw new Error("Selected category does not exist in this organization.");
    }

    if (departmentId) {
      const dept = await db.department.findFirst({
        where: { id: departmentId, tenantId },
        select: { id: true },
      });
      if (!dept) {
        throw new Error("Selected department does not exist in this organization.");
      }
    }

    if (locationId) {
      const loc = await db.location.findFirst({
        where: { id: locationId, tenantId },
        select: { id: true },
      });
      if (!loc) {
        throw new Error("Selected location does not exist in this organization.");
      }
    }
    
    return db.asset.create({
      data: {
        ...rest,
        assetCode,
        tenantId,
        categoryId,
        departmentId: departmentId || null,
        locationId: locationId || null,
      }
    });
  }

  /**
   * Update an existing asset with multi-tenant isolation and foreign key verification.
   */
  static async updateAsset(
    tenantId: string,
    assetId: string,
    data: {
      name: string;
      assetCode: string;
      categoryId: string;
      status: AssetStatus;
      departmentId?: string | null;
      locationId?: string | null;
      description?: string | null;
      condition?: string | null;
      manufacturer?: string | null;
      model?: string | null;
      serialNumber?: string | null;
      purchaseCost?: Prisma.Decimal | number | null;
      purchaseDate?: Date | null;
      warrantyExpiry?: Date | null;
      installationDate?: Date | null;
    },
    userId?: string
  ) {
    const db = getTenantDb(tenantId);

    // 1. Verify asset exists and belongs to the caller's tenant
    const existingAsset = await db.asset.findFirst({
      where: { id: assetId, tenantId },
    });

    if (!existingAsset) {
      throw new Error("Asset not found or access denied.");
    }

    // 2. If assetCode is modified, check uniqueness within tenant
    const trimmedCode = data.assetCode.trim();
    if (trimmedCode.toLowerCase() !== existingAsset.assetCode.toLowerCase()) {
      const codeConflict = await db.asset.findFirst({
        where: {
          tenantId,
          assetCode: { equals: trimmedCode, mode: "insensitive" },
          id: { not: assetId },
        },
        select: { id: true },
      });
      if (codeConflict) {
        throw new Error(`An asset with code "${trimmedCode}" already exists in your organization.`);
      }
    }

    // 3. SEC-02: Strictly validate foreign key references against the caller's tenant
    const category = await db.assetCategory.findFirst({
      where: { id: data.categoryId, tenantId },
      select: { id: true },
    });
    if (!category) {
      throw new Error("Selected category does not exist in this organization.");
    }

    if (data.departmentId) {
      const dept = await db.department.findFirst({
        where: { id: data.departmentId, tenantId },
        select: { id: true },
      });
      if (!dept) {
        throw new Error("Selected department does not exist in this organization.");
      }
    }

    if (data.locationId) {
      const loc = await db.location.findFirst({
        where: { id: data.locationId, tenantId },
        select: { id: true },
      });
      if (!loc) {
        throw new Error("Selected location does not exist in this organization.");
      }
    }

    // 4. Update asset and write audit log
    const performUpdate = async (tx: any) => {
      const updated = await tx.asset.update({
        where: { id: assetId },
        data: {
          name: data.name.trim(),
          assetCode: trimmedCode,
          categoryId: data.categoryId,
          status: data.status,
          departmentId: data.departmentId || null,
          locationId: data.locationId || null,
          description: data.description !== undefined ? data.description : existingAsset.description,
          condition: data.condition !== undefined ? data.condition : existingAsset.condition,
          manufacturer: data.manufacturer !== undefined ? data.manufacturer : existingAsset.manufacturer,
          model: data.model !== undefined ? data.model : existingAsset.model,
          serialNumber: data.serialNumber !== undefined ? data.serialNumber : existingAsset.serialNumber,
          purchaseCost: data.purchaseCost !== undefined
            ? (data.purchaseCost !== null ? new Prisma.Decimal(data.purchaseCost) : null)
            : existingAsset.purchaseCost,
          purchaseDate: data.purchaseDate !== undefined ? data.purchaseDate : existingAsset.purchaseDate,
          warrantyExpiry: data.warrantyExpiry !== undefined ? data.warrantyExpiry : existingAsset.warrantyExpiry,
          installationDate: data.installationDate !== undefined ? data.installationDate : existingAsset.installationDate,
        },
        include: {
          category: true,
          location: true,
          department: true,
          maintenanceRecords: {
            orderBy: { performedAt: 'desc' },
            take: 1,
          },
          maintenancePlans: {
            where: { isActive: true },
            orderBy: { nextDueDate: 'asc' },
            take: 1,
          }
        }
      });

      if (tx.auditLog && typeof tx.auditLog.create === "function") {
        await tx.auditLog.create({
          data: {
            tenantId,
            userId: userId || null,
            action: "UPDATE_ASSET",
            entity: "Asset",
            entityId: assetId,
            previousValue: JSON.stringify({
              name: existingAsset.name,
              assetCode: existingAsset.assetCode,
              status: existingAsset.status,
              categoryId: existingAsset.categoryId,
              departmentId: existingAsset.departmentId,
              locationId: existingAsset.locationId,
            }),
            newValue: JSON.stringify({
              name: updated.name,
              assetCode: updated.assetCode,
              status: updated.status,
              categoryId: updated.categoryId,
              departmentId: updated.departmentId,
              locationId: updated.locationId,
            }),
          },
        });
      }

      return updated;
    };

    const updatedAsset = typeof db.$transaction === "function"
      ? await db.$transaction(performUpdate)
      : await performUpdate(db);

    return {
      ...updatedAsset,
      purchaseCost: updatedAsset.purchaseCost ? Number(updatedAsset.purchaseCost) : null,
    };
  }

  /**
   * Get documents for an asset with secure authenticated download URLs
   */
  static async getAssetDocuments(tenantId: string, assetId: string) {
    const db = getTenantDb(tenantId);
    const docs = await db.assetDocument.findMany({
      where: { assetId, asset: { tenantId } },
      orderBy: { createdAt: 'desc' }
    });

    return docs.map((doc) => ({
      ...doc,
      downloadUrl: `/api/assets/${assetId}/documents/${doc.id}`,
    }));
  }

  /**
   * Create an asset document record in the DB
   */
  static async createAssetDocument(
    tenantId: string, 
    userId: string,
    assetId: string, 
    data: { name: string; documentUrl: string; type?: string; mimeType: string; size: number }
  ) {
    const db = getTenantDb(tenantId);

    // Verify asset belongs to tenant
    const asset = await db.asset.findFirst({
      where: { id: assetId, tenantId }
    });

    if (!asset) {
      throw new Error('Asset not found or access denied');
    }

    const document = await db.assetDocument.create({
      data: {
        assetId,
        ...data
      }
    });

    // Audit log
    await db.auditLog.create({
      data: {
        tenantId,
        userId,
        action: 'ASSET_DOCUMENT_UPLOADED',
        entity: 'AssetDocument',
        entityId: document.id,
        newValue: JSON.stringify({
          assetId,
          name: data.name,
          type: data.type
        })
      }
    });

    return document;
  }

  /**
   * Delete an asset document record from the DB
   */
  static async deleteAssetDocument(tenantId: string, userId: string, documentId: string) {
    const db = getTenantDb(tenantId);

    // Verify document belongs to tenant (via asset)
    const document = await db.assetDocument.findFirst({
      where: { id: documentId, asset: { tenantId } }
    });

    if (!document) {
      throw new Error('Document not found or access denied');
    }

    await db.assetDocument.delete({
      where: { id: documentId }
    });

    // Audit log
    await db.auditLog.create({
      data: {
        tenantId,
        userId,
        action: 'ASSET_DOCUMENT_DELETED',
        entity: 'AssetDocument',
        entityId: document.id,
        previousValue: JSON.stringify({
          assetId: document.assetId,
          name: document.name,
          type: document.type
        })
      }
    });

    return document;
  }

  /**
   * Bulk import assets from a mapped CSV structure.
   */
  static async bulkImport(tenantId: string, userId: string, rows: any[]) {
    const db = getTenantDb(tenantId);
    
    // 1. Fetch reference data for resolution
    const locations = await db.location.findMany({ where: { tenantId } });
    const categories = await db.assetCategory.findMany({ where: { tenantId } });
    const existingAssets = await db.asset.findMany({ 
      where: { tenantId },
      select: { assetCode: true }
    });
    
    const existingCodes = new Set(existingAssets.map(a => a.assetCode.toLowerCase()));
    const locationMap = new Map(locations.map(l => [l.name.toLowerCase(), l.id]));
    const categoryMap = new Map(categories.map(c => [c.name.toLowerCase(), c.id]));

    const validRows: any[] = [];
    const errors: { row: number, message: string }[] = [];
    const skipped: { row: number, assetCode: string }[] = [];

    // Normalization maps
    const statusMap: Record<string, AssetStatus> = {
      'operational': 'OPERATIONAL',
      'online': 'OPERATIONAL',
      'under maintenance': 'UNDER_MAINTENANCE',
      'faulty': 'FAULTY',
      'critical': 'CRITICAL',
      'retired': 'RETIRED',
      'archived': 'ARCHIVED'
    };

    // 2. Validate and resolve each row
    for (let i = 0; i < rows.length; i++) {
      const rowNum = i + 1; // Or row.originalRowIndex if available
      const r = rows[i];

      if (!r.assetCode?.trim()) {
        errors.push({ row: rowNum, message: "Asset Code is required." });
        continue;
      }
      if (!r.name?.trim()) {
        errors.push({ row: rowNum, message: "Asset Name is required." });
        continue;
      }
      if (!r.locationName?.trim()) {
        errors.push({ row: rowNum, message: "Location is required." });
        continue;
      }
      if (!r.categoryName?.trim()) {
        errors.push({ row: rowNum, message: "Category is required." });
        continue;
      }

      // Check duplicates
      const codeKey = r.assetCode.trim().toLowerCase();
      if (existingCodes.has(codeKey)) {
        skipped.push({ row: rowNum, assetCode: r.assetCode });
        continue;
      }

      // Resolve Location
      const locId = locationMap.get(r.locationName.trim().toLowerCase());
      if (!locId) {
        errors.push({ row: rowNum, message: `Location "${r.locationName}" does not exist.` });
        continue;
      }

      // Resolve Category
      const catId = categoryMap.get(r.categoryName.trim().toLowerCase());
      if (!catId) {
        errors.push({ row: rowNum, message: `Category "${r.categoryName}" does not exist.` });
        continue;
      }

      // Resolve Status
      let status: AssetStatus = 'OPERATIONAL';
      if (r.status?.trim()) {
        const normalized = r.status.trim().toLowerCase();
        if (statusMap[normalized]) {
          status = statusMap[normalized];
        } else {
          errors.push({ row: rowNum, message: `Unrecognized status: "${r.status}"` });
          continue;
        }
      }

      validRows.push({
        assetCode: r.assetCode.trim(),
        name: r.name.trim(),
        locationId: locId,
        categoryId: catId,
        status,
        manufacturer: r.manufacturer?.trim() || null,
        model: r.model?.trim() || null,
        serialNumber: r.serialNumber?.trim() || null,
        purchaseCost: r.purchaseCost ? new Prisma.Decimal(r.purchaseCost) : null,
        purchaseDate: r.purchaseDate ? new Date(r.purchaseDate) : null,
      });
      
      // Add to existingCodes to prevent duplicates within the same import file
      existingCodes.add(codeKey);
    }

    if (errors.length > 0) {
      return { success: false, errors, skipped, imported: 0 };
    }

    if (validRows.length === 0) {
      return { success: true, errors: [], skipped, imported: 0 };
    }

    // 3. Perform Transactional Insert
    let importedCount = 0;
    
    await db.$transaction(async (tx) => {
      // Chunk inserts if necessary, but Prisma createMany is fine for a few hundred
      const result = await tx.asset.createMany({
        data: validRows.map(vr => ({
          ...vr,
          tenantId
        })),
        skipDuplicates: true, // Safety fallback
      });
      
      importedCount = result.count;

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: 'ASSET_BULK_IMPORTED',
          entity: 'Asset',
          entityId: 'bulk',
          newValue: JSON.stringify({
            count: importedCount,
            skipped: skipped.length
          })
        }
      });
    });

    return { 
      success: true, 
      imported: importedCount, 
      skipped, 
      errors: [] 
    };
  }
}
