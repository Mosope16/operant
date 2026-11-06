import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { AuditService } from "@/lib/services/audit.service";
import { ActivityClient } from "@/components/activity/ActivityClient";

export default async function ActivityPage() {
  await requireModuleAccess("activity");
  const { logs, total } = await AuditService.getAuditLogs({ limit: 100 });

  return (
    <div className="w-full">
      <ActivityClient initialLogs={logs} total={total} />
    </div>
  );
}

