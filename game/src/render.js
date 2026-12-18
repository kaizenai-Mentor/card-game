// DOM rendering for the table: duelists, hands, courts, ledger strip.
// Rebuilt from state on every change; cards carry data for input.

import { KIND_LABELS, SUIT_BY_ID, TABLE } from "./config.js";
import { cardText } from "./cards.js";
import { canPlay } from "./state.js";

const el = (id) => document.getElementById(id);

function lanternRow(duelist) {
  let html = "";
  for (let i = 0; i < TABLE.maxLanterns; i += 1) {
    const lit = i < duelist.lanterns ? " lit" : "";
    const dim = i >= duelist.maxLanterns ? ' style="opacity:.35"' : "";
    html += `<div class="lantern${lit}"${dim}></div>`;
  }
  return html;
}

function renderDuelist(prefix, duelist) {
  el(`${prefix}-life-fill`).style.width =
    `${Math.max(0, (duelist.life / duelist.maxLife) * 100)}%`;
  el(`${prefix}-life-text`).textContent =
    `${Math.max(0, duelist.life)} / ${duelist.maxLife} life`;
  el(`${prefix}-sub`).textContent =
    `Shield ${duelist.shield} · Deck ${duelist.deck.length} · Hand ${duelist.hand.length}`;
  el(`${prefix}-lanterns`).innerHTML = lanternRow(duelist);
}

export function cardFace(card, { keyHint = null, playable = false, dealt = false } = {}) {
  const suit = SUIT_BY_ID[card.suit];
  const node = document.createElement("article");
  node.className = "card" + (playable ? " playable" : " unplayable") + (dealt ? " dealt" : "");
  node.dataset.cardId = String(card.id);
  node.setAttribute("role", "button");
  node.setAttribute("aria-label",
    `${card.name}, ${suit.name} ${KIND_LABELS[card.kind]}, cost ${card.cost}, ${cardText(card)}`);
  node.innerHTML = `
    <div class="cost" title="Lantern cost">${card.cost}</div>
    <div class="suit-band" style="background:linear-gradient(160deg, ${suit.color}, ${suit.deep})">${suit.glyph}</div>
    <div class="card-name">${card.name}</div>
    <div class="card-kind">${suit.name.toUpperCase()} · ${KIND_LABELS[card.kind]}</div>
    <div class="card-text" title="${card.flavour}">${cardText(card)}</div>
    <div class="card-power">${suit.glyph} ${card.power}</div>
    ${keyHint ? `<div class="key-hint">${keyHint}</div>` : ""}`;
  return node;
}

function cardBack() {
  const node = document.createElement("article");
  node.className = "card back";
  node.innerHTML = `<div class="back-glyph">⚖</div>`;
  return node;
}

function miniCard(card) {
  const suit = SUIT_BY_ID[card.suit];
  const node = document.createElement("article");
  node.className = "mini-card played-flash";
  node.style.borderColor = suit.deep;
  node.innerHTML = `
    <div class="mini-glyph" style="color:${suit.deep}">${suit.glyph}</div>
    <div class="mini-name">${card.name}</div>
    <div class="mini-power">${card.power}</div>`;
  return node;
}

export function renderTable(state, { dealtIds = new Set(), focusedIndex = -1 } = {}) {
  el("foe-name").textContent = state.rival.name;
  el("foe-avatar").textContent = state.rival.glyph;
  renderDuelist("foe", state.foe);
  renderDuelist("hero", state.hero);
  el("round-label").textContent = `ROUND ${Math.max(1, state.round)}`;
  el("turn-label").textContent =
    state.phase === "ended" ? "The ledger closes"
      : state.active === "hero" ? "Your turn" : `${state.rival.name} acts…`;
  el("ledger-line").innerHTML = state.ledger;
  el("score-strip").textContent =
    `Damage dealt ${state.stats.damageDealt} · Best chain ×${state.stats.bestChain} · Cards ${state.stats.cardsPlayed}`;

  const meter = el("confluence-meter");
  if (state.chainSuit && state.chainLength > 0) {
    const suit = SUIT_BY_ID[state.chainSuit];
    meter.innerHTML = `<span class="chain-label">CHAIN</span>` +
      Array.from({ length: state.chainLength }, () =>
        `<span class="chain-pip" style="background:${suit.color}">${suit.glyph}</span>`).join("") +
      `<span class="chain-label">×${state.chainLength}</span>`;
  } else {
    meter.innerHTML = `<span class="chain-label">NO CHAIN</span>`;
  }

  const foeHand = el("foe-hand");
  foeHand.replaceChildren(...state.foe.hand.map(() => cardBack()));

  const foeCourt = el("foe-court");
  foeCourt.replaceChildren(...state.foe.court.map(miniCard));
  const heroCourt = el("hero-court");
  heroCourt.replaceChildren(...state.hero.court.map(miniCard));

  const heroHand = el("hero-hand");
  heroHand.replaceChildren(...state.hero.hand.map((card, index) => {
    const node = cardFace(card, {
      keyHint: index + 1,
      playable: canPlay(state, "hero", card),
      dealt: dealtIds.has(card.id),
    });
    if (index === focusedIndex) node.classList.add("focused");
    node.style.rotate = `${(index - (state.hero.hand.length - 1) / 2) * 2.4}deg`;
    return node;
  }));

  el("end-turn-button").disabled = state.phase !== "play" || state.active !== "hero";
}

export function floatText(text, xRatio, yRatio, color) {
  const layer = el("fx-layer");
  const node = document.createElement("div");
  node.className = "float-text";
  node.textContent = text;
  node.style.left = `${xRatio * 100}%`;
  node.style.top = `${yRatio * 100}%`;
  node.style.color = color;
  layer.appendChild(node);
  setTimeout(() => node.remove(), 1250);
}

export function shakePanel(prefix) {
  const panel = el(`${prefix}-panel`);
  panel.classList.remove("shake");
  void panel.offsetWidth;
  panel.classList.add("shake");
}
