<template>
  <section class="device-workspace" aria-labelledby="sizes-title">
    <header class="workspace-title">
      <h1 id="sizes-title">Screen sizes</h1>
      <p>Set the viewports for this capture. Save your usual sizes for future runs.</p>
    </header>

    <RunSizes />

    <section class="preset-library" aria-labelledby="presets-title">
      <h2 id="presets-title">Device presets</h2>
      <fieldset class="categories">
        <legend class="sr-only">Preset category</legend>
        <label v-for="item in categories" :key="item.key" :class="{ active: category === item.key }">
          <input v-model="category" class="sr-only" type="radio" name="preset-category" :value="item.key">
          {{ item.label }}<span v-if="item.key === 'saved'" class="count">{{ saved.length }}</span>
        </label>
      </fieldset>

      <template v-if="category === 'saved'">
        <p v-if="!saved.length" class="library-empty">No saved defaults yet. Choose your sizes, then select <strong>Save as defaults</strong>.</p>
        <template v-else>
          <DeviceTypes :type="saved" />
          <div v-if="confirmReset" class="reset-confirm" role="group" aria-label="Confirm factory reset">
            <span>Remove all saved sizes and restore the factory preset dimensions?</span>
            <div>
              <button ref="cancelResetButton" type="button" class="small-button" @click="cancelReset">Cancel</button>
              <button type="button" class="small-button danger" :disabled="resetting" @click="resetDefaults">Restore factory defaults</button>
            </div>
          </div>
          <button v-else ref="restoreButton" type="button" class="reset-link" @click="requestReset">Restore factory defaults</button>
        </template>
      </template>
      <DeviceTypes v-else :type="$store.getters.getTypeDevices(category)" />
      <p v-if="resetMessage" class="status" role="status">{{ resetMessage }}</p>
      <p v-if="resetError" class="status error" role="alert">{{ resetError }}</p>
    </section>
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useStore } from 'vuex'
import DeviceTypes from './DeviceTypes.vue'
import RunSizes from './RunSizes.vue'

const store = useStore()
const category = ref('computers')
const categories = [
  { key: 'computers', label: 'Computers' },
  { key: 'phones', label: 'Phones' },
  { key: 'tablets', label: 'Tablets' },
  { key: 'saved', label: 'Saved defaults' },
]
const saved = computed(() => store.state.savedSizes)
const confirmReset = ref(false)
const resetting = ref(false)
const resetMessage = ref('')
const resetError = ref('')
const cancelResetButton = ref(null)
const restoreButton = ref(null)
watch(category, () => {
  confirmReset.value = false
  resetMessage.value = ''
  resetError.value = ''
})

async function requestReset() {
  confirmReset.value = true
  await nextTick()
  cancelResetButton.value?.focus()
}

async function cancelReset() {
  confirmReset.value = false
  await nextTick()
  restoreButton.value?.focus()
}

async function resetDefaults() {
  resetting.value = true
  resetError.value = ''
  try {
    await store.dispatch('RESET_SIZE_DEFAULTS')
    confirmReset.value = false
    resetMessage.value = 'Factory defaults restored. Your current run is ready to edit.'
    await nextTick()
    document.querySelector('input[name="preset-category"]:checked')?.focus()
  } catch (error) {
    resetError.value = error.message || 'Could not restore factory defaults.'
  } finally {
    resetting.value = false
  }
}
</script>

<style scoped>
.device-workspace { padding: clamp(20px, 3vw, 44px); max-width: 1200px; margin: 0 auto; color: var(--text); }
.workspace-title { margin: 0 0 25px; }
.workspace-title h1 { margin: 0; color: var(--text); font-size: clamp(30px, 3.2vw, 44px); line-height: 1.05; letter-spacing: -.035em; font-weight: 700; }
.workspace-title p, .library-empty, .status { color: var(--muted); font-size: 15px; line-height: 1.45; margin: 8px 0 0; }
.preset-library { margin-top: 30px; }
.preset-library h2 { margin: 0 0 12px; color: var(--text); font-size: 24px; line-height: 1.1; letter-spacing: -.02em; }
.categories { display: flex; flex-wrap: wrap; gap: 5px; border: 0; padding: 0; margin: 0 0 16px; }
.categories label { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border: 1px solid transparent; border-radius: 6px; font: inherit; font-size: 15px; font-weight: 600; color: var(--muted); cursor: pointer; }
.categories label:hover { background: var(--field); color: var(--text); }
.categories label.active { border-color: var(--line); background: var(--panel); color: var(--text); }
.categories label:has(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
.count { font-size: 12px; color: var(--muted); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.reset-link, .small-button { font: inherit; font-weight: 600; font-size: 14px; width: auto; border-radius: 5px; cursor: pointer; }
.reset-link { display: inline-block; margin-top: 14px; padding: 3px 0; background: transparent; border: 0; color: var(--muted); text-decoration: underline; text-underline-offset: 3px; }
.reset-confirm { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-top: 14px; font-size: 14px; }
.small-button { border: 1px solid var(--line); color: var(--text); background: var(--field); padding: 6px 10px; margin-right: 4px; }
.small-button.danger, .error { color: var(--accent); }
button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.library-empty { border: 1px dashed var(--line); border-radius: 8px; padding: 22px 18px; }
</style>
