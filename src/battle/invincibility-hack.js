import { run, state } from "../lib/prodigy.js";

run("Invincibility Hack", () => {
  const battle = state("Battle");
  if (!battle.mods) {
    throw new Error("The battle state has no mods object, so invincibility cannot be enabled.");
  }
  battle.mods.invincible = true;
});
