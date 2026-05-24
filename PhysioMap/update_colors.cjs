const fs = require('fs');
let code = fs.readFileSync('src/constants/PhysioMapConstants.jsx', 'utf8');

const SDG_COLORS = [
  '#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B',
  '#A21942', '#FD6925', '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9',
  '#56C02B', '#00689D', '#19486A', '#e03e52', '#f36d25', '#f99d26', '#f36d25',
  '#8c1543', '#00679e', '#0099cc', '#61bd32', '#14496b', '#806c28', '#f3b71c',
  '#d11241', '#e84c36', '#499f38'
];

const OVERRIDES = {
  'varices': '#FF3B30', 
  'draw_varice': '#FF3B30', 
  'telangiectasia': '#AF52DE', 
  'draw_telangiectasia': '#AF52DE',
  'ulcer_venous': '#FF9500',
  'ulcer_arterial': '#FF9500',
  'ulcer_neuro': '#FF9500',
  'healed_ulcer': '#FFCC99', 
};

let masterToolsStart = code.indexOf('export const MASTER_TOOLS = [');
let masterToolsEnd = code.indexOf('];', masterToolsStart) + 2;
let masterToolsStr = code.substring(masterToolsStart, masterToolsEnd);

let colorIndex = 0;
let usedColors = {}; 

let updatedStr = masterToolsStr.replace(/hex:\s*'([^']+)'/g, (match, oldHex, offset, fullStr) => {
    let beforeStr = fullStr.substring(Math.max(0, offset - 120), offset);
    let afterStr = fullStr.substring(offset, Math.min(fullStr.length, offset + 120));
    
    let catMatch = afterStr.match(/category:\s*'([^']+)'/);
    let idMatch = beforeStr.match(/id:\s*'([^']+)'/);
    
    let category = catMatch ? catMatch[1] : 'unknown';
    let id = idMatch ? idMatch[1] : 'unknown';
    
    if (!usedColors[category]) usedColors[category] = new Set();
    
    let newHex = oldHex;
    
    if (OVERRIDES[id]) {
        newHex = OVERRIDES[id];
    } else {
        let found = false;
        let startIdx = colorIndex;
        while (!found) {
            let candidate = SDG_COLORS[colorIndex % SDG_COLORS.length];
            colorIndex++;
            if (!usedColors[category].has(candidate)) {
                newHex = candidate;
                found = true;
            }
            if (colorIndex - startIdx > 100) {
                 newHex = candidate;
                 found = true;
            }
        }
    }
    
    usedColors[category].add(newHex);
    return "hex: '" + newHex + "'";
});

code = code.substring(0, masterToolsStart) + updatedStr + code.substring(masterToolsEnd);
fs.writeFileSync('src/constants/PhysioMapConstants.jsx', code);
console.log('Colors updated.');
