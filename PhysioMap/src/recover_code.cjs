const fs = require('fs');
const readline = require('readline');
const file = 'C:/Users/ellis/.gemini/antigravity/brain/d20e68db-4143-4448-b438-4287893fb65a/.system_generated/logs/transcript.jsonl';
const rl = readline.createInterface({ input: fs.createReadStream(file) });
let lastFileContent = null;

rl.on('line', (line) => {
    try {
        const step = JSON.parse(line);
        if (step.tool_calls) {
            for (const call of step.tool_calls) {
                if (call.response && call.response.output) {
                    if (call.response.output.includes('export default function PhysioMap') || 
                        call.response.output.includes('export default PhysioMap') ||
                        call.response.output.includes('export default function PhysioMap()')) {
                        lastFileContent = call.response.output;
                    }
                }
            }
        }
    } catch (e) {}
});

rl.on('close', () => {
    if (lastFileContent) {
        fs.writeFileSync('C:/Users/ellis/OneDrive/Escritorio/MAP_App/PhysioMap/src/PhysioMap_App_RECOVERED.jsx', lastFileContent);
        console.log('Código recuperado con éxito y guardado en PhysioMap_App_RECOVERED.jsx. Tamaño:', lastFileContent.length);
    } else {
        console.log('No se pudo encontrar el contenido. Falló la extracción.');
    }
});
