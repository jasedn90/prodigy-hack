import { run, user } from "../lib/prodigy.js";

run("Unlimited Spins", () => {
  user().canSpin = () => true;
});
