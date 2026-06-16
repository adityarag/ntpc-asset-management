const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const history = await prisma.assetHistory.create({
    data: {
      assetType: 'COMPUTER',
      action: 'ISSUED',
      actionDate: new Date(), // Simulating the exact fix
      performedBy: 'ntpc',
    }
  });
  console.log("SUCCESS: History record created.");
  console.log("ID:", history.id);
  console.log("Server Exact Timestamp (UTC):", history.actionDate.toISOString());
  console.log("Local Time:", history.actionDate.toLocaleString());
  
  // Verify persistence by immediately fetching it back
  const fetched = await prisma.assetHistory.findUnique({ where: { id: history.id } });
  console.log("VERIFIED FROM DB:", fetched.actionDate.toISOString());
}
main().catch(console.error).finally(() => prisma.$disconnect());
