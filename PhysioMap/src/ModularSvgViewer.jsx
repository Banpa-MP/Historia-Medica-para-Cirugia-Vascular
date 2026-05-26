import React, { useEffect, useRef, useState, useMemo, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
console.log("=== PHYSIOMAP MODULAR SVG VIEWER LOADED (V3.1) ===");
import { THEME, PUNTOS_ANATOMICOS, normalizeLabelText, TOOLS_MAP, SSR_TOOLS, OTROS_TOOLS } from './constants/PhysioMapConstants';
import MAPAS_MATRIX from './data/MapasMatrix.json';


// Utilidad para extraer la cara a partir de nuestro ID semántico (ej: COA-LDCAMMIIMTM -> CA -> ANTERIOR)
function getBaseViewFromId(id, exactViewKey) {
    if (id && id.length >= 8) {
        const cara = id.substring(6, 8);
        if (cara === 'CA') return 'ANTERIOR';
        if (cara === 'CP') return 'POSTERIOR';
        if (cara === 'CL') return 'LATERAL';
        if (cara === 'CM') return 'MEDIAL';
    }
    // Fallback
    if (exactViewKey.includes('anterior')) return 'ANTERIOR';
    if (exactViewKey.includes('posterior')) return 'POSTERIOR';
    if (exactViewKey.includes('lateral')) return 'LATERAL';
    if (exactViewKey.includes('medial')) return 'MEDIAL';
    return '';
}

const getDashboardFaceTransform = (exactViewKey, renderId, pLabel, originalTransform) => {
    if (exactViewKey !== 'dashboard-der' && exactViewKey !== 'dashboard-izq') return originalTransform;
    
    let face = null;
    if (renderId.includes('-ANT-') || (pLabel || '').includes('ANTERIOR')) face = 'ANT';
    else if (renderId.includes('-CP-') || (pLabel || '').includes('POSTERIOR')) face = 'POS';
    else if (renderId.includes('-MED-') || (pLabel || '').includes('MEDIAL')) face = 'MED';
    else if (renderId.includes('-LAT-') || (pLabel || '').includes('LATERAL')) face = 'LAT';
    
    if (!face) return originalTransform;

    let offsetX = 0;
    let offsetY = 0;
    let flipFace = false;
    let oldCenter = 0;
    let newCenter = 0;

    if (exactViewKey === 'dashboard-der') {
        if (face === 'ANT') { oldCenter = 103.38; newCenter = 70.95; offsetY = 21; }
        else if (face === 'POS') { oldCenter = 78.95; newCenter = 21.87; flipFace = true; offsetY = -13; } // Bajada 10px adicionales (-23 a -13)
        else if (face === 'MED') { oldCenter = 48.25; newCenter = 43.25; offsetY = -5; } // Bajada 1px más (-6 a -5)
        else if (face === 'LAT') { oldCenter = 22.87; newCenter = 98.38; flipFace = true; offsetY = -16; } // Subida 1px adicional (-15 a -16)
    } else {
        if (face === 'ANT') { oldCenter = 15.64; newCenter = 48.07; offsetY = 21; }
        else if (face === 'POS') { oldCenter = 40.07; newCenter = 97.16; flipFace = true; offsetY = -13; } // Bajada 10px adicionales (-23 a -13)
        else if (face === 'MED') { oldCenter = 70.77; newCenter = 75.77; offsetY = -5; } // Bajada 1px más (-6 a -5)
        else if (face === 'LAT') { oldCenter = 96.16; newCenter = 20.64; flipFace = true; offsetY = -16; } // Subida 1px adicional (-15 a -16)
    }

    let addTransform = '';
    if (flipFace) {
        addTransform = `translate(${newCenter + oldCenter}, ${offsetY}) scale(-1, 1)`;
    } else {
        offsetX = newCenter - oldCenter;
        if (Math.abs(offsetX) > 0.01 || Math.abs(offsetY) > 0.01) {
            addTransform = `translate(${offsetX}, ${offsetY})`;
        }
    }

    if (!addTransform) return originalTransform;
    return originalTransform ? `${addTransform} ${originalTransform}` : addTransform;
};

export const ModularSvgViewerCore = ({ viewKey, state, actions, THEME, DynamicPointLayer, MASTER_TOOLS, isMobile, onRegionClick, forcedLeg, dashboardLayer, flipX: propFlipX, visibleTools }) => {
    const svgRef = useRef(null);
    const pressTimerRef = useRef(null);
    const [pathCentersState, setPathCentersState] = useState({ view: null, data: {} });
    const [magnifierData, setMagnifierData] = useState(null);

    // Determinar la capa activa si no es provista
    let activeLayer = dashboardLayer;
    if (activeLayer === undefined) {
        const activePage = state.activePage;
        if (activePage === 1) {
            activeLayer = 'COA';
        } else if (activePage === 2) {
            activeLayer = 'COB';
        } else if (activePage === 3) {
            activeLayer = 'COC';
        } else if (activePage === 4) {
            activeLayer = 'COB';
        } else {
            activeLayer = null;
        }
    }

    // Helper para obtener colores de herramientas
    const getToolColor = (toolId) => {
        if (!toolId || !MASTER_TOOLS) return null;
        const tool = MASTER_TOOLS.find(t => t.id === toolId);
        return tool ? tool.hex : null;
    };

    // 1. Obtener la data matriz
    const activeLeg = forcedLeg || state.leg;
    
    let exactViewKey = `vista-${viewKey}-${activeLeg}`.toLowerCase();
    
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

    const flipX = propFlipX !== undefined ? propFlipX : (exactViewKey.includes('-pos-') || exactViewKey.includes('posterior'));

    // Se elimina la restricción de vista estricta para resolver el problema de renderizado en vistas dinámicas.
    const activeCenters = pathCentersState.data || {};
    let mapData = MAPAS_MATRIX[exactViewKey];

    // --- CONSTRUCTOR DE VISTAS BILATERALES DINÁMICAS ---
    if (viewKey === 'bilateral-swipe-1') {
        exactViewKey = 'bilateral-swipe-1'; // Override para evitar errores en otras funciones
        const antData = MAPAS_MATRIX['multicara-ant-der-izq'];
        const medData = MAPAS_MATRIX['multicara-med-der-izq'];
        if (antData && medData) {
            // Orden: Medial Derecha | Anterior Derecha | Anterior Izquierda | Medial Izquierda
            // Distancia matemática corregida para que el espacio visual sea uniforme (distancia corta)
            const medDer = medData.paths.filter(p => p.id.includes('-DER-')).map(p => ({ ...p, transform: `translate(-7, 19)` }));
            const antDer = antData.paths.filter(p => p.id.includes('-DER-')).map(p => ({ ...p, transform: `translate(27, -25)` }));
            const antIzq = antData.paths.filter(p => p.id.includes('-IZQ-')).map(p => ({ ...p, transform: `translate(51, -25)` }));
            const medIzq = medData.paths.filter(p => p.id.includes('-IZQ-')).map(p => ({ ...p, transform: `translate(71, 19)` }));

            mapData = {
                viewBox: "-11 -35 131 220", 
                paths: [ ...medDer, ...medIzq, ...antDer, ...antIzq ]
            };
        }
    } else if (viewKey === 'bilateral-swipe-2') {
        exactViewKey = 'bilateral-swipe-2';
        const latData = MAPAS_MATRIX['multicara-lat-der-izq'];
        const posData = MAPAS_MATRIX['multicara-pos-der-izq'];
        if (latData && posData) {
            // Orden: Lateral Derecha | Posterior Derecha | Posterior Izquierda | Lateral Izquierda
            // Distancia matemática corregida basada en los centros nativos de cada vector SVG
            const latDer = latData.paths.filter(p => p.id.includes('-DER-')).map(p => ({ ...p, transform: `translate(-7, 19)` }));
            const posDer = posData.paths.filter(p => p.id.includes('-DER-')).map(p => ({ ...p, transform: `translate(25, -25)` }));
            const posIzq = posData.paths.filter(p => p.id.includes('-IZQ-')).map(p => ({ ...p, transform: `translate(51, -25)` }));
            const latIzq = latData.paths.filter(p => p.id.includes('-IZQ-')).map(p => ({ ...p, transform: `translate(71, 19)` }));

            mapData = {
                viewBox: "-11 -35 131 220",
                paths: [ ...latDer, ...posDer, ...posIzq, ...latIzq ]
            };
        }
    } else if (viewKey === 'bilateral-swipe-3') {
        exactViewKey = 'bilateral-swipe-3';
        const plaData = MAPAS_MATRIX['multicara-pla-der-izq'];
        if (plaData) {
            const plaDer = plaData.paths.filter(p => p.id.includes('-DER-')).map(p => ({ ...p, transform: `translate(30, 0)` }));
            const plaIzq = plaData.paths.filter(p => p.id.includes('-IZQ-')).map(p => ({ ...p, transform: `translate(60, 0)` }));

            mapData = {
                viewBox: "10 0 100 130",
                paths: [ ...plaDer, ...plaIzq ]
            };
        }
    }

    // 2. Extender mapData con universalKeys para optimizar y Ordenar por Z-Index
    const pathsData = useMemo(() => {
        if (!mapData || !mapData.paths) return [];
        
        let enhancedPaths = mapData.paths.map(p => {
            const baseView = getBaseViewFromId(p.id, exactViewKey);
            const universalKey = `${baseView}_${normalizeLabelText(p.label).replace(/\s+/g, '_')}`;
            return { ...p, universalKey };
        });

        // Filtrar por capa activa para evitar solapamientos y clicks incorrectos
        if (activeLayer) {
            enhancedPaths = enhancedPaths.filter(p => p.id.startsWith(activeLayer + '-') || p.id.startsWith('BASE-'));
        } else {
            if (exactViewKey.includes('dx')) {
                enhancedPaths = enhancedPaths.filter(p => p.id.startsWith('DX-') || p.id.startsWith('BASE-'));
            } else {
                enhancedPaths = enhancedPaths.filter(p => p.id.startsWith('COA-') || p.id.startsWith('BASE-') || p.id.startsWith('DX-'));
            }
        }

        const faceOrder = { 'CL': 1, 'MD': 2, 'CP': 3, 'CA': 4 };
        const copyOrder = { 'COC': 1, 'COB': 2, 'COA': 3, 'VMP': 3, 'ORI': 3, 'SIN': 4 };

        return enhancedPaths.sort((a, b) => {
            const prefixA = a.id.substring(0, 3);
            const faceA = a.id.substring(6, 8);
            
            const prefixB = b.id.substring(0, 3);
            const faceB = b.id.substring(6, 8);

            const scoreFaceA = faceOrder[faceA] || 0;
            const scoreFaceB = faceOrder[faceB] || 0;
            
            if (scoreFaceA !== scoreFaceB) {
                return scoreFaceA - scoreFaceB;
            }

            const scoreCopyA = copyOrder[prefixA] || 0;
            const scoreCopyB = copyOrder[prefixB] || 0;
            
            return scoreCopyA - scoreCopyB;
        });
    }, [mapData, exactViewKey, activeLayer]);

    // 3. Determinar targets activos globales
    const activeTargetIds = useMemo(() => {
        if (!state.activeElement) return [];
        if (state.activeElement.targetIds) return state.activeElement.targetIds;
        return [state.activeElement.id];
    }, [state.activeElement]);

    // Calcular grupos dinámicos para COA, COB, COC, COD y DX (Franjas)
    const coaGroupColors = useMemo(() => {
        const groups = {};
        pathsData.forEach(p => {
            if (p.id.startsWith('BASE-') || p.id.startsWith('ORI-')) return;
            const isThighKnee = (p.label||'').toUpperCase().includes('MUSLO') || (p.label||'').toUpperCase().includes('RODILLA');
            const groupKey = isThighKnee ? 'THIGH_KNEE' : 'LEG_FOOT';
            
            const parts = p.id.split('-');
            if (parts.length < 5) return;
            const baseView = `${parts[0]}-${parts[1]}-${parts[2]}-${parts[3]}`; // Ej: COA-DER-MMII-ANT, COB-DER-MMII-ANT
            const groupIdentifier = `${baseView}_${groupKey}`;

            if (!groups[groupIdentifier]) groups[groupIdentifier] = new Set();
            
            Object.keys(state.examStates || {}).forEach(k => {
                if (k.startsWith(p.id)) {
                    const nodeState = state.examStates[k];
                    let allTools = [
                        ...(Array.isArray(nodeState.piel) ? nodeState.piel : []),
                        ...(Array.isArray(nodeState.lesion) ? nodeState.lesion : []),
                        ...(Array.isArray(nodeState.pulso) ? nodeState.pulso : []),
                        ...(Array.isArray(nodeState.intervencion) ? nodeState.intervencion : []),
                        ...(Array.isArray(nodeState.sintoma) ? nodeState.sintoma : [])
                    ];

                    allTools = allTools.filter(toolId => {
                        if (!state.toolFilter || state.toolFilter === 'ssr') return true;
                        return visibleTools && visibleTools.includes(toolId);
                    });

                    allTools.forEach(toolId => {
                        const color = getToolColor(toolId);
                        if (color) groups[groupIdentifier].add(color);
                    });
                }
            });
        });
        return groups;
    }, [pathsData, state.examStates, MASTER_TOOLS, visibleTools, state.toolFilter]);

    // Calcular colisiones/densidad para COB (Miniaturización)
    const cobDensity = useMemo(() => {
        const density = {};
        pathsData.filter(p => p.id.startsWith('COB-')).forEach(p => {
            const isThigh = (p.label||'').toUpperCase().includes('MUSLO');
            const isLeg = (p.label||'').toUpperCase().includes('PIERNA');
            const groupKey = isThigh ? 'THIGH' : (isLeg ? 'LEG' : p.id); 
            
            const parts = p.id.split('-');
            if (parts.length < 5) return;
            const baseView = `${parts[0]}-${parts[1]}-${parts[2]}-${parts[3]}`; // Ej: COB-DER-MMII-ANT
            const groupIdentifier = `${baseView}_${groupKey}`;

            if (!density[groupIdentifier]) density[groupIdentifier] = 0;
            
            Object.keys(state.examStates || {}).forEach(k => {
                // Solo contamos si es el mismo id base y sus _2, _3
                if (k.startsWith(p.id)) density[groupIdentifier]++;
            });
        });
        return density;
    }, [pathsData, state.examStates]);
    const RECALC_VERSION = 4; // Incrementar esto fuerza el recalculo de hitboxes en hot-reload
    // 4. Calcular el centro matemático PERFECTO de cada path (Resuelve el problema de los íconos desplazados)
    useEffect(() => {
        if (!svgRef.current || pathsData.length === 0) return;
        
        let attempts = 0;
        let timer;
        
        const computeCenters = () => {
            if (!svgRef.current) return;
            const svgElement = svgRef.current;
            const paths = svgElement.querySelectorAll('path.anatomical-path');
            const newCenters = {};
            const pt = svgElement.createSVGPoint();
            let missing = false;
            let diag = { paths: paths.length, ok: 0, noKey: 0, zeroRect: 0, errs: 0 };

            paths.forEach(path => {
                const id = path.getAttribute('id');
                const universalKey = path.dataset.universalkey;
                const label = path.dataset.label;
                if (!id || !universalKey) {
                    diag.noKey++;
                    return;
                }
                
                try {
                    const rect = path.getBoundingClientRect();
                    if (rect.width === 0 && rect.height === 0) {
                        missing = true;
                        diag.zeroRect++;
                        return;
                    }
                    
                    // Centro en coordenadas de pantalla
                    pt.x = rect.left + rect.width / 2;
                    pt.y = rect.top + rect.height / 2;
                    
                    // Convertir a coordenadas absolutas del viewBox SVG
                    const screenCTM = svgElement.getScreenCTM();
                    if (screenCTM) {
                        const svgP = pt.matrixTransform(screenCTM.inverse());
                        
                        const ptTop = svgElement.createSVGPoint();
                        ptTop.x = pt.x;
                        ptTop.y = rect.top;
                        const svgTop = ptTop.matrixTransform(screenCTM.inverse());
                        const svgHeight = Math.abs(svgP.y - svgTop.y) * 2;
                        
                        newCenters[id] = {
                            x: svgP.x,
                            y: svgP.y,
                            height: svgHeight,
                            label: label,
                            masterId: universalKey
                        };
                        diag.ok++;
                    } else {
                        diag.errs++;
                    }
                } catch (e) {
                    console.error("Error calculando bounding box de", id, e);
                    diag.errs++;
                }
            });

            if (exactViewKey === 'bilateral-swipe-1') {
                if (typeof window !== 'undefined') window.DEBUG_DOTS = diag;
            }

            // Si el DOM aún no se pinta en móviles (width/height 0), reintentar
            if (missing && attempts < 10) {
                attempts++;
                timer = setTimeout(computeCenters, 150);
                return;
            }

            // =========================================================================
            // POST-PROCESAMIENTO: ALINEACIÓN VERTICAL Y AJUSTES QUIRÚRGICOS
            // =========================================================================
            // Alinear exactamente Muslo, Rodilla y Pierna para que sigan una línea
            // vertical recta basada en el Tobillo. NO se toca el Pie.
            
            // 1. [ELIMINADO] Alineación vertical estricta (reemplazada por interpolación universal)

            // 3.0 Ajustes Masivos para el Pie (Cara Lateral)
            // Centro del pie (PTM, PTP, PTD): 2px hacia adentro. 
            // Dedos/Metatarsos (PO, 1O-5O, 1CM-5CM): 2px hacia afuera.
            const pieAdjustmentsLateral = {};
            
            const centroPie = ['PTM', 'PTP'];
            const dedosPie = ['PTD', 'PO', '1O', '2O', '3O', '4O', '5O', '1MT', '2MT', '3MT', '4MT', '5MT'];

            // Pierna Derecha Lateral (Adentro es +X, Afuera es -X)
            centroPie.forEach(z => pieAdjustmentsLateral[`LDCLMMII${z}`] = { dx: 2 });
            dedosPie.forEach(z => pieAdjustmentsLateral[`LDCLMMII${z}`] = { dx: -2 });

            // Pierna Izquierda Lateral (Adentro es -X, Afuera es +X)
            centroPie.forEach(z => pieAdjustmentsLateral[`LICLMMII${z}`] = { dx: -2 });
            dedosPie.forEach(z => pieAdjustmentsLateral[`LICLMMII${z}`] = { dx: 2 });

            Object.keys(newCenters).forEach(id => {
                const baseId = id.replace(/^(COA-|COB-|COC-|COD-|DX-|SIN-|ORI-|VMP-)/, '');
                if (pieAdjustmentsLateral[baseId]) {
                    newCenters[id].x += pieAdjustmentsLateral[baseId].dx;
                }
            });

            // 3. Ajustes Quirúrgicos Finos
            // Correcciones manuales para casos donde la línea recta interfiere con bordes.
            const surgicalAdjustments = {
                // --- VISTA ANTERIOR (CA) ---
                'COA-LDCAMMIIMTP': { dx: -6 }, 'COA-LICAMMIIMTP': { dx: 6 },
                'COB-LDCAMMIIMTP': { dx: -6 }, 'COB-LICAMMIIMTP': { dx: 6 },
                'COC-LDCAMMIIMTP': { dx: -7 }, 'COC-LICAMMIIMTP': { dx: 7 }, // Histórico

                'COA-LDCAMMIIROD': { dx: -3 }, 'COA-LICAMMIIROD': { dx: 3 },
                'COC-LDCAMMIIROD': { dx: -2 }, 'COC-LICAMMIIROD': { dx: 2 },

                // --- VISTA POSTERIOR (CP) ---
                'COB-LDCPMMIIMTP': { dx: -9 }, 'COB-LICPMMIIMTP': { dx: 9 },
                'COC-LDCPMMIIMTP': { dx: -10 }, 'COC-LICPMMIIMTP': { dx: 10 }, // Histórico
                'VMP-LDCPMMIIMTP': { dx: -11 }, 'VMP-LICPMMIIMTP': { dx: 11 },

                'COC-LDCPMMIIROD': { dx: -2 }, 'COC-LICPMMIIROD': { dx: 2 },
                'VMP-LDCPMMIIROD': { dx: -3 }, 'VMP-LICPMMIIROD': { dx: 3 },

                // --- VISTA MEDIAL (MD) ---
                'COA-LDCMMMIIMTP': { dx: -6 }, 'COA-LICMMMIIMTP': { dx: 6 },
                'COB-LDCMMMIIMTP': { dx: -6 }, 'COB-LICMMMIIMTP': { dx: 6 },
                'COC-LDCMMMIIMTP': { dx: -9 }, 'COC-LICMMMIIMTP': { dx: 9 }, // Histórico
                'VMP-LDCMMMIIMTP': { dx: -11 }, 'VMP-LICMMMIIMTP': { dx: 11 },

                'COA-LDCMMMIIROD': { dx: -3 }, 'COA-LICMMMIIROD': { dx: 3 },
                'COC-LDCMMMIIROD': { dx: -2 }, 'COC-LICMMMIIROD': { dx: 2 },
                'VMP-LDCMMMIIROD': { dx: -1 }, 'VMP-LICMMMIIROD': { dx: 1 },

                // --- VISTA LATERAL (CL) ---
                'COA-LDCLMMIIMTP': { dx: -6 }, 'COA-LICLMMIIMTP': { dx: 6 },
                'COB-LDCLMMIIMTP': { dx: -6 }, 'COB-LICLMMIIMTP': { dx: 6 },
                'COC-LDCLMMIIMTP': { dx: -11 }, 'COC-LICLMMIIMTP': { dx: 11 }, // Histórico
                'VMP-LDCLMMIIMTP': { dx: -9 }, 'VMP-LICLMMIIMTP': { dx: 9 },

                'COA-LDCLMMIIROD': { dx: -3 }, 'COA-LICLMMIIROD': { dx: 3 },
                'COB-LDCLMMIIROD': { dx: -2 }, 'COB-LICLMMIIROD': { dx: 2 }, // Histórico
                'COC-LDCLMMIIROD': { dx: -2 }, 'COC-LICLMMIIROD': { dx: 2 },
                'COD-LDCLMMIIROD': { dx: -2 }, 'COD-LICLMMIIROD': { dx: 2 },
                'VMP-LDCLMMIIROD': { dx: -4 }, 'VMP-LICLMMIIROD': { dx: 4 },
                
                'VMP-LDCLMMIIPTP': { dx: -2 }, 'VMP-LICLMMIIPTP': { dx: 2 },
            };

            Object.keys(surgicalAdjustments).forEach(targetId => {
                if (newCenters[targetId]) {
                    if (surgicalAdjustments[targetId].dx) newCenters[targetId].x += surgicalAdjustments[targetId].dx;
                    if (surgicalAdjustments[targetId].dy) newCenters[targetId].y += surgicalAdjustments[targetId].dy;
                }
            });

            // 4. [ELIMINADO] Interpolación Lineal para suavizar curvas (Reemplazado por Universal)

            // 4.5 Ajustes Quirúrgicos Finos para Anclajes de Dos Segmentos (Medial y Lateral)
            // Aplicamos desplazamientos al Tobillo (TOB) ANTES de la interpolación.
            // (La Rodilla "ROD" se queda en su lugar por instrucción del usuario para servir de pivote natural).
            const twoSegmentAnchorsAdjustments = {
                // Vista Medial: Tobillo (TOB) -> Hacia adentro 1px
                'COA-LDCMMMIITOB': { dx: 1 }, // Derecha Medial: hacia adentro es (+X)
                'COB-LDCMMMIITOB': { dx: 1 },
                'COC-LDCMMMIITOB': { dx: 1 },
                'COD-LDCMMMIITOB': { dx: 1 },
                'VMP-LDCMMMIITOB': { dx: 1 },

                'COA-LICMMMIITOB': { dx: -1 }, // Izquierda Medial: hacia adentro es (-X)
                'COB-LICMMMIITOB': { dx: -1 },
                'COC-LICMMMIITOB': { dx: -1 },
                'COD-LICMMMIITOB': { dx: -1 },
                'VMP-LICMMMIITOB': { dx: -1 },

                // Vista Lateral: Tobillo (TOB) -> Hacia adentro 1px
                'COA-LDCLMMIITOB': { dx: 1 }, // Derecha Lateral: hacia adentro es (+X)
                'COB-LDCLMMIITOB': { dx: 1 },
                'COC-LDCLMMIITOB': { dx: 1 },
                'DX-LDCLMMIITOB': { dx: 1 },
                'VMP-LDCLMMIITOB': { dx: 1 },

                'COA-LICLMMIITOB': { dx: -1 }, // Izquierda Lateral: hacia adentro es (-X)
                'COB-LICLMMIITOB': { dx: -1 },
                'COC-LICLMMIITOB': { dx: -1 },
                'DX-LICLMMIITOB': { dx: -1 },
                'VMP-LICLMMIITOB': { dx: -1 },
            };

            Object.keys(twoSegmentAnchorsAdjustments).forEach(targetId => {
                if (newCenters[targetId]) {
                    if (twoSegmentAnchorsAdjustments[targetId].dx) newCenters[targetId].x += twoSegmentAnchorsAdjustments[targetId].dx;
                    if (twoSegmentAnchorsAdjustments[targetId].dy) newCenters[targetId].y += twoSegmentAnchorsAdjustments[targetId].dy;
                }
            });

            // 4.6 Interpolación de Dos Segmentos (Universal para todas las caras)
            // Se trazan dos líneas rectas independientes que se unen en la Rodilla (ROD).
            const groupsTwoSegments = [
                // Cara Anterior (CA)
                'COA-LDCAMMII', 'COA-LICAMMII',
                'COB-LDCAMMII', 'COB-LICAMMII',
                'COC-LDCAMMII', 'COC-LICAMMII',
                'DX-LDCAMMII', 'DX-LICAMMII',
                'VMP-LDCAMMII', 'VMP-LICAMMII',
                
                // Cara Posterior (CP)
                'COA-LDCPMMII', 'COA-LICPMMII',
                'COB-LDCPMMII', 'COB-LICPMMII',
                'COC-LDCPMMII', 'COC-LICPMMII',
                'DX-LDCPMMII', 'DX-LICPMMII',
                'VMP-LDCPMMII', 'VMP-LICPMMII',

                // Cara Medial (CM)
                'COA-LDCMMMII', 'COA-LICMMMII',
                'COB-LDCMMMII', 'COB-LICMMMII',
                'COC-LDCMMMII', 'COC-LICMMMII',
                'DX-LDCMMMII', 'DX-LICMMMII',
                'VMP-LDCMMMII', 'VMP-LICMMMII',
                
                // Cara Lateral (CL)
                'COA-LDCLMMII', 'COA-LICLMMII',
                'COB-LDCLMMII', 'COB-LICLMMII',
                'COC-LDCLMMII', 'COC-LICLMMII',
                'DX-LDCLMMII', 'DX-LICLMMII',
                'VMP-LDCLMMII', 'VMP-LICLMMII'
            ];

            groupsTwoSegments.forEach(groupKey => {
                const idMtp = `${groupKey}MTP`;
                const idRod = `${groupKey}ROD`;
                const idTob = `${groupKey}TOB`;

                // Segmento 1: Muslo (MTP -> ROD). Alinea MTM y MTD.
                if (newCenters[idMtp] && newCenters[idRod]) {
                    const x1 = newCenters[idMtp].x;
                    const y1 = newCenters[idMtp].y;
                    const x2 = newCenters[idRod].x;
                    const y2 = newCenters[idRod].y;

                    if (y2 !== y1) {
                        ['MTM', 'MTD'].forEach(zona => {
                            const targetId = `${groupKey}${zona}`;
                            if (newCenters[targetId]) {
                                const yP = newCenters[targetId].y;
                                const t = (yP - y1) / (y2 - y1);
                                newCenters[targetId].x = x1 + t * (x2 - x1);
                            }
                        });
                    }
                }

                // Segmento 2: Pierna (ROD -> TOB). Alinea PITP, PITM y PITD.
                if (newCenters[idRod] && newCenters[idTob]) {
                    const x1 = newCenters[idRod].x;
                    const y1 = newCenters[idRod].y;
                    const x2 = newCenters[idTob].x;
                    const y2 = newCenters[idTob].y;

                    if (y2 !== y1) {
                        ['PITP', 'PITM', 'PITD'].forEach(zona => {
                            const targetId = `${groupKey}${zona}`;
                            if (newCenters[targetId]) {
                                const yP = newCenters[targetId].y;
                                const t = (yP - y1) / (y2 - y1);
                                newCenters[targetId].x = x1 + t * (x2 - x1);
                            }
                        });
                    }
                }
            });

            // 5. Paralelismo para Copia C (Cara Anterior y Posterior)
            // Calculamos la distancia horizontal entre la Copia B y la Copia C en la zona MTP.
            // Luego, aplicamos esa misma distancia a las zonas MTM y MTD de la Copia C respecto a la B,
            // asegurando que la línea de la Copia C sea una paralela perfecta de la Copia B.
            // Hacemos lo mismo para SIN (Síntomas) basándonos en la distancia de COC a COB.
            const groupsC = [
                { b: 'COB-LDCAMMII', c: 'COC-LDCAMMII', s: 'DX-LDCAMMII' }, // Anterior Derecha
                { b: 'COB-LICAMMII', c: 'COC-LICAMMII', s: 'DX-LICAMMII' }, // Anterior Izquierda
                { b: 'COB-LDCPMMII', c: 'COC-LDCPMMII', s: 'DX-LDCPMMII' }, // Posterior Derecha
                { b: 'COB-LICPMMII', c: 'COC-LICPMMII', s: 'DX-LICPMMII' }  // Posterior Izquierda
            ];

            groupsC.forEach(pair => {
                const bMtp = `${pair.b}MTP`;
                const cMtp = `${pair.c}MTP`;
                const sMtp = pair.s ? `${pair.s}MTP` : null;
                
                if (newCenters[bMtp] && newCenters[cMtp]) {
                    const dist = newCenters[cMtp].x - newCenters[bMtp].x; // Diferencia de X
                    
                    ['MTM', 'MTD'].forEach(zona => {
                        const bZone = `${pair.b}${zona}`;
                        const cZone = `${pair.c}${zona}`;
                        const sZone = pair.s ? `${pair.s}${zona}` : null;
                        
                        if (newCenters[bZone] && newCenters[cZone]) {
                            newCenters[cZone].x = newCenters[bZone].x + dist;
                        }
                        
                        if (sZone && newCenters[cZone] && newCenters[sZone]) {
                            newCenters[sZone].x = newCenters[cZone].x + dist; // SIN is parallel to COC
                        }
                    });
                }
            });
            // =========================================================================

            setPathCentersState({ view: exactViewKey, data: newCenters });
        }; // Fin de computeCenters

        // Iniciar cálculo
        timer = setTimeout(computeCenters, 50);
        return () => clearTimeout(timer);
    }, [pathsData, flipX, exactViewKey, RECALC_VERSION]);

    // 5. Lógica de clics semánticos ultra-rápida (Data-driven)
    const handlePointerDown = (e, p, isDragSelect = false) => {
        if (state.activeDrawingTool) return;
        e.stopPropagation();
        
        if (onRegionClick) {
            onRegionClick(p.id, p.label, e.target);
            return;
        }

        const isOriginal = p.id.startsWith('ORI');
        const isCopiaA = p.id.startsWith('COA');
        const isCopiaB = p.id.startsWith('COB');
        const isCopiaC = p.id.startsWith('COC');

        // Solo lectura en PC para originales
        if (!isMobile && isOriginal) return;

        let targetIds = [p.id];
        let semanticNombre = p.label;

        // Búsqueda rápida por agrupación semántica
        if (isCopiaA || isCopiaB || isCopiaC) {
            targetIds = [p.id];
            semanticNombre = p.label || p.id;
        }

        // Si el usuario mantiene Shift presionado, o estamos arrastrando (isDragSelect) o en modo multiSelect
        if (e.shiftKey || state.isMultiSelectMode || isDragSelect) {
            if (!state.isMultiSelectMode && actions.setIsMultiSelectMode) {
                actions.setIsMultiSelectMode(true);
            }
            if (state.activeElement && state.activeElement.targetIds) {
                if (state.activeElement.targetIds.includes(p.id)) {
                    if (!isDragSelect) {
                        targetIds = state.activeElement.targetIds.filter(t => t !== p.id);
                    } else {
                        targetIds = state.activeElement.targetIds; // No remover al arrastrar
                    }
                } else {
                    targetIds = [...state.activeElement.targetIds, p.id];
                }
                semanticNombre = `Zonas Seleccionadas (${targetIds.length})`;
                if (targetIds.length === 0) {
                    actions.setActiveElement(null);
                    return;
                }
            }
        }

        // Cálculo de proximidad: Encontrar el punto gris más cercano al clic real
        let nearestId = p.id;
        const svgElement = svgRef.current;
        if (svgElement && targetIds.length > 0) {
            try {
                const pt = svgElement.createSVGPoint();
                // Soportar tanto eventos de mouse como táctiles
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                pt.x = clientX;
                pt.y = clientY;
                
                const screenCTM = svgElement.getScreenCTM();
                if (screenCTM) {
                    const svgP = pt.matrixTransform(screenCTM.inverse());
                    let minDist = Infinity;
                    
                    targetIds.forEach(id => {
                        const center = activeCenters[id];
                        if (center) {
                            const dist = Math.hypot(center.x - svgP.x, center.y - svgP.y);
                            if (dist < minDist) {
                                minDist = dist;
                                nearestId = id;
                            }
                        }
                    });
                }
            } catch (err) {
                console.warn("Error calculando proximidad de punto:", err);
            }
        }

        // Aseguramos que leg coincida con activeLeg antes de setear el elemento para que pinte en el leg correcto
        if (state.leg !== activeLeg && actions.setLeg) {
            actions.setLeg(activeLeg);
        }

        actions.setActiveElement({ 
            id: nearestId, 
            nombre: semanticNombre, 
            tipo: 'region', 
            view: exactViewKey, 
            targetIds: targetIds 
        });
        
        // Habilitar automáticamente el panel de herramientas al seleccionar una región
        if (actions.setLeftPanelMode) {
            actions.setLeftPanelMode('tools');
        }

        // Timer para Efecto Lupa (Long-Press de 400ms)
        if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
        
        // Determinar si hay algo que mostrar en la lupa para este grupo
        const hasFindings = Object.keys(state.examStates || {}).some(k => targetIds.some(tid => k.startsWith(tid)));
        
        if (hasFindings && !isCopiaA) { // No mostramos lupa en COA (franjas)
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            pressTimerRef.current = setTimeout(() => {
                // Obtener todos los diagnósticos reales de este grupo
                const tools = [];
                Object.keys(state.examStates || {}).forEach(k => {
                    if (targetIds.some(tid => k.startsWith(tid))) {
                        const tId = state.examStates[k].baseId;
                        if (tId && MASTER_TOOLS) {
                            const tDef = MASTER_TOOLS.find(t => t.id === tId);
                            if (tDef) tools.push({ ...tDef, key: k });
                        }
                    }
                });
                
                if (tools.length > 0) {
                    setMagnifierData({ 
                        center: { x: clientX, y: clientY },
                        tools: tools,
                        nombre: semanticNombre
                    });
                }
            }, 400);
        }

        if (!state.isMobilePanelOpen && actions.setIsMobilePanelOpen) {
            actions.setIsMobilePanelOpen(true);
        }
    };

    // Función para cancelar la lupa
    const cancelMagnifier = () => {
        if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
        if (magnifierData) setMagnifierData(null);
    };

    // Lógica de Pincel Mágico (Desktop)
    const handlePointerEnter = (e, p) => {
        if (e.buttons !== 1) return; // Solo si está arrastrando con clic izquierdo
        if (state.activeDrawingTool) return;
        
        if (state.activeElement && state.activeElement.targetIds && !state.activeElement.targetIds.includes(p.id)) {
            actions.setActiveElement(prev => ({
                ...prev,
                targetIds: [...prev.targetIds, p.id],
                nombre: `Zonas Seleccionadas (${prev.targetIds.length + 1})`
            }));
        }
    };

    // Lógica de Pincel Mágico (Mobile Touch)
    const handleTouchMove = (e) => {
        if (state.activeDrawingTool) return;
        
        const touch = e.touches[0];
        const elem = document.elementFromPoint(touch.clientX, touch.clientY);
        if (elem && elem.tagName === 'path' && elem.classList.contains('anatomical-path')) {
            const id = elem.getAttribute('id');
            const label = elem.getAttribute('data-label');
            if (id && state.activeElement && state.activeElement.targetIds && !state.activeElement.targetIds.includes(id)) {
                 actions.setActiveElement(prev => {
                     // Prevenir actualizaciones redundantes si ya lo tiene
                     if (prev.targetIds.includes(id)) return prev;
                     return {
                         ...prev,
                         targetIds: [...prev.targetIds, id],
                         nombre: `Zonas Seleccionadas (${prev.targetIds.length + 1})`
                     };
                 });
            }
        }
    };

    const [dynamicViewBox, setDynamicViewBox] = useState(null);

    useLayoutEffect(() => {
        const isFootView = exactViewKey.includes('-pie');
        const isCodLegCrop = activeLayer === 'COD' && exactViewKey.includes('anterior-mmii') && state.currentDetailedView !== 'multicara';

        if ((isFootView || isCodLegCrop) && svgRef.current) {
            try {
                const paths = svgRef.current.querySelectorAll('path');
                if (paths.length > 0) {
                    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
                    paths.forEach(p => {
                        const bbox = p.getBBox();
                        if (bbox.width > 0 && bbox.height > 0) {
                            if (bbox.x < minX) minX = bbox.x;
                            if (bbox.y < minY) minY = bbox.y;
                            if (bbox.x + bbox.width > maxX) maxX = bbox.x + bbox.width;
                            if (bbox.y + bbox.height > maxY) maxY = bbox.y + bbox.height;
                        }
                    });
                    if (minX < Infinity) {
                        const paddingX = isFootView ? 2 : 5;
                        const paddingY = isFootView ? 4 : 5;
                        setDynamicViewBox(`${minX - paddingX} ${minY - paddingY} ${maxX - minX + (paddingX * 2)} ${maxY - minY + (paddingY * 2)}`);
                    }
                }
            } catch (e) {
                console.error("Error auto-cropping SVG:", e);
            }
        } else {
            setDynamicViewBox(null);
        }
    }, [activeLayer, exactViewKey, mapData]);

    if (!mapData) {
        return (
            <div className="w-full h-full flex items-center justify-center text-red-500 font-bold">
                Vista no encontrada: {exactViewKey}
            </div>
        );
    }

    const currentVB = dynamicViewBox || mapData.viewBox;
    const vbParts = currentVB ? currentVB.split(' ') : ['0', '0', '0', '0'];
    let vbMinX = parseFloat(vbParts[0]) || 0;
    let vbMinY = parseFloat(vbParts[1]) || 0;
    let viewBoxWidth = parseFloat(vbParts[2]) || 0;
    let viewBoxHeight = parseFloat(vbParts[3]) || 0;

    const isMulticara = state.currentDetailedView?.startsWith('multicara');
    if (isMulticara && viewBoxWidth > 0 && viewBoxWidth < 56.670273) {
        const diff = 56.670273 - viewBoxWidth;
        vbMinX -= diff / 2;
        viewBoxWidth = 56.670273;
    }

    const mirrorTranslateX = (2 * vbMinX) + viewBoxWidth;

    // Desplazamiento de cámara para eliminar el "cielo vacío" sin romper el Aspect Ratio
    // Mantenemos viewBoxHeight intacto para que no se generen bandas de letterboxing.
    if (!dynamicViewBox && viewBoxHeight === 150) {
        let cameraShift = 0; // Desplazamiento base
        
        if (exactViewKey.includes('-ant-') || exactViewKey.includes('-pos-')) {
            cameraShift = 3; // Reducido para bajar las piernas anterior/posterior unos 10px visuales
        } else {
            cameraShift = 2; // Medial y Lateral quedan intactos
        }
        
        vbMinY += cameraShift;
    }

    if (isMulticara) {
        const scaleFactor = viewKey === 'plantar-mmii' ? 0.48 : 1.2;
        const oldW = viewBoxWidth;
        const oldH = viewBoxHeight;
        
        viewBoxWidth = oldW / scaleFactor;
        viewBoxHeight = oldH / scaleFactor;
        
        vbMinX += (oldW - viewBoxWidth) / 2;
        vbMinY += (oldH - viewBoxHeight) / 2;
    }

    const finalViewBox = `${vbMinX} ${vbMinY} ${viewBoxWidth} ${viewBoxHeight}`;
    let verticalShift = 0;
    let horizontalShift = 0;
    if (isMulticara) {
        if (activeLeg === 'DERECHA') {
            if (viewKey === 'medial-mmii') {
                verticalShift = 29;
                horizontalShift = 10;
            } else if (viewKey === 'lateral-mmii') {
                verticalShift = 29;
                horizontalShift = -7;
            } else if (viewKey === 'anterior-mmii') {
                verticalShift = -32;
                horizontalShift = -1;
            } else if (viewKey === 'posterior-mmii') {
                verticalShift = -32;
                horizontalShift = 0;
            } else if (viewKey === 'plantar-mmii') {
                verticalShift = 328;
                horizontalShift = -177;
            }
        } else {
            // activeLeg === 'IZQUIERDA'
            if (viewKey === 'medial-mmii') {
                verticalShift = 25;
                horizontalShift = -10;
            } else if (viewKey === 'lateral-mmii') {
                verticalShift = 25;
                horizontalShift = 7;
            } else if (viewKey === 'anterior-mmii') {
                verticalShift = -38;
                horizontalShift = 1;
            } else if (viewKey === 'posterior-mmii') {
                verticalShift = -26;
                horizontalShift = 0;
            } else if (viewKey === 'plantar-mmii') {
                verticalShift = 328;
                horizontalShift = 177;
            }
        }
    }
    const pathsTransform = (verticalShift !== 0 || horizontalShift !== 0)
        ? (flipX && viewBoxWidth ? `translate(${mirrorTranslateX + horizontalShift}, ${verticalShift}) scale(-1, 1)` : `translate(${horizontalShift}, ${verticalShift})`)
        : (flipX && viewBoxWidth ? `translate(${mirrorTranslateX}, 0) scale(-1, 1)` : '');
    console.log("DEBUG MULTICARA SHIFT:", { viewKey, currentDetailedView: state.currentDetailedView, verticalShift, horizontalShift, pathsTransform });

    return (
        <div className="relative w-full h-full flex items-center justify-center">
            <style>
                {`
                .active-anatomical-region {
                    fill: rgba(255, 255, 255, 0.4) !important;
                    stroke: none !important;
                    z-index: 10;
                }
                .hover-anatomical-region:not(.active-anatomical-region):hover {
                    fill: rgba(255, 255, 255, 0.2) !important;
                    stroke: none !important;
                }
                .magnifier-overlay {
                    animation: popIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                }
                @keyframes popIn {
                    0% { opacity: 0; transform: scale(0.5) translate(-50%, -50%); }
                    100% { opacity: 1; transform: scale(1) translate(-50%, -50%); }
                }
                `}
            </style>
            <svg 
                ref={svgRef}
                viewBox={finalViewBox} 
                className="w-full h-full drop-shadow-2xl z-0"
                preserveAspectRatio="xMidYMid meet"
                onTouchMove={handleTouchMove}
                style={{ filter: 'drop-shadow(0px 15px 25px rgba(0,0,0,0.5))', overflow: 'visible' }}
            >
                {/* Calcula el ancho dinámico del viewBox actual para el espejado SVG */}
                <defs>
                                {Object.entries(coaGroupColors).map(([groupIdentifier, colorsSet]) => {
                        if (colorsSet.size < 2) return null;
                        const colors = Array.from(colorsSet);
                        const patternId = `pattern-${groupIdentifier}-${colors.join('-').replace(/#/g, '')}`;
                        
                        // Generar stops para franjas nítidas
                        const stops = [];
                        const step = 100 / colors.length;
                        colors.forEach((color, i) => {
                            // Usar color hexadecimal y stopOpacity en lugar de rgba para SVG estricto
                            stops.push(<stop key={`start-${i}`} offset={`${i * step}%`} stopColor={color} stopOpacity={0.6} />);
                            stops.push(<stop key={`end-${i}`} offset={`${(i + 1) * step}%`} stopColor={color} stopOpacity={0.6} />);
                        });

                        return (
                            <linearGradient 
                                key={patternId} 
                                id={patternId} 
                                x1="0" y1="0" x2="30" y2="30" 
                                gradientUnits="userSpaceOnUse" 
                                spreadMethod="repeat"
                            >
                                {stops}
                            </linearGradient>
                        );
                    })}
                </defs>
                <g transform={pathsTransform}>
                {pathsData.map((p, index) => {
                    const isTargeted = activeTargetIds.includes(p.id);
                    
                    let fill = p.fill || '#202020';
                    if (fill === '#1c1c1c' || fill === '#1a1a1a') fill = '#202020';
                    
                    const idUpperPath = p.id.toUpperCase();
                    if (idUpperPath.includes('UNA') || idUpperPath.includes('UÑA')) {
                        fill = '#888888'; // Gris claro para distinguir la uña del dedo
                    }
                    
                    let fillOpacity = 1;

                    let renderId = p.id;
                    if (renderId.startsWith('VMP-') && dashboardLayer) {
                        renderId = `${dashboardLayer}-${p.id.substring(4)}`;
                    }
                    
                    // Aplicar Franjas de Color para COA, COB, COC, COD y DX
                    const isMulticaraActive = (viewKey === 'todas-las-vistas') || (state.currentDetailedView?.startsWith('multicara'));
                    const showStripes = isMulticaraActive;
                    if (showStripes && (renderId.startsWith('COA-') || renderId.startsWith('COB-') || renderId.startsWith('COC-') || renderId.startsWith('COD-') || renderId.startsWith('DX-'))) {
                        const isThighKnee = (p.label||'').toUpperCase().includes('MUSLO') || (p.label||'').toUpperCase().includes('RODILLA');
                        const groupKey = isThighKnee ? 'THIGH_KNEE' : 'LEG_FOOT';
                        const parts = renderId.split('-');
                        const baseView = parts.length >= 4 ? `${parts[0]}-${parts[1]}-${parts[2]}-${parts[3]}` : renderId;
                        const groupIdentifier = `${baseView}_${groupKey}`;
                        
                        const groupColors = coaGroupColors[groupIdentifier];
                        if (groupColors && groupColors.size > 0) {
                            if (groupColors.size === 1) {
                                // Extraer el color hex original
                                const colorHex = Array.from(groupColors)[0];
                                fill = colorHex;
                            } else {
                                const patternId = `pattern-${groupIdentifier}-${Array.from(groupColors).join('-').replace(/#/g, '')}`;
                                fill = `url(#${patternId})`;
                            }
                        }
                    }
                    
                    let className = 'anatomical-path hover-anatomical-region transition-all duration-500';
                    
                    if (isTargeted && state.leg === activeLeg) {
                        const isCoaOrSin = renderId.startsWith('COA-') || renderId.startsWith('COB-') || renderId.startsWith('COC-') || renderId.startsWith('COD-') || renderId.startsWith('DX-');
                        const parts = renderId.split('-');
                        const baseView = parts.length >= 4 ? `${parts[0]}-${parts[1]}-${parts[2]}-${parts[3]}` : renderId;
                        const groupKey = `${baseView}_${(p.label||'').toUpperCase().includes('MUSLO')||(p.label||'').toUpperCase().includes('RODILLA')?'THIGH_KNEE':'LEG_FOOT'}`;
                        if (!isCoaOrSin || !showStripes || !coaGroupColors[groupKey]?.size) {
                            fill = 'rgba(255, 255, 255, 0.4)'; // Blanco sutil para selección
                            fillOpacity = 1; 
                        }
                        className += ' active-anatomical-region';
                    }

                    const finalTransform = getDashboardFaceTransform(exactViewKey, renderId, p.label, p.transform);

                    return (
                        <path 
                            key={`${p.id}-${index}`}
                            id={`${p.id}-${index}`}
                            d={p.d}
                            transform={finalTransform}
                            fill={fill}
                            fillOpacity={fillOpacity}
                            style={{ cursor: 'pointer', stroke: 'none' }}
                            className={className}
                            data-universalkey={p.universalKey}
                            data-label={p.label}
                            onPointerDown={(e) => handlePointerDown(e, p)}
                            onClick={(e) => e.stopPropagation()}
                            onPointerUp={cancelMagnifier}
                            onPointerLeave={cancelMagnifier}
                            onPointerEnter={(e) => {
                                if (e.buttons === 1 && !state.activeDrawingTool) {
                                    handlePointerDown(e, p, true); // Pincel Mágico: añadir a selección al arrastrar
                                } else {
                                    handlePointerEnter(e, p);
                                }
                            }}
                            onMouseEnter={() => {
                                if (e.buttons !== 1) {
                                    actions.setHoveredElement && actions.setHoveredElement({ element: p });
                                }
                            }}
                            onMouseLeave={() => actions.setHoveredElement && actions.setHoveredElement(null)}
                        />
                    );
                })}
                </g>
                {/* Puntos Ancla Anatómicos Permanentes */}
                {Object.entries(activeCenters).map(([id, originalCenter]) => {
                    const center = { ...originalCenter };
                    // El formato de p.id es: COA-DER-PIE-ANT-ZONA o BASE-DER-MMII-ANT-ZONA
                    // Y el 'id' del DOM es p.id + '-' + index, así que lo usaremos para parsear correctamente.
                    const idPartsForParsing = id.split('-');
                    
                    const idUpper = id.toUpperCase();

                    let regionReal = '';
                    let caraReal = '';
                    let zonaReal = '';

                    // Tratar de parsear el formato nuevo (ej: COA-DER-PIE-ANT-ORTEJO-2-12)
                    if (idPartsForParsing.length >= 6 && (idPartsForParsing[2] === 'PIE' || idPartsForParsing[2] === 'MMII')) {
                        regionReal = idPartsForParsing[2];
                        caraReal = idPartsForParsing[3];
                        zonaReal = idPartsForParsing.slice(4, -1).join('-'); // Todo lo demás es la zona (excluyendo el index final)
                    } else {
                        // Tratar de parsear el formato antiguo (ej: VMP-LDCLMMIIPTP)
                        const legacyParts = id.split('MMII');
                        if (legacyParts.length > 1) {
                            regionReal = 'MMII';
                            zonaReal = legacyParts[1];
                            const vistaCara = legacyParts[0];
                            if (vistaCara.endsWith('CA')) caraReal = 'ANT';
                            else if (vistaCara.endsWith('CP')) caraReal = 'POS';
                            else if (vistaCara.endsWith('CM')) caraReal = 'MED';
                            else if (vistaCara.endsWith('CL')) caraReal = 'LAT';
                        } else if (id.includes('PIE')) {
                            regionReal = 'PIE';
                            // Intento rudimentario para legado de pie
                            zonaReal = id; 
                        }
                    }

                    if (regionReal === 'PIE') {
                        // Reglas estrictas para el PIE: Ocultar TODOS los puntos excepto los indicados
                        let keepPoint = false;
                        const zUp = zonaReal.toUpperCase();
                        const labelUpper = (center.label || '').toUpperCase();
                        
                        if (caraReal === 'ANT') {
                            // Mostrar solo la Cabeza Metatarsiana 3
                            if (zUp.includes('METATARCIANA-3')) {
                                keepPoint = true;
                            }
                        } else if (caraReal === 'POS') {
                            // Mostrar solo el calcáneo (talón)
                            if (zUp.includes('CALCANEO')) {
                                keepPoint = true;
                            }
                        } else if (caraReal === 'MED') {
                            // Mostrar solo el dorso proximal
                            if (zUp.includes('DORSO-TERCIO-PROXIMAL')) {
                                keepPoint = true;
                            }
                        } else if (caraReal === 'LAT') {
                            // Mostrar solo el dorso medio
                            if (zUp.includes('DORSO-TERCIO-MEDIO')) {
                                keepPoint = true;
                            }
                        } else if (caraReal === 'PLA') {
                            // Mostrar solo el Arco Plantar en la vista plantar
                            if (zUp.includes('ARCO-PLANTAR')) {
                                keepPoint = true;
                            }
                        }

                        if (!keepPoint) return null;
                    } else if (regionReal === 'MMII') {
                        // Reglas normales para MMII (Muslo y Pierna)
                        const isOrtejoNum = ['1O', '2O', '3O', '4O', '5O'].includes(zonaReal) || zonaReal.includes('ORTEJO');
                        const isUña = zonaReal.startsWith('PU') || zonaReal.includes('UÑA');
                        const isOrtejoBase = zonaReal.startsWith('PO');
                        
                        let isCabezaMet = zonaReal.endsWith('MT') || zonaReal.includes('METATAR');
                        let isCabezaMet3 = zonaReal.includes('3MT') || zonaReal.includes('METATARCIANA-3') || zonaReal.includes('METATARSIANA-3') || (zonaReal.includes('3') && zonaReal.includes('METATAR'));

                        if (isOrtejoNum || isUña || isOrtejoBase) {
                            return null;
                        }
                        
                        if (isCabezaMet && !(caraReal === 'ANT' && isCabezaMet3)) {
                            return null;
                        }
                        
                        // Filtrar PTP y PTD en caras laterales y mediales
                        if (zonaReal === 'PTP' || zonaReal === 'PTD') {
                            if (caraReal === 'LAT' || caraReal === 'MED') {
                                return null;
                            }
                        }
                    }

                    const originalId = id.substring(0, id.lastIndexOf('-')) || id;
                    const pathObj = pathsData.find(p => p.id === originalId || p.id === id);
                    let baseFill = pathObj ? (pathObj.fill || '#202020') : '#202020';
                    const fillLower = baseFill.toLowerCase();
                    
                    let dotColor = '#808080'; 
                    
                    // Asignación explícita de colores sólidos
                    if (fillLower === '#202020' || fillLower === '#1c1c1c' || fillLower === '#1a1a1a') {
                        dotColor = '#282828'; // Copia A: Contraste MUY reducido
                    } else if (fillLower === '#525252') {
                        dotColor = '#666666'; // Copia B: Contraste sutil
                    } else if (fillLower === '#737373') {
                        dotColor = '#999999'; // Copia C (Gris oscuro/medio): Contraste aumentado
                    } else if (fillLower === '#a3a3a3') {
                        dotColor = '#d4d4d4'; // Copia C (Gris claro): Contraste aumentado
                    } else if (fillLower === '#ffffff') {
                        dotColor = '#d0d0d0'; // Fondo Blanco -> Gris para dar contraste
                    } else {
                        dotColor = '#4a4a4a';
                    }

                    // Reglas globales por Copia (sobrescriben los cálculos de fondo)
                    if (id.startsWith('COB-')) {
                        dotColor = '#424242'; // Color estandarizado para toda la Copia B
                    } else if (id.startsWith('COC-')) {
                        dotColor = '#5e5e5e'; // Color estandarizado para toda la Copia C
                    }

                    // Resaltar el último punto exacto tocado por el médico (soportando ID limpio sin sufijo)
                    const cleanId = id.replace(/-\d+$/, '');
                    const isActivePoint = (state.activeElement?.id === id || state.activeElement?.id === cleanId) && state.leg === activeLeg;
                    if (isActivePoint) {
                        dotColor = '#000000'; // Negro en lugar de rojo a pedido del usuario
                    }

                    return (
                        <circle 
                            key={`anchor-${id}`} 
                            cx={center.x} 
                            cy={center.y} 
                            r={caraReal === 'PLA' ? 9.75 : 2.5} 
                            fill={dotColor} 
                            className="pointer-events-none transition-colors duration-300"
                        />
                    );
                })}

                {/* Tools Layer (Renderizado dentro del SVG puro) */}
                {Object.entries(activeCenters).map(([baseId, originalCenter]) => {
                    const center = { ...originalCenter };
                    const cleanBaseId = baseId.replace(/-\d+$/, '');
                    // 2. Consolidación de VMP o COD Central / SSR / DX
                    const isConsolidated = (activeLayer === null) && (cleanBaseId.startsWith('COA-') || cleanBaseId.startsWith('DX-') || cleanBaseId.startsWith('COD-') || cleanBaseId.startsWith('VMP-'));
                    if (isConsolidated) {
                        // REGLA DEL USUARIO: "Solo dibújalos una sola vez"
                        // Evita pintar el mismo icono múltiple veces cuando COA, DX y BASE existen en el mismo render
                        if (activeLayer === null && !cleanBaseId.startsWith('COA-')) {
                            return null;
                        }
                        
                        const prefixMatch = cleanBaseId.match(/^(COA-|COB-|COC-|COD-|DX-|SIN-|ORI-|VMP-)/);
                        const baseSuffix = prefixMatch ? cleanBaseId.substring(prefixMatch[0].length) : cleanBaseId;
                        let nodeState = state.examStates[cleanBaseId] ? JSON.parse(JSON.stringify(state.examStates[cleanBaseId])) : null;
                        
                        const mergeStateIntoNode = (source) => {
                            if (!source) return;
                            if (!nodeState) nodeState = {};
                            Object.keys(source).forEach(category => {
                                if (Array.isArray(source[category])) {
                                    if (!nodeState[category]) nodeState[category] = [];
                                    nodeState[category] = [...nodeState[category], ...source[category]];
                                } else if (source[category] && !Array.isArray(source[category])) {
                                    nodeState[category] = source[category];
                                }
                            });
                        };
                        
                        if (activeLayer === 'COD') {
                            const source = state.examStates[`COA-${baseSuffix}`];
                            if (source) {
                                const codSource = {};
                                if (source.pulso) codSource.pulso = source.pulso;
                                if (source.piel) codSource.piel = Array.isArray(source.piel) ? source.piel.filter(t => ['varices', 'telangiectasia'].includes(t)) : (['varices', 'telangiectasia'].includes(source.piel) ? source.piel : []);
                                if (source.lesion) codSource.lesion = Array.isArray(source.lesion) ? source.lesion.filter(t => ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis'].includes(t)) : (['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis'].includes(source.lesion) ? source.lesion : []);
                                mergeStateIntoNode(codSource);
                            }
                        } else if (activeLayer) {
                            mergeStateIntoNode(state.examStates[`${activeLayer}-${baseSuffix}`]);
                        } else {
                            const allKeys = Object.keys(state.examStates || {});
                            allKeys.forEach(k => {
                                if (k === `COA-${baseSuffix}` || k.startsWith(`COA-${baseSuffix}_`)) mergeStateIntoNode(state.examStates[k]);
                                if (k === `COB-${baseSuffix}` || k.startsWith(`COB-${baseSuffix}_`)) mergeStateIntoNode(state.examStates[k]);
                                if (k === `COC-${baseSuffix}` || k.startsWith(`COC-${baseSuffix}_`)) mergeStateIntoNode(state.examStates[k]);
                            });
                        }

                        if (nodeState && Object.keys(nodeState).every(k => Array.isArray(nodeState[k]) ? nodeState[k].length === 0 : !nodeState[k])) {
                            nodeState = null;
                        }
                        if (!nodeState) return null;

                        let firstConsolidatedTool = null;
                        const pulseToolsToHide = ['pulse_normal', 'pulse_dim', 'pulse_absent'];
                        const uniqueToolsSet = new Set();

                        ['sintoma', 'lesion', 'piel', 'pulso', 'intervencion', 'venoso', 'arterial', 'cutaneo', 'linfatico'].forEach(c => {
                            if (nodeState[c] && nodeState[c] !== 'unmapped') {
                                const arr = Array.isArray(nodeState[c]) ? nodeState[c] : [nodeState[c]];
                                arr.forEach(t => {
                                    if (!pulseToolsToHide.includes(t)) {
                                        if (!visibleTools || visibleTools.includes(t)) {
                                            uniqueToolsSet.add(t);
                                            if (!firstConsolidatedTool) firstConsolidatedTool = t;
                                        }
                                    }
                                });
                            }
                        });
                        
                        const totalToolsCount = uniqueToolsSet.size;

                        const pieAction = { id: `COA-${baseSuffix}`, targetId: baseSuffix, nombre: center.label, tipo: 'region', view: exactViewKey, clickedToolId: firstConsolidatedTool };

                        return (
                            <DynamicPointLayer 
                                key={`tool-${baseId}`}
                                nodeId={center.masterId}
                                coordinates={center}
                                pointData={nodeState}
                                isPulseNode={baseId.includes('pulso') || baseId.includes('arteria')}
                                isSintomaMode={(activeLayer === 'COA' || (activeLayer === null && state.toolFilter === 'sintoma')) && state.activePage !== 0 && state.activePage !== null}
                                activePage={state.activePage}
                                setHoveredElement={actions.setHoveredElement}
                                onIconClick={activeLayer === null ? () => actions.setActiveElement(pieAction) : null}
                                isMulticaraActive={(viewKey === 'todas-las-vistas') || (state.currentDetailedView?.startsWith('multicara'))}
                                visibleTools={visibleTools}
                                toolFilter={state?.toolFilter}
                                isAtlasMode={state?.isAtlasMode}
                                legRotationOffset={state.legRotationOffset}
                                viewKey={exactViewKey}
                            />
                        );
                    }

                    // 3. Renderizado normal para COB y COC soportando Virtual IDs (ej. baseId_2)
                    const virtualKeys = Object.keys(state.examStates || {}).filter(k => k === cleanBaseId || k.startsWith(`${cleanBaseId}_`));
                    if (virtualKeys.length === 0) return null;

                    return virtualKeys.map((vKey, idx) => {
                        const nodeState = state.examStates[vKey];
                        if (!nodeState) return null;

                        // Determinar si es una zona pequeña (cuidado con 'PIE' dentro de 'PIERNA')
                        const lUpper = center.label ? center.label.toUpperCase() : '';
                        const isSmallZone = lUpper.includes('RODILLA') || lUpper.includes('TOBILLO') || 
                                            (lUpper.includes('PIE') && !lUpper.includes('PIERNA')) || 
                                            lUpper.includes('ORTEJO') || lUpper.includes('DORSO') || lUpper.includes('TALON');

                        // REGLA DEL USUARIO: Zonas pequeñas el primero es icono, los demás son puntos de color
                        let isMiniature = false;
                        if (isSmallZone && idx > 0) {
                            isMiniature = true;
                        }

                        // Calcular posición para apilamiento
                        const renderCenter = { ...center };
                        if (!isMiniature && idx > 0) {
                            // Apilamiento VERTICAL hacia arriba para los íconos (Muslo, Pierna)
                            renderCenter.y -= idx * 24; 
                        } else if (isMiniature && idx > 0) {
                            // Separación horizontal o alrededor para los micro-puntos en zonas pequeñas
                            renderCenter.x += (idx) * 8; 
                        }

                        // Obtener el color del primer hallazgo en este Virtual ID
                        const allToolsInNode = Object.values(nodeState).flatMap(v => Array.isArray(v) ? v : (v && v !== 'unmapped' ? [v] : []));
                        const firstTool = allToolsInNode[0];
                        const resolvedColor = getToolColor(firstTool) || '#06B6D4'; // Fallback a cyan

                        return (
                            <DynamicPointLayer 
                                key={`tool-${vKey}`}
                                nodeId={vKey}
                                coordinates={renderCenter}
                                pointData={nodeState}
                                isMiniature={isMiniature}
                                baseColor={resolvedColor}
                                isPulseNode={vKey.includes('pulso') || vKey.includes('arteria')}
                                isSintomaMode={(state.toolFilter === 'sintoma') && state.activePage !== 0 && state.activePage !== null}
                                activePage={state.activePage}
                                isDashboard={exactViewKey?.endsWith('-mmii')}
                                setHoveredElement={actions.setHoveredElement}
                                onIconClick={() => actions.setActiveElement({ id: cleanBaseId, targetId: cleanBaseId.replace(/^(COA-|COB-|COC-|COD-|DX-|SIN-|VMP-|ORI-)/, ''), nombre: center.label, tipo: 'region', view: exactViewKey, clickedToolId: firstTool })}
                                isMulticaraActive={(viewKey === 'todas-las-vistas') || (state.currentDetailedView?.startsWith('multicara'))}
                                visibleTools={visibleTools}
                                toolFilter={state?.toolFilter}
                                isAtlasMode={state?.isAtlasMode}
                            />
                        );
                    });
                })}

                {/* Estilos para el aura pulsante */}
                <style>{`
                  @keyframes pulse-opacity {
                      0% { opacity: 0.25; }
                      50% { opacity: 0.75; }
                      100% { opacity: 0.25; }
                  }
                  .pulse-aura-circle {
                      animation: pulse-opacity 2s infinite ease-in-out;
                  }
                `}</style>

                {/* Nodos del Pulso con Auras y Líneas de Conexión (Sólo en vista Signos) */}
                {state.activePage === 2 && (() => {
                    const findRegionCenter = (substring) => {
                        for (const [cid, center] of Object.entries(activeCenters)) {
                            if (cid.toUpperCase().includes(substring.toUpperCase())) {
                                return { x: center.x, y: center.y };
                            }
                        }
                        return null;
                    };

                    const pulses = [
                        {
                            id: 'pulso_femoral',
                            name: 'Pulso Femoral',
                            viewType: 'ant-mmii',
                            regionKey: 'MUSLO-TERCIO-PROXIMAL',
                            dx: activeLeg === 'DERECHA' ? 18 : -18,
                            dy: 0,
                        },
                        {
                            id: 'pulso_popliteo',
                            name: 'Pulso Poplíteo',
                            viewType: 'pos-mmii',
                            regionKey: 'RODILLA',
                            dx: activeLeg === 'DERECHA' ? -18 : 18,
                            dy: 0,
                        },
                        {
                            id: 'pulso_tibial',
                            name: 'Pulso Tibial Posterior',
                            viewType: 'med-mmii',
                            regionKey: 'TOBILLO',
                            dx: activeLeg === 'DERECHA' ? -18 : 18,
                            dy: 0,
                        },
                        {
                            id: 'pulso_pedio',
                            name: 'Pulso Pedio',
                            viewType: 'ant-mmii',
                            regionKey: 'DORSO-TERCIO-MEDIO',
                            dx: activeLeg === 'DERECHA' ? 18 : -18,
                            dy: 0,
                        }
                    ];

                    return pulses.map(pulse => {
                        if (!exactViewKey.includes(pulse.viewType)) return null;

                        const center = findRegionCenter(pulse.regionKey);
                        if (!center) return null;

                        const x1 = center.x;
                        const y1 = center.y;

                        const rx1 = x1;
                        const ry1 = y1;
                        const rcx = flipX ? (x1 - pulse.dx) : (x1 + pulse.dx);
                        const rcy = y1 + pulse.dy;

                        const nodeState = state.examStates[pulse.id] || {};
                        let pulseArray = Array.isArray(nodeState.pulso) ? nodeState.pulso : (nodeState.pulso ? [nodeState.pulso] : []);
                        
                        pulseArray = pulseArray.filter(toolId => {
                            if (!state.toolFilter || state.toolFilter === 'ssr') return true;
                            // Las herramientas de pulso ocultas de la botonera siempre deben mostrarse si estamos en modo arterial
                            if (state.toolFilter === 'arterial' && ['pulse_normal', 'pulse_dim', 'pulse_absent'].includes(toolId)) return true;
                            return visibleTools && visibleTools.includes(toolId);
                        });
                        
                        let auraColor = null;
                        let nodeFill = 'transparent';
                        let nodeStroke = '#FFFFFF';
                        let hasPulseVal = false;

                        if (pulseArray.includes('pulse_normal')) {
                            auraColor = 'rgba(239, 68, 68, 0.4)';
                            nodeFill = '#EF4444';
                            nodeStroke = '#EF4444';
                            hasPulseVal = true;
                        } else if (pulseArray.includes('pulse_dim')) {
                            auraColor = 'rgba(244, 114, 182, 0.4)';
                            nodeFill = '#F472B6';
                            nodeStroke = '#F472B6';
                            hasPulseVal = true;
                        } else if (pulseArray.includes('pulse_absent')) {
                            auraColor = 'rgba(255, 255, 255, 0.4)';
                            nodeFill = '#FFFFFF';
                            nodeStroke = '#FFFFFF';
                            hasPulseVal = true;
                        }

                        const isSelected = state.activeElement?.id === pulse.id;
                        if (isSelected) {
                            nodeStroke = '#EAB308';
                        }

                        return (
                            <g key={pulse.id} className="cursor-pointer">
                                <line 
                                    x1={rx1} 
                                    y1={ry1} 
                                    x2={rcx} 
                                    y2={rcy} 
                                    stroke="rgba(255, 255, 255, 0.4)" 
                                    strokeWidth="0.5" 
                                    strokeDasharray="1 1"
                                    className="transition-all"
                                />

                                <circle 
                                    cx={rx1} 
                                    cy={ry1} 
                                    r="0.8" 
                                    fill={hasPulseVal ? nodeFill : 'rgba(255, 255, 255, 0.6)'} 
                                />

                                {hasPulseVal && (
                                    <circle 
                                        cx={rcx} 
                                        cy={rcy} 
                                        r="6" 
                                        fill={auraColor} 
                                        className="pulse-aura-circle pointer-events-none"
                                        style={{ transformOrigin: `${rcx}px ${rcy}px` }}
                                    />
                                )}

                                <circle 
                                    cx={rcx} 
                                    cy={rcy} 
                                    r="2.5" 
                                    fill={nodeFill} 
                                    stroke={nodeStroke}
                                    strokeWidth={isSelected ? "0.8" : "0.4"}
                                    onPointerDown={(e) => {
                                        e.stopPropagation();
                                        if (onRegionClick) {
                                            onRegionClick(pulse.id, pulse.name, e.target);
                                        }
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseEnter={() => actions.setHoveredElement && actions.setHoveredElement({ element: { label: pulse.name, id: pulse.id, hex: '#EF4444' } })}
                                    onMouseLeave={() => actions.setHoveredElement && actions.setHoveredElement(null)}
                                    className="transition-all duration-300 hover:scale-125"
                                    style={{ transformOrigin: `${rcx}px ${rcy}px` }}
                                />
                            </g>
                        );
                    });
                })()}
                {/* BOTONES AMARILLOS DE CRUCES (VISTA ATLAS) */}
                {!state.isAtlasMode && (() => {
                    const renderedAtlasButtons = new Set();
                    return Object.entries(activeCenters).map(([baseId, center]) => {
                        const upperBaseId = baseId.toUpperCase();
                        const isPiernaDistal = upperBaseId.includes('PIERNA') && upperBaseId.includes('DISTAL');
                        const isMusloProximal = upperBaseId.includes('MUSLO') && upperBaseId.includes('PROXIMAL');

                        if (!isPiernaDistal && !isMusloProximal) return null;
                        
                        // Extraer identificador único de la cara (ej. ANTERIOR, POSTERIOR)
                        const parts = baseId.split('-');
                        const faceKey = parts.length > 3 ? `${parts[1]}-${parts[3]}` : baseId; 
                        
                        const isBilateral = exactViewKey && exactViewKey.includes('bilateral');
                        const isMedLat = faceKey.includes('MED') || faceKey.includes('LAT');
                        
                        // Determinar el ancla correcta según la vista
                        let isValidAnchor = false;
                        if (isBilateral) {
                            if (isMedLat) {
                                isValidAnchor = isPiernaDistal;
                            } else {
                                isValidAnchor = isMusloProximal;
                            }
                        } else {
                            isValidAnchor = isMusloProximal; // Unilateral se mueve a Muslo Proximal
                        }

                        if (!isValidAnchor) return null;

                        if (renderedAtlasButtons.has(faceKey)) return null;
                        renderedAtlasButtons.add(faceKey);

                        // Esquina superior derecha del área ancla
                        const isLeftLeg = baseId.includes('-IZQ-');
                        
                        // Si es cara Medial o Lateral, se invierte el lado de la cruz
                        const offsetDirection = isLeftLeg ? -1 : 1;
                        const finalOffset = isMedLat ? -offsetDirection : offsetDirection;
                        
                        let baseDistance = 14;
                        let extraX = 0;
                        let extraY = 0;
                        
                        if (exactViewKey && exactViewKey.includes('bilateral')) {
                            if (isMedLat) {
                                baseDistance += 8; // Mover 8 px hacia afuera
                            } else {
                                // Caras Anteriores y Posteriores en vista bilateral
                                // isLeftLeg (IZQ) está a la derecha, hacia afuera es +1
                                // Derecha (DER) está a la izquierda, hacia afuera es -1
                                const outwardsDirection = isLeftLeg ? 1 : -1;
                                extraX = outwardsDirection * 41;
                                
                                if (baseId.includes('-ANT-') || baseId.includes('-POS-')) {
                                    extraY = 24; // Nivelar todos los botones de las caras anteriores y posteriores (bajados 3px mas)
                                }
                            }
                        } else {
                            // Ajustes específicos para vista Unilateral: Centrar en Muslo Tercio Proximal y subir 20px
                            extraX = -(finalOffset * baseDistance);
                            extraY = (center.height ? center.height / 2.5 : 15) - 20; // -20px para subir
                        }
                        
                        const cx = center.x + (finalOffset * baseDistance) + extraX; 
                        const cy = center.y - (center.height ? center.height / 2.5 : 15) + extraY;

                        return (
                            <g 
                                key={`btn-cross-${faceKey}`}
                                className="cursor-pointer pointer-events-auto transition-transform duration-200"
                                transform={`translate(${cx}, ${cy})`}
                                onPointerDown={(e) => {
                                    e.stopPropagation();
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (state.isAtlasMode) {
                                        if (actions.openAtlasView) {
                                            actions.openAtlasView(null);
                                        }
                                    } else {
                                        if (actions.openAtlasView) {
                                            // Pasar la cara base para que AtlasOverlayView sepa qué abrir
                                            const exactFace = getBaseViewFromId(baseId, exactViewKey);
                                            const legToOpen = baseId.includes('-DER-') ? 'DERECHA' : 'IZQUIERDA';
                                            actions.openAtlasView({ face: exactFace, leg: legToOpen, anchorId: baseId });
                                        }
                                    }
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = `translate(${cx}px, ${cy}px) scale(1.15)`;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = `translate(${cx}px, ${cy}px) scale(1)`;
                                }}
                            >
                                {/* Área de clic invisible pero grande para no perder usabilidad */}
                                <rect width="30" height="30" x="-15" y="-15" fill="transparent" />
                                
                                {/* Elemento visual: Diseño minimalista, elegante y discreto (reducido 20%) */}
                                <g transform="scale(0.8)">
                                    <circle 
                                        r="8" 
                                        cx="0" 
                                        cy="0" 
                                        fill="rgba(15, 23, 42, 0.7)" 
                                        stroke="rgba(234, 179, 8, 0.7)" 
                                        strokeWidth="0.75" 
                                        style={{ filter: 'drop-shadow(0px 2px 3px rgba(0,0,0,0.4))', backdropFilter: 'blur(2px)' }}
                                    />
                                    {state.isAtlasMode ? (
                                        <path d="M 1.5 -2.5 L -1.5 0 L 1.5 2.5 M -1.5 0 L 3 0" fill="none" stroke="#EAB308" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                                    ) : (
                                        <path d="M 0 -3 L 0 3 M -3 0 L 3 0" stroke="#EAB308" strokeWidth="1.25" strokeLinecap="round" />
                                    )}
                                </g>
                            </g>
                        );
                    });
                })()}
            </svg>


            {/* OVERLAY EFECTO LUPA */}
            {magnifierData && (
                <div 
                    className="absolute z-50 magnifier-overlay flex flex-col items-center pointer-events-none"
                    style={{ left: magnifierData.center.x, top: magnifierData.center.y - 80 }}
                >
                    <div className="bg-gray-900/90 backdrop-blur-md border border-gray-700/50 rounded-2xl p-4 shadow-2xl flex flex-col items-center gap-3">
                        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">{magnifierData.nombre}</span>
                        <div className="flex flex-row flex-wrap justify-center gap-3 max-w-[250px]">
                            {magnifierData.tools.map((t, idx) => {
                                const IconComp = t.icon;
                                return (
                                    <div key={idx} className="flex flex-col items-center gap-1">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-inner" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${t.hex}` }}>
                                            {IconComp && <IconComp size={20} color={t.hex} />}
                                        </div>
                                        <span className="text-[10px] text-gray-300 font-medium whitespace-nowrap">{t.name}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    {/* Flecha del Tooltip */}
                    <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[10px] border-t-gray-900/90 mt-[-1px]"></div>
                </div>
            )}
        </div>
    );
};

export const ModularSvgViewer = (props) => {
    const activePage = props.state.activePage;
    const computedDashboardLayer = (activePage === 0 || activePage === null)
        ? null
        : (activePage === 1 ? 'COA' : (activePage === 2 ? 'COB' : (activePage === 3 ? 'COC' : 'COB')));

    if (props.viewKey === 'todas-las-vistas' && !props.state.currentDetailedView) {
        const isDxMode = props.state.isDxMode;
        
        return (
            <>
                {/* VISTA MÓVIL: 3 Dashboards (Resumen Izq, Resumen Der, Vista Diagnóstica) */}
                <div 
                    className={`w-full h-full md:hidden flex flex-col items-center justify-center overflow-x-auto gap-2 px-4 snap-x ${!isDxMode ? 'cursor-pointer' : ''}`}
                    onPointerDown={(e) => {
                        const targetTag = e.target.tagName.toLowerCase();
                        if (props.state.activeElement) {
                            props.actions.setActiveElement(null);
                        } else if (!isDxMode && (targetTag === 'svg' || targetTag === 'div')) {
                            props.actions.setLeg(props.state.leg === 'DERECHA' ? 'IZQUIERDA' : 'DERECHA');
                        }
                    }}
                    title={!isDxMode ? "Tocar fuera de la pierna para cambiar de lado" : ""}
                >
                    {isDxMode ? (
                        <div className="flex flex-col items-center justify-center w-full h-full pointer-events-none">
                            <div className="absolute top-4 bg-red-500/20 border border-red-500/50 text-red-400 font-bold px-4 py-1 rounded-full text-xs uppercase tracking-widest backdrop-blur z-10 pointer-events-auto">
                                Vista Diagnóstica
                            </div>
                            <div className="w-full h-full flex items-center justify-center p-4 mt-8 pointer-events-auto">
                                <ModularSvgViewerCore 
                                    {...props} 
                                    viewKey="dashboard-dx" 
                                    forcedLeg={props.state.leg}
                                    dashboardLayer={null}
                                    onRegionClick={null} 
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full pointer-events-none">
                            <div className="w-full h-full flex items-center justify-center p-4 mt-8 pointer-events-auto">
                                <ModularSvgViewerCore 
                                    {...props} 
                                    forcedLeg={props.state.leg} 
                                    dashboardLayer={null} 
                                    onRegionClick={null} 
                                />
                            </div>
                        </div>
                    )}
                </div>
                
                {/* VISTA PC: 2 Piernas (Derecha e Izquierda) con Pestañas */}
                <div 
                    className="w-full h-full hidden md:flex flex-row items-center justify-center gap-12 p-8 overflow-hidden"
                    onPointerDown={(e) => {
                        const targetTag = e.target.tagName.toLowerCase();
                        if (props.state.activeElement) {
                            props.actions.setActiveElement(null);
                        } else if (!isDxMode && props.isMobile && (targetTag === 'svg' || targetTag === 'div' || targetTag === 'main')) {
                            // Solo alternar pierna en la vista de dos piernas si estamos en una tablet (isMobile = true). 
                            // En PC reales (pantallas anchas sin tacto), no alternar.
                            props.actions.setLeg(props.state.leg === 'DERECHA' ? 'IZQUIERDA' : 'DERECHA');
                        }
                    }}
                >
                    {isDxMode ? (
                        <div className="w-full h-full flex items-center justify-center">
                            <ModularSvgViewerCore 
                                {...props} 
                                viewKey="dashboard-dx" 
                                forcedLeg={props.state.leg}
                                dashboardLayer={null}
                            />
                        </div>
                    ) : (
                        <>
                            <div className="flex-1 h-full w-full max-w-[50%] flex justify-end">
                                <ModularSvgViewerCore 
                                    {...props} 
                                    forcedLeg="DERECHA" 
                                    dashboardLayer={computedDashboardLayer} 
                                />
                            </div>
                            <div className="flex-1 h-full w-full max-w-[50%] flex justify-start">
                                <ModularSvgViewerCore 
                                    {...props} 
                                    forcedLeg="IZQUIERDA" 
                                    dashboardLayer={computedDashboardLayer} 
                                />
                            </div>
                        </>
                    )}
                </div>
            </>
        );
    }

    const isMulticara = props.state.currentDetailedView?.startsWith('multicara');
    return (
        <div className={`w-full h-full flex items-center justify-center ${isMulticara ? '' : 'overflow-hidden'}`}>
            <ModularSvgViewerCore {...props} forcedLeg={props.forcedLeg || props.state.leg} />
        </div>
    );
};
