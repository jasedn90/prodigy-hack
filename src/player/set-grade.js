import { askNumber, run, user } from "../lib/prodigy.js";

run("Set Grade", () => {
  const grade = askNumber("What grade do you want to be? (1-8) ", {
    min: 1,
    max: 8,
    rangeMessage: "Invalid Choice, must be (1-8)!",
  });

  user().grade = grade;
});
