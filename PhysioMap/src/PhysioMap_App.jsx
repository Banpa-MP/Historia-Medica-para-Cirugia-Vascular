import React, { useState, useEffect, useRef } from 'react';
import { Activity, MousePointerClick, AlertTriangle, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Droplet, Sparkles, Copy, X, Plus, CornerUpLeft, Settings2, Save, Flame, Snowflake, ActivitySquare, Trash2, Edit2, Camera, Waves, Info, ShieldAlert, CheckCircle2, Circle, ListChecks, Stethoscope, Power, User, History, Check, Bug, ClipboardList, Eye, Zap, TrendingDown, Ban, Minimize2, Radio, Target, GitCommit, CircleDot, Droplets, Layers, SplitSquareHorizontal, Wind, Menu, Hand, Search } from 'lucide-react';

/* =========================================================================================
   GLOSARIO Y TERMINOLOGÍA OFICIAL (NO CAMBIAR)
   =========================================================================================
   Para asegurar una comunicación clínica y técnica perfecta, usamos este vocabulario:
   
   1. PIERNAS (Las 4 Pestañas de Trabajo / Capas de Información):
      - COA (Copia A / Signos Vasculares)
      - COB (Copia B / Síntomas Sensoriales)
      - COC (Copia C / Dermatológico)
      - COD (Copia D / Diagnóstico Macro - Antes conocida como SIN)
      *NOTA: Cada una de estas "PIERNAS" sirve para recoger información distinta.

   2. Vistas Anatómicas (Las 4 Caras Físicas de la pierna):
      - Anterior
      - Posterior
      - Medial
      - Lateral
      *NOTA: Cada PIERNA tiene estas 4 Vistas Anatómicas.

   3. Dashboard VMP (Menú Principal):
      - La pantalla resumen donde se ven 4 piernas (por extremidad) todas juntas 
        al mismo tiempo para dar un panorama general instantáneo al cirujano.
   =========================================================================================
*/

// --- UTILIDADES FRAPPE ---
import {
  getFrappe, getForm, THEME, UI_CLASSES,
  IconSignos, IconPulseNormal, IconPulseDim, IconPulseAbsent, IconBruit, IconLeg, IconHandLeft, IconHandRight, IconFoot, IconLegFront, IconLegBack, IconLegsL, IconUlcerVenous, IconUlcerArterial, IconUlcerNeuro, IconNecrosis, IconEdema, IconCyanosis, IconRubor, IconPallor, IconHairLoss, IconAmputation, IconVarices, IconSpiderVeins, IconThickNails, IconOchre, IconLipodermato, IconHealedUlcer, IconCorona, IconStemmer, IconPapilloma, IconOrangeSkin, IconLymphorrhea, IconEczema, IconCapillaryRefill, IconBuerger, IconClaudication, IconVesicles, IconRestPain, IconHeaviness, IconCramps, IconItching, IconBurning, IconCircleCross, IconScalpel, IconDrawVarice, IconDrawTelangiectasia, IconDrawGeneric, IconBone, IconCrepitus, IconSensation,
  MASTER_TOOLS, PROTOCOLS_DEF, TOOLS_MAP, ZONAL_TOOLS, SSR_TOOLS, OTROS_TOOLS, DEFAULT_TOOL_GRIDS, PUNTOS_ANATOMICOS, normalizeLabelText, PATHS_PC, PATHS_MOBILE
} from './constants/PhysioMapConstants';
import { ModularSvgViewer } from './ModularSvgViewer';
import MAPAS_MATRIX from './data/MapasMatrix.json';
const getArray = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);

// ============================================================================
// COMPONENTES DE INTERFAZ Y RENDERIZADO
// ============================================================================

const SmartInput = ({ value, onChange, placeholder, className, style, type="text", step, inputMode }) => {
    const [localVal, setLocalVal] = useState(value || '');
    useEffect(() => { setLocalVal(value || ''); }, [value]);

    return (
        <input 
            type={type} step={step} inputMode={inputMode}
            value={localVal} 
            onChange={e => setLocalVal(e.target.value)} 
            onBlur={() => { if (localVal !== (value || '')) onChange(localVal); }} 
            placeholder={placeholder} className={className} style={style} 
        />
    );
};

const Toast = ({ message, onClose }) => {
    useEffect(() => {
        if (message) { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }
    }, [message, onClose]);
    if (!message) return null;
    return (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top-4 fade-in duration-300">
            <div className="bg-red-500/90 backdrop-blur text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-3 border border-red-400">
                <AlertTriangle className="w-5 h-5" />
                <span className="text-xs font-bold tracking-wide">{message}</span>
                <button onClick={onClose} className="p-1 hover:bg-white/20 rounded"><X className="w-3 h-3" /></button>
            </div>
        </div>
    );
};

const SidebarLeft = ({ state, actions }) => {
  const { isLeftHanded, thumbOffset, activeElement, examStates, toolPage, workOrder, isExamStarted, toolFilter } = state;
  const { setIsLeftHanded, setThumbOffset, handleToolClick, setToolPage, setGlobalExamStates, setToolFilter, setActiveElement, setViewSegment, setMobileSubView, setLeg } = actions;
  
  const [pressedTool, setPressedTool] = useState(null);
  const [showSettings, setShowSettings] = useState(false); 
  const fileInputRef = useRef(null);

  // Auto-cambiar el filtro de herramientas basado en la anatomía seleccionada
  useEffect(() => {
      if (activeElement && activeElement.id) {
          if (activeElement.id.startsWith('SIN-')) {
              if (toolFilter !== 'sintoma') setToolFilter('sintoma');
          } else if (activeElement.id.startsWith('COA-')) {
              if (toolFilter !== 'vascular') setToolFilter('vascular');
          }
      }
  }, [activeElement, toolFilter, setToolFilter]);

  // Pre-computar los hallazgos asignados si estamos en modo General (ssr)
  const assignedToolIds = React.useMemo(() => {
      const ids = new Set();
      if (state.toolFilter === 'ssr' && state.examStates) {
          Object.values(state.examStates).forEach(nodeState => {
              if (!nodeState) return;
              Object.values(nodeState).forEach(val => {
                  getArray(val).forEach(id => {
                      if (id && id !== 'unmapped') ids.add(id);
                  });
              });
          });
      }
      return ids;
  }, [state.examStates, state.toolFilter]);

  // 1. Filtrar herramientas unificadas automáticamente por la copia (toolFilter)
  const currentCategoryToolsFiltered = state.activeToolIds.filter(toolId => {
      const tool = TOOLS_MAP[toolId];
      if (!tool) return false;
      
      // Ocultar herramientas de grado de pulso de la botonera (se manejan en nodos externos)
      if (['pulse_normal', 'pulse_dim', 'pulse_absent'].includes(toolId)) return false;
      
      const ULCERA_TOOLS = ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'amputation', 'healed_ulcer'];
      
      // Filtros semánticos de la aplicación
      if (state.toolFilter === 'ssr') {
          return assignedToolIds.has(toolId);
      } else if (state.toolFilter === 'sintoma') {
          return tool.type === 'sintoma';
      } else if (state.toolFilter === 'ulcera') {
          return ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'venas') {
          return tool.type === 'signo' && tool.system === 'venoso' && !ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'piel') {
          return tool.type === 'signo' && (tool.system === 'linfatico' || tool.category === 'piel') && tool.system !== 'venoso' && !ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'arterial') {
          return tool.type === 'signo' && (tool.system === 'arterial' || tool.category === 'pulso') && !ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'quirurgico') {
          return tool.category === 'intervencion' || tool.category === 'otro' || toolId.startsWith('draw_');
      } else if (state.toolFilter === 'antecedente') {
          return tool.type === 'antecedente';
      } else {
          return false;
      }
  });

  const gridSlots = Array(10).fill(null);
  
  if (state.leftPanelMode !== 'tools') {
      gridSlots[0] = { type: 'VIEW_CAT', id: 'VIEW_LEG_L', name: 'Pierna Izq', icon: IconHandLeft, hex: '#FFFFFF', action: () => setLeg('IZQUIERDA'), active: state.leg === 'IZQUIERDA' };
      gridSlots[1] = { type: 'VIEW_CAT', id: 'VIEW_LEG_R', name: 'Pierna Der', icon: IconHandRight, hex: '#FFFFFF', action: () => setLeg('DERECHA'), active: state.leg === 'DERECHA' };
      gridSlots[2] = { type: 'VIEW_TOOL', id: 'anterior', name: 'Comp. Anterior', icon: IconLegFront, action: () => { setViewSegment('PIERNA'); setMobileSubView('anterior'); }, active: state.viewSegment === 'PIERNA' && state.mobileSubView === 'anterior' };
      gridSlots[3] = { type: 'VIEW_TOOL', id: 'posterior', name: 'Comp. Posterior', icon: IconLegBack, action: () => { setViewSegment('PIERNA'); setMobileSubView('posterior'); }, active: state.viewSegment === 'PIERNA' && state.mobileSubView === 'posterior' };
      
      gridSlots[4] = { type: 'VIEW_TOOL', id: 'lateral', name: 'Comp. Lateral', icon: IconLeg, action: () => { setViewSegment('PIERNA'); setMobileSubView('lateral'); }, active: state.viewSegment === 'PIERNA' && state.mobileSubView === 'lateral' };
      gridSlots[5] = { type: 'VIEW_TOOL', id: 'medial', name: 'Comp. Medial', icon: IconLeg, transform: 'scaleX(-1)', action: () => { setViewSegment('PIERNA'); setMobileSubView('medial'); }, active: state.viewSegment === 'PIERNA' && state.mobileSubView === 'medial' };
      
      gridSlots[6] = { type: 'VIEW_TOOL', id: 'plantar', name: 'Plantar', icon: IconFoot, action: () => { setViewSegment('PIE'); setMobileSubView('plantar'); }, active: state.viewSegment === 'PIE' && state.mobileSubView === 'plantar' };
  }

  const displaySlots = [];
  for (let row = 0; row < 5; row++) {
      const rData = [gridSlots[row*2], gridSlots[row*2+1]];
      if (isLeftHanded) rData.reverse();
      displaySlots.push(...rData);
  }

  const leftTools = [];
  const rightTools = [];
  if (state.leftPanelMode === 'tools') {
      const half = Math.ceil(currentCategoryToolsFiltered.length / 2);
      leftTools.push(...currentCategoryToolsFiltered.slice(0, half));
      rightTools.push(...currentCategoryToolsFiltered.slice(half));
  }

  const renderToolButton = (toolId) => {
      const tool = TOOLS_MAP[toolId];
      if(!tool) return null;

      let isActive = false;
      const isDrawingTool = ['draw_varice', 'draw_telangiectasia', 'draw_green', 'draw_yellow'].includes(toolId);
      
      if (isDrawingTool) {
          isActive = state.activeDrawingTool === toolId;
      } else if (activeElement) {
          const targetElementIds = activeElement.targetIds || (activeElement.targetId ? [activeElement.targetId] : [activeElement.id]);
          const cat = tool.category;
          if (targetElementIds.length > 0) {
              isActive = targetElementIds.every(tid => {
                  const sState = examStates[tid] || {};
                  const currentArr = Array.isArray(sState[cat]) ? sState[cat] : (sState[cat] && sState[cat] !== 'unmapped' ? [sState[cat]] : []);
                  return currentArr.includes(toolId);
              });
          }
      }

      const colorRender = tool.hex;
      
      let isToolDisabled = !activeElement || !isExamStarted;
      if (!isToolDisabled) {
          const ULCERA_TOOLS = ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'amputation'];
          if (state.toolFilter === 'sintoma') {
              isToolDisabled = tool.type !== 'sintoma' && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else if (state.toolFilter === 'ulcera') {
              isToolDisabled = !ULCERA_TOOLS.includes(toolId) && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else if (state.toolFilter === 'vascular') {
              const isVascular = tool.type === 'signo' && (tool.system === 'arterial' || tool.system === 'venoso') && (tool.category !== 'piel' || toolId === 'varices' || toolId === 'telangiectasia' || toolId === 'edema');
              isToolDisabled = (!isVascular || ULCERA_TOOLS.includes(toolId)) && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else if (state.toolFilter === 'dermatologico') {
              const isDerma = tool.type === 'signo' && (tool.system === 'linfatico' || tool.category === 'piel');
              isToolDisabled = (!isDerma || ULCERA_TOOLS.includes(toolId)) && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else if (state.toolFilter === 'antecedente') {
              isToolDisabled = tool.type !== 'antecedente' && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else if (state.toolFilter === 'otros') {
              isToolDisabled = ULCERA_TOOLS.includes(toolId) && toolId !== 'photo' && !toolId.startsWith('draw_');
          } else {
              isToolDisabled = (tool.type === 'sintoma' || tool.category === 'pulso') && toolId !== 'photo' && !toolId.startsWith('draw_');
          }
      }
      
      if (tool.type === 'dibujo') isToolDisabled = false;
      const ToolIcon = tool.icon;

      return (
          <button 
              key={`tool-${toolId}`} onClick={(e) => {
                  e.stopPropagation();
                  if (activeElement && isExamStarted) {
                      if (isDrawingTool) actions.setActiveDrawingTool(state.activeDrawingTool === toolId ? null : toolId);
                      else if (toolId === 'photo') fileInputRef.current.click();
                      else actions.handleToolClick(toolId);
                  }
              }} 
              onPointerDown={() => setPressedTool(toolId)} onPointerUp={() => setPressedTool(null)} onPointerLeave={() => setPressedTool(null)}
              onContextMenu={(e) => e.preventDefault()}
              className={`flex flex-col items-center justify-center w-14 h-14 md:w-16 md:h-16 rounded-full transition-all touch-none ${isToolDisabled ? 'opacity-30 grayscale cursor-not-allowed' : 'active:scale-90 hover:scale-110 cursor-pointer'}`} 
              style={{ filter: isActive ? `drop-shadow(0px 0px 10px ${colorRender})` : 'drop-shadow(0px 4px 6px rgba(0,0,0,0.5))' }} disabled={isToolDisabled}
          >
              <ToolIcon className="w-8 h-8 md:w-10 md:h-10 pointer-events-none transition-opacity" style={{ color: isActive ? colorRender : THEME.textMuted, opacity: (!isActive) ? 0.8 : 1 }} />
              <span className="text-[7px] md:text-[8px] uppercase tracking-widest font-bold mt-1 text-center px-0.5 leading-tight drop-shadow-md" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>{tool.name}</span>
          </button>
      );
  };

  const handlePhotoUpload = (e) => {
      const file = e.target.files[0];
      if (file && activeElement) {
          const reader = new FileReader();
          reader.onload = (event) => {
              setGlobalExamStates(prev => ({
                  ...prev, [state.leg]: { 
                      ...prev[state.leg], 
                      [activeElement.id]: { ...(prev[state.leg][activeElement.id] || {}), foto: event.target.result } 
                  }
              }));
          };
          reader.readAsDataURL(file);
      }
  };

  const activeToolInfo = pressedTool && pressedTool !== 'NEXT_PAGE' && pressedTool !== 'PREV_PAGE' ? TOOLS_MAP[pressedTool] : null;
  const doctorName = typeof window !== 'undefined' && window.frappe?.session?.user_fullname ? window.frappe.session.user_fullname : 'Dr. Usuario Activo';

  return (
    <>
    <aside className={`w-[210px] flex flex-col z-[100] shrink-0 h-full transition-transform duration-300 md:-translate-y-[30px] max-md:fixed max-md:top-0 max-md:bottom-[30px] max-md:pb-[30px] pointer-events-none ${isLeftHanded ? 'max-md:right-0' : 'max-md:left-0'} ${!state.isMobilePanelOpen ? (isLeftHanded ? 'max-md:translate-x-full' : 'max-md:-translate-x-full') : 'max-md:translate-x-0'}`} style={{ backgroundColor: 'transparent' }}>
      
      <input type="file" ref={fileInputRef} hidden onChange={handlePhotoUpload} accept="image/*" id="global-camera-input" />

      <div className="h-14 px-4 shrink-0 flex items-center justify-between relative pointer-events-auto" style={{ backgroundColor: 'transparent' }}>
        <div className="flex items-center gap-2">
          <ActivitySquare className="w-5 h-5 text-yellow-500" />
          <div className="flex flex-col">
            <h1 className="text-[14px] font-bold leading-none tracking-tight">PhysioMap <span className="font-light" style={{ color: THEME.textMuted }}>Pro</span></h1>
            <span className="text-[7px] uppercase tracking-[0.2em] font-bold text-yellow-500 text-right mt-0.5">{state.leftPanelMode === 'views' ? 'Topografía Anatómica' : 'Signos y Síntomas'}</span>
          </div>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className="p-1.5 rounded-md transition-colors" style={{ backgroundColor: showSettings ? THEME.bgHover : 'transparent' }}>
            <Settings2 size={18} className={showSettings ? 'text-yellow-400' : 'text-gray-400'} />
        </button>

        {showSettings && (
            <div className="absolute top-14 right-2 w-48 rounded-xl shadow-2xl border p-3 flex flex-col gap-3 z-50 animate-in fade-in zoom-in-95" style={{ backgroundColor: THEME.bgSurface, borderColor: THEME.border }}>
                <span className="text-[9px] uppercase tracking-widest font-bold text-gray-400 border-b border-white/10 pb-1">Ergonomía</span>
                <button onClick={() => {setIsLeftHanded(!isLeftHanded); setShowSettings(false);}} className="text-[11px] font-bold text-left hover:text-yellow-400 transition-colors flex items-center justify-between">
                    <span>{isLeftHanded ? 'Modo Zurdo' : 'Modo Diestro'}</span>
                    <span className="text-[16px]">{isLeftHanded ? '🖐️' : '🤚'}</span>
                </button>
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-left text-gray-300">Altura Pulgar</span>
                        <span className="text-[10px] font-mono text-yellow-500">{thumbOffset}px</span>
                    </div>
                    <input type="range" min="0" max="300" value={thumbOffset} onChange={(e) => setThumbOffset(Number(e.target.value))} className="w-full h-1 bg-black/40 rounded-lg appearance-none cursor-pointer accent-yellow-500" />
                </div>
                
                <div className="w-full h-[1px] bg-white/10 mt-1 mb-1"></div>
                <button onClick={() => {actions.setShowLegend(!state.showLegend); setShowSettings(false);}} className="text-[11px] font-bold text-left hover:text-yellow-400 transition-colors flex items-center justify-between">
                    <span>Mostrar Leyenda</span>
                    <Info size={14} className={state.showLegend ? 'text-yellow-400' : 'text-gray-400'} />
                </button>
            </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-3 transition-all flex-1 overflow-hidden pointer-events-auto" style={{ backgroundColor: 'transparent' }}>
          {(() => {
              const isHoveredTool = state.hoveredElement && state.hoveredElement.icon;
              const displayTool = activeToolInfo || (isHoveredTool ? state.hoveredElement : null);

              if (displayTool) {
                  const ActiveToolIcon = displayTool.icon;
                  return (
                      <div className="flex flex-col items-center justify-center h-full animate-in fade-in zoom-in duration-150">
                          <ActiveToolIcon className="w-12 h-12 mb-3" style={{ color: displayTool.hex || THEME.cyan }} />
                          <span className="text-[14px] font-bold text-center leading-tight" style={{ color: THEME.textMain }}>{displayTool.name}</span>
                          <span className="text-[9px] uppercase tracking-widest mt-1.5 font-bold" style={{ color: THEME.textMuted }}>
                              {displayTool.category ? displayTool.category.toUpperCase() : ''}
                          </span>
                      </div>
                  );
              }

              return (
                  <div className="flex flex-col gap-0 animate-in fade-in duration-300 h-full overflow-hidden">


                      {/* Banner del Nodo Activo */}
                      <div className="flex items-center justify-center px-2 py-3 rounded-xl border shadow-inner min-h-[50px] shrink-0" style={{ borderColor: THEME.border, backgroundColor: THEME.bgApp }}>
                          {(state.hoveredElement && !state.hoveredElement.icon) ? (
                              <span className="text-[14px] leading-snug font-bold text-center text-yellow-400 px-1 break-words w-full">
                                  {state.hoveredElement.nombre || state.hoveredElement.id}
                              </span>
                          ) : activeElement ? (
                          <span className="text-[14px] leading-snug font-bold text-center text-yellow-500 px-1 break-words w-full">
                              {activeElement.nombre || activeElement.id || "Nodo Activo"}
                          </span>
                      ) : (
                          <span className="text-[10px] text-gray-500 italic text-center uppercase tracking-widest font-bold">Zona Facial</span>
                      )}
                  </div>

                  {/* Indicador de Lateralidad Seleccionada */}
                  <div className="flex items-center justify-center px-2 py-2.5 rounded-xl border shadow-inner w-full my-3 bg-black/20 pointer-events-none" style={{ borderColor: THEME.border }}>
                      <span className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-500">
                          {state.leg === 'DERECHA' ? 'PIERNA DERECHA' : 'PIERNA IZQUIERDA'}
                      </span>
                  </div>

                  {(() => {
                      const targetElementIds = activeElement ? (activeElement.targetIds || (activeElement.targetId ? [activeElement.targetId] : [activeElement.id])) : [];
                      
                      const assignedToolsMap = new Map();
                      targetElementIds.forEach(tId => {
                          const nState = examStates[tId];
                          if (nState) {
                              getArray(nState.pulso).forEach(t => assignedToolsMap.set(t, { type: 'node', cat: 'pulso', id: t }));
                              getArray(nState.piel).forEach(t => assignedToolsMap.set(t, { type: 'node', cat: 'piel', id: t }));
                              getArray(nState.lesion).forEach(t => assignedToolsMap.set(t, { type: 'node', cat: 'lesion', id: t }));
                              getArray(nState.intervencion).forEach(t => assignedToolsMap.set(t, { type: 'node', cat: 'intervencion', id: t }));
                          }
                      });
                      
                      const assignedTools = Array.from(assignedToolsMap.values());
                      
                      state.freehandDrawings.forEach((draw, i) => {
                          assignedTools.push({ type: 'draw', drawIndex: i, id: draw.type });
                      });

                      return (
                          <div className="flex flex-col p-2 rounded-xl border shadow-inner shrink-0 overflow-hidden h-[225px]" style={{ backgroundColor: THEME.bgApp, borderColor: THEME.border }}>
                              {(activeElement || state.freehandDrawings.length > 0) ? (
                                  <div className="flex flex-col h-full w-full">
                                      {(() => {
                                          const totalFindings = assignedTools.length;
                                          const totalPages = Math.ceil(totalFindings / 6);
                                          const safePage = totalPages > 0 && findingsPage >= totalPages ? totalPages - 1 : findingsPage;
                                          const currentFindings = assignedTools.slice(safePage * 6, safePage * 6 + 6);
                                          
                                          return (
                                              <>
                                                  {totalPages > 1 && (
                                                      <button 
                                                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFindingsPage(prev => Math.max(0, prev - 1)); }}
                                                          onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setFindingsPage(prev => Math.max(0, prev - 1)); }}
                                                          disabled={safePage === 0}
                                                          className="w-full py-1 bg-white/5 rounded-md flex justify-center hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:active:scale-100 transition-all shrink-0 mb-1.5 z-20 cursor-pointer"
                                                      >
                                                          <ChevronUp size={14} className="text-white pointer-events-none" />
                                                      </button>
                                                  )}
                                                  
                                                  <div className="flex flex-wrap gap-2.5 content-start flex-1 px-1">
                                                      {assignedTools.length === 0 && (
                                                          <div className="w-full flex justify-center mt-2">
                                                              <span className="text-[10px] text-gray-500 italic">Sin hallazgos</span>
                                                          </div>
                                                      )}
                                                      {currentFindings.map((tData, idx) => {
                                                          const toolDef = TOOLS_MAP[tData.id];
                                                          if(!toolDef) return null;
                                                          const TIcon = toolDef.icon;
                                                          const isDraw = tData.type === 'draw';
                                                          return (
                                                              <div key={`${tData.id}-${isDraw ? tData.drawIndex : idx}`} className="relative flex flex-col items-center justify-center gap-1 p-1.5 rounded-md border bg-black/20 w-[46%]" style={{ borderColor: THEME.border }} title={toolDef.name}>
                                                                  <TIcon size={12} className="w-3 h-3 shrink-0" style={{ color: toolDef.hex }} />
                                                                  <span className="text-[9px] text-white font-medium text-center leading-tight">
                                                                      {toolDef.name} {isDraw ? `#${tData.drawIndex + 1}` : ''}
                                                                  </span>
                                                                  <button 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        if (isDraw) {
                                                                            actions.setFreehandDrawings(prev => ({
                                                                                ...prev,
                                                                                [state.leg]: (prev[state.leg] || []).filter((_, i) => i !== tData.drawIndex)
                                                                            }));
                                                                        } else {
                                                                            setGlobalExamStates(prev => {
                                                                                const legState = { ...prev[state.leg] };
                                                                                targetElementIds.forEach(tid => {
                                                                                    if (legState[tid] && legState[tid][tData.cat]) {
                                                                                        const newArr = getArray(legState[tid][tData.cat]).filter(x => x !== tData.id);
                                                                                        legState[tid] = { ...legState[tid], [tData.cat]: newArr };
                                                                                    }
                                                                                });
                                                                                return { ...prev, [state.leg]: legState };
                                                                            });
                                                                        }
                                                                    }}
                                                                    className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-black rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-md border border-white/20 z-10"
                                                                  >
                                                                    <X size={10} className="text-white font-bold" />
                                                                  </button>
                                                              </div>
                                                          );
                                                      })}
                                                  </div>

                                                  {totalPages > 1 && (
                                                      <button 
                                                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFindingsPage(prev => Math.min(totalPages - 1, prev + 1)); }}
                                                          onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); setFindingsPage(prev => Math.min(totalPages - 1, prev + 1)); }}
                                                          disabled={safePage === totalPages - 1}
                                                          className="w-full py-1 bg-white/5 rounded-md flex justify-center hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:active:scale-100 transition-all shrink-0 mt-auto z-20 cursor-pointer"
                                                      >
                                                          <ChevronDown size={14} className="text-white pointer-events-none" />
                                                      </button>
                                                  )}
                                              </>
                                          );
                                      })()}
                                  </div>
                              ) : (
                                  <div className="flex items-center justify-center h-full opacity-50">
                                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest text-center">Seleccione un Diagnóstico<br/>para la Zona Facial</span>
                                  </div>
                              )}
                          </div>
                      );
                  })()}
              </div>
              );
          })()}
      </div>

      <div className="relative shrink-0 w-full pointer-events-auto" style={{ height: `${320 + thumbOffset}px` }}>
        <div className="absolute w-full px-4 transition-all duration-300 ease-out" style={{ bottom: `${20 + thumbOffset}px` }}>
          {(() => {
              let hasAnyGlobalTool = false;
              if (examStates) {
                  Object.values(examStates).forEach(legState => {
                      if (legState) {
                          Object.values(legState).forEach(nodeState => {
                              if (nodeState && (
                                  (nodeState.pulso && nodeState.pulso.length > 0) || 
                                  (nodeState.piel && nodeState.piel.length > 0) || 
                                  (nodeState.lesion && nodeState.lesion.length > 0) || 
                                  (nodeState.intervencion && nodeState.intervencion.length > 0)
                              )) {
                                  hasAnyGlobalTool = true;
                              }
                          });
                      }
                  });
              }
              
              if (hasAnyGlobalTool || (state.activeToolIds && state.activeToolIds.length > 0)) {
                  return null;
              }
              
              return (
                  <div className="flex justify-between items-center mb-2 px-2 opacity-50">
                      <span className="text-[9px] uppercase tracking-widest font-bold" style={{ color: THEME.textMain }}>Herramientas Topográficas</span>
                  </div>
              );
          })()}

          <div className="flex flex-col gap-2 p-2 rounded-xl shadow-lg border transition-all" style={{ backgroundColor: THEME.bgApp, borderColor: THEME.border }}>
              <div className="grid grid-cols-2 gap-1.5 items-start">
                  {displaySlots.map((slot, index) => {
                      if (!slot) return <div key={`empty-${index}`} className="h-[60px] rounded-xl border border-dashed border-white/10" />;
                      
                      if (slot.type === 'UTILITY') {
                          const isActive = slot.active;
                          const UtilIcon = slot.icon;
                          return (
                              <button 
                                key={`util-${slot.id}`} onClick={slot.action} 
                                className={`flex flex-col items-center justify-center h-[60px] rounded-xl transition-all ${isActive ? 'bg-[#262626] border shadow-inner shadow-black/50' : 'bg-black/20 border hover:bg-white/5 active:scale-95'}`}
                                style={{ borderColor: isActive ? slot.hex : THEME.border }}
                              >
                                  <div className="relative flex items-center justify-center mb-1">
                                      <UtilIcon className="w-6 h-6" style={{ color: isActive ? slot.hex : THEME.textMuted }} />
                                  </div>
                                  <span className="text-[8px] uppercase tracking-widest font-bold" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>{slot.name}</span>
                              </button>
                          );
                      }

                      if (slot.type === 'VIEW_CAT') {
                          const isActiveCat = slot.active;
                          const CatIcon = slot.icon;
                          return (
                              <button 
                                key={`view-cat-${slot.id}`} onClick={slot.action} 
                                className={`flex flex-col items-center justify-center h-[60px] rounded-xl transition-all ${isActiveCat ? 'bg-[#262626] border shadow-inner shadow-black/50' : 'bg-black/20 border hover:bg-white/5 active:scale-95'}`}
                                style={{ borderColor: isActiveCat ? slot.hex : THEME.border }}
                              >
                                  <div className="relative flex items-center justify-center mb-1">
                                      <CatIcon className="w-6 h-6" style={{ color: isActiveCat ? slot.hex : THEME.textMuted }} />
                                  </div>
                                  <span className="text-[8px] uppercase tracking-widest font-bold" style={{ color: isActiveCat ? THEME.textMain : THEME.textMuted }}>{slot.name}</span>
                              </button>
                          );
                      }

                      if (slot.type === 'VIEW_TOOL') {
                          const isActive = slot.active;
                          const ToolIcon = slot.icon;
                          const colorRender = THEME.yellow;
                          let btnStyle = { backgroundColor: isActive ? THEME.bgHover : THEME.bgSurface, borderColor: isActive ? colorRender : THEME.border };
                          
                          return (
                              <button 
                                  key={`view-tool-${slot.id}`} onClick={slot.action}
                                  className={`flex flex-col items-center justify-center h-[60px] rounded-xl border transition-all touch-none active:scale-95 shadow-[0_4px_10px_rgba(0,0,0,0.3)]`} 
                                  style={btnStyle}
                              >
                                  <ToolIcon 
                                      className="w-7 h-7 pointer-events-none transition-opacity" 
                                      style={{ color: isActive ? colorRender : THEME.textMuted, opacity: (!isActive) ? 0.5 : 1, transform: slot.transform || 'none' }} 
                                  />
                                  <span className="text-[8px] uppercase tracking-widest font-bold mt-1" style={{ color: isActive ? THEME.textMain : THEME.textMuted }}>{slot.name}</span>
                              </button>
                          );
                      }

                      // It's a TOOL
                      if (state.leftPanelMode === 'tools') return null; // Renderizado movido a los paneles flotantes laterales
                      return renderToolButton(slot.id);
                  })}
                  </div>

              {/* Utilidades (Reubicadas a la barra inferior) */}
              </div>
          </div>
        </div>
    </aside>

    {/* PANELES LATERALES FLOTANTES DE HERRAMIENTAS (AMBOS LADOS) */}
    {state.leftPanelMode === 'tools' && (
        <>
            {/* Lado Izquierdo */}
            <div className="fixed left-2 md:left-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-[140] pointer-events-none">
                <div className="flex flex-col gap-4 pointer-events-auto">
                    {leftTools.map(toolId => renderToolButton(toolId))}
                </div>
            </div>

            {/* Lado Derecho */}
            <div className="fixed right-2 md:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-4 z-[140] pointer-events-none">
                <div className="flex flex-col gap-4 pointer-events-auto">
                    {rightTools.map(toolId => renderToolButton(toolId))}
                </div>
            </div>
        </>
    )}
    </>
  );
};

// ============================================================================
// CAPA DE RENDERIZADO DE PUNTOS CLÍNICOS Y MAPA TOPOGRÁFICO
// ============================================================================

const DynamicPointLayer = React.memo(({ pointData, coordinates, isPulseNode, nodeId, isSintomaMode, setHoveredElement, onIconClick, isMiniature, baseColor, toolFilter, visibleTools }) => {
    const pulseToolsToHide = ['pulse_normal', 'pulse_dim', 'pulse_absent'];
    const pulso = getArray(pointData.pulso).filter(id => !pulseToolsToHide.includes(id)).map(id => TOOLS_MAP[id]).filter(Boolean);
    
    const piel = getArray(pointData.piel).map(id => TOOLS_MAP[id]).filter(Boolean);
    const lesion = getArray(pointData.lesion).map(id => TOOLS_MAP[id]).filter(Boolean);
    const intervencion = getArray(pointData.intervencion).filter(id => id !== 'amputation').map(id => TOOLS_MAP[id]).filter(Boolean);
    const sintoma = getArray(pointData.sintoma).map(id => TOOLS_MAP[id]).filter(Boolean);

    const allFindings = [...pulso, ...piel, ...lesion, ...intervencion, ...sintoma].filter(tool => {
        if (!toolFilter || toolFilter === 'ssr') return true;
        if (visibleTools && visibleTools.includes(tool.id)) return true;
        return false;
    });
    
    // Garantizar que no se repitan iconos del mismo hallazgo en el mismo nodo
    const uniqueFindings = [];
    const seenIds = new Set();
    for (const f of allFindings) {
        if (!seenIds.has(f.id)) {
            uniqueFindings.push(f);
            seenIds.add(f.id);
        }
    }
    
    if (uniqueFindings.length === 0) return null;
    
    // REGLA CLÍNICA: Ahora se pintan tanto las franjas anatómicas como los íconos superpuestos.
    // La regla anterior que ocultaba los iconos (return null) fue eliminada según la solicitud del usuario.

    if (isMiniature) {
        return (
            <g className="pointer-events-auto cursor-pointer" 
               transform={`translate(${coordinates.x}, ${coordinates.y})`}
               onPointerEnter={(e) => setHoveredElement && setHoveredElement({ element: { nombre: uniqueFindings.map(f => f.name).join(', ') }, e })}
               onPointerLeave={() => setHoveredElement && setHoveredElement(null)}
               onPointerDown={(e) => {
                   e.stopPropagation(); // Evitar que el path padre lo capture si se hace clic directo
                   if (onIconClick) onIconClick();
               }}
            >
                <circle 
                    cx={0} cy={0} r={4} 
                    fill={baseColor || uniqueFindings[0]?.hex || '#fff'} 
                    stroke="rgba(0,0,0,0.5)" 
                    strokeWidth={1}
                    className="transition-transform hover:scale-150 duration-200"
                    style={{ filter: `drop-shadow(0px 2px 4px ${baseColor || uniqueFindings[0]?.hex || 'rgba(0,0,0,0.5)'})` }}
                />
            </g>
        );
    }

    const isDorsalToe = nodeId.includes('dor_o');
    const isPlantarToe = nodeId.includes('pla_o');
    
    return (
      <g className="pointer-events-none" transform={`translate(${coordinates.x}, ${coordinates.y})`}>
          {uniqueFindings.map((tool, idx) => {
              let ox = 0, oy = 0;
              if (isDorsalToe) { ox = -12 - (idx * 14); oy = 0; } 
              else if (isPlantarToe) { ox = 12 + (idx * 14); oy = 0; } 
              else if (isPulseNode) { ox = 18 + (idx * 14); oy = 0; } 
              else if (nodeId.includes('trans_')) {
                  const sign = idx % 2 !== 0 ? 1 : -1;
                  const step = Math.floor((idx + 1) / 2);
                  let spreadY = idx === 0 ? 0 : sign * (step * 18);
                  
                  let centerY = 0;
                  if (isSintomaMode) {
                      if (nodeId.startsWith('ant_')) centerY = 121 - coordinates.y; // Perfect alignment with Pierna
                      else if (nodeId.startsWith('med_')) centerY = 69 - coordinates.y;
                      else if (nodeId.startsWith('lat_')) centerY = 171 - coordinates.y;
                      else if (nodeId.startsWith('pos_')) centerY = 244 - coordinates.y;
                  }
                  
                  oy = centerY + spreadY;
                  ox = 0;
              }
              else {
                  // Calcular altura máxima permitida desde el centro hacia un extremo (con pequeño margen)
                  const maxRadiusY = Math.max(((coordinates.height || 100) / 2) - 10, 0); 
                  
                  let tempY = 0;
                  let tempCol = 0;
                  
                  for(let i = 0; i < idx; i++) {
                      // Intentar mover en Y (0, 18, -18, 36, -36...)
                      if (tempY === 0) {
                          tempY = 18;
                      } else if (tempY > 0) {
                          tempY = -tempY;
                      } else {
                          tempY = -tempY + 18;
                      }
                      
                      // Si excede la altura permitida de la zona, hacer wrap a la siguiente columna
                      if (Math.abs(tempY) > maxRadiusY && i > 0) {
                          tempY = 0; // Reiniciar Y al centro
                          if (tempCol === 0) tempCol = 18;
                          else if (tempCol > 0) tempCol = -tempCol;
                          else tempCol = -tempCol + 18;
                      }
                  }
                  
                  ox = tempCol;
                  oy = tempY;
              }
              const ToolIcon = tool.icon;
              return (
                  <g 
                      key={tool.id} 
                      className="pointer-events-auto cursor-pointer"
                      onMouseEnter={() => setHoveredElement && setHoveredElement(tool)}
                      onMouseLeave={() => setHoveredElement && setHoveredElement(null)}
                      onPointerDown={(e) => {
                          e.stopPropagation();
                          if (onIconClick) onIconClick();
                      }}
                      transform={`translate(${ox}, ${oy}) scale(0.58)`} 
                      filter="drop-shadow(0 1px 1px rgba(0,0,0,0.8))"
                  >
                      <circle cx="0" cy="0" r="12" fill={THEME.bgSurface} stroke={tool.hex} strokeWidth="1.5" opacity="0.9" />
                      <g transform="translate(-12, -12)">
                          <ToolIcon width="24" height="24" color={tool.hex} stroke={tool.hex} fill="none" style={{ color: tool.hex }} />
                      </g>
                  </g>
              );
          })}
      </g>
    );
});

const MapCanvas = ({ state, actions }) => {
  const { leg, activeElement, examStates, isExamStarted, showLegend, currentDetailedView } = state;
  const { setLeg, setActiveElement, setShowLegend, setCurrentDetailedView } = actions;
  
  const assignedToolIds = React.useMemo(() => {
      const ids = new Set();
      if (state.toolFilter === 'ssr' && state.examStates) {
          Object.values(state.examStates).forEach(nodeState => {
              if (!nodeState) return;
              Object.values(nodeState).forEach(val => {
                  getArray(val).forEach(id => {
                      if (id && id !== 'unmapped') ids.add(id);
                  });
              });
          });
      }
      return ids;
  }, [state.examStates, state.toolFilter]);

  const currentCategoryToolsFiltered = React.useMemo(() => {
      const ULCERA_TOOLS = ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'amputation', 'healed_ulcer'];
      return state.activeToolIds.filter(toolId => {
          const tool = TOOLS_MAP[toolId];
          if (!tool) return false;
          if (['pulse_normal', 'pulse_dim', 'pulse_absent'].includes(toolId)) return false;
          
          if (state.toolFilter === 'ssr') return assignedToolIds.has(toolId);
          if (state.toolFilter === 'sintoma') return tool.type === 'sintoma';
          if (state.toolFilter === 'ulcera') return ULCERA_TOOLS.includes(toolId);
          if (state.toolFilter === 'venas') return tool.type === 'signo' && tool.system === 'venoso' && !ULCERA_TOOLS.includes(toolId);
          if (state.toolFilter === 'piel') return tool.type === 'signo' && (tool.system === 'linfatico' || tool.category === 'piel') && tool.system !== 'venoso' && !ULCERA_TOOLS.includes(toolId);
          if (state.toolFilter === 'arterial') return tool.type === 'signo' && (tool.system === 'arterial' || tool.category === 'pulso') && !ULCERA_TOOLS.includes(toolId);
          if (state.toolFilter === 'quirurgico') return tool.category === 'intervencion' || tool.category === 'otro' || toolId.startsWith('draw_');
          if (state.toolFilter === 'antecedente') return tool.type === 'antecedente';
          return false;
      });
  }, [state.activeToolIds, state.toolFilter, assignedToolIds]);
  
  let isTouchOrMobile = false;
  try {
      if (typeof window !== 'undefined') {
          isTouchOrMobile = window.innerWidth < 1024;
      }
  } catch (e) {
      isTouchOrMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
  }

  if (currentDetailedView) {
      return (
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-[#0a0a0a]">
              <div className="absolute top-4 left-4 z-50 flex items-center gap-4">
                  <button 
                      onClick={() => setCurrentDetailedView(null)} 
                      className="bg-black/50 p-2.5 rounded-xl text-white backdrop-blur flex items-center gap-2 hover:bg-white/20 shadow-lg border border-white/10 active:scale-95 transition-all"
                  >
                      <ChevronLeft size={20} /> <span className="text-xs font-bold uppercase tracking-widest">Volver al Menú Principal</span>
                  </button>
              </div>
              <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2 pointer-events-none">
                  <div className="flex flex-row gap-2 pointer-events-auto">
                      <button 
                          onClick={() => actions.setIsRightSidebarOpen(!state.isRightSidebarOpen)} 
                          className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full backdrop-blur-md transition-all border ${
                              state.isRightSidebarOpen 
                                  ? 'bg-white/10 text-yellow-400 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                                  : 'bg-black/40 text-gray-300 border-white/5 hover:bg-black/60 hover:text-white'
                          }`}
                          title="Panel Clínico"
                      >
                          <ClipboardList size={20} />
                      </button>
                      <button 
                          onClick={() => setShowLegend(!showLegend)} 
                          className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full backdrop-blur-md transition-all border ${
                              showLegend 
                                  ? 'bg-white/10 text-yellow-400 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                                  : 'bg-black/40 text-gray-300 border-white/5 hover:bg-black/60 hover:text-white'
                          }`}
                          title="Leyenda Clínica"
                      >
                          <Settings2 size={20} />
                      </button>
                  </div>
              </div>
              <ModularSvgViewer 
                  viewKey={currentDetailedView} 
                  state={state} 
                  actions={actions} 
                  THEME={THEME} 
                  DynamicPointLayer={DynamicPointLayer} 
                  MASTER_TOOLS={MASTER_TOOLS} 
                  isMobile={isTouchOrMobile} 
                  visibleTools={currentCategoryToolsFiltered}
              />
          </div>
      );
  }

  const gRefDesktop = useRef(null);
  const gRefMobile = useRef(null);
  const dragStartRef = useRef(null);
  const [showDebug, setShowDebug] = useState(false);
  const [debugCoords, setDebugCoords] = useState(null);
  const [showDorsalDetail, setShowDorsalDetail] = useState(false);

  const getPointerCoords = (e, gNode) => {
      if (!gNode) return null;
      const svgRoot = gNode.ownerSVGElement;
      if (!svgRoot) return null;
      const pt = svgRoot.createSVGPoint();
      pt.x = e.clientX || (e.touches && e.touches[0]?.clientX);
      pt.y = e.clientY || (e.touches && e.touches[0]?.clientY);
      if (pt.x === undefined || pt.y === undefined) return null;
      return pt.matrixTransform(gNode.getScreenCTM().inverse());
  };

  const handlePointerDown = (e, isMobile = false) => {
      if (!state.activeDrawingTool && isMobile) {
          const clientY = e.clientY ?? (e.touches && e.touches[0]?.clientY);
          if (clientY !== undefined) dragStartRef.current = clientY;
      }
      
      actions.setActiveElement(null);
      
      if (!state.activeDrawingTool || !isExamStarted) return;
      e.preventDefault();
      e.stopPropagation();
      const gNode = isMobile ? gRefMobile.current : gRefDesktop.current;
      const coords = getPointerCoords(e, gNode);
      if (coords) {
          actions.setCurrentPath({ type: state.activeDrawingTool, points: [{ x: coords.x, y: coords.y }] });
      }
  };

  const handlePointerMove = (e, isMobile = false) => {
      if (!state.activeDrawingTool || !state.currentPath) return;
      e.preventDefault();
      e.stopPropagation();
      const gNode = isMobile ? gRefMobile.current : gRefDesktop.current;
      const coords = getPointerCoords(e, gNode);
      if (coords) {
          actions.setCurrentPath(prev => ({ ...prev, points: [...prev.points, { x: coords.x, y: coords.y }] }));
      }
  };

  const handlePointerUp = (e, isMobile = false) => {
      if (!state.activeDrawingTool && dragStartRef.current !== null && isMobile) {
          const clientY = e.clientY ?? (e.changedTouches && e.changedTouches[0]?.clientY);
          if (clientY !== undefined) {
              const deltaY = dragStartRef.current - clientY;
              if (Math.abs(deltaY) > 60) {
                  const legViews = ['medial', 'anterior', 'lateral', 'posterior'];
                  const footViews = ['planta', 'dorso'];
                  
                  const legIndex = legViews.indexOf(state.mobileSubView);
                  const footIndex = footViews.indexOf(state.mobileSubView);
                  
                  if (legIndex !== -1) {
                      if (deltaY > 0) {
                          actions.setMobileSubView(legViews[(legIndex + 1) % legViews.length]);
                      } else {
                          actions.setMobileSubView(legViews[(legIndex - 1 + legViews.length) % legViews.length]);
                      }
                  } else if (footIndex !== -1) {
                      if (deltaY > 0) {
                          actions.setMobileSubView(footViews[(footIndex + 1) % footViews.length]);
                      } else {
                          actions.setMobileSubView(footViews[(footIndex - 1 + footViews.length) % footViews.length]);
                      }
                  }
              }
          }
      }
      dragStartRef.current = null;
  };

  let globalAmputationX = -1;
  const isNodeAmputated = (node) => {
      return false;
  };
  
  return (
    <main className="flex-1 relative overflow-hidden flex flex-col min-w-0 touch-none overscroll-none" style={{ backgroundImage: `linear-gradient(to top, ${THEME.bgApp}F2 0%, ${THEME.bgApp}40 50%, ${THEME.bgApp}00 100%)` }}>
      
      <style>{`
        .svg-path { transition: filter 0.3s ease-in-out; }
        .nodo-interactivo { cursor: pointer; -webkit-tap-highlight-color: transparent; transition: all 0.2s; }
        .etiqueta-nodo { opacity: 0; transition: opacity 0.2s ease-in-out; pointer-events: none; }
        .nodo-interactivo:hover .etiqueta-nodo, .nodo-interactivo:active .etiqueta-nodo { opacity: 1; }
        .punto-visible { transition: all 0.2s ease-in-out; }
        .nodo-clickeado { stroke: currentColor !important; stroke-width: 3px !important; filter: drop-shadow(0px 0px 6px currentColor); fill: rgba(255,255,255,0.2) !important; }
        .nodo-interactivo:hover .punto-visible, .nodo-interactivo:active .punto-visible {
            stroke: currentColor !important; stroke-width: 2px !important; filter: drop-shadow(0px 0px 4px currentColor); 
        }
        .linea-conectora { stroke-width: 0.5px; stroke-dasharray: 1.5, 1.5; transition: all 0.2s ease-in-out; }
        .punto-anclaje { transition: fill 0.2s; }
        .nodo-interactivo:hover .linea-conectora, .nodo-interactivo:active .linea-conectora { stroke: currentColor !important; opacity: 1 !important; }
        .nodo-interactivo:hover .punto-anclaje, .nodo-interactivo:active .punto-anclaje { fill: currentColor !important; opacity: 1 !important; }
      `}</style>

      {/* Header Left: Logo */}
      <div className="absolute top-4 left-[32px] z-50 flex flex-col pointer-events-none">
          <h1 className="text-[18px] md:text-[22px] font-light leading-none tracking-wide text-white pointer-events-auto flex items-center gap-2 drop-shadow-md">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 md:w-6 md:h-6 text-yellow-500">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="7.5" y1="6" x2="7.5" y2="14" />
                  <line x1="10.5" y1="9" x2="10.5" y2="16" />
                  <line x1="13.5" y1="12" x2="13.5" y2="18" />
                  <line x1="16.5" y1="7.5" x2="16.5" y2="15" />
              </svg>
              PhysioMap <span className="font-extralight text-yellow-500">Pro</span>
          </h1>
          <span className="text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold text-yellow-500 ml-7 md:ml-8 drop-shadow-md">SIGNOS Y SÍNTOMAS</span>
      </div>

      {/* Header Right: Legend Modal & Button */}
      <div className="absolute right-4 top-4 z-50 flex flex-col items-end gap-2 pointer-events-none">
          <div className="flex flex-row gap-2 pointer-events-auto">
              <button onClick={() => actions.setIsRightSidebarOpen(!state.isRightSidebarOpen)} className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full backdrop-blur-md transition-all border ${state.isRightSidebarOpen ? 'bg-white/10 text-yellow-400 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'bg-black/40 text-gray-300 border-white/5 hover:bg-black/60 hover:text-white'}`} title="Panel Clínico">
                  <ClipboardList size={20} />
              </button>
              <button onClick={() => setShowLegend(!showLegend)} className={`flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full backdrop-blur-md transition-all border ${showLegend ? 'bg-white/10 text-yellow-400 border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'bg-black/40 text-gray-300 border-white/5 hover:bg-black/60 hover:text-white'}`} title="Leyenda Clínica">
                  <Settings2 size={20} />
              </button>
          </div>

          {showLegend && (
            <div className="relative w-64 pointer-events-auto bg-[#111111]/80 backdrop-blur-3xl border border-white/5 rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-4 flex flex-col gap-3 max-h-[70vh] overflow-y-auto hide-scrollbar animate-in slide-in-from-top-4 fade-in">
                   <div className="flex justify-between items-center mb-1 border-b border-white/10 pb-2 sticky top-0 bg-[#111111]/90 backdrop-blur-xl z-10 -mx-4 px-4 pt-2 -mt-4">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-400 drop-shadow-md">Leyenda Clínica</span>
                     <button onClick={() => setShowLegend(false)} className="hover:bg-white/10 hover:scale-110 p-1 rounded-full transition-all"><X size={14} className="text-gray-400 hover:text-white"/></button>
                   </div>
                   {['sintoma', 'signo'].map(tipo => {
                       const typeTools = MASTER_TOOLS.filter(t => t.type === tipo && t.id !== 'photo');
                       if (typeTools.length === 0) return null;
                       return (
                          <div key={tipo} className="mb-4">
                             <span className="text-[11px] font-black uppercase tracking-widest text-white/90 border-b border-white/10 pb-1 mb-2 block w-full">
                                 {tipo === 'sintoma' ? 'Síntomas' : 'Signos Clínicos'}
                             </span>
                             {['venoso', 'arterial', 'linfatico', 'otro'].map(sistema => {
                                 const tools = typeTools.filter(t => t.system === sistema);
                                 if (tools.length === 0) return null;
                                 return (
                                     <div key={sistema} className="flex flex-col gap-1.5 mb-3 ml-1">
                                         <span className="text-[9px] uppercase tracking-widest text-white/40 font-bold mb-0.5">
                                             {sistema === 'otro' ? 'Otras Lesiones / Especiales' : `Patología ${sistema.charAt(0).toUpperCase() + sistema.slice(1)}`}
                                         </span>
                                         <div className="grid grid-cols-1 gap-1">
                                             {tools.map(tool => {
                                                 const ToolIcon = tool.icon;
                                                 const isZonal = ZONAL_TOOLS.includes(tool.id);
                                                 return (
                                                     <div key={tool.id} className="flex items-center justify-between gap-2.5 p-1.5 rounded-md transition-colors cursor-pointer hover:bg-white/5" onClick={() => actions.toggleToolVisibility(tool.id)}>
                                                         <div className="flex items-center gap-2.5">
                                                         <div className="relative flex items-center justify-center w-5 h-5 shrink-0">
                                                             <div className="absolute inset-0 rounded-full border opacity-40" style={{ backgroundColor: THEME.bgSurface, borderColor: tool.hex, borderWidth: '1px' }}></div>
                                                             <ToolIcon width="14" height="14" style={{color: tool.hex}} className="relative z-10" />
                                                         </div>
                                                         <span className="text-[10px] text-gray-300 font-medium leading-tight flex items-center gap-1.5">
                                                             {tool.name}
                                                             {isZonal && <span className="text-[8px] uppercase font-bold tracking-widest px-1 py-[1px] rounded-sm bg-black/40 border" style={{ color: tool.hex, borderColor: tool.hex }}>(Zona)</span>}
                                                         </span>
                                                      </div>
                                                      <div className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center border transition-all ${state.activeToolIds.includes(tool.id) ? 'bg-yellow-500 border-yellow-500' : 'bg-transparent border-[#525252]'}`}>
                                                          {state.activeToolIds.includes(tool.id) && <Check size={10} className="text-black" strokeWidth={3} />}
                                                      </div>
                                                   </div>
                                                 )
                                             })}
                                         </div>
                                     </div>
                                 );
                             })}
                          </div>
                       )
                   })}
                </div>
             )}
        </div>
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex w-full">
      </div>

      {(() => {
        return (
          <>
            {/* HERRAMIENTA PERMANENTE DE COORDENADAS (DEBUG) */}
            <div className="absolute bottom-4 left-4 z-50 flex flex-col gap-2 items-start opacity-70 hover:opacity-100 transition-opacity">
                {showDebug && debugCoords && (
                    <div className="bg-black/90 text-green-400 font-mono text-xs px-2 py-1 rounded shadow-lg border border-green-500/50">
                        X: {debugCoords.x} Y: {debugCoords.y}
                    </div>
                )}
                <button 
                    onClick={() => setShowDebug(!showDebug)} 
                    title="Modo Desarrollador: Rastreador de Coordenadas"
                    className={`p-2 rounded-full shadow-lg ${showDebug ? 'bg-red-500/80 text-white' : 'bg-gray-800/80 text-gray-400'} border border-gray-600/50 backdrop-blur`}
                >
                    <Bug size={16} />
                </button>
            </div>

            <div className={`absolute inset-0 w-full h-full z-10 transition-all duration-500 ${!isExamStarted ? 'opacity-40 grayscale' : ''}`}>
              <ModularSvgViewer 
                 viewKey="todas-las-vistas"
                 state={state}
                 actions={actions}
                 THEME={THEME}
                 DynamicPointLayer={DynamicPointLayer}
                 MASTER_TOOLS={MASTER_TOOLS}
                 isMobile={isTouchOrMobile}
                 visibleTools={currentCategoryToolsFiltered}
                 onRegionClick={(id, label, path) => {
                     if (!id || id.length < 8) return;
                     
                     const ladoCode = id.substring(4, 6);
                     const side = ladoCode === 'LI' ? 'IZQUIERDA' : 'DERECHA';
                     
                     const caraCode = id.substring(6, 8);
                     let viewType = '';
                     if (caraCode === 'CA') viewType = 'anterior';
                     if (caraCode === 'CP') viewType = 'posterior';
                     if (caraCode === 'CL') viewType = 'lateral';
                     if (caraCode === 'CM') viewType = 'medial';
                     
                     const isFoot = label.toLowerCase().includes('tobillo') || 
                                    label.toLowerCase().includes('ortejo') || 
                                    label.toLowerCase().includes('dorso') || 
                                    label.toLowerCase().includes('metatarsiana') || 
                                    (label.toLowerCase().includes('pie') && !label.toLowerCase().includes('pierna'));

                     if (!viewType) return;
                     
                     actions.setLeg(side);
                     if (viewType === 'anterior') actions.setCurrentDetailedView(isFoot ? 'anterior-pie' : 'anterior-mmii');
                     else if (viewType === 'lateral') actions.setCurrentDetailedView(isFoot ? 'lateral-pie' : 'lateral-mmii');
                     else if (viewType === 'medial') actions.setCurrentDetailedView(isFoot ? 'medial-pie' : 'medial-mmii');
                     else if (viewType === 'posterior') actions.setCurrentDetailedView('posterior-mmii');
                 }}
              />
      </div>
          </>
        );
      })()}
    </main>
  );
};

// ============================================================================
// PANEL DE AUDITORÍA Y ESTUDIO (DERECHA)
// ============================================================================
const SidebarRight = ({ state, actions }) => {
  const { leg, activeElement, examStates, activeTab, workOrder, isExamStarted, importedData, protocolExclusions, userRole } = state;
  const { generateAIReport, isGeneratingReport, setGlobalExamStates, setActiveElement, setActiveTab, setProtocolExclusions, setToastMessage, setWorkOrder } = actions;

  const [viewIndex, setViewIndex] = useState(0);

  const toggleProtocol = (protocol) => {
      if (protocol === 'EXPERT') {
          setWorkOrder(['EXPERT']);
          return;
      }
      let newOrder = [...workOrder].filter(p => p !== 'EXPERT');
      if (newOrder.includes(protocol)) {
          newOrder = newOrder.filter(p => p !== protocol);
      } else {
          newOrder.push(protocol);
      }
      setWorkOrder(newOrder);
  };

  // Auto-switch a 'nodo' cuando seleccionas un punto clínico
  useEffect(() => {
      if (activeElement) setActiveTab('node');
  }, [activeElement, setActiveTab]);

  const currentPointsKeys = PUNTOS_ANATOMICOS.map(p => p.id);

  const handlePrevRegion = () => {
      if (!activeElement || currentPointsKeys.length === 0) return;
      const currentIndex = currentPointsKeys.indexOf(activeElement.id);
      const prevIndex = (currentIndex - 1 + currentPointsKeys.length) % currentPointsKeys.length;
      setActiveElement({ id: currentPointsKeys[prevIndex] });
  };

  const handleNextRegion = () => {
      if (!activeElement || currentPointsKeys.length === 0) return;
      const currentIndex = currentPointsKeys.indexOf(activeElement.id);
      const nextIndex = (currentIndex + 1) % currentPointsKeys.length;
      setActiveElement({ id: currentPointsKeys[nextIndex] });
  };

  const setRegionProp = (id, prop, val) => {
      const targetId = (activeElement && activeElement.id === id && activeElement.targetId) ? activeElement.targetId : id;
      setGlobalExamStates(prev => ({
          ...prev, [leg]: { ...prev[leg], [targetId]: { ...(prev[leg][targetId] || {}), [prop]: val } }
      }));
  };

  const handleDeletePoint = () => {
      if (!activeElement) return;
      setGlobalExamStates(prev => {
          const newState = { ...prev };
          const newLegState = { ...newState[leg] };
          const targetId = activeElement.targetId || activeElement.id;
          delete newLegState[targetId];
          newState[leg] = newLegState;
          return newState;
      });
      setActiveElement(null);
  };

  const toggleExclusion = (key) => {
      setProtocolExclusions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getArray = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);
  
  let activeRegionState = null;
  const dynamicFindings = [];
  
  if (activeElement) {
      const allPossibleIds = activeElement.targetIds || (activeElement.targetId ? [activeElement.targetId] : [activeElement.id]);
      const allVirtualIds = [];
      allPossibleIds.forEach(id => {
          allVirtualIds.push(id);
          let count = 2;
          while(examStates[`${id}_${count}`]) {
              allVirtualIds.push(`${id}_${count}`);
              count++;
          }
      });

      const aggregatedState = { pulso: [], piel: [], lesion: [], intervencion: [] };
      let hasData = false;

      allVirtualIds.forEach(vid => {
          const s = examStates[vid];
          if (s) {
              hasData = true;
              Object.keys(s).forEach(k => {
                  if (['pulso', 'piel', 'lesion', 'intervencion'].includes(k)) {
                      aggregatedState[k] = [...(aggregatedState[k] || []), ...getArray(s[k])];
                  } else {
                      aggregatedState[k] = s[k];
                  }
              });
          }
      });

      if (hasData) {
          activeRegionState = aggregatedState;
          getArray(aggregatedState.pulso).forEach(p => dynamicFindings.push(TOOLS_MAP[p]));
          getArray(aggregatedState.piel).forEach(p => dynamicFindings.push(TOOLS_MAP[p]));
          getArray(aggregatedState.lesion).forEach(f => dynamicFindings.push(TOOLS_MAP[f]));
          getArray(aggregatedState.intervencion).forEach(inv => dynamicFindings.push(TOOLS_MAP[inv]));
      }
  }

  const activeRegionObj = PUNTOS_ANATOMICOS.find(p => p.id === activeElement?.id);

  const hasUlcer = dynamicFindings.some(f => f && f.id && (f.id === 'ulcer_venous' || f.id === 'ulcer_arterial' || f.id === 'ulcer_neuro'));
  const hasNecrosis = dynamicFindings.some(f => f && f.id === 'necrosis');
  const hasEdema = dynamicFindings.some(f => f && f.id === 'edema');
  const hasLymphedema = dynamicFindings.some(f => f && f.id === 'lymphedema');
  const hasPulse = dynamicFindings.some(f => f && f.category === 'pulso');
  const hasInfectionSigns = dynamicFindings.some(f => f && (f.id === 'rubor' || f.id === 'hot' || f.id === 'edema' || f.id === 'infection'));
  const isAmputated = dynamicFindings.some(f => f && f.id === 'amputation');

  // Lógica de Validación Clínica del Nodo (El Centinela focal)
  const missingData = [];
  if (activeRegionState) {
      if (isAmputated && !activeRegionState.amputation_level) missingData.push('Nivel de Amputación');
      if (hasUlcer && (!activeRegionState.ulcer_length || !activeRegionState.ulcer_width)) missingData.push('Dimensiones de Úlcera');
      if ((hasUlcer || hasNecrosis) && !activeRegionState.wifi_w) missingData.push('Grado WIFI (W)');
      if (hasPulse && !activeRegionState.wifi_i) missingData.push('Grado WIFI (I)');
      if (hasPulse && !activeRegionState.pulse_intensity) missingData.push('Intensidad de Pulso');
      if (hasInfectionSigns && !activeRegionState.wifi_fi) missingData.push('Grado WIFI (fI)');
      if (hasEdema && !activeRegionState.edema_grade) missingData.push('Grado de Edema');
      if (hasLymphedema && (!activeRegionState.clave_c || !activeRegionState.clave_v || !activeRegionState.clave_e || !activeRegionState.clave_l || !activeRegionState.clave_a)) missingData.push('C.L.A.V.E. Incompleto');
  }

  // --- CÁLCULO AUTOMÁTICO DE CLASIFICACIONES CLÍNICAS ---
  let ceapSet = new Set();
  let wifi_wound = 0;
  let wifi_ischemia = 0;
  let wifi_infection = 0;
  let vcss_score = 0;
  let recta_c = importedData.rectaC || 0; 
  let recta_t = 0;
  let recta_a = 0;
  let clave_c = 0;

  Object.entries(examStates).forEach(([regionId, region]) => {
      if(regionId === 'global_general') return;
      const tools = [...getArray(region.piel), ...getArray(region.lesion), ...getArray(region.pulso), ...getArray(region.intervencion)];
      
      if (tools.includes('telangiectasia')) ceapSet.add(1);
      if (tools.includes('varices')) ceapSet.add(2);
      if (tools.includes('edema') || tools.includes('lymphedema')) ceapSet.add(3);
      if (tools.includes('cyanosis') || tools.includes('rubor') || tools.includes('pallor') || tools.includes('pigmentation') || tools.includes('eczema') || tools.includes('lipodermatosclerosis')) ceapSet.add(4);
      if (tools.includes('healed_ulcer')) ceapSet.add(5);
      if (tools.includes('ulcer_venous') || tools.includes('ulcer_arterial') || tools.includes('ulcer_neuro')) ceapSet.add(6);

      if (region.wifi_w) wifi_wound = Math.max(wifi_wound, parseInt(region.wifi_w));
      if (region.wifi_i) wifi_ischemia = Math.max(wifi_ischemia, parseInt(region.wifi_i));
      if (region.wifi_fi) wifi_infection = Math.max(wifi_infection, parseInt(region.wifi_fi));

      if (region.clave_c) clave_c = Math.max(clave_c, parseInt(region.clave_c));

      if (tools.includes('varices') || tools.includes('telangiectasia')) vcss_score += 1;
      if (tools.includes('rubor') || tools.includes('cyanosis') || tools.includes('pallor')) vcss_score += 1;
      if (tools.includes('lymphedema')) vcss_score += 2;
      if (tools.includes('ulcer_venous')) vcss_score += 3;
      if (region.edema_grade) {
          if (region.edema_grade.includes('+ / 4')) vcss_score += 1;
          else if (region.edema_grade.includes('++ / 4')) vcss_score += 2;
          else if (region.edema_grade.includes('+++')) vcss_score += 3;
      }

      if (tools.includes('hair_loss') || tools.includes('thick_nails')) recta_t = Math.max(recta_t, 1);
      if (tools.includes('ulcer_arterial') || tools.includes('ulcer_neuro')) recta_t = Math.max(recta_t, 2);
      if (tools.includes('necrosis') || tools.includes('amputation')) recta_t = Math.max(recta_t, 3);
      if (tools.includes('ulcer_arterial') || tools.includes('necrosis')) recta_c = Math.max(recta_c, 4);

      if (tools.includes('pulse_absent') || tools.includes('pulse_dim')) {
          if (regionId === 'pulso_femoral') recta_a = 'Aai';
          else if (regionId === 'pulso_popliteo' && recta_a !== 'Aai') recta_a = 'Afp';
          else if ((regionId === 'pulso_pedio' || regionId === 'pulso_tibial') && recta_a !== 'Aai' && recta_a !== 'Afp') recta_a = 'Aip';
          else if (recta_a !== 0 && recta_a !== 'Amu') recta_a = 'Amu';
      }
  });

  if (recta_a === 0) recta_a = 'Norm';
  let recta_r = 0;
  if (wifi_ischemia === 1 || wifi_ischemia === 2) recta_r = 1;
  if (wifi_ischemia === 3) recta_r = 2;

  const ceapString = Array.from(ceapSet).sort((a,b) => a - b).join(',');
  const ceapDisplay = ceapSet.size > 0 ? `C${ceapString}${importedData.isSymptomaticVenous ? 's' : 'a'}` : `C0${importedData.isSymptomaticVenous ? 's' : 'a'}`;

  // --- INTERPRETACIONES CLÍNICAS DINÁMICAS ---
  const maxCeap = ceapSet.size > 0 ? Math.max(...Array.from(ceapSet)) : 0;
  let ceapMeaning = "Sin Signos Visibles";
  if (maxCeap === 1) ceapMeaning = "Telangiectasias o Venas Reticulares";
  if (maxCeap === 2) ceapMeaning = "Venas Varicosas";
  if (maxCeap === 3) ceapMeaning = "Edema de origen Venoso";
  if (maxCeap === 4) ceapMeaning = "Cambios Tróficos Cutáneos";
  if (maxCeap === 5) ceapMeaning = "Úlcera Venosa Cicatrizada";
  if (maxCeap === 6) ceapMeaning = "Úlcera Venosa Activa";

  let vcssMeaning = "Enfermedad Leve";
  if (vcss_score === 0) vcssMeaning = "Ausencia de Enfermedad";
  else if (vcss_score >= 4 && vcss_score <= 7) vcssMeaning = "Enfermedad Moderada";
  else if (vcss_score > 7) vcssMeaning = "Enfermedad Severa";

  let wifiMeaning = "Bajo Riesgo de Amputación";
  const wifiTotal = wifi_wound + wifi_ischemia + wifi_infection;
  if (wifiTotal >= 4) wifiMeaning = "Alto Riesgo de Amputación";
  else if (wifiTotal >= 2) wifiMeaning = "Riesgo Moderado de Amputación";
  
  let claveMeaning = "Sin Linfedema Clínico";
  if (clave_c === 1) claveMeaning = "Linfedema Reversible";
  if (clave_c === 2) claveMeaning = "Linfedema Irreversible (Sin Cambios)";
  if (clave_c === 3) claveMeaning = "Linfedema con Cambios Tisulares";
  if (clave_c === 4) claveMeaning = "Elefantiasis Nostras Verrucosa";

  let rectaMeaning = "Enfermedad Arterial Periférica";
  if (recta_c >= 4) rectaMeaning = "Isquemia Crónica Amenazante (CLTI)";
  else if (recta_r > 0) rectaMeaning = "Isquemia Arterial Moderada/Severa";
  else if (recta_a !== 'Norm' || recta_t > 0) rectaMeaning = "Enfermedad Arterial Leve/Asintomática";

  const classifications = [
      { title: 'CEAP', value: ceapDisplay, desc: ceapMeaning, color: THEME.blue, key: 'CEAP' },
      { title: 'WIFI', value: `W${wifi_wound} I${wifi_ischemia} fI${wifi_infection}`, desc: wifiMeaning, color: THEME.red, key: 'WIFI' },
      { title: 'VCSS', value: `${vcss_score} pts`, desc: vcssMeaning, color: THEME.cyan, key: 'CEAP' },
      { title: 'R.E.C.T.A.', value: `R${recta_r} ${importedData.rectaE} C${recta_c} T${recta_t} ${recta_a}`, desc: rectaMeaning, color: THEME.orange, key: 'RECTA' },
      { title: 'C.L.A.V.E.', value: `C${clave_c}`, desc: claveMeaning, color: THEME.green, key: 'CLAVE' }
  ];

  // --- LÓGICA DE AUDITORÍA DE PROTOCOLO (Global Checklist) ---
  const isExpert = workOrder.includes('EXPERT');
  const isWIFI = workOrder.includes('WIFI');
  const isCEAP = workOrder.includes('CEAP');
  const isRECTA = workOrder.includes('RECTA');
  const isCLAVE = workOrder.includes('CLAVE');

  let globalHasPedio = !!examStates['pulso_pedio']?.pulso?.length;
  let globalHasTibial = !!examStates['pulso_tibial']?.pulso?.length;
  let globalHasFemoral = !!examStates['pulso_femoral']?.pulso?.length;
  let globalHasPopliteo = !!examStates['pulso_popliteo']?.pulso?.length;
  let globalHasVenousSign = false;
  let globalHasEdema = false;
  let globalHasLymphedema = false;
  let globalHasLesion = false;

  Object.entries(examStates).forEach(([id, data]) => {
      if (id === 'global_general') return;
      if (data.piel?.some(t => ['varices', 'telangiectasia', 'cyanosis', 'rubor'].includes(t))) globalHasVenousSign = true;
      if (data.piel?.includes('edema')) globalHasEdema = true;
      if (data.piel?.includes('lymphedema')) globalHasLymphedema = true;
      if (data.lesion?.some(t => ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis'].includes(t))) globalHasLesion = true;
  });

  const checkList = [];

  if (isWIFI || isRECTA) {
      checkList.push({ id: 'tsk_pulses_dist', label: 'Pulsos Distales (Pedio y Tibial)', isDone: (globalHasPedio && globalHasTibial) });
  }
  if (isRECTA) {
      checkList.push({ id: 'tsk_pulses_prox', label: 'Pulsos Proximales (Femoral y Popliteo)', isDone: (globalHasFemoral && globalHasPopliteo) });
  }
  if (isCEAP) {
      checkList.push({ id: 'tsk_venous', label: 'Estigmas Venosos (Várices/Piel)', isDone: globalHasVenousSign || protocolExclusions.no_varices });
  }
  if (isCEAP || isCLAVE) {
      checkList.push({ id: 'tsk_edema', label: 'Evaluación de Edema', isDone: globalHasEdema || protocolExclusions.no_edema });
  }
  if (isCLAVE) {
      checkList.push({ id: 'tsk_lymphedema', label: 'Linfedema', isDone: globalHasLymphedema || protocolExclusions.no_edema });
  }
  if (isWIFI) {
      checkList.push({ id: 'tsk_lesions', label: 'Heridas Tróficas (WIFI)', isDone: globalHasLesion || protocolExclusions.no_trophic });
  }

  const isChecklistComplete = isExpert ? true : checkList.every(t => t.isDone);
  const currentClassObj = classifications[viewIndex];
  const isClassActive = isExpert || workOrder.includes(currentClassObj.key);

  const showArterialContext = isRECTA || isWIFI;
  const showVenousContext = isCEAP;
  const hasContextData = (showArterialContext && (importedData.perfilArterial || importedData.sintomasArteriales)) || (showVenousContext && importedData.sintomasVenosos);

  return (
    <>
      {state.isRightSidebarOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] md:hidden" onClick={() => actions.setIsRightSidebarOpen(false)} />
      )}
      <aside className={`w-[calc(100vw-210px)] md:w-[400px] flex flex-col shadow-lg shrink-0 h-full transition-transform duration-300 ${state.isRightSidebarOpen ? 'fixed right-0 top-0 z-[60] translate-x-0' : 'fixed right-0 top-0 z-[60] translate-x-full md:translate-x-0 md:static md:z-20'}`} style={{ backgroundColor: THEME.bgSidebar, borderLeft: 'none', borderRight: '1px solid #404040' }}>
        
        {state.isRightSidebarOpen && (
            <div className="md:hidden flex justify-between items-center h-14 px-4 border-b border-white/5 bg-black/40 shrink-0">
               <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-2">Hallazgos Clínicos</span>
               <button onClick={() => actions.setIsRightSidebarOpen(false)} className="p-1.5 bg-red-500/20 text-red-500 rounded-md hover:bg-red-500/30 transition-colors">
                  <X size={16}/>
               </button>
            </div>
        )}

      {/* CARRUSEL DE MANDO CABECERA */}
      <div className="flex flex-col items-center relative py-4 border-b bg-black/20" style={{ borderColor: THEME.border }}>
          <div className="flex justify-between items-center w-full px-4 mb-2">
              <button onClick={() => setViewIndex(prev => (prev === 0 ? classifications.length - 1 : prev - 1))} className="p-1 hover:bg-white/10 rounded-lg transition-colors text-gray-400"><ChevronLeft size={20} strokeWidth={2.5}/></button>
              <span className="text-[12px] uppercase tracking-widest font-black" style={{ color: currentClassObj.color }}>{currentClassObj.title}</span>
              <button onClick={() => setViewIndex(prev => (prev === classifications.length - 1 ? 0 : prev + 1))} className="p-1 hover:bg-white/10 rounded-lg transition-colors text-gray-400"><ChevronRight size={20} strokeWidth={2.5}/></button>
          </div>
          
          <div className="flex flex-col items-center animate-in slide-in-from-right-4 fade-in duration-300 w-full mb-3" key={viewIndex}>
              <span className="text-4xl font-black text-center tracking-tight leading-tight drop-shadow-xl" style={{ color: currentClassObj.color }}>
                  {currentClassObj.value}
              </span>
          </div>

          <div className="flex items-center justify-center w-full px-4 text-center mt-1">
              <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: currentClassObj.color, opacity: 0.8 }}>
                  {currentClassObj.desc}
              </span>
          </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 flex flex-col">
         
         <div className="flex w-full mb-4 bg-black/40 rounded-lg p-1 border border-white/5 shrink-0">
             <button
                 onClick={() => setActiveTab('global')}
                 className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${activeTab === 'global' ? 'bg-[#262626] text-yellow-500 shadow-[0_2px_8px_rgba(0,0,0,0.5)] border border-white/5' : 'text-gray-500 hover:text-gray-300'}`}
             >
                 <ListChecks size={13} />
                 Protocolo
             </button>
             <button
                 onClick={() => {
                     if (activeElement) setActiveTab('node');
                     else setToastMessage("Seleccione un nodo en el mapa para ver el estudio.");
                 }}
                 className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${activeTab === 'node' ? 'bg-[#262626] text-yellow-500 shadow-[0_2px_8px_rgba(0,0,0,0.5)] border border-white/5' : 'text-gray-500 hover:text-gray-300'}`}
             >
                 <User size={13} />
                 Estudio
             </button>
         </div>

         {activeTab === 'global' ? (
             <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                 
                 {/* ORDEN DE TRABAJO (Toggles) */}
                 <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 border-b border-white/5 pb-1">1. Protocolos a Evaluar</span>
                    <div className="grid grid-cols-1 gap-2 mt-1">
                        {PROTOCOLS_DEF.map(prot => {
                            const isSelected = workOrder.includes(prot.id);
                            const PIcon = prot.icon;
                            return (
                                <button 
                                    key={prot.id} onClick={() => toggleProtocol(prot.id)}
                                    className={`flex items-center gap-3 p-2 rounded-xl border transition-all text-left w-full active:scale-95 ${isSelected ? 'bg-[#262626] border-yellow-500 shadow-[0_0_10px_rgba(245,158,11,0.15)]' : 'bg-black/20 border-white/5 hover:border-white/10'}`}
                                >
                                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${isSelected ? 'bg-yellow-500/10 border-yellow-500' : 'bg-[#262626] border-transparent'}`}>
                                        <PIcon size={14} style={{ color: isSelected ? THEME.yellow : prot.color }} />
                                    </div>
                                    <div className="flex flex-col flex-1">
                                        <span className={`text-[11px] font-bold ${isSelected ? 'text-yellow-500' : 'text-gray-200'}`}>{prot.name}</span>
                                        <span className="text-[8px] text-gray-500 uppercase font-bold tracking-wider">{prot.desc}</span>
                                    </div>
                                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'bg-yellow-500 border-yellow-500' : 'bg-transparent border-gray-600'}`}>
                                        {isSelected && <CheckCircle2 size={12} className="text-black" />}
                                    </div>
                                </button>
                            );
                        })}
                        {userRole === 'expert' && (
                            <button 
                                onClick={() => toggleProtocol('EXPERT')}
                                className={`flex items-center justify-center gap-2 w-full py-2 mt-1 rounded-lg border text-[9px] font-bold uppercase tracking-widest transition-all ${workOrder.includes('EXPERT') ? 'bg-purple-500/20 border-purple-500 text-purple-400' : 'bg-transparent border-white/10 text-gray-400 hover:bg-white/5'}`}
                            >
                                <Sparkles size={12} /> Modo Especialista (Lienzo Libre)
                            </button>
                        )}
                        
                        <div className="mt-3 pt-3 border-t border-white/10 w-full flex justify-center">
                            {isClassActive ? (
                                <div className="py-2 px-6 rounded-xl border border-green-500/50 bg-green-500/10 flex items-center gap-2 w-full justify-center">
                                    <CheckCircle2 size={14} className="text-green-500" />
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-green-500">Protocolo {currentClassObj.key} Activo</span>
                                </div>
                            ) : (
                                <button onClick={() => toggleProtocol(currentClassObj.key)} className="py-2 px-6 rounded-xl border border-gray-500 bg-gray-500/10 hover:bg-gray-500/20 flex items-center gap-2 transition-all w-full justify-center shadow-lg">
                                    <Power size={14} className="text-gray-300" />
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-gray-300">Activar {currentClassObj.key}</span>
                                </button>
                            )}
                        </div>
                    </div>
                 </div>

                 {/* DATOS GLOBALES FILTRADOS (READ-ONLY) */}
                 {isExamStarted && !isExpert && hasContextData && (
                     <div className="flex flex-col p-3 rounded-xl border bg-blue-500/5 border-blue-500/20 animate-in fade-in zoom-in-95">
                         <span className="text-[9px] uppercase tracking-widest font-bold text-blue-400 mb-2 flex items-center gap-1.5">
                             <Droplet size={12}/> Contexto Clínico (SymptoMap)
                         </span>
                         <div className="flex flex-col gap-1.5">
                             {showArterialContext && importedData.perfilArterial && (
                                 <div className="flex justify-between items-center text-xs border-b border-blue-500/10 pb-1">
                                     <span className="text-gray-400">Perfil Arterial:</span>
                                     <span className="font-bold text-white text-right">{importedData.perfilArterial}</span>
                                 </div>
                             )}
                             {showArterialContext && importedData.sintomasArteriales && (
                                 <div className="flex justify-between items-center text-xs border-b border-blue-500/10 pb-1">
                                     <span className="text-gray-400">Clínica Isquémica:</span>
                                     <span className="font-bold text-white text-right">{importedData.sintomasArteriales}</span>
                                 </div>
                             )}
                             {showVenousContext && importedData.sintomasVenosos && (
                                 <div className="flex justify-between items-center text-xs">
                                     <span className="text-gray-400">Síntomas Venosos:</span>
                                     <span className="font-bold text-white text-right">{importedData.sintomasVenosos}</span>
                                 </div>
                             )}
                         </div>
                     </div>
                 )}

                 {isExpert && (
                     <div className="flex flex-col items-center justify-center p-6 border border-dashed rounded-xl bg-purple-500/5 border-purple-500/30 text-center gap-2">
                         <Sparkles className="w-8 h-8 text-purple-400" />
                         <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">Modo Especialista Activo</span>
                         <span className="text-[10px] text-gray-400 leading-relaxed">Validaciones apagadas. Lienzo libre. Interrogatorio silenciado.</span>
                     </div>
                 )}

                 {!isExpert && (isWIFI || isRECTA || isCEAP || isCLAVE) && (
                     <div className="flex flex-col gap-3 mt-2 animate-in fade-in">
                         <div className="flex items-center justify-between border-b border-white/5 pb-1">
                             <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">2. Certificaciones (Exenciones)</span>
                         </div>
                         
                         {(isWIFI || isRECTA) && (
                             <div className="flex items-center gap-3 px-3 py-2.5 bg-black/40 rounded-xl border cursor-pointer transition-all active:scale-95 hover:bg-white/5" style={{ borderColor: protocolExclusions.no_trophic ? THEME.green : 'rgba(255,255,255,0.05)' }} onClick={() => toggleExclusion('no_trophic')}>
                                 <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${protocolExclusions.no_trophic ? 'bg-green-500 border-green-500' : 'bg-[#262626] border-gray-600'}`}>
                                     {protocolExclusions.no_trophic && <CheckCircle2 size={12} className="text-black" />}
                                 </div>
                                 <div className="flex flex-col flex-1">
                                     <div className="flex items-center gap-2 mb-0.5">
                                         <span className={`text-[10px] leading-tight font-bold ${protocolExclusions.no_trophic ? 'text-green-400' : 'text-gray-300'}`}>Sin Lesiones Tróficas</span>
                                         {importedData.hasTrophicLesions === false && <span className="bg-blue-500/20 text-blue-400 text-[8px] px-1.5 py-0.5 rounded border border-blue-500/30 font-medium">Refiere: Negativo</span>}
                                         {importedData.hasTrophicLesions === true && <span className="bg-red-500/20 text-red-400 text-[8px] px-1.5 py-0.5 rounded border border-red-500/30 font-medium">Refiere: Positivo</span>}
                                     </div>
                                     <span className="text-[8px] text-gray-500 uppercase tracking-wider">Omitir úlceras/necrosis</span>
                                 </div>
                             </div>
                         )}
                         
                         {isCEAP && (
                             <div className="flex items-center gap-3 px-3 py-2.5 bg-black/40 rounded-xl border cursor-pointer transition-all active:scale-95 hover:bg-white/5" style={{ borderColor: protocolExclusions.no_varices ? THEME.green : 'rgba(255,255,255,0.05)' }} onClick={() => toggleExclusion('no_varices')}>
                                 <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${protocolExclusions.no_varices ? 'bg-green-500 border-green-500' : 'bg-[#262626] border-gray-600'}`}>
                                     {protocolExclusions.no_varices && <CheckCircle2 size={12} className="text-black" />}
                                 </div>
                                 <div className="flex flex-col flex-1">
                                     <div className="flex items-center gap-2 mb-0.5">
                                         <span className={`text-[10px] leading-tight font-bold ${protocolExclusions.no_varices ? 'text-green-400' : 'text-gray-300'}`}>Sin Estigmas Venosos</span>
                                         {importedData.hasVarices === false && <span className="bg-blue-500/20 text-blue-400 text-[8px] px-1.5 py-0.5 rounded border border-blue-500/30 font-medium">Refiere: Negativo</span>}
                                         {importedData.hasVarices === true && <span className="bg-red-500/20 text-red-400 text-[8px] px-1.5 py-0.5 rounded border border-red-500/30 font-medium">Refiere: Positivo</span>}
                                     </div>
                                     <span className="text-[8px] text-gray-500 uppercase tracking-wider">Omitir várices/manchas</span>
                                 </div>
                             </div>
                         )}

                         {(isCEAP || isCLAVE) && (
                             <div className="flex items-center gap-3 px-3 py-2.5 bg-black/40 rounded-xl border cursor-pointer transition-all active:scale-95 hover:bg-white/5" style={{ borderColor: protocolExclusions.no_edema ? THEME.green : 'rgba(255,255,255,0.05)' }} onClick={() => toggleExclusion('no_edema')}>
                                 <div className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 border ${protocolExclusions.no_edema ? 'bg-green-500 border-green-500' : 'bg-[#262626] border-gray-600'}`}>
                                     {protocolExclusions.no_edema && <CheckCircle2 size={12} className="text-black" />}
                                 </div>
                                 <div className="flex flex-col flex-1">
                                     <div className="flex items-center gap-2 mb-0.5">
                                         <span className={`text-[10px] leading-tight font-bold ${protocolExclusions.no_edema ? 'text-green-400' : 'text-gray-300'}`}>Sin Edema / Linfedema</span>
                                         {importedData.hasEdema === false && <span className="bg-blue-500/20 text-blue-400 text-[8px] px-1.5 py-0.5 rounded border border-blue-500/30 font-medium">Refiere: Negativo</span>}
                                         {importedData.hasEdema === true && <span className="bg-red-500/20 text-red-400 text-[8px] px-1.5 py-0.5 rounded border border-red-500/30 font-medium">Refiere: Positivo</span>}
                                     </div>
                                     <span className="text-[8px] text-gray-500 uppercase tracking-wider">Omitir aumento de volumen</span>
                                 </div>
                             </div>
                         )}
                     </div>
                 )}
                 
                 {/* EL CENTINELA (TAREAS PENDIENTES) */}
                 {!isExpert && checkList.length > 0 && (
                     <div className="flex flex-col gap-2 p-4 rounded-xl border bg-[#1A1A1A] mt-2 animate-in fade-in" style={{ borderColor: THEME.border }}>
                         <span className="text-[10px] font-bold uppercase tracking-widest text-yellow-500 mb-1">3. Checklist de Auditoría</span>
                         {checkList.map(task => (
                             <div key={task.id} className="flex items-start gap-2.5">
                                 <div className="mt-0.5">
                                     {task.isDone ? <CheckCircle2 size={14} className="text-green-500" /> : <Circle size={14} className="text-red-500/50" />}
                                 </div>
                                 <span className={`text-xs font-medium leading-tight ${task.isDone ? 'text-gray-500 line-through' : 'text-white'}`}>{task.label}</span>
                             </div>
                         ))}
                     </div>
                 )}
             </div>
         ) : (
             // TAB: ESTUDIO (NODO ESPECÍFICO)
             activeRegionState && activeRegionObj ? (
                <div className="flex flex-col gap-4 animate-in slide-in-from-right-4 fade-in duration-300">
                   <div className="flex flex-col gap-3">
                       
                       {/* CENTINELA DE VALIDACIÓN CLÍNICA (NODO) */}
                       {missingData.length > 0 && !isExpert && (
                           <div className="w-full bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex flex-col gap-1.5 animate-in fade-in">
                               <div className="flex items-center gap-1.5 text-red-400">
                                   <ShieldAlert size={14} />
                                   <span className="text-[10px] font-bold uppercase tracking-widest">Datos Incompletos en Nodo</span>
                               </div>
                               <ul className="list-disc pl-5 text-[10px] text-red-300/80 leading-relaxed">
                                   {missingData.map((err, i) => <li key={i}>{err}</li>)}
                               </ul>
                           </div>
                       )}

                       <div className="p-4 rounded-xl border shadow-inner flex flex-col items-center min-h-[72px]" style={{ backgroundColor: THEME.bgApp, borderColor: THEME.border }}>
                          <div className="flex items-center justify-between w-full mb-1">
                              <span className="text-[10px] uppercase tracking-widest font-bold" style={{ color: THEME.textMuted }}>Estudio Topográfico</span>
                              <button onClick={handleDeletePoint} className="p-1 hover:bg-red-500/20 rounded text-red-500 transition-colors" title="Borrar Punto">
                                  <Trash2 className="w-4 h-4" />
                              </button>
                          </div>
                          
                          <div className="flex items-center justify-between w-full mt-1 mb-1">
                              <button onClick={handlePrevRegion} disabled={currentPointsKeys.length <= 1} className="p-1.5 rounded-lg transition-all hover:bg-white/10 active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent" style={{ color: THEME.textMuted }}><ChevronLeft size={18} strokeWidth={2.5} /></button>
                              
                              <div className="relative flex-1 px-1">
                                  <span className="w-full bg-transparent text-[14px] font-bold text-center leading-tight block pb-0.5" style={{ color: THEME.textMain }}>
                                      {activeRegionObj ? activeRegionObj.nombre : "Punto Clínico"}
                                  </span>
                              </div>

                          <button onClick={handleNextRegion} disabled={currentPointsKeys.length <= 1} className="p-1.5 rounded-lg transition-all hover:bg-white/10 active:scale-90 disabled:hover:bg-transparent" style={{ color: THEME.textMuted }}><ChevronRight size={18} strokeWidth={2.5} /></button>
                          </div>

                          {activeRegionState.foto && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 mb-2">
                                  <label className="text-[9px] uppercase tracking-widest text-center text-gray-400 font-bold">Evidencia Fotográfica</label>
                                  <div className="relative rounded-lg overflow-hidden border bg-black/50 flex justify-center items-center h-24" style={{ borderColor: THEME.border }}>
                                      <img src={activeRegionState.foto} alt="Evidencia" className="h-full w-auto object-contain" />
                                      <button onClick={() => setRegionProp(activeElement.id, 'foto', null)} className="absolute top-1 right-1 bg-red-500/80 p-1 rounded hover:bg-red-500 transition-colors">
                                          <X className="w-3 h-3 text-white" />
                                      </button>
                                  </div>
                              </div>
                          )}

                          <div className="w-full flex flex-col gap-1 mt-2 pt-3 border-t" style={{ borderColor: THEME.border }}>
                              {dynamicFindings.length === 0 && !activeRegionState.foto ? (
                                  <span className="text-[10px] text-center italic block py-1" style={{ color: THEME.textMuted }}>Seleccione una herramienta en la botonera.</span>
                              ) : (
                                  <>
                                      {dynamicFindings.map((tool, idx) => {
                                          const ToolIcon = tool?.icon;
                                          if(!ToolIcon) return null;
                                          return (
                                              <div key={`find-${idx}`} className="flex items-center justify-between py-1.5 border-b border-white/5 last:border-0 group">
                                                  <div className="flex items-center gap-2">
                                                      <ToolIcon className="w-4 h-4 shrink-0" style={{ color: tool.hex }} />
                                                      <span className="text-[11px] font-bold tracking-wide" style={{ color: THEME.textMain }}>{tool.name}</span>
                                                  </div>
                                                  <button 
                                                      onClick={() => {
                                                          const targetId = activeElement.targetId || activeElement.id;
                                                          setGlobalExamStates(prev => {
                                                              const newState = { ...prev };
                                                              const newLegState = { ...newState[leg] };
                                                              const nodeState = { ...newLegState[targetId] };
                                                              ['piel', 'lesion', 'pulso', 'intervencion'].forEach(cat => {
                                                                  if (nodeState[cat]) {
                                                                      const arr = (Array.isArray(nodeState[cat]) ? nodeState[cat] : [nodeState[cat]]).filter(t => t !== tool.id);
                                                                      if (arr.length > 0) nodeState[cat] = arr;
                                                                      else delete nodeState[cat];
                                                                  }
                                                              });
                                                              newLegState[targetId] = nodeState;
                                                              newState[leg] = newLegState;
                                                              return newState;
                                                          });
                                                      }} 
                                                      className="p-1 hover:bg-red-500/20 rounded text-red-500/40 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                  >
                                                      <X className="w-3 h-3" />
                                                  </button>
                                              </div>
                                          );
                                      })}
                                  </>
                              )}
                          </div>
                       </div>
                   </div>
                   
                   <div className="flex flex-col pt-1 pb-10">
                      <div className="flex flex-col gap-4">
                          
                          {isAmputated && (
                              <div className="flex flex-col gap-1.5 w-full">
                                  <label className="text-[10px] uppercase tracking-widest text-center text-red-500 font-bold">Nivel de Amputación</label>
                                  <select 
                                      value={activeRegionState.amputation_level || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'amputation_level', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 px-2 text-center text-sm font-bold outline-none focus:ring-2 focus:ring-red-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccione el nivel exacto...</option>
                                      <option value="Supracondílea">Supracondílea</option>
                                      <option value="Infracondílea">Infracondílea</option>
                                      <option value="Transmetatarsiana">Transmetatarsiana</option>
                                      <option value="Digital">Digital / Falángica</option>
                                  </select>
                              </div>
                          )}

                          {hasLymphedema && (
                              <div className="flex flex-col gap-2 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-green-400 font-bold mb-1">Clasificación C.L.A.V.E.</label>
                                  <select value={activeRegionState.clave_c || ''} onChange={e => setRegionProp(activeElement.id, 'clave_c', e.target.value)} className="w-full rounded-lg py-2 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 transition-all shadow-inner appearance-none cursor-pointer" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}>
                                      <option value="" disabled>[C] Clínica...</option>
                                      <option value="0">C0: Latente</option>
                                      <option value="1">C1: Reversible</option>
                                      <option value="2">C2: Irreversible</option>
                                      <option value="3">C3: Elefantiasis</option>
                                  </select>
                                  <select value={activeRegionState.clave_v || ''} onChange={e => setRegionProp(activeElement.id, 'clave_v', e.target.value)} className="w-full rounded-lg py-2 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 transition-all shadow-inner appearance-none cursor-pointer" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}>
                                      <option value="" disabled>[V] Volumen...</option>
                                      <option value="1">V1: Leve</option>
                                      <option value="2">V2: Moderado</option>
                                      <option value="3">V3: Grave</option>
                                  </select>
                                  <select value={activeRegionState.clave_e || ''} onChange={e => setRegionProp(activeElement.id, 'clave_e', e.target.value)} className="w-full rounded-lg py-2 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-green-500 transition-all shadow-inner appearance-none cursor-pointer" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}>
                                      <option value="" disabled>[E] Etiología...</option>
                                      <option value="p">Ep: Primario</option>
                                      <option value="s">Es: Secundario</option>
                                  </select>
                                  <div className="flex gap-2">
                                      <select value={activeRegionState.clave_l || ''} onChange={e => setRegionProp(activeElement.id, 'clave_l', e.target.value)} className="w-full rounded-lg py-2 px-1 text-center text-[10px] font-bold outline-none focus:ring-1 focus:ring-green-500 transition-all shadow-inner appearance-none cursor-pointer" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}>
                                          <option value="" disabled>[L] Localización...</option>
                                          <option value="g">Lg: Ganglionar</option>
                                          <option value="v">Lv: Vasos</option>
                                          <option value="d">Ld: Dérmico</option>
                                          <option value="m">Lm: Mixto</option>
                                      </select>
                                      <select value={activeRegionState.clave_a || ''} onChange={e => setRegionProp(activeElement.id, 'clave_a', e.target.value)} className="w-full rounded-lg py-2 px-1 text-center text-[10px] font-bold outline-none focus:ring-1 focus:ring-green-500 transition-all shadow-inner appearance-none cursor-pointer" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}>
                                          <option value="" disabled>[A] Alteración...</option>
                                          <option value="o">Ao: Obstructivo</option>
                                          <option value="r">Ar: Reflujo</option>
                                          <option value="h">Ah: Hipodinámico</option>
                                      </select>
                                  </div>
                              </div>
                          )}

                          {(hasUlcer || hasNecrosis) && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-red-400 font-bold">Grado WIFI - Herida (W)</label>
                                  <select 
                                      value={activeRegionState.wifi_w || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'wifi_w', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-red-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccionar W...</option>
                                      <option value="0">W0: Sin úlcera clínica</option>
                                      <option value="1">W1: Úlcera menor, superficial</option>
                                      <option value="2">W2: Úlcera profunda</option>
                                      <option value="3">W3: Úlcera extensa o Gangrena</option>
                                  </select>
                              </div>
                          )}

                          {hasPulse && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-cyan-400 font-bold">Grado WIFI / RECTA - Isquemia (I/R)</label>
                                  <select 
                                      value={activeRegionState.wifi_i || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'wifi_i', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-cyan-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccionar I...</option>
                                      <option value="0">I0: ITB {'>'}= 0.80</option>
                                      <option value="1">I1: ITB 0.60 - 0.79</option>
                                      <option value="2">I2: ITB 0.40 - 0.59</option>
                                      <option value="3">I3: ITB {'<'}= 0.39 (Isquemia crítica)</option>
                                  </select>
                              </div>
                          )}

                          {hasInfectionSigns && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-orange-400 font-bold">Grado WIFI - Infección (fI)</label>
                                  <select 
                                      value={activeRegionState.wifi_fi || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'wifi_fi', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 px-2 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-orange-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccionar fI...</option>
                                      <option value="0">fI0: Sin síntomas de infección</option>
                                      <option value="1">fI1: Infección local leve</option>
                                      <option value="2">fI2: Infección moderada</option>
                                      <option value="3">fI3: Infección severa (SIRS)</option>
                                  </select>
                              </div>
                          )}

                          {hasPulse && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-gray-400 font-bold">Intensidad del Pulso</label>
                                  <select 
                                      value={activeRegionState.pulse_intensity || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'pulse_intensity', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-gray-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccionar escala...</option>
                                      <option value="0/4">0/4 (Ausente)</option>
                                      <option value="1/4">1/4 (Disminuido)</option>
                                      <option value="2/4">2/4 (Normal)</option>
                                      <option value="3/4">3/4 (Lleno / Aumentado)</option>
                                      <option value="4/4">4/4 (Aneurismático)</option>
                                  </select>
                              </div>
                          )}

                          {hasUlcer && (
                              <div className="flex flex-col gap-2 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-gray-400 font-bold">Dimensiones de la Úlcera</label>
                                  <div className="grid grid-cols-2 gap-3 w-full">
                                     <div className="flex flex-col gap-1 w-full">
                                         <label className="text-[8px] uppercase tracking-widest text-center" style={{ color: THEME.textMuted }}>Largo (cm)</label>
                                         <SmartInput type="number" inputMode="decimal" step="0.1" value={activeRegionState.ulcer_length} onChange={val=>setRegionProp(activeElement.id, 'ulcer_length', val)} placeholder="3.5" className="w-full rounded-lg py-2 text-center text-xs font-mono font-bold outline-none focus:ring-1 focus:ring-gray-500 transition-all shadow-inner" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }} />
                                     </div>
                                     <div className="flex flex-col gap-1 w-full">
                                         <label className="text-[8px] uppercase tracking-widest text-center" style={{ color: THEME.textMuted }}>Ancho (cm)</label>
                                         <SmartInput type="number" inputMode="decimal" step="0.1" value={activeRegionState.ulcer_width} onChange={val=>setRegionProp(activeElement.id, 'ulcer_width', val)} placeholder="2.0" className="w-full rounded-lg py-2 text-center text-xs font-mono font-bold outline-none focus:ring-1 focus:ring-gray-500 transition-all shadow-inner" style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }} />
                                     </div>
                                  </div>
                              </div>
                          )}

                          {hasEdema && (
                              <div className="flex flex-col gap-1.5 w-full mt-2 border-t pt-3" style={{ borderColor: THEME.border }}>
                                  <label className="text-[10px] uppercase tracking-widest text-center text-gray-400 font-bold">Grado de Edema (Fóvea)</label>
                                  <select 
                                      value={activeRegionState.edema_grade || ''} 
                                      onChange={e => setRegionProp(activeElement.id, 'edema_grade', e.target.value)} 
                                      className="w-full rounded-xl py-2.5 text-center text-xs font-bold outline-none focus:ring-2 focus:ring-gray-500 transition-all shadow-inner appearance-none cursor-pointer" 
                                      style={{ backgroundColor: THEME.bgApp, border: `1px solid ${THEME.border}`, color: THEME.textMain }}
                                  >
                                      <option value="" disabled>Seleccionar grado...</option>
                                      <option value="+ / 4">+ (Leve, 2mm)</option>
                                      <option value="++ / 4">++ (Moderado, 4mm)</option>
                                      <option value="+++ / 4">+++ (Profundo, 6mm)</option>
                                      <option value="++++ / 4">++++ (Muy profundo)</option>
                                  </select>
                              </div>
                          )}
                      </div>
                   </div>
                </div>
             ) : (
                <div className="flex flex-col h-full items-center justify-center text-center opacity-40 pb-10 animate-in fade-in zoom-in-95">
                    <MousePointerClick className="w-12 h-12 mb-4 text-yellow-400" />
                    <span className="text-sm uppercase font-bold mb-2 tracking-wider text-yellow-400">Mapa Topográfico Activo</span>
                    <span className="text-[11px] px-2 leading-relaxed">Toca cualquier punto de la extremidad para documentar los signos físicos.</span>
                </div>
             )
         )}
      </div>

      <div className="shrink-0 p-4 border-t flex flex-col gap-3 transition-all bg-black/40" style={{ borderColor: THEME.border }}>
          <button 
             onClick={generateAIReport} disabled={isGeneratingReport || (!isChecklistComplete && !isExpert) || missingData.length > 0 || !isExamStarted}
             className={`w-full h-11 rounded-lg flex items-center justify-center gap-2 text-[12px] font-bold transition-all active:scale-95 shadow-sm ${isGeneratingReport || (!isChecklistComplete && !isExpert) || missingData.length > 0 || !isExamStarted ? UI_CLASSES.secondaryBtn + ' opacity-50 cursor-not-allowed' : UI_CLASSES.primaryBtn}`} 
          >
             {isGeneratingReport ? <div className="animate-spin w-4 h-4 border-2 border-t-transparent border-current rounded-full" /> : <Sparkles className="w-4 h-4" />}
             {isGeneratingReport ? 'Redactando...' : (missingData.length > 0 ? 'Faltan Datos en Nodo' : (!isChecklistComplete && !isExpert ? 'Checklist Incompleto' : 'Generar Reporte IA'))}
          </button>
          
          <button 
             onClick={() => actions.setIsHistoryModalOpen && actions.setIsHistoryModalOpen(true)}
             className={`w-full h-11 rounded-lg flex items-center justify-center gap-2 text-[12px] font-bold transition-all active:scale-95 border bg-transparent hover:bg-white/5 border-[#404040] text-gray-300`}
          >
             <History className="w-4 h-4 text-yellow-500" />
             Historial de Estudios
          </button>
      </div>
    </aside>
    </>
  );
};

const AIReportModal = ({ isOpen, onClose, reportContent, setReportContent, onExport, isExporting }) => {
    if (!isOpen) return null;

    const handleCopy = () => {
        const textarea = document.createElement('textarea');
        textarea.value = reportContent;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert("¡Informe copiado al portapapeles!");
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="flex flex-col w-full max-w-2xl max-h-[85vh] rounded-xl shadow-2xl border" style={{ backgroundColor: THEME.bgSidebar, borderColor: THEME.border }}>
                <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: THEME.border }}>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-yellow-400" />
                        <h2 className="font-bold text-lg" style={{ color: THEME.textMain }}>Nota Clínica Generada (IA)</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-white/10 transition-colors"><X className="w-5 h-5" style={{ color: THEME.textMuted }} /></button>
                </div>
                
                <div className="flex-1 overflow-hidden p-4">
                    <textarea 
                        className="w-full h-full p-4 rounded-lg outline-none font-mono text-sm leading-relaxed custom-scrollbar resize-none border"
                        style={{ backgroundColor: THEME.bgApp, color: THEME.textMain, borderColor: THEME.border }}
                        value={reportContent} onChange={(e) => setReportContent(e.target.value)}
                    />
                </div>
                
                <div className="p-4 border-t flex justify-between gap-3 bg-black/20" style={{ borderColor: THEME.border }}>
                    <button onClick={handleCopy} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 flex items-center gap-2 border hover:bg-white/5 bg-transparent text-white border-white/20`}>
                        <Copy className="w-4 h-4" /> Copiar Nota
                    </button>

                    <div className="flex gap-2">
                        <button onClick={onClose} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 border hover:bg-white/5 bg-[#171717] text-gray-400 border-[#404040]`}>Cancelar</button>
                        <button onClick={onExport} disabled={isExporting} className={`px-4 py-2 rounded-lg font-bold text-sm transition-all active:scale-95 flex items-center gap-2 ${isExporting ? UI_CLASSES.secondaryBtn + ' opacity-50 cursor-not-allowed' : UI_CLASSES.primaryBtn}`}>
                            {isExporting ? <div className="animate-spin w-4 h-4 border-2 border-t-transparent rounded-full" /> : <Save className="w-4 h-4" />}
                            {isExporting ? 'Guardando...' : 'Culminar Examen'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function App() {
  const [leg, setLeg] = useState('DERECHA'); 
  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState(false); 
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [showLegend, setShowLegend] = useState(false); 
  const [toolPage, setToolPage] = useState(0); 
  const [activeTab, setActiveTab] = useState('global');
  const [hoveredElement, setHoveredElement] = useState(null);
  const [toolFilter, setToolFilter] = useState(null);
  const [currentDetailedView, setCurrentDetailedView] = useState(null);
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [isDxMode, setIsDxMode] = useState(false);
  
  // PINCEL MÁGICO Y TRAZADOR LIBRE
  const [isDragging, setIsDragging] = useState(false);
  const [lastAppliedTool, setLastAppliedTool] = useState(null);
  const [freehandDrawings, setFreehandDrawings] = useState(() => {
    try {
        const draft = localStorage.getItem('physio_freehand_v5');
        return draft ? JSON.parse(draft) : { 'DERECHA': [], 'IZQUIERDA': [] };
    } catch(e) { return { 'DERECHA': [], 'IZQUIERDA': [] }; }
  });
  const [activeDrawingTool, setActiveDrawingTool] = useState(null); // 'draw_varice' o 'draw_telangiectasia'
  const [currentPath, setCurrentPath] = useState(null);

  useEffect(() => {
      try { localStorage.setItem('physio_freehand_v5', JSON.stringify(freehandDrawings)); } catch(e) {}
  }, [freehandDrawings]);

  useEffect(() => {
      const handlePointerUp = () => {
          setIsDragging(false);
          if (currentPath) {
              setFreehandDrawings(prev => ({
                  ...prev,
                  [leg]: [...(prev[leg] || []), currentPath]
              }));
              setCurrentPath(null);
          }
      };
      window.addEventListener('pointerup', handlePointerUp);
      return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [currentPath, leg]);

  // NUEVOS ESTADOS DE ARQUITECTURA
  const [workOrder, setWorkOrder] = useState([]);
  const [userRole, setUserRole] = useState('expert'); // Simula Rol ERPNext
  const isExamStarted = true; // Permitir mapeo libre desde el inicio sin forzar protocolo
  const [viewSegment, setViewSegment] = useState('PIERNA');
  const [mobileSubView, setMobileSubView] = useState('medial');
  
  // --- INYECCIÓN DE SYMPTOMAP ---
  const importedData = {
      perfilArterial: "Diabético, Tabaquismo",
      sintomasArteriales: "Claudicación (100m)",
      sintomasVenosos: "Dolor vespertino, pesadez",
      isSymptomaticVenous: true,
      rectaE: "Em",
      rectaC: 2,
      // Respuestas del interrogatorio previo:
      hasVarices: false,        
      hasEdema: false,          
      hasTrophicLesions: false  
  };
  
  const [protocolExclusions, setProtocolExclusions] = useState({ 
      no_varices: false, 
      no_edema: false, 
      no_trophic: false 
  });
  
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportContent, setReportContent] = useState("");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [leftPanelMode, setLeftPanelMode] = useState('tools'); // 'tools' | 'views'
  
  const [activeToolIds, setActiveToolIds] = useState(() => {
    try {
        const draft = localStorage.getItem('physio_active_tools_v5');
        if (draft) return JSON.parse(draft);
    } catch(e) {}
    return MASTER_TOOLS.map(t => t.id);
  });

  useEffect(() => {
    try { localStorage.setItem('physio_active_tools_v5', JSON.stringify(activeToolIds)); } catch(e) {}
  }, [activeToolIds]);

  const toggleToolVisibility = (toolId) => {
      setActiveToolIds(prev => prev.includes(toolId) ? prev.filter(id => id !== toolId) : [...prev, toolId]);
  };

  const handleLoadHistoricalStudy = (study) => {
      try {
          if (study.datos_examen_fisico) {
              const parsedState = JSON.parse(study.datos_examen_fisico);
              setGlobalExamStates(parsedState);
          }
          if (study.informe_examen_fisico) {
              setReportContent(study.informe_examen_fisico);
              setIsReportModalOpen(true);
          }
          setIsHistoryModalOpen(false);
          setToastMessage(`Estudio ${study.name} cargado exitosamente.`);
      } catch (err) {
          setToastMessage("Error al cargar el estudio histórico.");
      }
  };

  const [globalExamStates, setGlobalExamStates] = useState(() => {
    try {
        const draft = localStorage.getItem('physio_draft_state');
        return draft ? JSON.parse(draft) : { 'DERECHA': {}, 'IZQUIERDA': {} };
    } catch(e) { return { 'DERECHA': {}, 'IZQUIERDA': {} }; }
  });

  useEffect(() => { try { localStorage.setItem('physio_draft_state', JSON.stringify(globalExamStates)); } catch(e) {} }, [globalExamStates]);

  const [customGrids, setCustomGrids] = useState(() => {
    try {
      const saved = localStorage.getItem('physioToolGrids');
      return saved ? JSON.parse(saved) : DEFAULT_TOOL_GRIDS;
    } catch(e) { return DEFAULT_TOOL_GRIDS; }
  });
  
  const [isEditingGrid, setIsEditingGrid] = useState(false);
  const [toolToSwap, setToolToSwap] = useState(null);

  const [isLeftHanded, setIsLeftHanded] = useState(() => {
    try { return localStorage.getItem('isLeftHanded') === 'true'; } catch(e) { return false; }
  });
  const [thumbOffset, setThumbOffset] = useState(() => {
    try { const val = localStorage.getItem('thumbOffset'); return val ? parseInt(val, 10) : 20; } catch(e) { return 20; }
  }); 

  useEffect(() => { try { localStorage.setItem('isLeftHanded', isLeftHanded); } catch(e) {} }, [isLeftHanded]);
  useEffect(() => { try { localStorage.setItem('thumbOffset', thumbOffset); } catch(e) {} }, [thumbOffset]);
  useEffect(() => { try { localStorage.setItem('physioToolGrids', JSON.stringify(customGrids)); } catch(e) {} }, [customGrids]);
  
  const examStates = globalExamStates[leg] || {};
  const [activeElement, setActiveElement] = useState(null);
  
  const setLegAndReset = (newLeg) => {
      setLeg(newLeg);
      setActiveElement(null);
  };

  const toggleTransfacialZone = (zoneId) => {
      setActiveElement(prev => {
          if (zoneId === 'trans_todo') {
              return { id: 'trans_todo', isTransFacial: true, nombre: 'Toda la Extremidad', vista: 'Global', targetId: 'trans_todo', targetIds: ['trans_muslo', 'trans_pierna', 'trans_pie'] };
          }
          
          let currentIds = prev?.targetIds || [];
          
          // Lógica Mutuamente Exclusiva
          // Si hace clic en la zona que ya está prendida y es la ÚNICA prendida, se apaga.
          // Si hace clic en una nueva zona, ésta se vuelve la ÚNICA encendida (las demás se apagan).
          if (currentIds.length === 1 && currentIds[0] === zoneId) {
              currentIds = [];
          } else {
              currentIds = [zoneId];
          }

          if (currentIds.length === 0) return null;
          
          const id = currentIds[0];
          const nombre = id === 'trans_muslo' ? 'Muslo Completo' : id === 'trans_pierna' ? 'Pantorrilla Completa' : 'Pie Completo';
          return { id: id, isTransFacial: true, targetId: id, targetIds: [id], nombre, vista: 'Global' };
      });
  };

  const handleToolSwap = (clickedToolId) => {
      if (clickedToolId === null) { setToolToSwap(null); return; }
      if (!toolToSwap) { setToolToSwap(clickedToolId); } 
      else {
          setCustomGrids(prev => {
              const newGrids = { ...prev };
              const currentGridKey = 'DEFAULT';
              const gridArray = [...(newGrids[currentGridKey] || DEFAULT_TOOL_GRIDS[currentGridKey])];
              const idx1 = gridArray.indexOf(toolToSwap);
              const idx2 = gridArray.indexOf(clickedToolId);
              if (idx1 !== -1 && idx2 !== -1) {
                  [gridArray[idx1], gridArray[idx2]] = [gridArray[idx2], gridArray[idx1]];
                  newGrids[currentGridKey] = gridArray;
              }
              return newGrids;
          });
          setToolToSwap(null);
      }
  };

  const handleToolClick = (toolId, overrideElementId = null) => {
    const activeId = overrideElementId || activeElement?.id;
    if (!activeId) return;

    const tool = TOOLS_MAP[toolId];
    if (!tool) return;

    let targetElementIds = [];
    
    if (overrideElementId) {
        targetElementIds = [overrideElementId];
    } else {
        // LÓGICA DE REUBICACIÓN (VIRTUAL IDs y CONTIGÜIDAD) - Unificada para todas las vistas (COA, COB, COC)
        const clickedId = activeId;
        const groupIds = activeElement?.targetIds || [clickedId];
            const currentLegStates = globalExamStates[leg] || {};
            const getArray = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);

            const isToolInNode = (nodeState, tId) => {
                if (!nodeState) return false;
                return getArray(nodeState.piel).includes(tId) || 
                       getArray(nodeState.lesion).includes(tId) || 
                       getArray(nodeState.pulso).includes(tId) || 
                       getArray(nodeState.intervencion).includes(tId);
            };

            // 1. Verificar si la herramienta YA EXISTE en TODO el grupo
            let existingId = null;
            for (const gid of groupIds) {
                let currentId = gid;
                if (isToolInNode(currentLegStates[currentId], toolId)) { existingId = currentId; break; }
                let count = 2;
                while(currentLegStates[`${gid}_${count}`]) {
                    if (isToolInNode(currentLegStates[`${gid}_${count}`], toolId)) { existingId = `${gid}_${count}`; break; }
                    count++;
                }
                if (existingId) break;
            }

            if (existingId) {
                // Si ya existe, asignamos targetElementIds para que la lógica de abajo lo elimine (Toggle Off)
                targetElementIds = [existingId];
            } else {
                // 2. Si NO existe, buscar el PRIMER espacio vacío en el grupo para agregarlo
                let bestId = null;
                const isCOA = groupIds.some(g => g.startsWith('COA-'));
                
                for (const gid of groupIds) {
                    if (!currentLegStates[gid] || isCOA) {
                        bestId = gid; break;
                    }
                    let count = 2;
                    while(currentLegStates[`${gid}_${count}`]) {
                        count++;
                    }
                    bestId = `${gid}_${count}`;
                    break;
                }
                if (!bestId) bestId = clickedId;
                targetElementIds = [bestId];
            }
        }

    setLastAppliedTool(toolId);

    if (!workOrder.includes('EXPERT')) {
        if (protocolExclusions.no_varices && (toolId === 'varices' || toolId === 'telangiectasia')) {
            setToastMessage("Contradicción: Usted certificó ausencia de estigmas venosos en la pestaña Protocolo.");
            return;
        }
        if (protocolExclusions.no_edema && (toolId === 'edema' || toolId === 'lymphedema')) {
            setToastMessage("Contradicción: Usted certificó ausencia de aumento de volumen en la pestaña Protocolo.");
            return;
        }
        if (protocolExclusions.no_trophic && (toolId === 'ulcer_venous' || toolId === 'ulcer_arterial' || toolId === 'ulcer_neuro' || toolId === 'necrosis')) {
            setToastMessage("Contradicción: Usted certificó ausencia de lesiones tróficas en la pestaña Protocolo.");
            return;
        }
    }

    let hasError = false;
    targetElementIds.forEach(targetElementId => {
        // Ignorar la vieja validación si estamos en los nuevos mapas COA/COB/COC
        if (targetElementId.startsWith('COA-') || targetElementId.startsWith('COB-') || targetElementId.startsWith('COC-')) {
            return;
        }

        const ptInfo = PUNTOS_ANATOMICOS.find(p => p.id === targetElementId);
        if (tool.category === 'pulso') {
            if (!ptInfo || !ptInfo.isPulse) hasError = "Anatomía Inválida: Evalúe pulsos o soplos exclusivamente en focos arteriales blancos.";
        } else if (tool.category !== 'adjunto') {
            if (ptInfo && ptInfo.isPulse) hasError = "Error Clínico: Use los nodos anatómicos amarillos para registrar lesiones de piel, calor o úlceras.";
        }
    });

    if (hasError) {
        setToastMessage(hasError);
        return;
    }

    setGlobalExamStates(prev => {
        const legState = { ...prev[leg] };
        
        let finalTargetIds = [...targetElementIds];

        // Sincronización Trans-facial para Pulsos (Efecto Anillo)
        if (tool.category === 'pulso') {
             const newTargets = new Set(finalTargetIds);
             targetElementIds.forEach(id => {
                 const match = id.match(/^(COA-|COB-|COC-|SIN-)(LD|LI)(CA|CP|CL|CM)(MMII)(.*)$/);
                 if (match) {
                     const [, prefix, lateralidad, cara, miembro, zona] = match;
                     newTargets.add(`${prefix}${lateralidad}CA${miembro}${zona}`);
                     newTargets.add(`${prefix}${lateralidad}CP${miembro}${zona}`);
                     newTargets.add(`${prefix}${lateralidad}CL${miembro}${zona}`);
                     newTargets.add(`${prefix}${lateralidad}CM${miembro}${zona}`);
                 }
             });
             finalTargetIds = Array.from(newTargets);
        }

        finalTargetIds.forEach(targetElementId => {
            const sState = legState[targetElementId] || {};
            const propName = tool.category; 
            const getArray = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);
            const currentArr = getArray(sState[propName]);
            
            const isDragEvent = overrideElementId !== null;
            let newArr = currentArr;
            
            if (isDragEvent) {
                if (!currentArr.includes(toolId)) newArr = [...currentArr, toolId];
            } else {
                newArr = currentArr.includes(toolId) ? currentArr.filter(i => i !== toolId) : [...currentArr, toolId];
            }
            
            legState[targetElementId] = { ...sState, [propName]: newArr };
        });
        return { ...prev, [leg]: legState };
    });
    
    setActiveTab('node');
  };

// ============================================================================
// HISTORIAL CLINICO MODAL
// ============================================================================
const HistoricalStudiesModal = ({ isOpen, onClose, onLoadStudy }) => {
    const [studies, setStudies] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        const currentFpp = getFrappe();
        const currentFrm = getForm();
        
        if (!currentFpp || !currentFrm) {
            setStudies([{ name: 'SIM-001', creation: '2026-05-04 10:00:00', patient_name: 'Paciente Simulado' }]);
            return;
        }

        const patientId = currentFrm.doc.patient;
        if (!patientId) return;

        setIsLoading(true);
        currentFpp.call({
            method: 'frappe.client.get_list',
            args: {
                doctype: 'Physical Encounter - Examen Fisico',
                filters: { patient: patientId },
                fields: ['name', 'creation', 'datos_examen_fisico', 'informe_examen_fisico'],
                order_by: 'creation desc',
                limit_page_length: 20
            },
            callback: function(r) {
                setIsLoading(false);
                if (r.message) setStudies(r.message);
                else setStudies([]);
            }
        });
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
            <div className="flex flex-col w-full max-w-lg max-h-[80vh] rounded-xl shadow-2xl border bg-[#1C1C1C] border-[#404040]">
                <div className="flex items-center justify-between p-4 border-b border-[#404040]">
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5 text-yellow-500" />
                        <h2 className="font-bold text-lg text-white">Historial de Exámenes Físicos</h2>
                    </div>
                    <button onClick={onClose} className="p-1 rounded-md hover:bg-white/10 transition-colors"><X className="w-5 h-5 text-gray-400" /></button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
                    {isLoading ? (
                        <div className="flex justify-center py-8"><div className="animate-spin w-6 h-6 border-2 border-t-transparent border-yellow-500 rounded-full"></div></div>
                    ) : studies.length === 0 ? (
                        <div className="text-center text-gray-400 py-8 text-sm">No se encontraron exámenes previos.</div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {studies.map((study) => (
                                <div key={study.name} className="flex flex-col p-3 rounded-lg border border-white/5 bg-black/20 hover:bg-white/5 transition-colors">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-bold text-white">{study.name}</span>
                                        <span className="text-xs text-yellow-500">{new Date(study.creation).toLocaleDateString()}</span>
                                    </div>
                                    <button onClick={() => onLoadStudy(study)} className="w-full py-2 bg-[#262626] hover:bg-[#333333] text-gray-300 rounded-md border border-[#404040] text-xs font-bold transition-all">
                                        Cargar y Ver Examen
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

  const exportToERPNext = () => {
      const currentFpp = getFrappe();
      const currentFrm = getForm();

      if (!currentFpp || !currentFrm) {
          alert(`📡 SIMULADOR DE EXPORTACIÓN A HISTORIA CLÍNICA\n\nSi estuvieras en el hospital, el sistema enviaría la matriz de datos JSON y esta nota clínica.\n\n✅ Borrador Local Purgado.`);
          setIsReportModalOpen(false); 
          try { localStorage.removeItem('physio_draft_state'); } catch(e) {}
          return;
      }

      setIsExporting(true);
      const datosComoTexto = JSON.stringify(globalExamStates);
      
      currentFrm.set_value('datos_examen_fisico', datosComoTexto)
          .then(() => {
              if (reportContent) {
                  return currentFrm.set_value('informe_examen_fisico', reportContent);
              }
              return Promise.resolve();
          })
          .then(() => {
              currentFrm.save();
              setIsExporting(false);
              currentFpp.show_alert({ message: "✅ Examen Físico guardado exitosamente en MariaDB", indicator: 'green' });
              setIsReportModalOpen(false);
              try { localStorage.removeItem('physio_draft_state'); } catch(e) {}
          })
          .catch(err => {
              setIsExporting(false);
              currentFpp.msgprint({ title: "Error de Guardado", message: "Error al intentar guardar en la Base de Datos", indicator: 'red' });
          });
  };

  const doctorName = getFrappe()?.session?.user_fullname ? getFrappe().session.user_fullname : 'Dr. Especialista';
  const patientName = getForm()?.doc?.patient_name ? getForm().doc.patient_name : 'Paciente de Prueba';

  const generateAIReport = async () => {
      setIsGeneratingReport(true);
      const contextData = { TIPO: 'Examen Físico Vascular', PROTOCOLOS: workOrder, IMPORTADO: importedData, DERECHA: {}, IZQUIERDA: {} };

      const getArr = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);

      for (const currentLeg of ['DERECHA', 'IZQUIERDA']) {
          for (const [ptId, data] of Object.entries(globalExamStates[currentLeg] || {})) {
              if (ptId === 'global_general') continue;
              
              if (Object.keys(data).length > 0) {
                  const cleanedData = { ...data };
                  if (cleanedData.pulso) cleanedData.pulso = getArr(cleanedData.pulso).map(p => TOOLS_MAP[p]?.name || p).join(', ');
                  if (cleanedData.piel) cleanedData.piel = getArr(cleanedData.piel).map(p => TOOLS_MAP[p]?.name || p).join(', ');
                  if (cleanedData.lesion) cleanedData.lesion = getArr(cleanedData.lesion).map(f => TOOLS_MAP[f]?.name || f).join(', ');
                  if (cleanedData.intervencion) cleanedData.intervencion = getArr(cleanedData.intervencion).map(i => TOOLS_MAP[i]?.name || i).join(', ');
                  
                  delete cleanedData.foto;
                  const ptInfo = PUNTOS_ANATOMICOS.find(p => p.id === ptId);
                  const label = ptInfo ? ptInfo.nombre : ptId;

                  contextData[currentLeg][label] = cleanedData;
              }
          }
      }

      const prompt = `Actúa como un médico especialista. Redacta una nota clínica profesional de Examen Físico Vascular usando exclusivamente los hallazgos registrados.
      
      PACIENTE: ${patientName}
      MÉDICO: ${doctorName}
      PROTOCOLOS EVALUADOS: ${workOrder.join(', ')}
      
      REGLAS ESTRICTAS DE REDACCIÓN Y FORMATO:
      1. FORMATO OBLIGATORIO: Devuelve la respuesta en formato HTML puro (usando etiquetas <b>, <br>, <ul>, <li>, <p>) adecuado para un campo "Text Editor" de ERPNext. NO uses Markdown. NO encierres la respuesta en bloques de código HTML.
      2. Divide en "Extremidad Inferior Derecha" y "Extremidad Inferior Izquierda".
      3. Cada hallazgo vendrá etiquetado con el nombre de la región anatómica. Agrúpalos lógicamente: Inspección (Piel, Úlceras, Color, Edema) y Palpación (Pulsos, Temperatura).
      4. Detalla el patrón de dolor, grado WIFI, grado CEAP, nivel de amputación y dimensiones de úlceras si existen.
      5. Si una extremidad no tiene datos, indica: "Sin alteraciones a la inspección y palpación. No se registraron hallazgos patológicos".
      6. Finaliza con una Impresión Diagnóstica basada en los datos recopilados.
      
      DATOS CRUDOS DEL ESTUDIO (JSON):
      ${JSON.stringify(contextData)}`;

      const currentFpp = getFrappe();
      if (!currentFpp) {
          setTimeout(() => {
              setReportContent("<b>SIMULADOR DE IA</b><br/><br/><b>EXTREMIDAD INFERIOR DERECHA:</b><br/>Se evidencia...<br/><br/><b>EXTREMIDAD INFERIOR IZQUIERDA:</b><br/>Destaca...<br/><br/>Prompt:<br/>" + prompt.substring(0, 150) + "...");
              setIsGeneratingReport(false);
              setIsReportModalOpen(true);
          }, 1500);
          return;
      }

      // Nombre de la App en Frappe para enrutar el Backend
      const FRAPPE_APP_NAME = "bania"; 
      currentFpp.call({
          method: `${FRAPPE_APP_NAME}.api.consultar_gemini`, 
          args: { prompt: prompt },
          callback: function(r) {
              setIsGeneratingReport(false);
              if (!r.exc && r.message) {
                  // Limpiar bloques de código si Gemini los envía por error
                  let cleanMessage = r.message.replace(/\`\`\`html/g, '').replace(/\`\`\`/g, '').trim();
                  setReportContent(cleanMessage);
                  setIsReportModalOpen(true);
              } else {
                  currentFpp.msgprint({ title: "Error IA", message: "Error al conectar con la Inteligencia Artificial a través de ERPNext.", indicator: 'red' });
              }
          }
      });
  };

  const layoutFlexDir = isLeftHanded ? 'flex-row-reverse' : 'flex-row';
  const state = { leg, isLeftHanded, thumbOffset, examStates, activeElement, hoveredElement, toolPage, activeTab, isExamStarted, workOrder, userRole, importedData, protocolExclusions, activeToolIds, viewSegment: toolFilter === 'sintoma' ? 'PIERNA' : viewSegment, mobileSubView: toolFilter === 'sintoma' ? 'anterior' : mobileSubView, isRightSidebarOpen, showLegend, isDragging, lastAppliedTool, freehandDrawings: freehandDrawings[leg] || [], activeDrawingTool, currentPath, toolFilter, isMobilePanelOpen, isFilterPanelOpen, leftPanelMode, currentDetailedView, isMultiSelectMode, isDxMode };
  const actions = { setIsLeftHanded, setThumbOffset, handleToolClick, setLeg: setLegAndReset, generateAIReport, isGeneratingReport, setToolPage, setGlobalExamStates, setActiveElement, setHoveredElement, setToastMessage, setActiveTab, setWorkOrder, setProtocolExclusions, setIsHistoryModalOpen, toggleToolVisibility, setViewSegment, setMobileSubView, setIsRightSidebarOpen, setShowLegend, setIsDragging, setActiveDrawingTool, setCurrentPath, setFreehandDrawings, toggleTransfacialZone, setToolFilter, setIsMobilePanelOpen, setIsFilterPanelOpen, setLeftPanelMode, setCurrentDetailedView, setIsMultiSelectMode, setIsDxMode };

  return (
    <div className={`flex h-full w-full font-sans overflow-hidden selection:bg-yellow-500/30 touch-none overscroll-none relative ${layoutFlexDir}`} style={{ backgroundColor: THEME.bgApp, color: THEME.textMain }}>
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />
      
      {/* Overlay removido a petición del usuario para permitir interacción con el mapa */}
      
      {/* 1. BOTONERA DE HALLAZGOS (Panel Lateral con Herramientas Clínicas) */}
      <SidebarLeft state={state} actions={actions} />
      
      <div className={`flex-1 h-full relative z-10 flex flex-col transition-all duration-300 ${state.isMobilePanelOpen ? (isLeftHanded ? 'max-md:-translate-x-[100px]' : 'max-md:translate-x-[100px]') : 'max-md:translate-x-0'}`}>
          <MapCanvas state={state} actions={actions} />
      </div>
      
      <SidebarRight state={state} actions={actions} />
      
      {/* La Botonera de Vistas antigua fue eliminada; ahora está integrada en el SidebarLeft mediante transmutación */}


      
      {/* MENÚ INFERIOR EDGE-TO-EDGE (Full Width) */}
      <div className="fixed bottom-0 left-0 w-full flex items-center justify-center gap-2 sm:gap-4 md:gap-8 px-2 py-3 md:py-4 pb-safe rounded-t-[24px] backdrop-blur-3xl bg-[#0a0a0a]/85 border-t border-white/10 shadow-[0_-15px_40px_rgba(0,0,0,0.8)] z-[150] pointer-events-auto">
          {/* Botón General (Antes SSR) */}
          <button onClick={() => { if(state.toolFilter === 'ssr' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('ssr'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'ssr' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-yellow-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(234,179,8,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Todos los Hallazgos">
              <Activity className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'ssr' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(234,179,8,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">General</span>
          </button>
          
          {/* Botón Síntomas */}
          <button onClick={() => { if(state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('sintoma'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-blue-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(59,130,246,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Todos los Síntomas">
              <Radio className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(59,130,246,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Síntomas</span>
          </button>

          <div className="w-[1px] h-8 bg-white/10 mx-1"></div>

          {/* Botón Venas */}
          <button onClick={() => { if(state.toolFilter === 'venas' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('venas'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'venas' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-red-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(239,68,68,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Signos Venosos">
              <Droplets className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'venas' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(239,68,68,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Venas</span>
          </button>

          {/* Botón Piel */}
          <button onClick={() => { if(state.toolFilter === 'piel' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('piel'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'piel' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-green-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(34,197,94,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Cambios Cutáneos">
              <Layers className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'piel' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(34,197,94,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Piel</span>
          </button>

          {/* Botón Úlcera */}
          <button onClick={() => { if(state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('ulcera'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-orange-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(249,115,22,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Úlceras">
              <Target className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(249,115,22,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Úlceras</span>
          </button>

          {/* Botón Arterial */}
          <button onClick={() => { if(state.toolFilter === 'arterial' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('arterial'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'arterial' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-cyan-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(34,211,238,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Signos Arteriales">
              <ActivitySquare className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'arterial' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(34,211,238,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Arterial</span>
          </button>

          {/* Botón Quirúrgico */}
          <button onClick={() => { if(state.toolFilter === 'quirurgico' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('quirurgico'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'quirurgico' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-purple-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(168,85,247,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Quirúrgico e Intervenciones">
              <Plus className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'quirurgico' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(168,85,247,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Quirúrgico</span>
          </button>

          <div className="w-[1px] h-8 bg-white/10 mx-1"></div>

          {/* Botón Cámara */}
          <button onClick={() => fileInputRef.current && fileInputRef.current.click()} className="flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all hover:bg-white/5 hover:scale-110 text-gray-400 hover:text-cyan-400" title="Cámara">
              <Camera className="w-5 h-5 mb-0.5" />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Cámara</span>
          </button>
      </div>

      <HistoricalStudiesModal 
          isOpen={isHistoryModalOpen} 
          onClose={() => setIsHistoryModalOpen(false)} 
          onLoadStudy={handleLoadHistoricalStudy} 
      />

      <AIReportModal 
         isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} 
         reportContent={reportContent} setReportContent={setReportContent}
         onExport={exportToERPNext} isExporting={isExporting}
      />
    </div>
  );
}
