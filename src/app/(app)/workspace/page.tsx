import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { WorkspaceService } from "@/lib/services/workspace.service";
import { GeneralSettingsTab } from "@/components/workspace/GeneralSettingsTab";
import { DepartmentsTab } from "@/components/workspace/DepartmentsTab";
import { LocationsTab } from "@/components/workspace/LocationsTab";
import { CategoriesTab } from "@/components/workspace/CategoriesTab";

export const dynamic = "force-dynamic";

export default async function WorkspacePage(props: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await requireModuleAccess("workspace");
  const searchParams = await props.searchParams;
  const currentTab = searchParams.tab || "general";

  const data = await WorkspaceService.getWorkspaceData(user.tenantId);

  if (currentTab === "departments") {
    return <DepartmentsTab departments={data.departments} />;
  }

  if (currentTab === "locations") {
    return (
      <LocationsTab
        locations={data.locations}
        departments={data.departments.map((d) => ({ id: d.id, name: d.name }))}
      />
    );
  }

  if (currentTab === "categories") {
    return <CategoriesTab categories={data.categories} />;
  }

  return <GeneralSettingsTab tenant={data.tenant} metrics={data.metrics} />;
}
