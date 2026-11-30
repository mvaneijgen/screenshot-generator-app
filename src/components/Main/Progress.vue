<template>
  <section v-if="run" class="capture-progress" aria-labelledby="capture-heading">
    <h1 id="capture-heading" aria-live="polite">{{ title }}</h1>
    <p class="scope">{{ run.pages }} {{ run.pages === 1 ? 'page' : 'pages' }} × {{ run.sizes }} {{ run.sizes === 1 ? 'screen size' : 'screen sizes' }}</p>
    <div class="capture-status">
      <div class="progress-label">
        <label for="completed-files">Screenshots saved</label>
        <strong>{{ run.count }} / {{ run.total }}</strong>
      </div>
      <progress id="completed-files" :value="run.count" :max="run.total"></progress>
      <p v-if="run.error" class="error" role="alert">{{ run.error }}</p>
      <div v-if="run.recent.length" class="recent">
        <h2>Last saved</h2>
        <p>{{ run.device }}</p>
        <ul>
          <li v-for="(url, index) in run.recent" :key="index">{{ url }}</li>
        </ul>
      </div>
      <div class="destination">
        <h2>Save destination</h2>
        <p>{{ run.directory }}</p>
      </div>
      <button v-if="run.done" @click="$store.commit('SET_STATE', { key: 'generating', value: false })">Close</button>
    </div>
  </section>
</template>

<script>
export default {
  computed: {
    run() { return this.$store.state.run; },
    title() {
      if (this.run.error) return "Capture stopped";
      return this.run.done ? "Capture complete" : "Taking screenshots…";
    },
  },
};
</script>

<style scoped>
.capture-progress { max-width: 820px; margin-inline: auto; padding: clamp(28px, 5vw, 72px) clamp(18px, 4vw, 54px); }
h1 { font-size: clamp(32px, 4vw, 46px); letter-spacing: -.035em; line-height: 1.1; }
.scope { margin-top: 8px; color: var(--muted); font-size: 17px; }
.capture-status { padding: clamp(18px, 3vw, 32px); margin-top: 27px; border-radius: 12px; border: 1px solid var(--line); background: var(--panel); }
.progress-label { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; }
.progress-label strong { font-variant-numeric: tabular-nums; font-size: 22px; }
progress { appearance: none; display: block; width: 100%; height: 7px; margin-top: 8px; }
progress::-webkit-progress-bar { background: var(--line); border-radius: 10px; }
progress::-webkit-progress-value { background: var(--accent); border-radius: 10px; }
h2 { font-size: 16px; margin-bottom: 4px; }
.recent, .destination { margin-top: 22px; }
.recent p, .destination p, ul { font-size: 15px; color: var(--muted); overflow-wrap: anywhere; }
ul { padding: 0; list-style: none; margin: 4px 0 0; }
.error { margin-top: 18px; color: #ffb09e; overflow-wrap: anywhere; }
button { padding: 7px 18px; margin-top: 22px; border: 1px solid var(--line); border-radius: 6px; background: var(--field); font-weight: 600; }
button:hover { border-color: var(--accent); }
</style>
