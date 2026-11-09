import { getAuthenticatedUser } from "@/lib/services/auth.service";
import { getTenantDb } from "@/lib/db";
import { WorkOrderService } from "@/lib/services/work-order.service";
import { PlannerClient } from "@/components/planner/PlannerClient";
import { startOfWeek, endOfWeek, parseISO, isValid } from "date-fns";
import { serializeDecimals } from "@/lib/serialization";

export default async function PlannerPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await getAuthenticatedUser();
  const db = getTenantDb(user.tenantId);

  // Await searchParams in Next.js 15+
  const resolvedParams = await searchParams;

  // Determine the date range based on searchParams
  let baseDate = new Date();
  if (typeof resolvedParams.date === "string") {
    const parsedDate = parseISO(resolvedParams.date);
    if (isValid(parsedDate)) {
      baseDate = parsedDate;
    }
  }

  // Week starts on Monday (weekStartsOn: 1)
  const startDate = startOfWeek(baseDate, { weekStartsOn: 1 });
  const endDate = endOfWeek(baseDate, { weekStartsOn: 1 });

  // Extract filters from URL
  const search = typeof resolvedParams.search === "string" ? resolvedParams.search : undefined;
  const technicianId = typeof resolvedParams.technicianId === "string" ? resolvedParams.technicianId : undefined;
  const priority = typeof resolvedParams.priority === "string" ? resolvedParams.priority as any : undefined;

  // Fetch work orders for the planner
  const workOrders = await WorkOrderService.getPlannerWorkOrders({
    startDate,
    endDate,
    search,
    technicianId,
    priority,
  });

  // Fetch technicians for the assignee filter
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

  // Fetch all assets (useful if we want to show asset names or open the sheet)
  const assets = await db.asset.findMany({
    where: { tenantId: user.tenantId },
    orderBy: { name: "asc" }
  });

  return (
    <div className="w-full h-[calc(100vh-60px)] flex flex-col overflow-hidden bg-background">
      <PlannerClient 
        workOrders={serializeDecimals(workOrders)} 
        technicians={technicians}
        assets={serializeDecimals(assets)}
        currentUserId={user.id}
        baseDate={baseDate.toISOString()}
        startDate={startDate.toISOString()}
        endDate={endDate.toISOString()}
      />
    </div>
  );
}
