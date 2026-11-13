import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { WorkOrderService } from "@/lib/services/work-order.service";
import { WorkOrdersClient } from "@/components/work-orders/WorkOrdersClient";
import { getTenantDb } from "@/lib/db";
import { serializeDecimals } from "@/lib/serialization";

export default async function WorkOrdersPage() {
  const user = await getAuthenticatedUser();
  
  const db = getTenantDb(user.tenantId);
  const result = await WorkOrderService.getWorkOrders();

  const assets = await db.asset.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { name: "asc" }
  });
  
  const technicians = await db.user.findMany({
    where: { 
      tenantId: user.tenantId,
      status: "ACTIVE" 
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
    },
    orderBy: { firstName: "asc" }
  });

  return (
    <div className="w-full">
      <WorkOrdersClient 
        initialWorkOrders={result.workOrders} 
        currentUserId={user.id} 
        currentUserRole={user.role}
        assets={serializeDecimals(assets)}
        technicians={technicians}
      />
    </div>
  );
}

