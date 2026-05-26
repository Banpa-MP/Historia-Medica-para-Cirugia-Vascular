import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ChevronsUp, ChevronsDown, RefreshCw } from 'lucide-react';
import { ModularSvgViewerCore } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS, TOOLS_MAP } from './constants/PhysioMapConstants';

export default function AtlasOverlayView({ atlasState, onClose, state, actions, DynamicPointLayer, toolsToDisplay, renderToolButton }) {
    const { face, leg } = atlasState;
    const [currentLeg, setCurrentLeg] = useState(leg);
    
    const FACES_MAP = ['anterior-mmii', 'medial-mmii', 'posterior-mmii', 'lateral-mmii'];
    const faceToIndex = { 'ANTERIOR': 0, 'MEDIAL': 1, 'POSTERIOR': 2, 'LATERAL': 3 };
    const initialIndex = faceToIndex[face] !== undefined ? faceToIndex[face] : 0;
    
    const [leftFaceIndex, setLeftFaceIndex] = useState(initialIndex);
    const [rightFaceIndex, setRightFaceIndex] = useState(initialIndex);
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
    
    const face1 = FACES_MAP[leftFaceIndex];
    const face2 = FACES_MAP[rightFaceIndex];

    const DRAW_TOOLS_MAP = {
        cutaneo: ['draw_cutaneo_1', 'draw_cutaneo_2', 'draw_cutaneo_3'],
        venoso: ['draw_venoso_1', 'draw_venoso_2', 'draw_venoso_3'],
        linfatico: ['draw_linfatico_1', 'draw_linfatico_2', 'draw_linfatico_3'],
        arterial: ['draw_arterial_1', 'draw_arterial_2', 'draw_arterial_3'],
    };
    const activeToolSet = DRAW_TOOLS_MAP[state.toolFilter] || DRAW_TOOLS_MAP['venoso'];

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
                
                {/* BOTÓN ROTAR IZQUIERDA */}
                <div className="absolute left-[28px] md:left-[44px] top-[65%] mt-[80px] -translate-y-1/2 z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setLeftFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-2.5 md:p-3 rounded-full bg-[#0f172a]/70 border border-yellow-500/70 text-yellow-500 backdrop-blur-sm shadow-[0_2px_5px_rgba(0,0,0,0.5)] hover:bg-[#0f172a]/90 hover:border-yellow-500 hover:scale-110 transition-all active:scale-95"
                        title="Rotar cara Izquierda"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>

                {/* BOTÓN ROTAR DERECHA */}
                <div className="absolute right-[28px] md:right-[44px] top-[65%] mt-[80px] -translate-y-1/2 z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setRightFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-2.5 md:p-3 rounded-full bg-[#0f172a]/70 border border-yellow-500/70 text-yellow-500 backdrop-blur-sm shadow-[0_2px_5px_rgba(0,0,0,0.5)] hover:bg-[#0f172a]/90 hover:border-yellow-500 hover:scale-110 transition-all active:scale-95"
                        title="Rotar cara Derecha"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>

                {/* Indicadores de Swipe (sutiles) */}
                <div className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center pointer-events-none">
                    <ChevronLeft className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>
                <div className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center pointer-events-none">
                    <ChevronRight className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>                {/* COLUMNA CENTRAL (Paleta de Herramientas y Botón de Rotación) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mt-12 md:mt-16 z-[250] flex flex-col items-stretch pointer-events-auto pb-4 pt-4">
                    <div className="bg-[#171717]/80 backdrop-blur-xl border border-white/10 p-2 md:p-3 rounded-[40px] shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex flex-col items-center gap-2 md:gap-3 transition-all duration-300">
                        {[0, 1, 2].map((idx) => {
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
                                            <div className="w-6 h-6 md:w-8 md:h-8 rounded-full pointer-events-none transition-all shadow-inner" style={{ backgroundColor: isActive ? tool.hex : THEME.textMuted, opacity: (!isActive) ? 0.5 : 1, filter: isActive ? `drop-shadow(0 0 8px ${tool.hex})` : 'none' }} />
                                        ) : (
                                            <div className="w-8 h-8 md:w-10 md:h-10 pointer-events-none opacity-50 bg-gray-500 rounded-full" />
                                        )}
                                        <span className="text-[7px] md:text-[8px] uppercase tracking-widest font-bold mt-1 text-center px-0.5 leading-tight drop-shadow-md" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>{tool ? tool.name : 'Trazo'}</span>
                                    </button>
                                </div>
                            );
                        })}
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
                    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 min-h-0 overflow-hidden">
                    <ModularSvgViewerCore
                        viewKey={face1}
                        state={{ ...state, leg: 'DERECHA', isAtlasMode: true, toolFilter: 'ssr', legRotationOffset }}
                        actions={actions}
                        THEME={THEME}
                        DynamicPointLayer={DynamicPointLayer}
                        MASTER_TOOLS={MASTER_TOOLS}
                        isMobile={true} // Forzar renderizado táctil/simplificado
                        forcedLeg={'DERECHA'}
                        dashboardLayer={null}
                        propFlipX={face1 === 'anterior-mmii' || face1 === 'lateral-mmii'}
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
                    <div className="flex-1 w-full h-full relative flex items-center justify-center p-4 min-h-0 overflow-hidden">
                        <ModularSvgViewerCore
                            viewKey={face2}
                            state={{ ...state, leg: 'IZQUIERDA', isAtlasMode: true, toolFilter: 'ssr' }}
                            actions={actions}
                            THEME={THEME}
                            DynamicPointLayer={DynamicPointLayer}
                            MASTER_TOOLS={MASTER_TOOLS}
                            isMobile={true}
                            forcedLeg={'IZQUIERDA'}
                            dashboardLayer={null}
                            propFlipX={face2 === 'anterior-mmii' || face2 === 'lateral-mmii'}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
