<template>
  <div class="sampling">
    <div class="sampling-control">
      <label for="pages-per-type">Pages per type</label>
      <select id="pages-per-type" v-model.number="pagesPerType" aria-describedby="sampling-hint">
        <option v-for="count in [1, 2, 3, 5]" :key="count" :value="count">{{ count }}</option>
        <option :value="0">All</option>
      </select>
    </div>
    <p id="sampling-hint">Limit repeated page types. Individual pages and listing pages stay in the sample.</p>

    <div v-if="total" class="sample-result">
      <p class="selection" aria-live="polite" aria-atomic="true">
        <strong>{{ selectedUrls.length.toLocaleString() }} of {{ total.toLocaleString() }} pages</strong> per size
      </p>
      <div class="meter" aria-hidden="true"><span :style="{ width: (100 * selectedUrls.length / total) + '%' }"></span></div>
      <details v-if="groups.some(group => group.limited)">
        <summary>View page types</summary>
        <dl>
          <div v-for="row in breakdown" :key="row.key">
            <dt>{{ row.label }}</dt>
            <dd>{{ row.selected.toLocaleString() }} of {{ row.total.toLocaleString() }}</dd>
          </div>
        </dl>
      </details>
    </div>
  </div>
</template>

<script>
export default {
  computed: {
    pagesPerType: {
      get() { return this.$store.state.pagesPerType; },
      set(value) { this.$store.commit('SET_STATE', { key: 'pagesPerType', value }); },
    },
    selectedUrls() { return this.$store.getters.getLimitSitemap; },
    total() { return this.$store.getters.getSitemap.length; },
    groups() { return this.$store.getters.getPageGroups; },
    breakdown() {
      const selected = new Set(this.selectedUrls);
      const individual = { key: 'individual', label: 'Individual & listing pages', selected: 0, total: 0 };
      const rows = [];
      for (const group of this.groups) {
        const count = group.urls.reduce((sum, url) => sum + Number(selected.has(url)), 0);
        if (group.limited) {
          rows.push({ key: group.urls[0], label: group.label, selected: count, total: group.urls.length });
        } else {
          individual.selected += count;
          individual.total += group.urls.length;
        }
      }
      return individual.total ? [individual, ...rows] : rows;
    },
  },
};
</script>

<style scoped>
.sampling-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.sampling-control label { color: var(--text); font-size: 14px; font-weight: 600; }
.sampling-control select {
  width: 74px;
  min-height: 34px;
  padding: 4px 8px;
  color: var(--text);
  background: var(--field);
  border: 1px solid var(--line);
  border-radius: 5px;
}
#sampling-hint, .selection {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.4;
}
.sample-result { margin-top: 11px; padding: 10px 12px; background: var(--field); border-radius: 6px; }
.selection { margin: 0; font-variant-numeric: tabular-nums; }
.selection strong { color: var(--text); font-size: 14px; }
.meter { height: 4px; margin-top: 7px; overflow: hidden; border-radius: 4px; background: var(--line); }
.meter span { display: block; min-width: 2px; height: 100%; background: var(--accent); border-radius: inherit; }
details { margin-top: 8px; font-size: 13px; }
summary { width: fit-content; color: var(--muted); font-weight: 600; cursor: pointer; }
summary:hover { color: var(--text); }
dl { margin: 8px 0 0; padding-top: 5px; border-top: 1px solid var(--line); }
dl div { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; padding: 2px 0; }
dt { overflow-wrap: anywhere; }
dd { flex: none; margin: 0; color: var(--muted); font-variant-numeric: tabular-nums; }
</style>
