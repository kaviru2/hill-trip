// Usage: TRIP_PIN=... node check.mjs [url]   Confirms the right PIN opens the page and a wrong one does not.
import { webcrypto as c } from 'node:crypto';
import { readFileSync } from 'node:fs';

const url = process.argv[2];
const html = url ? await (await fetch(url, { cache: 'no-store' })).text() : readFileSync('dist/index.html', 'utf8');
const box = JSON.parse(html.match(/const BOX = (\{.*?\});/)[1]);
const b = s => Buffer.from(s, 'base64');
async function open(pin) {
  const base = await c.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b(box.salt), iterations: box.n }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return JSON.parse(new TextDecoder().decode(await c.subtle.decrypt({ name: 'AES-GCM', iv: b(box.iv) }, key, b(box.data))));
}
const d = await open(process.env.TRIP_PIN);
console.log('right PIN opens:', d.tabs.map(t => `${t.name}(${t.cards.length})`).join(' '));
let refused = false;
try { await open(process.env.TRIP_PIN + '0'); } catch { refused = true; }
if (!refused) throw new Error('wrong PIN opened the page');
console.log('wrong PIN refused');
for (const word of [d.title, d.tabs[0].cards[0].title]) if (html.includes(word)) throw new Error('plaintext leaked: ' + word);
console.log('no plaintext trip details in page');
