import { askNumber, gameData, run, user } from "../lib/prodigy.js";

const ITEM_CATEGORIES = [
  "weapon",
  "outfit",
  "hat",
  "relic",
  "fossil",
  "item",
  "boots",
  "spellRelic",
  "follow",
  "mount",
  "key",
];

function stacks(entries, count) {
  return entries.map((entry) => ({ N: String(count), ID: entry.ID }));
}

function unlockItems(itemCount, currencyCount) {
  const data = gameData();
  const source = user();
  const backpack = source.backpack;
  if (!backpack || !backpack.data) {
    throw new Error("Your backpack has not loaded yet. Wait until you are in the game world and try again.");
  }

  const missing = [...ITEM_CATEGORIES, "currency", "dorm"].filter((category) => !Array.isArray(data[category]));
  if (missing.length > 0) {
    throw new Error(
      `The game has not loaded these item categories yet: ${missing.join(", ")}. Wait for the game to finish loading and try again.`
    );
  }

  for (const category of ITEM_CATEGORIES) {
    backpack.data[category] = stacks(data[category], itemCount);
  }
  backpack.data.currency = stacks(data.currency, currencyCount);

  const house = source.house;
  if (!house || !house.data) {
    throw new Error("Your house data has not loaded yet, so the furniture could not be unlocked.");
  }
  house.data.items = {};
  for (const furniture of data.dorm) {
    house.data.items[furniture.ID] = { A: [], N: itemCount };
  }
}

run("Unlock Items", () => {
  const itemCount = askNumber("Made by rxzyx (rzx). How many much of every weapon do you want?", { min: 1 });
  const currencyCount = askNumber("Made by rxzyx (rzx). How many much of every currency do you want?", { min: 1 });

  unlockItems(itemCount, currencyCount);
  alert("Done, made by rxzyx (rzx).");
});
