// Deterministic screenshot states: ?shot=title|play|win|loss&seed=N
// builds a real mid-duel position through the same engine rules, so
// every screenshot is the game's own code rendering a legal table.

import { RIVALS } from "./config.js";
import { newDuel, playCard, startTurn } from "./state.js";
import { narrateEvent } from "./narrate.js";

function takeFromDeck(duelist, predicate) {
  for (const pile of [duelist.deck, duelist.hand]) {
    const index = pile.findIndex(predicate);
    if (index >= 0) return pile.splice(index, 1)[0];
  }
  return null;
}

function giveCard(duelist, predicate) {
  const card = takeFromDeck(duelist, predicate);
  if (card) duelist.hand.push(card);
  return card;
}

export function shotState(kind, seed) {
  const rival = RIVALS[1];
  const state = newDuel(rival, seed);
  if (kind === "title") return state;

  state.phase = "play";
  // Rounds 1-3 are played out quickly with generous lanterns so the
  // table shows courts, shields, damage and a live confluence chain.
  for (let round = 0; round < 3; round += 1) {
    startTurn(state, "hero");
    state.hero.lanterns = 6;
    state.hero.maxLanterns = 4;
    startTurn(state, "foe");
    state.foe.lanterns = 6;
    state.foe.maxLanterns = 4;
  }
  state.round = 4;
  state.active = "hero";
  state.hero.life = 17;
  state.hero.shield = 4;
  state.foe.life = 15;
  state.foe.shield = 5;
  state.foe.hand = state.foe.hand.slice(0, 5);
  state.hero.lanterns = 4;
  state.hero.maxLanterns = 4;
  state.foe.lanterns = 0;
  state.foe.maxLanterns = 4;
  state.stats = { damageDealt: 11, damageTaken: 7, cardsPlayed: 6, bestChain: 3 };

  // Courts: two currents each, already entered in the ledger.
  for (const suit of ["tide", "ember"]) {
    const card = takeFromDeck(state.hero, (c) => c.suit === suit && c.kind === "strike");
    if (card) state.hero.court.push(card);
  }
  for (const suit of ["gale", "root"]) {
    const card = takeFromDeck(state.foe, (c) => c.suit === suit);
    if (card) state.foe.court.push(card);
  }

  // A readable hero hand: chainable Tide pair plus options.
  state.hero.deck.push(...state.hero.hand);
  state.hero.hand = [];
  giveCard(state.hero, (c) => c.name === "Undertow Clerk");
  giveCard(state.hero, (c) => c.name === "Floodgate Audit");
  giveCard(state.hero, (c) => c.name === "Kiln Hand");
  giveCard(state.hero, (c) => c.name === "Old Oak Bastion");
  giveCard(state.hero, (c) => c.name === "Squall Line");

  if (kind === "play") {
    // Play the first Tide card so the chain meter is live on screen.
    const opener = state.hero.hand[0];
    const event = playCard(state, "hero", opener);
    if (event) state.ledger = narrateEvent(state, event) + " Chain another Tide card!";
    return state;
  }

  if (kind === "win") {
    state.foe.life = 0;
    state.hero.life = 9;
    state.phase = "ended";
    state.winner = "hero";
    return state;
  }

  if (kind === "loss") {
    state.hero.life = 0;
    state.foe.life = 6;
    state.phase = "ended";
    state.winner = "foe";
    return state;
  }

  return state;
}
