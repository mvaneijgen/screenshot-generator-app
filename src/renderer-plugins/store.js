import store from '../store/index.js'

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(store)
})
