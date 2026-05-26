import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ModularSvgViewerCore } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS, IconDrawGeneric } from './constants/PhysioMapConstants';

export default function AtlasOverlayView({ atlasState, onClose, state, actions, DynamicPointLayer }) {
    const { face } = atlasState;
    
    // Mapping faces to indices for easy rotation
    const FACES_MAP = ['anterior-mmii', 'posterior-mmii', 'medial-mmii', 'lateral-mmii'];
    const faceToIndex = {
        'ANTERIOR': 0,
        'POSTERIOR': 1,
        'MEDIAL': 2,
        'LATERAL': 3
    };
    
    const initialIndex = faceToIndex[face] !== undefined ? faceToIndex[face] : 0;
    const [leftFaceIndex, setLeftFaceIndex] = useState(initialIndex);
    const [rightFaceIndex, setRightFaceIndex] = useState(initialIndex);
    
    const faceLeft = FACES_MAP[leftFaceIndex];
    const faceRight = FACES_MAP[rightFaceIndex];

    const getFaceLabel = (f) => {
        if (f === 'anterior-mmii') return 'Cara Anterior';
        if (f === 'posterior-mmii') return 'Cara Posterior';
        if (f === 'medial-mmii') return 'Cara Medial';
        if (f === 'lateral-mmii') return 'Cara Lateral';
        return '';
    };

    // Dynamic drawing tools based on state.toolFilter
    const DRAW_TOOLS_MAP = {
        cutaneo: ['draw_cutaneo_1', 'draw_cutaneo_2', 'draw_cutaneo_3'],
        venoso: ['draw_venoso_1', 'draw_venoso_2', 'draw_venoso_3'],
        linfatico: ['draw_linfatico_1', 'draw_linfatico_2', 'draw_linfatico_3'],
        arterial: ['draw_arterial_1', 'draw_arterial_2', 'draw_arterial_3'],
    };
    const activeToolSet = DRAW_TOOLS_MAP[state.toolFilter];

    return (
        <div 
            className="absolute inset-0 z-[200] backdrop-blur-xl flex flex-col pointer-events-auto overflow-hidden animate-in fade-in zoom-in-95 duration-300 pt-16 pb-24"
            style={{ backgroundColor: 'rgba(23, 23, 23, 0.95)' }}
            onClick={(e) => {
                // If they click on the dark background, we close it
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            {/* Contenido (2 cajas: Izquierda y Derecha) */}
            <div className="flex-1 flex flex-row items-center justify-center px-4 gap-4 md:gap-12 overflow-hidden relative" onClick={(e) => { if(e.target === e.currentTarget) onClose(); }}>
                
                {/* BOTÓN ROTAR IZQUIERDA */}
                <div className="absolute left-2 md:left-6 top-[65%] -translate-y-1/2 z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setLeftFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-3 md:p-4 rounded-full bg-yellow-500/20 border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500/30 hover:text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.4)] transition-all active:scale-95"
                        title="Rotar cara Izquierda"
                    >
                        <RefreshCw size={24} />
                    </button>
                </div>

                {/* BOTÓN ROTAR DERECHA */}
                <div className="absolute right-2 md:right-6 top-[65%] -translate-y-1/2 z-[300]">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setRightFaceIndex(prev => (prev + 1) % 4); }}
                        className="p-3 md:p-4 rounded-full bg-yellow-500/20 border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500/30 hover:text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.4)] transition-all active:scale-95"
                        title="Rotar cara Derecha"
                    >
                        <RefreshCw size={24} />
                    </button>
                </div>

                {/* COLUMNA CENTRAL (Paleta de Herramientas de Lápices) */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 mt-12 md:mt-16 z-[250] flex flex-col items-stretch pointer-events-auto pb-4 pt-4">
                    <div className="bg-[#171717]/80 backdrop-blur-xl border border-white/10 p-2 md:p-3 rounded-[40px] shadow-[0_10px_35px_rgba(0,0,0,0.8)] flex flex-col items-center gap-2 md:gap-3 transition-all duration-300">
                        {[0, 1, 2].map((idx) => {
                            const toolId = activeToolSet ? activeToolSet[idx] : null;
                            const tool = toolId ? MASTER_TOOLS.find(t => t.id === toolId) : null;
                            
                            const isActive = tool && state.activeElement && state.activeToolIds.includes(tool.id);
                            
                            const color = tool ? tool.hex : '#525252';
                            const IconComp = tool ? tool.icon : IconDrawGeneric;
                            
                            return (
                                <div key={`draw-tool-${idx}`} className="scale-[0.85] md:scale-100 hover:scale-100 transition-transform origin-center">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (toolId) actions.handleToolClick(toolId);
                                        }}
                                        className={`flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/10 border border-white/20 transition-all touch-none ${toolId ? 'cursor-pointer active:scale-90 hover:scale-110' : 'cursor-not-allowed opacity-50'}`} 
                                        style={{ filter: isActive ? `drop-shadow(0px 0px 10px ${color})` : (toolId ? `drop-shadow(0px 4px 6px rgba(0,0,0,0.5))` : 'none'), borderColor: isActive ? color : undefined }}
                                        title={toolId ? tool.name : 'Selecciona un sistema abajo para activar los trazos'}
                                    >
                                        <IconComp className="w-8 h-8 md:w-10 md:h-10 pointer-events-none transition-opacity" style={{ color: isActive ? color : (toolId ? color : '#525252'), opacity: (!isActive && toolId) ? 0.8 : 1 }} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* CAJA IZQUIERDA (Pierna Izquierda) */}
                <div className="w-1/2 h-full max-h-full relative flex flex-col bg-black/40 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    <div className="w-full bg-black/60 backdrop-blur-md py-2 px-4 border-b border-white/10 flex justify-between items-center z-10 shrink-0">
                        <span className="text-white/80 uppercase tracking-widest font-bold text-xs md:text-sm">
                            {getFaceLabel(faceLeft)}
                        </span>
                        <span className="text-yellow-500/80 font-bold text-xs md:text-sm tracking-wider uppercase">
                            IZQUIERDA
                        </span>
                    </div>
                    <div className="flex-1 relative flex items-center justify-center p-2">
                        <ModularSvgViewerCore
                            viewKey={faceLeft}
                            state={{ ...state, leg: 'IZQUIERDA', isAtlasMode: true, toolFilter: state.toolFilter, legRotationOffset: 0 }}
                            actions={actions}
                            THEME={THEME}
                            DynamicPointLayer={DynamicPointLayer}
                            MASTER_TOOLS={MASTER_TOOLS}
                            isMobile={true}
                            forcedLeg={'IZQUIERDA'}
                            dashboardLayer={null}
                            flipX={faceLeft === 'posterior-mmii' || faceLeft === 'lateral-mmii'}
                        />
                    </div>
                </div>

                {/* CAJA DERECHA (Pierna Derecha) */}
                <div className="w-1/2 h-full max-h-full relative flex flex-col bg-black/40 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
                    <div className="w-full bg-black/60 backdrop-blur-md py-2 px-4 border-b border-white/10 flex justify-between items-center z-10 shrink-0">
                        <span className="text-white/80 uppercase tracking-widest font-bold text-xs md:text-sm">
                            {getFaceLabel(faceRight)}
                        </span>
                        <span className="text-yellow-500/80 font-bold text-xs md:text-sm tracking-wider uppercase">
                            DERECHA
                        </span>
                    </div>
                    <div className="flex-1 relative flex items-center justify-center p-2">
                        <ModularSvgViewerCore
                            viewKey={faceRight}
                            state={{ ...state, leg: 'DERECHA', isAtlasMode: true, toolFilter: state.toolFilter, legRotationOffset: 0 }}
                            actions={actions}
                            THEME={THEME}
                            DynamicPointLayer={DynamicPointLayer}
                            MASTER_TOOLS={MASTER_TOOLS}
                            isMobile={true}
                            forcedLeg={'DERECHA'}
                            dashboardLayer={null}
                            flipX={faceRight === 'posterior-mmii' || faceRight === 'lateral-mmii'}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
