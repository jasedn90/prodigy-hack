"use strict";
(function () {
  if (window.__fillEnergyInterval) {
    clearInterval(window.__fillEnergyInterval);
  }

  window.__fillEnergyInterval = setInterval(function () {
    var manager = Boot.prototype.game._state._current.currentManager;
    var team = manager && manager._playerTeam;
    if (team) {
      team.currentEnergy = team.maxEnergy;
    }
  }, 250);

  window.stopFillEnergy = function () {
    clearInterval(window.__fillEnergyInterval);
    window.__fillEnergyInterval = null;
  };
})();
