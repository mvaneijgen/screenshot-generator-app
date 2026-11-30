import assert from "node:assert/strict";
import test from "node:test";
import store from "../src/store/index.js";

test("editing a selected preset only changes the current run", () => {
  store.commit("RESET_SELECTED_DEVICES");
  const phone = store.state.phones[0];
  const defaultWidth = phone.width;
  store.commit("ADD_SELECTED_DEVICES", phone);
  store.commit("ADD_SELECTED_DEVICES", phone);
  assert.equal(store.getters.getSelectedDevices.length, 1);

  const setWidth = value => store.commit("SET_RUN_SIZE", {
    deviceName: phone.deviceName, dimension: "width", value
  });
  for (const width of ["", 0, -1, 10.5, 8193]) {
    setWidth(width);
    assert.equal(store.getters.getRunSizesValid, false);
  }
  setWidth(390);
  assert.equal(store.getters.getRunSizesValid, true);
  assert.equal(store.getters.getSelectedDevices[0].width, 390);
  assert.equal(store.getters.getSelectedDevices[0].deviceScaleFactor, phone.deviceScaleFactor);
  assert.equal(phone.width, defaultWidth);

  store.commit("REMOVE_SELECTED_DEVICES", phone);
  store.commit("ADD_SELECTED_DEVICES", phone);
  assert.equal(store.getters.getSelectedDevices[0].width, defaultWidth);
});

test("custom sizes can coexist and be removed independently", () => {
  store.commit("RESET_SELECTED_DEVICES");
  store.commit("ADD_CUSTOM_SIZE");
  store.commit("ADD_CUSTOM_SIZE");
  const [first, second] = store.getters.getSelectedDevices;
  assert.notEqual(first.deviceName, second.deviceName);

  store.commit("REMOVE_SELECTED_DEVICES", first);
  store.commit("REMOVE_SELECTED_DEVICES", first);
  store.commit("ADD_CUSTOM_SIZE");
  assert.equal(store.getters.getSelectedDevices.length, 2);
  assert.notEqual(store.getters.getSelectedDevices[1].deviceName, second.deviceName);
  assert.equal(store.getters.getSelectedDevices[0].deviceName, second.deviceName);
  assert.equal(store.getters.getRunSizesValid, true);
});

test("ending a run keeps edits for retry until the selection is cleared", () => {
  store.commit("RESET_SELECTED_DEVICES");
  const desktop = store.state.computers[0];
  assert.equal(desktop.mobile, false);
  store.commit("ADD_SELECTED_DEVICES", desktop);
  store.commit("SET_RUN_SIZE", { deviceName: desktop.deviceName, dimension: "height", value: 700 });
  store.commit("SET_STATE", { key: "generating", value: true });
  store.commit("SET_STATE", { key: "generating", value: false });
  assert.equal(store.getters.getSelectedDevices[0].height, 700);
  store.commit("RESET_SELECTED_DEVICES");
  assert.deepEqual(store.getters.getSelectedDevices, []);
  assert.notEqual(desktop.height, 700);
});
