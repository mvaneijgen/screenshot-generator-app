<template>
  <div class="device-type">
    <ul class="device-grid">
      <DeviceSingle v-for="item in type" :key="item.deviceName" :item="item" />
    </ul>
  </div>
</template>

<script setup>
import DeviceSingle from './DeviceSingle.vue'
defineProps({ type: { type: Array, required: true } })
</script>

<style scoped>
.device-type { container-type: inline-size; }
.device-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 9px 10px;
  padding: 0 3px 3px 0;
  margin: 0;
  list-style: none;
}
@container (min-width: 375px) { .device-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (min-width: 575px) { .device-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@container (min-width: 795px) { .device-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
</style>
