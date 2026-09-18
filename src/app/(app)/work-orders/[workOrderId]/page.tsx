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
      },
      checklistItems: {
        orderBy: { createdAt: 'asc' }
      }
    },
  });

  if (!workOrder) {
    notFound();
  }

  const safeWorkOrder = {
    id: workOrder.id,
    title: workOrder.title,
    status: workOrder.status,
    priority: workOrder.priority,
    imageUrl: workOrder.imageUrl,
    asset: {
      name: workOrder.asset.name,
      location: workOrder.asset.location ? { name: workOrder.asset.location.name } : null
    },
    checklistItems: workOrder.checklistItems.map(item => ({
      id: item.id,
      text: item.text,
      isCompleted: item.isCompleted
    }))
  };

  return (
    <div className="max-w-md mx-auto w-full">
      <WorkOrderDetailClient workOrder={safeWorkOrder} orgId={orgId} />
    </div>
  );
}
