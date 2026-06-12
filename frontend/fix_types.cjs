const fs = require('fs');
const path = require('path');

const d1 = path.join(__dirname, 'src', 'api');
fs.readdirSync(d1).forEach(f => {
  const p = path.join(d1, f);
  if (!p.endsWith('.ts')) return;
  let c = fs.readFileSync(p, 'utf-8');
  c = c.replace(/location\?: \{ name: string \};\s*/g, '');
  c = c.replace(/subLocation\?: \{ name: string \};\s*/g, '');
  fs.writeFileSync(p, c);
});

const d2 = path.join(__dirname, 'src', 'pages', 'IssueReg');
const pages = ['CctvIssue', 'ComputerIssue', 'NetworkIssue', 'OtherIssue', 'PrinterIssue', 'UpsIssue'];
pages.forEach(p => {
  const file = path.join(d2, p, p + 'Page.tsx');
  if (!fs.existsSync(file)) return;
  let c = fs.readFileSync(file, 'utf-8');
  c = c.replace(/const selectedLoc = .*?;\r?\n/g, '');
  c = c.replace(/const subLocations = .*?;\r?\n/g, '');

  const regex = /<TextField\s+select\s+fullWidth\s+size="small"\s+value=\{form\['subLocation'\] \|\| ''\}\s+onChange=\{\(e\) => setForm\(\(p\) => \(\{ \.\.\.p, subLocation: e\.target\.value \}\)\)\}\s+SelectProps=\{\{ native: true \}\}>\r?\n\s*<option value="">-- Choose Sub-Location --<\/option>\r?\n\s*\{subLocations\.map\(\(s\).*?<\/option>\)\}\r?\n\s*<\/TextField>/g;

  c = c.replace(regex, '<TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form[\'subLocation\'] || \'\'} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />');
  fs.writeFileSync(file, c);
});
console.log('Fixed types and issue pages');
