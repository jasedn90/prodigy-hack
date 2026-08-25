import { run, user } from "../lib/prodigy.js";

run("Damage Hack", () => {
  const modifiers = user().modifiers;
  if (!modifiers) {
    throw new Error("Your character has no damage modifiers yet. Start a battle and try again.");
  }
  modifiers.damage = Infinity;
  alert("Made by rxzyx (rzx)");
});
