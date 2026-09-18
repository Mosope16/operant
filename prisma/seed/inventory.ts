import { PrismaClient, TransactionType } from '@prisma/client';

export async function seedInventory(prisma: PrismaClient, tenantId: string, workOrders: Record<string, any>) {
  // 1. Inventory Items (15 items)
  const inventoryData = [
    { partNumber: 'OIL-001', name: 'Engine Oil (5W-30)', category: 'Fluids', qty: 4, min: 10, cost: 25.00 }, // Below min
    { partNumber: 'FIL-001', name: 'Oil Filter', category: 'Filters', qty: 15, min: 5, cost: 12.50 },
    { partNumber: 'FIL-002', name: 'Air Filter', category: 'Filters', qty: 8, min: 5, cost: 18.00 },
    { partNumber: 'FIL-003', name: 'HVAC Filter', category: 'Filters', qty: 2, min: 10, cost: 45.00 }, // Below min
    { partNumber: 'FUS-010', name: 'Fuse 10A', category: 'Electrical', qty: 50, min: 20, cost: 1.50 },
    { partNumber: 'FUS-020', name: 'Fuse 20A', category: 'Electrical', qty: 45, min: 20, cost: 1.50 },
    { partNumber: 'BRG-6205', name: 'Bearing 6205', category: 'Mechanical', qty: 12, min: 5, cost: 35.00 },
    { partNumber: 'CBL-001', name: 'Electrical Cable (14 AWG)', category: 'Electrical', qty: 100, min: 50, cost: 0.75 },
    { partNumber: 'FLUID-001', name: 'Coolant', category: 'Fluids', qty: 10, min: 15, cost: 22.00 }, // Below min
    { partNumber: 'BLT-001', name: 'Generator Belt', category: 'Mechanical', qty: 6, min: 4, cost: 55.00 },
    { partNumber: 'BLT-002', name: 'Conveyor Belt segment', category: 'Mechanical', qty: 3, min: 5, cost: 120.00 }, // Below min
    { partNumber: 'LUB-001', name: 'Lithium Grease', category: 'Fluids', qty: 20, min: 10, cost: 8.50 },
    { partNumber: 'SEN-001', name: 'Temperature Sensor', category: 'Electrical', qty: 5, min: 2, cost: 85.00 },
    { partNumber: 'VLV-001', name: 'Pressure Relief Valve', category: 'Mechanical', qty: 4, min: 2, cost: 150.00 },
    { partNumber: 'BAT-001', name: 'UPS Battery Pack', category: 'Electrical', qty: 0, min: 2, cost: 300.00 }, // Out of stock
  ];

  const inventory: Record<string, any> = {};

  for (const item of inventoryData) {
    const existing = await prisma.inventoryItem.findUnique({
      where: { tenantId_partNumber: { tenantId, partNumber: item.partNumber } }
    });

    const data = {
      tenantId,
      partNumber: item.partNumber,
      name: item.name,
      category: item.category,
      quantity: item.qty,
      minimumQuantity: item.min,
      unitCost: item.cost,
    };

    if (existing) {
      inventory[item.partNumber] = await prisma.inventoryItem.update({
        where: { id: existing.id },
        data
      });
    } else {
      inventory[item.partNumber] = await prisma.inventoryItem.create({ data });
    }
  }

  // 2. Inventory Transactions (30 items)
  // Check if we already have transactions for this tenant to avoid bloating on multiple runs
  const txCount = await prisma.inventoryTransaction.count({ where: { tenantId } });
  
  if (txCount < 30) {
    const txData = [
      { part: 'OIL-001', type: 'PART_ADDED', qty: 20 },
      { part: 'OIL-001', type: 'PART_USED', qty: -5 },
      { part: 'OIL-001', type: 'PART_ADDED', qty: 10 },
      { part: 'OIL-001', type: 'PART_USED', qty: -8 },
      
      { part: 'FIL-001', type: 'PART_ADDED', qty: 20 },
      { part: 'FIL-001', type: 'PART_USED', qty: -5 },

      { part: 'FIL-003', type: 'PART_ADDED', qty: 10 },
      { part: 'FIL-003', type: 'PART_USED', qty: -4 },
      { part: 'FIL-003', type: 'PART_USED', qty: -4 },

      { part: 'BAT-001', type: 'PART_ADDED', qty: 4 },
      { part: 'BAT-001', type: 'PART_USED', qty: -2 },
      { part: 'BAT-001', type: 'PART_USED', qty: -2 },
    ];

    for (const tx of txData) {
      await prisma.inventoryTransaction.create({
        data: {
          tenantId,
          inventoryItemId: inventory[tx.part].id,
          transactionType: tx.type as TransactionType,
          quantity: tx.qty,
          notes: 'Initial seed transaction'
        }
      });
    }

    // Add remaining random transactions to reach ~30
    const parts = Object.keys(inventory);
    for (let i = 0; i < 18; i++) {
      const part = parts[i % parts.length];
      await prisma.inventoryTransaction.create({
        data: {
          tenantId,
          inventoryItemId: inventory[part].id,
          transactionType: 'PART_USED',
          quantity: -1,
          notes: 'Routine maintenance usage'
        }
      });
    }
  }

  // 3. Work Order Parts
  const partsCount = await prisma.workOrderPart.count({
    where: { workOrder: { tenantId } }
  });

  if (partsCount < 10) {
    const woPartsData = [
      { wo: 'WO-0004', part: 'OIL-001', qty: 5 },
      { wo: 'WO-0004', part: 'FIL-001', qty: 1 },
      { wo: 'WO-0011', part: 'OIL-001', qty: 5 },
      { wo: 'WO-0011', part: 'FIL-001', qty: 1 },
      { wo: 'WO-0012', part: 'FIL-003', qty: 2 },
      { wo: 'WO-0013', part: 'BAT-001', qty: 2 },
      { wo: 'WO-0014', part: 'VLV-001', qty: 1 },
      { wo: 'WO-0015', part: 'LUB-001', qty: 1 },
      { wo: 'WO-0018', part: 'BLT-002', qty: 1 },
      { wo: 'WO-0019', part: 'FUS-020', qty: 3 },
    ];

    for (const wp of woPartsData) {
      const workOrder = workOrders[wp.wo];
      if (workOrder) {
        await prisma.workOrderPart.create({
          data: {
            workOrderId: workOrder.id,
            inventoryItemId: inventory[wp.part].id,
            quantity: wp.qty,
            unitCost: inventory[wp.part].unitCost
          }
        });
      }
    }
  }
}
