"use strict";
(function () {
  var API = "https://api.prodigygame.com/game-api";

  function getToken() {
    var token = localStorage.getItem("JWT_TOKEN") || sessionStorage.getItem("JWT_TOKEN");
    if (!token) {
      throw new Error("No JWT_TOKEN found. Log in to Prodigy first.");
    }
    return token;
  }

  function getUserID(token) {
    var parts = token.split(".");
    if (parts.length !== 3) {
      throw new Error("Malformed JWT_TOKEN.");
    }
    var payload = JSON.parse(atob(parts[1]));
    var userID = payload && payload.content && payload.content.userID;
    if (!userID) {
      throw new Error("JWT_TOKEN does not contain a userID.");
    }
    return userID;
  }

  function readHealth() {
    var answer = prompt("What do you want your player health to be?");
    if (answer === null) {
      return null;
    }
    var hp = Number(answer.trim());
    if (!Number.isInteger(hp) || hp < 1 || hp > 1000000) {
      alert("Health must be a whole number between 1 and 1,000,000.");
      return null;
    }
    return hp;
  }

  function setHealth(hp) {
    var token = getToken();
    var userID = getUserID(token);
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
      if (!character || typeof character !== "object" || !character.data || typeof character.data !== "object") {
        throw new Error("Unexpected character data, refusing to save.");
      }
      character.data.hp = hp;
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
      alert("Health set. You will need to login again.");
      window.location.reload();
    });
  }

  var health = readHealth();
  if (health !== null) {
    setHealth(health).catch(function (error) {
      alert("Nothing was changed: " + error.message);
    });
  }
})();
