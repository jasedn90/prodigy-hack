"use strict";
(function () {
  var API = "https://api.prodigygame.com/game-api";

  function getToken() {
    var token = sessionStorage.getItem("JWT_TOKEN") || localStorage.getItem("JWT_TOKEN");
    if (!token) {
      throw new Error("No JWT_TOKEN found. Log in to Prodigy first.");
    }
    return token;
  }

  function readLevel() {
    var answer = prompt("Unlocking all pets, what level do you want them to be? (1-100)");
    if (answer === null) {
      return null;
    }
    var level = Number(answer.trim());
    if (!Number.isInteger(level) || level < 1 || level > 100) {
      alert("Pet level must be a whole number between 1 and 100.");
      return null;
    }
    return level;
  }

  function buildPets(characterLevel, petLevel) {
    return Boot.prototype.game._state._states.get("Boot")._gameData.pet.map(function (pet) {
      return {
        levelCaught: characterLevel,
        ID: String(pet.ID),
        stars: 99999,
        catchDate: Date.now(),
        level: petLevel,
        foreignSpells: [61, 67, 55, 58, 70, 81, 75, 78]
      };
    });
  }

  function buildEncounters() {
    return Boot.prototype.game._state._states.get("Boot")._gameData.pet.map(function (pet) {
      return {
        firstSeenDate: Date.now(),
        ID: pet.ID,
        timesBattled: 1,
        timesRescued: 1
      };
    });
  }

  function unlockPets(petLevel) {
    var token = getToken();
    var userID = Boot.prototype.game._state._current.user.source.userID;
    if (!userID) {
      throw new Error("Could not read your userID from the game.");
    }
    var headers = {
      "Content-Type": "application/json",
      authorization: token,
      Accept: "application/json"
    };

    return fetch(API + "/v1/character/" + encodeURIComponent(userID) + "?userID=" + encodeURIComponent(userID), {
      method: "GET",
      headers: headers
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load character data (HTTP " + response.status + ").");
      }
      return response.json();
    }).then(function (character) {
      if (!character || typeof character !== "object" || !character.data || !character.encounters) {
        throw new Error("Unexpected character data, refusing to save.");
      }
      character.pets = buildPets(character.data.level, petLevel);
      character.encounters.pets = buildEncounters();
      return fetch(API + "/v3/characters/" + encodeURIComponent(userID), {
        method: "POST",
        headers: headers,
        body: JSON.stringify({
          data: JSON.stringify(character),
          userID: userID
        })
      });
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("Save failed (HTTP " + response.status + ").");
      }
      alert("Pets unlocked. You will need to login again.");
      window.location.reload();
    });
  }

  var level = readLevel();
  if (level !== null) {
    unlockPets(level).catch(function (error) {
      alert("Nothing was changed: " + error.message);
    });
  }
})();
