import 'dotenv/config';
import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

// Setup database client matching project configuration
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

async function main() {
  console.log('🌱 Starting Operant CMMS demo database seeding...\n');

  // 1. Create or Find Demo Tenant (Organization)
  const tenantSlug = 'apex-manufacturing';
  let tenant = await prisma.tenant.findUnique({
    where: { slug: tenantSlug }
  });

  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        name: 'Apex Manufacturing Corp',
        slug: tenantSlug,
        isActive: true,
      }
    });
    console.log(`✅ Organization created: ${tenant.name} (${tenant.id})`);
  } else {
    console.log(`ℹ️ Organization already exists: ${tenant.name} (${tenant.id})`);
  }

  const tenantId = tenant.id;
  const commonPassword = await hashPassword('password123');

  // 2. Departments
  const departmentsData = [
    { name: 'Production & Assembly', description: 'Primary manufacturing lines, automated CNC cells, and robotics' },
    { name: 'Facilities & Infrastructure', description: 'Central plant HVAC, chilled water loops, electrical switchgear, and plumbing' },
    { name: 'Logistics & Warehouse', description: 'Raw materials receiving, high-bay automated racking, and distribution docks' },
    { name: 'Quality & Testing Lab', description: 'Precision inspection, calibration, and environmental test chambers' },
  ];

  const departments = [];
  for (const dept of departmentsData) {
    const existing = await prisma.department.findUnique({
      where: { tenantId_name: { tenantId, name: dept.name } }
    });
    if (existing) {
      departments.push(existing);
    } else {
      const created = await prisma.department.create({
        data: { tenantId, ...dept }
      });
      departments.push(created);
    }
  }
  console.log(`✅ ${departments.length} departments ensured.`);

  const [deptProd, deptFac, deptLog, deptQC] = departments;

  // 3. Locations
  const locationsData = [
    { name: 'Building A - Main Production Floor', building: 'Building A', floor: '1st Floor', departmentId: deptProd.id },
    { name: 'Building A - Rooftop HVAC Deck', building: 'Building A', floor: 'Roof', departmentId: deptFac.id },
    { name: 'Building B - High-Bay Warehouse & Docks', building: 'Building B', floor: '1st Floor', departmentId: deptLog.id },
    { name: 'Building C - Cleanroom & Metrology Lab', building: 'Building C', floor: '2nd Floor', departmentId: deptQC.id },
    { name: 'Utility Annex - Boiler & Compressor Room', building: 'Utility Annex', floor: 'Basement', departmentId: deptFac.id },
  ];

  const locations = [];
  for (const loc of locationsData) {
    const existing = await prisma.location.findUnique({
      where: { tenantId_name: { tenantId, name: loc.name } }
    });
    if (existing) {
      locations.push(existing);
    } else {
      const created = await prisma.location.create({
        data: { tenantId, ...loc }
      });
      locations.push(created);
    }
  }
  console.log(`✅ ${locations.length} locations ensured.`);

  const [locProd, locRoof, locWarehouse, locLab, locUtility] = locations;

  // 4. Asset Categories
  const categoriesData = [
    { name: 'HVAC & Climate Control', description: 'Chillers, AHUs, cooling towers, and industrial ventilation' },
    { name: 'Heavy Production Machinery', description: 'CNC mills, robotic arms, stamping presses, and automated cutters' },
    { name: 'Electrical & Power Distribution', description: 'Switchgear, distribution panels, transformers, and emergency generators' },
    { name: 'Material Handling & Mobile Equipment', description: 'Forklifts, pallet jacks, overhead cranes, and automated conveyor systems' },
    { name: 'Compressed Air & Pneumatics', description: 'Rotary screw air compressors, refrigerated air dryers, and air receivers' },
  ];

  const categories = [];
  for (const cat of categoriesData) {
    const existing = await prisma.assetCategory.findUnique({
      where: { tenantId_name: { tenantId, name: cat.name } }
    });
    if (existing) {
      categories.push(existing);
    } else {
      const created = await prisma.assetCategory.create({
        data: { tenantId, ...cat }
      });
      categories.push(created);
    }
  }
  console.log(`✅ ${categories.length} asset categories ensured.`);

  const [catHVAC, catHeavy, catElec, catMaterial, catPneumatic] = categories;

  // 5. Users (Owner, Manager, Technicians, Requester)
  const usersData = [
    {
      email: 'admin@operant.demo',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      employeeId: 'EMP-001',
      role: 'OWNER',
      status: 'ACTIVE',
      departmentId: deptFac.id,
      specialization: 'Plant Director & Systems Architect',
      permissions: ['*']
    },
    {
      email: 'manager@operant.demo',
      firstName: 'Marcus',
      lastName: 'Vance',
      employeeId: 'EMP-002',
      role: 'MANAGER',
      status: 'ACTIVE',
      departmentId: deptFac.id,
      specialization: 'Reliability Engineering & Maintenance Planner',
      permissions: ['assets:read', 'assets:write', 'work_orders:read', 'work_orders:write', 'planner:read', 'planner:manage', 'team:read', 'inventory:read', 'inventory:write']
    },
    {
      email: 'tech1@operant.demo',
      firstName: 'Alex',
      lastName: 'Rivera',
      employeeId: 'EMP-010',
      role: 'TECHNICIAN',
      status: 'ACTIVE',
      departmentId: deptProd.id,
      specialization: 'Electrical & Robotics Automation',
      permissions: ['work_orders:read', 'work_orders:write', 'assets:read', 'inventory:read']
    },
    {
      email: 'tech2@operant.demo',
      firstName: 'David',
      lastName: 'Chen',
      employeeId: 'EMP-011',
      role: 'TECHNICIAN',
      status: 'ACTIVE',
      departmentId: deptFac.id,
      specialization: 'HVAC & Refrigeration Specialist',
      permissions: ['work_orders:read', 'work_orders:write', 'assets:read', 'inventory:read']
    },
    {
      email: 'tech3@operant.demo',
      firstName: 'Elena',
      lastName: 'Rostova',
      employeeId: 'EMP-012',
      role: 'TECHNICIAN',
      status: 'ACTIVE',
      departmentId: deptLog.id,
      specialization: 'Hydraulics & Mechanical Drives',
      permissions: ['work_orders:read', 'work_orders:write', 'assets:read', 'inventory:read']
    },
    {
      email: 'requester@operant.demo',
      firstName: 'James',
      lastName: 'Wilson',
      employeeId: 'EMP-020',
      role: 'REQUESTER',
      status: 'ACTIVE',
      departmentId: deptProd.id,
      specialization: 'Line A Production Supervisor',
      permissions: ['requests:read', 'requests:create']
    },
  ];

  const users = {};
  for (const u of usersData) {
    const existing = await prisma.user.findUnique({
      where: { tenantId_email: { tenantId, email: u.email } }
    });
    if (existing) {
      users[u.email] = existing;
    } else {
      const created = await prisma.user.create({
        data: {
          tenantId,
          passwordHash: commonPassword,
          emailVerifiedAt: new Date(),
          ...u
        }
      });
      users[u.email] = created;
    }
  }
  console.log(`✅ ${Object.keys(users).length} demo users ensured (password: password123).`);

  const userAdmin = users['admin@operant.demo'];
  const userManager = users['manager@operant.demo'];
  const userTech1 = users['tech1@operant.demo'];
  const userTech2 = users['tech2@operant.demo'];
  const userTech3 = users['tech3@operant.demo'];
  const userRequester = users['requester@operant.demo'];

  // 6. Assets
  const assetsData = [
    {
      assetCode: 'AST-1001',
      name: 'Trane 50-Ton Industrial Rooftop Chiller',
      description: 'Primary comfort and process cooling unit serving Cleanroom & Metrology lab.',
      categoryId: catHVAC.id,
      departmentId: deptFac.id,
      locationId: locRoof.id,
      manufacturer: 'Trane Technologies',
      model: 'CGAM-050F',
      serialNumber: 'TRN-2022-88194',
      status: 'OPERATIONAL',
      condition: 'Good',
      purchaseDate: new Date('2022-03-15'),
      purchaseCost: 48500.00,
      installationDate: new Date('2022-04-01'),
      warrantyExpiry: new Date('2027-04-01'),
    },
    {
      assetCode: 'AST-1002',
      name: 'Haas VF-4SS High-Speed CNC Machining Center',
      description: '50-taper vertical machining center for precision aerospace components.',
      categoryId: catHeavy.id,
      departmentId: deptProd.id,
      locationId: locProd.id,
      manufacturer: 'Haas Automation',
      model: 'VF-4SS',
      serialNumber: 'HAS-2023-41002',
      status: 'UNDER_MAINTENANCE',
      condition: 'Fair',
      purchaseDate: new Date('2023-01-10'),
      purchaseCost: 115000.00,
      installationDate: new Date('2023-02-15'),
      warrantyExpiry: new Date('2025-02-15'),
    },
    {
      assetCode: 'AST-1003',
      name: 'Ingersoll Rand 75kW Rotary Screw Air Compressor',
      description: 'Central plant compressed air supply (125 PSI continuous duty).',
      categoryId: catPneumatic.id,
      departmentId: deptFac.id,
      locationId: locUtility.id,
      manufacturer: 'Ingersoll Rand',
      model: 'Nirvana R75n',
      serialNumber: 'IR-2021-93041',
      status: 'CRITICAL',
      condition: 'Needs Replacement',
      purchaseDate: new Date('2021-08-20'),
      purchaseCost: 36200.00,
      installationDate: new Date('2021-09-01'),
      warrantyExpiry: new Date('2023-09-01'),
    },
    {
      assetCode: 'AST-1004',
      name: 'Toyota 8FGU25 5,000lb Cushion Tire Forklift',
      description: 'Internal combustion warehouse forklift for loading docks.',
      categoryId: catMaterial.id,
      departmentId: deptLog.id,
      locationId: locWarehouse.id,
      manufacturer: 'Toyota Material Handling',
      model: '8FGU25',
      serialNumber: 'TYT-2020-55122',
      status: 'FAULTY',
      condition: 'Needs Service',
      purchaseDate: new Date('2020-05-12'),
      purchaseCost: 32000.00,
      installationDate: new Date('2020-05-20'),
      warrantyExpiry: new Date('2022-05-20'),
    },
    {
      assetCode: 'AST-1005',
      name: 'Square D 480V 2000A Main Switchgear Panel',
      description: 'Primary facility step-down distribution switchboard and breaker array.',
      categoryId: catElec.id,
      departmentId: deptFac.id,
      locationId: locUtility.id,
      manufacturer: 'Schneider Electric / Square D',
      model: 'Power-Style QED-2',
      serialNumber: 'SQD-2019-11049',
      status: 'OPERATIONAL',
      condition: 'Excellent',
      purchaseDate: new Date('2019-11-05'),
      purchaseCost: 78000.00,
      installationDate: new Date('2019-12-01'),
      warrantyExpiry: new Date('2024-12-01'),
    },
    {
      assetCode: 'AST-1006',
      name: 'KUKA KR 210 R2700-2 6-Axis Robot Arm',
      description: 'Robotic palletizing cell on Production Line 1.',
      categoryId: catHeavy.id,
      departmentId: deptProd.id,
      locationId: locProd.id,
      manufacturer: 'KUKA Robotics',
      model: 'KR 210 R2700-2',
      serialNumber: 'KUK-2023-77411',
      status: 'OPERATIONAL',
      condition: 'Excellent',
      purchaseDate: new Date('2023-06-18'),
      purchaseCost: 92400.00,
      installationDate: new Date('2023-07-01'),
      warrantyExpiry: new Date('2026-07-01'),
    },
    {
      assetCode: 'AST-1007',
      name: 'Carrier Cleanroom Air Handling Unit AHU-3',
      description: 'HEPA filtration air handling unit maintaining ISO 6 cleanroom standard.',
      categoryId: catHVAC.id,
      departmentId: deptFac.id,
      locationId: locLab.id,
      manufacturer: 'Carrier',
      model: 'Aero 39M',
      serialNumber: 'CAR-2022-64120',
      status: 'OPERATIONAL',
      condition: 'Good',
      purchaseDate: new Date('2022-02-14'),
      purchaseCost: 41000.00,
      installationDate: new Date('2022-03-01'),
      warrantyExpiry: new Date('2025-03-01'),
    },
    {
      assetCode: 'AST-1008',
      name: 'Crown PE 4500 Heavy-Duty Electric End-Rider Pallet Truck',
      description: 'High-speed order picking and dock cross-docking transport.',
      categoryId: catMaterial.id,
      departmentId: deptLog.id,
      locationId: locWarehouse.id,
      manufacturer: 'Crown Equipment Corp',
      model: 'PE 4500-60',
      serialNumber: 'CRN-2023-90214',
      status: 'OPERATIONAL',
      condition: 'Good',
      purchaseDate: new Date('2023-04-10'),
      purchaseCost: 14500.00,
      installationDate: new Date('2023-04-15'),
      warrantyExpiry: new Date('2026-04-15'),
    },
  ];

  const assets = {};
  for (const a of assetsData) {
    const existing = await prisma.asset.findUnique({
      where: { tenantId_assetCode: { tenantId, assetCode: a.assetCode } }
    });
    if (existing) {
      assets[a.assetCode] = existing;
    } else {
      const created = await prisma.asset.create({
        data: { tenantId, ...a }
      });
      assets[a.assetCode] = created;
    }
  }
  console.log(`✅ ${Object.keys(assets).length} assets ensured.`);

  // 7. Preventive Maintenance Plans
  const plansData = [
    {
      assetId: assets['AST-1001'].id,
      title: 'Monthly Chiller Condenser Coil Wash & Refrigerant Check',
      frequencyDays: 30,
      lastPerformedAt: new Date(Date.now() - 25 * 86400000),
      nextDueDate: new Date(Date.now() + 5 * 86400000),
      isActive: true
    },
    {
      assetId: assets['AST-1002'].id,
      title: 'Bi-Weekly CNC Axis Backlash & Hydraulic Fluid Check',
      frequencyDays: 14,
      lastPerformedAt: new Date(Date.now() - 16 * 86400000),
      nextDueDate: new Date(Date.now() - 2 * 86400000), // OVERDUE
      isActive: true
    },
    {
      assetId: assets['AST-1003'].id,
      title: 'Weekly Rotary Compressor Oil Level & Separator Delta-P',
      frequencyDays: 7,
      lastPerformedAt: new Date(Date.now() - 10 * 86400000),
      nextDueDate: new Date(Date.now() - 3 * 86400000), // OVERDUE
      isActive: true
    },
    {
      assetId: assets['AST-1005'].id,
      title: 'Semi-Annual Switchgear Infrared Thermographic Survey',
      frequencyDays: 180,
      lastPerformedAt: new Date(Date.now() - 150 * 86400000),
      nextDueDate: new Date(Date.now() + 30 * 86400000),
      isActive: true
    },
    {
      assetId: assets['AST-1006'].id,
      title: 'Monthly Kuka Robot Arm Axis 1-6 Gearbox Lubrication',
      frequencyDays: 30,
      lastPerformedAt: new Date(Date.now() - 15 * 86400000),
      nextDueDate: new Date(Date.now() + 15 * 86400000),
      isActive: true
    },
  ];

  for (const plan of plansData) {
    const existing = await prisma.maintenancePlan.findFirst({
      where: { tenantId, assetId: plan.assetId, title: plan.title }
    });
    if (!existing) {
      await prisma.maintenancePlan.create({
        data: { tenantId, ...plan }
      });
    }
  }
  console.log(`✅ Preventive maintenance plans ensured.`);

  // 8. Inventory Items
  const inventoryData = [
    {
      partNumber: 'FIL-HVAC-24X24',
      name: 'Pleated MERV 13 Air Filter 24x24x2',
      category: 'HVAC Consumables',
      quantity: 4,
      minimumQuantity: 12, // ALERT: Below minimum
      unitCost: 18.50,
      supplier: 'Grainger Industrial',
      storageLocation: 'Aisle 3, Shelf B2'
    },
    {
      partNumber: 'SEAL-HYD-50MM',
      name: 'Hydraulic Cylinder U-Cup Rod Seal Kit 50mm',
      category: 'Hydraulics',
      quantity: 0,
      minimumQuantity: 3, // ALERT: Out of stock
      unitCost: 42.00,
      supplier: 'Parker Hannifin',
      storageLocation: 'Bin Cabinet 4, Drawer 1'
    },
    {
      partNumber: 'OIL-SYNTH-ISO46',
      name: 'Mobil SHC Rarus 46 Rotary Compressor Lubricant (5 Gal)',
      category: 'Fluids & Lubricants',
      quantity: 6,
      minimumQuantity: 2,
      unitCost: 165.00,
      supplier: 'Mobil Industrial',
      storageLocation: 'Flammables Storage Locker 2'
    },
    {
      partNumber: 'BELT-V-B72',
      name: 'Bando Industrial Classical V-Belt B72',
      category: 'Power Transmission',
      quantity: 14,
      minimumQuantity: 6,
      unitCost: 22.00,
      supplier: 'Motion Industries',
      storageLocation: 'Aisle 2, Bin 18'
    },
    {
      partNumber: 'FUSE-TD-30A',
      name: 'Bussmann Low-Peak Time-Delay Fuse 30A 600V',
      category: 'Electrical',
      quantity: 28,
      minimumQuantity: 10,
      unitCost: 14.20,
      supplier: 'Eaton / Bussmann',
      storageLocation: 'Elec Room Parts Bin 3'
    },
    {
      partNumber: 'BRG-SKF-6205',
      name: 'SKF 6205-2RSH Deep Groove Sealed Ball Bearing',
      category: 'Bearings',
      quantity: 2,
      minimumQuantity: 8, // ALERT: Below minimum
      unitCost: 24.50,
      supplier: 'Applied Industrial Tech',
      storageLocation: 'Aisle 1, Shelf D'
    },
  ];

  const inventory = {};
  for (const item of inventoryData) {
    const existing = await prisma.inventoryItem.findUnique({
      where: { tenantId_partNumber: { tenantId, partNumber: item.partNumber } }
    });
    if (existing) {
      inventory[item.partNumber] = existing;
    } else {
      const created = await prisma.inventoryItem.create({
        data: { tenantId, ...item }
      });
      inventory[item.partNumber] = created;
    }
  }
  console.log(`✅ ${Object.keys(inventory).length} inventory items ensured.`);

  // 9. Maintenance Requests
  const requestsData = [
    {
      assetId: assets['AST-1003'].id,
      requesterId: userRequester.id,
      title: 'Compressor #1 producing high-frequency vibration and overheating alarm',
      problem: 'Main discharge temp exceeded 215°F during shift change. Excessive vibration near drive motor bearing.',
      description: 'Immediate mechanical inspection needed. Backup compressor currently carrying plant load.',
      location: 'Utility Annex',
      priority: 'CRITICAL',
      status: 'CONVERTED_TO_WORK_ORDER',
    },
    {
      assetId: assets['AST-1004'].id,
      requesterId: userRequester.id,
      title: 'Hydraulic lift cylinder dripping fluid onto warehouse staging floor',
      problem: 'Lift cylinder mast seal visibly leaking under full pallet loads.',
      description: 'Tagged out vehicle with red lockout tag at Battery Bay 2.',
      location: 'Warehouse Dock 4',
      priority: 'HIGH',
      status: 'APPROVED',
    },
    {
      assetId: assets['AST-1002'].id,
      requesterId: userRequester.id,
      title: 'Spindle coolant pressure dropping intermittently during roughing pass',
      problem: 'Coolant flow drops from 40 PSI to 12 PSI, triggering CNC machine hold.',
      description: 'Possible suction filter clogged or secondary pump pressure relief valve sticking.',
      location: 'Building A - Machine Cell 2',
      priority: 'MEDIUM',
      status: 'UNDER_REVIEW',
    },
    {
      assetId: assets['AST-1008'].id,
      requesterId: userRequester.id,
      title: 'Drive wheel tread worn and slipping on wet ramp',
      problem: 'Polyurethane drive tire worn down to steel rim indicator line.',
      description: 'Please schedule replacement wheel tire before third-shift loading cycle.',
      location: 'Warehouse Dock 1',
      priority: 'LOW',
      status: 'SUBMITTED',
    }
  ];

  const createdRequests = [];
  for (const req of requestsData) {
    const existing = await prisma.maintenanceRequest.findFirst({
      where: { tenantId, title: req.title }
    });
    if (existing) {
      createdRequests.push(existing);
    } else {
      const created = await prisma.maintenanceRequest.create({
        data: { tenantId, ...req }
      });
      createdRequests.push(created);
    }
  }
  console.log(`✅ ${createdRequests.length} maintenance requests ensured.`);

  // 10. Work Orders
  const now = Date.now();
  const workOrdersData = [
    {
      workOrderNumber: 'WO-104820',
      title: 'Emergency: Replace Main Drive Bearing on 75kW Air Compressor',
      description: 'Disassemble drive coupling, inspect shaft runout, press new SKF deep groove bearings, and verify dynamic vibration amplitude under load.',
      assetId: assets['AST-1003'].id,
      requestId: createdRequests[0].id,
      maintenanceType: 'CORRECTIVE',
      priority: 'CRITICAL',
      status: 'IN_PROGRESS',
      requesterId: userRequester.id,
      technicianId: userTech1.id, // Alex Rivera
      scheduledDate: new Date(now),
      dueDate: new Date(now + 12 * 3600000), // Due in 12 hours
      estimatedCost: 850.00,
      notes: 'Alex is currently disassembling the drive housing. Lockout/Tagout confirmed on Breaker 4B.'
    },
    {
      workOrderNumber: 'WO-104821',
      title: 'Hydraulic Cylinder Rod Seal Replacement on Toyota Forklift',
      description: 'Rebuild main mast hoist cylinder with new polyurethane U-cup packing seals and wiper ring. Flush and refill hydraulic reservoir with ISO 46 fluid.',
      assetId: assets['AST-1004'].id,
      maintenanceType: 'CORRECTIVE',
      priority: 'HIGH',
      status: 'ASSIGNED',
      requesterId: userRequester.id,
      technicianId: userTech3.id, // Elena Rostova
      scheduledDate: new Date(now + 86400000), // Tomorrow
      dueDate: new Date(now + 2 * 86400000),
      estimatedCost: 320.00,
      notes: 'Parts staged in Maintenance Shop Bay 1.'
    },
    {
      workOrderNumber: 'WO-104822',
      title: 'CNC Machining Center Spindle Alignment & Coolant Pump Overhaul',
      description: 'Check 5-axis tram, clean high-pressure pump suction strainer, and calibrate digital pressure sensors.',
      assetId: assets['AST-1002'].id,
      maintenanceType: 'CORRECTIVE',
      priority: 'HIGH',
      status: 'OPEN',
      requesterId: userManager.id,
      technicianId: null, // Unassigned
      scheduledDate: new Date(now + 2 * 86400000),
      dueDate: new Date(now + 3 * 86400000),
      estimatedCost: 650.00,
      notes: 'Awaiting technician assignment.'
    },
    {
      workOrderNumber: 'WO-104818',
      title: 'Trane 50-Ton Chiller Monthly PM - Filters, V-Belts & Coil Wash',
      description: 'Complete quarterly mechanical inspection: chemical coil rinse, grease fan bearings, measure motor running amps, and verify suction/discharge pressures.',
      assetId: assets['AST-1001'].id,
      maintenanceType: 'PREVENTIVE',
      priority: 'MEDIUM',
      status: 'COMPLETED',
      requesterId: userManager.id,
      technicianId: userTech2.id, // David Chen
      scheduledDate: new Date(now - 3 * 86400000),
      dueDate: new Date(now - 2 * 86400000),
      completedAt: new Date(now - 1 * 86400000),
      estimatedCost: 350.00,
      actualCost: 310.00,
      notes: 'Completed ahead of schedule. All condenser fan motors operating within nominal FLA.'
    },
    {
      workOrderNumber: 'WO-104819',
      title: 'Kuka Robotic Palletizer 10,000-Hour Joint 1-6 Gearbox Lubrication',
      description: 'Flush and exchange synthetic grease in planetary gearboxes on axes 1 through 6. Retorque base mounting anchor bolts to 420 Nm.',
      assetId: assets['AST-1006'].id,
      maintenanceType: 'PREVENTIVE',
      priority: 'MEDIUM',
      status: 'COMPLETED',
      requesterId: userManager.id,
      technicianId: userTech1.id, // Alex Rivera
      scheduledDate: new Date(now - 5 * 86400000),
      dueDate: new Date(now - 4 * 86400000),
      completedAt: new Date(now - 4 * 86400000),
      estimatedCost: 520.00,
      actualCost: 480.00,
      notes: 'Zero metal shavings detected in drained grease samples.'
    },
    {
      workOrderNumber: 'WO-104823',
      title: 'Cleanroom AHU-3 HEPA Filter Bank Replacement',
      description: 'Replace terminal MERV 14 pre-filters and verify differential pressure gauge calibration across cleanroom plenum.',
      assetId: assets['AST-1007'].id,
      maintenanceType: 'PREVENTIVE',
      priority: 'HIGH',
      status: 'ON_HOLD',
      requesterId: userManager.id,
      technicianId: userTech2.id, // David Chen
      scheduledDate: new Date(now),
      dueDate: new Date(now + 86400000),
      estimatedCost: 440.00,
      notes: 'ON HOLD: Awaiting supplier shipment of certified ISO 14644-1 replacement filter cells.'
    },
    {
      workOrderNumber: 'WO-104824',
      title: 'Square D 480V Switchgear Thermal Imaging Survey',
      description: 'Perform full infrared scanning on main bus connections and 400A feeder breakers under 80%+ plant load to detect high-resistance thermal hotspots.',
      assetId: assets['AST-1005'].id,
      maintenanceType: 'PREVENTIVE',
      priority: 'LOW',
      status: 'OPEN',
      requesterId: userManager.id,
      technicianId: null,
      scheduledDate: null, // Unscheduled in backlog
      dueDate: new Date(now + 14 * 86400000),
      estimatedCost: 900.00,
      notes: 'Requires coordination during peak production hours on Wednesday.'
    },
  ];

  const createdWorkOrders = [];
  for (const wo of workOrdersData) {
    const existing = await prisma.workOrder.findUnique({
      where: { tenantId_workOrderNumber: { tenantId, workOrderNumber: wo.workOrderNumber } }
    });
    if (existing) {
      createdWorkOrders.push(existing);
    } else {
      const created = await prisma.workOrder.create({
        data: { tenantId, ...wo }
      });
      createdWorkOrders.push(created);
    }
  }
  console.log(`✅ ${createdWorkOrders.length} work orders ensured (covering all statuses and priorities).`);

  // 11. Work Order Comments & Parts Used
  const woInProgress = createdWorkOrders.find(w => w.workOrderNumber === 'WO-104820');
  if (woInProgress) {
    const existingComments = await prisma.workOrderComment.findMany({
      where: { workOrderId: woInProgress.id }
    });
    if (existingComments.length === 0) {
      await prisma.workOrderComment.createMany({
        data: [
          {
            workOrderId: woInProgress.id,
            userId: userManager.id,
            content: 'Alex, make sure you take vibration readings before and after replacement to document in the reliability report.'
          },
          {
            workOrderId: woInProgress.id,
            userId: userTech1.id,
            content: 'Understood. Housing is pulled off; outer race shows spalling on drive-end bearing. Pressing new bearing now.'
          }
        ]
      });

      // Add part used
      await prisma.workOrderPart.create({
        data: {
          workOrderId: woInProgress.id,
          inventoryItemId: inventory['BRG-SKF-6205'].id,
          quantity: 2,
          unitCost: 24.50
        }
      });
    }
  }

  // 12. Historical Maintenance Records (for Asset History & Analytics)
  const recordsData = [
    {
      assetId: assets['AST-1001'].id,
      workOrderId: createdWorkOrders.find(w => w.workOrderNumber === 'WO-104818')?.id,
      maintenanceType: 'PREVENTIVE',
      description: 'Replaced high-pressure condenser fan belts and cleaned coil surfaces with alkaline wash.',
      technicianId: userTech2.id,
      performedAt: new Date(now - 1 * 86400000),
      cost: 310.00,
      notes: 'All fan assemblies balanced.'
    },
    {
      assetId: assets['AST-1006'].id,
      workOrderId: createdWorkOrders.find(w => w.workOrderNumber === 'WO-104819')?.id,
      maintenanceType: 'PREVENTIVE',
      description: 'Flushed and replaced synthetic grease on axes 1-6.',
      technicianId: userTech1.id,
      performedAt: new Date(now - 4 * 86400000),
      cost: 480.00,
      notes: 'Passed 30-minute calibration run without error.'
    },
    {
      assetId: assets['AST-1003'].id,
      maintenanceType: 'PREVENTIVE',
      description: 'Scheduled oil change and air filter replacement.',
      technicianId: userTech1.id,
      performedAt: new Date(now - 45 * 86400000),
      cost: 210.00,
      notes: 'Oil sample clean.'
    },
    {
      assetId: assets['AST-1004'].id,
      maintenanceType: 'CORRECTIVE',
      description: 'Replaced blown front headlight and repaired loose horn wire harness.',
      technicianId: userTech3.id,
      performedAt: new Date(now - 30 * 86400000),
      cost: 85.00,
      notes: 'Fast turnaround.'
    },
  ];

  for (const rec of recordsData) {
    const existing = await prisma.maintenanceRecord.findFirst({
      where: { tenantId, assetId: rec.assetId, description: rec.description }
    });
    if (!existing) {
      await prisma.maintenanceRecord.create({
        data: { tenantId, ...rec }
      });
    }
  }
  console.log(`✅ Historical maintenance records ensured.`);

  // 13. Audit Log Activity Stream
  const auditLogsData = [
    {
      userId: userAdmin.id,
      action: 'TENANT_INITIALIZED',
      entity: 'Tenant',
      entityId: tenant.id,
      newValue: JSON.stringify({ name: tenant.name, slug: tenant.slug })
    },
    {
      userId: userManager.id,
      action: 'WORK_ORDER_CREATED',
      entity: 'WorkOrder',
      entityId: createdWorkOrders[0].id,
      newValue: JSON.stringify({ number: 'WO-104820', priority: 'CRITICAL', asset: 'AST-1003' })
    },
    {
      userId: userTech1.id,
      action: 'WORK_ORDER_STATUS_CHANGED',
      entity: 'WorkOrder',
      entityId: createdWorkOrders[0].id,
      previousValue: 'ASSIGNED',
      newValue: 'IN_PROGRESS'
    },
    {
      userId: userRequester.id,
      action: 'MAINTENANCE_REQUEST_SUBMITTED',
      entity: 'MaintenanceRequest',
      entityId: createdRequests[0].id,
      newValue: JSON.stringify({ title: createdRequests[0].title })
    }
  ];

  for (const log of auditLogsData) {
    await prisma.auditLog.create({
      data: { tenantId, ...log }
    });
  }
  console.log(`✅ Audit logs activity stream populated.`);

  console.log('\n✨ Database seeding completed successfully!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 DEMO LOGIN CREDENTIALS:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('👑 Admin / Facility Director:  admin@operant.demo     / password123');
  console.log('📋 Maintenance Manager:        manager@operant.demo   / password123');
  console.log('⚡ Lead Electrical Tech:       tech1@operant.demo     / password123');
  console.log('❄️  HVAC Technician:           tech2@operant.demo     / password123');
  console.log('🔧 Mechanical Technician:      tech3@operant.demo     / password123');
  console.log('👷 Floor Requester:            requester@operant.demo / password123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

