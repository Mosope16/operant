import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface MaintenanceOverviewProps {
  overview: {
    scheduledThisWeek: number;
    completed: number;
    overdue: number;
    completionRate: number;
    preventiveRate: number;
    correctiveRate: number;
  };
}

export function MaintenanceOverview({ overview }: MaintenanceOverviewProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Maintenance Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Scheduled This Week</p>
            <p className="text-2xl font-bold">{overview.scheduledThisWeek}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold text-emerald-500">{overview.completed}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Overdue</p>
            <p className="text-2xl font-bold text-rose-500">{overview.overdue}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Completion Rate</p>
            <p className="text-2xl font-bold">{overview.completionRate}%</p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Preventive vs Corrective</p>
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Preventive</span>
              <span className="font-medium">{overview.preventiveRate}%</span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full" 
                style={{ width: `${overview.preventiveRate}%` }}
              />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Corrective</span>
              <span className="font-medium">{overview.correctiveRate}%</span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-amber-500 rounded-full" 
                style={{ width: `${overview.correctiveRate}%` }}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
