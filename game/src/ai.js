// The rival's judgement: score every playable card, favour confluence
// chains and lethal, guard when hurt. Skill blends best play with noise,
// so Pell blunders, Maren competes, and the Stormwarden calculates.

import { confluenceBonus, playableCards } from "./state.js";

function scoreCard(state, card) {
  const foe = state.foe;
  const hero = state.hero;
  const bonus = confluenceBonus(state, card);
  const power = card.power + bonus;
  let score = power * 1.6 - card.cost * 0.55 + bonus * 1.9;

  switch (card.kind) {
    case "strike":
      score += power >= hero.life + hero.shield ? 100 : power * 0.7;
      break;
    case "hex":
      score += hero.shield > 0 ? 3.2 : 0.4;
      score += power >= hero.life + hero.shield ? 100 : power * 0.6;
      break;
    case "ward":
      score += foe.life <= foe.maxLife * 0.45 ? 3.4 : 0.6;
      score -= foe.shield > 7 ? 2.4 : 0;
      break;
    case "mend": {
      const missing = foe.maxLife - foe.life;
      score += missing >= power ? 2.6 : missing * 0.35 - 1.6;
      break;
    }
    case "draw":
      score += foe.hand.length <= 3 ? 2.8 : 0.8;
      break;
    default:
      break;
  }

  // Holding a same-current card for next turn's chain is worth a little,
  // unless the lanterns would otherwise go to waste.
  const chainMates = foe.hand.filter(
    (other) => other !== card && other.suit === card.suit,
  ).length;
  if (state.chainSuit === null && chainMates > 0) score += 0.7;
  return score;
}

export function chooseRivalCard(state) {
  const options = playableCards(state, "foe");
  if (options.length === 0) return null;
  const skill = state.rival.skill;
  const scored = options
    .map((card) => ({ card, score: scoreCard(state, card) }))
    .sort((a, b) => b.score - a.score);

  // A rival who cannot finish the hero and holds only weak mend/ward
  // cards while healthy keeps them for a worse round.
  const best = scored[0];
  const heroHealthy = state.hero.life > 8;
  if (
    heroHealthy &&
    state.foe.life > state.foe.maxLife * 0.7 &&
    (best.card.kind === "mend" || best.card.kind === "ward") &&
    best.score < 2 &&
    state.rng() < skill
  ) {
    return null;
  }

  if (state.rng() < skill) return best.card;
  const pool = scored.slice(0, Math.min(3, scored.length));
  return pool[Math.floor(state.rng() * pool.length)].card;
}
