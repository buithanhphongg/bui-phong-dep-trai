export interface Card {
  id: string;
  group: string;
  prompt: string;
  points: string[];
  source: string;
  value?: number;
  unit?: 'g' | 'ml' | '%' | 'năm';
}
export interface Bank {
  cards: Card[];
  checks: { group: string; prompt: string; note: string }[];
  table: { label: string; values: number[] }[];
}
export interface Envelope { rounds: number; salt: string; iv: string; data: string }

function bytes(encoded: string) {
  return Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
}
export async function unlock(pin: string, file: Envelope): Promise<Bank> {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: bytes(file.salt), iterations: file.rounds, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
  );
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(file.iv) }, key, bytes(file.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

export function matchesValue(card: Card, answer: string) {
  const text = answer.trim().toLowerCase();
  const match = /^(\d+(?:[.,]\d+)?)\s*(.*)$/u.exec(card.unit === 'năm' ? text.replace(/^năm\s+/u, '') : text);
  if (!match || card.value === undefined || !card.unit) return false;
  const units = { g: ['g', 'gr', 'gam', 'gram'], ml: ['ml', 'mililit'], '%': ['%', 'phần trăm'], 'năm': ['năm'] };
  return Number(match[1].replace(',', '.')) === card.value && (!match[2] || units[card.unit].includes(match[2]));
}

export function makeRound(cards: Card[], progress: Record<string, { isCorrect: boolean }>, limit: number) {
  const mixed = [...cards];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  const rank = (card: Card) => progress[card.id] === undefined ? 1 : progress[card.id].isCorrect ? 2 : 0;
  return mixed.sort((a, b) => rank(a) - rank(b)).slice(0, limit);
}
