<template>
  <div class="content">
    <div class="input">
      <label for="url">Sitemap URL</label>
      <input id="url" type="url" :value="getURL" placeholder="https://example.com/sitemap.xml"
             aria-describedby="sitemap-status" :aria-invalid="Boolean(error)"
             @input="scheduleLoad($event.target.value)" @keydown.enter.prevent="scheduleLoad(getURL, 0)">
      <div id="sitemap-status" class="description" :class="{ error: error }" aria-live="polite">{{ error || status }}</div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  data() {
    return { error: '', status: '', timer: null, revision: 0 };
  },
  computed: {
    ...mapGetters(['getURL']),
  },
  beforeUnmount() {
    clearTimeout(this.timer);
    this.revision++;
    this.$store.commit('SET_LOADING', false);
  },
  methods: {
    scheduleLoad(value, delay = 450) {
      clearTimeout(this.timer);
      const revision = ++this.revision;
      this.error = '';
      this.$store.commit('SET_URL', value);
      this.$store.commit('SET_SITEMAP', []);
      const url = value.trim();
      this.$store.commit('SET_LOADING', Boolean(url));
      this.status = url ? 'Reading sitemap…' : '';
      if (url) this.timer = setTimeout(() => this.load(url, revision), delay);
    },
    async load(url, revision) {
      try {
        if (!/^https?:\/\//i.test(url) || !URL.canParse(url)) {
          throw new Error('Enter a full HTTP or HTTPS sitemap URL.');
        }
        const result = await window.screenshotApp.loadSitemap(url);
        if (revision !== this.revision) return;
        this.$store.commit('SET_SITEMAP', result);
        const count = result.urls.length;
        this.status = `${count} ${count === 1 ? 'page' : 'pages'} found.`;
      } catch (error) {
        if (revision !== this.revision) return;
        this.error = error.message.replace(/^Error invoking remote method 'load-sitemap': (Error: )?/, '');
        this.status = '';
      } finally {
        if (revision === this.revision) this.$store.commit('SET_LOADING', false);
      }
    },
  },
};
</script>

<style scoped>
#sitemap-status:empty { display: none; }
#sitemap-status.error { color: #ffb09e; }
</style>
