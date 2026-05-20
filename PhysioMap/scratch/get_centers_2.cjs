const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/MapasMatrix.json', 'utf8'));

const getCenters = (viewKey) => {
    const paths = data[viewKey]?.paths || [];
    const faces = {
        'ANT': { minX: Infinity, maxX: -Infinity },
        'CP': { minX: Infinity, maxX: -Infinity },
        'MED': { minX: Infinity, maxX: -Infinity },
        'LAT': { minX: Infinity, maxX: -Infinity }
    };

    paths.forEach(p => {
        let face = null;
        if (p.id.includes('-ANT-')) face = 'ANT';
        else if (p.id.includes('-CP-')) face = 'CP';
        else if (p.id.includes('-MED-')) face = 'MED';
        else if (p.id.includes('-LAT-')) face = 'LAT';
        
        if (face) {
            // Find all numbers in d string that could be X coordinates
            // A simple approximation: just look at the first M coordinate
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
console.table(getCenters('dashboard-der'));
console.log("IZQUIERDA:");
console.table(getCenters('dashboard-izq'));
