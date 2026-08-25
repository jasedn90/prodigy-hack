import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import test, { describe } from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Runs a built script the way the browser console would. */
async function runBuilt(output, { answers = [], boot } = {}) {
  const code = await readFile(join(root, output), "utf8");
  const alerts = [];
  const queue = [...answers];
  const context = {
    alert: (message) => alerts.push(message),
    prompt: () => (queue.length === 0 ? null : queue.shift()),
    confirm: () => true,
    console,
    setInterval,
    clearInterval,
    Boot: boot,
  };
  context.window = context;
  context.globalThis = context;

  let error;
  try {
    vm.runInNewContext(code, context, { filename: output });
  } catch (thrown) {
    error = thrown;
  }
  return { alerts, error };
}

function bootWithUser(source) {
  function Boot() {}
  Boot.prototype.game = { _state: { _current: { user: { source } } } };
  return Boot;
}

describe("built scripts", () => {
  test("Get Gold explains that Prodigy is not loaded", async () => {
    const { alerts, error } = await runBuilt("Player/Get Gold.js", { answers: ["100"] });
    assert.match(alerts.at(-1), /Prodigy is not loaded on this page/);
    assert.ok(error, "the failure is re-thrown so it shows in the console");
  });

  test("Get Gold reports a non-numeric answer", async () => {
    const { alerts, error } = await runBuilt("Player/Get Gold.js", { answers: ["lots"] });
    assert.deepEqual(alerts, ['Get Gold failed: "lots" is not a number.']);
    assert.ok(error);
  });

  test("Get Gold sets the gold and registers the win", async () => {
    let wins = 0;
    const source = { data: {}, addWin: () => (wins += 1) };
    const { alerts, error } = await runBuilt("Player/Get Gold.js", {
      answers: ["1,500"],
      boot: bootWithUser(source),
    });
    assert.equal(error, undefined);
    assert.deepEqual(alerts, []);
    assert.equal(source.data.gold, 1500);
    assert.equal(wins, 1);
  });

  test("Set Grade rejects an out-of-range grade instead of doing nothing", async () => {
    const source = { grade: 3 };
    const { alerts } = await runBuilt("Player/Set Grade.js", { answers: ["12"], boot: bootWithUser(source) });
    assert.deepEqual(alerts, ["Set Grade failed: Invalid Choice, must be (1-8)!"]);
    assert.equal(source.grade, 3);
  });

  test("Walk Speed reports a cancelled prompt", async () => {
    const { alerts, error } = await runBuilt("Player/WalkSpeed.js", { answers: [] });
    assert.deepEqual(alerts, ["Cancelled."]);
    assert.ok(error);
  });

  test("Morph Forever explains that no morph is active", async () => {
    const { alerts } = await runBuilt("Player/Morph Forever.js", { boot: bootWithUser({ data: {} }) });
    assert.deepEqual(alerts, ["Morph Forever failed: You must have a morph enabled to use this hack."]);
  });
});
