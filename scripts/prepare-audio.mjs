import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(scriptDir, '../src/client/assets/number_reveal.mp3.b64');
const outputPath = resolve(scriptDir, '../src/client/assets/number_reveal.mp3');

const encoded = readFileSync(sourcePath, 'utf8').trim();
if (!encoded || encoded.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
  throw new Error('Bundled number-reveal audio source is missing or invalid.');
}

const audio = Buffer.from(encoded, 'base64');
if (audio.length !== 24416 || audio.subarray(0, 3).toString('ascii') !== 'ID3') {
  throw new Error(`Bundled number-reveal audio failed validation (decoded ${audio.length} bytes).`);
}

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, audio);
console.log(`Prepared number-reveal audio (${audio.length.toLocaleString()} bytes).`);
