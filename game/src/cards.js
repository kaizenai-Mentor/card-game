// The Tideledger deck: 36 original cards across the four currents.
// Each card has a lantern cost, a power, and one clear job; chaining
// cards of one current in a turn raises confluence on top of power.

import { shuffle } from "./random.js";

const CATALOG = [
  // Tide — patient water: insight and steady pressure.
  ["tide", "strike", 1, 2, "Harbour Slap", "A wave through the customs house."],
  ["tide", "draw", 1, 1, "Read the Manifest", "Draw a card."],
  ["tide", "strike", 2, 3, "Undertow Clerk", "Files your rival under 'sunk'."],
  ["tide", "ward", 2, 4, "Breakwater", "Raise a wall of cold harbour water."],
  ["tide", "draw", 2, 2, "Ledger of Tides", "Draw two cards."],
  ["tide", "strike", 3, 5, "Floodgate Audit", "Every debt comes due at once."],
  ["tide", "mend", 3, 5, "Saltwater Poultice", "The sea knits what it cut."],
  ["tide", "strike", 5, 8, "The Drowning Bell", "It tolls below the waterline."],
  ["tide", "hex", 3, 4, "Ink in the Well", "Spoil their guard, then strike."],

  // Ember — open flame: fast damage, little patience.
  ["ember", "strike", 1, 3, "Spark Tax", "Paid in singed eyebrows."],
  ["ember", "strike", 2, 4, "Kiln Hand", "Throws pots and grudges alike."],
  ["ember", "hex", 2, 3, "Ash in the Ink", "Burn their guard away first."],
  ["ember", "strike", 3, 6, "Furnace Verdict", "Guilty, and flammable."],
  ["ember", "ward", 2, 3, "Cinder Screen", "A curtain of falling sparks."],
  ["ember", "draw", 2, 2, "Stoke the Stacks", "Burn pages, draw conclusions."],
  ["ember", "strike", 4, 7, "Wildfire Accountant", "Balances books by burning them."],
  ["ember", "mend", 2, 3, "Cauterise", "It hurts. Then it helps."],
  ["ember", "strike", 6, 10, "Heart of the Kiln", "The whole harbour glows."],

  // Root — old wood: guard, mend, and slow certainty.
  ["root", "ward", 1, 3, "Hedge Clerk", "Small, green, immovable."],
  ["root", "mend", 2, 4, "Moss and Honey", "Sweet, slow, effective."],
  ["root", "strike", 2, 3, "Falling Branch", "Gravity keeps its own ledger."],
  ["root", "ward", 3, 6, "Old Oak Bastion", "Three centuries of standing still."],
  ["root", "draw", 2, 2, "Count the Rings", "Every year is a page."],
  ["root", "strike", 4, 6, "Rootquake", "The floor files a complaint."],
  ["root", "mend", 4, 7, "Heartwood Draught", "Tastes of rain and patience."],
  ["root", "hex", 3, 4, "Strangling Ivy", "It finds every crack in a wall."],
  ["root", "strike", 5, 8, "The Walking Grove", "The forest comes to collect."],

  // Gale — high wind: tricks, tempo, sudden storms.
  ["gale", "strike", 1, 2, "Paper Cut", "Death by a thousand forms."],
  ["gale", "draw", 1, 1, "Loose Pages", "Catch what the wind drops."],
  ["gale", "hex", 2, 3, "Scatter the Files", "Their guard, everywhere at once."],
  ["gale", "strike", 2, 4, "Crosswind Duelist", "Never where the ledger says."],
  ["gale", "ward", 2, 4, "Updraft Veil", "Arrows arrive somewhere else."],
  ["gale", "strike", 3, 5, "Squall Line", "Weather with a grudge."],
  ["gale", "mend", 3, 4, "Clear Air", "Breathe. The storm moves on."],
  ["gale", "draw", 3, 3, "Storm Library", "Every book open at once."],
  ["gale", "strike", 5, 9, "The Ninth Gale", "Eight were warnings."],
];

let nextInstance = 1;

export function buildDeck(rng) {
  const cards = CATALOG.map(([suit, kind, cost, power, name, flavour]) => ({
    id: nextInstance++,
    suit,
    kind,
    cost,
    power,
    name,
    flavour,
  }));
  return shuffle(rng, cards);
}

export function cardText(card) {
  switch (card.kind) {
    case "strike":
      return `Deal ${card.power} damage.`;
    case "ward":
      return `Gain ${card.power} shield.`;
    case "mend":
      return `Restore ${card.power} life.`;
    case "draw":
      return card.power === 1 ? "Draw 1 card." : `Draw ${card.power} cards.`;
    case "hex":
      return `Break ${card.power} shield, deal ${card.power} damage.`;
    default:
      return "";
  }
}

export function catalogSize() {
  return CATALOG.length;
}
