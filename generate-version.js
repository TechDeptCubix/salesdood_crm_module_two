const fs = require('fs');
const path = require('path');
const packageJson = require('./package.json');

// This targets your public directory. 
// When you run your build, this file gets moved into your IIS output folder automatically.
const outputPath = path.join(__dirname, 'public', 'version.json');

const versionData = {
    version: packageJson.version,
    buildTime: new Date().toISOString()
};

fs.writeFileSync(outputPath, JSON.stringify(versionData, null, 2));
console.log(`\x1b[32m%s\x1b[0m`, `📄 version.json successfully generated with v${packageJson.version}`);