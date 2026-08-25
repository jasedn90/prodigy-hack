import { api, askNumber, gameData, reload, run, user } from "../lib/prodigy.js";

const FOREIGN_SPELLS = [61, 67, 55, 58, 70, 81, 75, 78];

function buildPets(pets, characterLevel, petLevel) {
  return pets.map((pet) => ({
    levelCaught: characterLevel,
    ID: String(pet.ID),
    stars: 99999,
    catchDate: Date.now(),
    level: petLevel,
    foreignSpells: FOREIGN_SPELLS,
  }));
}

function buildEncounters(pets) {
  return pets.map((pet) => ({
    firstSeenDate: Date.now(),
    ID: pet.ID,
    timesBattled: 1,
    timesRescued: 1,
  }));
}

async function unlockPets(userId, petLevel) {
  const pets = gameData().pet;
  if (!Array.isArray(pets) || pets.length === 0) {
    throw new Error("The game has not loaded its pet list yet. Wait for the game to finish loading and try again.");
  }

  const character = await api(`/v1/character/${userId}?userID=${userId}`);
  if (!character || !character.data || !character.encounters) {
    throw new Error("The API did not return your character data, so no pets were unlocked.");
  }

  character.pets = buildPets(pets, character.data.level, petLevel);
  character.encounters.pets = buildEncounters(pets);

  await api(`/v3/characters/${userId}`, {
    method: "POST",
    body: { data: JSON.stringify(character), userID: userId },
  });
}

run("Unlock Pets", async () => {
  const petLevel = askNumber("Made by rxzyx (rzx). Unlocking all pets, what level do you want them to be?", { min: 1 });
  const userId = user().userID;
  if (!userId) {
    throw new Error("Your user ID is not available yet. Wait until you are in the game world and try again.");
  }

  await unlockPets(userId, petLevel);

  alert("You will need to login again.");
  reload();
});
