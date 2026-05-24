import React, { useMemo } from 'react';
import { ModularSvgViewer } from './ModularSvgViewer';
import { THEME, MASTER_TOOLS } from './constants/PhysioMapConstants';

export const ModularBilateralSvgViewer = ({ state, actions, DynamicPointLayer, visibleTools, isMobile }) => {
    // swipeState: 1 (Frontal), 2 (Trasera), 3 (Plantar)
    const bilateralSwipeState = state.bilateralSwipeState || 1;

    

    return (
        <div 
            className="w-full h-full flex flex-col items-center justify-center p-0 overflow-hidden bg-transparent"
            onPointerDown={(e) => {
                const targetTag = e.target.tagName.toLowerCase();
                if (state.activeElement) {
                    actions.setActiveElement(null);
                } else if (targetTag === 'svg' || targetTag === 'div' || targetTag === 'main') {
                    // Iterar entre las vistas 1 y 2 (Se omite la 3 temporalmente por UX)
                    actions.setBilateralSwipeState(bilateralSwipeState >= 2 ? 1 : bilateralSwipeState + 1);
                }
            }}
        >
            <div className="flex-1 w-full flex flex-row items-center justify-center p-0 gap-0">
                <div className="w-full h-full pointer-events-auto flex items-center justify-center transform md:scale-110">
                    <ModularSvgViewer 
                         viewKey={`bilateral-swipe-${bilateralSwipeState}`}
                         state={{ ...state, currentDetailedView: `bilateral-swipe-${bilateralSwipeState}` }} 
                         actions={actions}
                         THEME={THEME}
                         DynamicPointLayer={DynamicPointLayer}
                         MASTER_TOOLS={MASTER_TOOLS}
                         isMobile={isMobile}
                         visibleTools={visibleTools}
                         forcedLeg="AMBAS" // Para evitar problemas de filtrado si los hay
                    />
                </div>
            </div>
        </div>
    );
};