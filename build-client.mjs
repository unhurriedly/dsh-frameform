import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const local = name => new URL(name, import.meta.url);
const html = await readFile(local('studio/index.html'));
const data = JSON.stringify(html.toString('utf8'));
const revision = createHash('sha256').update(html).digest('hex');
const code = `// Generated from studio/index.html (SHA-256 ${revision}).\nwindow.__ModuleLoader__.load({id:'dsh-frameform',chunk:'client.studio.js',factory(){return {html:${data}}}});\n`;
await writeFile(local('client.studio.js'), code);
// The DSH chunk URL inherits the entry revision; stamp changes in its bytes.
const entry = await readFile(local('client.js'), 'utf8');
const marker = /^\/\/ Studio SHA-256: (?:pending|[a-f0-9]{64})$/m;
if (!marker.test(entry)) throw new Error('Missing client entry revision marker');
const stamped = entry.replace(marker, `// Studio SHA-256: ${revision}`);
if (entry !== stamped) await writeFile(local('client.js'), stamped);
console.log(`Studio: ${html.length} bytes; SHA-256 ${revision}`);
