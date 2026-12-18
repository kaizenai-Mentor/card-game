// The duel engine: pure state transitions, no DOM. Rendering and the
// rival AI both read this state; every rule lives here exactly once.

import { TABLE } from "./config.js";
import { buildDeck } from "./cards.js";
import { makeRng } from "./random.js";

function makeDuelist(name, life, rng) {
  return {
    name,
    life,
    maxLife: life,
    shield: 0,
    lanterns: 0,
    maxLanterns: 0,
    deck: buildDeck(rng),
    hand: [],
    court: [],
    fatigue: TABLE.fatigueStart,
  };
}

export function newDuel(rival, seed) {
  const rng = makeRng(seed);
  const state = {
    rival,
    seed,
    rng,
    hero: makeDuelist("You", TABLE.heroLife, rng),
    foe: makeDuelist(rival.name, rival.life, rng),
    round: 0,
    active: "hero",
    phase: "title",
    chainSuit: null,
    chainLength: 0,
    ledger: "The ledger is open. Play a card.",
    stats: { damageDealt: 0, damageTaken: 0, cardsPlayed: 0, bestChain: 0 },
    winner: null,
  };
  drawCards(state, state.hero, TABLE.openingHand);
  drawCards(state, state.foe, TABLE.openingHand);
  return state;
}

export function drawCards(state, duelist, count) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (duelist.hand.length >= TABLE.handLimit) break;
    const card = duelist.deck.pop();
    if (!card) {
      const bite = duelist.fatigue;
      duelist.fatigue += 1;
      applyDamage(state, duelist, bite, "fatigue");
      continue;
    }
    duelist.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

export function startTurn(state, who) {
  const duelist = state[who];
  state.active = who;
  state.chainSuit = null;
  state.chainLength = 0;
  if (who === "hero") state.round += 1;
  duelist.maxLanterns = Math.min(TABLE.maxLanterns, duelist.maxLanterns + 1);
  duelist.lanterns = duelist.maxLanterns;
  if (state.round > 1 || who === "foe") drawCards(state, duelist, 1);
  checkEnd(state);
}

export function confluenceBonus(state, card) {
  if (state.chainSuit === card.suit && state.chainLength > 0) {
    return TABLE.confluenceStep * state.chainLength;
  }
  return 0;
}

export function canPlay(state, who, card) {
  return (
    state.phase === "play" &&
    state.active === who &&
    card.cost <= state[who].lanterns &&
    state[who].hand.includes(card)
  );
}

function applyDamage(state, target, amount, source) {
  let remaining = amount;
  const absorbed = Math.min(target.shield, remaining);
  target.shield -= absorbed;
  remaining -= absorbed;
  target.life -= remaining;
  if (target === state.foe) state.stats.damageDealt += remaining;
  if (target === state.hero) state.stats.damageTaken += remaining;
  return { absorbed, dealt: remaining, source };
}

// Plays a card for `who`; returns an event describing what happened so
// the renderer can animate and narrate it. Null when illegal.
export function playCard(state, who, card) {
  if (!canPlay(state, who, card)) return null;
  const me = state[who];
  const foe = who === "hero" ? state.foe : state.hero;
  me.lanterns -= card.cost;
  me.hand.splice(me.hand.indexOf(card), 1);

  const bonus = confluenceBonus(state, card);
  if (state.chainSuit === card.suit) state.chainLength += 1;
  else {
    state.chainSuit = card.suit;
    state.chainLength = 1;
  }
  if (who === "hero") {
    state.stats.cardsPlayed += 1;
    state.stats.bestChain = Math.max(state.stats.bestChain, state.chainLength);
  }

  const power = card.power + bonus;
  const event = { who, card, bonus, chain: state.chainLength, power, hits: [] };

  switch (card.kind) {
    case "strike":
      event.hits.push(applyDamage(state, foe, power, "strike"));
      break;
    case "hex": {
      const broken = Math.min(foe.shield, power);
      foe.shield -= broken;
      event.shieldBroken = broken;
      event.hits.push(applyDamage(state, foe, power, "hex"));
      break;
    }
    case "ward":
      me.shield += power;
      event.shieldGained = power;
      break;
    case "mend": {
      const before = me.life;
      me.life = Math.min(me.maxLife, me.life + power);
      event.healed = me.life - before;
      break;
    }
    case "draw":
      event.drawn = drawCards(state, me, card.power + (bonus > 0 ? 1 : 0)).length;
      break;
    default:
      break;
  }

  me.court.push(card);
  if (me.court.length > TABLE.courtLimit) me.court.shift();
  checkEnd(state);
  return event;
}

export function checkEnd(state) {
  if (state.phase === "ended") return state.winner;
  if (state.foe.life <= 0 && state.hero.life > 0) state.winner = "hero";
  else if (state.hero.life <= 0) state.winner = "foe";
  if (state.winner) state.phase = "ended";
  return state.winner;
}

export function playableCards(state, who) {
  return state[who].hand.filter((card) => canPlay(state, who, card));
}
