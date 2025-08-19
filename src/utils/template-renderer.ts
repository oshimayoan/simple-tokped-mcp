import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function renderTemplate(port: string | number): string {
  const templatesDir = join(__dirname, '..', 'templates');
  const partialsDir = join(templatesDir, 'partials');
  
  // Read main template
  const mainTemplate = readFileSync(join(templatesDir, 'index.html'), 'utf-8');
  
  // Read partials
  const head = readFileSync(join(partialsDir, 'head.html'), 'utf-8');
  const header = readFileSync(join(partialsDir, 'header.html'), 'utf-8');
  const serverInfo = readFileSync(join(partialsDir, 'server-info.html'), 'utf-8');
  const toolsInfo = readFileSync(join(partialsDir, 'tools-info.html'), 'utf-8');
  const setupInstructions = readFileSync(join(partialsDir, 'setup-instructions.html'), 'utf-8');
  
  // Replace placeholders
  return mainTemplate
    .replace('{{HEAD}}', head)
    .replace('{{HEADER}}', header)
    .replace('{{SERVER_INFO}}', serverInfo)
    .replace('{{TOOLS_INFO}}', toolsInfo)
    .replace('{{SETUP_INSTRUCTIONS}}', setupInstructions)
    .replace(/{{PORT}}/g, port.toString());
}