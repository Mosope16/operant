import { PrismaClient, AssetStatus } from '@prisma/client';

export async function seedAssets(prisma: PrismaClient, tenantId: string, departments: Record<string, any>, locations: Record<string, any>) {
  // 1. Asset Categories
  const categoriesData = [
    { name: 'HVAC', description: 'Heating, Ventilation, and Air Conditioning' },
    { name: 'Electrical', description: 'Electrical panels, transformers, and distribution' },
    { name: 'Generator', description: 'Backup power generators' },
    { name: 'IT Equipment', description: 'Servers, networking, and telecom' },
    { name: 'Plumbing', description: 'Pumps, water lines, and sanitary systems' },
    { name: 'Production Equipment', description: 'Manufacturing and assembly machines' },
    { name: 'Safety Equipment', description: 'Fire suppression, alarms, and emergency' },
    { name: 'Vehicles', description: 'Forklifts, trucks, and carts' }
  ];

  const categories: Record<string, any> = {};
  for (const cat of categoriesData) {
    const c = await prisma.assetCategory.upsert({
      where: { tenantId_name: { tenantId, name: cat.name } },
      update: { ...cat },
      create: { tenantId, ...cat }
    });
    categories[cat.name] = c;
  }

  // 2. Assets (20 total)
  const assetsData = [
    // Generators
    { assetCode: 'GEN-001', name: '500KVA Diesel Generator', category: 'Generator', dept: 'Facilities', loc: 'Generator House', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Cummins' },
    { assetCode: 'GEN-002', name: '250KVA Diesel Generator', category: 'Generator', dept: 'Facilities', loc: 'Generator House', status: 'UNDER_MAINTENANCE' as AssetStatus, manufacturer: 'Caterpillar' },
    
    // HVAC
    { assetCode: 'HVAC-001', name: 'Central Air Conditioning Unit', category: 'HVAC', dept: 'Facilities', loc: 'Main Building', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Trane' },
    { assetCode: 'HVAC-002', name: 'Split AC Unit - Server Room', category: 'HVAC', dept: 'IT', loc: 'Server Room', status: 'CRITICAL' as AssetStatus, manufacturer: 'Daikin' },
    { assetCode: 'HVAC-003', name: 'Rooftop AC Unit', category: 'HVAC', dept: 'Facilities', loc: 'Office Block', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Carrier' },
    { assetCode: 'HVAC-004', name: 'Workshop Ventilation Fan', category: 'HVAC', dept: 'Engineering', loc: 'Engineering Workshop', status: 'FAULTY' as AssetStatus, manufacturer: 'Greenheck' },
    
    // Plumbing / Pumps
    { assetCode: 'PMP-001', name: 'Main Water Pump', category: 'Plumbing', dept: 'Facilities', loc: 'Main Building', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Grundfos' },
    { assetCode: 'PMP-002', name: 'Backup Water Pump', category: 'Plumbing', dept: 'Facilities', loc: 'Main Building', status: 'RETIRED' as AssetStatus, manufacturer: 'Grundfos' },
    
    // Electrical
    { assetCode: 'ELEC-001', name: 'Main Distribution Panel', category: 'Electrical', dept: 'Facilities', loc: 'Generator House', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Schneider Electric' },
    { assetCode: 'ELEC-002', name: 'Workshop Sub-panel', category: 'Electrical', dept: 'Engineering', loc: 'Engineering Workshop', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Square D' },
    
    // IT Equipment
    { assetCode: 'SRV-001', name: 'Core Network Server', category: 'IT Equipment', dept: 'IT', loc: 'Server Room', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Dell' },
    { assetCode: 'SRV-002', name: 'Backup Storage Array', category: 'IT Equipment', dept: 'IT', loc: 'Server Room', status: 'UNDER_MAINTENANCE' as AssetStatus, manufacturer: 'NetApp' },
    { assetCode: 'UPS-001', name: '20KVA UPS', category: 'IT Equipment', dept: 'IT', loc: 'Server Room', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'APC' },
    
    // Production
    { assetCode: 'PROD-001', name: 'CNC Milling Machine', category: 'Production Equipment', dept: 'Operations', loc: 'Production Floor', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Haas' },
    { assetCode: 'PROD-002', name: 'Robotic Welding Arm', category: 'Production Equipment', dept: 'Operations', loc: 'Production Floor', status: 'FAULTY' as AssetStatus, manufacturer: 'Kuka' },
    { assetCode: 'PROD-003', name: 'Assembly Conveyor Belt', category: 'Production Equipment', dept: 'Operations', loc: 'Production Floor', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Dorner' },
    { assetCode: 'PROD-004', name: 'Hydraulic Press', category: 'Production Equipment', dept: 'Operations', loc: 'Production Floor', status: 'CRITICAL' as AssetStatus, manufacturer: 'Beckwood' },
    
    // Vehicles
    { assetCode: 'VEH-001', name: 'Electric Forklift 1', category: 'Vehicles', dept: 'Operations', loc: 'Warehouse', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Toyota' },
    { assetCode: 'VEH-002', name: 'Electric Forklift 2', category: 'Vehicles', dept: 'Operations', loc: 'Warehouse', status: 'UNDER_MAINTENANCE' as AssetStatus, manufacturer: 'Toyota' },
    
    // Safety
    { assetCode: 'SAF-001', name: 'Fire Suppression System', category: 'Safety Equipment', dept: 'Facilities', loc: 'Server Room', status: 'OPERATIONAL' as AssetStatus, manufacturer: 'Ansul' },
  ];

  const assets: Record<string, any> = {};
  for (const a of assetsData) {
    const asset = await prisma.asset.upsert({
      where: { tenantId_assetCode: { tenantId, assetCode: a.assetCode } },
      update: {
        name: a.name,
        categoryId: categories[a.category].id,
        departmentId: departments[a.dept].id,
        locationId: locations[a.loc].id,
        status: a.status,
        manufacturer: a.manufacturer,
      },
      create: {
        tenantId,
        assetCode: a.assetCode,
        name: a.name,
        categoryId: categories[a.category].id,
        departmentId: departments[a.dept].id,
        locationId: locations[a.loc].id,
        status: a.status,
        manufacturer: a.manufacturer,
      }
    });
    assets[a.assetCode] = asset;
  }

  return { categories, assets };
}
