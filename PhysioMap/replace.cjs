const fs = require('fs');
let code = fs.readFileSync('c:/Users/ellis/OneDrive/Escritorio/MAP_App/PhysioMap/src/ModularBilateralSvgViewer.jsx', 'utf8');

// Replace getDashboardFaceTransform with getBilateralFaceTransform
code = code.replace(/const getDashboardFaceTransform = [\s\S]*?};/m, `const getBilateralFaceTransform = (renderId, pLabel, originalTransform, leg, swipeState) => {
    let face = null;
    if (renderId.includes('-ANT-') || (pLabel || '').includes('ANTERIOR')) face = 'ANT';
    else if (renderId.includes('-CP-') || (pLabel || '').includes('POSTERIOR')) face = 'POS';
    else if (renderId.includes('-MED-') || (pLabel || '').includes('MEDIAL')) face = 'MED';
    else if (renderId.includes('-LAT-') || (pLabel || '').includes('LATERAL')) face = 'LAT';
    else if (renderId.includes('-PLA-') || (pLabel || '').includes('PLANTAR')) face = 'PLA';
    
    if (!face) return originalTransform;

    let oldCenter = 0;
    if (leg === 'DERECHA') {
        if (face === 'ANT') oldCenter = 103.38;
        else if (face === 'POS') oldCenter = 78.95;
        else if (face === 'MED') oldCenter = 48.25;
        else if (face === 'LAT') oldCenter = 22.87;
        else if (face === 'PLA') oldCenter = 28.33;
    } else {
        if (face === 'ANT') oldCenter = 15.64;
        else if (face === 'POS') oldCenter = 40.07;
        else if (face === 'MED') oldCenter = 70.77;
        else if (face === 'LAT') oldCenter = 96.16;
        else if (face === 'PLA') oldCenter = 28.33;
    }

    let newCenter = -1000;
    let offsetY = 0;
    let flipFace = false;

    if (swipeState === 1) { // Frontal
        if (leg === 'DERECHA') {
            if (face === 'MED') newCenter = 15;
            if (face === 'ANT') newCenter = 45;
        } else {
            if (face === 'ANT') newCenter = 75;
            if (face === 'MED') newCenter = 105;
        }
    } else if (swipeState === 2) { // Trasera
        if (leg === 'DERECHA') {
            if (face === 'LAT') { newCenter = 15; flipFace = true; }
            if (face === 'POS') { newCenter = 45; flipFace = true; }
        } else {
            if (face === 'POS') { newCenter = 75; flipFace = true; }
            if (face === 'LAT') { newCenter = 105; flipFace = true; }
        }
    } else if (swipeState === 3) { // Plantar
        if (leg === 'DERECHA') {
            if (face === 'PLA') newCenter = 45;
        } else {
            if (face === 'PLA') newCenter = 75;
        }
    }

    if (newCenter === -1000) return 'scale(0)';

    let addTransform = '';
    
    if (face === 'PLA') {
        let offsetX = newCenter - (oldCenter * 0.44);
        addTransform = \`translate(\${offsetX}, 10) scale(0.44)\`;
    } else {
        if (flipFace) {
            addTransform = \`translate(\${newCenter + oldCenter}, \${offsetY}) scale(-1, 1)\`;
        } else {
            let offsetX = newCenter - oldCenter;
            addTransform = \`translate(\${offsetX}, \${offsetY})\`;
        }
    }

    return originalTransform ? \`\${addTransform} \${originalTransform}\` : addTransform;
};`);

const oldPathLoading = `    const activeLeg = forcedLeg || state.leg;
    
    let exactViewKey = \`vista-\${viewKey}-\${activeLeg}\`.toLowerCase();
    
    // Mapeo de convención antigua a convención corta del MapasMatrix.json
    exactViewKey = exactViewKey
        .replace('-anterior-', '-ant-')
        .replace('-posterior-', '-pos-')
        .replace('-lateral-', '-lat-')
        .replace('-medial-', '-med-')
        .replace('-plantar-', '-pla-')
        .replace('-derecha', '-der')
        .replace('-izquierda', '-izq');
    
    // Si estamos pidiendo la vista principal, mapear a los nuevos dashboards
    if (viewKey === 'todas-las-vistas') {
        exactViewKey = activeLeg === 'DERECHA' ? 'dashboard-der' : 'dashboard-izq';
    } else if (viewKey === 'dx') {
        exactViewKey = activeLeg === 'DERECHA' ? 'vista-dx-derecha' : 'vista-dx-izquierda';
    } else if (viewKey === 'dashboard-dx') {
        exactViewKey = 'dashboard-dx'; // Usar la vista unificada directamente
    }

    const flipX = propFlipX || exactViewKey.includes('-pos-') || exactViewKey.includes('posterior');

    const activeCenters = pathCentersState.view === exactViewKey ? pathCentersState.data : {};
    let mapData = MAPAS_MATRIX[exactViewKey];`;

const newPathLoading = `    const swipeState = state.bilateralSwipeState || 1;
    const activeCenters = {};
    const flipX = false;
    let exactViewKey = 'dashboard-bilateral';`;

code = code.replace(oldPathLoading, newPathLoading);

const oldPathsMemo = `    const pathsData = useMemo(() => {
        if (!mapData || !mapData.paths) return [];
        
        let enhancedPaths = mapData.paths.map(p => {
            const baseView = getBaseViewFromId(p.id, exactViewKey);
            const universalKey = \`\${baseView}_\${normalizeLabelText(p.label).replace(/\\s+/g, '_')}\`;
            return { ...p, universalKey };
        });`;

const newPathsMemo = `    const pathsData = useMemo(() => {
        let enhancedPaths = [];
        
        const loadPaths = (key, leg) => {
            const data = MAPAS_MATRIX[key];
            if (data && data.paths) {
                enhancedPaths.push(...data.paths.map(p => {
                    const baseView = getBaseViewFromId(p.id, key);
                    const universalKey = \`\${baseView}_\${normalizeLabelText(p.label).replace(/\\s+/g, '_')}\`;
                    return { ...p, universalKey, _leg: leg };
                }));
            }
        };

        loadPaths('dashboard-der', 'DERECHA');
        loadPaths('dashboard-izq', 'IZQUIERDA');
        loadPaths('vista-pla-mmii-der', 'DERECHA');
        loadPaths('vista-pla-mmii-izq', 'IZQUIERDA');`;

code = code.replace(oldPathsMemo, newPathsMemo);

code = code.replace('const isTargeted = globalState && globalState[p.universalKey] && globalState[p.universalKey].length > 0;', 
                    'const globalStateLeg = state.globalExamStates ? state.globalExamStates[p._leg] : null;\n                    const isTargeted = globalStateLeg && globalStateLeg[p.universalKey] && globalStateLeg[p.universalKey].length > 0;');
code = code.replace('const val = globalState[p.universalKey];', 'const val = globalStateLeg ? globalStateLeg[p.universalKey] : undefined;');
code = code.replace('const isTargeted = globalState && globalState[p.universalKey]', 'const globalStateLeg = state.globalExamStates ? state.globalExamStates[p._leg] : null;\n                        const isTargeted = globalStateLeg && globalStateLeg[p.universalKey]');

code = code.replace(/getDashboardFaceTransform\(exactViewKey, renderId, p\.label, p\.transform\)/g, 
                    'getBilateralFaceTransform(renderId, p.label, p.transform, p._leg, swipeState)');

code = code.replace(/if \(isTargeted && state\.leg === activeLeg\)/g, 'if (isTargeted)');
code = code.replace(/const globalState = [^\n]*/g, '// const globalState removed');
code = code.replace(/viewBox=\{mapData\?\.viewBox \|\| '0 0 120 400'\}/g, 'viewBox="0 0 120 400"');

fs.writeFileSync('c:/Users/ellis/OneDrive/Escritorio/MAP_App/PhysioMap/src/ModularBilateralSvgViewer.jsx', code);
