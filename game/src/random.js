// Deterministic seeded randomness: the same seed deals the same duel,
// which keeps screenshot states and play-tests reproducible.

export function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffle(rng, items) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function seedFromQuery() {
  const params = new URLSearchParams(location.search);
  const raw = Number.parseInt(params.get("seed") || "", 10);
  if (Number.isFinite(raw) && raw > 0) return raw;
  return Math.floor(Math.random() * 1_000_000_000) + 1;
}
