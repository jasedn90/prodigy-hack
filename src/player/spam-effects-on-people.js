import { currentState, game, loop, run, user } from "../lib/prodigy.js";

const EFFECT_TYPES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Finds the service identifier of the container binding that owns the FX socket. */
function fxServiceIdentifier() {
  const container = game().rootContainer;
  const bindings =
    container &&
    container._inversifyContainer &&
    container._inversifyContainer._bindingDictionary &&
    container._inversifyContainer._bindingDictionary._map;
  if (!bindings) {
    throw new Error("The game's service container is not available, so effects cannot be sent.");
  }

  let identifier;
  bindings.forEach((binding) => {
    if (binding[0].cache && binding[0].cache._fxSocketHandler) {
      identifier = binding[0].serviceIdentifier;
    }
  });
  if (!identifier) {
    throw new Error("No effect socket handler was found, so effects cannot be sent.");
  }
  return identifier;
}

function fxSocket(identifier) {
  const service = game().rootContainer.get(identifier);
  const socket = service && service._fxSocketHandler && service._fxSocketHandler.ot;
  if (!socket || typeof socket.emitMessage !== "function") {
    throw new Error("The effect socket is not connected, so effects cannot be sent.");
  }
  return socket;
}

run("Spam Effects On People", () => {
  const identifier = fxServiceIdentifier();
  const userID = user().userID;

  loop("Spam Effects On People", () => {
    const socket = fxSocket(identifier);
    const playerList = currentState().playerList || {};
    for (const key of Object.keys(playerList)) {
      const player = playerList[key];
      socket.emitMessage({
        action: "fx",
        data: {
          type: EFFECT_TYPES[Math.floor(Math.random() * EFFECT_TYPES.length)],
          userID,
          x: player.x,
          y: player.y,
        },
      });
    }
  });
});
