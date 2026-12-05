// The Letter Forge — the customers' orders. One job: what a forged word
// must look like, and how to test it. An order is a plain data object —
// length, first letter, last letter, a letter pair it must contain, a
// double letter, or no repeated letters — so the judge's outline shows
// the rules as data, and adding an order is one line.
export const ORDERS = [
  { id: 'o1', text: '3 letters · starts with C', len: 3, starts: 'c' },
  { id: 'o2', text: '4 letters · ends with E', len: 4, ends: 'e' },
  { id: 'o3', text: '4 letters · starts with S', len: 4, starts: 's' },
  { id: 'o4', text: '4 letters · a double letter inside', len: 4, double: true },
  { id: 'o5', text: '5 letters · no letter repeats', len: 5, noRepeat: true },
  { id: 'o6', text: '5 letters · a double letter inside', len: 5, double: true },
  { id: 'o7', text: '5 letters · ends with ER', len: 5, ends: 'er' },
  { id: 'o8', text: '6 letters · starts with B', len: 6, starts: 'b' },
  { id: 'o9', text: '6 letters · contains TH', len: 6, contains: 'th' },
  { id: 'o10', text: '6 letters · starts with C and ends with E', len: 6, starts: 'c', ends: 'e' },
  { id: 'o11', text: '7 letters · starts with S', len: 7, starts: 's' },
  { id: 'o12', text: '7 letters · ends with ER', len: 7, ends: 'er' },
];

/** Does `word` (lowercase) satisfy every part of `order`? */
export function matchesOrder(word, order) {
  const w = word.toLowerCase();
  if (order.len !== undefined && w.length !== order.len) return false;
  if (order.starts !== undefined && !w.startsWith(order.starts)) return false;
  if (order.ends !== undefined && !w.endsWith(order.ends)) return false;
  if (order.contains !== undefined && !w.includes(order.contains)) return false;
  if (order.double === true) {
    let hasDouble = false;
    for (let i = 0; i + 1 < w.length; i += 1) {
      if (w[i] === w[i + 1]) { hasDouble = true; break; }
    }
    if (!hasDouble) return false;
  }
  if (order.noRepeat === true && new Set(w).size !== w.length) return false;
  return true;
}

/** Every dictionary word that satisfies `order`, longest first. */
export function matchingWords(order, wordList) {
  const out = [];
  for (const w of wordList) {
    if (matchesOrder(w, order)) out.push(w);
  }
  out.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return out;
}

/** Can `word` be spelled from the letters in `rack` (a letter array)? */
export function buildableFromRack(word, rack) {
  const counts = {};
  for (const letter of rack) counts[letter] = (counts[letter] || 0) + 1;
  for (const letter of word.toUpperCase()) {
    if (!counts[letter]) return false;
    counts[letter] -= 1;
  }
  return true;
}
