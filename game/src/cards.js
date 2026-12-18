// Lanternfall card catalogue: four invented suits, creatures and bell-spells.
export const SUITS = {
  ember: { name: "Ember", glyph: "▲", hue: "#ff7a45", deep: "#7c2410" },
  tide: { name: "Tide", glyph: "●", hue: "#39c2d7", deep: "#0d4a63" },
  thorn: { name: "Thorn", glyph: "✦", hue: "#7ed957", deep: "#245c1e" },
  star: { name: "Star", glyph: "★", hue: "#c792ff", deep: "#45206e" },
};

export const CARDS = [
  { id: "cinder-fox", name: "Cinder Fox", suit: "ember", kind: "creature", cost: 1, attack: 2, health: 1, keyword: "Swift", text: "Swift. Attacks the turn it arrives.", art: "fox" },
  { id: "ash-squire", name: "Ash Squire", suit: "ember", kind: "creature", cost: 2, attack: 2, health: 3, keyword: "", text: "A steady lantern-bearer.", art: "squire" },
  { id: "bellows-brute", name: "Bellows Brute", suit: "ember", kind: "creature", cost: 4, attack: 5, health: 4, keyword: "", text: "Its breath makes the coals sing.", art: "brute" },
  { id: "magma-herald", name: "Magma Herald", suit: "ember", kind: "creature", cost: 6, attack: 7, health: 6, keyword: "Spark 2", text: "Spark 2: deal 2 to the rival hero.", art: "herald" },
  { id: "tide-pup", name: "Tide Pup", suit: "tide", kind: "creature", cost: 1, attack: 1, health: 3, keyword: "Guard", text: "Guard. Rivals must strike it first.", art: "pup" },
  { id: "glass-eel", name: "Glass Eel", suit: "tide", kind: "creature", cost: 3, attack: 3, health: 3, keyword: "Swift", text: "Swift. Slips through moonlit water.", art: "eel" },
  { id: "harbor-warden", name: "Harbor Warden", suit: "tide", kind: "creature", cost: 4, attack: 3, health: 6, keyword: "Guard", text: "Guard. The harbor bell trusts her.", art: "warden" },
  { id: "abyss-choir", name: "Abyss Choir", suit: "tide", kind: "creature", cost: 7, attack: 6, health: 8, keyword: "Bloom 3", text: "Bloom 3: restore 3 life to your hero.", art: "choir" },
  { id: "briar-cub", name: "Briar Cub", suit: "thorn", kind: "creature", cost: 2, attack: 3, health: 2, keyword: "", text: "Small paws, very sharp opinions.", art: "cub" },
  { id: "moss-knight", name: "Moss Knight", suit: "thorn", kind: "creature", cost: 3, attack: 2, health: 5, keyword: "Guard", text: "Guard. Armor grown, never forged.", art: "knight" },
  { id: "orchard-witch", name: "Orchard Witch", suit: "thorn", kind: "creature", cost: 5, attack: 4, health: 5, keyword: "Bloom 4", text: "Bloom 4: restore 4 life to your hero.", art: "witch" },
  { id: "elder-antler", name: "Elder Antler", suit: "thorn", kind: "creature", cost: 8, attack: 8, health: 9, keyword: "Guard", text: "Guard. The forest walks with it.", art: "antler" },
  { id: "comet-moth", name: "Comet Moth", suit: "star", kind: "creature", cost: 2, attack: 2, health: 2, keyword: "Swift", text: "Swift. Chases falling light.", art: "moth" },
  { id: "orbit-scribe", name: "Orbit Scribe", suit: "star", kind: "creature", cost: 3, attack: 2, health: 4, keyword: "Insight", text: "Insight: draw a card when played.", art: "scribe" },
  { id: "void-duelist", name: "Void Duelist", suit: "star", kind: "creature", cost: 5, attack: 6, health: 4, keyword: "Swift", text: "Swift. Bows only to gravity.", art: "duelist" },
  { id: "ninth-bell", name: "The Ninth Bell", suit: "star", kind: "creature", cost: 9, attack: 9, health: 9, keyword: "Spark 3", text: "Spark 3: deal 3 to the rival hero.", art: "bell" },
  { id: "kindle", name: "Kindle", suit: "ember", kind: "spell", cost: 1, attack: 0, health: 0, keyword: "Spell", text: "Deal 2 damage to the rival hero.", art: "flame", spell: "damage2" },
  { id: "second-dawn", name: "Second Dawn", suit: "star", kind: "spell", cost: 2, attack: 0, health: 0, keyword: "Spell", text: "Draw 2 cards.", art: "dawn", spell: "draw2" },
  { id: "rain-of-petals", name: "Rain of Petals", suit: "thorn", kind: "spell", cost: 3, attack: 0, health: 0, keyword: "Spell", text: "Restore 6 life and gain 1 Bell.", art: "petals", spell: "heal6bell" },
  { id: "bell-toll", name: "Bell Toll", suit: "tide", kind: "spell", cost: 4, attack: 0, health: 0, keyword: "Spell", text: "Deal 3 damage to every rival creature.", art: "toll", spell: "wave3" },
];

export function cardById(id) {
  return CARDS.find((card) => card.id === id);
}

export function buildDeck(random) {
  const ids = [];
  for (const card of CARDS) {
    ids.push(card.id);
    if (card.cost <= 5) ids.push(card.id);
  }
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}
