<template>
  <div class="content">
    <div class="input">
      <label for="pages-per-type">Pages per type</label>
      <select id="pages-per-type" v-model.number="pagesPerType">
        <option v-for="count in [1, 2, 3, 5]" :key="count" :value="count">{{ count }}</option>
        <option :value="0">All</option>
      </select>
      <p class="description">Keeps standard WordPress pages. When a sitemap has no type information, shared URL paths help identify repeated types.</p>
      <details v-if="reducedGroups.length" class="description">
        <summary>Types sampled ({{ reducedGroups.length }})</summary>
        <ul>
          <li v-for="group in reducedGroups" :key="group.label">
            {{ group.label }} — {{ Math.min(pagesPerType, group.urls.length) }} of {{ group.urls.length }}
          </li>
        </ul>
      </details>
    </div>
    <div class="input">
      <label for="amount">Capture percentage</label>
      <input id="amount" v-model.number="amount" type="range" min="1" max="100">
      <div class="description" aria-live="polite">
        <strong>{{ amount }}%</strong> of {{ representativeCount }} representative {{ representativeCount === 1 ? 'page' : 'pages' }}.
        <span v-if="total"><strong>{{ selectedCount }} of {{ total }}</strong> {{ total === 1 ? 'sitemap page' : 'sitemap pages' }} will be captured at each size.</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  computed: {
    pagesPerType: {
      get() { return this.$store.state.pagesPerType; },
      set(value) { this.$store.commit("SET_STATE", { key: "pagesPerType", value }); },
    },
    amount: {
      get() { return this.$store.state.amount; },
      set(value) { this.$store.commit("SET_STATE", { key: "amount", value }); },
    },
    total() {
      return this.$store.getters.getSitemap.length;
    },
    selectedCount() {
      return this.$store.getters.getSitemapLength;
    },
    reducedGroups() {
      if (!this.pagesPerType) return [];
      return this.$store.getters.getPageGroups.filter(group => group.limited && group.urls.length > this.pagesPerType);
    },
    representativeCount() {
      return this.total - this.reducedGroups.reduce((removed, group) => removed + group.urls.length - this.pagesPerType, 0);
    },
  },
};
</script>

<style scoped>
label { margin-bottom: 0.1em; }
.description { margin: 0.5em 0 0; }
summary { cursor: pointer; }
ul { margin: 0.35em 0 0; padding-left: 1.25em; }
</style>
