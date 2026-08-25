import { askNumber, run, user } from "../lib/prodigy.js";

const MAX_GOLD = 10000000;

run("Get Gold", () => {
  const amount = askNumber("How much gold do you want? ", { min: 0 });
  if (amount > MAX_GOLD) {
    alert(
      "10,000,000 is the maximum amount for gold, setting gold to 10,000,000! Please note that setting to 10,000,000 is still a bad idea since the game will refresh. Once you get gold then the game will refresh, you can use this script again and set the gold amount to a lower amount like 1,000,000"
    );
  }

  const source = user();
  source.data.gold = Math.min(amount, MAX_GOLD);
  source.addWin();
});
