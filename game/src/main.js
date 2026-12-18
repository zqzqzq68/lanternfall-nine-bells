// Lanternfall entry point: input, screen flow and deterministic demo tables.
import { aiTakeTurn } from "./ai.js";
import { isMuted, playSound, setMuted } from "./audio.js";
import { attack, endTurn, newDuel, playCard } from "./engine.js";
import { battleMarkup, endMarkup, helpMarkup, titleMarkup } from "./render.js";

const app = document.querySelector("#app");
let difficulty = "duel";
let state = null;
let screen = "title";
let helpOpen = false;
let aiRunning = false;

function render() {
  if (screen === "title") app.innerHTML = titleMarkup(difficulty);
  else if (screen === "end") app.innerHTML = endMarkup(state);
  else app.innerHTML = battleMarkup(state, isMuted());
  if (helpOpen) app.insertAdjacentHTML("beforeend", helpMarkup());
}

function startDuel(seed) {
  state = newDuel(difficulty, seed);
  screen = "battle";
  aiRunning = false;
  playSound("bell");
  render();
}

function afterAction(sound) {
  if (sound) playSound(sound);
  if (state.winner) {
    screen = "end";
    playSound(state.winner === "player" ? "win" : "lose");
  }
  render();
  state.floaters = [];
}

function runRivalTurn() {
  if (aiRunning || !state || state.winner) return;
  aiRunning = true;
  render();
  aiTakeTurn(state, () => render(), () => {
    aiRunning = false;
    if (!state.winner) endTurn(state);
    afterAction("bell");
  });
}

function chooseHand(index) {
  if (!state || screen !== "battle" || state.active !== "player" || aiRunning) return;
  const before = state.player.hand.length;
  const played = playCard(state, "player", index);
  if (played) {
    state.message = "Played. Attack with a READY creature or play another card.";
    afterAction("play");
  } else if (before > 0) {
    state.message = "That card needs more energy, or your board is full.";
    render();
  }
}

function chooseBoard(who, uid) {
  if (!state || screen !== "battle" || state.active !== "player" || aiRunning) return;
  if (who === "player") {
    const creature = state.player.board.find((item) => item.uid === uid);
    if (creature && creature.ready) {
      state.selectedAttacker = uid;
      state.message = "Choose a rival creature — or strike Mirelle herself.";
      playSound("click");
    } else {
      state.message = "That creature is resting until your next round.";
    }
    render();
    return;
  }
  if (state.selectedAttacker !== null && attack(state, "player", state.selectedAttacker, uid)) {
    state.message = "A clean strike. Any other READY creature may attack.";
    afterAction("attack");
  }
}

function chooseHero(who) {
  if (who !== "rival" || !state || state.selectedAttacker === null) return;
  if (attack(state, "player", state.selectedAttacker, "hero")) {
    state.message = "You strike Mirelle directly. Bells tremble overhead.";
    afterAction("attack");
  } else {
    state.message = "A Guard creature blocks the way — strike it first.";
    render();
  }
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (action === "difficulty") { difficulty = button.dataset.value; render(); }
  if (action === "start" || action === "restart") startDuel();
  if (action === "title") { screen = "title"; render(); }
  if (action === "help") { helpOpen = true; render(); }
  if (action === "close-help") { helpOpen = false; render(); }
  if (action === "mute") { setMuted(!isMuted()); render(); }
  if (action === "hand") chooseHand(Number(button.dataset.index));
  if (action === "board") chooseBoard(button.dataset.who, Number(button.dataset.uid));
  if (action === "hero") chooseHero(button.dataset.who);
  if (action === "end" && state.active === "player" && !aiRunning) {
    endTurn(state);
    playSound("click");
    runRivalTurn();
  }
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") { helpOpen = !helpOpen; render(); return; }
  if (key === "m") { setMuted(!isMuted()); render(); return; }
  if (key === "escape") {
    helpOpen = false;
    if (state) state.selectedAttacker = null;
    render();
    return;
  }
  if ((key === "r" && screen === "end") || (key === "enter" && screen === "title")) startDuel();
  if (screen !== "battle" || !state) return;
  if (/^[1-9]$/.test(key)) chooseHand(Number(key) - 1);
  if (key === "e" && state.active === "player" && !aiRunning) {
    endTurn(state);
    runRivalTurn();
  }
  if (key === "arrowright" || key === "arrowleft") {
    const ready = state.player.board.filter((creature) => creature.ready);
    if (ready.length > 0) {
      const step = key === "arrowright" ? 1 : -1;
      const at = ready.findIndex((creature) => creature.uid === state.selectedAttacker);
      const next = ready[(at + step + ready.length) % ready.length];
      state.selectedAttacker = next.uid;
      state.message = "Attacker chosen with the keyboard. Click a target, or press Enter to strike Mirelle.";
      render();
    }
  }
  if (key === "enter" && state.selectedAttacker !== null) chooseHero("rival");
});

// Screenshot and demo tables: real game state, arranged deterministically.
function demoBattle() {
  difficulty = "duel";
  state = newDuel("duel", 20261218);
  state.turn = 6;
  state.player.life = 17;
  state.rival.life = 14;
  state.player.bells = 2;
  state.rival.bells = 1;
  state.player.maxEnergy = 6;
  state.player.energy = 4;
  state.rival.maxEnergy = 6;
  state.rival.energy = 0;
  state.player.hand = ["cinder-fox", "harbor-warden", "second-dawn", "void-duelist", "rain-of-petals"];
  state.rival.hand = ["glass-eel", "moss-knight", "kindle", "comet-moth"];
  const place = (side, cardId, attackValue, health, ready) => {
    const card = { uid: 900 + side.board.length + (side === state.rival ? 50 : 0), cardId, attack: attackValue, health, maxHealth: health, ready };
    side.board.push(card);
  };
  place(state.rival, "harbor-warden", 3, 5, false);
  place(state.rival, "glass-eel", 3, 3, false);
  place(state.rival, "orchard-witch", 4, 4, false);
  place(state.player, "moss-knight", 2, 4, true);
  place(state.player, "comet-moth", 2, 2, true);
  place(state.player, "bellows-brute", 5, 4, true);
  state.log = [
    "Bellows Brute rings a bell for You (2/4).",
    "Mirelle Vane played Orchard Witch (5◆).",
    "Comet Moth strikes Harbor Warden.",
    "Round 6. Your lanterns refill.",
  ];
  state.message = "Your move: play a card, or attack with a READY creature.";
  screen = "battle";
  render();
}

function demoEnd(won) {
  demoBattle();
  state.winner = won ? "player" : "rival";
  state.rival.life = won ? 0 : 9;
  state.player.life = won ? 11 : 0;
  state.player.bells = won ? 4 : 2;
  state.rival.bells = won ? 1 : 4;
  screen = "end";
  render();
}

const shot = new URLSearchParams(location.hash.slice(1)).get("shot");
if (shot === "battle") demoBattle();
else if (shot === "victory") demoEnd(true);
else if (shot === "defeat") demoEnd(false);
else render();
