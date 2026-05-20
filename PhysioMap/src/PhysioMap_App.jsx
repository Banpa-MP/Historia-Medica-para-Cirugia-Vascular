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
const getFrappe = () => typeof window !== 'undefined' && window.frappe ? window.frappe : null;
const getForm = () => typeof window !== 'undefined' && window.cur_frm ? window.cur_frm : null;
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
  yellow: '#F59E0B', 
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
const UI_CLASSES = {
  primaryBtn: "bg-yellow-500 text-[#171717] shadow-[0_0_15px_rgba(245,158,11,0.4)] border border-yellow-400 hover:bg-yellow-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] font-bold transition-all active:scale-95",
  secondaryBtn: "bg-[#262626] text-gray-400 border border-[#404040] hover:border-gray-500 hover:text-white shadow-inner font-bold transition-all active:scale-95"
};

// --- ICONOS DE EXAMEN FÍSICO VASCULAR ---
const IconSignos = (props) => (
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
const IconPulseNormal = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 2 12 L 6 12 L 10 4 L 14 20 L 18 12 L 22 12" /></svg>;
const IconPulseDim = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 2 12 L 8 12 L 10 9 L 14 15 L 16 12 L 22 12" /></svg>;
const IconPulseAbsent = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...props}><line x1="2" y1="12" x2="22" y2="12" /></svg>;
const IconBruit = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M 4 12 C 4 8, 8 4, 12 4 C 16 4, 20 8, 20 12 C 20 16, 16 20, 12 20 C 8 20, 4 16, 4 12 Z" strokeDasharray="3 3"/><circle cx="12" cy="12" r="3" fill="currentColor" /></svg>;
const IconLeg = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M11 2v8c0 2 1 3 3 4h3c2 0 3 1 3 3v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4c0-2 1-3 2-4V2Z"/></g></svg>;
const IconHandLeft = (props) => <Hand {...props} />;
const IconHandRight = (props) => <Hand {...props} style={{ transform: 'scaleX(-1)' }} />;
const IconFoot = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.7) translate(5.1, 2)"><circle cx="12" cy="15" r="6" /><circle cx="12" cy="27" r="4" /><circle cx="17" cy="6" r="2.5" /><circle cx="13" cy="5" r="2.0" /><circle cx="9" cy="5.5" r="1.6" /><circle cx="5.5" cy="7" r="1.2" /><circle cx="3" cy="9.5" r="0.9" /></g></svg>;
const IconLegFront = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M 8 2 L 9 10 C 7 13 7 16 9 19 L 8 22 L 16 22 L 15 19 C 17 16 17 13 15 10 L 16 2 Z"/><circle cx="12" cy="10" r="1.5"/></g></svg>;
const IconLegBack = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.8) translate(3, 3)"><path d="M 8 2 L 9 10 C 7 13 7 16 9 19 L 8 22 L 16 22 L 15 19 C 17 16 17 13 15 10 L 16 2 Z"/><path d="M 10 10 L 14 10" strokeDasharray="1 1"/></g></svg>;
const IconLegsL = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="scale(0.6) translate(8, 8)"><path d="M10 4 V18 H5" /><path d="M14 4 V18 H19" /></g></svg>;
const IconUlcerVenous = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 3 C 15 2, 21 6, 20 12 C 19 18, 14 22, 8 20 C 3 18, 2 11, 6 6 C 8 4, 10 4, 12 3 Z" fill="currentColor" fillOpacity="0.2" strokeDasharray="3 2" />
    <path d="M 12 8 C 14 7, 16 9, 15 12 C 14 15, 11 16, 8 15 C 7 14, 7 10, 8 8 C 9 7, 10 7, 12 8 Z" fill="currentColor" fillOpacity="0.6" stroke="none" />
  </svg>
);
const IconUlcerArterial = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.8" />
    <circle cx="12" cy="12" r="4" fill={THEME.bgApp} stroke="none" />
  </svg>
);
const IconUlcerNeuro = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 2 L 16 8 C 18 11, 18 15, 16 18 L 12 22 L 8 18 C 6 15, 6 11, 8 8 Z" fill={THEME.bgApp} />
    <circle cx="12" cy="14" r="3" fill="currentColor" stroke="none" />
  </svg>
);
const IconNecrosis = (props) => (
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
const IconEdema = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 3 L 12 12" strokeWidth="3" />
    <path d="M 7 16 C 9 18, 15 18, 17 16" strokeWidth="3" />
    <path d="M 5 12 C 8 10, 16 10, 19 12" strokeDasharray="2 3" />
  </svg>
);
const IconCyanosis = (props) => (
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
const IconRubor = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.3" strokeDasharray="4 4" />
  </svg>
);
const IconPallor = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="9" fill="#FFF" fillOpacity="0.8" stroke="#CCC" />
  </svg>
);
const IconHairLoss = (props) => (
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
const IconAmputation = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="2" y1="12" x2="22" y2="12" strokeDasharray="4 4" strokeWidth="3" />
    <circle cx="12" cy="6" r="2" />
    <path d="M 12 8 L 12 12" />
  </svg>
);
const IconVarices = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 9 2 C 15 6, 5 10, 11 14 C 17 18, 7 22, 13 24" strokeWidth="2.5" />
    <path d="M 12 11 C 16 10, 18 14, 21 12" strokeWidth="1.5" />
    <path d="M 10 16 C 6 18, 4 14, 2 16" strokeWidth="1.5" />
  </svg>
);
const IconSpiderVeins = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 12 12 L 12 4 M 12 12 L 18 8 M 12 12 L 20 16 M 12 12 L 12 20 M 12 12 L 6 18 M 12 12 L 4 10" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);
const IconThickNails = (props) => (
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
const IconOchre = (props) => (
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

const IconLipodermato = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Forma de botella de champán invertida */}
    <path d="M 6 2 C 6 8, 9 12, 9 18 C 9 20, 10.5 22, 12 22 C 13.5 22, 15 20, 15 18 C 15 12, 18 8, 18 2" strokeWidth="1.5" />
    {/* Placa endurecida/Atrofia blanca en el centro */}
    <path d="M 10 14 C 10 12, 14 12, 14 14 C 14 16, 10 16, 10 14 Z" fill="currentColor" fillOpacity="0.4" />
    <path d="M 9 18 L 15 18" opacity="0.4" strokeDasharray="1 2" />
    <path d="M 8 10 L 16 10" opacity="0.4" strokeDasharray="1 2" />
  </svg>
);

const IconHealedUlcer = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.1" strokeDasharray="2 2" />
    <path d="M 9 12 L 11 14 L 15 10" strokeWidth="2" />
  </svg>
);

const IconCorona = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pie de perfil (tobillo y talón) */}
    <path d="M 10 2 V 12 C 10 16, 6 18, 4 18 C 4 21, 8 22, 12 22 C 16 22, 18 20, 18 16 V 2" strokeWidth="1.5" />
    <circle cx="14" cy="16" r="1.5" opacity="0.5" /> {/* Maléolo */}
    {/* Estrellas vasculares */}
    <path d="M 12 18 L 10 20 M 11 19 L 13 21 M 15 18 L 17 20 M 16 19 L 14 21" strokeWidth="1" stroke="currentColor" />
  </svg>
);

const IconStemmer = (props) => (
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

const IconPapilloma = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M 2 18 L 22 18" strokeWidth="2" opacity="0.5" />
    {/* Superficie verrugosa */}
    <path d="M 3 18 C 3 13, 6 13, 7 18 C 7 12, 11 12, 12 18 C 12 14, 15 14, 16 18 C 16 11, 21 11, 21 18" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
  </svg>
);

const IconOrangeSkin = (props) => (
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

const IconLymphorrhea = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Superficie de la pierna hinchada */}
    <path d="M 4 2 C 4 12, 6 18, 12 22 C 18 18, 20 12, 20 2" strokeWidth="1.5" opacity="0.6" />
    {/* Gotas cayendo (Linforrea) */}
    <path d="M 12 10 C 10 13, 10 15, 12 15 C 14 15, 14 13, 12 10 Z" fill="currentColor" stroke="none" />
    <path d="M 8 14 C 7 16, 7 17, 8 17 C 9 17, 9 16, 8 14 Z" fill="currentColor" stroke="none" opacity="0.7" />
    <path d="M 16 16 C 15 18, 15 19, 16 19 C 17 19, 17 18, 16 16 Z" fill="currentColor" stroke="none" opacity="0.5" />
  </svg>
);

const IconEczema = (props) => (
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

const IconCapillaryRefill = (props) => (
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

const IconBuerger = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pierna colgando (vista lateral, hacia abajo) */}
    <path d="M 12 2 V 14 C 12 18, 16 20, 20 20 C 22 20, 22 18, 20 16 L 16 14 V 2" strokeWidth="1.5" />
    {/* Flecha indicando gravedad / colgando */}
    <path d="M 6 4 V 16 M 4 14 L 6 17 L 8 14" strokeWidth="1.5" />
    {/* Sombreado indicando rubor distal intenso */}
    <path d="M 12 12 V 14 C 12 18, 16 20, 20 20 C 22 20, 22 18, 20 16 L 16 14 Z" fill="currentColor" fillOpacity="0.5" stroke="none" />
  </svg>
);

const IconClaudication = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pantorrilla de perfil (músculo gemelo prominente) */}
    <path d="M 8 2 V 6 C 8 14, 18 12, 16 20 V 22 H 10 V 20 C 10 16, 2 12, 8 2 Z" strokeWidth="1.5" opacity="0.5" />
    {/* Rayo de dolor en la masa muscular */}
    <path d="M 13 6 L 9 12 H 13 L 11 18 L 17 10 H 13 L 15 6 Z" fill="currentColor" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const IconVesicles = (props) => (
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

const IconRestPain = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Cama / Superficie horizontal */}
    <line x1="2" y1="20" x2="22" y2="20" strokeWidth="2" opacity="0.5" />
    {/* Pie acostado */}
    <path d="M 4 20 L 4 16 C 4 13, 8 12, 12 16 H 18 C 21 16, 21 20, 18 20 Z" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
    {/* Rayo de dolor isquémico (foco en el antepié/dedos, típico de dolor de reposo) */}
    <path d="M 19 9 L 16 13 H 19 L 17 17" fill="currentColor" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const IconHeaviness = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pesa rusa / Kettlebell o Yunque */}
    <path d="M 8 10 H 16 M 9 10 V 7 C 9 5, 15 5, 15 7 V 10" strokeWidth="1.5" />
    <path d="M 6 10 H 18 C 19 10, 20 12, 20 16 C 20 20, 18 22, 12 22 C 6 22, 4 20, 4 16 C 4 12, 5 10, 6 10 Z" fill="currentColor" fillOpacity="0.2" strokeWidth="1.5" />
    <path d="M 12 14 V 18 M 10 16 H 14" strokeWidth="1" />
  </svg>
);

const IconCramps = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Pierna en flexión brusca (espasmo) */}
    <path d="M 8 2 V 6 C 8 14, 18 12, 16 20 V 22 H 10 V 20 C 10 16, 2 12, 8 2 Z" strokeWidth="1.5" opacity="0.3" />
    {/* Líneas de espasmo muscular (zigzag de contracción) */}
    <path d="M 4 10 L 7 12 L 4 14" strokeWidth="1.5" />
    <path d="M 20 10 L 17 12 L 20 14" strokeWidth="1.5" />
    <path d="M 12 6 C 10 9, 14 13, 12 16" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
  </svg>
);

const IconItching = (props) => (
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

const IconBurning = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
    {/* Superficie de piel */}
    <path d="M 3 18 C 9 20, 15 20, 21 18" strokeWidth="1.5" />
    {/* Llamas de ardor emergiendo de la piel */}
    <path d="M 12 18 C 12 18, 9 14, 9 10 C 9 6, 12 2, 12 2 C 12 2, 15 6, 15 10 C 15 14, 12 18, 12 18 Z" fill="currentColor" fillOpacity="0.3" strokeWidth="1.5" />
    <path d="M 7 17 C 7 17, 5 14, 5 11 C 5 8, 7 5, 7 5 C 7 5, 9 8, 9 11 C 9 14, 7 17, 7 17 Z" strokeWidth="1.5" />
    <path d="M 17 17 C 17 17, 15 14, 15 11 C 15 8, 17 5, 17 5 C 17 5, 19 8, 19 11 C 19 14, 17 17, 17 17 Z" strokeWidth="1.5" />
  </svg>
);

const IconCircleCross = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="2" x2="12" y2="22" />
    <line x1="2" y1="12" x2="22" y2="12" />
  </svg>
);
const IconScalpel = (props) => (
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

const IconDrawVarice = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 C 14 10, 2 13, 9 16 C 15 19, 1 20, 7 23" strokeWidth="2.5" />
  </svg>
);

const IconDrawTelangiectasia = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 Q 6 13, 6 17 M 7 11 Q 3 13, 2 15 M 6 13 Q 11 15, 12 18 M 6 15 Q 4 19, 3 21" strokeWidth="0.8" />
  </svg>
);

const IconDrawGeneric = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <g transform="translate(7, -6) scale(0.7)">
        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" strokeWidth="1.5" />
        <path d="M15 5l4 4" strokeWidth="1.5" />
    </g>
    <path d="M 8.5 9 Q 5 15, 12 16 T 20 20" strokeWidth="2" />
  </svg>
);

const IconBone = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 10c.7-.7 1.6-1 2.5-1a3.5 3.5 0 0 1 0 7c-.9 0-1.8-.3-2.5-1L7 15c-.7.7-1.6 1-2.5 1a3.5 3.5 0 0 1 0-7c.9 0 1.8.3 2.5 1l10-5z"/></svg>;
const IconCrepitus = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="8" cy="8" r="2"/><circle cx="16" cy="10" r="2"/><circle cx="10" cy="16" r="2"/><circle cx="16" cy="18" r="2"/></svg>;
const IconSensation = (props) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...props}><g transform="translate(4.8, 4.8) scale(0.6)"><circle cx="12" cy="7" r="4" /><path d="M5.5 21v-2a4.5 4.5 0 0 1 4.5-4.5h4a4.5 4.5 0 0 1 4.5 4.5v2" /><path d="M3 7 C 1 9, 1 11, 3 13" /><path d="M21 7 C 23 9, 23 11, 21 13" /></g></svg>;

// --- MATRIZ DE HERRAMIENTAS VINCULADA A PROTOCOLOS (SOLO SIGNOS FÍSICOS) ---
const MASTER_TOOLS = [
  { id: 'pulse_normal', name: 'Pulso Presente', icon: IconPulseNormal, hex: '#EF4444', category: 'pulso', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'pulse_dim', name: 'Pulso Disminuido', icon: IconPulseDim, hex: '#F472B6', category: 'pulso', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'pulse_absent', name: 'Pulso Ausente', icon: IconPulseAbsent, hex: '#FFFFFF', category: 'pulso', protocols: ['RECTA', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'bruit', name: 'Soplo / Frémito', icon: IconBruit, hex: THEME.orange, category: 'pulso', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'edema', name: 'Edema', icon: IconEdema, hex: THEME.cyan, category: 'piel', protocols: ['CEAP', 'CLAVE'], system: 'venoso', type: 'signo' },
  { id: 'cyanosis', name: 'Isquemia', icon: IconCyanosis, hex: THEME.purple, category: 'lesion', protocols: ['CEAP', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'rubor', name: 'Eritema', icon: IconRubor, hex: THEME.red, category: 'piel', protocols: ['CEAP', 'WIFI'], system: 'venoso', type: 'signo' },
  { id: 'pallor', name: 'Palidez', icon: IconPallor, hex: THEME.textMain, category: 'lesion', protocols: ['CEAP', 'WIFI'], system: 'arterial', type: 'signo' },
  { id: 'cold', name: 'Frialdad', icon: Snowflake, hex: THEME.blue, category: 'lesion', protocols: ['WIFI'], system: 'arterial', type: 'signo' },
  { id: 'hot', name: 'Calor', icon: Flame, hex: THEME.orange, category: 'piel', protocols: ['WIFI'], system: 'venoso', type: 'signo' },
  { id: 'telangiectasia', name: 'Telangiectasias', icon: IconSpiderVeins, hex: THEME.purple, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'varices', name: 'Várices', icon: IconVarices, hex: '#FF1A1A', category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' }, 
  { id: 'lymphedema', name: 'Linfedema', icon: Waves, hex: THEME.green, category: 'piel', protocols: ['CLAVE', 'CEAP'], system: 'linfatico', type: 'signo' },
  { id: 'hair_loss', name: 'Pérdida de Vello', icon: IconHairLoss, hex: THEME.textMuted, category: 'lesion', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'thick_nails', name: 'Uñas Engrosadas', icon: IconThickNails, hex: THEME.yellow, category: 'lesion', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'ulcer_venous', name: 'Úlcera Venosa', icon: IconUlcerVenous, hex: THEME.blue, category: 'piel', protocols: ['CEAP', 'WIFI'], system: 'venoso', type: 'signo' },
  { id: 'ulcer_arterial', name: 'Úlcera isquémica', icon: IconUlcerArterial, hex: THEME.red, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },
  { id: 'ulcer_neuro', name: 'Úlc. Neuropática', icon: IconUlcerNeuro, hex: THEME.yellow, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'otro', type: 'signo' },
  { id: 'necrosis', name: 'Gangrena', icon: IconNecrosis, hex: THEME.black, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'otro', type: 'signo' },
  { id: 'infection', name: 'Infección', icon: Bug, hex: THEME.orange, category: 'lesion', protocols: ['WIFI', 'RECTA', 'CEAP'], system: 'otro', type: 'signo' },
  { id: 'amputation', name: 'Amputado', icon: IconAmputation, hex: THEME.red, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'otro', type: 'signo' },
  { id: 'pigmentation', name: 'Pigmentación / Ocre', icon: IconOchre, hex: THEME.orange, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'eczema', name: 'Eczema Venoso', icon: IconEczema, hex: THEME.red, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'lipodermatosclerosis', name: 'Lipo / Atrofia Blanca', icon: IconLipodermato, hex: THEME.textMuted, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'healed_ulcer', name: 'Úlcera Cicatrizada', icon: IconHealedUlcer, hex: THEME.textMain, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'corona_phlebectatica', name: 'Corona Flebectática', icon: IconCorona, hex: THEME.purple, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'stemmer', name: 'Signo Stemmer', icon: IconStemmer, hex: THEME.green, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'papillomatosis', name: 'Papilomatosis', icon: IconPapilloma, hex: THEME.textMuted, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'peau_d_orange', name: 'Piel Naranja', icon: IconOrangeSkin, hex: THEME.orange, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'lymphorrhea', name: 'Linforrea', icon: IconLymphorrhea, hex: THEME.cyan, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'lymph_vesicles', name: 'Vesículas Linfáticas', icon: IconVesicles, hex: THEME.cyan, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'capillary_refill', name: 'Llenado Lento', icon: IconCapillaryRefill, hex: THEME.orange, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },
  { id: 'dependent_rubor', name: 'Rubor Decúbito', icon: IconBuerger, hex: THEME.red, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'signo' },
  { id: 'claudication', name: 'Claudicación', icon: IconClaudication, hex: THEME.yellow, category: 'lesion', protocols: ['RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'rest_pain', name: 'Dolor de Reposo', icon: IconRestPain, hex: THEME.red, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'heaviness', name: 'Pesadez / Fatiga', icon: IconHeaviness, hex: THEME.purple, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'cramps', name: 'Calambres', icon: IconCramps, hex: THEME.yellow, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'itching', name: 'Prurito', icon: IconItching, hex: THEME.orange, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'burning', name: 'Ardor', icon: IconBurning, hex: THEME.red, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'photo', name: 'Adjuntar Foto', icon: Camera, hex: THEME.textMain, category: 'adjunto', protocols: [], system: 'otro', type: 'otro' },
  { id: 'draw_varice', name: 'Trazo Várices', icon: IconDrawVarice, hex: THEME.red, category: 'piel', protocols: [], system: 'venoso', type: 'dibujo' },
  { id: 'draw_telangiectasia', name: 'Trazo Arañas', icon: IconDrawTelangiectasia, hex: THEME.blue, category: 'piel', protocols: [], system: 'venoso', type: 'dibujo' },
  { id: 'draw_green', name: 'Trazo Verde', icon: IconDrawGeneric, hex: THEME.green, category: 'pulso', protocols: [], system: 'linfatico', type: 'dibujo' },
  { id: 'draw_yellow', name: 'Trazo Amarillo', icon: IconDrawGeneric, hex: THEME.yellow, category: 'lesion', protocols: [], system: 'otro', type: 'dibujo' },
  { id: 'paresthesia', name: 'Parestesias', icon: Zap, hex: THEME.purple, category: 'lesion', protocols: ['WIFI', 'RECTA'], system: 'arterial', type: 'sintoma' },
  { id: 'weakness', name: 'Paresia Motora', icon: TrendingDown, hex: THEME.red, category: 'lesion', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'anesthesia', name: 'Anestesia', icon: Ban, hex: THEME.black, category: 'lesion', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'tightness', name: 'Tensión', icon: Minimize2, hex: THEME.blue, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'sintoma' },
  { id: 'throbbing_pain', name: 'Dolor Pulsátil', icon: Radio, hex: THEME.orange, category: 'lesion', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'shooting_pain', name: 'Dolor Punzante', icon: Target, hex: THEME.yellow, category: 'lesion', protocols: ['WIFI'], system: 'arterial', type: 'sintoma' },
  { id: 'palpable_cord', name: 'Cordón Palpable', icon: GitCommit, hex: THEME.red, category: 'piel', protocols: ['CEAP'], system: 'venoso', type: 'signo' },
  { id: 'pulsatile_mass', name: 'Masa Pulsátil', icon: CircleDot, hex: THEME.orange, category: 'pulso', protocols: ['RECTA'], system: 'arterial', type: 'signo' },
  { id: 'active_bleeding', name: 'Sangrado Activo', icon: Droplets, hex: THEME.red, category: 'lesion', protocols: ['CEAP', 'WIFI'], system: 'venoso', type: 'signo' },
  { id: 'cellulitis', name: 'Celulitis', icon: Flame, hex: THEME.red, category: 'piel', protocols: ['WIFI', 'CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'hyperkeratosis', name: 'Hiperqueratosis', icon: Layers, hex: THEME.textMuted, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'maceration', name: 'Maceración', icon: SplitSquareHorizontal, hex: THEME.cyan, category: 'piel', protocols: ['CLAVE'], system: 'linfatico', type: 'signo' },
  { id: 'hematoma', name: 'Hematoma', icon: Circle, hex: THEME.purple, category: 'lesion', protocols: [], system: 'otro', type: 'signo' },
  { id: 'deformity', name: 'Pie Charcot', icon: IconBone, hex: THEME.orange, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'callus', name: 'Callo Plantar', icon: Circle, hex: THEME.yellow, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'fissure', name: 'Fisura / Grieta', icon: SplitSquareHorizontal, hex: THEME.textMuted, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'pus', name: 'Pus', icon: Droplets, hex: THEME.yellow, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'foul_smell', name: 'Mal Olor', icon: Wind, hex: THEME.green, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'bone_exposure', name: 'Exp. Ósea', icon: IconBone, hex: THEME.textMain, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
  { id: 'crepitus', name: 'Crepitación', icon: IconCrepitus, hex: THEME.purple, category: 'lesion', protocols: ['WIFI'], system: 'otro', type: 'signo' },
];

const PROTOCOLS_DEF = [
    { id: 'CEAP', name: 'Evaluación Venosa', desc: 'Escalas CEAP y VCSS', icon: IconVarices, color: THEME.blue },
    { id: 'WIFI', name: 'Riesgo de Pie / Úlcera', desc: 'Isquemia, Herida, Infección', icon: AlertTriangle, color: THEME.red },
    { id: 'RECTA', name: 'Evaluación Arterial', desc: 'Pulsos y Trofismo', icon: Activity, color: THEME.orange },
    { id: 'CLAVE', name: 'Evaluación Linfática', desc: 'Grados de Linfedema', icon: Droplet, color: THEME.green },
];

const TOOLS_MAP = MASTER_TOOLS.reduce((acc, t) => ({ ...acc, [t.id]: t }), {});
const ZONAL_TOOLS = ['edema', 'cyanosis', 'rubor', 'pallor', 'cold', 'hot', 'lymphedema', 'heaviness', 'cramps', 'itching', 'burning'];

const DEFAULT_TOOL_GRIDS = {
  DEFAULT: [ 'pulse_normal', 'pulse_dim', 'pulse_absent', 'bruit', 'edema', 'cyanosis', 'rubor', 'cold', 'hot', 'telangiectasia', 'varices', 'lymphedema', 'hair_loss', 'thick_nails', 'ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'amputation', 'paresthesia', 'weakness', 'active_bleeding' ]
};

export const SSR_TOOLS = ['pulse_absent', 'pulse_dim', 'ulcer_venous', 'ulcer_arterial', 'necrosis', 'edema', 'claudication', 'rest_pain', 'varices', 'cyanosis'];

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
    return lbl.split('-').pop().trim().toUpperCase()
        .replace(/ORTEJOS/g, 'ORTEJO')
        .replace(/1RO/g, '1ER')
        .replace(/DISTRLA/g, 'DISTAL')
        .replace(/PRPXIMAL/g, 'PROXIMAL')
        .replace(/\s+/g, ' '); // Mantener espacios para la UI
};

import { ModularSvgViewer } from './ModularSvgViewer';
import MAPAS_MATRIX from './data/MapasMatrix.json';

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

const PATHS_PC = [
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

const PATHS_MOBILE = [
  "m 743.89058,205.90954 c -6.22912,-1.74311 -23.7275,-1.90182 -29.87262,-0.27105 -12.83958,3.40737 -22.28846,4.86244 -33.84721,4.67492 -6.0546,-0.0982 -12.6882,-0.64746 -20.69109,-1.60248 -9.6747,-1.15453 -17.74581,-1.80808 -23.91391,-1.95143 -5.50669,-0.12798 -9.49658,0.15069 -11.7566,0.84255 -4.27652,1.30917 -8.57891,0.50386 -9.91952,-1.8566 -0.63345,-1.11536 -0.64084,-2.32312 -0.0943,-15.21606 0.32396,-7.64332 0.22611,-9.33139 -0.93175,-16.05733 -0.41296,-2.39885 -0.51503,-7.15975 -0.20134,-9.40825 0.10761,-0.7711 0.0367,-1.5592 -0.18684,-2.07726 -0.36141,-0.83732 -0.34884,-1.04215 0.21736,-3.5933 0.16833,-0.75844 0.37107,-1.87606 0.45083,-2.48356 0.24332,-1.84312 0.32102,-6.54516 4.18569,-6.88489 1.68331,-0.148 1.18482,3.29851 1.77995,6.43152 0.37692,1.98428 2.15428,8.56454 4.8572,14.57026 1.26974,2.86574 2.68478,6.44681 4.10382,9.7319 0.78925,2.7963 4.84427,5.62871 8.33073,5.81866 4.61937,0.42735 21.4211,-0.68856 30.59451,-1.68369 28.06388,-3.56999 39.49868,-4.99481 40.8724,-5.09228 7.3171,-0.52342 15.43871,-1.47397 23.75648,-2.91437 7.65377,-2.38287 18.89171,0.20483 27.115,0.34649 12.50568,2.67917 74.19178,-5.25732 82.38835,-4.67552 v 51.30661 C 814.93337,220.90113 772.24518,213.07306 743.8906,205.90954 Z M 614.01967,161.50546 c 0.0511,0.005 0.10181,-0.003 0.15012,-0.0336 0.31887,-0.19938 -0.16092,-1.24617 -0.58273,-1.0134 -0.29639,0.16353 0.0757,1.00205 0.43261,1.04701 z m 0.71788,-2.41509 c 0.068,0.0119 0.12728,-0.0245 0.16707,-0.12794 0.097,-0.2966 -0.11944,-1.56373 -0.65024,-1.21371 -0.26893,0.33365 0.18846,1.29042 0.48317,1.34165 z m 0.60603,-2.6522 c 0.0687,-0.006 0.12792,-0.0715 0.1672,-0.21655 0.0982,-0.36232 -0.52173,-1.9256 -0.84552,-1.07858 -0.10342,0.27059 0.38063,1.32427 0.67832,1.29513 z m 0.64034,-2.39455 c 0.31696,-0.004 0.38541,-2.2152 -0.40993,-2.08033 -0.66122,0.11218 -0.23493,2.08882 0.40993,2.08033 z m 1.86091,-1.40112 c 1.07451,-0.0312 0.19874,-2.60463 -0.50377,-2.21288 -0.70581,0.39358 -0.31691,2.23669 0.50377,2.21288 z", // 0: LATERAL
  "m 601.71826,147.76829 c -2.01356,-0.002 -3.63614,2.26485 -3.85049,5.30829 -0.31952,4.53695 -1.01815,15.50114 1.14043,19.13105 4.04521,6.8025 2.41737,9.69293 1.44558,16.93439 -2.36534,17.6257 1.0558,20.0638 10.91283,16.74641 2.89054,-0.97282 5.73629,-1.5218 9.92984,-1.6745 4.8862,-0.17789 11.60216,0.18221 22.35075,1.03686 19.70993,1.57073 38.93281,1.38352 58.10234,-4.95077 5.96804,-1.72054 21.42527,-0.0282 28.90992,0.1343 13.84669,0.30062 80.54375,19.34158 98.40793,20.51977 l 0.55321,-50.9389 c -13.96552,-1.17213 -67.30572,1.239 -78.64827,1.23841 -11.71347,0.57187 -25.40875,-1.62386 -34.81168,0.41492 -5.01676,1.60155 -10.34159,1.36008 -15.45667,2.55906 -6.47605,1.05271 -12.59216,1.65384 -19.01572,2.63117 -7.17298,1.10821 -22.63456,3.61858 -25.84437,4.19618 -14.93438,2.68745 -31.74149,3.93563 -35.09961,2.60694 -2.47705,-0.98007 -4.70714,-2.74182 -5.35177,-4.22757 -2.02737,-4.60163 -4.86019,-9.95247 -7.47396,-14.84534 -2.28763,-3.99858 -3.46979,-7.05836 -3.57321,-9.24892 0.0259,-0.34545 0.41135,-7.60847 -2.62708,-7.57172 z m 1.04664,0.96102 c 0.38966,0.0105 0.85886,1.04266 1.06001,2.18515 0.27175,1.54343 0.16559,2.39832 -0.15178,2.35076 -1.45304,-0.21785 -1.90119,-3.78191 -1.0695,-4.47537 0.0514,-0.0428 0.10561,-0.062 0.16127,-0.0605 z", // 1: MEDIAL
  "m 590.93313,201.43601 c 0.23174,-0.45952 0.60188,-0.93978 0.82256,-1.06725 0.33254,-0.19207 0.2794,-0.37267 -0.31034,-1.05451 -1.12357,-1.29908 -0.97783,-4.1499 0.26018,-5.08953 0.29704,-0.22547 0.3146,-0.46073 0.0789,-1.05645 -0.53121,-1.34205 -0.37662,-2.1129 0.63141,-3.14868 0.67653,-0.69515 0.88469,-1.09969 0.71609,-1.39159 -0.65469,-1.13346 0.60336,-2.83051 2.32955,-3.14246 0.95142,-0.17193 1.03427,-0.25852 0.96437,-1.00789 -0.16104,-1.72653 2.24146,-2.66072 4.89164,-1.90207 2.78461,0.79712 5.93685,1.94488 7.00028,2.54884 5.06443,1.43948 12.63224,4.77279 16.847,3.86163 2.27544,-0.50229 4.81135,-0.46556 7.64095,0.11068 1.7224,0.35076 3.56636,0.53417 5.6362,0.53971 4.9297,0.0132 11.14069,-0.98259 20.04249,-3.1295 16.8966,-4.07507 38.10014,-5.42359 55.14054,-3.50688 16.01313,2.19735 30.94716,-0.90452 44.71522,-2.39205 0.19766,0.19237 86.12074,-9.64952 86.21729,-8.26914 0.40433,5.78048 -0.3886,47.01227 -1.10643,53.69748 -0.233,2.17022 -83.46709,-12.85245 -86.18135,-12.65744 -2.71426,0.19501 -22.08837,-1.01072 -26.80234,-2.18499 -7.70162,-1.91851 -8.91565,-1.95922 -27.26071,-0.91416 -12.19327,0.69462 -24.14267,0.12127 -38.20015,-1.83287 -12.25801,-1.70401 -24.59571,-2.41912 -28.10031,-1.62875 -3.86294,0.82676 -7.77239,0.30813 -11.47859,0.12124 -6.64232,-0.33523 -9.29963,-0.0779 -13.9516,1.35096 -3.96419,1.21764 -15.19754,1.81812 -18.02812,0.96369 -2.27736,-0.68741 -3.7701,-5.32839 -2.51464,-7.81807 z m 3.35964,-3.50367 c 0.88456,-0.012 0.99969,-1.44574 0.16089,-2.00352 -0.5719,-0.38032 -0.71442,-0.19606 -0.69948,0.9043 0.0122,0.9011 0.11211,1.10501 0.53859,1.09922 z m 2.24418,8.15731 c 0.68167,-0.27225 0.46859,-3.00579 -0.28645,-3.67497 -1.60804,-1.42518 -1.97414,-1.37163 -1.76548,0.25825 0.10415,0.81316 0.0979,1.9154 -0.0136,2.44943 -0.20869,0.99808 0.80273,1.4717 2.06565,0.96729 z m -1.58884,-13.00727 c 0.75955,-0.0103 0.92361,-1.49524 0.22041,-1.99493 -0.73936,-0.52539 -0.80694,-0.45457 -0.78954,0.8273 0.0135,0.99076 0.10275,1.17396 0.56913,1.16763 z m 0.78045,-4.2984 c 0.46674,-0.006 0.94838,-1.05759 0.73331,-1.60059 -0.22462,-0.5671 -0.8603,-0.37898 -0.97974,0.28993 -0.20737,1.16132 -0.1782,1.31643 0.24643,1.31066 z m 3.08829,-3.97496 c 0.57026,-0.11788 0.57823,-1.43242 0.009,-1.53309 -0.29185,-0.0516 -0.42149,0.17976 -0.43452,0.77561 -0.014,0.64055 0.0904,0.82667 0.42523,0.75748 z", // 2: ANTERIOR
  "m 605.85507,201.29984 c 1.00282,-4.02156 2.64179,-5.10141 7.53752,-5.26643 3.98459,0.0625 9.29735,-3.87672 12.20302,-1.21729 2.24356,-0.0345 5.01442,-0.13588 7.23206,0.63898 3.28571,1.198 5.58155,0.93295 16.49661,-1.90439 22.11122,-3.59312 36.98237,-8.29441 60.78957,-5.12481 17.28549,4.03965 32.01436,-1.28102 45.77655,-2.15916 0.25133,0.24458 91.63042,-14.53021 91.70962,-11.86738 0.19042,6.40125 0.75301,46.99793 0.27661,53.10067 -0.19908,2.55005 -92.47982,-8.51928 -92.73797,-8.51684 -1.36544,0.0133 -13.59982,-0.60808 -19.17295,-0.97328 -29.27627,-4.77958 -61.48202,-2.20255 -86.5181,-5.18975 -5.78209,-1.64609 -12.72517,0.52845 -17.84889,-0.45152 -3.75446,-0.74555 -9.68556,-0.73129 -12.58638,0.0302 -10.11196,0.58936 -14.7643,-4.65428 -13.15724,-11.09902 z", // 3: POSTERIOR
  "m 534.34915,197.05885 c -0.58571,0.87952 -1.45866,1.76719 -1.93997,1.97258 -0.72522,0.30951 -0.66144,0.69076 0.37251,2.22611 1.9699,2.9252 0.96966,8.70042 -1.78572,10.31044 -0.66111,0.3863 -0.75489,0.86152 -0.42123,2.13403 0.75179,2.86668 0.24657,4.39987 -2.0637,6.26259 -1.5505,1.25015 -2.07462,2.02341 -1.80293,2.66003 1.05497,2.47194 -1.92807,5.62092 -5.52372,5.83103 -1.98177,0.11581 -2.17202,0.27188 -2.21439,1.81663 -0.0976,3.55913 -5.22528,4.8708 -10.44036,2.6707 -5.47958,-2.31169 -11.62209,-5.42884 -13.64082,-6.92228 -9.9684,-4.1834 -24.57259,-12.84475 -33.38878,-12.027 -4.76223,0.46262 -9.92241,-0.23775 -15.54814,-2.11029 -11.58048,-3.85465 -11.32619,-36.38841 -3.98738,-37.13509 8.07819,-0.73247 15.91938,1.289 23.42807,2.58413 13.45715,2.3217 18.93733,2.45261 28.77246,0.68739 8.38101,-1.50426 31.42741,0.0425 36.98657,2.48234 4.47268,1.96295 6.37079,11.79137 3.19753,16.55675 z m -7.71255,6.31324 c -1.80606,-0.19368 -2.3944,2.70049 -0.82214,4.04436 1.07197,0.9163 1.40792,0.57591 1.64888,-1.67084 0.19734,-1.83982 0.044,-2.28015 -0.82674,-2.37352 z m -2.56256,-17.18155 c -1.45667,0.38682 -1.69658,6.01147 -0.32252,7.56179 2.92633,3.30176 3.6858,3.28289 3.66247,-0.091 -0.0117,-1.68323 0.27277,-3.92854 0.63208,-4.98957 0.67156,-1.98306 -1.2733,-3.19794 -3.9721,-2.48124 z m 0.0304,26.90618 c -1.55086,-0.16623 -2.25154,2.82013 -0.94138,4.01213 1.37753,1.25334 1.53275,1.12565 1.81346,-1.49165 0.21688,-2.02288 0.0801,-2.41838 -0.87211,-2.52049 z m -2.65111,8.56945 c -0.95298,-0.10215 -2.19406,1.92188 -1.88957,3.08182 0.31799,1.21136 1.66016,0.98468 2.06861,-0.34935 0.70918,-2.31608 0.68798,-2.63947 -0.17904,-2.73247 z m -7.27569,7.34089 c -1.1915,0.0996 -1.53198,2.77727 -0.39732,3.12276 0.582,0.17781 0.90352,-0.26247 1.07704,-1.47384 0.18653,-1.30225 0.0195,-1.7074 -0.67998,-1.64896 z", // 4: DORSAL
  "m 322.81577,184.81543 c 0.98389,-0.2052 1.00492,0.33628 -0.0296,0.56042 -5.78737,2.22197 -11.59206,3.07485 -17.39086,4.39332 -4.96061,0.72225 0.42796,12.19285 3.86561,10.45836 0.0278,-0.0142 14.10513,-3.56135 17.08552,-4.28859 0.39025,-0.0952 1.08084,0.11516 0.39061,0.53514 -4.74425,1.53835 -11.81889,2.83687 -17.20459,4.60585 -4.07833,1.44369 1.22505,9.87316 4.52522,8.43516 l 15.97536,-4.44242 c 0.52415,-0.14578 0.92864,0.57601 0.37226,0.78423 l -16.05738,4.2876 c -3.5312,2.60068 1.26163,8.6919 4.03745,7.65384 5.29921,-1.14846 15.53327,-3.78192 15.54485,-3.78591 0.43485,-0.15247 0.57385,0.86046 0.15803,0.95186 -4.56732,1.05722 -9.57012,2.32334 -14.30894,3.40502 -1.75525,0.48476 -1.08295,2.89325 -0.20427,4.04123 3.75942,4.65216 9.54572,1.8034 14.55426,0.7917 16.61629,-2.88925 46.33267,-11.73413 68.52944,-14.51282 13.5646,-2.07964 28.03607,-9.78433 26.50951,-24.31032 -3.83658,-20.3049 -26.85473,-16.01407 -38.69265,-13.86095 -16.82201,4.07196 -32.5515,2.51802 -48.42335,-0.66038 -10.69114,-2.14095 -21.62346,-0.8133 -32.88918,0.94803 -15.48088,2.42037 -8.27178,15.44073 -4.67099,16.66295 4.49309,1.52511 14.21514,-1.76627 18.32385,-2.65334 z" // 5: PLANTAR
];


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

  // 1. Filtrar herramientas unificadas automáticamente por la copia (toolFilter)
  const currentCategoryToolsFiltered = state.activeToolIds.filter(toolId => {
      const tool = TOOLS_MAP[toolId];
      if (!tool) return false;
      
      // Ocultar herramientas de grado de pulso de la botonera (se manejan en nodos externos)
      if (['pulse_normal', 'pulse_dim', 'pulse_absent'].includes(toolId)) return false;
      
      const ULCERA_TOOLS = ['ulcer_venous', 'ulcer_arterial', 'ulcer_neuro', 'necrosis', 'infection', 'amputation'];
      
      // Filtros semánticos de la aplicación
      if (state.toolFilter === 'ssr') {
          return SSR_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'sintoma') {
          return tool.type === 'sintoma';
      } else if (state.toolFilter === 'ulcera') {
          return ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'vascular') {
          return tool.type === 'signo' && (tool.system === 'arterial' || tool.system === 'venoso') && (tool.category !== 'piel' || toolId === 'varices' || toolId === 'telangiectasia' || toolId === 'edema') && !ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'dermatologico') {
          return tool.type === 'signo' && (tool.system === 'linfatico' || tool.category === 'piel') && toolId !== 'varices' && toolId !== 'telangiectasia' && toolId !== 'edema' && !ULCERA_TOOLS.includes(toolId);
      } else if (state.toolFilter === 'otros') {
          return tool.type === 'signo' && tool.system === 'otro' && !ULCERA_TOOLS.includes(toolId);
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

const DynamicPointLayer = React.memo(({ pointData, coordinates, isPulseNode, nodeId, isSintomaMode, setHoveredElement, onIconClick, isMiniature, baseColor }) => {
    const pulseToolsToHide = ['pulse_normal', 'pulse_dim', 'pulse_absent'];
    const pulso = getArray(pointData.pulso).filter(id => !pulseToolsToHide.includes(id)).map(id => TOOLS_MAP[id]).filter(Boolean);
    
    const piel = getArray(pointData.piel).filter(id => !ZONAL_TOOLS.includes(id)).map(id => TOOLS_MAP[id]).filter(Boolean);
    const lesion = getArray(pointData.lesion).map(id => TOOLS_MAP[id]).filter(Boolean);
    const intervencion = getArray(pointData.intervencion).filter(id => id !== 'amputation').map(id => TOOLS_MAP[id]).filter(Boolean);

    const allFindings = [...pulso, ...piel, ...lesion, ...intervencion];
    if (allFindings.length === 0) return null;
    
    // REGLA CLÍNICA: En modo Síntomas (COA), los síntomas se representan EXCLUSIVAMENTE con franjas de colores sobre la anatomía.
    // No pintamos íconos encima para mantener la estética "vibrante" y "wow". (En VMP sí se verán los íconos).
    if (isSintomaMode && !nodeId.startsWith('ORI-') && !nodeId.startsWith('trans_')) return null;

    if (isMiniature) {
        return (
            <g className="pointer-events-auto cursor-pointer" 
               transform={`translate(${coordinates.x}, ${coordinates.y})`}
               onPointerEnter={(e) => setHoveredElement && setHoveredElement({ element: { nombre: allFindings.map(f => f.name).join(', ') }, e })}
               onPointerLeave={() => setHoveredElement && setHoveredElement(null)}
               onPointerDown={(e) => {
                   e.stopPropagation(); // Evitar que el path padre lo capture si se hace clic directo
                   if (onIconClick) onIconClick();
               }}
            >
                <circle 
                    cx={0} cy={0} r={4} 
                    fill={baseColor || allFindings[0]?.hex || '#fff'} 
                    stroke="rgba(0,0,0,0.5)" 
                    strokeWidth={1}
                    className="transition-transform hover:scale-150 duration-200"
                    style={{ filter: `drop-shadow(0px 2px 4px ${baseColor || allFindings[0]?.hex || 'rgba(0,0,0,0.5)'})` }}
                />
            </g>
        );
    }

    const isDorsalToe = nodeId.includes('dor_o');
    const isPlantarToe = nodeId.includes('pla_o');
    
    return (
      <g className="pointer-events-none" transform={`translate(${coordinates.x}, ${coordinates.y})`}>
          {allFindings.map((tool, idx) => {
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
              <div className="absolute top-4 right-4 z-50">
                  <button 
                      onClick={() => actions.setIsMultiSelectMode(!state.isMultiSelectMode)} 
                      className={`p-3 rounded-2xl flex items-center gap-2 backdrop-blur shadow-xl border transition-all ${
                          state.isMultiSelectMode 
                              ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400' 
                              : 'bg-black/50 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                      title="Activar Selección Múltiple Libre (Apilar Zonas)"
                  >
                      <Layers size={20} />
                      <span className="text-xs font-bold uppercase tracking-wider hidden md:block">
                          {state.isMultiSelectMode ? 'Apilando Zonas...' : 'Apilar Zonas'}
                      </span>
                  </button>
              </div>
              <ModularSvgViewer viewKey={currentDetailedView} state={state} actions={actions} THEME={THEME} DynamicPointLayer={DynamicPointLayer} MASTER_TOOLS={MASTER_TOOLS} isMobile={isTouchOrMobile} />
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
      <div className="absolute top-4 left-4 z-50 flex flex-col pointer-events-none">
          <h1 className="text-[18px] md:text-[22px] font-black leading-none tracking-tight text-white pointer-events-auto flex items-center gap-2 drop-shadow-md">
              <ActivitySquare className="w-5 h-5 md:w-6 md:h-6 text-yellow-500" />
              PhysioMap <span className="font-light text-yellow-500">Pro</span>
          </h1>
          <span className="text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold text-yellow-500 ml-7 md:ml-8 drop-shadow-md">Topografía Anatómica</span>
      </div>

      {/* Header Right: Legend Modal & Button */}
      <div className="absolute right-4 top-4 z-50 flex flex-col items-end gap-2">
          <button onClick={() => setShowLegend(!showLegend)} className={`flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full backdrop-blur-md transition-all border ${showLegend ? 'bg-white/10 text-white border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'bg-black/40 text-gray-300 border-white/5 hover:bg-black/60 hover:text-white'}`}>
              <Info size={16} className={showLegend ? 'text-yellow-400' : ''} />
              <span className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider">Leyenda</span>
          </button>

          {showLegend && (
            <div className="relative w-64 bg-[#111111]/80 backdrop-blur-3xl border border-white/5 rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-4 flex flex-col gap-3 max-h-[70vh] overflow-y-auto hide-scrollbar animate-in slide-in-from-top-4 fade-in">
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
        {isTouchOrMobile ? (
            <>
                <div className="absolute top-[83px] left-[15px] font-black uppercase tracking-[7.6px] select-none transition-all duration-700 ease-out" style={{ writingMode: 'vertical-rl', fontSize: '64px', color: THEME.yellow, opacity: leg === 'DERECHA' ? 0.08 : 0, transform: leg === 'DERECHA' ? 'rotate(180deg) translateY(0)' : 'rotate(180deg) translateY(20px)' }}>DERECHA</div>
                <div className="absolute top-[83px] left-[15px] font-black uppercase tracking-normal select-none transition-all duration-700 ease-out" style={{ writingMode: 'vertical-rl', fontSize: '64px', color: THEME.yellow, opacity: leg === 'IZQUIERDA' ? 0.08 : 0, transform: leg === 'IZQUIERDA' ? 'rotate(180deg) translateY(0)' : 'rotate(180deg) translateY(20px)' }}>IZQUIERDA</div>
            </>
        ) : (
            <>
                <div className="w-1/2 relative h-full flex items-start pt-[83px] pl-[15px]">
                    <div className="font-black uppercase tracking-[7.6px] select-none transition-all duration-700 ease-out" style={{ writingMode: 'vertical-rl', fontSize: '64px', color: THEME.yellow, opacity: 0.08, transform: 'rotate(180deg) translateY(0)' }}>DERECHA</div>
                </div>
                <div className="w-1/2 relative h-full flex items-start pt-[83px] pl-[15px]">
                    <div className="font-black uppercase tracking-normal select-none transition-all duration-700 ease-out" style={{ writingMode: 'vertical-rl', fontSize: '64px', color: THEME.yellow, opacity: 0.08, transform: 'rotate(180deg) translateY(0)' }}>IZQUIERDA</div>
                </div>
            </>
        )}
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
          {/* Botón SSR */}
          <button onClick={() => { if(state.toolFilter === 'ssr' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('ssr'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'ssr' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-yellow-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(234,179,8,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Top 10 Síntomas y Signos Relevantes">
              <Activity className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'ssr' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(234,179,8,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">SSR</span>
          </button>
          
          {/* Botón Síntomas */}
          <button onClick={() => { if(state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('sintoma'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-blue-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(59,130,246,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Todos los Síntomas">
              <Radio className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'sintoma' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(59,130,246,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Síntomas</span>
          </button>

          <div className="w-[1px] h-8 bg-white/10 mx-1"></div>

          {/* Botón Vasculares */}
          <button onClick={() => { if(state.toolFilter === 'vascular' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('vascular'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'vascular' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-red-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(239,68,68,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Signos Vasculares">
              <Droplet className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'vascular' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(239,68,68,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Vascular</span>
          </button>

          {/* Botón Dermatológicos */}
          <button onClick={() => { if(state.toolFilter === 'dermatologico' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('dermatologico'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'dermatologico' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-green-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(34,197,94,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Signos Dermatológicos">
              <Layers className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'dermatologico' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(34,197,94,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Piel</span>
          </button>

          {/* Botón Úlcera/Infección */}
          <button onClick={() => { if(state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('ulcera'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-orange-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(249,115,22,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Úlceras e Infecciones">
              <Target className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'ulcera' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(249,115,22,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Úlceras</span>
          </button>

          {/* Botón Otros */}
          <button onClick={() => { if(state.toolFilter === 'otros' && state.leftPanelMode === 'tools') actions.setLeftPanelMode('views'); else { actions.setLeftPanelMode('tools'); setToolFilter('otros'); } }} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.toolFilter === 'otros' && state.leftPanelMode === 'tools' ? 'bg-white/10 text-purple-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(168,85,247,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Otros Signos">
              <Plus className="w-5 h-5 mb-0.5" style={{ filter: state.toolFilter === 'otros' && state.leftPanelMode === 'tools' ? 'drop-shadow(0 0 8px rgba(168,85,247,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Otros</span>
          </button>

          <div className="w-[1px] h-8 bg-white/10 mx-1"></div>

          {/* Botón Cámara */}
          <button onClick={() => fileInputRef.current && fileInputRef.current.click()} className="flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all hover:bg-white/5 hover:scale-110 text-gray-400 hover:text-cyan-400" title="Cámara">
              <Camera className="w-5 h-5 mb-0.5" />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Cámara</span>
          </button>

          {/* Botón Panel Derecho */}
          <button onClick={() => actions.setIsRightSidebarOpen(!state.isRightSidebarOpen)} className={`flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full transition-all duration-300 ${state.isRightSidebarOpen ? 'bg-white/10 text-yellow-400 scale-110 shadow-[inset_0_1px_4px_rgba(255,255,255,0.2),0_4px_12px_rgba(234,179,8,0.2)]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`} title="Panel Clínico">
              <ClipboardList className="w-5 h-5 mb-0.5" style={{ filter: state.isRightSidebarOpen ? 'drop-shadow(0 0 8px rgba(234,179,8,0.8))' : 'none' }} />
              <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider">Clínico</span>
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