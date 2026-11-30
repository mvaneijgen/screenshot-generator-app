<template>
  <div class="content">
    <div class="input">
      <div class="folder-heading">
        <label for="folderPath">Save destination</label>
        <button type="button" @click="choose">Browse…</button>
      </div>
      <input id="folderPath" :value="$store.state.path" :title="$store.state.path" placeholder="Choose an output folder"
        @input="$store.commit('SET_PATH', $event.target.value)">
    </div>
  </div>
</template>

<script>
export default {
  methods: {
    async choose() {
      const directory = await window.screenshotApp.chooseDirectory();
      if (directory) this.$store.commit("SET_PATH", directory);
    },
  },
};
</script>

<style scoped>
.folder-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
button { padding: 0 2px; color: var(--accent); border: 0; background: transparent; font-size: 14px; font-weight: 600; }
button:hover { text-decoration: underline; }
</style>
