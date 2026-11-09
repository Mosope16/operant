import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AssetService } from "@/lib/services/asset.service";
import { AssetsClient } from "@/components/assets/AssetsClient";
import { hasModuleAccess, hasPermission } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AssetsPage(props: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const user = await getAuthenticatedUser();
  if (!hasModuleAccess(user, "assets")) {
    redirect("/dashboard");
  }

  const searchParams = await props.searchParams;
  const orgId = user.tenantId;

  // Build filters from URL
  const filters: any = {};
  if (searchParams.status && searchParams.status !== "ALL") filters.status = searchParams.status;
  if (searchParams.categoryId && searchParams.categoryId !== "ALL") filters.categoryId = searchParams.categoryId;
  if (searchParams.locationId && searchParams.locationId !== "ALL") filters.locationId = searchParams.locationId;
  if (searchParams.departmentId && searchParams.departmentId !== "ALL") filters.departmentId = searchParams.departmentId;
  if (searchParams.search) filters.search = searchParams.search;
  if (searchParams.page) filters.page = parseInt(searchParams.page as string, 10) || 1;

  // Fetch all necessary data in parallel
  const [assets, metrics, formData] = await Promise.all([
    AssetService.getAssets(orgId, filters),
    AssetService.getAssetMetrics(orgId),
    AssetService.getAssetFormData(orgId)
  ]);

  const canManage = hasPermission(user, "assets.manage");

  return (
    <AssetsClient
      assets={assets}
      metrics={metrics}
      categories={formData.categories}
      locations={formData.locations}
      departments={formData.departments}
      canManage={canManage}
    />
  );
}
