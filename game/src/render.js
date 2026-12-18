// Lanternfall rendering: illustrated CSS cards, heroes, boards and screens.
import { SUITS, cardById } from "./cards.js";
import { canPlay, legalTargets } from "./engine.js";

const ART = {
  fox: "🦊", squire: "🕯️", brute: "🔥", herald: "🌋", pup: "🌊", eel: "🪼",
  warden: "⚓", choir: "🐚", cub: "🌿", knight: "🛡️", witch: "🍎", antler: "🦌",
  moth: "🦋", scribe: "🔭", duelist: "🗡️", bell: "🔔", flame: "✨", dawn: "🌅",
  petals: "🌸", toll: "🎐",
};

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

export function bellsMarkup(side) {
  return Array.from({ length: 4 }, (_, i) =>
    `<span class="bell ${i < side.bells ? "lit" : ""}" title="Bell ${i + 1}">🔔</span>`).join("");
}

export function energyMarkup(side) {
  return Array.from({ length: Math.max(side.maxEnergy, 1) }, (_, i) =>
    `<span class="gem ${i < side.energy ? "full" : ""}"></span>`).join("");
}

export function heroMarkup(state, who) {
  const side = state[who];
  const targetable = who === "rival" && state.selectedAttacker !== null
    && legalTargets(state, "player").includes("hero");
  const face = who === "player" ? "🧙" : "🦉";
  const floaters = state.floaters.filter((item) => item.side === who)
    .map((item) => `<span class="floater ${item.kind}">${item.text}</span>`).join("");
  return `<button class="hero ${who} ${targetable ? "targetable" : ""}" data-action="hero" data-who="${who}"
    aria-label="${escapeHtml(side.name)}, ${side.life} life, ${side.bells} of 4 bells">
    <span class="hero-face">${face}</span>
    <span class="hero-text"><strong>${escapeHtml(side.name)}</strong><small>${escapeHtml(side.title)}</small></span>
    <span class="life">♥ ${side.life}</span>
    <span class="bells">${bellsMarkup(side)}</span>
    <span class="energy">${energyMarkup(side)}<em>${side.energy}/${side.maxEnergy} ◆</em></span>
    ${floaters}
  </button>`;
}

export function handCardMarkup(state, cardId, index) {
  const card = cardById(cardId);
  const suit = SUITS[card.suit];
  const playable = canPlay(state, "player", index) && state.active === "player";
  const stats = card.kind === "creature"
    ? `<span class="stat attack">⚔ ${card.attack}</span><span class="stat health">♥ ${card.health}</span>`
    : `<span class="stat spell-stat">SPELL</span>`;
  return `<button class="card hand-card ${playable ? "playable" : "dim"}" data-action="hand" data-index="${index}"
    style="--hue:${suit.hue};--deep:${suit.deep}" aria-label="${escapeHtml(card.name)}, cost ${card.cost}">
    <span class="card-top"><span class="cost">${card.cost}</span><span class="suit">${suit.glyph} ${suit.name}</span><span class="key">${index + 1}</span></span>
    <span class="card-name">${escapeHtml(card.name)}</span>
    <span class="card-art art-${card.art}"><span>${ART[card.art] || "✦"}</span></span>
    <span class="card-keyword">${escapeHtml(card.keyword || "Creature")}</span>
    <span class="card-text">${escapeHtml(card.text)}</span>
    <span class="card-stats">${stats}</span>
  </button>`;
}

export function boardCardMarkup(state, who, creature) {
  const card = cardById(creature.cardId);
  const suit = SUITS[card.suit];
  const selected = state.selectedAttacker === creature.uid;
  const targetable = who === "rival" && state.selectedAttacker !== null
    && legalTargets(state, "player").includes(creature.uid);
  const ready = who === "player" && creature.ready && state.active === "player";
  const hurt = creature.health < creature.maxHealth;
  return `<button class="card board-card ${selected ? "selected" : ""} ${targetable ? "targetable" : ""} ${ready ? "ready" : ""}"
    data-action="board" data-who="${who}" data-uid="${creature.uid}"
    style="--hue:${suit.hue};--deep:${suit.deep}"
    aria-label="${escapeHtml(card.name)}, attack ${creature.attack}, health ${creature.health}">
    <span class="card-top"><span class="cost">${card.cost}</span><span class="suit">${suit.glyph} ${suit.name}</span></span>
    <span class="card-name">${escapeHtml(card.name)}</span>
    <span class="card-art"><span>${ART[card.art] || "✦"}</span></span>
    <span class="card-keyword">${escapeHtml(card.keyword || "Creature")}${ready ? " · READY" : ""}</span>
    <span class="card-stats"><span class="stat attack">⚔ ${creature.attack}</span>
    <span class="stat health ${hurt ? "hurt" : ""}">♥ ${creature.health}</span></span>
  </button>`;
}

export function cardBackMarkup(count) {
  return Array.from({ length: count }, (_, i) =>
    `<span class="card-back" style="--tilt:${(i - count / 2) * 4}deg"><span>🔔</span></span>`).join("");
}

export function titleMarkup(difficulty) {
  const choices = [
    ["story", "Story", "Mirelle at 20 life"],
    ["duel", "Duel", "The intended duel · 24 life"],
    ["nightmare", "Nightmare", "30 life, an extra card"],
  ].map(([value, label, note]) => `<button class="difficulty ${difficulty === value ? "chosen" : ""}"
      data-action="difficulty" data-value="${value}"><strong>${label}</strong><small>${note}</small></button>`).join("");
  return `<main class="screen title-screen">
    <div class="moon"></div><div class="stars"></div>
    <section class="title-panel">
      <p class="eyebrow">A complete original card duel</p>
      <h1>Lanternfall</h1>
      <h2>Duel of the Nine Bells</h2>
      <p class="lede">Outplay Mirelle Vane across a moonlit table. Summon Ember, Tide, Thorn and Star
      creatures, guard your lanterns, and win by reducing her to <strong>0 life</strong> — or ring
      <strong>4 bells</strong> before she silences yours.</p>
      <div class="title-cards" aria-hidden="true">
        <span class="mini-card ember">▲<b>Cinder Fox</b><i>1◆ · ⚔2 ♥1</i></span>
        <span class="mini-card tide">●<b>Harbor Warden</b><i>4◆ · ⚔3 ♥6</i></span>
        <span class="mini-card star">★<b>The Ninth Bell</b><i>9◆ · ⚔9 ♥9</i></span>
      </div>
      <div class="difficulty-row">${choices}</div>
      <button class="primary" data-action="start">▶ Begin the duel</button>
      <button class="ghost" data-action="help">How to play (H)</button>
      <p class="controls-line">Mouse or keys 1–9 · Enter confirms · E ends turn · M sound · Esc deselects</p>
    </section>
  </main>`;
}

export function helpMarkup() {
  return `<div class="overlay" role="dialog" aria-label="How to play">
    <section class="help-panel">
      <h2>How the bells are won</h2>
      <ol>
        <li><strong>Play cards</strong> by clicking your hand (or pressing 1–9). The blue gem is the energy cost; energy refills and grows each round.</li>
        <li><strong>Attack:</strong> click a glowing READY creature, then click a rival creature or Mirelle herself.</li>
        <li><strong>Guard</strong> creatures must be attacked first. <strong>Swift</strong> creatures attack immediately; others wait a round.</li>
        <li><strong>Bells:</strong> a creature dealing 5+ damage to the rival hero rings one bell. Four bells win at once, as does 0 rival life.</li>
        <li><strong>Keywords:</strong> Spark burns the rival hero, Bloom heals you, Insight draws a card.</li>
      </ol>
      <button class="primary" data-action="close-help">Back to the table</button>
    </section>
  </div>`;
}

export function endMarkup(state) {
  const won = state.winner === "player";
  return `<main class="screen end-screen ${won ? "victory" : "defeat"}">
    <div class="moon"></div><div class="stars"></div>
    <section class="end-panel">
      <p class="eyebrow">${won ? "Victory" : "Defeat"}</p>
      <div class="end-bell">${won ? "🔔" : "🌑"}</div>
      <h1>${won ? "Every bell answers you" : "The ninth bell goes dark"}</h1>
      <p>${won
        ? "Mirelle bows across the table as nine lanterns flare gold. The harbor keeps your name tonight."
        : "Mirelle gathers the lantern glass in silence. Shuffle, breathe, and challenge her again."}</p>
      <div class="final-score">
        <span>You <strong>♥ ${Math.max(state.player.life, 0)}</strong> · 🔔 ${state.player.bells}/4</span>
        <span>Mirelle <strong>♥ ${Math.max(state.rival.life, 0)}</strong> · 🔔 ${state.rival.bells}/4</span>
        <span>Rounds <strong>${state.turn}</strong></span>
      </div>
      <button class="primary" data-action="restart">↻ Play again (R)</button>
      <button class="ghost" data-action="title">Title screen</button>
    </section>
  </main>`;
}

export function battleMarkup(state, muted) {
  const rivalBoard = state.rival.board.map((c) => boardCardMarkup(state, "rival", c)).join("")
    || `<div class="empty-board">Mirelle's creatures will gather here</div>`;
  const playerBoard = state.player.board.map((c) => boardCardMarkup(state, "player", c)).join("")
    || `<div class="empty-board">Play a creature card from your hand</div>`;
  const hand = state.player.hand.map((id, i) => handCardMarkup(state, id, i)).join("");
  const log = state.log.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  return `<main class="screen battle-screen">
    <header class="topbar">
      <div class="brand">🔔 Lanternfall <small>Round ${state.turn} · ${state.difficulty}</small></div>
      <div class="scoreboard">Score — You ♥ ${state.player.life} · 🔔 ${state.player.bells}/4
        <span>vs</span> Mirelle ♥ ${state.rival.life} · 🔔 ${state.rival.bells}/4</div>
      <div class="top-actions">
        <button data-action="help">? Help</button>
        <button data-action="mute">${muted ? "🔇 Sound off" : "🔊 Sound on"}</button>
        <button data-action="restart">↻ Restart</button>
      </div>
    </header>
    <section class="rival-zone">
      <div class="rival-hand"><span class="zone-label">Mirelle's hand · ${state.rival.hand.length} cards · deck ${state.rival.deck.length}</span>
        <div class="backs">${cardBackMarkup(state.rival.hand.length)}</div></div>
      ${heroMarkup(state, "rival")}
    </section>
    <section class="board rival-board" aria-label="Opponent board">${rivalBoard}</section>
    <section class="midline">
      <div class="message">${escapeHtml(state.message)}</div>
      <button class="end-turn" data-action="end" ${state.active !== "player" || state.winner ? "disabled" : ""}>
        ${state.active === "player" ? "End turn (E) ▶" : "Mirelle is playing…"}</button>
    </section>
    <section class="board player-board" aria-label="Your board">${playerBoard}</section>
    <section class="player-zone">
      ${heroMarkup(state, "player")}
      <div class="hand" aria-label="Your hand">${hand}</div>
      <aside class="log"><h3>Table talk</h3><ul>${log}</ul>
        <p>Deck ${state.player.deck.length} · Click a READY creature, then a target.</p></aside>
    </section>
  </main>`;
}
