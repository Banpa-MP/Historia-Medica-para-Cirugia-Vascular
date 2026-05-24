import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight, ChevronsUp, ChevronsDown } from 'lucide-react';
import { ModularSvgViewerCore } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS, TOOLS_MAP } from './constants/PhysioMapConstants';

export default function AtlasOverlayView({ atlasState, onClose, state, actions, DynamicPointLayer }) {
    const { face, leg } = atlasState; // face: 'ANTERIOR' | 'POSTERIOR' | 'MEDIAL' | 'LATERAL'
    
    // Configuración de caras a mostrar.
    // Swipe horizontal cambia de pierna.
    // Swipe vertical o "arrastrar de derecha a izquierda" cambia las caras.
    const [currentLeg, setCurrentLeg] = useState(leg);
    const [viewMode, setViewMode] = useState(face === 'ANTERIOR' || face === 'POSTERIOR' ? 'ANT_POS' : 'MED_LAT');
    const [isCenterExpanded, setIsCenterExpanded] = useState(false);
    
    // Extraer todos los hallazgos de la pierna actual
    const { examStates, toolFilter } = state;
    const activeLegStr = currentLeg === 'DERECHA' ? '-DER-' : '-IZQ-';
    
    const allFindings = [];
    Object.entries(examStates || {}).forEach(([nodeId, stateData]) => {
        if (!nodeId.includes(activeLegStr)) return;
        ['sintoma', 'venoso', 'arterial', 'cutaneo', 'linfatico'].forEach(cat => {
            let tools = stateData[cat];
            if (tools && tools !== 'unmapped') {
                if (!Array.isArray(tools)) tools = [tools];
                tools.forEach(toolId => {
                    if (toolId !== 'photo' && !toolId.startsWith('pulse_')) {
                        const tool = MASTER_TOOLS.find(t => t.id === toolId);
                        if (tool) {
                            let isToolDisabled = false;
                            if (toolFilter === 'sintoma') {
                                isToolDisabled = !(tool.category === 'sintoma' || tool.type === 'sintoma');
                            } else if (toolFilter === 'venas') {
                                isToolDisabled = !(tool.category === 'venoso' || tool.system === 'venoso');
                            } else if (toolFilter === 'arterial') {
                                isToolDisabled = !(tool.category === 'arterial' || tool.system === 'arterial');
                            } else if (toolFilter === 'cutaneo') {
                                isToolDisabled = !(tool.category === 'cutaneo' || tool.system === 'cutaneo');
                            } else if (toolFilter === 'linfatico') {
                                isToolDisabled = !(tool.category === 'linfatico' || tool.system === 'linfatico');
                            } else if (toolFilter !== 'ssr') {
                                isToolDisabled = tool.type !== 'signo';
                            }
                            if (!isToolDisabled) {
                                if (!allFindings.some(f => f.id === tool.id)) {
                                    allFindings.push(tool);
                                }
                            }
                        }
                    }
                });
            }
        });
    });

    const MAX_VISIBLE = 4;
    const displayedFindings = isCenterExpanded ? allFindings : allFindings.slice(0, MAX_VISIBLE);
    const hasMore = allFindings.length > MAX_VISIBLE;
    
    const face1 = viewMode === 'ANT_POS' ? 'anterior-mmii' : 'medial-mmii';
    const face2 = viewMode === 'ANT_POS' ? 'posterior-mmii' : 'lateral-mmii';

    const getFaceLabel = (f) => {
        if (f === 'anterior-mmii') return 'Cara Anterior';
        if (f === 'posterior-mmii') return 'Cara Posterior';
        if (f === 'medial-mmii') return 'Cara Medial';
        if (f === 'lateral-mmii') return 'Cara Lateral';
        return '';
    };

    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        // Tolerancia
        if (Math.abs(diffX) < 50 && Math.abs(diffY) < 50) return;

        // Comportamiento en Zoom: Arrastrar de derecha a izquierda cambia las caras
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // Swipe Horizontal
            if (diffX > 0) {
                // Swipe Derecha
                setViewMode(prev => prev === 'ANT_POS' ? 'MED_LAT' : 'ANT_POS');
            } else {
                // Swipe Izquierda
                setViewMode(prev => prev === 'ANT_POS' ? 'MED_LAT' : 'ANT_POS');
            }
        } else {
            // Swipe Vertical (cambia de pierna si se desea, o mantenemos fijo para Atlas)
            if (diffY > 0) {
                setCurrentLeg('DERECHA');
            } else {
                setCurrentLeg('IZQUIERDA');
            }
        }
    };

    return (
        <div 
            className="absolute inset-0 z-[200] backdrop-blur-xl flex flex-col pointer-events-auto overflow-hidden animate-in fade-in zoom-in-95 duration-300 pt-16 pb-24"
            style={{ backgroundColor: 'rgba(23, 23, 23, 0.95)' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Contenido (2 caras) */}
            <div className="flex-1 flex flex-row items-center justify-center px-4 gap-4 md:gap-12 overflow-hidden relative">
                
                {/* Indicadores de Swipe (sutiles) */}
                <div className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center pointer-events-none">
                    <ChevronLeft className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>
                <div className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center pointer-events-none">
                    <ChevronRight className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>

                {/* COLUMNA CENTRAL (Cápsula) */}
                {allFindings.length > 0 && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[250] flex flex-col items-center max-h-[80%] overflow-y-auto no-scrollbar pointer-events-auto">
                        <div className="bg-[#171717]/90 backdrop-blur-md border border-white/20 p-2 md:p-3 rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.8)] flex flex-col items-center gap-3 md:gap-4 transition-all duration-300">
                            {displayedFindings.map((tool, idx) => {
                                const ToolIcon = tool.icon;
                                return (
                                    <div key={idx} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#202020] border-[1.5px] flex flex-col items-center justify-center relative shadow-md transition-transform hover:scale-110 cursor-help" style={{ borderColor: tool.hex }} title={tool.name}>
                                        <ToolIcon className="w-5 h-5 md:w-6 md:h-6" style={{ color: tool.hex }} />
                                    </div>
                                );
                            })}
                            
                            {/* Botón conmutador */}
                            {hasMore && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setIsCenterExpanded(!isCenterExpanded); }}
                                    className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-yellow-500/10 border-2 border-yellow-500 flex flex-col items-center justify-center text-yellow-500 font-bold hover:bg-yellow-500/20 hover:scale-110 active:scale-95 transition-all shadow-md"
                                    title={isCenterExpanded ? "Colapsar" : "Mostrar más"}
                                >
                                    {isCenterExpanded ? <ChevronsUp size={20} /> : <span className="text-sm md:text-base">{`+${allFindings.length - MAX_VISIBLE}`}</span>}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* CARA 1 */}
                <div className="w-1/2 h-full max-h-full relative flex flex-col bg-black/40 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    {/* Barra de Título */}
                    <div className="w-full bg-black/60 backdrop-blur-md py-2 px-4 border-b border-white/10 flex justify-between items-center z-10 shrink-0">
                        <span className="text-white/80 uppercase tracking-widest font-bold text-xs md:text-sm">
                            {getFaceLabel(face1)}
                        </span>
                        <span className="text-yellow-500/80 font-bold text-xs md:text-sm tracking-wider uppercase">
                            {currentLeg}
                        </span>
                    </div>
                    <div className="flex-1 relative flex items-center justify-center p-2">
                    <ModularSvgViewerCore
                        viewKey={face1}
                        state={{ ...state, leg: currentLeg, isAtlasMode: true, toolFilter: 'ssr' }}
                        actions={actions}
                        THEME={THEME}
                        DynamicPointLayer={DynamicPointLayer}
                        MASTER_TOOLS={MASTER_TOOLS}
                        isMobile={true} // Forzar renderizado táctil/simplificado
                        forcedLeg={currentLeg}
                        dashboardLayer={null}
                    />
                    </div>
                </div>

                {/* CARA 2 */}
                <div className="w-1/2 h-full max-h-full relative flex flex-col bg-black/40 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    {/* Barra de Título */}
                    <div className="w-full bg-black/60 backdrop-blur-md py-2 px-4 border-b border-white/10 flex justify-between items-center z-10 shrink-0">
                        <span className="text-white/80 uppercase tracking-widest font-bold text-xs md:text-sm">
                            {getFaceLabel(face2)}
                        </span>
                        <span className="text-yellow-500/80 font-bold text-xs md:text-sm tracking-wider uppercase">
                            {currentLeg}
                        </span>
                    </div>
                    <div className="flex-1 relative flex items-center justify-center p-2">
                        <ModularSvgViewerCore
                            viewKey={face2}
                            state={{ ...state, leg: currentLeg, isAtlasMode: true, toolFilter: 'ssr' }}
                            actions={actions}
                            THEME={THEME}
                            DynamicPointLayer={DynamicPointLayer}
                            MASTER_TOOLS={MASTER_TOOLS}
                            isMobile={true}
                            forcedLeg={currentLeg}
                            dashboardLayer={null}
                            flipX={face2 === 'posterior-mmii' || face2 === 'lateral-mmii'} // Espejar caras traseras
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
