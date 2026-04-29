import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Admin123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@blog.com' },
    update: {},
    create: {
      email: 'admin@blog.com',
      fullName: 'Super Admin',
      role: 'ADMIN',
      password,
    },
  });

  console.log('Admin created.');
}

main()
  .catch(e => console.error(e))
  .finally(async () => prisma.$disconnect());
