// Lanternfall duel engine: pure state transitions, no DOM access.
import { buildDeck, cardById } from "./cards.js";

let nextUid = 1;

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeSide(name, title, life, deck) {
  return {
    name, title, life, maxLife: life, bells: 0, energy: 0, maxEnergy: 0,
    deck, hand: [], board: [], fatigue: 0,
  };
}

export function newDuel(difficulty = "duel", seed = Date.now() % 2147483647) {
  const random = seededRandom(seed);
  const rivalLife = difficulty === "story" ? 20 : difficulty === "nightmare" ? 30 : 24;
  const player = makeSide("You", "Keeper of the First Lantern", 24, buildDeck(random));
  const rival = makeSide("Mirelle Vane", "Warden of the Ninth Bell", rivalLife, buildDeck(random));
  const state = {
    screen: "battle", difficulty, turn: 1, active: "player", winner: null,
    player, rival, log: ["The nine bells lean toward the table."],
    selectedAttacker: null, message: "Play cards, attack, then end your turn.",
    floaters: [],
  };
  drawCards(state, player, 5);
  drawCards(state, rival, difficulty === "nightmare" ? 6 : 5);
  beginTurn(state, "player");
  return state;
}

export function drawCards(state, side, count) {
  for (let i = 0; i < count; i += 1) {
    if (side.deck.length === 0) {
      side.fatigue += 1;
      damageHero(state, side, side.fatigue, "An empty deck tolls");
      continue;
    }
    if (side.hand.length < 9) side.hand.push(side.deck.pop());
  }
}

export function beginTurn(state, who) {
  const side = state[who];
  state.active = who;
  side.maxEnergy = Math.min(9, side.maxEnergy + 1);
  side.energy = side.maxEnergy;
  for (const creature of side.board) creature.ready = true;
  if (!(who === "player" && state.turn === 1)) drawCards(state, side, 1);
  state.selectedAttacker = null;
}

export function canPlay(state, who, handIndex) {
  const side = state[who];
  const card = cardById(side.hand[handIndex]);
  if (!card || state.winner || state.active !== who) return false;
  if (card.cost > side.energy) return false;
  if (card.kind === "creature" && side.board.length >= 5) return false;
  return true;
}

export function playCard(state, who, handIndex) {
  if (!canPlay(state, who, handIndex)) return null;
  const side = state[who];
  const foe = state[who === "player" ? "rival" : "player"];
  const [id] = side.hand.splice(handIndex, 1);
  const card = cardById(id);
  side.energy -= card.cost;
  pushLog(state, `${side.name} played ${card.name} (${card.cost}◆).`);
  if (card.kind === "creature") {
    const creature = {
      uid: nextUid++, cardId: id, attack: card.attack, health: card.health,
      maxHealth: card.health, ready: card.keyword === "Swift",
    };
    side.board.push(creature);
    applyArrival(state, side, foe, card);
    return creature;
  }
  applySpell(state, side, foe, card);
  checkWinner(state);
  return card;
}

function applyArrival(state, side, foe, card) {
  if (card.keyword.startsWith("Spark")) {
    damageHero(state, foe, Number(card.keyword.split(" ")[1]), card.name);
  }
  if (card.keyword.startsWith("Bloom")) {
    healHero(state, side, Number(card.keyword.split(" ")[1]), card.name);
  }
  if (card.keyword === "Insight") drawCards(state, side, 1);
  checkWinner(state);
}

function applySpell(state, side, foe, card) {
  if (card.spell === "damage2") damageHero(state, foe, 2, card.name);
  if (card.spell === "draw2") drawCards(state, side, 2);
  if (card.spell === "heal6bell") {
    healHero(state, side, 6, card.name);
    gainBell(state, side, card.name);
  }
  if (card.spell === "wave3") {
    for (const creature of [...foe.board]) woundCreature(state, foe, creature, 3);
  }
}

export function gainBell(state, side, source) {
  side.bells = Math.min(4, side.bells + 1);
  pushLog(state, `${source} rings a bell for ${side.name} (${side.bells}/4).`);
  checkWinner(state);
}

export function healHero(state, side, amount, source) {
  side.life = Math.min(side.maxLife, side.life + amount);
  state.floaters.push({ side: side === state.player ? "player" : "rival", text: `+${amount}`, kind: "heal" });
  pushLog(state, `${source} restores ${amount} life to ${side.name}.`);
}

export function damageHero(state, side, amount, source) {
  side.life -= amount;
  state.floaters.push({ side: side === state.player ? "player" : "rival", text: `-${amount}`, kind: "hurt" });
  pushLog(state, `${source} deals ${amount} to ${side.name}.`);
  checkWinner(state);
}

function woundCreature(state, owner, creature, amount) {
  creature.health -= amount;
  if (creature.health <= 0) {
    owner.board = owner.board.filter((item) => item.uid !== creature.uid);
    pushLog(state, `${cardById(creature.cardId).name} shatters into lantern glass.`);
  }
}

export function legalTargets(state, who) {
  const foe = state[who === "player" ? "rival" : "player"];
  const guards = foe.board.filter((creature) => cardById(creature.cardId).keyword === "Guard");
  if (guards.length > 0) return guards.map((creature) => creature.uid);
  return ["hero", ...foe.board.map((creature) => creature.uid)];
}

export function attack(state, who, attackerUid, target) {
  if (state.winner || state.active !== who) return false;
  const side = state[who];
  const foe = state[who === "player" ? "rival" : "player"];
  const attacker = side.board.find((creature) => creature.uid === attackerUid);
  if (!attacker || !attacker.ready || attacker.attack <= 0) return false;
  if (!legalTargets(state, who).includes(target)) return false;
  attacker.ready = false;
  const attackerName = cardById(attacker.cardId).name;
  if (target === "hero") {
    damageHero(state, foe, attacker.attack, attackerName);
    if (attacker.attack >= 5) gainBell(state, side, attackerName);
  } else {
    const defender = foe.board.find((creature) => creature.uid === target);
    if (!defender) return false;
    pushLog(state, `${attackerName} strikes ${cardById(defender.cardId).name}.`);
    woundCreature(state, foe, defender, attacker.attack);
    woundCreature(state, side, attacker, defender.attack);
  }
  state.selectedAttacker = null;
  checkWinner(state);
  return true;
}

export function endTurn(state) {
  if (state.winner) return;
  if (state.active === "player") {
    beginTurn(state, "rival");
    state.message = "Mirelle considers the bells…";
  } else {
    state.turn += 1;
    beginTurn(state, "player");
    state.message = `Round ${state.turn}. Your lanterns refill.`;
  }
}

export function checkWinner(state) {
  if (state.winner) return;
  if (state.rival.life <= 0 || state.player.bells >= 4) state.winner = "player";
  else if (state.player.life <= 0 || state.rival.bells >= 4) state.winner = "rival";
  if (state.winner) {
    state.screen = state.winner === "player" ? "victory" : "defeat";
    pushLog(state, state.winner === "player" ? "Every bell answers you." : "The ninth bell goes dark.");
  }
}

export function pushLog(state, line) {
  state.log.unshift(line);
  state.log = state.log.slice(0, 7);
}
