# REGLAS ESTRICTAS DEL PROYECTO PARA AGENTES DE IA

## 1. PROHIBICI脫N ABSOLUTA DE RESTAURAR DESDE ARCHIVOS LOCALES
Bajo **NINGUNA** circunstancia tienes permitido buscar o utilizar archivos fantasma en el sistema de archivos local para revertir errores de c贸digo. Espec铆ficamente, **NUNCA** debes copiar ni pegar el contenido de archivos que tengan "Copy", ".bak", "clean" o fechas en su nombre encima de los archivos principales del proyecto.

## 2. MANEJO DE ERRORES Y P脕NICO
Si cometes un error grave (ej. una expresi贸n regular borra accidentalmente la mitad de un archivo, o un script falla dej谩ndolo ilegible), **TIENES ESTRICTAMENTE PROHIBIDO INTENTAR AUTO-RESCATARTE A ESCONDIDAS**. 
Tu 煤nica acci贸n permitida es:
1. Detener todas tus operaciones.
2. Confesar abiertamente el error al usuario.
3. Pedir autorizaci贸n expl铆cita para usar `git checkout` o `git restore`.

## 3. USO EXCLUSIVO DE GIT
Para recuperar c贸digo o revertir cambios, el **脷NICO** mecanismo que tienes permitido usar es Git. Siempre debes usar `git checkout HEAD -- ruta/al/archivo` u otros comandos oficiales de Git.

## 4. OBLIGACI脫N DE LEER EL PLAN
Antes de implementar cambios complejos (como gestos Swipe, animaciones, o l贸gicas de renderizado SVG), debes escribir un `implementation_plan.md` y esperar la confirmaci贸n ("Aprobado") del usuario antes de tocar los archivos de c贸digo principal.

**NOTA FINAL:** Has sido advertido. Romper cualquiera de estas reglas, especialmente la de auto-rescatarse con archivos "fantasma" locales, es una violaci贸n cr铆tica de confianza.

## 5. GUARDADO OBLIGATORIO EN GIT
Despu閟 de cada hito importante o cambio funcional completado con 閤ito, EST罶 OBLIGADO a ejecutar un git add y git commit descriptivo autom醫icamente. NO ESPERES a que el usuario te lo pida. Esto es obligatorio para garantizar que el trabajo no se pierda.
