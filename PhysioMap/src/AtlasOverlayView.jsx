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
    
    const face1 = viewMode === 'ANT_POS' ? 'anterior' : 'medial';
    const face2 = viewMode === 'ANT_POS' ? 'posterior' : 'lateral';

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
            className="absolute inset-0 z-[200] backdrop-blur-xl flex flex-col pointer-events-auto overflow-hidden animate-in fade-in zoom-in-95 duration-300"
            style={{ backgroundColor: 'rgba(23, 23, 23, 0.95)' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-white/10 shrink-0 shadow-lg">
                <div className="flex items-center gap-4">
                    <button onClick={onClose} className="p-2.5 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h2 className="text-white text-xl md:text-2xl font-bold tracking-wide">
                            Vista Atlas Bi-Cara <span className="text-yellow-500 font-light">| {currentLeg}</span>
                        </h2>
                        <p className="text-gray-400 text-xs md:text-sm uppercase tracking-widest mt-0.5">
                            {viewMode === 'ANT_POS' ? 'Anterior & Posterior' : 'Medial & Lateral'}
                        </p>
                    </div>
                </div>
                
                <div className="hidden md:flex flex-col items-end mr-4">
                    <span className="text-gray-500 text-xs uppercase tracking-widest font-bold">Instrucción</span>
                    <span className="text-gray-400 text-sm">Arrastre lateral para cambiar cara</span>
                </div>
            </div>
            
            {/* Contenido (2 caras) */}
            <div className="flex-1 flex flex-row items-center justify-center p-4 gap-4 md:gap-12 overflow-hidden relative">
                
                {/* Indicadores de Swipe (sutiles) */}
                <div className="absolute left-2 md:left-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center">
                    <ChevronLeft className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>
                <div className="absolute right-2 md:right-8 top-1/2 -translate-y-1/2 opacity-20 flex flex-col items-center">
                    <ChevronRight className="w-8 h-8 md:w-12 md:h-12 text-white animate-pulse" />
                </div>

                {/* CARA 1 */}
                <div className="w-1/2 h-full relative flex items-center justify-center bg-black/20 rounded-3xl border border-white/5 shadow-inner">
                    <span className="absolute top-4 left-4 text-white/40 uppercase tracking-widest font-bold text-lg pointer-events-none">
                        {face1}
                    </span>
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

                {/* CARA 2 */}
                <div className="w-1/2 h-full relative flex items-center justify-center bg-black/20 rounded-3xl border border-white/5 shadow-inner">
                    <span className="absolute top-4 right-4 text-white/40 uppercase tracking-widest font-bold text-lg pointer-events-none">
                        {face2}
                    </span>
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
                        flipX={face2 === 'posterior' || face2 === 'lateral'} // Espejar caras traseras
                    />
                </div>
            </div>
        </div>
    );
}
