<template>
  <div class="input">
    <label for="quality">JPEG quality <output for="quality">{{ quality }}%</output></label>
    <input id="quality" v-model.number="quality" type="range" min="1" max="100">
  </div>
</template>

<script>
export default {
  computed: {
    quality: {
      get() { return this.$store.state.quality; },
      set(value) { this.$store.commit("SET_STATE", { key: "quality", value }); },
    },
  },
};
</script>

<style scoped>
label { display: flex; justify-content: space-between; }
output { color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
