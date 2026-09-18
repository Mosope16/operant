import { PrismaClient, RequestStatus } from '@prisma/client';

export async function seedMaintenance(
  prisma: PrismaClient, 
  tenantId: string, 
  users: Record<string, any>, 
  assets: Record<string, any>
) {
  const now = Date.now();
  const dayMs = 86400000;

  // 1. Maintenance Plans (8 plans)
  const plansData = [
    { asset: 'GEN-001', title: 'Generator oil change', freq: 30, last: now - 15 * dayMs, next: now + 15 * dayMs },
    { asset: 'GEN-001', title: 'Generator full service', freq: 180, last: now - 100 * dayMs, next: now + 80 * dayMs },
    { asset: 'HVAC-001', title: 'HVAC filter inspection', freq: 30, last: now - 35 * dayMs, next: now - 5 * dayMs }, // OVERDUE
    { asset: 'UPS-001', title: 'UPS battery inspection', freq: 90, last: now - 85 * dayMs, next: now + 5 * dayMs },
    { asset: 'PMP-001', title: 'Pump seal inspection', freq: 60, last: now - 62 * dayMs, next: now - 2 * dayMs }, // OVERDUE
    { asset: 'PROD-001', title: 'CNC Milling machine calibration', freq: 180, last: now - 170 * dayMs, next: now + 10 * dayMs },
    { asset: 'VEH-001', title: 'Forklift battery maintenance', freq: 30, last: now - 10 * dayMs, next: now + 20 * dayMs },
    { asset: 'SAF-001', title: 'Fire suppression system check', freq: 365, last: now - 200 * dayMs, next: now + 165 * dayMs },
  ];

  const plans = [];
  for (const p of plansData) {
    const assetId = assets[p.asset].id;
    const plan = await prisma.maintenancePlan.findFirst({
      where: { tenantId, assetId, title: p.title }
    });
    
    if (plan) {
      const updated = await prisma.maintenancePlan.update({
        where: { id: plan.id },
        data: {
          frequencyDays: p.freq,
          lastPerformedAt: new Date(p.last),
          nextDueDate: new Date(p.next)
        }
      });
      plans.push(updated);
    } else {
      const created = await prisma.maintenancePlan.create({
        data: {
          tenantId,
          assetId,
          title: p.title,
          maintenanceType: 'PREVENTIVE',
          frequencyDays: p.freq,
          lastPerformedAt: new Date(p.last),
          nextDueDate: new Date(p.next),
          isActive: true
        }
      });
      plans.push(created);
    }
  }

  // 2. Maintenance Requests (8 requests)
  const requesterId = users['staff@operant.demo'].id;
  
  const requestsData = [
    { title: 'Air conditioner in Engineering Workshop is not cooling', problem: 'Blowing warm air', asset: 'HVAC-004', status: 'SUBMITTED' as RequestStatus, priority: 'MEDIUM' },
    { title: 'Generator producing unusual noise', problem: 'Loud rattling during startup', asset: 'GEN-002', status: 'UNDER_REVIEW' as RequestStatus, priority: 'HIGH' },
    { title: 'Water leaking near server room', problem: 'Small puddle forming near the door', asset: 'HVAC-002', status: 'CONVERTED_TO_WORK_ORDER' as RequestStatus, priority: 'CRITICAL' },
    { title: 'Forklift 2 steering is stiff', problem: 'Hard to turn left', asset: 'VEH-002', status: 'APPROVED' as RequestStatus, priority: 'MEDIUM' },
    { title: 'Hydraulic press leaking fluid', problem: 'Oil pool under machine', asset: 'PROD-004', status: 'CONVERTED_TO_WORK_ORDER' as RequestStatus, priority: 'CRITICAL' },
    { title: 'Robotic arm stopped mid-cycle', problem: 'Error code E-404 on pendant', asset: 'PROD-002', status: 'CONVERTED_TO_WORK_ORDER' as RequestStatus, priority: 'HIGH' },
    { title: 'Need more lighting in warehouse', problem: 'Aisle 3 is too dark', asset: undefined, status: 'REJECTED' as RequestStatus, priority: 'LOW' },
    { title: 'Fix squeaky door in admin building', problem: 'Door squeaks loudly', asset: undefined, status: 'CLOSED' as RequestStatus, priority: 'LOW' }
  ];

  const requests: Record<string, any> = {};
  for (const r of requestsData) {
    const existing = await prisma.maintenanceRequest.findFirst({
      where: { tenantId, title: r.title }
    });

    if (existing) {
      const updated = await prisma.maintenanceRequest.update({
        where: { id: existing.id },
        data: {
          status: r.status,
          assetId: r.asset ? assets[r.asset].id : null,
          problem: r.problem
        }
      });
      requests[r.title] = updated;
    } else {
      const created = await prisma.maintenanceRequest.create({
        data: {
          tenantId,
          title: r.title,
          problem: r.problem,
          requesterId,
          assetId: r.asset ? assets[r.asset].id : null,
          priority: r.priority as any,
          status: r.status
        }
      });
      requests[r.title] = created;
    }
  }

  return { plans, requests };
}
