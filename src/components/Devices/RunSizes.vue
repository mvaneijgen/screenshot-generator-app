<template>
  <section class="run-sizes" aria-labelledby="sizes-title">
    <header class="run-head">
      <div>
        <h1 id="sizes-title">Screen sizes</h1>
        <p class="run-summary" aria-live="polite">
          {{ devices.length }} selected<span v-if="saved.length"> · {{ saved.length }} saved as defaults</span><span v-if="!valid"> · Check dimensions</span>
        </p>
      </div>
      <div class="head-actions">
        <button id="edit-run" type="button" :aria-expanded="open" aria-controls="run-editor" @click="toggleEditor">
          Edit run <span class="caret" aria-hidden="true"></span>
        </button>
        <button id="add-custom-size" ref="addButton" type="button" @click="addCustom"><span aria-hidden="true">+</span> Add custom size</button>
      </div>
    </header>

    <div v-show="open" id="run-editor" class="editor" role="region" aria-label="Edit current run">
      <table v-if="devices.length" class="size-table">
        <caption class="sr-only">Editable screen sizes for this run</caption>
        <thead><tr>
          <th scope="col">Device</th>
          <th v-for="dimension in dimensions" :key="dimension" scope="col" class="dimension-head">{{ dimension }} <span>(px)</span></th>
          <th scope="col" class="remove-head"><span class="sr-only">Remove</span></th>
        </tr></thead>
        <tbody ref="tableBody">
          <tr v-for="device in devices" :key="device.deviceName" class="run-size">
            <th scope="row">{{ device.deviceName }}</th>
            <td v-for="dimension in dimensions" :key="dimension">
              <input
                type="number" min="1" max="8192" step="1" required
                :aria-label="dimension + ' for ' + device.deviceName"
                :value="device[dimension.toLowerCase()]"
                @input="setDimension(device, dimension, $event.target)"
              >
            </td>
            <td><button type="button" class="remove" :aria-label="'Remove ' + device.deviceName" :title="'Remove ' + device.deviceName" @click="removeDevice(device)">×</button></td>
          </tr>
        </tbody>
      </table>
      <p v-else class="empty-run">Choose a preset below or add a custom size.</p>
      <p v-if="!valid" class="error" role="alert">Enter whole numbers from 1 to 8192 px for each dimension.</p>

      <footer class="run-tools">
        <button type="button" class="utility" :disabled="busy || !devices.length || !valid || matchesDefaults" @click="performAction('save')">Save as defaults</button>
        <button v-if="saved.length" type="button" class="utility" :disabled="busy || matchesDefaults" @click="performAction('use')">Use saved defaults</button>
        <button v-if="saved.length" ref="resetButton" type="button" class="utility" @click="confirmReset">Restore factory defaults</button>
        <button v-if="devices.length" type="button" class="clear" @click="performAction('clear')">Clear run</button>
      </footer>

      <div v-if="askReset" class="reset-confirm" role="group" aria-label="Confirm factory reset">
        <p>Remove saved sizes and restore the factory preset dimensions?</p>
        <button ref="cancelButton" class="utility" type="button" @click="cancelReset">Cancel</button>
        <button class="utility" type="button" :disabled="busy" @click="resetDefaults">Restore factory defaults</button>
      </div>
      <p v-if="message" class="notice" role="status">{{ message }}</p>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
const devices = computed(() => store.getters.getSelectedDevices)
const saved = computed(() => store.state.savedSizes)
const valid = computed(() => store.getters.getRunSizesValid)
const dimensions = ['Width', 'Height']
const matchesDefaults = computed(() => saved.value.length > 0 && devices.value.length === saved.value.length &&
  devices.value.every((device, i) => ['deviceName', 'width', 'height'].every(key => device[key] === saved.value[i][key])))
const tableBody = ref(null)
const addButton = ref(null)
const open = ref(false)
const askReset = ref(false)
const resetButton = ref(null)
const cancelButton = ref(null)
const busy = ref(false)
const message = ref('')
const error = ref('')

watch(devices, () => {
  message.value = ''
  error.value = ''
}, { deep: true, flush: 'sync' })

function toggleEditor() {
  open.value = !open.value
  askReset.value = false
}

async function confirmReset() {
  askReset.value = true
  await nextTick()
  cancelButton.value?.focus()
}

async function cancelReset() {
  askReset.value = false
  await nextTick()
  resetButton.value?.focus()
}

async function resetDefaults() {
  try {
    await store.dispatch('RESET_SIZE_DEFAULTS')
    askReset.value = false
    error.value = ''
    message.value = 'Factory defaults restored. Current run kept.'
    await nextTick()
    addButton.value?.focus()
  } catch (cause) {
    error.value = cause.message || 'Could not restore factory defaults.'
  }
}

async function addCustom() {
  open.value = true
  askReset.value = false
  store.commit('ADD_CUSTOM_SIZE')
  await nextTick()
  const input = tableBody.value?.lastElementChild?.querySelector('input')
  input?.focus()
  input?.select()
}

function setDimension(device, dimension, input) {
  store.commit('SET_RUN_SIZE', { deviceName: device.deviceName, dimension: dimension.toLowerCase(), value: input.value === '' ? '' : input.valueAsNumber })
}

async function removeDevice(device) {
  const index = devices.value.indexOf(device)
  store.commit('REMOVE_SELECTED_DEVICES', device)
  await nextTick()
  const remaining = tableBody.value?.rows
  const next = remaining?.[Math.min(index, remaining.length - 1)]?.querySelector('.remove')
  const target = next || addButton.value
  target?.focus()
}

async function performAction(action) {
  message.value = ''
  error.value = ''
  busy.value = true
  try {
    if (action === 'save') {
      await store.dispatch('SAVE_SIZE_DEFAULTS')
      message.value = 'Defaults saved for future runs.'
    } else if (action === 'use') {
      store.commit('USE_SIZE_DEFAULTS')
      message.value = 'Saved defaults applied to this run.'
    } else {
      store.commit('RESET_SELECTED_DEVICES')
      message.value = 'Current run cleared.'
    }
    await nextTick()
    addButton.value?.focus()
  } catch (cause) {
    error.value = cause.message || 'Could not save size defaults.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.run-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px 16px; }
h1 { font-size: clamp(25px, 2.5vw, 36px); letter-spacing: -.04em; line-height: 1.05; font-weight: 900; }
.run-summary { margin-top: 3px; color: var(--muted); font-size: 14px; }
.head-actions, .run-tools, .reset-confirm { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.head-actions button, .utility, .clear {
  background: var(--panel); color: var(--text); font: inherit; font-weight: 600;
  border: 1px solid var(--line); border-radius: 4px; padding: 5px 10px; cursor: pointer;
}
.head-actions button { min-height: 36px; }
.utility:disabled { color: var(--muted); opacity: .6; cursor: default; }
.head-actions button:hover, .utility:enabled:hover, .clear:hover { border-color: var(--accent); }
#add-custom-size { color: var(--accent); }
.caret { display: inline-block; vertical-align: .18em; width: 6px; height: 6px; border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); margin-left: 5px; }
[aria-expanded="true"] .caret { transform: rotate(225deg); vertical-align: 0; }
.editor { margin-top: 12px; padding: 14px; background: var(--panel); border: 1px solid var(--line); border-radius: 5px; }
.reset-confirm { margin-top: 12px; font-size: 14px; }
.reset-confirm p { flex-basis: 100%; }
.size-table { width: 100%; table-layout: fixed; border-collapse: collapse; margin-top: 15px; text-align: left; }
.size-table thead th { font-size: 13px; color: var(--muted); font-weight: 600; }
.dimension-head { width: 19%; }
.dimension-head span { font-weight: 400; }
.remove-head { width: 32px; }
.size-table td, .size-table th { padding: 3px 8px 3px 0; }
.size-table tbody th { font-size: 16px; line-height: 1.22; font-weight: 600; overflow-wrap: anywhere; }
.size-table td:last-child { padding-right: 0; text-align: right; }
.size-table input { box-sizing: border-box; width: 100%; min-width: 0; max-width: 100%; color: var(--text); background: var(--field); border: 1px solid var(--line); border-radius: 5px; padding: 5px 8px; font: inherit; font-size: 15px; line-height: 1.3; font-variant-numeric: tabular-nums; }
.size-table input:invalid { border-color: var(--accent); }
.remove, .clear { border: 0; background: transparent; color: var(--muted); }
.run-sizes .remove { width: 29px; height: 29px; padding: 0; border-radius: 4px; font-weight: 400; font-size: 23px; line-height: 1; }
.remove:hover, .clear:hover { color: var(--accent); }
.empty-run { padding: 15px 0; margin: 6px 0 0; font-size: 15px; line-height: 1.4; color: var(--muted); }
.run-tools { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 12px; }
.clear { margin-left: auto; padding: 6px; }
.notice, .error { margin: 8px 0 0; font-size: 14px; line-height: 1.35; color: var(--muted); }
.error { color: var(--accent); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 600px) {
  .dimension-head { width: 22%; }
  .size-table input { padding: 5px 3px; }
}
</style>
