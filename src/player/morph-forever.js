import { run, user } from "../lib/prodigy.js";

run("Morph Forever", () => {
  const transformation = user().data.playerTransformation;
  if (!transformation) {
    throw new Error("You must have a morph enabled to use this hack.");
  }
  transformation.maxTime = Infinity;
  transformation.timeRemaining = Infinity;
});
