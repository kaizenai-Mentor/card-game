// Tideledger tuning: the four currents, the rivals, the table limits.

export const SUITS = [
  { id: "tide", name: "Tide", glyph: "●", color: "#3fa7d6", deep: "#1d6f96" },
  { id: "ember", name: "Ember", glyph: "▲", color: "#e76f51", deep: "#b04a2e" },
  { id: "root", name: "Root", glyph: "◆", color: "#7fb069", deep: "#4e7d3a" },
  { id: "gale", name: "Gale", glyph: "✦", color: "#9b7ede", deep: "#6d4fb8" },
];

export const SUIT_BY_ID = Object.fromEntries(SUITS.map((suit) => [suit.id, suit]));

export const RIVALS = [
  {
    id: "apprentice",
    name: "Pell the Apprentice",
    glyph: "⚓",
    life: 20,
    skill: 0.35,
    desc: "Still learning the ledger. Plays the first card that fits and rarely chains a current.",
  },
  {
    id: "keeper",
    name: "Maren the Keeper",
    glyph: "♜",
    life: 26,
    skill: 0.7,
    desc: "Keeps the harbour books. Chains currents for confluence and guards when hurt.",
  },
  {
    id: "stormwarden",
    name: "The Stormwarden",
    glyph: "♞",
    life: 32,
    skill: 1,
    desc: "Audits in a gale. Plans every lantern, hunts lethal, and never wastes a chain.",
  },
];

export const TABLE = {
  heroLife: 24,
  openingHand: 5,
  handLimit: 7,
  maxLanterns: 6,
  courtLimit: 5,
  confluenceStep: 2,
  fatigueStart: 1,
};

export const KIND_LABELS = {
  strike: "STRIKE",
  ward: "WARD",
  mend: "MEND",
  draw: "INSIGHT",
  hex: "HEX",
};
