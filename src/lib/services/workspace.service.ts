import { prisma } from "@/lib/db";

export class WorkspaceService {
  /**
   * Retrieves all workspace settings data including departments, locations,
   * categories, and summary metric counts.
   */
  static async getWorkspaceData(tenantId: string) {
    const [tenant, departments, locations, categories, userCount, assetCount] = await Promise.all([
      prisma.tenant.findUnique({
        where: { id: tenantId },
        select: {
          id: true,
          name: true,
          slug: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.department.findMany({
        where: { tenantId },
        include: {
          _count: {
            select: {
              users: true,
              assets: true,
              locations: true,
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.location.findMany({
        where: { tenantId },
        include: {
          department: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              assets: true,
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.assetCategory.findMany({
        where: { tenantId },
        include: {
          _count: {
            select: {
              assets: true,
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.user.count({ where: { tenantId } }),
      prisma.asset.count({ where: { tenantId } }),
    ]);

    if (!tenant) {
      throw new Error("Workspace not found");
    }

    return {
      tenant,
      departments,
      locations,
      categories,
      metrics: {
        totalUsers: userCount,
        totalAssets: assetCount,
        totalDepartments: departments.length,
        totalLocations: locations.length,
        totalCategories: categories.length,
      },
    };
  }

  /**
   * Updates high-level workspace metadata (e.g. company name).
   */
  static async updateGeneralSettings(
    tenantId: string,
    userId: string,
    data: { name: string }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      throw new Error("Workspace name must be at least 2 characters.");
    }

    const current = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!current) {
      throw new Error("Workspace not found.");
    }

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.tenant.update({
        where: { id: tenantId },
        data: { name: trimmedName },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "UPDATE_WORKSPACE",
          entity: "TENANT",
          entityId: tenantId,
          previousValue: JSON.stringify({ name: current.name }),
          newValue: JSON.stringify({ name: trimmedName }),
        },
      });

      return updated;
    });
  }

  // ==========================================
  // DEPARTMENTS
  // ==========================================

  static async createDepartment(
    tenantId: string,
    userId: string,
    data: { name: string; description?: string }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Department name is required.");
    }

    const existing = await prisma.department.findUnique({
      where: {
        tenantId_name: {
          tenantId,
          name: trimmedName,
        },
      },
    });

    if (existing) {
      throw new Error(`Department "${trimmedName}" already exists.`);
    }

    return await prisma.$transaction(async (tx) => {
      const created = await tx.department.create({
        data: {
          tenantId,
          name: trimmedName,
          description: data.description?.trim() || null,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "CREATE_DEPARTMENT",
          entity: "DEPARTMENT",
          entityId: created.id,
          newValue: JSON.stringify({ name: created.name, description: created.description }),
        },
      });

      return created;
    });
  }

  static async updateDepartment(
    tenantId: string,
    userId: string,
    departmentId: string,
    data: { name: string; description?: string }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Department name is required.");
    }

    const current = await prisma.department.findUnique({
      where: { id: departmentId, tenantId },
    });

    if (!current) {
      throw new Error("Department not found.");
    }

    // Check name collision
    if (current.name !== trimmedName) {
      const collision = await prisma.department.findUnique({
        where: {
          tenantId_name: {
            tenantId,
            name: trimmedName,
          },
        },
      });
      if (collision) {
        throw new Error(`Another department is already named "${trimmedName}".`);
      }
    }

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.department.update({
        where: { id: departmentId },
        data: {
          name: trimmedName,
          description: data.description?.trim() || null,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "UPDATE_DEPARTMENT",
          entity: "DEPARTMENT",
          entityId: departmentId,
          previousValue: JSON.stringify({ name: current.name, description: current.description }),
          newValue: JSON.stringify({ name: updated.name, description: updated.description }),
        },
      });

      return updated;
    });
  }

  static async deleteDepartment(tenantId: string, userId: string, departmentId: string) {
    const current = await prisma.department.findUnique({
      where: { id: departmentId, tenantId },
    });

    if (!current) {
      throw new Error("Department not found.");
    }

    return await prisma.$transaction(async (tx) => {
      await tx.department.delete({
        where: { id: departmentId },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "DELETE_DEPARTMENT",
          entity: "DEPARTMENT",
          entityId: departmentId,
          previousValue: JSON.stringify({ name: current.name }),
        },
      });

      return { success: true };
    });
  }

  // ==========================================
  // LOCATIONS
  // ==========================================

  static async createLocation(
    tenantId: string,
    userId: string,
    data: {
      name: string;
      building?: string;
      floor?: string;
      description?: string;
      departmentId?: string;
    }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Location name is required.");
    }

    const existing = await prisma.location.findUnique({
      where: {
        tenantId_name: {
          tenantId,
          name: trimmedName,
        },
      },
    });

    if (existing) {
      throw new Error(`Location "${trimmedName}" already exists.`);
    }

    let validDeptId: string | null = null;
    if (data.departmentId && data.departmentId !== "none") {
      const dept = await prisma.department.findUnique({
        where: { id: data.departmentId, tenantId },
      });
      if (!dept) {
        throw new Error("Selected department does not exist.");
      }
      validDeptId = dept.id;
    }

    return await prisma.$transaction(async (tx) => {
      const created = await tx.location.create({
        data: {
          tenantId,
          name: trimmedName,
          building: data.building?.trim() || null,
          floor: data.floor?.trim() || null,
          description: data.description?.trim() || null,
          departmentId: validDeptId,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "CREATE_LOCATION",
          entity: "LOCATION",
          entityId: created.id,
          newValue: JSON.stringify({ name: created.name, building: created.building, floor: created.floor }),
        },
      });

      return created;
    });
  }

  static async updateLocation(
    tenantId: string,
    userId: string,
    locationId: string,
    data: {
      name: string;
      building?: string;
      floor?: string;
      description?: string;
      departmentId?: string;
    }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Location name is required.");
    }

    const current = await prisma.location.findUnique({
      where: { id: locationId, tenantId },
    });

    if (!current) {
      throw new Error("Location not found.");
    }

    if (current.name !== trimmedName) {
      const collision = await prisma.location.findUnique({
        where: {
          tenantId_name: {
            tenantId,
            name: trimmedName,
          },
        },
      });
      if (collision) {
        throw new Error(`Another location is already named "${trimmedName}".`);
      }
    }

    let validDeptId: string | null = null;
    if (data.departmentId && data.departmentId !== "none") {
      const dept = await prisma.department.findUnique({
        where: { id: data.departmentId, tenantId },
      });
      if (!dept) {
        throw new Error("Selected department does not exist.");
      }
      validDeptId = dept.id;
    }

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.location.update({
        where: { id: locationId },
        data: {
          name: trimmedName,
          building: data.building?.trim() || null,
          floor: data.floor?.trim() || null,
          description: data.description?.trim() || null,
          departmentId: validDeptId,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "UPDATE_LOCATION",
          entity: "LOCATION",
          entityId: locationId,
          previousValue: JSON.stringify({ name: current.name }),
          newValue: JSON.stringify({ name: updated.name, building: updated.building, floor: updated.floor }),
        },
      });

      return updated;
    });
  }

  static async deleteLocation(tenantId: string, userId: string, locationId: string) {
    const current = await prisma.location.findUnique({
      where: { id: locationId, tenantId },
    });

    if (!current) {
      throw new Error("Location not found.");
    }

    return await prisma.$transaction(async (tx) => {
      await tx.location.delete({
        where: { id: locationId },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "DELETE_LOCATION",
          entity: "LOCATION",
          entityId: locationId,
          previousValue: JSON.stringify({ name: current.name }),
        },
      });

      return { success: true };
    });
  }

  // ==========================================
  // ASSET CATEGORIES
  // ==========================================

  static async createCategory(
    tenantId: string,
    userId: string,
    data: { name: string; description?: string }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Category name is required.");
    }

    const existing = await prisma.assetCategory.findUnique({
      where: {
        tenantId_name: {
          tenantId,
          name: trimmedName,
        },
      },
    });

    if (existing) {
      throw new Error(`Asset category "${trimmedName}" already exists.`);
    }

    return await prisma.$transaction(async (tx) => {
      const created = await tx.assetCategory.create({
        data: {
          tenantId,
          name: trimmedName,
          description: data.description?.trim() || null,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "CREATE_CATEGORY",
          entity: "ASSET_CATEGORY",
          entityId: created.id,
          newValue: JSON.stringify({ name: created.name, description: created.description }),
        },
      });

      return created;
    });
  }

  static async updateCategory(
    tenantId: string,
    userId: string,
    categoryId: string,
    data: { name: string; description?: string }
  ) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error("Category name is required.");
    }

    const current = await prisma.assetCategory.findUnique({
      where: { id: categoryId, tenantId },
    });

    if (!current) {
      throw new Error("Asset category not found.");
    }

    if (current.name !== trimmedName) {
      const collision = await prisma.assetCategory.findUnique({
        where: {
          tenantId_name: {
            tenantId,
            name: trimmedName,
          },
        },
      });
      if (collision) {
        throw new Error(`Another asset category is already named "${trimmedName}".`);
      }
    }

    return await prisma.$transaction(async (tx) => {
      const updated = await tx.assetCategory.update({
        where: { id: categoryId },
        data: {
          name: trimmedName,
          description: data.description?.trim() || null,
        },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "UPDATE_CATEGORY",
          entity: "ASSET_CATEGORY",
          entityId: categoryId,
          previousValue: JSON.stringify({ name: current.name, description: current.description }),
          newValue: JSON.stringify({ name: updated.name, description: updated.description }),
        },
      });

      return updated;
    });
  }

  static async deleteCategory(tenantId: string, userId: string, categoryId: string) {
    const current = await prisma.assetCategory.findUnique({
      where: { id: categoryId, tenantId },
    });

    if (!current) {
      throw new Error("Asset category not found.");
    }

    // Check if any assets reference this category (foreign key constraint is Restrict)
    const assetCount = await prisma.asset.count({
      where: { tenantId, categoryId },
    });

    if (assetCount > 0) {
      throw new Error(
        `Cannot delete "${current.name}" because it is currently assigned to ${assetCount} asset${assetCount > 1 ? "s" : ""}. Please reassign those assets before deleting this category.`
      );
    }

    return await prisma.$transaction(async (tx) => {
      await tx.assetCategory.delete({
        where: { id: categoryId },
      });

      await tx.auditLog.create({
        data: {
          tenantId,
          userId,
          action: "DELETE_CATEGORY",
          entity: "ASSET_CATEGORY",
          entityId: categoryId,
          previousValue: JSON.stringify({ name: current.name }),
        },
      });

      return { success: true };
    });
  }
}

