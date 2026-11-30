<template>
  <div class="app-shell">
    <Sidebar />
    <main class="workspace">
      <Progress v-if="$store.state.generating" />
      <Devices v-else />
    </main>
  </div>
</template>

<script>
import Sidebar from "@/components/Start/Sidebar.vue";
import Devices from "@/components/Devices/Devices.vue";
import Progress from "@/components/Main/Progress.vue";

export default {
  components: { Sidebar, Devices, Progress },
  async mounted() {
    const { directory, chromePath } = await window.screenshotApp.defaults();
    this.$store.commit("SET_PATH", directory);
    this.$store.commit("SET_PATH_CHROME", chromePath);
  },
};
</script>

<style>
:root {
  color-scheme: dark;
  --bg: #172238;
  --panel: #101b30;
  --field: #152239;
  --line: #34435e;
  --text: #f3f5fa;
  --muted: #b3bfd2;
  --accent: #ff795e;
  --primary: var(--accent);
  --focus: #9ee6ea;
  font-family: "Source Sans Pro", sans-serif;
  font-size: 16px;
  line-height: 1.45;
  color: var(--text);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
button, input, textarea, select { font: inherit; }
button { color: inherit; cursor: pointer; }
button:disabled { cursor: default; }
button, a, input, select, textarea, summary { -webkit-app-region: no-drag; }
:focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
::selection { color: var(--panel); background: #b7edf0; }
h1, h2, h3, h4, p { margin: 0; }
.app-shell {
  display: grid;
  grid-template-columns: 336px minmax(0, 1fr);
  height: 100dvh;
}
.workspace {
  min-width: 0;
  overflow: auto;
  scrollbar-gutter: stable;
}
.input { display: grid; gap: 6px; min-width: 0; }
.input label { font-weight: 600; }
.input :is(input:not([type="range"]), textarea, select) {
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--field);
  color: var(--text);
}
.input :is(input, textarea)::placeholder { color: #9eaac0; }
.input textarea { resize: vertical; }
.input input[type="range"] { width: 100%; margin: 5px 0; accent-color: var(--accent); cursor: pointer; }
.input [aria-invalid="true"] { border-color: #ff9c89; }
.description { font-size: 14px; line-height: 1.4; color: var(--muted); overflow-wrap: anywhere; }
@media (min-width: 741px) and (max-width: 1050px) {
  .app-shell { grid-template-columns: 300px minmax(0, 1fr); }
}
@media (max-width: 740px) {
  .app-shell { display: block; height: auto; min-height: 100dvh; }
  .workspace { overflow: visible; scrollbar-gutter: auto; }
}
</style>
