import { game, run, user } from "../lib/prodigy.js";

function completeQuest(zoneName, questId) {
  const zone = game()._state._current._world.zones[zoneName];
  if (!zone) {
    throw new Error(`The zone "${zoneName}" is not loaded, so its tutorial quest cannot be completed.`);
  }
  zone.testQuest(questId);

  // The tile screen only exists while the overworld is up; refreshing it is a
  // nice-to-have, so a failure is logged instead of aborting the script.
  const tileScreen = game()._state._states.get("TileScreen");
  if (!tileScreen) {
    return;
  }
  try {
    tileScreen.process();
  } catch (error) {
    console.warn("Skip Tutorial: could not refresh the tile screen", error);
  }
}

run("Skip Tutorial", () => {
  completeQuest("house", 2);
  completeQuest("academy", 2);

  const source = user();
  const level = source.data.level;
  source.state.data.tutorial[0] = 4;
  source.backpack.addKeyItem(13, 0);
  source.tutorial.data.menus[14] = [1];
  source.onTutorialComplete();
  source.data.level = Math.max(level, 5);
  source.addWin();
});
