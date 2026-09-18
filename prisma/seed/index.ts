import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

import { seedUsers } from './users';
import { seedLocations } from './locations';
import { seedAssets } from './assets';
import { seedMaintenance } from './maintenance';
import { seedWorkOrders } from './work-orders';
import { seedInventory } from './inventory';
import { seedSystem } from './system';

// Setup database client matching project configuration
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
export const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting Operant CMMS demo database seeding...\n');

  try {
    const { tenant, users } = await seedUsers(prisma);
    const { departments, locations } = await seedLocations(prisma, tenant.id);
    const { categories, assets } = await seedAssets(prisma, tenant.id, departments, locations);
    const { plans, requests } = await seedMaintenance(prisma, tenant.id, users, assets);
    const { workOrders } = await seedWorkOrders(prisma, tenant.id, users, assets, requests);
    await seedInventory(prisma, tenant.id, workOrders);
    await seedSystem(prisma, tenant.id, users);

    console.log('\n✅ Seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
