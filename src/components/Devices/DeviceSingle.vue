<template>
  <li>
    <button type="button" class="device-card" :aria-pressed="selected" @click="toggle">
      <span class="card-top">
        <svg viewBox="0 0 24 24" class="device-icon" aria-hidden="true">
          <component :is="icons[item.type] || IconDesktop" />
        </svg>
        <span class="check" aria-hidden="true">
          <svg v-if="selected" viewBox="0 0 16 16"><path d="m3 8 3 3 7-7"/></svg>
        </span>
      </span>
      <strong>{{ item.deviceName }}</strong>
      <span class="specs">{{ item.width }} × {{ item.height }} px <span>·</span> {{ item.deviceScaleFactor }}× DPR<span v-if="item.touch"> · Touch</span></span>
    </button>
  </li>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import IconPhone from '../Icons/IconPhone.vue'
import IconPhoneAlt from '../Icons/IconPhoneAlt.vue'
import IconTablet from '../Icons/IconTablet.vue'
import IconLaptop from '../Icons/IconLaptop.vue'
import IconDesktop from '../Icons/IconDesktop.vue'

const props = defineProps({ item: { type: Object, required: true } })
const store = useStore()
const icons = { phone: IconPhone, phoneAlt: IconPhoneAlt, tablet: IconTablet, laptop: IconLaptop, desktop: IconDesktop }
const selected = computed(() => store.getters.getSelectedDevices.some(device => device.deviceName === props.item.deviceName))
function toggle() {
  store.commit(selected.value ? 'REMOVE_SELECTED_DEVICES' : 'ADD_SELECTED_DEVICES', props.item)
}
</script>

<style scoped>
li { min-width: 0; }
.device-card { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: stretch; gap: 4px; text-align: left; color: var(--text); background: var(--panel); border: 1px solid var(--line); border-radius: 8px; padding: 13px 15px; cursor: pointer; font: inherit; }
.device-card:hover { border-color: var(--muted); }
.device-card[aria-pressed="true"] { background: #272534; border-color: var(--accent); }
.device-card:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 4px; }
.device-icon { width: 23px; height: 23px; color: var(--muted); }
.device-icon :deep(path) { fill: currentColor; }
[aria-pressed="true"] .device-icon { color: var(--accent); }
.check { box-sizing: border-box; display: grid; place-items: center; width: 17px; height: 17px; border: 1px solid var(--line); border-radius: 50%; }
[aria-pressed="true"] .check { background: var(--accent); border-color: var(--accent); }
.check svg { width: 13px; height: 13px; fill: none; stroke: var(--panel); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
strong { font-size: 17px; line-height: 1.2; }
.specs { color: var(--muted); font-size: 13px; line-height: 1.25; font-variant-numeric: tabular-nums; }
.specs span { white-space: nowrap; }
</style>
