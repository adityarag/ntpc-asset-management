const fs = require('fs');
const path = require('path');

const controllersDir = path.join(__dirname, 'src', 'controllers');

const files = [
  'computer.controller.ts',
  'printer.controller.ts',
  'network.controller.ts',
  'ups.controller.ts',
  'cctv.controller.ts',
  'other.controller.ts',
  'employee.controller.ts',
  'issue.controller.ts'
];

for (const file of files) {
  const filePath = path.join(controllersDir, file);
  if (!fs.existsSync(filePath)) continue;

  let content = fs.readFileSync(filePath, 'utf-8');

  // 1. Zod schema updates
  content = content.replace(/locationId:\s*z\.string\(\)\.(?:optional|nullable)\(\)(?:\.nullable\(\))?,/g, 
    "location: z.enum(['Plant Area', 'Admin Building', 'Service Building', 'Township']).default('Plant Area'),");
  content = content.replace(/subLocationId:\s*z\.string\(\)\.(?:optional|nullable)\(\)(?:\.nullable\(\))?,/g, 
    "subLocation: z.string().max(100).optional().nullable(),");

  // 2. Query param handling updates
  content = content.replace(/const {([^}]*)locationId([^}]*)} = req\.query/g, "const {$1location$2} = req.query");
  content = content.replace(/\.\.\.\(locationId && { locationId }\),/g, "...(location && { location }),");

  // 3. Prisma queries
  content = content.replace(/include:\s*{\s*location:\s*{\s*select:\s*{\s*name:\s*true\s*}\s*},\s*subLocation:\s*{\s*select:\s*{\s*name:\s*true\s*}\s*}\s*},?/g, "");
  content = content.replace(/include:\s*{\s*location:\s*true,\s*subLocation:\s*true/g, "include: {");

  // Fix empty includes
  content = content.replace(/include:\s*{\s*},?/g, "");

  // 4. Export mapping
  content = content.replace(/location:\s*([a-zA-Z]+)\.location\?\.name/g, "location: $1.location");
  content = content.replace(/subLocation:\s*([a-zA-Z]+)\.subLocation\?\.name/g, "subLocation: $1.subLocation");

  // For issue.controller.ts, it has include: { location: true, subLocation: true, computer: true, ... }
  content = content.replace(/location:\s*true,\s*/g, "");
  content = content.replace(/subLocation:\s*true,\s*/g, "");

  // In getEmployeeById etc
  content = content.replace(/include:\s*{\s*assignments:\s*{\s*where:\s*{\s*status:\s*'ISSUED'\s*},\s*include:\s*{\s*location:\s*true,\s*subLocation:\s*true\s*}\s*}\s*}/g, 
    "include: { assignments: { where: { status: 'ISSUED' } } }");

  fs.writeFileSync(filePath, content, 'utf-8');
}
console.log('Controllers refactored successfully.');
