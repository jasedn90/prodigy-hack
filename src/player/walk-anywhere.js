import { currentState, run } from "../lib/prodigy.js";

run("Walk Anywhere", () => {
  const area = currentState().area;
  if (!Array.isArray(area)) {
    throw new Error("The current zone has no walkable area map, so this hack cannot run here.");
  }
  for (let i = 0; i < area.length; i++) {
    area[i] = new Array(64).fill(1);
  }
});
