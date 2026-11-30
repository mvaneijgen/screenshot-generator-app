import { createStore } from 'vuex'
import { groupPages, selectPages } from './page-selection.js'

import { customSize, loadSizeDefaults, persistSizeDefaults, validSize } from './size-defaults.js'

function withSavedDimensions(state, device) {
  return state.savedSizes.find(saved => saved.deviceName === device.deviceName) ?? device
}

export default createStore({
  state: {
    selectedDevices: [],
    savedSizes: [],
    //------------------------------------------------------//
    // 📱 Phones
    //------------------------------------------------------//
    phones: [
      {
        deviceName: "iPhone 6/7/8/SE",
        width: 375,
        height: 667,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X) AppleWebKit/602.1.50 (KHTML, like Gecko) CriOS/56.0.2924.75 Mobile/14E5239e Safari/602.1",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "iPhone 6/7/8 Plus",
        width: 414,
        height: 736,
        deviceScaleFactor: 3,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X) AppleWebKit/602.1.50 (KHTML, like Gecko) CriOS/56.0.2924.75 Mobile/14E5239e Safari/602.1",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "iPhone X/11/12",
        width: 375,
        height: 812,
        deviceScaleFactor: 3,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 10_3 like Mac OS X) AppleWebKit/602.1.50 (KHTML, like Gecko) CriOS/56.0.2924.75 Mobile/14E5239e Safari/602.1",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "iPhone 5/SE",
        width: 320,
        height: 568,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "iPhone 4",
        width: 320,
        height: 480,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "Samsung Galaxy S8/S9",
        width: 360,
        height: 740,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (Linux; Android 4.4.2; Nexus 4 Build/KOT49H) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/%s Mobile Safari/537.36",
        touch: true,
        mobile: true,
        type: "phone"
      },
      {
        deviceName: "Samsung Galaxy S10/S10+",
        width: 412,
        height: 869,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (Linux; Android 4.4.2; Nexus 4 Build/KOT49H) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/%s Mobile Safari/537.36",
        touch: true,
        mobile: true,
        type: "phone"
      },
    ],
    //------------------------------------------------------//
    // 💻 Laptop
    //------------------------------------------------------//
    laptops: [
      {
        deviceName: "Laptop with touch",
        width: 1280,
        height: 950,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "laptop"
      },
      {
        deviceName: "Laptop with HiDPI screen",
        width: 1440,
        height: 900,
        deviceScaleFactor: 2,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "laptop"
      },
      {
        deviceName: "Laptop with MDPI screen",
        width: 1280,
        height: 800,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "laptop"
      }
    ],
    //------------------------------------------------------//
    // 🖥 Desktop
    //------------------------------------------------------//
    desktops: [
      {
        deviceName: "Wide screen",
        width: 1280,
        height: 950,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "desktop"
      },
      {
        deviceName: "27 iMac",
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "desktop",
      },
      {
        deviceName: "Moderate desktop",
        width: 1920,
        height: 1080,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "desktop"
      }
    ],
    //------------------------------------------------------//
    // 🖥 Computers
    //------------------------------------------------------//
    computers: [
      {
        deviceName: "Moderate desktop",
        width: 1920,
        height: 1080,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "desktop"
      },
      {
        deviceName: "Wide screen",
        width: 1680,
        height: 1000,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "desktop"
      },
      {
        deviceName: "Large laptop",
        width: 1440,
        height: 900,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "laptop",
      },
      {
        deviceName: "Small laptop",
        width: 1280,
        height: 720,
        deviceScaleFactor: 1,
        userAgent: "",
        touch: false,
        mobile: false,
        type: "laptop"
      },
      // {
      //   deviceName: "Laptop with HiDPI screen",
      //   width: 1440,
      //   height: 900,
      //   deviceScaleFactor: 2,
      //   userAgent: "",
      //   touch: false,
      //   mobile: false,
      //   type: "laptop"
      // },
      // {
      //   deviceName: "Laptop with MDPI screen",
      //   width: 1280,
      //   height: 800,
      //   deviceScaleFactor: 1,
      //   userAgent: "",
      //   touch: false,
      //   mobile: false,
      //   type: "laptop"
      // }
    ],
    //------------------------------------------------------//
    // Tablets
    //------------------------------------------------------//
    tablets: [
      {
        deviceName: "iPad",
        width: 768,
        height: 1024,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPad; CPU OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "tablet",
      },
      {
        deviceName: "iPad Mini",
        width: 601,
        height: 962,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPad; CPU OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "tablet"
      },
      {
        deviceName: "iPad Pro 11",
        width: 834,
        height: 1194,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPad; CPU OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "tablet"
      },
      {
        deviceName: "Kindle Fire HDX",
        width: 800,
        height: 1280,
        deviceScaleFactor: 2,
        userAgent:
          "Mozilla/5.0 (iPad; CPU OS 9_1 like Mac OS X) AppleWebKit/601.1.46 (KHTML, like Gecko) Version/9.0 Mobile/13B143 Safari/601.1",
        touch: true,
        mobile: true,
        type: "tablet"
      },
      // {
      //   deviceName: "Blackberry PlayBook",
      //   width: 600,
      //   height: 1024,
      //   deviceScaleFactor: 1,
      //   userAgent:
      //     "Mozilla/5.0 (PlayBook; U; RIM Tablet OS 2.1.0; en-US) AppleWebKit/536.2+ (KHTML like Gecko) Version/7.2.1.0 Safari/536.2+",
      //   touch: true,
      //   mobile: true,
      //   type: "tablet"
      // },
      // {
      //   deviceName: "Kindle Fire HDX",
      //   width: 800,
      //   height: 1280,
      //   deviceScaleFactor: 2,
      //   userAgent:
      //     "Mozilla/5.0 (Linux; U; en-us; KFAPWI Build/JDQ39) AppleWebKit/535.19 (KHTML, like Gecko) Silk/3.13 Safari/535.19 Silk-Accelerated=true",
      //   touch: true,
      //   mobile: true,
      //   type: "tablet"
      // },
    ],
    url: "",
    sitemap: [],
    typesByUrl: {},
    pagesPerType: 1,
    loading: false,
    path: '',
    pathChrome: '',
    customCSS: '',
    run: null,
    generating: false,
    amount: 100,
    quality: 60,
    advanced: false,
  },
  actions: {
    LOAD_SIZE_DEFAULTS({ state, commit }) {
      const presets = [...state.phones, ...state.computers, ...state.tablets, ...state.laptops, ...state.desktops]
      commit('SET_SAVED_SIZES', loadSizeDefaults(presets))
      commit('USE_SIZE_DEFAULTS')
    },
    async SAVE_SIZE_DEFAULTS({ state, getters, commit }) {
      if (!state.selectedDevices.length || !getters.getRunSizesValid) {
        throw new Error('Select at least one valid screen size to save.')
      }
      persistSizeDefaults(state.selectedDevices)
      commit('SET_SAVED_SIZES', state.selectedDevices)
    },
    async RESET_SIZE_DEFAULTS({ commit }) {
      persistSizeDefaults([])
      commit('SET_SAVED_SIZES', [])
    },
    RESET_SELECTED_DEVICES({ commit }) {
      commit('RESET_SELECTED_DEVICES');
    },
    ADD_SELECTED_DEVICES({ commit }, payload) {
      commit('ADD_SELECTED_DEVICES', payload);
    },
    REMOVE_SELECTED_DEVICES({ commit }, payload) {
      commit('REMOVE_SELECTED_DEVICES', payload);
    },
    SET_URL({ commit }, payload) {
      commit('SET_URL', payload);
    },
    SET_SITEMAP({ commit }, payload) {
      commit('SET_SITEMAP', payload);
    },
    SET_LOADING({ commit }, payload) {
      commit('SET_LOADING', payload);
    },
    SET_PATH({ commit }, payload) {
      commit('SET_PATH', payload);
    },
    SET_PATH_CHROME({ commit }, payload) {
      commit('SET_PATH_CHROME', payload);
    },
    SET_CUSTOM_CSS({ commit }, payload) {
      commit('SET_CUSTOM_CSS', payload);
    },
    SET_STATE({ commit }, payload) {
      commit('SET_STATE', payload);
    },
  },
  mutations: {
    SET_SAVED_SIZES(state, devices) {
      state.savedSizes = devices.map(device => ({ ...device }))
    },
    USE_SIZE_DEFAULTS(state) {
      state.selectedDevices = state.savedSizes.map(device => ({ ...device }))
    },
    SET_STATE(state, payload) {
      state[payload['key']] = payload['value'];
    },
    RESET_SELECTED_DEVICES(state) {
      state.selectedDevices = [];
    },
    ADD_SELECTED_DEVICES(state, device) {
      if (!state.selectedDevices.some(item => item.deviceName === device.deviceName)) {
        state.selectedDevices.push({ ...withSavedDimensions(state, device) });
      }
    },
    ADD_CUSTOM_SIZE(state) {
      let number = 1;
      const names = new Set([...state.selectedDevices, ...state.savedSizes].map(device => device.deviceName));
      while (names.has(`Custom ${number}`)) {
        number++;
      }
      state.selectedDevices.push(customSize(`Custom ${number}`));
    },
    SET_RUN_SIZE(state, { deviceName, dimension, value }) {
      const device = state.selectedDevices.find(item => item.deviceName === deviceName);
      if (device && (dimension === "width" || dimension === "height")) {
        device[dimension] = value;
      }
    },
    REMOVE_SELECTED_DEVICES(state, device) {
      state.selectedDevices = state.selectedDevices.filter(item => item.deviceName !== device.deviceName);
    },
    SET_URL(state, payload) {
      state.url = payload;
    },
    SET_SITEMAP(state, payload) {
      state.sitemap = Array.isArray(payload) ? payload : payload.urls;
      state.typesByUrl = payload.typesByUrl ?? {};
    },
    SET_LOADING(state, payload) {
      state.loading = payload;
    },
    SET_PATH(state, payload) {
      state.path = payload;
    },
    SET_PATH_CHROME(state, payload) {
      state.pathChrome = payload;
    },
    SET_CUSTOM_CSS(state, payload) {
      state.customCSS = payload;
    },
  },
  getters: {
    getAllDevices: state => {
      return [].concat(state.phones, state.tablets, state.laptops, state.desktops);
    },
    getTypeDevices: state => type => {
      return state[type].map(device => withSavedDimensions(state, device));
    },
    getRunSizesValid: state => {
      return state.selectedDevices.every(validSize);
    },
    getSelectedDevices: state => {
      return state.selectedDevices;
    },
    getSitemap: state => {
      return state.sitemap;
    },
    getPageGroups: state => groupPages(state.sitemap, state.typesByUrl),
    getLimitSitemap: (state, getters) =>
      selectPages(state.sitemap, getters.getPageGroups, state.pagesPerType, state.amount),
    getSitemapLength: (_state, getters) => getters.getLimitSitemap.length,
    getURL: state => {
      return state.url;
    },
    getLoading: state => {
      return state.loading;
    },
    getPath: state => {
      return state.path;
    },
    getPathChrome: state => {
      return state.pathChrome;
    },
    getCustomCSS: state => {
      return state.customCSS;
    },
    getState: (state) => (payload) => {
      return state[payload];
    },
    getTotalMB: (state, getters) => {
      return ((getters.getSitemapLength * getters.getSelectedDevices.length) * (0.001 * state.quality)).toFixed(1);
    },
  }
})
