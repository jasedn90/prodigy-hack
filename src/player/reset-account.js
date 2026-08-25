import { askConfirmation, run, user } from "../lib/prodigy.js";

run("Reset Account", () => {
  const confirmed = askConfirmation("CONFIRMATION! YOUR DATA WILL BE ERASED, ARE YOU SURE YOU WANT TO CONTINUE?");
  if (!confirmed) {
    return;
  }

  const source = user();
  source.data.level = 1;
  source.data.stars = 0;
  source.data.storedMemberStars = 0;
  source.updated = true;
  source.tutorial.setData({ zones: {}, menus: {} });
  source.tutorial.updated = true;
  Object.values(source.backpack.data).forEach((items) => {
    items.length = 0;
  });
  source.kennel._petData.length = 0;
  source.name.init(source.appearance.getName(), source.appearance.getGender());
  source.equipment.clearData();
  source.state.data.tutorial = {};
  source.encounters.setData(null);
  source.state.data.world = {};
  source.state.data.breadcrumbs = {};
  source.state.data.keystones = null;
  source.state.updated = true;
});
