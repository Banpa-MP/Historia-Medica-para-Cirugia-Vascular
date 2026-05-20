const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/MapasMatrix.json', 'utf8'));

const getCentersByLabel = (viewKey) => {
    const paths = data[viewKey]?.paths || [];
    const faces = {
        'ANT': { minX: Infinity, maxX: -Infinity },
        'POS': { minX: Infinity, maxX: -Infinity },
        'MED': { minX: Infinity, maxX: -Infinity },
        'LAT': { minX: Infinity, maxX: -Infinity }
    };

    paths.forEach(p => {
        let face = null;
        if (p.label.includes('ANTERIOR')) face = 'ANT';
        else if (p.label.includes('POSTERIOR')) face = 'POS';
        else if (p.label.includes('MEDIAL')) face = 'MED';
        else if (p.label.includes('LATERAL')) face = 'LAT';
        
        if (face) {
            const match = p.d.match(/M\s*([\d.-]+)[\s,]+([\d.-]+)/i);
            if (match) {
                const x = parseFloat(match[1]);
                if (x < faces[face].minX) faces[face].minX = x;
                if (x > faces[face].maxX) faces[face].maxX = x;
            }
        }
    });

    const centers = {};
    for (let f in faces) {
        if (faces[f].minX !== Infinity) {
            centers[f] = {
                minX: faces[f].minX,
                maxX: faces[f].maxX,
                center: (faces[f].minX + faces[f].maxX) / 2
            };
        }
    }
    return centers;
};

console.log("DERECHA:");
console.table(getCentersByLabel('dashboard-der'));
console.log("IZQUIERDA:");
console.table(getCentersByLabel('dashboard-izq'));
