import { askNumber, run, user } from "../lib/prodigy.js";

const MAX_LEVEL = 100;

run("Edit Level", () => {
  const level = askNumber("What level do you want to be? (x <= 100) ", {
    min: 1,
    max: MAX_LEVEL,
    rangeMessage: "Invalid Choice, must be (x <= 100)!",
  });

  const source = user();
  source.data.level = level;
  source.addWin();
});
