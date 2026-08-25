/**
 * Shared helpers for the hack scripts.
 *
 * Every helper either returns a usable value or throws a HackError with a
 * message that explains what went wrong. Nothing here fails silently.
 */

export class HackError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "HackError";
  }
}

export class CancelledError extends HackError {
  constructor(message = "Cancelled.") {
    super(message);
    this.name = "CancelledError";
  }
}

function notify(message) {
  if (typeof alert === "function") {
    alert(message);
  }
}

/**
 * Runs a script body, reporting any failure to the user and re-throwing it so
 * the error (and its stack) still shows up in the console.
 */
export function run(name, body) {
  const fail = (error) => {
    const cause = error instanceof Error ? error : new Error(String(error));
    if (cause instanceof CancelledError) {
      notify(cause.message);
    } else {
      notify(`${name} failed: ${cause.message}`);
    }
    throw cause;
  };

  let result;
  try {
    result = body();
  } catch (error) {
    fail(error);
  }

  return result instanceof Promise ? result.catch(fail) : result;
}

export function game() {
  const boot = typeof Boot === "undefined" ? undefined : Boot;
  const instance = boot && boot.prototype && boot.prototype.game;
  if (!instance || !instance._state) {
    throw new HackError(
      "Prodigy is not loaded on this page. Open prodigygame.com, wait for the game to finish loading, then run the script again."
    );
  }
  return instance;
}

export function currentState() {
  const current = game()._state._current;
  if (!current) {
    throw new HackError("The game has no active state yet. Wait until you are in the game world and try again.");
  }
  return current;
}

export function state(name) {
  const found = game()._state._states.get(name);
  if (!found) {
    throw new HackError(`The game state "${name}" does not exist right now.`);
  }
  return found;
}

/** The player's own character data (`user.source`). */
export function user() {
  const current = currentState();
  const source = current.user && current.user.source;
  if (!source) {
    throw new HackError("Your character data is not available yet. Wait until you are in the game world and try again.");
  }
  return source;
}

export function gameData() {
  const data = state("Boot")._gameData;
  if (!data) {
    throw new HackError("The game asset data has not loaded yet. Wait for the game to finish loading and try again.");
  }
  return data;
}

/**
 * Asks the user for a number. Cancelling raises CancelledError; anything that
 * is not a finite number inside the allowed range raises HackError.
 */
export function askNumber(question, { min = -Infinity, max = Infinity, integer = true, rangeMessage } = {}) {
  if (typeof prompt !== "function") {
    throw new HackError("This script needs `prompt`, which this page does not provide.");
  }

  const answer = prompt(question);
  if (answer === null) {
    throw new CancelledError();
  }

  const cleaned = answer.replace(/,/g, "").trim();
  const value = Number(cleaned);
  if (cleaned === "" || !Number.isFinite(value)) {
    throw new HackError(`"${answer}" is not a number.`);
  }
  if (integer && !Number.isInteger(value)) {
    throw new HackError(`"${answer}" is not a whole number.`);
  }
  if (value < min || value > max) {
    throw new HackError(rangeMessage ?? `${value} is out of range, it must be between ${min} and ${max}.`);
  }
  return value;
}

export function askConfirmation(question) {
  if (typeof confirm !== "function") {
    throw new HackError("This script needs `confirm`, which this page does not provide.");
  }
  return confirm(question);
}

export function jwt() {
  const storages = [
    ["sessionStorage", typeof sessionStorage === "undefined" ? undefined : sessionStorage],
    ["localStorage", typeof localStorage === "undefined" ? undefined : localStorage],
  ];

  for (const [, storage] of storages) {
    const token = storage && storage.getItem("JWT_TOKEN");
    if (token) {
      return token;
    }
  }

  throw new HackError("No JWT_TOKEN was found, so the script cannot talk to the Prodigy API. Log in again and retry.");
}

export function parseJwt(token) {
  const payload = String(token).split(".")[1];
  if (!payload) {
    throw new HackError("The JWT_TOKEN is malformed, so your user ID could not be read. Log in again and retry.");
  }
  try {
    return JSON.parse(atob(payload));
  } catch (error) {
    throw new HackError("The JWT_TOKEN payload could not be decoded. Log in again and retry.", { cause: error });
  }
}

const API_BASE = "https://api.prodigygame.com/game-api";

/** Calls the Prodigy API, turning transport and HTTP errors into HackErrors. */
export async function api(path, { method = "GET", body } = {}) {
  const token = jwt();
  const url = `${API_BASE}${path}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        authorization: token,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    throw new HackError(`${method} ${path} could not be sent (network error).`, { cause: error });
  }

  if (!response.ok) {
    throw new HackError(`${method} ${path} failed with HTTP ${response.status} ${response.statusText}.`);
  }

  const text = await response.text();
  if (text === "") {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new HackError(`${method} ${path} returned a response that is not JSON.`, { cause: error });
  }
}

export function reload() {
  if (typeof window !== "undefined" && window.location && typeof window.location.reload === "function") {
    window.location.reload();
  }
}

/**
 * Repeats `body` on an interval. The loop stops itself (and reports why) once
 * `body` has thrown `maxConsecutiveErrors` times in a row, instead of flooding
 * the console forever. Returns a function that stops the loop.
 */
export function loop(name, body, { intervalMs = 0, maxConsecutiveErrors = 5 } = {}) {
  let consecutiveErrors = 0;
  let lastError;

  const handle = setInterval(() => {
    try {
      body();
      consecutiveErrors = 0;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      consecutiveErrors += 1;
      if (consecutiveErrors >= maxConsecutiveErrors) {
        stop();
        notify(`${name} stopped after ${consecutiveErrors} failures: ${lastError.message}`);
        console.error(`${name} stopped`, lastError);
      }
    }
  }, intervalMs);

  function stop() {
    clearInterval(handle);
  }

  if (typeof window !== "undefined") {
    window.stopProdigyHack = stop;
  }
  return stop;
}
