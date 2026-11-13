import { z } from "zod";

/**
 * FILE-03: Centralized Zod validation schemas for Server Actions.
 * Guarantees type coercion, boundary checks, and protects against prototype pollution.
 */

export const createAssetSchema = z.object({
  name: z.string().trim().min(1, "Asset name is required"),
  assetCode: z.string().trim().optional().nullable(),
  categoryId: z.string().trim().min(1, "Category is required"),
  locationId: z.string().trim().optional().nullable(),
  departmentId: z.string().trim().optional().nullable(),
  status: z.enum(["OPERATIONAL", "UNDER_MAINTENANCE", "FAULTY", "CRITICAL", "RETIRED", "ARCHIVED"]).default("OPERATIONAL"),
  criticality: z.string().trim().optional().nullable(),
  manufacturer: z.string().trim().optional().nullable(),
  model: z.string().trim().optional().nullable(),
  serialNumber: z.string().trim().optional().nullable(),
  purchaseCost: z.coerce.number().min(0, "Purchase cost cannot be negative").optional().nullable(),
  purchaseDate: z.coerce.date().optional().nullable(),
  warrantyExpiry: z.coerce.date().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
});

export const updateAssetSchema = z.object({
  assetId: z.string().trim().min(1, "Asset ID is required"),
  name: z.string().trim().min(1, "Asset name is required"),
  assetCode: z.string().trim().min(1, "Asset code is required"),
  categoryId: z.string().trim().min(1, "Category is required"),
  locationId: z.preprocess(
    (val) => (val === "" || val === "unassigned" || val === undefined ? null : val),
    z.string().trim().nullable().optional()
  ),
  departmentId: z.preprocess(
    (val) => (val === "" || val === "unassigned" || val === undefined ? null : val),
    z.string().trim().nullable().optional()
  ),
  status: z.enum(["OPERATIONAL", "UNDER_MAINTENANCE", "FAULTY", "CRITICAL", "RETIRED", "ARCHIVED"]).default("OPERATIONAL"),
  condition: z.string().trim().optional().nullable(),
  manufacturer: z.string().trim().optional().nullable(),
  model: z.string().trim().optional().nullable(),
  serialNumber: z.string().trim().optional().nullable(),
  purchaseCost: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0, "Purchase cost cannot be negative").optional().nullable()
  ),
  purchaseDate: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
  warrantyExpiry: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
  installationDate: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
  description: z.string().trim().optional().nullable(),
});

export const createWorkOrderSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().optional().nullable(),
  assetId: z.string().trim().min(1, "Asset is required"),
  technicianId: z.preprocess(
    (val) => (val === "" || val === "unassigned" || val === undefined ? null : val),
    z.string().trim().nullable().optional()
  ),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  maintenanceType: z.enum(["CORRECTIVE", "PREVENTIVE"]).default("CORRECTIVE"),
  status: z.enum(["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]).default("OPEN"),
  dueDate: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
  holdReason: z.string().trim().optional().nullable(),
  actualCost: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0, "Cost cannot be negative").optional().nullable()
  ),
  laborHours: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0, "Labor hours cannot be negative").optional().nullable()
  ),
  completionNotes: z.string().trim().optional().nullable(),
  completedAt: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
});

export const updateWorkOrderSchema = z.object({
  workOrderId: z.string().trim().min(1, "Work order ID is required"),
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().optional().nullable(),
  assetId: z.string().trim().min(1, "Asset is required"),
  technicianId: z.preprocess(
    (val) => (val === "" || val === "unassigned" || val === undefined ? null : val),
    z.string().trim().nullable().optional()
  ),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  maintenanceType: z.enum(["CORRECTIVE", "PREVENTIVE"]).default("CORRECTIVE"),
  status: z.enum(["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"]).default("OPEN"),
  dueDate: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
  holdReason: z.string().trim().optional().nullable(),
  actualCost: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0, "Cost cannot be negative").optional().nullable()
  ),
  laborHours: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.number().min(0, "Labor hours cannot be negative").optional().nullable()
  ),
  completionNotes: z.string().trim().optional().nullable(),
  completedAt: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : val),
    z.coerce.date().optional().nullable()
  ),
});

export const completeWorkOrderSchema = z.object({
  workOrderId: z.string().trim().min(1, "Work order ID is required"),
  actualCost: z.coerce.number().min(0, "Cost cannot be negative").default(0),
  laborHours: z.coerce.number().min(0, "Labor hours cannot be negative").default(0),
  notes: z.string().trim().optional().nullable(),
  partsUsed: z.array(
    z.object({
      inventoryItemId: z.string().trim().min(1, "Part ID is required"),
      quantity: z.coerce.number().positive("Quantity used must be greater than zero"),
    })
  ).optional().default([]),
});

export const createInventoryItemSchema = z.object({
  partNumber: z.string().trim().min(1, "Part number is required"),
  name: z.string().trim().min(1, "Item name is required"),
  category: z.string().trim().optional().nullable(),
  quantity: z.coerce.number().min(0, "Initial quantity cannot be negative").default(0),
  minimumQuantity: z.coerce.number().min(0, "Minimum quantity cannot be negative").default(0),
  unitCost: z.coerce.number().min(0, "Unit cost cannot be negative").optional().nullable(),
  supplier: z.string().trim().optional().nullable(),
  storageLocation: z.string().trim().optional().nullable(),
});

export const adjustStockSchema = z.object({
  inventoryItemId: z.string().trim().min(1, "Inventory item ID is required"),
  quantityChange: z.coerce.number().refine((val) => val !== 0, "Quantity adjustment cannot be zero"),
  transactionType: z.enum(["RESTOCK", "USAGE", "WASTE", "AUDIT_ADJUSTMENT", "RETURN", "PART_ADJUSTED"]),
  notes: z.string().trim().optional().nullable(),
});

export const toggleChecklistSchema = z.object({
  itemId: z.string().trim().min(1, "Checklist item ID is required"),
  isCompleted: z.boolean(),
});

// ==========================================
// MAINTENANCE REQUESTS SCHEMAS
// ==========================================

export const createMaintenanceRequestSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  problem: z.string().trim().min(1, "Problem description is required"),
  description: z.string().trim().optional().nullable(),
  assetId: z.string().trim().optional().nullable(),
  location: z.string().trim().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  imageUrl: z.string().trim().optional().nullable(),
});

export const updateRequestStatusSchema = z.object({
  requestId: z.string().trim().min(1, "Request ID is required"),
  status: z.enum(["SUBMITTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "CONVERTED_TO_WORK_ORDER", "CLOSED"]),
  notes: z.string().trim().optional().nullable(),
});

export const convertRequestToWorkOrderSchema = z.object({
  requestId: z.string().trim().min(1, "Request ID is required"),
  assetId: z.string().trim().optional().nullable(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional().nullable(),
  dueDate: z.coerce.date().optional().nullable(),
  technicianId: z.string().trim().optional().nullable(),
  maintenanceType: z.enum(["CORRECTIVE", "PREVENTIVE"]).default("CORRECTIVE"),
  title: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
});

// ==========================================
// PREVENTIVE MAINTENANCE SCHEMAS
// ==========================================

export const createMaintenancePlanSchema = z.object({
  assetId: z.string().trim().min(1, "Asset is required"),
  title: z.string().trim().min(1, "Plan title is required"),
  frequencyDays: z.coerce.number().int().min(1, "Frequency days must be at least 1"),
  nextDueDate: z.coerce.date({ message: "A valid next due date is required" }),
  maintenanceType: z.enum(["CORRECTIVE", "PREVENTIVE"]).default("PREVENTIVE"),
});

export const toggleMaintenancePlanSchema = z.object({
  planId: z.string().trim().min(1, "Plan ID is required"),
  isActive: z.boolean(),
});

export const generateWorkOrderFromPlanSchema = z.object({
  planId: z.string().trim().min(1, "Plan ID is required"),
  technicianId: z.string().trim().optional().nullable(),
});

// ==========================================
// TEAM & PERMISSIONS SCHEMAS
// ==========================================

export const updateUserPermissionsSchema = z.object({
  targetUserId: z.string().trim().min(1, "Target user ID is required"),
  newRole: z.enum(["OWNER", "ADMIN", "MANAGER", "TECHNICIAN", "REQUESTER"]),
  newPermissions: z.array(z.string().trim()),
});

export const updateUserStatusSchema = z.object({
  targetUserId: z.string().trim().min(1, "Target user ID is required"),
  newStatus: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]),
});

export const inviteMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
  role: z.enum(["OWNER", "ADMIN", "MANAGER", "TECHNICIAN", "REQUESTER"]),
});

// ==========================================
// WORKSPACE SETTINGS SCHEMAS
// ==========================================

export const updateWorkspaceSettingsSchema = z.object({
  name: z.string().trim().min(2, "Workspace name must be at least 2 characters"),
});

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(1, "Department name is required"),
  description: z.string().trim().optional().nullable(),
});

export const updateDepartmentSchema = z.object({
  departmentId: z.string().trim().min(1, "Department ID is required"),
  name: z.string().trim().min(1, "Department name is required"),
  description: z.string().trim().optional().nullable(),
});

export const deleteDepartmentSchema = z.object({
  departmentId: z.string().trim().min(1, "Department ID is required"),
});

export const createLocationSchema = z.object({
  name: z.string().trim().min(1, "Location name is required"),
  building: z.string().trim().optional().nullable(),
  floor: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
  departmentId: z.string().trim().optional().nullable(),
});

export const updateLocationSchema = z.object({
  locationId: z.string().trim().min(1, "Location ID is required"),
  name: z.string().trim().min(1, "Location name is required"),
  building: z.string().trim().optional().nullable(),
  floor: z.string().trim().optional().nullable(),
  description: z.string().trim().optional().nullable(),
  departmentId: z.string().trim().optional().nullable(),
});

export const deleteLocationSchema = z.object({
  locationId: z.string().trim().min(1, "Location ID is required"),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  description: z.string().trim().optional().nullable(),
});

export const updateCategorySchema = z.object({
  categoryId: z.string().trim().min(1, "Category ID is required"),
  name: z.string().trim().min(1, "Category name is required"),
  description: z.string().trim().optional().nullable(),
});

export const deleteCategorySchema = z.object({
  categoryId: z.string().trim().min(1, "Category ID is required"),
});

// ==========================================
// AUTH & PROVISIONING SCHEMAS
// ==========================================

export const provisionTenantSchema = z.object({
  companyName: z.string().trim().min(2, "Company name must be at least 2 characters"),
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
});

export const requestPasswordResetSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email address is required"),
});
