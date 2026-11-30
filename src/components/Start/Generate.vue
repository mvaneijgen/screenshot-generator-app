<template>
  <button type="button" :disabled="!ready" @click="generate">Generate</button>
</template>

<script>
export default {
  computed: {
    ready() {
      const { state, getters } = this.$store;
      return !state.loading && !state.generating && getters.getSitemapLength > 0 &&
        getters.getSelectedDevices.length > 0 && getters.getRunSizesValid && state.path.trim();
    },
  },
  methods: {
    async generate() {
      if (!this.ready) return;
      const { state, getters, commit } = this.$store;
      const options = {
        urls: Number(state.amount) === 100 ? state.sitemap : getters.getLimitSitemap,
        devices: getters.getSelectedDevices,
        directory: state.path.trim(),
        chromePath: state.pathChrome.trim(),
        customCSS: state.customCSS,
        quality: Number(state.quality),
      };
      const run = { total: options.urls.length * options.devices.length, count: 0, device: "", recent: [], done: false, error: "" };
      const update = changes => {
        Object.assign(run, changes);
        commit("SET_STATE", { key: "run", value: { ...run } });
      };
      update({});
      commit("SET_STATE", { key: "advanced", value: false });
      commit("SET_STATE", { key: "generating", value: true });
      const unsubscribe = window.screenshotApp.onProgress(({ device, url }) => {
        update({ count: run.count + 1, device, recent: [url, ...run.recent].slice(0, 3) });
      });
      try {
        // Vue's reactive proxies cannot cross Electron's isolated renderer bridge.
        const count = await window.screenshotApp.generate(JSON.parse(JSON.stringify(options)));
        update({ count, done: true });
      } catch (error) {
        update({ done: true, error: error.message.replace(/^Error invoking remote method 'generate': Error: /, "") });
      } finally {
        unsubscribe();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/scss/_variables.scss";

button:disabled {
  background-color: $brand-dark-lighten;
  color: rgba($brand-light, 0.3);
  cursor: not-allowed;
  &:hover {
    transform: scale(1);
  }
}
</style>