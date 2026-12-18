// Mirelle's rival AI: curve plays, profitable trades, bell-aware aggression.
import { cardById } from "./cards.js";
import { attack, canPlay, legalTargets, playCard } from "./engine.js";

function cardScore(state, handIndex) {
  const card = cardById(state.rival.hand[handIndex]);
  let score = card.cost * 2;
  if (card.kind === "creature") score += card.attack + card.health;
  if (card.keyword === "Guard") score += 3;
  if (card.keyword === "Swift") score += 2;
  if (card.spell === "wave3" && state.player.board.length >= 2) score += 8;
  if (card.spell === "heal6bell" && state.rival.life <= 12) score += 7;
  if (card.spell === "draw2" && state.rival.hand.length <= 3) score += 5;
  if (state.difficulty === "nightmare") score += card.cost;
  return score;
}

export function aiPlayCards(state) {
  let played = 0;
  for (;;) {
    const options = state.rival.hand
      .map((_, index) => index)
      .filter((index) => canPlay(state, "rival", index))
      .sort((a, b) => cardScore(state, b) - cardScore(state, a));
    if (options.length === 0 || state.winner) break;
    playCard(state, "rival", options[0]);
    played += 1;
    if (played > 9) break;
  }
  return played;
}

export function aiAttackOnce(state) {
  const ready = state.rival.board
    .filter((creature) => creature.ready && creature.attack > 0)
    .sort((a, b) => b.attack - a.attack);
  if (ready.length === 0 || state.winner) return false;
  const attacker = ready[0];
  const targets = legalTargets(state, "rival");
  const creatures = targets
    .filter((target) => target !== "hero")
    .map((uid) => state.player.board.find((creature) => creature.uid === uid))
    .filter(Boolean);
  const lethal = targets.includes("hero") && attacker.attack >= state.player.life;
  const bellShot = targets.includes("hero") && attacker.attack >= 5 && state.rival.bells >= 3;
  const profitable = creatures
    .filter((defender) => attacker.attack >= defender.health && defender.attack < attacker.health)
    .sort((a, b) => b.attack - a.attack)[0];
  const dangerous = creatures
    .filter((defender) => defender.attack >= 5)
    .sort((a, b) => b.attack - a.attack)[0];
  let target = "hero";
  if (!targets.includes("hero")) target = creatures[0]?.uid;
  else if (!lethal && !bellShot && profitable) target = profitable.uid;
  else if (!lethal && dangerous && state.difficulty !== "story") target = dangerous.uid;
  if (target === undefined) return false;
  return attack(state, "rival", attacker.uid, target);
}

export function aiTakeTurn(state, onStep, done) {
  const steps = [];
  steps.push(() => aiPlayCards(state));
  for (let i = 0; i < 6; i += 1) steps.push(() => aiAttackOnce(state));
  let index = 0;
  const run = () => {
    if (state.winner || index >= steps.length) { done(); return; }
    const acted = steps[index]();
    index += 1;
    onStep();
    setTimeout(run, acted ? 620 : 180);
  };
  setTimeout(run, 650);
}
