const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/MapasMatrix.json', 'utf8'));
console.log("vista-pos-mmii-der viewBox:", data['vista-pos-mmii-der']?.viewBox);
console.log("dashboard-der viewBox:", data['dashboard-der']?.viewBox);
