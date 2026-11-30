<template>
  <div class="content">
    <div class="input">
      <label for="folderPath">Save destination</label>
      <input id="folderPath" :value="$store.state.path" placeholder="Choose an output folder"
        @input="$store.commit('SET_PATH', $event.target.value)">
      <div class="description">
        Enter a folder path or <button type="button" class="btn-none" @click="choose">browse folders</button>.
      </div>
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
