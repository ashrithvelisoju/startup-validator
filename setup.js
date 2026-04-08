const fs = require('fs');
const path = require('path');

const dirs = [
  'app',
  'app/api',
  'app/api/ideas',
  'app/api/ideas/[id]',
  'app/dashboard',
  'app/ideas',
  'app/ideas/[id]',
  'components',
  'lib',
  'lib/models',
  'public'
];

console.log('Creating directory structure...');

dirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created: ${dir}`);
  } else {
    console.log(`Exists: ${dir}`);
  }
});

console.log('\\nDirectory structure ready!');
