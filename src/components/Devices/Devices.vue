<template>
  <div class="device-workspace">
    <RunSizes />
    <section v-for="group in groups" :key="group.key" class="device-family" :aria-labelledby="'family-' + group.key">
      <h2 :id="'family-' + group.key">{{ group.label }}</h2>
      <DeviceTypes :type="group.devices" />
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import DeviceTypes from './DeviceTypes.vue'
import RunSizes from './RunSizes.vue'

const store = useStore()
const families = [['phones', 'Phones'], ['computers', 'Computers'], ['tablets', 'Tablets']]
const groups = computed(() => {
  const result = families.map(([key, label]) => ({ key, label, devices: store.getters.getTypeDevices(key) }))
  const presetNames = new Set(result.flatMap(group => group.devices.map(device => device.deviceName)))
  const custom = new Map()
  for (const device of [...store.state.savedSizes, ...store.state.selectedDevices]) {
    if (!presetNames.has(device.deviceName) && !custom.has(device.deviceName)) {
      custom.set(device.deviceName, device)
    }
  }
  if (custom.size) result.push({ key: 'custom', label: 'Custom sizes', devices: [...custom.values()] })
  return result
})
</script>

<style scoped>
.device-workspace {
  max-width: 1560px;
  margin-inline: auto;
  padding: clamp(18px, 2.5vw, 38px) clamp(18px, 2.6vw, 42px) 32px;
}
.device-family { margin-top: clamp(16px, 2.1vh, 24px); }
.device-family h2 {
  position: relative;
  width: fit-content;
  margin: 0 0 -3px -2px;
  color: #9caed5;
  font-size: clamp(38px, 4.4vw, 70px);
  font-weight: 900;
  letter-spacing: -.055em;
  line-height: .92;
}
.device-family :deep(ul) { position: relative; }
@media (min-width: 1100px) and (min-height: 780px) {
  .device-family { margin-top: clamp(18px, 2.6vh, 30px); }
  .device-family h2 { font-size: clamp(54px, min(6.8vw, 9.5vh), 90px); margin-bottom: -5px; }
}
@media (max-width: 740px) { .device-family { margin-top: 24px; } }
</style>
