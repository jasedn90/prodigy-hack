import { api, askNumber, jwt, parseJwt, reload, run } from "../lib/prodigy.js";

async function setHealth(userId, hp) {
  const character = await api(`/v1/character/${userId}?userID=${userId}`);
  if (!character || !character.data) {
    throw new Error("The API did not return your character data, so the health was not changed.");
  }

  character.data.hp = hp;
  await api(`/v3/characters/${userId}`, {
    method: "POST",
    body: { data: JSON.stringify(character), userID: userId },
  });
}

run("Set Health", async () => {
  const hp = askNumber("Made by rxzyx (rzx). What do you want your player health to be?", { min: 1 });
  const userId = parseJwt(jwt()).content.userID;

  // The save has to finish before reloading, otherwise the reload cancels the
  // request and the health silently stays the same.
  await setHealth(userId, hp);

  alert("You will need to login again.");
  reload();
});
