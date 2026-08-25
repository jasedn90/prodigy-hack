import assert from "node:assert/strict";
import test, { afterEach, describe } from "node:test";

import {
  CancelledError,
  HackError,
  api,
  askNumber,
  game,
  loop,
  run,
  user,
} from "../src/lib/prodigy.js";

const alerts = [];

function stubGlobals({ answers = [], fetchImpl, token = "token" } = {}) {
  const queue = [...answers];
  globalThis.alert = (message) => alerts.push(message);
  globalThis.prompt = () => (queue.length === 0 ? null : queue.shift());
  globalThis.fetch = fetchImpl ?? (() => Promise.reject(new Error("no fetch stub")));
  globalThis.sessionStorage = { getItem: (key) => (key === "JWT_TOKEN" ? token : null) };
  globalThis.localStorage = { getItem: () => null };
}

afterEach(() => {
  alerts.length = 0;
  delete globalThis.Boot;
  delete globalThis.sessionStorage;
  delete globalThis.localStorage;
});

describe("askNumber", () => {
  test("accepts numbers with thousand separators", () => {
    stubGlobals({ answers: ["1,000"] });
    assert.equal(askNumber("how much?"), 1000);
  });

  test("reports a cancelled prompt instead of continuing", () => {
    stubGlobals({ answers: [] });
    assert.throws(() => askNumber("how much?"), CancelledError);
  });

  test("rejects answers that are not numbers", () => {
    stubGlobals({ answers: ["ten"] });
    assert.throws(() => askNumber("how much?"), /"ten" is not a number/);
  });

  test("rejects answers outside of the allowed range", () => {
    stubGlobals({ answers: ["9"] });
    assert.throws(() => askNumber("grade?", { min: 1, max: 8, rangeMessage: "Invalid Choice, must be (1-8)!" }), {
      message: "Invalid Choice, must be (1-8)!",
    });
  });
});

describe("game state accessors", () => {
  test("explain that Prodigy is not loaded", () => {
    stubGlobals();
    assert.throws(() => game(), /Prodigy is not loaded on this page/);
  });

  test("explain that the character data is missing", () => {
    stubGlobals();
    globalThis.Boot = function Boot() {};
    globalThis.Boot.prototype.game = { _state: { _current: {} } };
    assert.throws(() => user(), /character data is not available/);
  });
});

describe("run", () => {
  test("reports and re-throws synchronous failures", () => {
    stubGlobals();
    assert.throws(
      () =>
        run("Get Gold", () => {
          throw new HackError("boom");
        }),
      /boom/
    );
    assert.deepEqual(alerts, ["Get Gold failed: boom"]);
  });

  test("reports and re-throws asynchronous failures", async () => {
    stubGlobals();
    await assert.rejects(
      run("Set Health", async () => {
        throw new HackError("boom");
      }),
      /boom/
    );
    assert.deepEqual(alerts, ["Set Health failed: boom"]);
  });

  test("shows a cancellation without the failure prefix", () => {
    stubGlobals();
    assert.throws(
      () =>
        run("Set Health", () => {
          throw new CancelledError();
        }),
      CancelledError
    );
    assert.deepEqual(alerts, ["Cancelled."]);
  });
});

describe("api", () => {
  test("turns network errors into a reported failure", async () => {
    stubGlobals({ fetchImpl: () => Promise.reject(new Error("offline")) });
    await assert.rejects(api("/v1/character/1"), /could not be sent \(network error\)/);
  });

  test("turns HTTP errors into a reported failure", async () => {
    stubGlobals({
      fetchImpl: async () => ({ ok: false, status: 500, statusText: "Internal Server Error", text: async () => "" }),
    });
    await assert.rejects(api("/v3/characters/1", { method: "POST", body: {} }), /HTTP 500 Internal Server Error/);
  });

  test("turns malformed responses into a reported failure", async () => {
    stubGlobals({ fetchImpl: async () => ({ ok: true, status: 200, text: async () => "<html>" }) });
    await assert.rejects(api("/v1/character/1"), /not JSON/);
  });

  test("fails when there is no JWT token", async () => {
    stubGlobals({ token: null });
    await assert.rejects(api("/v1/character/1"), /No JWT_TOKEN was found/);
  });

  test("returns the parsed payload on success", async () => {
    let seen;
    stubGlobals({
      fetchImpl: async (url, options) => {
        seen = { url, options };
        return { ok: true, status: 200, text: async () => JSON.stringify({ data: { hp: 1 } }) };
      },
    });
    assert.deepEqual(await api("/v1/character/1"), { data: { hp: 1 } });
    assert.equal(seen.url, "https://api.prodigygame.com/game-api/v1/character/1");
    assert.equal(seen.options.headers.authorization, "token");
  });
});

describe("loop", () => {
  test("stops itself and reports after repeated failures", async () => {
    stubGlobals();
    let calls = 0;
    loop(
      "Fill Energy",
      () => {
        calls += 1;
        throw new Error("no battle");
      },
      { intervalMs: 1, maxConsecutiveErrors: 3 }
    );

    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(calls, 3);
    assert.deepEqual(alerts, ["Fill Energy stopped after 3 failures: no battle"]);
  });
});
