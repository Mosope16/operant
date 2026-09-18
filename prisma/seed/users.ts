import crypto from 'crypto';
import { PrismaClient } from '@prisma/client';

export async function seedUsers(prisma: PrismaClient) {
  // Hash helper
  function hashPassword(password: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const salt = crypto.randomBytes(16).toString('hex');
      crypto.scrypt(password, salt, 64, (err, derivedKey) => {
        if (err) return reject(err);
        resolve(`${salt}:${derivedKey.toString('hex')}`);
      });
    });
  }

  const tenantSlug = 'operant-demo';
  const tenantName = 'Operant Demo Facility';

  const tenant = await prisma.tenant.upsert({
    where: { slug: tenantSlug },
    update: { name: tenantName, isActive: true },
    create: { name: tenantName, slug: tenantSlug, isActive: true },
  });

  const commonPassword = await hashPassword('password123');

  const usersData = [
    {
      email: 'admin@operant.demo',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      employeeId: 'EMP-001',
      role: 'ADMIN' as const,
      status: 'ACTIVE' as const,
      permissions: ['*']
    },
    {
      email: 'manager@operant.demo',
      firstName: 'Marcus',
      lastName: 'Vance',
      employeeId: 'EMP-002',
      role: 'MANAGER' as const,
      status: 'ACTIVE' as const,
      permissions: ['assets:read', 'assets:write', 'work_orders:read', 'work_orders:write', 'planner:read', 'planner:manage', 'team:read', 'inventory:read', 'inventory:write']
    },
    {
      email: 'tech1@operant.demo',
      firstName: 'Alex',
      lastName: 'Rivera',
      employeeId: 'EMP-010',
      role: 'TECHNICIAN' as const,
      status: 'ACTIVE' as const,
      specialization: 'Electrical & Robotics Automation',
      permissions: ['work_orders:read', 'work_orders:write', 'assets:read', 'inventory:read']
    },
    {
      email: 'tech2@operant.demo',
      firstName: 'David',
      lastName: 'Chen',
      employeeId: 'EMP-011',
      role: 'TECHNICIAN' as const,
      status: 'ACTIVE' as const,
      specialization: 'HVAC & Refrigeration Specialist',
      permissions: ['work_orders:read', 'work_orders:write', 'assets:read', 'inventory:read']
    },
    {
      email: 'staff@operant.demo',
      firstName: 'James',
      lastName: 'Wilson',
      employeeId: 'EMP-020',
      role: 'REQUESTER' as const,
      status: 'ACTIVE' as const,
      permissions: ['requests:read', 'requests:create']
    }
  ];

  const users: Record<string, any> = {};

  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: u.email } },
      update: {
        ...u,
      },
      create: {
        tenantId: tenant.id,
        passwordHash: commonPassword,
        emailVerifiedAt: new Date(),
        ...u
      }
    });
    users[u.email] = user;
  }

  // 1 Pending Invitation
  const inviteTokenHash = crypto.createHash('sha256').update('dummy-token-123').digest('hex');
  await prisma.invitation.upsert({
    where: { tokenHash: inviteTokenHash },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'newstaff@example.com',
      role: 'TECHNICIAN',
      tokenHash: inviteTokenHash,
      invitedById: users['admin@operant.demo'].id,
      expiresAt: new Date(Date.now() + 7 * 86400000), // 7 days from now
      status: 'PENDING'
    }
  });

  return { tenant, users };
}
