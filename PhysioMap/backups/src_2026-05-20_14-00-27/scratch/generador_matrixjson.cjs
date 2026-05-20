const fs = require('fs');
const path = require('path');
const { DOMParser } = require('xmldom');
const svgpath = require('svgpath');

const svgDir = path.join(__dirname, '../../VISTAS SVG');
const outputPath = path.join(__dirname, '../data/MapasMatrix.json');

const files = {
    'ANT': 'mmii-cara-anterior.svg',
    'POS': 'mmii-cara-posterior.svg',
    'MED': 'mmii-cara-medial.svg',
    'LAT': 'mmii-cara-lateral.svg',
    'PLA': 'mmii-cara-plantar.svg'
};

const capas = ['BASE', 'COA', 'COB', 'COC', 'DX'];
const matrix = {};

function initView(viewKey, width, height) {
    if (!matrix[viewKey]) {
        matrix[viewKey] = { paths: [], texts: {}, viewBox: `0 0 ${width} ${height}` };
    } else {
        // Expandir el viewBox si es necesario
        const currentW = parseFloat(matrix[viewKey].viewBox.split(' ')[2]);
        if (width > currentW) {
            matrix[viewKey].viewBox = `0 0 ${width} ${height}`;
        }
    }
}

// Variables para el Dashboard unificado
// El usuario pidió "sobreponer los muslos para que quepan".
// Ancho promedio de las piernas es ~31. Usaremos un offset de 26 para que se solapen un poco.
const dashboardOffset = 26; 

const svgCache = {};

function parseSVG(filePath, caraKey) {
    const content = fs.readFileSync(filePath, 'utf8');
    const doc = new DOMParser().parseFromString(content, 'image/svg+xml');
    
    const svgTag = doc.getElementsByTagName('svg')[0];
    const viewBox = svgTag.getAttribute('viewBox').split(' ');
    const width = parseFloat(viewBox[2]);
    
    const paths = [];
    const pathNodes = doc.getElementsByTagName('path');
    
    // Obtener transform del grupo principal
    let groupTransform = null;
    const gNodes = doc.getElementsByTagName('g');
    if (gNodes.length > 0) {
        groupTransform = gNodes[0].getAttribute('transform');
    }
    
    for (let i = 0; i < pathNodes.length; i++) {
        const node = pathNodes[i];
        let id = node.getAttribute('id');
        let d = node.getAttribute('d');
        let label = node.getAttribute('inkscape:label') || id;
        
        if (!id || !d) continue;

        // Aplicar el transform del grupo usando svgpath
        if (groupTransform) {
            d = svgpath(d).transform(groupTransform).toString();
        }

        // Limpiar el ID original (Ej: MMII-CARA-ANTERIOR-PIE-ORTEJO-2 -> PIE-ORTEJO-2)
        // Algunos pueden llamarse "path492". Si no tienen formato estándar, usamos el label.
        let rawId = id;
        if (rawId.startsWith('path') && node.getAttribute('inkscape:label')) {
            rawId = node.getAttribute('inkscape:label');
        }

        let zona = rawId.replace(new RegExp(`.*CARA-${caraKey}-?`, 'i'), '');
        zona = zona.replace(/mmii-cara-plantar-/i, ''); // Fix para plantar
        zona = zona.toUpperCase().trim();
        
        paths.push({ rawId, zona, d, label, width });
    }
    
    return paths;
}

// 1. Leer todos los SVGs
for (const [caraKey, fileName] of Object.entries(files)) {
    const filePath = path.join(svgDir, fileName);
    if (fs.existsSync(filePath)) {
        svgCache[caraKey] = parseSVG(filePath, caraKey);
    } else {
        console.warn(`No se encontró ${fileName}`);
    }
}

// 2. Construir la Matrix
// Orden visual para el dashboard (espejo para que las caras anteriores queden al centro)
const ordenDashboardIzq = ['ANT', 'POS', 'MED', 'LAT'];
const ordenDashboardDer = ['LAT', 'MED', 'POS', 'ANT'];

// Función helper para agregar un path a una vista
function addPathToView(viewKey, capa, lat, region, cara, zona, d, label, offsetX = 0, baseWidth = 45, baseHeight = 150) {
    const finalWidth = offsetX + baseWidth;
    initView(viewKey, finalWidth, baseHeight);
    const newId = `${capa}-${lat}-${region}-${cara}-${zona}`;
    
    // Aplicar offset en X (para el dashboard)
    let finalD = d;
    if (offsetX !== 0) {
        finalD = svgpath(d).translate(offsetX, 0).toString();
    }
    
    matrix[viewKey].paths.push({
        id: newId,
        d: finalD,
        label: label
    });
}

function processCara(caraKey, paths) {
    paths.forEach(p => {
        let finalD = p.d;
        const latKey = 'DER';

        // Determinar si es PIE o MMII (Asegurarse de que PIERNA no se confunda con PIE)
        const isPie = (p.zona.includes('PIE') && !p.zona.includes('PIERNA')) || caraKey === 'PLA' || p.zona.includes('ORTEJO') || p.zona.includes('METARTACIANA') || p.zona.includes('METATARCIANA') || p.zona.includes('CALCANEO');
        const region = isPie ? 'PIE' : 'MMII';
        
        capas.forEach(capa => {
            // 1. Vistas Individuales Completas (MMII)
            const viewMMII = `vista-${caraKey.toLowerCase()}-mmii-${latKey.toLowerCase()}`;
            addPathToView(viewMMII, capa, latKey, region, caraKey, p.zona, finalD, p.label, 0, p.width, 150);

            // 2. Vistas Aisladas de Pies (Solo si es región PIE)
            if (region === 'PIE') {
                const viewPie = `vista-${caraKey.toLowerCase()}-pie-${latKey.toLowerCase()}`;
                addPathToView(viewPie, capa, latKey, region, caraKey, p.zona, finalD, p.label, 0, p.width, 150);
            }

            // 3. Dashboards Principales (Dashboard DER)
            const dashIndex = ordenDashboardDer.indexOf(caraKey);
            if (dashIndex !== -1) {
                const viewDash = `dashboard-${latKey.toLowerCase()}`;
                let offsetX = dashIndex * dashboardOffset;
                
                // Desplazar POS y ANT 10 píxeles hacia el centro (hacia el eje central del paciente, es decir, sumar a offsetX en la pierna derecha)
                if (caraKey === 'POS' || caraKey === 'ANT') {
                    offsetX += 10;
                }
                
                if (capa === 'DX') {
                    if (caraKey === 'ANT') {
                        // Ponemos la pierna derecha en offsetX=0
                        addPathToView('dashboard-dx', capa, latKey, region, caraKey, p.zona, finalD, p.label, 0, p.width, 150);
                    }
                } else {
                    addPathToView(viewDash, capa, latKey, region, caraKey, p.zona, finalD, p.label, offsetX, p.width, 150);
                }
            }
        });
    });
}

// 1. Ejecutar para Derecha
for (const [caraKey, paths] of Object.entries(svgCache)) {
    processCara(caraKey, paths);
}

// 2. Generar el Lado Izquierdo como un espejo exacto del Derecho
// Esto garantiza que el tamaño, el viewBox y los espacios sean matemáticamente idénticos.
const vistasDerechas = Object.keys(matrix).filter(k => k.endsWith('-der') || k === 'dashboard-dx');

vistasDerechas.forEach(derKey => {
    // Si es dashboard-dx, solo copiamos los trazos derechos, los espejamos y los sumamos a la misma vista
    if (derKey === 'dashboard-dx') {
        const viewBoxW = 150; // Ancho fijo suficiente para ambas piernas en DX
        matrix['dashboard-dx'].viewBox = `0 0 ${viewBoxW} 150`;
        
        const trazosDerechos = [...matrix['dashboard-dx'].paths];
        trazosDerechos.forEach(p => {
            const leftId = p.id.replace('-DER-', '-IZQ-');
            // Espejar y desplazar hacia la derecha para que queden lado a lado
            const leftD = svgpath(p.d).scale(-1, 1).translate(45 + dashboardOffset + 15, 0).toString();
            matrix['dashboard-dx'].paths.push({
                id: leftId,
                d: leftD,
                label: p.label
            });
        });
        return;
    }

    const izqKey = derKey.replace('-der', '-izq');
    const derView = matrix[derKey];
    
    // Obtener el ancho exacto del viewBox derecho
    const viewBoxW = parseFloat(derView.viewBox.split(' ')[2]);
    
    initView(izqKey, viewBoxW, 150);
    
    derView.paths.forEach(p => {
        const leftId = p.id.replace('-DER-', '-IZQ-');
        // Espejar matemáticamente usando el ancho exacto del lienzo
        const leftD = svgpath(p.d).scale(-1, 1).translate(viewBoxW, 0).toString();
        matrix[izqKey].paths.push({
            id: leftId,
            d: leftD,
            label: p.label
        });
    });
});

// Guardar el nuevo JSON
fs.writeFileSync(outputPath, JSON.stringify(matrix, null, 2), 'utf8');
console.log(`¡Compilación exitosa! MapasMatrix.json generado con ${Object.keys(matrix).length} vistas.`);
