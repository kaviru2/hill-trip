import { webcrypto as c, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';

const { TRIP_PIN, TRIP_DATA } = process.env;
if (!TRIP_PIN || !TRIP_DATA) throw new Error('TRIP_PIN and TRIP_DATA must be set');
JSON.parse(TRIP_DATA);

const n = 600000, salt = randomBytes(16), iv = randomBytes(12), enc = new TextEncoder();
const base = await c.subtle.importKey('raw', enc.encode(TRIP_PIN), 'PBKDF2', false, ['deriveKey']);
const key = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = Buffer.from(await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(TRIP_DATA)));
const box = JSON.stringify({ n, salt: salt.toString('base64'), iv: iv.toString('base64'), data: data.toString('base64') });

const html = readFileSync('template.html', 'utf8');
if (!html.includes('/*PAYLOAD*/null')) throw new Error('payload marker missing');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html.replace('/*PAYLOAD*/null', () => box));
for (const d of ['vendor', 'photos']) cpSync(d, 'dist/' + d, { recursive: true });
console.log('built dist/index.html');
