const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.$connect()
  .then(() => {
    console.log('DB Connected successfully');
    prisma.$disconnect();
  })
  .catch(e => {
    console.error('DB Connection Failed:', e.message);
    process.exit(1);
  });
