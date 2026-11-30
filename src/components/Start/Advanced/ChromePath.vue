<template>
  <div class="input">
    <label for="filePath">Chrome executable</label>
    <input id="filePath" :value="getPathChrome" @input="updatePathChrome" aria-describedby="chrome-help">
    <p id="chrome-help" class="description">Find the executable path at <strong>chrome://version</strong>.</p>
  </div>
</template>

<script>
import { mapGetters } from "vuex";

export default {
  computed: {
    ...mapGetters({ getPathChrome: "getPathChrome" }),
  },
  methods: {
    updatePathChrome(e) {
      this.$store.commit("SET_PATH_CHROME", e.target.value);
    },
  },
};
</script>
