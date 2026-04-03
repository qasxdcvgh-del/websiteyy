const fs = require('fs');
const path = require('path');

const controllersDir = path.join(__dirname, 'src', 'controllers');
if(!fs.existsSync(controllersDir)) {
  console.log('No controllers dir');
  process.exit(1);
}

const files = fs.readdirSync(controllersDir).filter(f => f.endsWith('.js'));

files.forEach(file => {
  const fp = path.join(controllersDir, file);
  let text = fs.readFileSync(fp, 'utf8');
  
  // Replace { status: 'success', data: ... } with { success: true, data: ... }
  text = text.replace(/status:\s*['"]success['"]/g, 'success: true');
  
  // Custom replacements for payment controllers explicitly sending message without success
  text = text.replace(/res\.status\((400|500|401|403|404)\)\.json\(\{\s*message:/g, 'res.status($1).json({ success: false, message:');

  fs.writeFileSync(fp, text);
});
console.log('done');
