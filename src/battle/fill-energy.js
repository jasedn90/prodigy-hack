import { currentState, loop, run } from "../lib/prodigy.js";

run("Fill Energy", () => {
  // Make sure the game is actually loaded before starting the loop, otherwise
  // the failure would only show up (repeatedly) inside the interval.
  currentState();

  loop("Fill Energy", () => {
    const manager = currentState().currentManager;
    const team = manager && manager._playerTeam;
    if (team) {
      team.currentEnergy = team.maxEnergy;
    }
  });
});
