// DynamicMapas.js - Generates the map matrix directly from the raw SVG files
import anteriorSvg from '../../VISTAS SVG/mmii-cara-anterior.svg?raw';
import posteriorSvg from '../../VISTAS SVG/mmii-cara-posterior.svg?raw';
import lateralSvg from '../../VISTAS SVG/mmii-cara-lateral.svg?raw';
import medialSvg from '../../VISTAS SVG/mmii-cara-medial.svg?raw';
import plantarSvg from '../../VISTAS SVG/mmii-cara-plantar.svg?raw';

const SVG_SOURCES = {
    'vista-ant': anteriorSvg,
    'vista-pos': posteriorSvg,
    'vista-lat': lateralSvg,
    'vista-med': medialSvg,
    'vista-pla': plantarSvg
};

const LAYERS = ['BASE-', 'COA-', 'COB-', 'COC-', 'DX-'];

const parseSvgToMatrix = () => {
    const matrix = {};
    const parser = new DOMParser();

    Object.entries(SVG_SOURCES).forEach(([viewKey, rawSvg]) => {
        const doc = parser.parseFromString(rawSvg, 'image/svg+xml');
        const svgElement = doc.querySelector('svg');
        const viewBox = svgElement ? (svgElement.getAttribute('viewBox') || '0 0 31.03 150') : '0 0 31.03 150';
        
        const basePaths = Array.from(doc.querySelectorAll('path')).map(p => {
            const id = p.getAttribute('id') || '';
            const d = p.getAttribute('d') || '';
            let label = p.getAttribute('inkscape:label') || p.getAttribute('label') || id;
            
            const cleanId = id.replace('MMII-CARA-ANTERIOR-', '')
                               .replace('MMII-CARA-LATERAL-', '')
                               .replace('MMII-CARA-MEDIAL-', '')
                               .replace('MMII-CARA-POSTERIOR-', '')
                               .replace('MMII-CARA-PLANTAR-', '');
                               
            return { rawId: cleanId, d, label };
        }).filter(p => p.rawId && p.d);

        matrix[`${viewKey}-der`] = { viewBox, paths: [] };
        matrix[`${viewKey}-izq`] = { viewBox, paths: [] };

        basePaths.forEach(p => {
            LAYERS.forEach(layerPrefix => {
                const idDer = `${layerPrefix}DER-${p.rawId}`;
                const idIzq = `${layerPrefix}IZQ-${p.rawId}`;
                
                matrix[`${viewKey}-der`].paths.push({
                    id: idDer,
                    d: p.d,
                    label: p.label
                });
                
                matrix[`${viewKey}-izq`].paths.push({
                    id: idIzq,
                    d: p.d,
                    label: p.label.replace('DERECHO', 'IZQUIERDO').replace('DER', 'IZQ')
                });
            });
        });
    });

    return matrix;
};

export const MAPAS_MATRIX = parseSvgToMatrix();
export default MAPAS_MATRIX;