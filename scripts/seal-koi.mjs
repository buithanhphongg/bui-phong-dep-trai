// Run locally: node scripts/seal-koi.mjs <private-bank.json>
// Supply the six-digit PIN on stdin. Keep source notes outside the repository.
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';

const pin = readFileSync(0, 'utf8').trim();
if (!/^\d{6}$/.test(pin)) throw new Error('Expected a six-digit PIN on stdin.');
const plain = readFileSync(process.argv[2]);
const { cards, checks, table } = JSON.parse(plain);
if (!cards?.length || !checks || !table) throw new Error('Invalid study bank.');
for (const card of cards) {
  const options = card.options;
  if (!Array.isArray(options) || options.length !== 4 ||
    options.some(option => typeof option !== 'string' || !option.trim()) ||
    new Set(options.map(option => option.trim().toLowerCase())).size !== 4) {
    throw new Error(`Expected four distinct choices for ${card.id}.`);
  }
}
const salt = randomBytes(16);
const iv = randomBytes(12);
const rounds = 600000;
const key = pbkdf2Sync(pin, salt, rounds, 32, 'sha256');
const cipher = createCipheriv('aes-256-gcm', key, iv);
const bytes = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]);
writeFileSync(new URL('../src/features/koi/bank.enc.json', import.meta.url), JSON.stringify({
  rounds, salt: salt.toString('base64'), iv: iv.toString('base64'), data: bytes.toString('base64')
}) + '\n');
