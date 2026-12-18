// Ledger narration: one readable line per event, confluence called out.

import { SUIT_BY_ID } from "./config.js";

export function narrateEvent(state, event) {
  const actor = event.who === "hero" ? "You play" : `${state.rival.name} plays`;
  const suit = SUIT_BY_ID[event.card.suit];
  let line = `${actor} <strong>${event.card.name}</strong> ${suit.glyph}`;
  if (event.bonus > 0) {
    line += ` — confluence ×${event.chain}, +${event.bonus}!`;
  }
  const hit = event.hits[0];
  if (hit) {
    if (event.shieldBroken) line += ` Shield broken (${event.shieldBroken}).`;
    line += hit.dealt > 0
      ? ` <strong>${hit.dealt} damage</strong>${hit.absorbed ? ` (${hit.absorbed} absorbed)` : ""}.`
      : ` Fully absorbed by shield.`;
  }
  if (event.shieldGained) line += ` Shield +${event.shieldGained}.`;
  if (event.healed !== undefined) {
    line += event.healed > 0 ? ` Restores ${event.healed} life.` : " Already at full life.";
  }
  if (event.drawn !== undefined) {
    line += event.drawn > 0 ? ` Draws ${event.drawn}.` : " Hand is full.";
  }
  return line;
}

export function narrateTurn(state) {
  if (state.active === "hero") {
    return `Round ${state.round}. <strong>${state.hero.lanterns} lanterns</strong> lit — chain one current for confluence.`;
  }
  return `${state.rival.name} studies the ledger…`;
}
