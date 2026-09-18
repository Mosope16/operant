import { PrismaClient, WorkOrderStatus, WorkOrderPriority, MaintenanceType } from '@prisma/client';

export async function seedWorkOrders(
  prisma: PrismaClient, 
  tenantId: string, 
  users: Record<string, any>, 
  assets: Record<string, any>,
  requests: Record<string, any>
) {
  const now = Date.now();
  const dayMs = 86400000;

  const admin = users['admin@operant.demo'];
  const manager = users['manager@operant.demo'];
  const tech1 = users['tech1@operant.demo'];
  const tech2 = users['tech2@operant.demo'];
  const staff = users['staff@operant.demo'];

  const woData = [
    // Connected to requests
    { num: 'WO-0001', title: 'Water leaking near server room', type: 'CORRECTIVE', req: 'Water leaking near server room', asset: 'HVAC-002', priority: 'CRITICAL', status: 'IN_PROGRESS', tech: tech2, due: now + dayMs },
    { num: 'WO-0002', title: 'Hydraulic press leaking fluid', type: 'CORRECTIVE', req: 'Hydraulic press leaking fluid', asset: 'PROD-004', priority: 'CRITICAL', status: 'ASSIGNED', tech: tech1, due: now + 2 * dayMs },
    { num: 'WO-0003', title: 'Robotic arm stopped mid-cycle', type: 'CORRECTIVE', req: 'Robotic arm stopped mid-cycle', asset: 'PROD-002', priority: 'HIGH', status: 'OPEN', tech: null, due: now + 3 * dayMs },

    // In Progress / Assigned
    { num: 'WO-0004', title: 'Generator oil replacement', type: 'PREVENTIVE', asset: 'GEN-002', priority: 'HIGH', status: 'IN_PROGRESS', tech: tech1, due: now + dayMs },
    { num: 'WO-0005', title: 'Repair HVAC unit', type: 'CORRECTIVE', asset: 'HVAC-004', priority: 'HIGH', status: 'ASSIGNED', tech: tech2, due: now + 2 * dayMs },
    
    // Open
    { num: 'WO-0006', title: 'Inspect water pump', type: 'PREVENTIVE', asset: 'PMP-001', priority: 'MEDIUM', status: 'OPEN', tech: null, due: now + 5 * dayMs },
    { num: 'WO-0007', title: 'Forklift battery maintenance', type: 'PREVENTIVE', asset: 'VEH-002', priority: 'LOW', status: 'OPEN', tech: null, due: now + 7 * dayMs },
    { num: 'WO-0008', title: 'Fire suppression system test', type: 'PREVENTIVE', asset: 'SAF-001', priority: 'HIGH', status: 'OPEN', tech: null, due: now + 14 * dayMs },

    // On Hold
    { num: 'WO-0009', title: 'Server Room AC Compressor Replacement', type: 'CORRECTIVE', asset: 'HVAC-002', priority: 'CRITICAL', status: 'ON_HOLD', tech: tech2, due: now + 3 * dayMs },
    { num: 'WO-0010', title: 'Warehouse Forklift Tire Replacement', type: 'PREVENTIVE', asset: 'VEH-001', priority: 'MEDIUM', status: 'ON_HOLD', tech: tech1, due: now + 10 * dayMs },

    // Completed (10 items for historical records)
    { num: 'WO-0011', title: 'Generator full service', type: 'PREVENTIVE', asset: 'GEN-001', priority: 'HIGH', status: 'COMPLETED', tech: tech1, due: now - 100 * dayMs, comp: now - 101 * dayMs },
    { num: 'WO-0012', title: 'HVAC filter replaced', type: 'PREVENTIVE', asset: 'HVAC-001', priority: 'LOW', status: 'COMPLETED', tech: tech2, due: now - 35 * dayMs, comp: now - 36 * dayMs },
    { num: 'WO-0013', title: 'UPS battery inspected', type: 'PREVENTIVE', asset: 'UPS-001', priority: 'HIGH', status: 'COMPLETED', tech: tech1, due: now - 85 * dayMs, comp: now - 85 * dayMs },
    { num: 'WO-0014', title: 'Water pump repaired', type: 'CORRECTIVE', asset: 'PMP-002', priority: 'MEDIUM', status: 'COMPLETED', tech: tech2, due: now - 200 * dayMs, comp: now - 200 * dayMs },
    { num: 'WO-0015', title: 'Robotic Welding Arm calibration', type: 'PREVENTIVE', asset: 'PROD-002', priority: 'MEDIUM', status: 'COMPLETED', tech: tech1, due: now - 60 * dayMs, comp: now - 59 * dayMs },
    { num: 'WO-0016', title: 'Network Server firmware update', type: 'PREVENTIVE', asset: 'SRV-001', priority: 'CRITICAL', status: 'COMPLETED', tech: tech2, due: now - 45 * dayMs, comp: now - 45 * dayMs },
    { num: 'WO-0017', title: 'Main Distribution Panel thermal scan', type: 'PREVENTIVE', asset: 'ELEC-001', priority: 'HIGH', status: 'COMPLETED', tech: tech1, due: now - 180 * dayMs, comp: now - 180 * dayMs },
    { num: 'WO-0018', title: 'Assembly Conveyor Belt tensioning', type: 'CORRECTIVE', asset: 'PROD-003', priority: 'MEDIUM', status: 'COMPLETED', tech: tech2, due: now - 15 * dayMs, comp: now - 15 * dayMs },
    { num: 'WO-0019', title: 'Workshop Sub-panel breaker replacement', type: 'CORRECTIVE', asset: 'ELEC-002', priority: 'HIGH', status: 'COMPLETED', tech: tech1, due: now - 5 * dayMs, comp: now - 5 * dayMs },
    { num: 'WO-0020', title: 'Generator oil change', type: 'PREVENTIVE', asset: 'GEN-001', priority: 'MEDIUM', status: 'COMPLETED', tech: tech2, due: now - 15 * dayMs, comp: now - 15 * dayMs },
  ];

  const workOrders: Record<string, any> = {};

  for (const w of woData) {
    const existing = await prisma.workOrder.findUnique({
      where: { tenantId_workOrderNumber: { tenantId, workOrderNumber: w.num } }
    });

    const data = {
      tenantId,
      workOrderNumber: w.num,
      title: w.title,
      assetId: assets[w.asset].id,
      requestId: w.req ? requests[w.req].id : null,
      maintenanceType: w.type as MaintenanceType,
      priority: w.priority as WorkOrderPriority,
      status: w.status as WorkOrderStatus,
      requesterId: manager.id,
      technicianId: w.tech ? w.tech.id : null,
      dueDate: new Date(w.due),
      completedAt: w.comp ? new Date(w.comp) : null,
    };

    if (existing) {
      workOrders[w.num] = await prisma.workOrder.update({
        where: { id: existing.id },
        data
      });
    } else {
      workOrders[w.num] = await prisma.workOrder.create({ data });
    }

    // If completed, ensure there is a maintenance record
    if (w.status === 'COMPLETED') {
      const recordDesc = `Completed WO: ${w.title}`;
      const existingRecord = await prisma.maintenanceRecord.findFirst({
        where: { tenantId, workOrderId: workOrders[w.num].id }
      });

      if (!existingRecord) {
        await prisma.maintenanceRecord.create({
          data: {
            tenantId,
            assetId: assets[w.asset].id,
            workOrderId: workOrders[w.num].id,
            maintenanceType: w.type as MaintenanceType,
            description: recordDesc,
            technicianId: w.tech ? w.tech.id : null,
            performedAt: new Date(w.comp!),
          }
        });
      }
    }
  }

  // Add some comments
  const woInProgress = workOrders['WO-0001'];
  if (woInProgress) {
    const existingComments = await prisma.workOrderComment.findMany({
      where: { workOrderId: woInProgress.id }
    });
    if (existingComments.length === 0) {
      await prisma.workOrderComment.createMany({
        data: [
          { workOrderId: woInProgress.id, userId: manager.id, content: 'Please prioritize this leak, the server room is at risk.' },
          { workOrderId: woInProgress.id, userId: tech2.id, content: 'On site now. Shutting off the main valve.' }
        ]
      });
    }
  }

  // Add checklists
  const woChecklist = workOrders['WO-0004']; // Generator oil replacement
  if (woChecklist) {
    const existingChecklists = await prisma.workOrderChecklistItem.count({
      where: { workOrderId: woChecklist.id }
    });
    if (existingChecklists === 0) {
      await prisma.workOrderChecklistItem.createMany({
        data: [
          { workOrderId: woChecklist.id, text: 'Lock out / tag out generator', isCompleted: true },
          { workOrderId: woChecklist.id, text: 'Drain old oil', isCompleted: true },
          { workOrderId: woChecklist.id, text: 'Replace oil filter', isCompleted: false },
          { workOrderId: woChecklist.id, text: 'Refill with 5W-30 oil', isCompleted: false },
          { workOrderId: woChecklist.id, text: 'Test run and check for leaks', isCompleted: false },
        ]
      });
    }
  }

  return { workOrders };
}
