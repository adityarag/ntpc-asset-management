const fs = require('fs');
const path = require('path');
const d2 = path.join(__dirname, 'src', 'pages', 'IssueReg');
const pages = ['CctvIssue', 'ComputerIssue', 'NetworkIssue', 'OtherIssue', 'PrinterIssue', 'UpsIssue'];

pages.forEach(p => {
  const file = path.join(d2, p, p + 'Page.tsx');
  if (!fs.existsSync(file)) return;
  let c = fs.readFileSync(file, 'utf-8');
  
  c = c.replace(/<TextField select fullWidth size="small" value=\{form\['subLocation'\] \|\| ''\} onChange=\{\(e\) => setForm\(\(p\) => \(\{ \.\.\.p, subLocation: e\.target\.value \}\)\)\} SelectProps=\{\{ native: true \}\}>.*?<\/TextField>/gs, 
    '<TextField fullWidth size="small" placeholder="Enter Sub-Location" value={form["subLocation"] || ""} onChange={(e) => setForm((p) => ({ ...p, subLocation: e.target.value }))} />');
    
  fs.writeFileSync(file, c);
});
console.log('Fixed subLocation');
