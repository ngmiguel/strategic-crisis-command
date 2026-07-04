import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Commander123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@scop.io' },
    update: {},
    create: {
      email: 'admin@scop.io',
      passwordHash,
      firstName: 'System',
      lastName: 'Admin',
      role: UserRole.ADMIN,
    },
  });

  const commander = await prisma.user.upsert({
    where: { email: 'commander@scop.io' },
    update: {},
    create: {
      email: 'commander@scop.io',
      passwordHash,
      firstName: 'Alex',
      lastName: 'Mercer',
      role: UserRole.COMMANDER,
    },
  });

  const resources = await Promise.all([
    prisma.resource.create({
      data: {
        name: 'Medical Unit Alpha',
        type: 'MEDICAL',
        quantity: 10,
        maxQuantity: 20,
        unitCost: 5000,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Emergency Vehicles',
        type: 'VEHICLE',
        quantity: 15,
        maxQuantity: 30,
        unitCost: 25000,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'IT Security Team',
        type: 'PERSONNEL',
        quantity: 8,
        maxQuantity: 15,
        unitCost: 8000,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Emergency Budget',
        type: 'FINANCIAL',
        quantity: 1000000,
        maxQuantity: 5000000,
        unitCost: 1,
      },
    }),
    prisma.resource.create({
      data: {
        name: 'Communication Equipment',
        type: 'TECHNOLOGY',
        quantity: 50,
        maxQuantity: 100,
        unitCost: 2000,
      },
    }),
    prisma.resource.create({
      data: { name: 'Supply Kits', type: 'SUPPLY', quantity: 200, maxQuantity: 500, unitCost: 150 },
    }),
  ]);

  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: 'Alpha Response',
        specialty: 'Emergency Response',
        capacity: 10,
        efficiency: 0.95,
      },
    }),
    prisma.team.create({
      data: { name: 'Cyber Defense', specialty: 'Cybersecurity', capacity: 6, efficiency: 0.9 },
    }),
    prisma.team.create({
      data: { name: 'Logistics Bravo', specialty: 'Supply Chain', capacity: 8, efficiency: 0.85 },
    }),
    prisma.team.create({
      data: {
        name: 'Medical Corps',
        specialty: 'Medical Emergency',
        capacity: 12,
        efficiency: 0.92,
      },
    }),
  ]);

  console.log('Seed completed:', {
    admin: admin.email,
    commander: commander.email,
    resources: resources.length,
    teams: teams.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
