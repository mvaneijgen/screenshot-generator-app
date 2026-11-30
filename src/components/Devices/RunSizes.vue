<template>
  <div class="run-sizes">
    <div class="run-heading">
      <h2>Screen sizes for this run</h2>
      <div class="actions">
        <button v-if="devices.length > 1" type="button" class="clear" @click="$store.commit('RESET_SELECTED_DEVICES')">Clear all</button>
        <button type="button" class="add" @click="addCustomSize">Add custom size</button>
      </div>
    </div>
    <p v-if="!devices.length">Choose a device below or add a custom size.</p>
    <div v-for="device in devices" :key="device.deviceName" class="run-size" role="group" :aria-label="device.deviceName">
      <strong>{{ device.deviceName }}</strong>
      <label v-for="dimension in ['width', 'height']" :key="dimension">
        {{ dimension }} (px)
        <input
          type="number"
          min="1"
          max="8192"
          step="1"
          required
          :value="device[dimension]"
          @input="$store.commit('SET_RUN_SIZE', {
            deviceName: device.deviceName,
            dimension,
            value: $event.target.value === '' ? '' : $event.target.valueAsNumber
          })"
        />
      </label>
      <button
        type="button"
        class="remove"
        :aria-label="`Remove ${device.deviceName}`"
        @click="$store.commit('REMOVE_SELECTED_DEVICES', device)"
      >Remove</button>
    </div>
    <p v-if="!valid" role="alert">Enter whole numbers from 1 to 8192 px for width and height.</p>
  </div>
</template>

<script>
export default {
  computed: {
    devices() {
      return this.$store.getters.getSelectedDevices;
    },
    valid() {
      return this.$store.getters.getRunSizesValid;
    },
  },
  methods: {
    async addCustomSize() {
      this.$store.commit("ADD_CUSTOM_SIZE");
      await this.$nextTick();
      const input = this.$el.querySelector(".run-size:last-of-type input");
      input.focus();
      input.select();
    },
  },
};
</script>

<style lang="scss" scoped>
@import "@/assets/scss/_variables.scss";

.run-sizes {
  margin: $base-margin * 2;
  padding: $base-margin;
  background: $brand-dark;
}
.run-heading, .run-size, .actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.run-heading {
  justify-content: space-between;
  h2 {
    margin: 0;
    font-size: 24px;
  }
}
.run-size {
  margin-top: $base-margin;
  strong {
    flex: 1 1 125px;
    font-size: 16px;
  }
  label {
    width: 90px;
    font-size: 13px;
    text-transform: capitalize;
  }
  input {
    margin-top: 3px;
    &:invalid {
      outline: 2px solid $brand-one;
    }
  }
}
button {
  width: auto;
  padding: 7px 12px;
  font-size: 16px;
}
button.remove, button.clear {
  background: transparent;
  text-decoration: underline;
}
p {
  margin: 10px 0 0;
  font-size: 16px;
}
</style>
