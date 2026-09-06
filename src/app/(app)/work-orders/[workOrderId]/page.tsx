import { getTenantDb } from "@/lib/db";
import { notFound } from "next/navigation";
import WorkOrderDetailClient from "@/components/work-orders/WorkOrderDetailClient";
import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { serializeDecimals } from "@/lib/serialization";

export default async function WorkOrderDetailPage({
  params,
}: {
  params: { workOrderId: string };
}) {
  const user = await getAuthenticatedUser();
  const orgId = user.tenantId;
  const { workOrderId } = await params;
  const db = getTenantDb(orgId);

  const workOrder = await db.workOrder.findUnique({
    where: { id: workOrderId, tenantId: orgId },
    include: { 
      asset: {
        include: { location: true }
      } 
    },
  });

  if (!workOrder) {
    notFound();
  }

  return (
    <div className="max-w-md mx-auto w-full">
      <WorkOrderDetailClient workOrder={serializeDecimals(workOrder)} orgId={orgId} />
    </div>
  );
}
