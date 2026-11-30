<template>
  <li>
    <button
      type="button" class="device-card" :aria-pressed="Boolean(runDevice)"
      :title="description" :aria-description="description" @click="toggle"
    >
      <span class="card-copy">
        <strong>{{ item.deviceName }}</strong>
        <span class="dimensions">
          <span v-if="validSize(displayed)">{{ displayed.width }} × {{ displayed.height }} px</span>
          <span v-else>Set dimensions</span>
          <svg v-if="runDevice" class="check" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8 3 3 7-7" /></svg>
        </span>
        <span class="device-features">{{ item.deviceScaleFactor }}× pixel ratio<span v-if="item.touch"> · Touch</span></span>
      </span>
      <svg viewBox="0 0 24 24" class="device-icon" aria-hidden="true">
        <component :is="icons[item.type] || IconDesktop" />
      </svg>
    </button>
  </li>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { validSize } from '../../store/size-defaults.js'
import IconPhone from '../Icons/IconPhone.vue'
import IconPhoneAlt from '../Icons/IconPhoneAlt.vue'
import IconTablet from '../Icons/IconTablet.vue'
import IconLaptop from '../Icons/IconLaptop.vue'
import IconDesktop from '../Icons/IconDesktop.vue'

const props = defineProps({ item: { type: Object, required: true } })
const store = useStore()
const icons = { phone: IconPhone, phoneAlt: IconPhoneAlt, tablet: IconTablet, laptop: IconLaptop, desktop: IconDesktop }
const runDevice = computed(() => store.getters.getSelectedDevices.find(device => device.deviceName === props.item.deviceName))
const displayed = computed(() => runDevice.value && validSize(runDevice.value) ? runDevice.value : props.item)
const description = computed(() => {
  const preset = props.item
  const parts = [preset.deviceScaleFactor + '× pixel ratio', preset.touch ? 'Touch enabled' : 'No touch']
  if (store.state.savedSizes.some(device => device.deviceName === preset.deviceName)) parts.unshift('Saved default')
  if (runDevice.value && (runDevice.value.width !== preset.width || runDevice.value.height !== preset.height)) {
    parts.unshift('Preset ' + preset.width + ' × ' + preset.height + ' px', validSize(runDevice.value)
      ? 'Current run ' + runDevice.value.width + ' × ' + runDevice.value.height + ' px'
      : 'Current run dimensions incomplete')
  }
  return parts.join(' · ')
})
function toggle() {
  store.commit(runDevice.value ? 'REMOVE_SELECTED_DEVICES' : 'ADD_SELECTED_DEVICES', props.item)
}
</script>

<style scoped>
li { min-width: 0; }
.device-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 22px;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: 72px;
  height: 100%;
  padding: 9px 12px;
  border: 1px solid #455571;
  border-radius: 2px;
  background: var(--panel);
  color: var(--text);
  box-shadow: 3px 3px 0 #0a1120;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: transform 110ms ease-out, box-shadow 110ms ease-out, border-color 110ms ease-out;
}
.device-features { display: none; }
.card-copy { display: grid; gap: 3px; min-width: 0; }
strong { font-size: 16px; font-weight: 700; line-height: 1.1; overflow-wrap: anywhere; }
.dimensions { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; color: var(--muted); font-size: 13px; line-height: 1.15; font-variant-numeric: tabular-nums; }
.device-icon { width: 22px; height: 22px; color: #9baec9; }
.device-icon :deep(path) { fill: currentColor; }
.check { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 2.3; stroke-linecap: round; stroke-linejoin: round; }
.device-card[aria-pressed="true"] { color: #172034; background: var(--accent); border-color: #ff9b86; }
.device-card[aria-pressed="true"] .dimensions, .device-card[aria-pressed="true"] .device-icon { color: inherit; }
@media (min-width: 1100px) and (min-height: 780px) {
  .device-card {
    min-height: clamp(80px, calc(18vh - 64px), 104px);
    grid-template-columns: minmax(0, 1fr) 25px;
    padding: 12px 13px;
    box-shadow: 4px 4px 0 #0a1120;
  }
  .device-icon { width: 25px; height: 25px; }
  .device-features { display: block; color: var(--muted); font-size: 12px; line-height: 1.15; }
  .device-card[aria-pressed="true"] .device-features { color: inherit; }
}
@media (hover: hover) {
  .device-card:hover { border-color: #96a8c5; box-shadow: 4px 4px 0 #0a1120; transform: translate(-1px, -1px); }
}
.device-card:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
.device-card:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 #0a1120; }
@media (prefers-reduced-motion: reduce) {
  .device-card { transition: none; }
  .device-card:hover, .device-card:active { transform: none; }
}
</style>
