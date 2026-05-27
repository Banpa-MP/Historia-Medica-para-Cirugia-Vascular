import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ChevronsUp, ChevronsDown, RefreshCw } from 'lucide-react';
import { ModularSvgViewerCore } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS, TOOLS_MAP, OTROS_HALLAZGOS_IDS } from './constants/PhysioMapConstants';

export default function AtlasOverlayView({ atlasState, onClose, state, actions, DynamicPointLayer, toolsToDisplay, renderToolButton }) {
    const { face, leg } = atlasState;
    const [currentLeg, setCurrentLeg] = useState(leg);
    
    const RIGHT_LEG_FACES_MAP = ['anterior-mmii', 'medial-mmii', 'posterior-mmii', 'lateral-mmii'];
    const LEFT_LEG_FACES_MAP = ['anterior-mmii', 'lateral-mmii', 'posterior-mmii', 'medial-mmii'];
    
    const getInitialIndex = (map, faceStr) => {
        const faceName = (faceStr || 'ANTERIOR').toLowerCase();
        const key = `${faceName}-mmii`;
        const idx = map.indexOf(key);
        return idx !== -1 ? idx : 0;
    };
    
    const [leftFaceIndex, setLeftFaceIndex] = useState(() => getInitialIndex(RIGHT_LEG_FACES_MAP, face));
    const [rightFaceIndex, setRightFaceIndex] = useState(() => getInitialIndex(LEFT_LEG_FACES_MAP, face));
    const [currentPage, setCurrentPage] = useState(0);
    
    // Calcular frecuencia de uso de cada herramienta en todo el examen
    const toolFrequency = React.useMemo(() => {
        const freqs = {};
        if (state.examStates) {
            Object.values(state.examStates).forEach(nodeState => {
                if (!nodeState) return;
                Object.values(nodeState).forEach(val => {
                    if (Array.isArray(val)) {
                        val.forEach(id => { freqs[id] = (freqs[id] || 0) + 1; });
                    } else if (val && val !== 'unmapped') {
                        freqs[val] = (freqs[val] || 0) + 1;
                    }
                });
            });
        }
        return freqs;
    }, [state.examStates]);

    const activeLegStr = currentLeg === 'DERECHA' ? '-DER-' : '-IZQ-';
    
    // Identificar herramientas asignadas actualmente a esta pierna
    const assignedToolsOnLeg = React.useMemo(() => {
        const assigned = new Set();
        if (state.examStates) {
            Object.entries(state.examStates).forEach(([nodeId, nodeState]) => {
                if (!nodeId.includes(activeLegStr)) return;
                if (!nodeState) return;
                Object.values(nodeState).forEach(val => {
                    if (Array.isArray(val)) {
                        val.forEach(id => { if (id && id !== 'unmapped') assigned.add(id); });
                    } else if (val && val !== 'unmapped') {
                        assigned.add(val);
                    }
                });
            });
        }
        return assigned;
    }, [state.examStates, activeLegStr]);

    // Resetear página al cambiar categoría
    useEffect(() => {
        setCurrentPage(0);
    }, [toolsToDisplay]);

    const MAX_VISIBLE = 5;
    const sortedToolsToDisplay = React.useMemo(() => {
        return [...toolsToDisplay].sort((a, b) => {
            const aAssigned = assignedToolsOnLeg.has(a) ? 1 : 0;
            const bAssigned = assignedToolsOnLeg.has(b) ? 1 : 0;
            if (aAssigned !== bAssigned) {
                return bAssigned - aAssigned; // Asignados primero
            }
            return (toolFrequency[b] || 0) - (toolFrequency[a] || 0); // Luego por frecuencia
        });
    }, [toolsToDisplay, toolFrequency, assignedToolsOnLeg]);

    const [legRotationOffset, setLegRotationOffset] = useState(0);

    const totalPages = Math.ceil(sortedToolsToDisplay.length / MAX_VISIBLE);
    const displayedTools = sortedToolsToDisplay.slice(currentPage * MAX_VISIBLE, (currentPage + 1) * MAX_VISIBLE);
    const hasMorePages = totalPages > 1;
    
    const face1 = RIGHT_LEG_FACES_MAP[leftFaceIndex];
    const face2 = LEFT_LEG_FACES_MAP[rightFaceIndex];

    const activeToolSet = ['draw_venoso_1', 'draw_venoso_2', 'draw_linfatico_1', 'draw_venoso_3']; // Rojo, Azul, Verde, Amarillo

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
            className="w-full h-full flex flex-col pointer-events-auto overflow-hidden transition-all duration-300 pb-24"
            style={{ backgroundColor: THEME.bgApp || 'rgba(23, 23, 23, 1)' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >

            {/* Contenido (2 caras) */}
            <div className="flex-1 flex flex-row items-center justify-center px-1 md:px-4 gap-1 md:gap-9 overflow-hidden relative mt-[80px]">
                
                {/* BOTÓN ROTAR IZQUIERDA */}
                <div className="absolute left-[28px] md:left-[44px] bottom-[65px] md:bottom-[85px] z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setLeftFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-2.5 md:p-3 rounded-full bg-[#0f172a]/70 border border-yellow-500/70 text-yellow-500 backdrop-blur-sm shadow-[0_2px_5px_rgba(0,0,0,0.5)] hover:bg-[#0f172a]/90 hover:border-yellow-500 hover:scale-110 transition-all active:scale-95"
                        title="Rotar cara Izquierda"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>

                {/* BOTÓN ROTAR DERECHA */}
                <div className="absolute right-[28px] md:right-[44px] bottom-[65px] md:bottom-[85px] z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setRightFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-2.5 md:p-3 rounded-full bg-[#0f172a]/70 border border-yellow-500/70 text-yellow-500 backdrop-blur-sm shadow-[0_2px_5px_rgba(0,0,0,0.5)] hover:bg-[#0f172a]/90 hover:border-yellow-500 hover:scale-110 transition-all active:scale-95"
                        title="Rotar cara Derecha"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>

                {/* COLUMNA CENTRAL (Paleta de Herramientas y Botón de Rotación) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mt-12 md:mt-16 z-[250] flex flex-col items-stretch pointer-events-auto pb-4 pt-4">
                    <div className="bg-[#171717]/80 backdrop-blur-xl border border-white/10 p-2 md:p-3 rounded-[40px] shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex flex-col items-center gap-2 md:gap-3 transition-all duration-300">
                        {[0, 1, 2, 3].map((idx) => {
                            const toolId = activeToolSet[idx];
                            const tool = toolId ? MASTER_TOOLS.find(t => t.id === toolId) : null;
                            const isActive = tool && state.activeDrawingTool === tool.id;
                            
                            return (
                                <div key={`atlas-tool-${idx}`} className="scale-[0.85] md:scale-100 hover:scale-100 transition-transform origin-center">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (toolId) actions.handleToolClick(toolId);
                                        }}
                                        className={`flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all touch-none bg-white/10 border border-white/20 ${toolId ? 'cursor-pointer active:scale-90 hover:scale-110' : 'cursor-not-allowed opacity-50'}`} 
                                        style={{ filter: isActive && tool ? `drop-shadow(0px 0px 10px ${tool.hex})` : 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5))', borderColor: (isActive && tool) ? tool.hex : undefined }}
                                    >
                                        {tool ? (
                                            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full pointer-events-none transition-all shadow-inner" style={{ backgroundColor: tool.hex, opacity: 1, filter: isActive ? `drop-shadow(0 0 10px ${tool.hex})` : 'none' }} />
                                        ) : (
                                            <div className="w-8 h-8 md:w-10 md:h-10 pointer-events-none opacity-50 bg-gray-500 rounded-full" />
                                        )}
                                        <span className="text-[7px] md:text-[8px] uppercase tracking-widest font-bold mt-1 text-center px-0.5 leading-tight drop-shadow-md whitespace-pre-line" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>
                                            {tool ? tool.name.replace(/\s*\/\s*/g, '\n').replace(/\s+/g, '\n') : 'Trazo'}
                                        </span>
                                    </button>
                                </div>
                            );
                        })}
                        
                        {/* Separador sutil */}
                        <div className="w-8 h-[1px] bg-white/20 my-1 rounded-full"></div>
                        
                        {/* Botón OH */}
                        <div className="scale-[0.85] md:scale-100 hover:scale-100 transition-transform origin-center">
                            <button 
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    if (state.toolFilter === 'oh') {
                                        actions.setIsMobilePanelOpen(false);
                                        actions.setToolFilter(null);
                                    } else {
                                        actions.setIsMobilePanelOpen(true);
                                        actions.setLeftPanelMode('tools');
                                        actions.setToolFilter('oh');
                                    }
                                }}
                                className={`flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all touch-none shadow-[0_5px_15px_rgba(0,0,0,0.5)] border ${state.toolFilter === 'oh' ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400 scale-110 drop-shadow-[0_0_10px_rgba(234,179,8,0.5)]' : 'border-white/20 bg-white/10 hover:scale-110 hover:border-yellow-500/50 text-white/80'}`}
                                title="Otros Hallazgos"
                            >
                                <span className="text-[14px] md:text-[16px] font-black tracking-widest uppercase text-center leading-tight">
                                    OH
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
                {/* CARA 1 */}
                <div className="w-1/2 h-full max-h-full relative flex flex-col bg-black/40 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    {/* Barra de Título */}
                    <div className="w-full bg-black/60 backdrop-blur-md py-2 px-4 border-b border-white/10 flex justify-between items-center z-10 shrink-0">
                        <span className="text-white/80 uppercase tracking-widest font-bold text-xs md:text-sm">
                            {getFaceLabel(face1)}
                        </span>
                        <span className="text-yellow-500/80 font-bold text-xs md:text-sm tracking-wider uppercase">
                            DERECHA
                        </span>
                    </div>
                    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 min-h-0 overflow-hidden translate-x-[16px]">
                    <ModularSvgViewerCore
                        viewKey={face1}
                        state={{ ...state, leg: 'DERECHA', isAtlasMode: true, legRotationOffset }}
                        actions={actions}
                        THEME={THEME}
                        DynamicPointLayer={DynamicPointLayer}
                        MASTER_TOOLS={MASTER_TOOLS}
                        isMobile={true}
                        forcedLeg={'DERECHA'}
                        flipX={false}
                        visibleTools={toolsToDisplay}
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
                            IZQUIERDA
                        </span>
                    </div>
                    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 min-h-0 overflow-hidden -translate-x-[16px]">
                        <ModularSvgViewerCore
                            viewKey={face2}
                            state={{ ...state, leg: 'IZQUIERDA', isAtlasMode: true }}
                            actions={actions}
                            THEME={THEME}
                            DynamicPointLayer={DynamicPointLayer}
                            MASTER_TOOLS={MASTER_TOOLS}
                            visibleTools={toolsToDisplay}
                            isMobile={true}
                            forcedLeg={'IZQUIERDA'}
                            flipX={false}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
