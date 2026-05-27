import React, { useState, useEffect, useRef } from 'react';
import { Activity, MousePointerClick, AlertTriangle, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Droplet, Sparkles, Copy, X, Plus, CornerUpLeft, Settings2, Save, Flame, Snowflake, ActivitySquare, Trash2, Edit2, Camera, Waves, Info, ShieldAlert, CheckCircle2, Circle, ListChecks, Stethoscope, Power, User, History, Check, Bug, ClipboardList, Eye, Zap, TrendingDown, Ban, Minimize2, Radio, Target, GitCommit, CircleDot, Droplets, Layers, SplitSquareHorizontal, Wind, Menu, Hand, Search } from 'lucide-react';
import MAPAS_MATRIX from '../data/MapasMatrix.json';

// --- UTILIDADES FRAPPE ---
export const getFrappe = () => typeof window !== 'undefined' && window.frappe ? window.frappe : null;
export const getForm = () => typeof window !== 'undefined' && window.cur_frm ? window.cur_frm : null;
// --- MOTOR DE COLORES (PALETA ERPNEXT DARK THEME) ---
const hexToRgba = (hex, alpha) => {
  if (!hex || typeof hex !== 'string') return `rgba(0, 0, 0, ${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16) || 0;
  const g = parseInt(hex.slice(3, 5), 16) || 0;
  const b = parseInt(hex.slice(5, 7), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const THEME = {
  bgApp: '#171717',       
  bgSidebar: '#1C1C1C',   
  bgSurface: '#262626',   
  bgHover: '#333333',     
  border: '#404040',      
  textMain: '#F5F5F5',    
  textMuted: '#A3A3A3',   
  
  green: '#10B981', 
  yellow: '#9C7A0A', 
  orange: '#F97316', 
  red: '#EF4444',
  cyan: '#06B6D4', 
  blue: '#3B82F6', 
  black: '#000000', 
  grey: '#6B7280', 
  purple: '#8B5CF6',
  
  unmapped: '#525252',    
  unmappedAlt: '#333333'  
};

// --- ESTILOS UNIFICADOS DE BOTONES PRINCIPALES (CTA) ---
export const UI_CLASSES = {
  primaryBtn: "bg-yellow-500 text-[#171717] shadow-[0_0_15px_rgba(245,158,11,0.4)] border border-yellow-400 hover:bg-yellow-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] font-bold transition-all active:scale-95",
  secondaryBtn: "bg-[#262626] text-gray-400 border border-[#404040] hover:border-gray-500 hover:text-white shadow-inner font-bold transition-all active:scale-95"
};

// --- ICONOS DE EXAMEN FÍSICO VASCULAR ---
export const IconSignos = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Piernas anatómicas abstractas */}
    <path d="M 9 3 C 7 10, 9 15, 8 21" strokeWidth="3" />
    <path d="M 15 3 C 17 10, 15 15, 16 21" strokeWidth="3" />
    
    {/* Puntos (Signos) */}
    <circle cx="5" cy="9" r="2" fill="currentColor" stroke="none" />
    <circle cx="19" cy="15" r="2" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
    <circle cx="10" cy="18" r="2" fill="currentColor" stroke="none" />
  </svg>
);
export const IconPulseNormal = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 2 12 L 6 12 L 10 4 L 14 20 L 18 12 L 22 12" /></svg>;
export const IconPulseDim = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 2 12 L 8 12 L 10 9 L 14 15 L 16 12 L 22 12" /></svg>;
export const IconPulseAbsent = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...props}><line x1="2" y1="12" x2="22" y2="12" /></svg>;
export const IconBruit = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 4 12 C 4 8, 8 4, 12 4 C 16 4, 20 8, 20 12 C 20 16, 16 20, 12 20 C 8 20, 4 16, 4 12 Z" strokeDasharray="3 3"/><circle cx="12" cy="12" r="3" fill="currentColor" /></svg>;
export const IconLeg = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M11 2v8c0 2 1 3 3 4h3c2 0 3 1 3 3v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4c0-2 1-3 2-4V2Z"/></g></svg>;
export const IconHandLeft = (props) => <Hand {...props} />;
export const IconHandRight = (props) => <Hand {...props} style={{ transform: 'scaleX(-1)' }} />;
export const IconFoot = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.7) translate(5.1, 2)"><circle cx="12" cy="15" r="6" /><circle cx="12" cy="27" r="4" /><circle cx="17" cy="6" r="2.5" /><circle cx="13" cy="5" r="2.0" /><circle cx="9" cy="5.5" r="1.6" /><circle cx="5.5" cy="7" r="1.2" /><circle cx="3" cy="9.5" r="0.9" /></g></svg>;
export const IconLegFront = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M 8 2 L 9 10 C 7 13 7 16 9 19 L 8 22 L 16 22 L 15 19 C 17 16 17 13 15 10 L 16 2 Z"/><circle cx="12" cy="10" r="1.5"/></g></svg>;
export const IconLegBack = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M 8 2 L 9 10 C 7 13 7 16 9 19 L 8 22 L 16 22 L 15 19 C 17 16 17 13 15 10 L 16 2 Z"/><path d="M 10 10 L 14 10" strokeDasharray="1 1"/></g></svg>;
export const IconLegsL = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.6) translate(8, 8)"><path d="M10 4 V18 H5" /><path d="M14 4 V18 H19" /></g></svg>;
export const IconUlcerVenous = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 3 C 15 2, 21 6, 20 12 C 19 18, 14 22, 8 20 C 3 18, 2 11, 6 6 C 8 4, 10 4, 12 3 Z" fill="currentColor" fillOpacity="0.2" strokeDasharray="3 2" />
    <path d="M 12 8 C 14 7, 16 9, 15 12 C 14 15, 11 16, 8 15 C 7 14, 7 10, 8 8 C 9 7, 10 7, 12 8 Z" fill="currentColor" fillOpacity="0.6" stroke="none" />
  </svg>
);
export const IconUlcerArterial = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.8" />
    <circle cx="12" cy="12" r="4" fill={THEME.bgApp} stroke="none" />
  </svg>
);
export const IconUlcerNeuro = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 2 L 16 8 C 18 11, 18 15, 16 18 L 12 22 L 8 18 C 6 15, 6 11, 8 8 Z" fill={THEME.bgApp} />
    <circle cx="12" cy="14" r="3" fill="currentColor" stroke="none" />
  </svg>
);
export const IconNecrosis = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <defs>
      <clipPath id="fingerClip">
        <path d="M 6 22 C 6 16, 7 12, 7 8 C 7 3, 17 3, 17 8 C 17 12, 18 16, 18 22 Z" />
      </clipPath>
    </defs>
    
    {/* Mancha negra recortada exactamente por el contorno del dedo */}
    <g clipPath="url(#fingerClip)">
       <path d="M 0 12 C 8 8, 16 14, 24 12 V 0 H 0 Z" fill="currentColor" stroke="none" />
    </g>
    
    {/* Contorno dibujado encima */}
    <path d="M 6 22 C 6 16, 7 12, 7 8 C 7 3, 17 3, 17 8 C 17 12, 18 16, 18 22" />
    
    {/* Uña */}
    <path d="M 9.5 7.5 C 9.5 5.5, 14.5 5.5, 14.5 7.5 V 9.5 C 14.5 10.5, 9.5 10.5, 9.5 9.5 Z" fill="rgba(255,255,255,0.2)" stroke="currentColor" strokeWidth="1" />
    
    {/* Pliegues articulares */}
    <path d="M 9 15 C 11 16, 13 16, 15 15" opacity="0.6" />
    <path d="M 10 17 C 11 17.5, 13 17.5, 14 17" opacity="0.6" />
  </svg>
);
export const IconEdema = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 3 L 12 12" strokeWidth="3" />
    <path d="M 7 16 C 9 18, 15 18, 17 16" strokeWidth="3" />
    <path d="M 5 12 C 8 10, 16 10, 19 12" strokeDasharray="2 3" />
  </svg>
);
export const IconCyanosis = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Base del dedo */}
    <path d="M 8 18 V 22 M 16 18 V 22" strokeWidth="1.5" />
    
    {/* Dedo estrangulado e hinchado por isquemia */}
    <path d="M 8 16 C 4 10, 7 3, 12 3 C 17 3, 20 10, 16 16" strokeWidth="1.5" />
    
    {/* Uña */}
    <path d="M 10 6 C 10 4, 14 4, 14 6 V 8 C 14 9, 10 9, 10 8 Z" opacity="0.5" />
    
    {/* Extremos de la cuerda */}
    <path d="M 16 18 C 18 19, 20 21, 21 22" strokeWidth="1.5" />
    <path d="M 15 18 C 16 20, 16 21, 17 23" strokeWidth="1.5" />
    
    {/* Cuerda enrollada apretando la base (Torniquete) */}
    <path d="M 6 17 C 6 14.5, 18 14.5, 18 17 C 18 19.5, 6 19.5, 6 17 Z" fill="currentColor" opacity="0.8" stroke="none" />
  </svg>
);
export const IconRubor = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.3" strokeDasharray="4 4" />
  </svg>
);
export const IconPallor = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="#FFF" fillOpacity="0.8" stroke="#CCC" />
  </svg>
);
export const IconHairLoss = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Piel */}
    <path d="M 3 14 C 7 14, 9 14, 10.5 16 C 11 17, 13 17, 13.5 16 C 15 14, 17 14, 21 14" strokeWidth="2" />
    
    {/* Bulbo folicular */}
    <path d="M 10.5 16 C 10.5 20, 10 22, 12 22 C 14 22, 13.5 20, 13.5 16" fill="currentColor" fillOpacity="0.2" strokeWidth="1.5" />
    <circle cx="12" cy="20.5" r="1" fill="currentColor" stroke="none" />
    
    {/* Pelo suelto (con espacio en la raíz para indicar desprendimiento) */}
    <path d="M 12 15 C 12 9, 17 7, 16 3 C 15.5 1, 12 2, 11 4" strokeWidth="1.5" />
    <path d="M 12 19 L 12 17.5" strokeWidth="1.5" strokeLinecap="round" />

    {/* Línea roja diagonal de prohibición indicando 'NO cabello' */}
    <line x1="4" y1="4" x2="20" y2="20" stroke="#EF4444" strokeWidth="2.5" opacity="0.9" />
  </svg>
);
export const IconAmputation = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="2" y1="12" x2="22" y2="12" strokeDasharray="4 4" strokeWidth="3" />
    <circle cx="12" cy="6" r="2" />
    <path d="M 12 8 L 12 12" />
  </svg>
);
export const IconVarices = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 9 2 C 15 6, 5 10, 11 14 C 17 18, 7 22, 13 24" strokeWidth="2.5" />
    <path d="M 12 11 C 16 10, 18 14, 21 12" strokeWidth="1.5" />
    <path d="M 10 16 C 6 18, 4 14, 2 16" strokeWidth="1.5" />
  </svg>
);
export const IconSpiderVeins = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 12 L 12 4 M 12 12 L 18 8 M 12 12 L 20 16 M 12 12 L 12 20 M 12 12 L 6 18 M 12 12 L 4 10" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);
export const IconThickNails = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Contorno del Dedo */}
    <path d="M 6 22 V 12 C 6 7, 18 7, 18 12 V 22" />
    <path d="M 9 16 C 11 16.5, 13 16.5, 15 16" opacity="0.6" />
    
    {/* Base de la Uña */}
    <path d="M 8.5 10.5 C 8.5 13, 15.5 13, 15.5 10.5" />
    
    {/* Crecimiento Masivo y Deforme de la Uña (Engrosamiento / Onicogrifosis) */}
    <path d="M 8.5 10.5 C 8 3, 16 2, 15.5 10.5" fill="currentColor" fillOpacity="0.3" />
    
    {/* Textura Rugosa / Estrías de la Uña Engrosada */}
    <path d="M 10 8.5 C 11 7.5, 13 7.5, 14 8.5" opacity="0.7" />
    <path d="M 10.5 6.5 C 11.5 5.5, 12.5 5.5, 13.5 6.5" opacity="0.7" />
    <path d="M 11 4.5 C 11.5 4, 12.5 4, 13 4.5" opacity="0.7" />
  </svg>
);
export const IconOchre = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pierna anatómica (pantorrilla ancha, tobillo estrecho) */}
    <path d="M 7 2 C 7 8, 4 12, 6 18 C 6 20, 6 22, 10 22 C 14 22, 15 20, 14 18 C 15 12, 17 8, 15 2" strokeWidth="1.5" />
    
    {/* Zona de pigmentación (polaina / tercio distal) */}
    <path d="M 5 13 C 9 14, 15 14, 15 13 V 18 C 15 20, 14 22, 10 22 C 6 22, 6 20, 6 18 Z" fill="currentColor" fillOpacity="0.2" stroke="none" />
    
    {/* Punteado de hemosiderina denso */}
    <circle cx="8" cy="15" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="11" cy="14" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="13" cy="16" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="9" cy="17" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="7" cy="19" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="11" cy="20" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="14" cy="18" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="10" cy="16" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="8" cy="21" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconLipodermato = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Forma de botella de champán invertida */}
    <path d="M 6 2 C 6 8, 9 12, 9 18 C 9 20, 10.5 22, 12 22 C 13.5 22, 15 20, 15 18 C 15 12, 18 8, 18 2" strokeWidth="1.5" />
    {/* Placa endurecida/Atrofia blanca en el centro */}
    <path d="M 10 14 C 10 12, 14 12, 14 14 C 14 16, 10 16, 10 14 Z" fill="currentColor" fillOpacity="0.4" />
    <path d="M 9 18 L 15 18" opacity="0.4" strokeDasharray="1 2" />
    <path d="M 8 10 L 16 10" opacity="0.4" strokeDasharray="1 2" />
  </svg>
);

export const IconHealedUlcer = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.1" strokeDasharray="2 2" />
    <path d="M 9 12 L 11 14 L 15 10" strokeWidth="2" />
  </svg>
);

export const IconCorona = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pie de perfil (tobillo y talón) */}
    <path d="M 10 2 V 12 C 10 16, 6 18, 4 18 C 4 21, 8 22, 12 22 C 16 22, 18 20, 18 16 V 2" strokeWidth="1.5" />
    <circle cx="14" cy="16" r="1.5" opacity="0.5" /> {/* Maléolo */}
    {/* Estrellas vasculares */}
    <path d="M 12 18 L 10 20 M 11 19 L 13 21 M 15 18 L 17 20 M 16 19 L 14 21" strokeWidth="1" stroke="currentColor" />
  </svg>
);

export const IconStemmer = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Dedo del pie engrosado */}
    <path d="M 6 22 V 10 C 6 5, 18 5, 18 10 V 22" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    {/* Pliegue grueso imposible de pinzar */}
    <path d="M 9 10 C 9 6, 15 6, 15 10" strokeWidth="3" />
    {/* Pinzas resbalando / Intentando agarrar */}
    <path d="M 4 2 C 7 5, 8 8, 8 10" strokeWidth="1.5" />
    <path d="M 20 2 C 17 5, 16 8, 16 10" strokeWidth="1.5" />
    <path d="M 2 4 L 5 2 M 22 4 L 19 2" strokeWidth="1" /> {/* Lineas de fuerza/resbalón */}
  </svg>
);

export const IconPapilloma = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 2 18 L 22 18" strokeWidth="2" opacity="0.5" />
    {/* Superficie verrugosa */}
    <path d="M 3 18 C 3 13, 6 13, 7 18 C 7 12, 11 12, 12 18 C 12 14, 15 14, 16 18 C 16 11, 21 11, 21 18" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

export const IconOrangeSkin = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.1" strokeWidth="1.5" />
    {/* Hoyuelos/poros uniformes */}
    <circle cx="9" cy="8" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="8" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="11" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="8" cy="13" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="16" cy="13" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="10" cy="16" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="14" cy="16" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconLymphorrhea = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Superficie de la pierna hinchada */}
    <path d="M 4 2 C 4 12, 6 18, 12 22 C 18 18, 20 12, 20 2" strokeWidth="1.5" opacity="0.6" />
    {/* Gotas cayendo (Linforrea) */}
    <path d="M 12 10 C 10 13, 10 15, 12 15 C 14 15, 14 13, 12 10 Z" fill="currentColor" stroke="none" />
    <path d="M 8 14 C 7 16, 7 17, 8 17 C 9 17, 9 16, 8 14 Z" fill="currentColor" stroke="none" opacity="0.7" />
    <path d="M 16 16 C 15 18, 15 19, 16 19 C 17 19, 17 18, 16 16 Z" fill="currentColor" stroke="none" opacity="0.5" />
  </svg>
);

export const IconEczema = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Contorno de la pierna (similar a Ocre) */}
    <path d="M 7 2 C 7 8, 4 12, 6 18 C 6 20, 6 22, 10 22 C 14 22, 15 20, 14 18 C 15 12, 17 8, 15 2" strokeWidth="1.5" />
    {/* Mancha irregular de Eczema / Dermatitis por estasis */}
    <path d="M 6 13 Q 9 11 12 12 T 15 15 Q 12 18 8 16 T 6 13 Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeDasharray="1 2" />
    {/* Fisuras / rascado (excoriaciones) */}
    <path d="M 8 13 L 10 14 L 9 16" stroke="currentColor" strokeWidth="1" />
    <path d="M 12 13 L 13 15 L 11 16" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const IconCapillaryRefill = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Contorno del dedo */}
    <path d="M 6 22 V 12 C 6 7, 18 7, 18 12 V 22" fill="currentColor" fillOpacity="0.1" />
    {/* Dedo presionando (arriba) */}
    <path d="M 12 2 V 7" strokeWidth="2" />
    <path d="M 9 6 L 12 8 L 15 6" strokeWidth="1.5" />
    {/* Zona de palidez (blanca) por la presión */}
    <circle cx="12" cy="12" r="4" fill="#ffffff" stroke="none" opacity="0.9" />
    {/* Flecha circular o reloj indicando retardo */}
    <path d="M 16 16 A 4 4 0 1 1 12 20" strokeWidth="1.5" strokeDasharray="2 2" />
    <path d="M 16 16 L 18 15 M 16 16 L 15 14" strokeWidth="1.5" />
  </svg>
);

export const IconBuerger = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pierna colgando (vista lateral, hacia abajo) */}
    <path d="M 12 2 V 14 C 12 18, 16 20, 20 20 C 22 20, 22 18, 20 16 L 16 14 V 2" strokeWidth="1.5" />
    {/* Flecha indicando gravedad / colgando */}
    <path d="M 6 4 V 16 M 4 14 L 6 17 L 8 14" strokeWidth="1.5" />
    {/* Sombreado indicando rubor distal intenso */}
    <path d="M 12 12 V 14 C 12 18, 16 20, 20 20 C 22 20, 22 18, 20 16 L 16 14 Z" fill="currentColor" fillOpacity="0.5" stroke="none" />
  </svg>
);

export const IconClaudication = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pantorrilla de perfil (músculo gemelo prominente) */}
    <path d="M 8 2 V 6 C 8 14, 18 12, 16 20 V 22 H 10 V 20 C 10 16, 2 12, 8 2 Z" strokeWidth="1.5" opacity="0.5" />
    {/* Rayo de dolor en la masa muscular */}
    <path d="M 13 6 L 9 12 H 13 L 11 18 L 17 10 H 13 L 15 6 Z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const IconVesicles = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Piel edematizada */}
    <path d="M 2 16 C 6 14, 18 14, 22 16 V 22 H 2 Z" fill="currentColor" fillOpacity="0.1" stroke="none" />
    <path d="M 2 16 C 6 14, 18 14, 22 16" strokeWidth="1.5" />
    {/* Vesículas (ampollas) sobre la piel */}
    <path d="M 6 15 C 6 12, 10 12, 10 15" strokeWidth="1.5" fill="none" />
    <path d="M 11 14.5 C 11 10, 17 10, 17 14.5" strokeWidth="1.5" fill="none" />
    <path d="M 18 15 C 18 13, 21 13, 21 15" strokeWidth="1.5" fill="none" />
    {/* Brillo del líquido adentro */}
    <circle cx="8" cy="13.5" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="14" cy="12" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="19.5" cy="14" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconRestPain = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Cama / Superficie horizontal */}
    <line x1="2" y1="20" x2="22" y2="20" strokeWidth="2" opacity="0.5" />
    {/* Pie acostado */}
    <path d="M 4 20 L 4 16 C 4 13, 8 12, 12 16 H 18 C 21 16, 21 20, 18 20 Z" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
    {/* Rayo de dolor isquémico (foco en el antepié/dedos, típico de dolor de reposo) */}
    <path d="M 19 9 L 16 13 H 19 L 17 17" fill="currentColor" stroke="currentColor" strokeWidth="1" />
  </svg>
);

export const IconHeaviness = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pesa rusa / Kettlebell o Yunque */}
    <path d="M 8 10 H 16 M 9 10 V 7 C 9 5, 15 5, 15 7 V 10" strokeWidth="1.5" />
    <path d="M 6 10 H 18 C 19 10, 20 12, 20 16 C 20 20, 18 22, 12 22 C 6 22, 4 20, 4 16 C 4 12, 5 10, 6 10 Z" fill="currentColor" fillOpacity="0.2" strokeWidth="1.5" />
    <path d="M 12 14 V 18 M 10 16 H 14" strokeWidth="1" />
  </svg>
);

export const IconCramps = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pierna en flexión brusca (espasmo) */}
    <path d="M 8 2 V 6 C 8 14, 18 12, 16 20 V 22 H 10 V 20 C 10 16, 2 12, 8 2 Z" strokeWidth="1.5" opacity="0.3" />
    {/* Líneas de espasmo muscular (zigzag de contracción) */}
    <path d="M 4 10 L 7 12 L 4 14" strokeWidth="1.5" />
    <path d="M 20 10 L 17 12 L 20 14" strokeWidth="1.5" />
    <path d="M 12 6 C 10 9, 14 13, 12 16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
  </svg>
);

export const IconItching = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Superficie de piel */}
    <path d="M 4 18 C 8 16, 16 16, 20 18" strokeWidth="1.5" />
    {/* Uñas / Líneas de rascado rojas */}
    <path d="M 6 8 L 8 14" strokeWidth="1.5" stroke="currentColor" />
    <path d="M 12 6 L 14 13" strokeWidth="1.5" stroke="currentColor" />
    <path d="M 18 8 L 16 15" strokeWidth="1.5" stroke="currentColor" />
    {/* Partículas de descamación / irritación */}
    <circle cx="10" cy="16" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="15" cy="17" r="0.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconBurning = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Superficie de piel */}
    <path d="M 3 18 C 9 20, 15 20, 21 18" strokeWidth="1.5" />
    {/* Llamas de ardor emergiendo de la piel */}
    <path d="M 12 18 C 12 18, 9 14, 9 10 C 9 6, 12 2, 12 2 C 12 2, 15 6, 15 10 C 15 14, 12 18, 12 18 Z" fill="currentColor" fillOpacity="0.3" strokeWidth="1.5" />
    <path d="M 7 17 C 7 17, 5 14, 5 11 C 5 8, 7 5, 7 5 C 7 5, 9 8, 9 11 C 9 14, 7 17, 7 17 Z" strokeWidth="1.5" />
    <path d="M 17 17 C 17 17, 15 14, 15 11 C 15 8, 17 5, 17 5 C 17 5, 19 8, 19 11 C 19 14, 17 17, 17 17 Z" strokeWidth="1.5" />
  </svg>
);

export const IconCircleCross = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="2" y1="12" x2="22" y2="12" />
  </svg>
);
export const IconScalpel = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="rotate(0 12 12)">
      <rect x="3" y="10.5" width="10" height="3" rx="0.5" fill="currentColor" fillOpacity="0.2" />
      <line x1="5" y1="10.5" x2="5" y2="13.5" />
      <line x1="7" y1="10.5" x2="7" y2="13.5" />
      <line x1="9" y1="10.5" x2="9" y2="13.5" />
      <path d="M 13 10.5 L 22 10.5 C 22 10.5, 22 16, 18 16 L 13 13.5 Z" fill="currentColor" fillOpacity="0.6" stroke="none" />
      <path d="M 13 10.5 L 22 10.5 C 22 10.5, 22 16, 18 16 L 13 13.5 Z" />
    </g>
  </svg>
);

export const IconDrawVarice = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 C 14 10, 2 13, 9 16 C 15 19, 1 20, 7 23" strokeWidth="2.5" />
  </svg>
);

export const IconDrawTelangiectasia = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 Q 6 13, 6 17 M 7 11 Q 3 13, 2 15 M 6 13 Q 11 15, 12 18 M 6 15 Q 4 19, 3 21" strokeWidth="0.8" />
  </svg>
);

export const IconDrawGeneric = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 Q 5 15, 12 16 T 20 20" strokeWidth="2" />
  </svg>
);

export const IconBone = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 10c.7-.7 1.6-1 2.5-1a3.5 3.5 0 0 1 0 7c-.9 0-1.8-.3-2.5-1L7 15c-.7.7-1.6 1-2.5 1a3.5 3.5 0 0 1 0-7c.9 0 1.8.3 2.5 1l10-5z"/></svg>;
export const IconCrepitus = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="8" cy="8" r="2"/><circle cx="16" cy="10" r="2"/><circle cx="10" cy="16" r="2"/><circle cx="16" cy="18" r="2"/></svg>;
export const IconSensation = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="translate(-1.2, -1.2) scale(1.1)"><circle cx="12" cy="7" r="4" /><path d="M5.5 21v-2a4.5 4.5 0 0 1 4.5-4.5h4a4.5 4.5 0 0 1 4.5 4.5v2" /><path d="M3 7 C 1 9, 1 11, 3 13" /><path d="M21 7 C 23 9, 23 11, 21 13" /></g></svg>;

// --- MATRIZ DE HERRAMIENTAS VINCULADA A PROTOCOLOS (SOLO SIGNOS FÍSICOS) ---
export const MASTER_TOOLS = [
  // ==================== ARTERIAL ====================
  // PULSOS
  { id: 'pulse_normal', name: 'Pulso Presente', icon: IconPulseNormal, hex: '#E5243B', category: 'arterial', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'pulse_dim', name: 'Pulso Disminuido', icon: IconPulseDim, hex: '#DDA63A', category: 'arterial', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'pulse_absent', name: 'Pulso Ausente', icon: IconPulseAbsent, hex: '#4C9F38', category: 'arterial', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'bruit', name: 'Soplo / Frémito', icon: IconBruit, hex: '#C5192D', category: 'arterial', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'pulsatile_mass', name: 'Masa Pulsátil', icon: CircleDot, hex: '#FF3A21', category: 'arterial', protocols: ['RECTA'], system: 'arterial', type: 'signo' },

  // SÍNTOMAS
  { id: 'claudication', name: 'Claudicación', icon: IconClaudication, hex: '#00679e', category: 'arterial', protocols: ['RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'rest_pain', name: 'Dolor de Reposo', icon: IconRestPain, hex: '#0099cc', category: 'arterial', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'paresthesia', name: 'Parestesias', icon: Zap, hex: '#61bd32', category: 'arterial', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'weakness', name: 'Paresia Motora', icon: TrendingDown, hex: '#14496b', category: 'arterial', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'anesthesia', name: 'Anestesia', icon: Ban, hex: '#806c28', category: 'arterial', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'throbbing_pain', name: 'Dolor Pulsátil', icon: Radio, hex: '#f3b71c', category: 'arterial', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'shooting_pain', name: 'Dolor Punzante', icon: Target, hex: '#d11241', category: 'arterial', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },

  // SIGNOS
  { id: 'cyanosis', name: 'Isquemia', icon: IconCyanosis, hex: '#26BDE2', category: 'arterial', protocols: ['CEAP', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'pallor', name: 'Palidez', icon: IconPallor, hex: '#FCC30B', category: 'arterial', protocols: ['CEAP', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'cold', name: 'Frialdad', icon: Snowflake, hex: '#A21942', category: 'arterial', protocols: ['WIFI'], system: 'arterial', type: 'signo' },
  { id: 'hair_loss', name: 'Pérdida de Vello', icon: IconHairLoss, hex: '#FD6925', category: 'arterial', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'thick_nails', name: 'Uñas Engrosadas', icon: IconThickNails, hex: '#DD1367', category: 'arterial', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'amputation', name: 'Amputado', icon: IconAmputation, hex: '#3F7E44', category: 'arterial', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },
  { id: 'capillary_refill', name: 'Llenado Lento', icon: IconCapillaryRefill, hex: '#0A97D9', category: 'arterial', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },
  { id: 'dependent_rubor', name: 'Rubor Decúbito', icon: IconBuerger, hex: '#56C02B', category: 'arterial', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },

  // INTERVENCIÓN
  { id: 'angioplastia', name: 'Angioplastia', icon: Target, hex: '#E5243B', category: 'arterial', protocols: [], system: 'arterial', type: 'intervencion' },

  // ==================== VENOSO ====================
  // SÍNTOMAS
  { id: 'hot', name: 'Calor', icon: Flame, hex: '#e84c36', category: 'venoso', protocols: ['WIFI'], system: 'venoso', type: 'sintoma' },
  { id: 'heaviness', name: 'Pesadez / Fatiga', icon: IconHeaviness, hex: '#499f38', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'cramps', name: 'Calambres', icon: IconCramps, hex: '#E5243B', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'itching', name: 'Prurito', icon: IconItching, hex: '#DDA63A', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'burning', name: 'Ardor', icon: IconBurning, hex: '#4C9F38', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'tightness', name: 'Tensión', icon: Minimize2, hex: '#C5192D', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },

  // SIGNOS
  { id: 'edema', name: 'Edema', icon: IconEdema, hex: '#FF3A21', category: 'venoso', protocols: ['CEAP', 'CLAVE'], system: 'venoso', type: 'signo' },
  { id: 'rubor', name: 'Eritema', icon: IconRubor, hex: '#26BDE2', category: 'venoso', protocols: ['CEAP', 'WIFI'], system: 'venoso', type: 'signo' },
  { id: 'telangiectasia', name: 'Telang. R', icon: IconSpiderVeins, hex: '#AF52DE', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'varices', name: 'Várices', icon: IconVarices, hex: '#FF3B30', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' }, 
  { id: 'pigmentation', name: 'Manchas', icon: IconOchre, hex: '#FCC30B', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'eczema', name: 'Eczema Venoso', icon: IconEczema, hex: '#A21942', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'lipodermatosclerosis', name: 'Lipo / Atrofia Blanca', icon: IconLipodermato, hex: '#FD6925', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'corona_phlebectatica', name: 'Corona Flebectática', icon: IconCorona, hex: '#DD1367', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'palpable_cord', name: 'Cordón Palpable', icon: GitCommit, hex: '#FD9D24', category: 'venoso', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'active_bleeding', name: 'Sangrado Activo', icon: Droplets, hex: '#BF8B2E', category: 'venoso', protocols: ['CEAP', 'WIFI'], system: 'venoso', type: 'signo' },

  // ==================== LINFÁTICO ====================
  // SIGNOS
  { id: 'lymphedema', name: 'Linfedema', icon: Waves, hex: '#3F7E44', category: 'linfatico', protocols: ['CLAVE', 'CEAP'], system: 'linfatico', type: 'signo' },
  { id: 'stemmer', name: 'Signo Stemmer', icon: IconStemmer, hex: '#0A97D9', category: 'linfatico', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'papillomatosis', name: 'Papilomat.', icon: IconPapilloma, hex: '#56C02B', category: 'linfatico', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'peau_d_orange', name: 'Piel Naranja', icon: IconOrangeSkin, hex: '#00689D', category: 'linfatico', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'lymphorrhea', name: 'Linforrea', icon: IconLymphorrhea, hex: '#19486A', category: 'linfatico', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'lymph_vesicles', name: 'Vesículas Linfáticas', icon: IconVesicles, hex: '#e03e52', category: 'linfatico', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },

  // ==================== CUTÁNEO ====================
  // ÚLCERAS
  { id: 'ulcer_venous', name: 'Úlcera Venosa', icon: IconUlcerVenous, hex: '#FF9500', category: 'cutaneo', protocols: ['CEAP', 'WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'ulcer_neuro', name: 'Úlcera Neuropática', icon: IconUlcerNeuro, hex: '#FF9500', category: 'cutaneo', protocols: ['WIFI', 'RECTA'], system: 'cutaneo', type: 'signo' },
  { id: 'ulcer_arterial', name: 'Úlcera isquémica', icon: IconUlcerArterial, hex: '#FF9500', category: 'cutaneo', protocols: ['WIFI', 'RECTA'], system: 'cutaneo', type: 'signo' },
  { id: 'healed_ulcer', name: 'Úlcera Cicatrizada', icon: IconHealedUlcer, hex: '#FFCC99', category: 'cutaneo', protocols: ['CEAP'], system: 'cutaneo', type: 'signo' },

  // INFECCIONES Y COMPLICACIONES GRAVES
  { id: 'infection', name: 'Infección', icon: Bug, hex: '#BF8B2E', category: 'cutaneo', protocols: ['WIFI', 'RECTA', 'CEAP'], system: 'cutaneo', type: 'signo' },
  { id: 'pus', name: 'Pus', icon: Droplet, hex: '#D4AC0D', category: 'cutaneo', protocols: ['WIFI', 'RECTA', 'CEAP'], system: 'cutaneo', type: 'signo' },
  { id: 'cellulitis', name: 'Celulitis', icon: Flame, hex: '#00679e', category: 'cutaneo', protocols: ['WIFI', 'CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'foul_smell', name: 'Mal Olor', icon: Wind, hex: '#f36d25', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'necrosis', name: 'Gangrena', icon: IconNecrosis, hex: '#FD9D24', category: 'cutaneo', protocols: ['WIFI', 'RECTA'], system: 'cutaneo', type: 'signo' },
  { id: 'crepitus', name: 'Crepitación', icon: IconCrepitus, hex: '#8c1543', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },

  // OTRAS LESIONES CUTÁNEAS
  { id: 'bone_exposure', name: 'Exp. Ósea', icon: IconBone, hex: '#f99d26', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'fissure', name: 'Fisura / Grieta', icon: SplitSquareHorizontal, hex: '#e03e52', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'callus', name: 'Callo Plantar', icon: Circle, hex: '#19486A', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'deformity', name: 'Pie Charcot', icon: IconBone, hex: '#00689D', category: 'cutaneo', protocols: ['WIFI'], system: 'cutaneo', type: 'signo' },
  { id: 'hyperkeratosis', name: 'Hiperquerat.', icon: Layers, hex: '#0099cc', category: 'cutaneo', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'maceration', name: 'Maceración', icon: SplitSquareHorizontal, hex: '#61bd32', category: 'cutaneo', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'hematoma', name: 'Hematoma', icon: Circle, hex: '#f3b71c', category: 'cutaneo', protocols: [], system: 'cutaneo', type: 'signo' },

  // TRAZOS / DIBUJOS (Mano Alzada)
  { id: 'draw_cutaneo_1', name: 'Trazo', icon: IconDrawGeneric, hex: '#FF6600', category: 'cutaneo', protocols: [], system: 'cutaneo', type: 'dibujo' },
  { id: 'draw_cutaneo_2', name: 'Trazo', icon: IconDrawGeneric, hex: '#FFB800', category: 'cutaneo', protocols: [], system: 'cutaneo', type: 'dibujo' },
  { id: 'draw_cutaneo_3', name: 'Trazo', icon: IconDrawGeneric, hex: '#000000', category: 'cutaneo', protocols: [], system: 'cutaneo', type: 'dibujo' },
  { id: 'draw_venoso_1', name: 'Trazo', icon: IconDrawGeneric, hex: '#FF0000', category: 'venoso', protocols: [], system: 'venoso', type: 'dibujo' },
  { id: 'draw_venoso_2', name: 'Trazo', icon: IconDrawGeneric, hex: '#0000FF', category: 'venoso', protocols: [], system: 'venoso', type: 'dibujo' },
  { id: 'draw_venoso_3', name: 'Trazo', icon: IconDrawGeneric, hex: '#FFFF00', category: 'venoso', protocols: [], system: 'venoso', type: 'dibujo' },
  { id: 'draw_linfatico_1', name: 'Trazo', icon: IconDrawGeneric, hex: '#3F7E44', category: 'linfatico', protocols: [], system: 'linfatico', type: 'dibujo' },
  { id: 'draw_linfatico_2', name: 'Trazo', icon: IconDrawGeneric, hex: '#40E0D0', category: 'linfatico', protocols: [], system: 'linfatico', type: 'dibujo' },
  { id: 'draw_linfatico_3', name: 'Trazo', icon: IconDrawGeneric, hex: '#F5F5DC', category: 'linfatico', protocols: [], system: 'linfatico', type: 'dibujo' },
  { id: 'draw_arterial_1', name: 'Trazo', icon: IconDrawGeneric, hex: '#990000', category: 'arterial', protocols: [], system: 'arterial', type: 'dibujo' },
  { id: 'draw_arterial_2', name: 'Trazo', icon: IconDrawGeneric, hex: '#FF1493', category: 'arterial', protocols: [], system: 'arterial', type: 'dibujo' },
  { id: 'draw_arterial_3', name: 'Trazo', icon: IconDrawGeneric, hex: '#FFFFFF', category: 'arterial', protocols: [], system: 'arterial', type: 'dibujo' },
];

export const PROTOCOLS_DEF = [
    { id: 'CEAP', name: 'Evaluación Venosa', desc: 'Escalas CEAP y VCSS', icon: IconVarices, color: THEME.blue },
    { id: 'WIFI', name: 'Riesgo de Pie / Úlcera', desc: 'Isquemia, Herida, Infección', icon: AlertTriangle, color: THEME.red },
    { id: 'RECTA', name: 'Evaluación Arterial', desc: 'Pulsos y Trofismo', icon: Activity, color: THEME.orange },
    { id: 'CLAVE', name: 'Evaluación Linfática', desc: 'Grados de Linfedema', icon: Droplet, color: THEME.green },
];

export const TOOLS_MAP = MASTER_TOOLS.reduce((acc, t) => ({ ...acc, [t.id]: t }), {});
export const ZONAL_TOOLS = ['edema', 'cyanosis', 'rubor', 'pallor', 'cold', 'hot', 'lymphedema', 'heaviness', 'cramps', 'itching', 'burning'];
export const OTROS_HALLAZGOS_IDS = [
  'fissure',
  'callus',
  'hematoma',
  'phlebitis',
  'induration',
  'bruit',
  'pulsatile_mass',
  'tightness',
  'palpable_cord',
  'throbbing_pain',
  'shooting_pain'
];
export const SSR_TOOLS = [
  'rest_pain',
  'heaviness',
  'cramps',
  'burning',
  'itching',
  'varices',
  'telangiectasia',
  'edema',
  'cyanosis',
  'ulcer_venous',
  'amputation',
  'infection', 'pus'
];

export const OTROS_TOOLS = [
  'bruit',
  'pulsatile_mass',
  'stemmer',
  'papillomatosis',
  'peau_d_orange',
  'lymphorrhea',
  'lymph_vesicles',
  'corona_phlebectatica',
  'palpable_cord',
  'deformity',
  'crepitus',
  'hyperkeratosis',
  'maceration',
  'fissure',
  'callus',
  'hematoma'
];

export const ULCERA_TOOLS = [
  'ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'healed_ulcer', 'necrosis',
  'infection', 'pus', 'cellulitis', 'maceration', 'fissure', 'foul_smell', 'bone_exposure', 'crepitus',
  'deformity', 'callus'
];

export const DEFAULT_TOOL_GRIDS = {
  DEFAULT: [ 'pulse_normal', 'pulse_dim', 'pulse_absent', 'bruit', 'edema', 'cyanosis', 'rubor', 'cold', 'hot', 'telangiectasia', 'varices', 'lymphedema', 'hair_loss', 'thick_nails', 'ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'pus', 'cellulitis', 'maceration', 'fissure', 'foul_smell', 'bone_exposure', 'crepitus', 'amputation', 'healed_ulcer', 'paresthesia', 'weakness', 'active_bleeding' ]
};

// ==========================================
// MATRIZ DE DATOS Y PUNTOS CLÍNICOS (NUEVO MODELO HÍBRIDO)
// ==========================================
export const PUNTOS_ANATOMICOS = [];
const _vistas = [
  { prefix: 'lateral-izq', name: 'Comp. Lateral Izquierdo', vista: 'Comp. Lateral' },
  { prefix: 'lateral-der', name: 'Comp. Lateral Derecho', vista: 'Comp. Lateral' },
  { prefix: 'medial-izq', name: 'Comp. Post. Profundo Izquierdo', vista: 'Comp. Post. Profundo' },
  { prefix: 'medial-der', name: 'Comp. Post. Profundo Derecho', vista: 'Comp. Post. Profundo' },
  { prefix: 'anterior-izq', name: 'Comp. Anterior Izquierdo', vista: 'Comp. Anterior' },
  { prefix: 'anterior-der', name: 'Comp. Anterior Derecho', vista: 'Comp. Anterior' },
  { prefix: 'posterior-izq', name: 'Comp. Post. Superficial Izquierdo', vista: 'Comp. Post. Sup.' },
  { prefix: 'posterior-der', name: 'Comp. Post. Superficial Derecho', vista: 'Comp. Post. Sup.' },
];
const _tercios = [
  { id: 'proximal', name: 'Tercio Proximal', yStart: 0, yEnd: 0.35 },
  { id: 'medio', name: 'Tercio Medio', yStart: 0.35, yEnd: 0.60 },
  { id: 'distal', name: 'Tercio Distal', yStart: 0.60, yEnd: 0.85 },
  { id: 'polaina', name: 'Polaina / Pie', yStart: 0.85, yEnd: 1.0 }
];

_vistas.forEach(v => {
  PUNTOS_ANATOMICOS.push({ id: `${v.prefix}-ALL`, vista: v.vista, nombre: `${v.name} (Completo)`, tipo: 'macro' });
  _tercios.forEach(t => {
    PUNTOS_ANATOMICOS.push({ id: `${v.prefix}-${t.id}`, vista: v.vista, fascial: t.id, nombre: `${t.name} (${v.name})`, tipo: 'zona', yStart: t.yStart, yEnd: t.yEnd });
  });
});
PUNTOS_ANATOMICOS.push({ id: 'dorsal-ALL', vista: 'Dorsal', nombre: 'Pie Dorsal', tipo: 'macro' });
PUNTOS_ANATOMICOS.push({ id: 'plantar-ALL', vista: 'Plantar', nombre: 'Pie Plantar', tipo: 'macro' });

export const normalizeLabelText = (lbl) => {
    if (!lbl) return '';
    let clean = lbl.replace(/MMII-CARA-[A-Z]+-/gi, '')
                   .replace(/MMII-CARA-/gi, '');
    clean = clean.replace(/[-_]/g, ' ');
    return clean.trim().toUpperCase()
        .replace(/ORTEJOS/g, 'ORTEJO')
        .replace(/1RO/g, '1ER')
        .replace(/DISTRLA/g, 'DISTAL')
        .replace(/PRPXIMAL/g, 'PROXIMAL')
        .replace(/\s+/g, ' '); // Mantener espacios para la UI
};

Object.entries(MAPAS_MATRIX).forEach(([viewKey, mapData]) => {
    if (!mapData || !mapData.paths) return;
    mapData.paths.forEach(p => {
        const id = p.id;
        const label = p.label;
        if (id && label && !label.startsWith('UNA ') && !id.startsWith('path') && !label.includes('COPIA')) {
             const cleanNombre = normalizeLabelText(label);
             PUNTOS_ANATOMICOS.push({ id, vista: viewKey, nombre: cleanNombre, tipo: 'zona', rawLabel: label });
        }
    });
});

PUNTOS_ANATOMICOS.push(
  { id: 'pulso_femoral', vista: 'anterior', nombre: 'Pulso Femoral', tipo: 'linea', isPulse: true },
  { id: 'pulso_popliteo', vista: 'posterior', nombre: 'Pulso Poplíteo', tipo: 'linea', isPulse: true },
  { id: 'pulso_tibial', vista: 'medial', nombre: 'Pulso Tibial Posterior', tipo: 'linea', isPulse: true },
  { id: 'pulso_pedio', vista: 'anterior', nombre: 'Pulso Pedio', tipo: 'linea', isPulse: true }
);


export const PATHS_PC = [
  { id: 'lateral-izq', vista: 'lateral', color: '#525252', d: "m -3.0319666,113.61423 c -1.412045,5.04604 -1.540611,19.22102 -0.219568,24.19904 2.76022203,10.401 3.93894103,18.0553 3.78703403,27.41873 -0.07955,4.90468 -0.524491,10.27839 -1.298133,16.76133 -0.93525203,7.83723 -1.46467603,14.37542 -1.58079903,19.37202 -0.103671,4.46084 0.122063,7.69295 0.682531,9.52373 1.06052003,3.4643 0.408161,6.94956 -1.50399,8.03554 -0.903521,0.51315 -1.881896,0.51912 -12.3261374,0.0764 -6.191649,-0.26244 -7.559115,-0.18317 -13.007618,0.75478 -1.943249,0.33453 -5.799932,0.41722 -7.621384,0.1631 -0.624651,-0.0872 -1.263068,-0.0298 -1.682736,0.15136 -0.678289,0.29277 -0.84422,0.28259 -2.910833,-0.17608 -0.614394,-0.13637 -1.51975,-0.30059 -2.011876,-0.36521 -1.493054,-0.19711 -5.302057,-0.26004 -5.577265,-3.39071 -0.119887,-1.36361 2.672034,-0.9598 5.210008,-1.44189 1.607416,-0.30534 6.937908,-1.74513 11.802985,-3.9347 2.321464,-1.02859 5.222391,-2.17486 7.883557,-3.3244 2.265217,-0.63935 4.559682,-3.92421 4.713547,-6.74851 0.346185,-3.74203 -0.557779,-17.35267 -1.363912,-24.78381 -2.891954,-22.73383 -4.04616,-31.99686 -4.125121,-33.10968 -0.424012,-5.92739 -1.194024,-12.50649 -2.360861,-19.2445 -1.93029,-6.20012 0.165931,-15.30369 0.280684,-21.96516 2.170329,-10.130481 -4.258811,-60.100801 -3.787514,-66.740625 l 41.562154,-2.3e-5 C 9.1123314,56.064319 2.7710164,90.644919 -3.0319666,113.61423 Z" },
  { id: 'lateral-der', vista: 'lateral', color: '#525252', d: "m 206.6891,113.54693 c 1.41205,5.04604 1.54062,19.22102 0.21957,24.19904 -2.76022,10.401 -3.93894,18.0553 -3.78703,27.41873 0.0795,4.90468 0.52449,10.27838 1.29813,16.76133 0.93525,7.83722 1.46468,14.37541 1.5808,19.37202 0.10367,4.46084 -0.12206,7.69295 -0.68253,9.52373 -1.06052,3.4643 -0.40816,6.94955 1.50399,8.03554 0.90352,0.51315 1.8819,0.51912 12.32614,0.0764 6.19165,-0.26244 7.55911,-0.18318 13.00762,0.75478 1.94324,0.33453 5.79993,0.41722 7.62138,0.1631 0.62465,-0.0872 1.26307,-0.0298 1.68273,0.15136 0.67829,0.29277 0.84423,0.28259 2.91084,-0.17608 0.61439,-0.13637 1.51975,-0.30059 2.01187,-0.36521 1.49306,-0.19711 5.30206,-0.26004 5.57727,-3.39071 0.11989,-1.36361 -2.67203,-0.9598 -5.21001,-1.4419 -1.60742,-0.30533 -6.93791,-1.74512 -11.80298,-3.93469 -2.32147,-1.02859 -5.2224,-2.17487 -7.88356,-3.3244 -2.26522,-0.63935 -4.55968,-3.92421 -4.71355,-6.74851 -0.34618,-3.74203 0.55778,-17.35267 1.36391,-24.78381 2.89196,-22.73383 4.04616,-31.99686 4.12513,-33.10968 0.42401,-5.92739 1.19402,-12.50648 2.36086,-19.24451 1.93029,-6.20011 -0.16594,-15.30369 -0.28069,-21.96515 -2.17033,-10.130521 4.25881,-60.100841 3.78752,-66.740668 l -41.56216,-1.9e-5 c 2.40046,21.219356 8.74177,55.799956 14.54476,78.769267 z" },
  { id: 'medial-izq', vista: 'medial', color: '#A3A3A3', d: "m -12.262497,226.31954 c -0.0015,1.63114 1.834693,2.94555 4.3001084,3.11919 3.675268,0.25883 12.557067,0.82477 15.497568,-0.92384 5.5105316,-3.27691 7.8519896,-1.95824 13.7181096,-1.17103 14.278119,1.9161 16.253161,-0.85527 13.565828,-8.8402 -0.788054,-2.34154 -1.232772,-4.64682 -1.356459,-8.0439 -0.14411,-3.95818 0.147593,-9.39862 0.839924,-18.10576 1.27241,-15.9665 1.120755,-31.53846 -4.010483,-47.0672 -1.393763,-4.83455 -0.02285,-17.35606 0.108786,-23.41917 0.243524,-11.21684 15.668117,-65.246411 16.622533,-79.717721 L 5.7591464,41.701769 c -0.949517,11.3131 1.003673,54.52262 1.003197,63.710931 0.463259,9.48878 -1.315452,20.58297 0.336113,28.20003 1.297367,4.06395 1.101765,8.37745 2.073023,12.52105 0.8527696,5.24608 1.3397326,10.20059 2.1314436,15.40414 0.897735,5.81065 2.931319,18.33567 3.399217,20.93586 2.177029,12.09795 3.18815,25.71295 2.111808,28.43329 -0.793923,2.00658 -2.221077,3.81312 -3.424639,4.33532 -3.7276646,1.64232 -8.0622386,3.93711 -12.0258216,6.05446 -3.239144,1.85315 -5.717803,2.81078 -7.49231,2.89456 -0.279843,-0.021 -6.1634324,-0.33322 -6.1336574,2.12813 z m 0.778495,-0.84785 c 0.0085,-0.31566 0.844634,-0.69574 1.7701364,-0.85869 1.25029,-0.22014 1.942818,-0.13414 1.904282,0.12295 -0.176466,1.17707 -3.0636264,1.54011 -3.6253754,0.86638 -0.0347,-0.0416 -0.05029,-0.0856 -0.04903,-0.13064 z" },
  { id: 'medial-der', vista: 'medial', color: '#A3A3A3', d: "m 215.91963,226.25224 c 10e-4,1.63114 -1.83469,2.94555 -4.3001,3.11918 -3.67527,0.25884 -12.55707,0.82478 -15.49757,-0.92383 -5.51053,-3.27692 -7.85199,-1.95825 -13.71811,-1.17103 -14.27812,1.9161 -16.25316,-0.85527 -13.56583,-8.8402 0.78805,-2.34154 1.23277,-4.64682 1.35646,-8.0439 -0.14411,-3.95818 -0.14759,-9.39862 -0.83992,-18.10576 -1.27241,-15.9665 -1.12076,-31.53846 4.01048,-47.0672 1.39376,-4.83455 0.0228,-17.35606 -0.10879,-23.41917 -0.24352,-11.21685 -15.66811,-65.246411 -16.62253,-79.717721 l 41.26427,-0.44814 c 0.94952,11.3131 -1.00367,54.52262 -1.00319,63.710931 -0.46326,9.48877 1.31545,20.58297 -0.33612,28.20003 -1.29737,4.06395 -1.10176,8.37746 -2.07302,12.52105 -0.85277,5.24608 -1.33973,10.20059 -2.13144,15.40415 -0.89774,5.81063 -2.93132,18.33566 -3.39922,20.93585 -2.17703,12.09795 -3.18815,25.71295 -2.11181,28.43328 0.79392,2.00659 2.22108,3.81313 3.42464,4.33533 3.72766,1.64232 8.06224,3.93711 12.02582,6.05446 3.23915,1.85315 5.7178,2.81078 7.49231,2.89456 0.27984,-0.021 6.16343,-0.33322 6.13366,2.12813 z m -0.77849,-0.84786 c -0.009,-0.31565 -0.84463,-0.69573 -1.77014,-0.85869 -1.25029,-0.22013 -1.94281,-0.13413 -1.90428,0.12296 0.17647,1.17707 3.06363,1.54011 3.62538,0.86637 0.0347,-0.0416 0.0503,-0.0855 0.049,-0.13063 z" },
  { id: 'posterior-izq', vista: 'posterior', color: '#737373', d: "m 51.268522,231.25909 c -3.25777,-0.81236 -4.132535,-2.14005 -4.266214,-6.10595 0.0506,-3.22782 -3.140435,-7.53154 -0.986088,-9.88534 -0.02806,-1.81745 -0.110118,-4.06206 0.517621,-5.85852 0.970473,-2.66166 0.755748,-4.52147 -1.5427,-13.36347 -2.910699,-17.91172 -6.719091,-29.95847 -4.151481,-49.24406 3.272419,-14.00253 -1.037718,-25.934 -1.749082,-37.0824 0.198128,-0.20359 -11.770531,-74.227425 -9.613446,-74.291581 5.18548,-0.154251 38.0718,-0.60999 43.01547,-0.224076 2.06573,0.161267 -6.90125,74.915507 -6.89927,75.124627 0.0108,1.10611 -0.49259,11.01686 -0.78843,15.53151 -3.87181,23.71595 -1.78423,49.80499 -4.20407,70.08607 -1.33345,4.68391 0.42808,10.30833 -0.36577,14.45892 -0.60395,3.0414 -0.5924,7.84604 0.0245,10.19591 0.47742,8.19143 -3.77032,11.96017 -8.99103,10.65834 z" },
  { id: 'posterior-der', vista: 'posterior', color: '#737373', d: "m 152.38862,231.19179 c 3.25777,-0.81236 4.13253,-2.14005 4.26621,-6.10595 -0.0506,-3.22782 3.14044,-7.53154 0.98609,-9.88534 0.0281,-1.81745 0.11012,-4.06206 -0.51762,-5.85852 -0.97048,-2.66166 -0.75575,-4.52147 1.5427,-13.36347 2.9107,-17.91173 6.71909,-29.95847 4.15148,-49.24406 -3.27242,-14.00253 1.03772,-25.934 1.74908,-37.0824 -0.19813,-0.20359 11.77053,-74.227425 9.61345,-74.291585 -5.18548,-0.154246 -38.0718,-0.609986 -43.01547,-0.224069 -2.06574,0.161265 6.90125,74.915504 6.89927,75.124624 -0.0108,1.10611 0.49259,11.01686 0.78842,15.53151 3.87181,23.71594 1.78424,49.80499 4.20408,70.08607 1.33345,4.68391 -0.42808,10.30833 0.36577,14.45892 0.60395,3.0414 0.5924,7.84604 -0.0245,10.19591 -0.47742,8.19143 3.77031,11.96017 8.99103,10.65833 z" },
  { id: 'anterior-izq', vista: 'anterior', color: '#333333', d: "m 87.23035,233.03964 c -0.37224,-0.18772 -0.76128,-0.48756 -0.86454,-0.66633 -0.15559,-0.26938 -0.30189,-0.22633 -0.85424,0.2514 -1.05235,0.91018 -3.36172,0.79212 -4.1229,-0.21076 -0.18263,-0.24064 -0.37322,-0.25485 -0.8558,-0.0639 -1.08716,0.43032 -1.711608,0.30509 -2.550658,-0.51148 -0.56313,-0.54804 -0.89083,-0.71667 -1.12729,-0.58009 -0.91819,0.53034 -2.29292,-0.48877 -2.54562,-1.88711 -0.13928,-0.77072 -0.20943,-0.83783 -0.81647,-0.78121 -1.39862,0.13045 -2.15538,-1.81575 -1.54082,-3.96259 0.64572,-2.25574 1.57549,-4.80929 2.06475,-5.67075 1.16608,-4.10255 3.86631,-10.23305 3.1282,-13.64731 -0.40689,-1.84328 -0.37713,-3.89755 0.0897,-6.18974 0.28414,-1.39527 0.43272,-2.88901 0.43721,-4.56573 0.0107,-3.99343 -0.79597,-9.0248 -2.53513,-16.23591 -3.30111,-13.6875 -4.39351,-30.86394 -2.84083,-44.66792 1.78001,-12.97182 -0.73273,-25.06949 -1.93774,-36.222641 0.15584,-0.16012 -7.81683,-69.764176 -6.69862,-69.842389 4.68262,-0.327531 38.083428,0.314797 43.498948,0.896289 1.75803,0.188753 -10.41144,67.61452 -10.25347,69.81328 0.15797,2.198751 -0.81876,17.893221 -1.77,21.711871 -1.55414,6.23888 -1.58712,7.22234 -0.74054,22.08321 0.56269,9.87744 0.0982,19.55734 -1.48476,30.94494 -1.38037,9.9299 -1.95967,19.92435 -1.31941,22.76333 0.66974,3.12926 0.24961,6.29622 0.0982,9.29851 -0.27156,5.38077 -0.0631,7.53339 1.09438,11.30183 0.98638,3.21128 1.47281,12.31113 0.78066,14.60411 -0.55686,1.84483 -4.31639,3.05406 -6.33321,2.03704 z" },
  { id: 'anterior-der', vista: 'anterior', color: '#333333', d: "m 116.72292,232.60795 c 0.37225,-0.18772 0.76129,-0.48756 0.86454,-0.66633 0.1556,-0.26939 0.3019,-0.22634 0.85424,0.2514 1.05235,0.91017 3.36173,0.79211 4.1229,-0.21077 0.18264,-0.24063 0.37322,-0.25484 0.85581,-0.0639 1.08715,0.43032 1.7116,0.3051 2.55065,-0.51148 0.56312,-0.54804 0.89083,-0.71666 1.12729,-0.58008 0.91819,0.53033 2.29292,-0.48877 2.54562,-1.88712 0.13928,-0.77071 0.20943,-0.83783 0.81647,-0.78121 1.39862,0.13046 2.15538,-1.81574 1.54083,-3.96259 -0.64573,-2.25574 -1.5755,-4.80929 -2.06476,-5.67074 -1.16608,-4.10257 -3.86631,-10.23305 -3.1282,-13.64732 0.40689,-1.84328 0.37714,-3.89755 -0.09,-6.18973 -0.28414,-1.39527 -0.43272,-2.88901 -0.43721,-4.56574 -0.0107,-3.99342 0.79598,-9.02479 2.53514,-16.2359 3.3011,-13.6875 4.3935,-30.86394 2.84083,-44.66793 -1.78002,-12.97181 0.73273,-25.06948 1.93774,-36.222631 -0.15584,-0.16012 7.81683,-69.764184 6.69861,-69.842397 -4.68262,-0.327528 -38.08342,0.314804 -43.49894,0.896296 -1.75803,0.188747 10.41144,67.614521 10.25347,69.813271 -0.15798,2.198761 0.81876,17.893221 1.77,21.711881 1.55414,6.23888 1.58712,7.22234 0.74054,22.0832 -0.56269,9.87745 -0.0982,19.55735 1.48476,30.94495 1.38037,9.92989 1.95967,19.92435 1.3194,22.76333 -0.66973,3.12926 -0.2496,6.29621 -0.0982,9.29851 0.27156,5.38077 0.0631,7.53339 -1.09438,11.30183 -0.98638,3.21128 -1.47281,12.31113 -0.78065,14.60411 0.55684,1.84483 4.31637,3.05406 6.3332,2.03704 z" },
  { id: 'dorsal', vista: 'dorsal', color: '#e5e7eb', d: "m 534.34915,197.05885 c -0.58571,0.87952 -1.45866,1.76719 -1.93997,1.97258 -0.72522,0.30951 -0.66144,0.69076 0.37251,2.22611 1.9699,2.9252 0.96966,8.70042 -1.78572,10.31044 -0.66111,0.3863 -0.75489,0.86152 -0.42123,2.13403 0.75179,2.86668 0.24657,4.39987 -2.0637,6.26259 -1.5505,1.25015 -2.07462,2.02341 -1.80293,2.66003 1.05497,2.47194 -1.92807,5.62092 -5.52372,5.83103 -1.98177,0.11581 -2.17202,0.27188 -2.21439,1.81663 -0.0976,3.55913 -5.22528,4.8708 -10.44036,2.6707 -5.47958,-2.31169 -11.62209,-5.42884 -13.64082,-6.92228 -9.9684,-4.1834 -24.57259,-12.84475 -33.38878,-12.027 -4.76223,0.46262 -9.92241,-0.23775 -15.54814,-2.11029 -11.58048,-3.85465 -11.32619,-36.38841 -3.98738,-37.13509 8.07819,-0.73247 15.91938,1.289 23.42807,2.58413 13.45715,2.3217 18.93733,2.45261 28.77246,0.68739 8.38101,-1.50426 31.42741,0.0425 36.98657,2.48234 4.47268,1.96295 6.37079,11.79137 3.19753,16.55675 z m -7.71255,6.31324 c -1.80606,-0.19368 -2.3944,2.70049 -0.82214,4.04436 1.07197,0.9163 1.40792,0.57591 1.64888,-1.67084 0.19734,-1.83982 0.044,-2.28015 -0.82674,-2.37352 z m -2.56256,-17.18155 c -1.45667,0.38682 -1.69658,6.01147 -0.32252,7.56179 2.92633,3.30176 3.6858,3.28289 3.66247,-0.091 -0.0117,-1.68323 0.27277,-3.92854 0.63208,-4.98957 0.67156,-1.98306 -1.2733,-3.19794 -3.9721,-2.48124 z m 0.0304,26.90618 c -1.55086,-0.16623 -2.25154,2.82013 -0.94138,4.01213 1.37753,1.25334 1.53275,1.12565 1.81346,-1.49165 0.21688,-2.02288 0.0801,-2.41838 -0.87211,-2.52049 z m -2.65111,8.56945 c -0.95298,-0.10215 -2.19406,1.92188 -1.88957,3.08182 0.31799,1.21136 1.66016,0.98468 2.06861,-0.34935 0.70918,-2.31608 0.68798,-2.63947 -0.17904,-2.73247 z m -7.27569,7.34089 c -1.1915,0.0996 -1.53198,2.77727 -0.39732,3.12276 0.582,0.17781 0.90352,-0.26247 1.07704,-1.47384 0.18653,-1.30225 0.0195,-1.7074 -0.67998,-1.64896 z" },
  { id: 'plantar', vista: 'plantar', color: '#e5e7eb', d: "m 322.81577,184.81543 c 0.98389,-0.2052 1.00492,0.33628 -0.0296,0.56042 -5.78737,2.22197 -11.59206,3.07485 -17.39086,4.39332 -4.96061,0.72225 0.42796,12.19285 3.86561,10.45836 0.0278,-0.0142 14.10513,-3.56135 17.08552,-4.28859 0.39025,-0.0952 1.08084,0.11516 0.39061,0.53514 -4.74425,1.53835 -11.81889,2.83687 -17.20459,4.60585 -4.07833,1.44369 1.22505,9.87316 4.52522,8.43516 l 15.97536,-4.44242 c 0.52415,-0.14578 0.92864,0.57601 0.37226,0.78423 l -16.05738,4.2876 c -3.5312,2.60068 1.26163,8.6919 4.03745,7.65384 5.29921,-1.14846 15.53327,-3.78192 15.54485,-3.78591 0.43485,-0.15247 0.57385,0.86046 0.15803,0.95186 -4.56732,1.05722 -9.57012,2.32334 -14.30894,3.40502 -1.75525,0.48476 -1.08295,2.89325 -0.20427,4.04123 3.75942,4.65216 9.54572,1.8034 14.55426,0.7917 16.61629,-2.88925 46.33267,-11.73413 68.52944,-14.51282 13.5646,-2.07964 28.03607,-9.78433 26.50951,-24.31032 -3.83658,-20.3049 -26.85473,-16.01407 -38.69265,-13.86095 -16.82201,4.07196 -32.5515,2.51802 -48.42335,-0.66038 -10.69114,-2.14095 -21.62346,-0.8133 -32.88918,0.94803 -15.48088,2.42037 -8.27178,15.44073 -4.67099,16.66295 4.49309,1.52511 14.21514,-1.76627 18.32385,-2.65334 z" }
];

export const PATHS_MOBILE = [
  "m 743.89058,205.90954 c -6.22912,-1.74311 -23.7275,-1.90182 -29.87262,-0.27105 -12.83958,3.40737 -22.28846,4.86244 -33.84721,4.67492 -6.0546,-0.0982 -12.6882,-0.64746 -20.69109,-1.60248 -9.6747,-1.15453 -17.74581,-1.80808 -23.91391,-1.95143 -5.50669,-0.12798 -9.49658,0.15069 -11.7566,0.84255 -4.27652,1.30917 -8.57891,0.50386 -9.91952,-1.8566 -0.63345,-1.11536 -0.64084,-2.32312 -0.0943,-15.21606 0.32396,-7.64332 0.22611,-9.33139 -0.93175,-16.05733 -0.41296,-2.39885 -0.51503,-7.15975 -0.20134,-9.40825 0.10761,-0.7711 0.0367,-1.5592 -0.18684,-2.07726 -0.36141,-0.83732 -0.34884,-1.04215 0.21736,-3.5933 0.16833,-0.75844 0.37107,-1.87606 0.45083,-2.48356 0.24332,-1.84312 0.32102,-6.54516 4.18569,-6.88489 1.68331,-0.148 1.18482,3.29851 1.77995,6.43152 0.37692,1.98428 2.15428,8.56454 4.8572,14.57026 1.26974,2.86574 2.68478,6.44681 4.10382,9.7319 0.78925,2.7963 4.84427,5.62871 8.33073,5.81866 4.61937,0.42735 21.4211,-0.68856 30.59451,-1.68369 28.06388,-3.56999 39.49868,-4.99481 40.8724,-5.09228 7.3171,-0.52342 15.43871,-1.47397 23.75648,-2.91437 7.65377,-2.38287 18.89171,0.20483 27.115,0.34649 12.50568,2.67917 74.19178,-5.25732 82.38835,-4.67552 v 51.30661 C 814.93337,220.90113 772.24518,213.07306 743.8906,205.90954 Z M 614.01967,161.50546 c 0.0511,0.005 0.10181,-0.003 0.15012,-0.0336 0.31887,-0.19938 -0.16092,-1.24617 -0.58273,-1.0134 -0.29639,0.16353 0.0757,1.00205 0.43261,1.04701 z m 0.71788,-2.41509 c 0.068,0.0119 0.12728,-0.0245 0.16707,-0.12794 0.097,-0.2966 -0.11944,-1.56373 -0.65024,-1.21371 -0.26893,0.33365 0.18846,1.29042 0.48317,1.34165 z m 0.60603,-2.6522 c 0.0687,-0.006 0.12792,-0.0715 0.1672,-0.21655 0.0982,-0.36232 -0.52173,-1.9256 -0.84552,-1.07858 -0.10342,0.27059 0.38063,1.32427 0.67832,1.29513 z m 0.64034,-2.39455 c 0.31696,-0.004 0.38541,-2.2152 -0.40993,-2.08033 -0.66122,0.11218 -0.23493,2.08882 0.40993,2.08033 z m 1.86091,-1.40112 c 1.07451,-0.0312 0.19874,-2.60463 -0.50377,-2.21288 -0.70581,0.39358 -0.31691,2.23669 0.50377,2.21288 z", // 0: LATERAL
  "m 601.71826,147.76829 c -2.01356,-0.002 -3.63614,2.26485 -3.85049,5.30829 -0.31952,4.53695 -1.01815,15.50114 1.14043,19.13105 4.04521,6.8025 2.41737,9.69293 1.44558,16.93439 -2.36534,17.6257 1.0558,20.0638 10.91283,16.74641 2.89054,-0.97282 5.73629,-1.5218 9.92984,-1.6745 4.8862,-0.17789 11.60216,0.18221 22.35075,1.03686 19.70993,1.57073 38.93281,1.38352 58.10234,-4.95077 5.96804,-1.72054 21.42527,-0.0282 28.90992,0.1343 13.84669,0.30062 80.54375,19.34158 98.40793,20.51977 l 0.55321,-50.9389 c -13.96552,-1.17213 -67.30572,1.239 -78.64827,1.23841 -11.71347,0.57187 -25.40875,-1.62386 -34.81168,0.41492 -5.01676,1.60155 -10.34159,1.36008 -15.45667,2.55906 -6.47605,1.05271 -12.59216,1.65384 -19.01572,2.63117 -7.17298,1.10821 -22.63456,3.61858 -25.84437,4.19618 -14.93438,2.68745 -31.74149,3.93563 -35.09961,2.60694 -2.47705,-0.98007 -4.70714,-2.74182 -5.35177,-4.22757 -2.02737,-4.60163 -4.86019,-9.95247 -7.47396,-14.84534 -2.28763,-3.99858 -3.46979,-7.05836 -3.57321,-9.24892 0.0259,-0.34545 0.41135,-7.60847 -2.62708,-7.57172 z m 1.04664,0.96102 c 0.38966,0.0105 0.85886,1.04266 1.06001,2.18515 0.27175,1.54343 0.16559,2.39832 -0.15178,2.35076 -1.45304,-0.21785 -1.90119,-3.78191 -1.0695,-4.47537 0.0514,-0.0428 0.10561,-0.062 0.16127,-0.0605 z", // 1: MEDIAL
  "m 590.93313,201.43601 c 0.23174,-0.45952 0.60188,-0.93978 0.82256,-1.06725 0.33254,-0.19207 0.2794,-0.37267 -0.31034,-1.05451 -1.12357,-1.29908 -0.97783,-4.1499 0.26018,-5.08953 0.29704,-0.22547 0.3146,-0.46073 0.0789,-1.05645 -0.53121,-1.34205 -0.37662,-2.1129 0.63141,-3.14868 0.67653,-0.69515 0.88469,-1.09969 0.71609,-1.39159 -0.65469,-1.13346 0.60336,-2.83051 2.32955,-3.14246 0.95142,-0.17193 1.03427,-0.25852 0.96437,-1.00789 -0.16104,-1.72653 2.24146,-2.66072 4.89164,-1.90207 2.78461,0.79712 5.93685,1.94488 7.00028,2.54884 5.06443,1.43948 12.63224,4.77279 16.847,3.86163 2.27544,-0.50229 4.81135,-0.46556 7.64095,0.11068 1.7224,0.35076 3.56636,0.53417 5.6362,0.53971 4.9297,0.0132 11.14069,-0.98259 20.04249,-3.1295 16.8966,-4.07507 38.10014,-5.42359 55.14054,-3.50688 16.01313,2.19735 30.94716,-0.90452 44.71522,-2.39205 0.19766,0.19237 86.12074,-9.64952 86.21729,-8.26914 0.40433,5.78048 -0.3886,47.01227 -1.10643,53.69748 -0.233,2.17022 -83.46709,-12.85245 -86.18135,-12.65744 -2.71426,0.19501 -22.08837,-1.01072 -26.80234,-2.18499 -7.70162,-1.91851 -8.91565,-1.95922 -27.26071,-0.91416 -12.19327,0.69462 -24.14267,0.12127 -38.20015,-1.83287 -12.25801,-1.70401 -24.59571,-2.41912 -28.10031,-1.62875 -3.86294,0.82676 -7.77239,0.30813 -11.47859,0.12124 -6.64232,-0.33523 -9.29963,-0.0779 -13.9516,1.35096 -3.96419,1.21764 -15.19754,1.81812 -18.02812,0.96369 -2.27736,-0.68741 -3.7701,-5.32839 -2.51464,-7.81807 z m 3.35964,-3.50367 c 0.88456,-0.012 0.99969,-1.44574 0.16089,-2.00352 -0.5719,-0.38032 -0.71442,-0.19606 -0.69948,0.9043 0.0122,0.9011 0.11211,1.10501 0.53859,1.09922 z m 2.24418,8.15731 c 0.68167,-0.27225 0.46859,-3.00579 -0.28645,-3.67497 -1.60804,-1.42518 -1.97414,-1.37163 -1.76548,0.25825 0.10415,0.81316 0.0979,1.9154 -0.0136,2.44943 -0.20869,0.99808 0.80273,1.4717 2.06565,0.96729 z m -1.58884,-13.00727 c 0.75955,-0.0103 0.92361,-1.49524 0.22041,-1.99493 -0.73936,-0.52539 -0.80694,-0.45457 -0.78954,0.8273 0.0135,0.99076 0.10275,1.17396 0.56913,1.16763 z m 0.78045,-4.2984 c 0.46674,-0.006 0.94838,-1.05759 0.73331,-1.60059 -0.22462,-0.5671 -0.8603,-0.37898 -0.97974,0.28993 -0.20737,1.16132 -0.1782,1.31643 0.24643,1.31066 z m 3.08829,-3.97496 c 0.57026,-0.11788 0.57823,-1.43242 0.009,-1.53309 -0.29185,-0.0516 -0.42149,0.17976 -0.43452,0.77561 -0.014,0.64055 0.0904,0.82667 0.42523,0.75748 z", // 2: ANTERIOR
  "m 605.85507,201.29984 c 1.00282,-4.02156 2.64179,-5.10141 7.53752,-5.26643 3.98459,0.0625 9.29735,-3.87672 12.20302,-1.21729 2.24356,-0.0345 5.01442,-0.13588 7.23206,0.63898 3.28571,1.198 5.58155,0.93295 16.49661,-1.90439 22.11122,-3.59312 36.98237,-8.29441 60.78957,-5.12481 17.28549,4.03965 32.01436,-1.28102 45.77655,-2.15916 0.25133,0.24458 91.63042,-14.53021 91.70962,-11.86738 0.19042,6.40125 0.75301,46.99793 0.27661,53.10067 -0.19908,2.55005 -92.47982,-8.51928 -92.73797,-8.51684 -1.36544,0.0133 -13.59982,-0.60808 -19.17295,-0.97328 -29.27627,-4.77958 -61.48202,-2.20255 -86.5181,-5.18975 -5.78209,-1.64609 -12.72517,0.52845 -17.84889,-0.45152 -3.75446,-0.74555 -9.68556,-0.73129 -12.58638,0.0302 -10.11196,0.58936 -14.7643,-4.65428 -13.15724,-11.09902 z", // 3: POSTERIOR
  "m 534.34915,197.05885 c -0.58571,0.87952 -1.45866,1.76719 -1.93997,1.97258 -0.72522,0.30951 -0.66144,0.69076 0.37251,2.22611 1.9699,2.9252 0.96966,8.70042 -1.78572,10.31044 -0.66111,0.3863 -0.75489,0.86152 -0.42123,2.13403 0.75179,2.86668 0.24657,4.39987 -2.0637,6.26259 -1.5505,1.25015 -2.07462,2.02341 -1.80293,2.66003 1.05497,2.47194 -1.92807,5.62092 -5.52372,5.83103 -1.98177,0.11581 -2.17202,0.27188 -2.21439,1.81663 -0.0976,3.55913 -5.22528,4.8708 -10.44036,2.6707 -5.47958,-2.31169 -11.62209,-5.42884 -13.64082,-6.92228 -9.9684,-4.1834 -24.57259,-12.84475 -33.38878,-12.027 -4.76223,0.46262 -9.92241,-0.23775 -15.54814,-2.11029 -11.58048,-3.85465 -11.32619,-36.38841 -3.98738,-37.13509 8.07819,-0.73247 15.91938,1.289 23.42807,2.58413 13.45715,2.3217 18.93733,2.45261 28.77246,0.68739 8.38101,-1.50426 31.42741,0.0425 36.98657,2.48234 4.47268,1.96295 6.37079,11.79137 3.19753,16.55675 z m -7.71255,6.31324 c -1.80606,-0.19368 -2.3944,2.70049 -0.82214,4.04436 1.07197,0.9163 1.40792,0.57591 1.64888,-1.67084 0.19734,-1.83982 0.044,-2.28015 -0.82674,-2.37352 z m -2.56256,-17.18155 c -1.45667,0.38682 -1.69658,6.01147 -0.32252,7.56179 2.92633,3.30176 3.6858,3.28289 3.66247,-0.091 -0.0117,-1.68323 0.27277,-3.92854 0.63208,-4.98957 0.67156,-1.98306 -1.2733,-3.19794 -3.9721,-2.48124 z m 0.0304,26.90618 c -1.55086,-0.16623 -2.25154,2.82013 -0.94138,4.01213 1.37753,1.25334 1.53275,1.12565 1.81346,-1.49165 0.21688,-2.02288 0.0801,-2.41838 -0.87211,-2.52049 z m -2.65111,8.56945 c -0.95298,-0.10215 -2.19406,1.92188 -1.88957,3.08182 0.31799,1.21136 1.66016,0.98468 2.06861,-0.34935 0.70918,-2.31608 0.68798,-2.63947 -0.17904,-2.73247 z m -7.27569,7.34089 c -1.1915,0.0996 -1.53198,2.77727 -0.39732,3.12276 0.582,0.17781 0.90352,-0.26247 1.07704,-1.47384 0.18653,-1.30225 0.0195,-1.7074 -0.67998,-1.64896 z", // 4: DORSAL
  "m 322.81577,184.81543 c 0.98389,-0.2052 1.00492,0.33628 -0.0296,0.56042 -5.78737,2.22197 -11.59206,3.07485 -17.39086,4.39332 -4.96061,0.72225 0.42796,12.19285 3.86561,10.45836 0.0278,-0.0142 14.10513,-3.56135 17.08552,-4.28859 0.39025,-0.0952 1.08084,0.11516 0.39061,0.53514 -4.74425,1.53835 -11.81889,2.83687 -17.20459,4.60585 -4.07833,1.44369 1.22505,9.87316 4.52522,8.43516 l 15.97536,-4.44242 c 0.52415,-0.14578 0.92864,0.57601 0.37226,0.78423 l -16.05738,4.2876 c -3.5312,2.60068 1.26163,8.6919 4.03745,7.65384 5.29921,-1.14846 15.53327,-3.78192 15.54485,-3.78591 0.43485,-0.15247 0.57385,0.86046 0.15803,0.95186 -4.56732,1.05722 -9.57012,2.32334 -14.30894,3.40502 -1.75525,0.48476 -1.08295,2.89325 -0.20427,4.04123 3.75942,4.65216 9.54572,1.8034 14.55426,0.7917 16.61629,-2.88925 46.33267,-11.73413 68.52944,-14.51282 13.5646,-2.07964 28.03607,-9.78433 26.50951,-24.31032 -3.83658,-20.3049 -26.85473,-16.01407 -38.69265,-13.86095 -16.82201,4.07196 -32.5515,2.51802 -48.42335,-0.66038 -10.69114,-2.14095 -21.62346,-0.8133 -32.88918,0.94803 -15.48088,2.42037 -8.27178,15.44073 -4.67099,16.66295 4.49309,1.52511 14.21514,-1.76627 18.32385,-2.65334 z" // 5: PLANTAR
];


export const getArray = (val) => Array.isArray(val) ? val : (val && val !== 'unmapped' ? [val] : []);

// ============================================================================