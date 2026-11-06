import { requireModuleAccess } from "@/lib/auth/server-permissions";
import { ReportsService } from "@/lib/services/reports.service";
import { ReportsClient } from "@/components/reports/ReportsClient";

export default async function ReportsPage() {
  await requireModuleAccess("reports");
  const data = await ReportsService.getComprehensiveReportData();

  return (
    <div className="w-full">
      <ReportsClient data={data} />
    </div>
  );
}

