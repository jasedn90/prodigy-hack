import { askNumber, run, user } from "../lib/prodigy.js";

run("Set Tower", () => {
  const tower = askNumber("What tower level do you want to have? (x >= 0) ", {
    min: 0,
    rangeMessage: "Invalid Choice, must be (x >= 0)!",
  });

  const source = user();
  source.data.tower = tower;
  source.addWin();
});
