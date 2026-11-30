import assert from 'node:assert/strict'
import test from 'node:test'
import store from '../src/store/index.js'

function storageForTest(t) {
  const values = new Map()
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  return { values, storage }
}

test('saved run sizes survive startup independently of the editable selection', async t => {
  const { values } = storageForTest(t)
  await store.dispatch('LOAD_SIZE_DEFAULTS')
  assert.deepEqual(store.state.selectedDevices, [])
  const factory = store.state.phones[0]
  const setWidth = (deviceName, value) => store.commit('SET_RUN_SIZE', { deviceName, dimension: 'width', value })
  store.commit('ADD_SELECTED_DEVICES', factory)
  setWidth(factory.deviceName, 390)
  store.commit('ADD_CUSTOM_SIZE')
  setWidth('Custom 1', 810)
  await store.dispatch('SAVE_SIZE_DEFAULTS')
  assert.deepEqual(JSON.parse([...values.values()][0]), {
    version: 1,
    sizes: [
      { deviceName: factory.deviceName, width: 390, height: factory.height },
      { deviceName: 'Custom 1', width: 810, height: 900 },
    ],
  })

  setWidth(factory.deviceName, 400)
  assert.equal(store.state.savedSizes[0].width, 390)
  assert.equal(store.getters.getTypeDevices('phones')[0].width, 390)
  assert.notEqual(factory.width, 390)
  store.commit('RESET_SELECTED_DEVICES')
  store.commit('ADD_SELECTED_DEVICES', factory)
  assert.equal(store.state.selectedDevices[0].width, 390)
  store.commit('ADD_CUSTOM_SIZE')
  assert.equal(store.state.selectedDevices[1].deviceName, 'Custom 2')
  store.commit('USE_SIZE_DEFAULTS')
  assert.equal(store.state.selectedDevices[1].deviceName, 'Custom 1')

  store.commit('RESET_SELECTED_DEVICES')
  store.commit('SET_SAVED_SIZES', [])
  await store.dispatch('LOAD_SIZE_DEFAULTS')
  assert.deepEqual(store.state.selectedDevices.map(device => device.width), [390, 810])
  assert.equal(store.state.selectedDevices[0].userAgent, factory.userAgent)
  assert.equal(store.state.selectedDevices[0].deviceScaleFactor, factory.deviceScaleFactor)
  setWidth('Custom 1', 820)
  assert.equal(store.state.savedSizes[1].width, 810)
  setWidth('Custom 1', '')
  await assert.rejects(store.dispatch('SAVE_SIZE_DEFAULTS'), /valid screen size/)
  assert.equal(store.state.savedSizes[1].width, 810)
  setWidth('Custom 1', 820)
  await store.dispatch('RESET_SIZE_DEFAULTS')
  assert.equal(values.size, 0)
  assert.equal(store.getters.getTypeDevices('phones')[0].width, factory.width)
  assert.deepEqual(store.state.selectedDevices.map(device => device.width), [390, 820])
  await store.dispatch('LOAD_SIZE_DEFAULTS')
  assert.deepEqual(store.state.selectedDevices, [])
})

test('invalid or inaccessible saved data falls back to an empty selection', async t => {
  const { values, storage } = storageForTest(t)
  await store.dispatch('LOAD_SIZE_DEFAULTS')
  store.commit('ADD_CUSTOM_SIZE')
  await store.dispatch('SAVE_SIZE_DEFAULTS')
  const [key] = values.keys()
  const device = { deviceName: 'Custom 1', width: 390, height: 800 }
  const invalid = [
    '{', { version: 2, sizes: [device] }, { version: 1, sizes: {} },
    { version: 1, sizes: [device, device] },
    { version: 1, sizes: [{ ...device, deviceName: '../other' }] },
    { version: 1, sizes: [{ ...device, width: 0 }] },
  ]
  for (const value of invalid) {
    values.set(key, typeof value === 'string' ? value : JSON.stringify(value))
    await store.dispatch('LOAD_SIZE_DEFAULTS')
    assert.deepEqual(store.state.selectedDevices, [])
    assert.deepEqual(store.state.savedSizes, [])
  }
  storage.getItem = () => { throw new Error('storage unavailable') }
  await store.dispatch('LOAD_SIZE_DEFAULTS')
  assert.deepEqual(store.state.selectedDevices, [])
  store.commit('ADD_CUSTOM_SIZE')
  storage.setItem = () => { throw new Error('disk full') }
  await assert.rejects(store.dispatch('SAVE_SIZE_DEFAULTS'), /Unable to update/)
  assert.deepEqual(store.state.savedSizes, [])
  assert.equal(store.state.selectedDevices.length, 1)
})
