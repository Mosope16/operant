import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { RequestService } from "@/lib/services/request.service";
import { RequestsClient } from "@/components/requests/RequestsClient";
import { getTenantDb } from "@/lib/db";
import { serializeDecimals } from "@/lib/serialization";

export default async function RequestsPage() {
  const user = await requireModuleAccess("requests");
  const tenantId = user.tenantId;

  const db = getTenantDb(tenantId);

  const [requestsData, assets, technicians] = await Promise.all([
    RequestService.getRequests(),
    db.asset.findMany({
      where: { tenantId },
      select: {
        id: true,
        name: true,
        assetCode: true,
      },
      orderBy: { name: "asc" },
    }),
    db.user.findMany({
      where: {
        tenantId,
        status: "ACTIVE",
        role: { in: ["TECHNICIAN", "MANAGER", "ADMIN", "OWNER"] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
      orderBy: { firstName: "asc" },
    }),
  ]);

  return (
    <div className="w-full">
      <RequestsClient
        initialRequests={requestsData.requests}
        assets={serializeDecimals(assets)}
        technicians={technicians}
        currentUserRole={user.role}
        currentUserId={user.id}
      />
    </div>
  );
}

