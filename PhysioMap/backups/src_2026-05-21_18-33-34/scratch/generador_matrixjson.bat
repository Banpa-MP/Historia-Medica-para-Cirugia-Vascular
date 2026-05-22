@echo off
echo ==========================================
echo   INSTALANDO DEPENDENCIAS DEL COMPILADOR
echo ==========================================
call npm install xmldom svgpath --no-save
echo.
echo ==========================================
echo   EJECUTANDO EL MOTOR DE GENERACION
echo ==========================================
node generador_matrixjson.cjs
echo.
echo Listo! MapasMatrix.json ha sido generado con exito.
pause
