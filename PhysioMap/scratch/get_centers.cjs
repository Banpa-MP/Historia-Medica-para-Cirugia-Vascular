const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/MapasMatrix.json', 'utf8'));

const getCenters = (viewKey) => {
    const paths = data[viewKey]?.paths || [];
    const faces = ['-ANT-', '-CP-', '-MED-', '-LAT-'];
    const bounds = {};
    faces.forEach(f => bounds[f] = { minX: Infinity, maxX: -Infinity });

    paths.forEach(p => {
        // extract face from id
        faces.forEach(f => {
            if (p.id.includes(f)) {
                // To get real bounds we'd need getBBox, but we can look at the raw 'd' string 
                // for a quick approximation, or the 'transform' translate.
                const match = p.transform?.match(/translate\(([^,]+),/);
                if (match) {
                    const x = parseFloat(match[1]);
                    if (x < bounds[f].minX) bounds[f].minX = x;
                    if (x > bounds[f].maxX) bounds[f].maxX = x;
                }
            }
        });
    });
    return bounds;
};

console.log("DERECHA:", getCenters('dashboard-der'));
console.log("IZQUIERDA:", getCenters('dashboard-izq'));
