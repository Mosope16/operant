import { PrismaClient } from '@prisma/client';

export async function seedLocations(prisma: PrismaClient, tenantId: string) {
  // 1. Departments
  const departmentsData = [
    { name: 'Engineering', description: 'Systems engineering and automation' },
    { name: 'Facilities', description: 'Building infrastructure and utilities' },
    { name: 'IT', description: 'Information technology and network' },
    { name: 'Operations', description: 'Core plant operations' },
    { name: 'Administration', description: 'Corporate and administrative offices' }
  ];

  const departments: Record<string, any> = {};
  for (const dept of departmentsData) {
    const d = await prisma.department.upsert({
      where: { tenantId_name: { tenantId, name: dept.name } },
      update: { ...dept },
      create: { tenantId, ...dept }
    });
    departments[dept.name] = d;
  }

  // 2. Locations
  const locationsData = [
    { name: 'Main Building', building: 'Building 1', departmentId: departments['Administration'].id },
    { name: 'Engineering Workshop', building: 'Building 2', floor: '1st Floor', departmentId: departments['Engineering'].id },
    { name: 'Generator House', building: 'Utility Annex', departmentId: departments['Facilities'].id },
    { name: 'Server Room', building: 'Building 1', floor: 'Basement', departmentId: departments['IT'].id },
    { name: 'Production Floor', building: 'Building 2', floor: 'Ground', departmentId: departments['Operations'].id },
    { name: 'Warehouse', building: 'Logistics Center', departmentId: departments['Operations'].id },
    { name: 'Office Block', building: 'Building 1', floor: '2nd Floor', departmentId: departments['Administration'].id }
  ];

  const locations: Record<string, any> = {};
  for (const loc of locationsData) {
    const l = await prisma.location.upsert({
      where: { tenantId_name: { tenantId, name: loc.name } },
      update: { ...loc },
      create: { tenantId, ...loc }
    });
    locations[loc.name] = l;
  }

  return { departments, locations };
}
