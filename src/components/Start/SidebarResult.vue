<template>
  <div class="run-estimate" aria-live="polite" aria-atomic="true">
    <div class="estimate-heading">
      <span>Run estimate</span>
      <strong>{{ total.toLocaleString() }} {{ total === 1 ? 'screenshot' : 'screenshots' }}</strong>
    </div>
    <p>{{ detail }}</p>
  </div>
</template>

<script>
export default {
  computed: {
    pages() { return this.$store.getters.getSitemapLength; },
    sizes() { return this.$store.getters.getSelectedDevices.length; },
    total() { return this.pages * this.sizes; },
    detail() {
      const { state, getters } = this.$store;
      if (state.loading) return 'Reading sitemap…';
      if (!this.pages) return 'Add a sitemap to choose pages.';
      if (!this.sizes) return 'Choose a screen size for this run.';
      if (!getters.getRunSizesValid) return 'Enter valid dimensions for each screen size.';
      if (!state.path.trim()) return 'Choose a folder to save screenshots.';
      return `${this.pages.toLocaleString()} ${this.pages === 1 ? 'page' : 'pages'} × ${this.sizes} screen ${this.sizes === 1 ? 'size' : 'sizes'}`;
    },
  },
};
</script>

<style scoped>
.estimate-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 3px 12px;
  font-size: 14px;
  font-weight: 600;
}
.estimate-heading strong { font-size: 17px; font-variant-numeric: tabular-nums; }
.run-estimate p { margin: 4px 0 0; color: var(--muted); font-size: 13px; line-height: 1.4; }
</style>
