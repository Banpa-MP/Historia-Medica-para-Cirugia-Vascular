import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ChevronsUp, ChevronsDown, RefreshCw } from 'lucide-react';
import { ModularSvgViewerCore } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS, TOOLS_MAP } from './constants/PhysioMapConstants';

export default function AtlasOverlayView({ atlasState, onClose, state, actions, DynamicPointLayer, toolsToDisplay, renderToolButton }) {
    const { face, leg } = atlasState;
    const [currentLeg, setCurrentLeg] = useState(leg);
    const [viewMode, setViewMode] = useState(face === 'ANTERIOR' || face === 'POSTERIOR' ? 'ANT_POS' : 'MED_LAT');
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

                {/* COLUMNA CENTRAL (Paleta de Herramientas y Botón de Rotación) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mt-12 md:mt-16 z-[250] flex flex-col items-stretch pointer-events-auto pb-4 pt-4">
                    
                    {/* BOTÓN VOLVER (NUEVA UBICACIÓN) */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); onClose(); }}
                        className="mb-6 w-full aspect-square rounded-full bg-yellow-500/20 border-2 border-yellow-500 flex flex-col items-center justify-center text-yellow-500 font-bold hover:bg-yellow-500/30 hover:text-yellow-400 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_0_20px_rgba(234,179,8,0.4)] relative"
                        title="Volver a la vista principal"
                    >
                        <ChevronLeft size={24} className="mb-0.5 -ml-1" />
                        <span className="text-[8px] uppercase tracking-widest">Volver</span>
                    </button>
                    {toolsToDisplay.length > 0 && (
                        <div className="bg-[#171717]/80 backdrop-blur-xl border border-white/10 p-2 md:p-3 rounded-[40px] shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex flex-col items-center gap-2 md:gap-3 transition-all duration-300">
                            {displayedTools.map((toolId) => {
                                const tool = MASTER_TOOLS.find(t => t.id === toolId);
                                if (!tool) return null;
                                const ToolIcon = tool.icon;
                                // Destacar ligeramente si está asignado
                                const isAssigned = assignedToolsOnLeg.has(tool.id);
                                const isActive = isAssigned || (state.activeElement && state.activeToolIds.includes(tool.id)); // Resaltar si está asignado o es la herramienta activa actual.
                                const isToolDisabled = false;
                                return (
                                    <div key={`atlas-tool-${tool.id}`} className="scale-[0.85] md:scale-100 hover:scale-100 transition-transform origin-center">
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                actions.handleToolClick(tool.id);
                                            }}
                                            className="flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all touch-none active:scale-90 hover:scale-110 cursor-pointer" 
                                            style={{ filter: isActive ? `drop-shadow(0px 0px 10px ${tool.hex})` : 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5))' }}
                                        >
                                            <ToolIcon className="w-8 h-8 md:w-10 md:h-10 pointer-events-none transition-opacity" style={{ color: isActive ? tool.hex : THEME.textMuted, opacity: (!isActive) ? 0.8 : 1 }} />
                                            <span className="text-[7px] md:text-[8px] uppercase tracking-widest font-bold mt-1 text-center px-0.5 leading-tight drop-shadow-md" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>{tool.name}</span>
                                        </button>
                                    </div>
                                );
                            })}
                            
                            {/* Botón conmutador para paginar */}
                            {hasMorePages && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setCurrentPage((prev) => (prev + 1) % totalPages); }}
                                    className="w-12 h-12 rounded-full bg-white/5 border border-white/20 flex flex-col items-center justify-center text-gray-400 font-bold hover:bg-white/10 hover:text-white hover:scale-110 active:scale-95 transition-all mt-2"
                                    title={`Página ${currentPage + 1} de ${totalPages}`}
                                >
                                    <ChevronsDown size={20} />
                                    <span className="text-[10px] opacity-70 leading-none">{currentPage + 1}/{totalPages}</span>
                                </button>
                            )}
                        </div>
                    )}

                    {/* BOTÓN CONMUTADOR DE ROTACIÓN DE ICONOS APILADOS */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); setLegRotationOffset(prev => prev + 1); }}
                        className="mt-6 w-full aspect-square rounded-full bg-indigo-500/20 border-2 border-indigo-500 flex flex-col items-center justify-center text-indigo-400 font-bold hover:bg-indigo-500/30 hover:text-indigo-300 hover:scale-[1.05] active:scale-95 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] relative"
                        title="Rotar orden de iconos apilados en la pierna"
                    >
                        <RefreshCw size={20} className="mb-0.5" />
                        <span className="text-[8px] uppercase tracking-widest">Rotar</span>
                    </button>
                </div>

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
                        state={{ ...state, leg: currentLeg, isAtlasMode: true, toolFilter: 'ssr', legRotationOffset }}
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
