import { askNumber, currentState, run } from "../lib/prodigy.js";

run("Walk Speed", () => {
  const speed = askNumber("What do you want your walkspeed to be?", { integer: false });

  const player = currentState().user;
  if (!player) {
    throw new Error("Your player is not in the world yet, so the walk speed cannot be changed.");
  }
  player.walkSpeed = speed;
});
