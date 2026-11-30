<template>
  <div class="progress" aria-live="polite">
    <transition name="custom" mode="out-in">
      <div v-if="!run.done" class="inner" key="generating">
        <h1>Taking screenshots…</h1>
        <div class="counter">{{ run.count }}/{{ run.total }}</div>
        <h3>{{ run.device }}</h3>
        <ul><li v-for="(url, index) in run.recent" :key="index">{{ url }}</li></ul>
      </div>
      <div v-else class="inner" key="done">
        <h1>{{ run.error ? 'Capture stopped' : 'Capture complete' }}</h1>
        <p>{{ run.count }} of {{ run.total }} screenshots saved.</p>
        <p v-if="run.error" class="error" role="alert">{{ run.error }}</p>
        <button @click="$store.commit('SET_STATE', { key: 'generating', value: false })">Close</button>
      </div>
    </transition>
  </div>
</template>

<script>
export default {
  computed: {
    run() { return this.$store.state.run; },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/scss/_variables.scss";

.progress {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  > .inner {
    padding: $base-margin * 2;
    margin-top: 100px;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    margin-left: auto;
    margin-right: auto;
    background: $brand-one;
    text-align: center;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    position: relative;
  }
}
 .error { max-width: 90%; max-height: 8em; overflow: auto; overflow-wrap: anywhere; font-size: 16px; }
h1 {
  font-size: 20px;
}
.counter {
  font-size: 30px;
  font-weight: 700;
}
ul {
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column-reverse;
  overflow: hidden;
  height: 4em;
  font-size: 14px;
  li {
    list-style: none;
    opacity: 0;
    &:nth-child(1) {
      opacity: 1;
    }
    &:nth-child(2) {
      opacity: 0.6;
    }
    &:nth-child(3) {
      opacity: 0.3;
    }
  }
}
button {
  position: absolute;
  bottom: 30px;
  text-transform: uppercase;
  font-size: 16px;
  left: 50%;
  transform: translateX(-50%);
  background-color: transparent;
  text-decoration: underline;
  width: auto;
  &:hover {
    transform: translate(-50%);
  }
  // width: auto;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
</style>