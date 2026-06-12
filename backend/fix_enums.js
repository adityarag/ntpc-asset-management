const fs = require('fs');
const path = require('path');

const controllersDir = path.join(__dirname, 'src', 'controllers');

fs.readdirSync(controllersDir).forEach(f => {
  const p = path.join(controllersDir, f);
  if (!fs.statSync(p).isFile()) return;
  let c = fs.readFileSync(p, 'utf-8');
  c = c.replace(/'Plant Area'/g, "'PLANT_AREA'");
  c = c.replace(/'Admin Building'/g, "'ADMIN_BUILDING'");
  c = c.replace(/'Service Building'/g, "'SERVICE_BUILDING'");
  c = c.replace(/'Township'/g, "'TOWNSHIP'");
  c = c.replace(/include:\s*{\s*location:\s*true\s*}/g, '');
  c = c.replace(/location:\s*true,\s*/g, '');
  
  // also fix issue.controller.ts lingering include
  c = c.replace(/include:\s*{\s*location:\s*{\s*select:\s*{\s*name:\s*true\s*}\s*}\s*},?/g, '');
  
  fs.writeFileSync(p, c);
});
console.log('Fixed Enums');
