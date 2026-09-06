import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { AssetService } from "@/lib/services/asset.service";
import { AssetsClient } from "@/components/assets/AssetsClient";

export const dynamic = "force-dynamic";

export default async function AssetsPage(props: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const user = await getAuthenticatedUser();
  const orgId = user.tenantId;

  // Build filters from URL
  const filters: any = {};
  if (searchParams.status && searchParams.status !== "ALL") filters.status = searchParams.status;
  if (searchParams.categoryId && searchParams.categoryId !== "ALL") filters.categoryId = searchParams.categoryId;
  if (searchParams.locationId && searchParams.locationId !== "ALL") filters.locationId = searchParams.locationId;
  if (searchParams.departmentId && searchParams.departmentId !== "ALL") filters.departmentId = searchParams.departmentId;
  if (searchParams.search) filters.search = searchParams.search;

  // Fetch all necessary data in parallel
  const [assets, metrics, formData] = await Promise.all([
    AssetService.getAssets(orgId, filters),
    AssetService.getAssetMetrics(orgId),
    AssetService.getAssetFormData(orgId)
  ]);

  return (
    <AssetsClient
      assets={assets}
      metrics={metrics}
      categories={formData.categories}
      locations={formData.locations}
      departments={formData.departments}
    />
  );
}
