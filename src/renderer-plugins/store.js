import store from '../store/index.js'

export default defineNuxtPlugin(({ vueApp }) => {
  if (import.meta.client) store.dispatch('LOAD_SIZE_DEFAULTS')
  vueApp.use(store)
})
