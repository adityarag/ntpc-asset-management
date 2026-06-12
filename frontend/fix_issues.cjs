const fs = require('fs');
const path = require('path');

const d = path.join(__dirname, 'src', 'pages', 'IssueReg');
const pages = ['CctvIssue', 'ComputerIssue', 'NetworkIssue', 'OtherIssue', 'PrinterIssue', 'UpsIssue'];

pages.forEach(p => {
  const file = path.join(d, p, p + 'Page.tsx');
  if (!fs.existsSync(file)) return;
  let c = fs.readFileSync(file, 'utf-8');

  // Remove import
  c = c.replace(/import \{ useGetLocationsQuery \} from '.*?';\r?\n/, '');

  // Remove hooks
  c = c.replace(/const \{ data: locData \} = useGetLocationsQuery\(\);\r?\n/, '');
  c = c.replace(/const locations = locData\?\.data \|\| \[\];\r?\n/, '');

  // Remove derived state
  c = c.replace(/const selectedLoc = locations\.find.*?\r?\n/, '');
  c = c.replace(/const subLocations = selectedLoc\?\.subLocations.*?\r?\n/, '');

  // Replace mapping for locations
  const hardcodedLocations = `{[{value:'PLANT_AREA',label:'Plant Area'},{value:'ADMIN_BUILDING',label:'Admin Building'},{value:'SERVICE_BUILDING',label:'Service Building'},{value:'TOWNSHIP',label:'Township'}].map(l => <option key={l.value} value={l.value}>{l.label}</option>)}`;
  c = c.replace(/\{locations\.map\(\(l\).*?\{l\.name\}<\/option>\)\}/g, hardcodedLocations);

  // Replace sublocation logic
  c = c.replace(/onChange=\{\(e\) => setForm\(\(p\) => \(\{ \.\.\.p, location: e\.target\.value, subLocation: '' \}\)\)\}/g, 
                "onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}");

  // Replace subLocation select with text field
  const subLocRegex = /<TextField select fullWidth size="small" value=\{form\['subLocation'\] \|\| ''\} onChange=\{\(e\) => setForm\(\(p\) => \(\{ \.\.\.p, subLocation: e\.target\.value \}\)\)\} SelectProps=\{\{ native: true \}\}>\r?\n\s*<option value="">-- Choose Sub-Location --<\/option>\r?\n\s*\{subLocations\.map\(\(s\).*?<\/option>\)\}\r?\n\s*<\/TextField>/g;
  
  c = c.replace(subLocRegex, '<TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form[\'subLocation\'] || \'\'} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />');

  fs.writeFileSync(file, c);
});
console.log('Fixed Issue Pages');
