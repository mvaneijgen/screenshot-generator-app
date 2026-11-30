<template>
  <div id="component-Devices">
    <RunSizes />
    <h2>Phones</h2>
    <DeviceTypes :type="getTypeDevices('phones')" />

    <h2>Computers</h2>
    <DeviceTypes :type="getTypeDevices('computers')" />

    <h2>Tablets</h2>
    <DeviceTypes :type="getTypeDevices('tablets')" />

    <!-- <h2>Laptops</h2>
    <DeviceTypes :type="getTypeDevices('laptops')" /> -->

    <!-- <h2>Desktops</h2>
    <DeviceTypes :type="getTypeDevices('desktops')" /> -->
  </div>
</template>

<script>
import DeviceTypes from "./DeviceTypes.vue";
import RunSizes from "./RunSizes.vue";

export default {
  name: "Devices",
  components: {
    DeviceTypes,
    RunSizes,
  },
  computed: {
    getTypeDevices() {
      // return this.$store.getters["getTypeDevices"];
      return this.$store.getters["getTypeDevices"];
    },
  },
};
</script>
<style lang="scss">
@import "@/assets/scss/_variables.scss";
#component-Devices {
  > h2 {
    color: $brand-three;
    padding-left: $base-margin;
    margin: 0;
    font-size: 110px;
    margin-bottom: -0.7em;
    pointer-events: none;
  }
}
</style>