@echo off
title Servidor de Desarrollo - PhysioMap
echo ===================================================
echo Iniciando Servidor Local de PhysioMap...
echo Directorio: C:\Users\ellis\OneDrive\Escritorio\MAP_App\PhysioMap
echo ===================================================
cd /d "C:\Users\ellis\OneDrive\Escritorio\MAP_App\PhysioMap"
if exist node_modules (
    echo Iniciando npm run dev...
    start http://localhost:5173
    npm run dev
) else (
    echo ALERTA: No se encontro node_modules. Instalando dependencias...
    npm install && (
        start http://localhost:5173
        npm run dev
    )
)
pause
