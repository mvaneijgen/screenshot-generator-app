<template>
  <ul class="device-grid">
    <DeviceSingle v-for="item in type" :key="item.deviceName" :item="item" />
  </ul>
</template>

<script setup>
import DeviceSingle from './DeviceSingle.vue'
defineProps({ type: { type: Array, required: true } })
</script>

<style scoped>
.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
  gap: 10px;
  padding: 0;
  margin: 0;
  list-style: none;
}
</style>
