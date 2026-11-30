<template>
  <div class="advanced">
    <button type="button" class="disclosure" :aria-expanded="open"
            aria-controls="advanced-controls" @click="toggle">
      Advanced settings <span class="chevron" aria-hidden="true"></span>
    </button>
    <div v-show="open" id="advanced-controls">
      <div class="input">
        <div class="percentage-label">
          <label for="amount">Capture percentage</label>
          <output for="amount">{{ amount }}%</output>
        </div>
        <input id="amount" v-model.number="amount" type="range" min="1" max="100"
               :aria-valuetext="amount + '%'" aria-describedby="amount-hint">
        <p id="amount-hint" class="description">Applies after the pages-per-type limit.</p>
      </div>
      <Quality />
      <CustomCSS />
      <ChromePath />
    </div>
  </div>
</template>

<script>
import ChromePath from './ChromePath.vue';
import CustomCSS from './CustomCSS.vue';
import Quality from './Quality.vue';

export default {
  components: { ChromePath, CustomCSS, Quality },
  computed: {
    open() { return this.$store.state.advanced; },
    amount: {
      get() { return this.$store.state.amount; },
      set(value) { this.$store.commit('SET_STATE', { key: 'amount', value }); },
    },
  },
  methods: {
    toggle() { this.$store.commit('SET_STATE', { key: 'advanced', value: !this.open }); },
  },
};
</script>

<style scoped>
.advanced { border-top: 1px solid var(--line); }
.disclosure {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 13px 0 2px;
  color: var(--text);
  background: transparent;
  border: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
}
.disclosure:hover { color: var(--accent); }
.chevron {
  width: 8px;
  height: 8px;
  margin: 0 4px 4px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(45deg);
}
[aria-expanded="true"] .chevron { margin-bottom: -4px; transform: rotate(225deg); }
#advanced-controls { display: grid; gap: 20px; padding-top: 18px; }
.percentage-label { display: flex; align-items: baseline; justify-content: space-between; }
.percentage-label output { color: var(--text); font-size: 14px; font-variant-numeric: tabular-nums; }
#amount { width: 100%; accent-color: var(--accent); }
</style>
