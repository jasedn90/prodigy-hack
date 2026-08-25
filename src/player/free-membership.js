import { run, user } from "../lib/prodigy.js";

run("Free Membership", () => {
  const source = user();
  source.hasMembership = () => true;
  source.appearanceChanged = true;
});
