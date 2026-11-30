<template>
  <aside class="run-sidebar" aria-label="Capture configuration">
    <header class="brand">
      <svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M12 5H6a1 1 0 0 0-1 1v6m15-7h6a1 1 0 0 1 1 1v6M5 20v6a1 1 0 0 0 1 1h6m15-7v6a1 1 0 0 1-1 1h-6" />
        <rect x="11" y="11" width="10" height="10" rx="2" />
      </svg>
      <span class="brand-name">Screenshot <strong>Generator</strong></span>
    </header>

    <div class="configuration-scroll">
      <fieldset :disabled="generating" aria-label="Run settings">
        <Sitemap />
        <LimitAmount />
        <FileStorage />
        <AdvancedSidebar />
      </fieldset>
    </div>

    <footer class="run-footer">
      <SidebarResult />
      <Generate />
    </footer>
  </aside>
</template>

<script>
import Sitemap from './Sitemap.vue';
import LimitAmount from './Advanced/LimitAmount.vue';
import FileStorage from './FileStorage.vue';
import AdvancedSidebar from './Advanced/Sidebar.vue';
import SidebarResult from './SidebarResult.vue';
import Generate from './Generate.vue';

export default {
  components: { Sitemap, LimitAmount, FileStorage, AdvancedSidebar, SidebarResult, Generate },
  computed: {
    generating() { return this.$store.state.generating; },
  },
};
</script>

<style scoped>
.run-sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100vh;
  height: 100dvh;
  background: var(--panel);
  color: var(--text);
  border-right: 1px solid var(--line);
}
.brand {
  display: flex;
  align-items: center;
  flex: none;
  gap: 11px;
  padding: 44px 22px 21px;
  border-bottom: 1px solid var(--line);
  -webkit-app-region: drag;
  user-select: none;
}
.brand-mark {
  flex: 0 0 37px;
  width: 37px;
  height: 37px;
  padding: 4px;
  border-radius: 9px;
  color: var(--panel);
  background: var(--accent);
  stroke: currentColor;
  stroke-linecap: round;
  stroke-width: 2;
}
.brand-name {
  display: grid;
  gap: 2px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
}
.brand-name strong {
  color: var(--accent);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.configuration-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}
fieldset {
  display: grid;
  gap: 22px;
  min-inline-size: 0;
  margin: 0;
  padding: 22px;
  border: 0;
}
.run-footer {
  display: grid;
  flex: none;
  gap: 12px;
  padding: 16px 22px 20px;
  border-top: 1px solid var(--line);
}
@media (max-width: 740px) {
  .run-sidebar { position: static; height: auto; border-right: 0; }
  .brand { padding-top: 42px; }
  .configuration-scroll { overflow: visible; }
  .run-footer { border-bottom: 1px solid var(--line); }
}
</style>
