import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create default admin user
  const hashedPassword = await bcrypt.hash('NTPC@2024', 12);
  
  const admin = await prisma.user.upsert({
    where: { username: 'ntpc' },
    update: {},
    create: {
      username: 'ntpc',
      password: hashedPassword,
      fullName: 'NTPC Administrator',
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log(`✅ Admin user created: ${admin.username}`);

  console.log('✅ Database seeded successfully!');
  console.log('');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Login Credentials:');
  console.log('  Username: ntpc');
  console.log('  Password: NTPC@2024');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
