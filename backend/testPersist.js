const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const comp = await prisma.computer.create({
    data: {
      serialNumber: "TEST-12345",
      status: "AVAILABLE",
      computerType: "DESKTOP",
      location: "PLANT_AREA"
    }
  });
  console.log("Created:", comp.id);
  const comps = await prisma.computer.findMany();
  console.log("Total computers in DB:", comps.length);
}

main().then(() => prisma.$disconnect()).catch(e => { console.error(e); prisma.$disconnect(); });
