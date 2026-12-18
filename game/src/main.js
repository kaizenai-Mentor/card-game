// Tideledger entry point: screens, turn flow, input, rival pacing.

import { RIVALS, SUITS } from "./config.js";
import { seedFromQuery } from "./random.js";
import { newDuel, playCard, startTurn } from "./state.js";
import { chooseRivalCard } from "./ai.js";
import { narrateEvent, narrateTurn } from "./narrate.js";
import { floatText, renderTable, shakePanel } from "./render.js";
import { paintBackdrop, sizeBackdrop } from "./backdrop.js";
import { shotState } from "./shots.js";
import { isMuted, sfx, toggleMute } from "./audio.js";

const el = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let rival = RIVALS[1];
let state = null;
let busy = false;
let focusedIndex = -1;

function show(screenId) {
  for (const id of ["title-screen", "table-screen", "end-screen"]) {
    el(id).classList.toggle("hidden", id !== screenId);
  }
}

function buildTitle() {
  el("title-suits").innerHTML = SUITS.map((suit) =>
    `<span class="suit-chip"><span class="glyph" style="background:${suit.color}">${suit.glyph}</span>${suit.name}</span>`,
  ).join("");
  const row = el("rival-row");
  row.replaceChildren(...RIVALS.map((candidate) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rival-card" + (candidate === rival ? " selected" : "");
    button.innerHTML = `
      <div class="rival-name">${candidate.glyph} ${candidate.name}</div>
      <div class="rival-desc">${candidate.desc}</div>
      <div class="rival-life">♥ ${candidate.life} life</div>`;
    button.addEventListener("click", () => {
      rival = candidate;
      sfx.unlock();
      sfx.turn();
      buildTitle();
    });
    return button;
  }));
}

function announceEvent(event) {
  state.ledger = narrateEvent(state, event);
  const hit = event.hits[0];
  if (hit && hit.dealt > 0) {
    const targetIsFoe = event.who === "hero";
    floatText(`-${hit.dealt}`, 0.5, targetIsFoe ? 0.16 : 0.82, targetIsFoe ? "#ffb703" : "#ff7b6b");
    shakePanel(targetIsFoe ? "foe" : "hero");
    sfx.hit(hit.dealt >= 7);
  }
  if (event.shieldGained) sfx.ward();
  if (event.healed) sfx.mend();
  if (event.drawn) sfx.draw();
  sfx.play(event.chain);
}

function finishIfEnded() {
  if (state.phase !== "ended") return false;
  busy = false;
  setTimeout(() => showEnd(), 900);
  return true;
}

function heroPlays(card) {
  if (busy || !state || state.active !== "hero") return;
  const event = playCard(state, "hero", card);
  if (!event) return;
  announceEvent(event);
  focusedIndex = -1;
  renderTable(state);
  finishIfEnded();
}

function endHeroTurn() {
  if (busy || !state || state.phase !== "play" || state.active !== "hero") return;
  busy = true;
  sfx.turn();
  startTurn(state, "foe");
  state.ledger = narrateTurn(state);
  renderTable(state);
  if (finishIfEnded()) return;
  setTimeout(rivalStep, 750);
}

function rivalStep() {
  if (!state || state.phase !== "play") return;
  const card = chooseRivalCard(state);
  if (!card) {
    startTurn(state, "hero");
    state.ledger = narrateTurn(state);
    busy = false;
    sfx.deal();
    renderTable(state);
    finishIfEnded();
    return;
  }
  const event = playCard(state, "foe", card);
  if (event) announceEvent(event);
  renderTable(state);
  if (finishIfEnded()) return;
  setTimeout(rivalStep, 950);
}

function beginDuel() {
  sfx.unlock();
  state = newDuel(rival, seedFromQuery());
  state.phase = "play";
  busy = false;
  focusedIndex = -1;
  startTurn(state, "hero");
  state.ledger = `${rival.name} opens the ledger. ${narrateTurn(state)}`;
  show("table-screen");
  const dealt = new Set(state.hero.hand.map((card) => card.id));
  renderTable(state, { dealtIds: dealt });
  sfx.deal();
}

function showEnd() {
  const won = state.winner === "hero";
  el("end-eyebrow").textContent = won ? "THE LEDGER BALANCES IN YOUR FAVOUR" : "THE LEDGER IS CLOSED AGAINST YOU";
  el("end-title").textContent = won ? "Victory" : "Defeat";
  el("end-text").textContent = won
    ? `${state.rival.name}'s account is settled. The harbour lanterns burn a little brighter, and your name is entered in gold.`
    : `${state.rival.name} writes the final line. The tide takes your cards, but the ledger always opens again.`;
  const stats = [
    [state.round, "ROUNDS"],
    [state.stats.damageDealt, "DAMAGE DEALT"],
    [`×${state.stats.bestChain}`, "BEST CHAIN"],
    [state.stats.cardsPlayed, "CARDS PLAYED"],
  ];
  el("end-stats").innerHTML = stats.map(([value, label]) =>
    `<div class="end-stat"><div class="value">${value}</div><div class="label">${label}</div></div>`,
  ).join("");
  show("end-screen");
  if (won) sfx.win();
  else sfx.lose();
}

function wireInput() {
  el("start-button").addEventListener("click", beginDuel);
  el("rematch-button").addEventListener("click", beginDuel);
  el("change-rival-button").addEventListener("click", () => { buildTitle(); show("title-screen"); });
  el("end-turn-button").addEventListener("click", endHeroTurn);
  el("quit-button").addEventListener("click", () => {
    if (!state || state.phase !== "play") return;
    state.phase = "ended";
    state.winner = "foe";
    showEnd();
  });
  el("mute-button").addEventListener("click", () => {
    el("mute-button").textContent = toggleMute() ? "Sound off" : "Sound on";
  });
  el("hero-hand").addEventListener("click", (click) => {
    const node = click.target.closest(".card");
    if (!node || !state) return;
    const card = state.hero.hand.find((c) => c.id === Number(node.dataset.cardId));
    if (card) heroPlays(card);
  });
  window.addEventListener("keydown", (key) => {
    if (key.key === "m" || key.key === "M") {
      el("mute-button").textContent = toggleMute() ? "Sound off" : "Sound on";
      return;
    }
    if (!el("title-screen").classList.contains("hidden")) {
      if (key.key === "Enter" || key.key === " ") beginDuel();
      return;
    }
    if (!el("end-screen").classList.contains("hidden")) {
      if (key.key === "Enter") beginDuel();
      if (key.key === "Escape") { buildTitle(); show("title-screen"); }
      return;
    }
    if (!state || state.phase !== "play" || state.active !== "hero" || busy) return;
    if (key.key === " " || key.key === "Enter") {
      key.preventDefault();
      endHeroTurn();
    } else if (/^[1-7]$/.test(key.key)) {
      const card = state.hero.hand[Number(key.key) - 1];
      if (card) heroPlays(card);
    } else if (key.key === "ArrowRight" || key.key === "ArrowLeft") {
      const step = key.key === "ArrowRight" ? 1 : -1;
      focusedIndex = Math.max(0, Math.min(state.hero.hand.length - 1,
        (focusedIndex < 0 ? 0 : focusedIndex + step)));
      renderTable(state, { focusedIndex });
    } else if (key.key === "ArrowUp" && focusedIndex >= 0) {
      const card = state.hero.hand[focusedIndex];
      if (card) heroPlays(card);
    }
  });
}

function backdropLoop() {
  const canvas = el("backdrop");
  sizeBackdrop(canvas);
  window.addEventListener("resize", () => sizeBackdrop(canvas));
  if (shot) {
    paintBackdrop(canvas, 1200);
    return;
  }
  const frame = (time) => {
    paintBackdrop(canvas, time);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function boot() {
  buildTitle();
  wireInput();
  backdropLoop();
  if (shot) {
    state = shotState(shot, seedFromQuery());
    rival = state.rival;
    if (shot === "title") {
      show("title-screen");
    } else if (shot === "win" || shot === "loss") {
      showEnd();
    } else {
      show("table-screen");
      renderTable(state);
    }
    document.title = `Tideledger shot ${shot} ready`;
    return;
  }
  show("title-screen");
}

// Small read-only hook so automated play-tests can verify the table.
window.__tideledger = {
  get state() { return state; },
  get muted() { return isMuted(); },
  beginDuel,
  endHeroTurn,
};

boot();
